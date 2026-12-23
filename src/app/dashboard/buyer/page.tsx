import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { eq, desc, inArray } from "drizzle-orm";
import { withRlsContext } from "@/db";
import { companies, productCategories, rfqs, quotations } from "@/db/schema";
import { getCurrentUser, toRlsActor } from "@/lib/auth";
import { BuyerPortal } from "@/components/dashboard/buyer-portal";

export const metadata: Metadata = {
  title: "Buyer Portal",
  robots: { index: false, follow: false },
};

export default async function BuyerDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.primaryRole !== "buyer" && user.primaryRole !== "admin") {
    redirect("/dashboard/supplier");
  }
  if (!user.companyId) redirect("/register?role=buyer");

  const data = await withRlsContext(toRlsActor(user), async (tx) => {
    const [company] = await tx
      .select()
      .from(companies)
      .where(eq(companies.id, user.companyId!))
      .limit(1);

    const cats = await tx
      .select({ id: productCategories.id, name: productCategories.name })
      .from(productCategories)
      .orderBy(productCategories.sortOrder);

    const myRfqs = await tx
      .select()
      .from(rfqs)
      .where(eq(rfqs.buyerCompanyId, user.companyId!))
      .orderBy(desc(rfqs.createdAt));

    const rfqIds = myRfqs.map((r) => r.id);
    const allQuotes =
      rfqIds.length > 0
        ? await tx
            .select({
              q: quotations,
              supplierName: companies.name,
              supplierSlug: companies.slug,
            })
            .from(quotations)
            .innerJoin(companies, eq(quotations.supplierCompanyId, companies.id))
            .where(inArray(quotations.rfqId, rfqIds))
            .orderBy(desc(quotations.updatedAt))
        : [];

    const quotesByRfq = new Map<string, typeof allQuotes>();
    for (const row of allQuotes) {
      const list = quotesByRfq.get(row.q.rfqId) || [];
      list.push(row);
      quotesByRfq.set(row.q.rfqId, list);
    }

    return {
      company,
      cats,
      rfqs: myRfqs.map((r) => ({
        id: r.id,
        referenceCode: r.referenceCode,
        title: r.title,
        productName: r.productName,
        requiredQuantity: r.requiredQuantity,
        unit: r.unit,
        destinationCountryCode: r.destinationCountryCode,
        closingDate: r.closingDate.toISOString(),
        status: r.status,
        quotations: (quotesByRfq.get(r.id) || []).map((qr) => ({
          id: qr.q.id,
          supplierCompanyId: qr.q.supplierCompanyId,
          supplierName: qr.supplierName,
          supplierSlug: qr.supplierSlug,
          offeredQuantity: qr.q.offeredQuantity,
          unit: qr.q.unit,
          unitPrice: qr.q.unitPrice,
          currency: qr.q.currency,
          incoterms: qr.q.incoterms,
          leadTimeDays: qr.q.leadTimeDays,
          status: qr.q.status,
          notes: qr.q.notes,
        })),
      })),
    };
  });

  if (!data.company) redirect("/register?role=buyer");

  return (
    <div className="container-page py-8">
      <BuyerPortal
        userId={user.id}
        company={data.company}
        categories={data.cats}
        rfqs={data.rfqs}
      />
    </div>
  );
}
