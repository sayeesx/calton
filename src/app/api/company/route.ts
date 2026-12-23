import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { withRlsContext } from "@/db";
import {
  companies,
  supplierProfiles,
  buyerProfiles,
  companyVerifications,
  verificationDocuments,
} from "@/db/schema";
import { requireUser, toRlsActor, AuthError } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { computeProfileCompleteness } from "@/lib/utils";

const updateCompanySchema = z.object({
  name: z.string().min(2).max(160).optional(),
  legalName: z.string().max(180).nullable().optional(),
  description: z.string().max(3000).nullable().optional(),
  countryCode: z.string().length(2).optional(),
  state: z.string().max(100).nullable().optional(),
  city: z.string().max(100).nullable().optional(),
  address: z.string().max(400).nullable().optional(),
  website: z.string().url().or(z.literal("")).nullable().optional(),
  businessEmail: z.string().email().optional(),
  phone: z.string().max(40).nullable().optional(),
  contactPerson: z.string().max(120).nullable().optional(),
  yearEstablished: z.coerce.number().int().min(1850).max(2030).nullable().optional(),
  // Supplier-specific
  supplierType: z
    .enum(["exporter", "manufacturer", "processor", "producer", "fpo", "wholesaler"])
    .optional(),
  exportExperienceYears: z.coerce.number().int().min(0).max(150).optional(),
  primaryCategories: z.array(z.string()).optional(),
  certifications: z.array(z.string()).optional(),
  gstin: z.string().max(30).nullable().optional(),
  iecNumber: z.string().max(30).nullable().optional(),
  fssaiLicense: z.string().max(30).nullable().optional(),
  annualExportCapacity: z.string().max(120).nullable().optional(),
  targetMarkets: z.array(z.string()).optional(),
  // Buyer-specific
  businessType: z.string().max(100).optional(),
  industry: z.string().max(120).nullable().optional(),
  sourcingCategories: z.array(z.string()).optional(),
  preferredIncoterms: z.array(z.string()).optional(),
  annualImportVolume: z.string().max(120).nullable().optional(),
  submitForVerification: z.boolean().optional(),
});

