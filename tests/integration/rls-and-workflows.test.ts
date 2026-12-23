import "dotenv/config";
import { describe, it, expect, afterAll } from "vitest";
import { eq } from "drizzle-orm";
import { adminDb, withRlsContext, closePools } from "@/db";
import {
  users,
  companies,
  companyMembers,
  productCategories,
  rfqs,
  quotations,
  conversations,
  messages,
  verificationDocuments,
  auditLogs,
} from "@/db/schema";
import { ingestTradeRecords } from "@/lib/ingestion/service";

describe("PostgreSQL Row-Level Security (RLS) & Transactional Integrity", () => {
  afterAll(async () => {
    await closePools();
  });

  async function getSeedActors() {
    const [admin] = await adminDb.select().from(users).where(eq(users.email, "admin@wezten.example"));
    const [sup1] = await adminDb.select().from(users).where(eq(users.email, "supplier.spices@wezten.example"));
    const [sup2] = await adminDb.select().from(users).where(eq(users.email, "supplier.cashew@wezten.example"));
    const [buy1] = await adminDb.select().from(users).where(eq(users.email, "buyer.uae@wezten.example"));
    const [buy2] = await adminDb.select().from(users).where(eq(users.email, "buyer.germany@wezten.example"));

    const getCompId = async (uid: string) => {
      const [m] = await adminDb.select().from(companyMembers).where(eq(companyMembers.userId, uid));
      return m?.companyId ?? null;
    };

    return {
      admin: { userId: admin.id, role: "admin" as const, companyId: null },
      sup1: { userId: sup1.id, role: "supplier" as const, companyId: await getCompId(sup1.id) },
      sup2: { userId: sup2.id, role: "supplier" as const, companyId: await getCompId(sup2.id) },
      buy1: { userId: buy1.id, role: "buyer" as const, companyId: await getCompId(buy1.id) },
      buy2: { userId: buy2.id, role: "buyer" as const, companyId: await getCompId(buy2.id) },
      publicVisitor: { userId: null, role: "public" as const, companyId: null },
    };
  }

  it("blocks public visitors from reading private audit logs, verification docs, RFQs, and conversations", async () => {
    const actors = await getSeedActors();

    const publicLogs = await withRlsContext(actors.publicVisitor, (tx) => tx.select().from(auditLogs));
    expect(publicLogs.length).toBe(0);

    const adminLogs = await withRlsContext(actors.admin, (tx) => tx.select().from(auditLogs));
    expect(adminLogs.length).toBeGreaterThan(0);

    const publicRfqs = await withRlsContext(actors.publicVisitor, (tx) => tx.select().from(rfqs));
    expect(publicRfqs.length).toBe(0);

    const publicConvs = await withRlsContext(actors.publicVisitor, (tx) => tx.select().from(conversations));
    expect(publicConvs.length).toBe(0);
  });

  it("isolates private conversations and verification documents between companies", async () => {
    const actors = await getSeedActors();

    // Create a private conversation between Buyer 1 and Supplier 1
    const [conv] = await withRlsContext(actors.buy1, async (tx) => {
      const [c] = await tx
        .insert(conversations)
        .values({
          subject: "RLS Isolation Test Thread",
          contextType: "general",
          buyerCompanyId: actors.buy1.companyId!,
          supplierCompanyId: actors.sup1.companyId!,
        })
        .returning();
      await tx.insert(messages).values({
        conversationId: c.id,
        senderUserId: actors.buy1.userId,
        body: "Confidential pricing inquiry",
      });
      return [c];
    });

    // Buyer 1 and Supplier 1 CAN see the conversation & messages
    const sup1Msgs = await withRlsContext(actors.sup1, (tx) =>
      tx.select().from(messages).where(eq(messages.conversationId, conv.id))
    );
    expect(sup1Msgs).toHaveLength(1);

    // Buyer 2 and Supplier 2 CANNOT see the conversation or messages (enforced by PostgreSQL RLS!)
    const buy2Msgs = await withRlsContext(actors.buy2, (tx) =>
      tx.select().from(messages).where(eq(messages.conversationId, conv.id))
    );
    expect(buy2Msgs).toHaveLength(0);

    const sup2Msgs = await withRlsContext(actors.sup2, (tx) =>
      tx.select().from(messages).where(eq(messages.conversationId, conv.id))
    );
    expect(sup2Msgs).toHaveLength(0);

    // Verification documents isolation
    const [doc] = await withRlsContext(actors.sup1, (tx) =>
      tx
        .insert(verificationDocuments)
        .values({
          companyId: actors.sup1.companyId!,
          documentType: "iec",
          fileName: "iec-test.pdf",
          storageKey: "private/verifications/test.pdf",
          mimeType: "application/pdf",
          fileSizeBytes: 1234,
          uploadedBy: actors.sup1.userId,
        })
        .returning()
    );

    const sup2Docs = await withRlsContext(actors.sup2, (tx) =>
      tx.select().from(verificationDocuments).where(eq(verificationDocuments.id, doc.id))
    );
    expect(sup2Docs).toHaveLength(0);

    const adminDocs = await withRlsContext(actors.admin, (tx) =>
      tx.select().from(verificationDocuments).where(eq(verificationDocuments.id, doc.id))
    );
    expect(adminDocs).toHaveLength(1);

    // Cleanup
    await adminDb.delete(conversations).where(eq(conversations.id, conv.id));
    await adminDb.delete(verificationDocuments).where(eq(verificationDocuments.id, doc.id));
  });

  it("isolates quotations between competing suppliers and enforces RFQ ownership", async () => {
    const actors = await getSeedActors();
    const [spicesCat] = await adminDb
      .select()
      .from(productCategories)
      .where(eq(productCategories.slug, "spices"));

    const ref = `RFQ-TEST-${Date.now()}`;
    const [rfq] = await withRlsContext(actors.buy1, (tx) =>
      tx
        .insert(rfqs)
        .values({
          referenceCode: ref,
          buyerCompanyId: actors.buy1.companyId!,
          createdByUserId: actors.buy1.userId,
          title: "Test RLS RFQ Black Pepper",
          slug: `test-rls-rfq-${Date.now()}`,
          categoryId: spicesCat.id,
          productName: "Black Pepper MG1",
          hsCode: "090411",
          requiredQuantity: "15",
          unit: "MT",
          destinationCountryCode: "AE",
          closingDate: new Date(Date.now() + 7 * 86400000),
          status: "open",
        })
        .returning()
    );

    // Supplier 1 submits quotation
    const [q1] = await withRlsContext(actors.sup1, (tx) =>
      tx
        .insert(quotations)
        .values({
          rfqId: rfq.id,
          supplierCompanyId: actors.sup1.companyId!,
          submittedByUserId: actors.sup1.userId,
          offeredQuantity: "15",
          unit: "MT",
          unitPrice: "4100",
          currency: "USD",
          validUntil: new Date(Date.now() + 14 * 86400000),
        })
        .returning()
    );

    // Supplier 2 CANNOT see Supplier 1's confidential quotation
    const sup2Quotes = await withRlsContext(actors.sup2, (tx) =>
      tx.select().from(quotations).where(eq(quotations.id, q1.id))
    );
    expect(sup2Quotes).toHaveLength(0);

    // Buyer 1 (owner) CAN see Supplier 1's quotation
    const buy1Quotes = await withRlsContext(actors.buy1, (tx) =>
      tx.select().from(quotations).where(eq(quotations.rfqId, rfq.id))
    );
    expect(buy1Quotes).toHaveLength(1);

    // Buyer 2 CANNOT see Buyer 1's RFQ or quotation
    const buy2Rfqs = await withRlsContext(actors.buy2, (tx) =>
      tx.select().from(rfqs).where(eq(rfqs.id, rfq.id))
    );
    expect(buy2Rfqs).toHaveLength(0);

    // Cleanup
    await adminDb.delete(rfqs).where(eq(rfqs.id, rfq.id));
  });

  it("ingests and deduplicates trade records idempotently", async () => {
    const rec = {
      reporterCountryCode: "IN",
      partnerCountryCode: "WLD",
      commoditySlug: "black-pepper",
      commodityName: "Black Pepper (Whole)",
      hsCode: "090411",
      direction: "export" as const,
      reportingYear: 2022,
      reportingMonth: null,
      tradeValueUsd: 55000000,
      quantity: 12000000,
      unit: "KG",
      currency: "USD",
      classification: "unverified_third_party" as const,
      sourceReference: "Integration Test Record",
      isSample: true,
    };

    const first = await ingestTradeRecords("un_comtrade", [rec], { test: true });
    expect(first.inserted).toBe(1);

    // Second ingestion of same key should upsert without throwing duplicate error
    const second = await ingestTradeRecords("un_comtrade", [rec], { test: true });
    expect(second.inserted).toBe(1);
  });
});