export async function GET() {
  try {
    const user = await requireUser();
    if (!user.companyId) {
      return NextResponse.json({ company: null });
    }

    const result = await withRlsContext(toRlsActor(user), async (tx) => {
      const [company] = await tx
        .select()
        .from(companies)
        .where(eq(companies.id, user.companyId!))
        .limit(1);
      if (!company) return null;

      const [supplierProfile] = await tx
        .select()
        .from(supplierProfiles)
        .where(eq(supplierProfiles.companyId, company.id))
        .limit(1);

      const [buyerProfile] = await tx
        .select()
        .from(buyerProfiles)
        .where(eq(buyerProfiles.companyId, company.id))
        .limit(1);

      const documents = await tx
        .select()
        .from(verificationDocuments)
        .where(eq(verificationDocuments.companyId, company.id));

      return { company, supplierProfile: supplierProfile ?? null, buyerProfile: buyerProfile ?? null, documents };
    });

    if (!result) return NextResponse.json({ error: "Company not found" }, { status: 404 });

    const completeness = computeProfileCompleteness({
      ...result.company,
      gstin: result.supplierProfile?.gstin,
      iecNumber: result.supplierProfile?.iecNumber,
      fssaiLicense: result.supplierProfile?.fssaiLicense,
    });

    return NextResponse.json({ ...result, completeness });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load company profile" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    if (!user.companyId) {
      return NextResponse.json({ error: "No company associated with this account" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = updateCompanySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await withRlsContext(toRlsActor(user), async (tx) => {
      const companyUpdates: Partial<typeof companies.$inferInsert> = {
        updatedAt: new Date(),
      };
      if (d.name !== undefined) companyUpdates.name = d.name.trim();
      if (d.legalName !== undefined) companyUpdates.legalName = d.legalName?.trim() || null;
      if (d.description !== undefined) companyUpdates.description = d.description?.trim() || null;
      if (d.countryCode !== undefined) companyUpdates.countryCode = d.countryCode.toUpperCase();
      if (d.state !== undefined) companyUpdates.state = d.state?.trim() || null;
      if (d.city !== undefined) companyUpdates.city = d.city?.trim() || null;
      if (d.address !== undefined) companyUpdates.address = d.address?.trim() || null;
      if (d.website !== undefined) companyUpdates.website = d.website || null;
      if (d.businessEmail !== undefined) companyUpdates.businessEmail = d.businessEmail.toLowerCase().trim();
      if (d.phone !== undefined) companyUpdates.phone = d.phone?.trim() || null;
      if (d.contactPerson !== undefined) companyUpdates.contactPerson = d.contactPerson?.trim() || null;
      if (d.yearEstablished !== undefined) companyUpdates.yearEstablished = d.yearEstablished;
      if (d.submitForVerification && user.verificationStatus !== "verified") {
        companyUpdates.verificationStatus = "pending_review";
      }

      const [company] = await tx
        .update(companies)
        .set(companyUpdates)
        .where(eq(companies.id, user.companyId!))
        .returning();

      if (user.primaryRole === "supplier") {
        const spUpdates: Partial<typeof supplierProfiles.$inferInsert> = { updatedAt: new Date() };
        if (d.supplierType !== undefined) spUpdates.supplierType = d.supplierType;
        if (d.exportExperienceYears !== undefined) spUpdates.exportExperienceYears = d.exportExperienceYears;
        if (d.primaryCategories !== undefined) spUpdates.primaryCategories = d.primaryCategories;
        if (d.certifications !== undefined) spUpdates.certifications = d.certifications;
        if (d.gstin !== undefined) spUpdates.gstin = d.gstin?.trim() || null;
        if (d.iecNumber !== undefined) spUpdates.iecNumber = d.iecNumber?.trim() || null;
        if (d.fssaiLicense !== undefined) spUpdates.fssaiLicense = d.fssaiLicense?.trim() || null;
        if (d.annualExportCapacity !== undefined) spUpdates.annualExportCapacity = d.annualExportCapacity?.trim() || null;
        if (d.targetMarkets !== undefined) spUpdates.targetMarkets = d.targetMarkets;

        await tx
          .update(supplierProfiles)
          .set(spUpdates)
          .where(eq(supplierProfiles.companyId, user.companyId!));
      } else if (user.primaryRole === "buyer") {
        const bpUpdates: Partial<typeof buyerProfiles.$inferInsert> = { updatedAt: new Date() };
        if (d.businessType !== undefined) bpUpdates.businessType = d.businessType.trim();
        if (d.industry !== undefined) bpUpdates.industry = d.industry?.trim() || null;
        if (d.sourcingCategories !== undefined) bpUpdates.sourcingCategories = d.sourcingCategories;
        if (d.preferredIncoterms !== undefined) bpUpdates.preferredIncoterms = d.preferredIncoterms;
        if (d.annualImportVolume !== undefined) bpUpdates.annualImportVolume = d.annualImportVolume?.trim() || null;

        await tx
          .update(buyerProfiles)
          .set(bpUpdates)
          .where(eq(buyerProfiles.companyId, user.companyId!));
      }

      if (d.submitForVerification && user.verificationStatus !== "verified") {
        await tx.insert(companyVerifications).values({
          companyId: user.companyId!,
          status: "pending_review",
          submittedBy: user.id,
        });
      }

      return company;
    });

    await logAuditEvent({
      actorUserId: user.id,
      action: d.submitForVerification ? "company.verification_submitted" : "company.updated",
      entityType: "company",
      entityId: user.companyId,
    });

    return NextResponse.json({ company: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Company update failed:", err);
    return NextResponse.json({ error: "Failed to update company profile" }, { status: 500 });
  }
}
