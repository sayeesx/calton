import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { eq, desc } from "drizzle-orm";
import { withRlsContext } from "@/db";
import {
  companies,
  supplierProfiles,
  verificationDocuments,
  productCategories,
  products,
  rfqs,
  quotations,
} from "@/db/schema";
import { getCurrentUser, toRlsActor } from "@/lib/auth";
import { computeProfileCompleteness } from "@/lib/utils";
import { SupplierPortal } from "@/components/dashboard/supplier-portal";

export const metadata: Metadata = {
  title: "Supplier Portal",
  robots: { index: false, follow: false },
};

export default async function SupplierDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.primaryRole !== "supplier" && user.primaryRole !== "admin") {
    redirect("/dashboard/buyer");
  }
  if (!user.companyId) redirect("/register?role=supplier");

  const data = await withRlsContext(toRlsActor(user), async (tx) => {
    const [company] = await tx
      .select()
      .from(companies)
      .where(eq(companies.id, user.companyId!))
      .limit(1);

    const [profile] = await tx
      .select()
      .from(supplierProfiles)
      .where(eq(supplierProfiles.companyId, user.companyId!))
      .limit(1);

    const docs = await tx
      .select()
      .from(verificationDocuments)
      .where(eq(verificationDocuments.companyId, user.companyId!));

    const cats = await tx
      .select({ id: productCategories.id, name: productCategories.name, slug: productCategories.slug })
      .from(productCategories)
      .orderBy(productCategories.sortOrder);

    const myProducts = await tx
      .select({
        id: products.id,
        name: products.name,
        slug: products.slug,
        hsCode: products.hsCode,
        moq: products.moq,
        unit: products.unit,
        status: products.status,
        categoryName: productCategories.name,
      })
      .from(products)
      .innerJoin(productCategories, eq(products.categoryId, productCategories.id))
      .where(eq(products.companyId, user.companyId!))
      .orderBy(desc(products.updatedAt));

    const openRfqRows = await tx
      .select({
        rfq: rfqs,
        buyerCompanyName: companies.name,
      })
      .from(rfqs)
      .innerJoin(companies, eq(rfqs.buyerCompanyId, companies.id))
      .orderBy(desc(rfqs.createdAt))
      .limit(30);

    const quoteRows = await tx
      .select({
        q: quotations,
        rfqRef: rfqs.referenceCode,
        rfqTitle: rfqs.title,
      })
      .from(quotations)
      .innerJoin(rfqs, eq(quotations.rfqId, rfqs.id))
      .where(eq(quotations.supplierCompanyId, user.companyId!))
      .orderBy(desc(quotations.updatedAt));

    return { company, profile: profile ?? null, docs, cats, myProducts, openRfqRows, quoteRows };
  });

  if (!data.company) redirect("/register?role=supplier");

  const completeness = computeProfileCompleteness({
    ...data.company,
    gstin: data.profile?.gstin,
    iecNumber: data.profile?.iecNumber,
    fssaiLicense: data.profile?.fssaiLicense,
  });

  return (
    <div className="container-page py-8">
      <SupplierPortal
        userId={user.id}
        company={data.company}
        supplierProfile={data.profile}
        completeness={completeness}
        documents={data.docs.map((d) => ({
          ...d,
          createdAt: d.createdAt.toISOString(),
        }))}
        categories={data.cats}
        products={data.myProducts}
        openRfqs={data.openRfqRows.map((r) => ({
          id: r.rfq.id,
          referenceCode: r.rfq.referenceCode,
          title: r.rfq.title,
          productName: r.rfq.productName,
          requiredQuantity: r.rfq.requiredQuantity,
          unit: r.rfq.unit,
          destinationCountryCode: r.rfq.destinationCountryCode,
          closingDate: r.rfq.closingDate.toISOString(),
          status: r.rfq.status,
          buyerCompanyName: r.buyerCompanyName,
        }))}
        quotations={data.quoteRows.map((r) => ({
          id: r.q.id,
          rfqId: r.q.rfqId,
          rfqRef: r.rfqRef,
          rfqTitle: r.rfqTitle,
          offeredQuantity: r.q.offeredQuantity,
          unit: r.q.unit,
          unitPrice: r.q.unitPrice,
          currency: r.q.currency,
          incoterms: r.q.incoterms,
          status: r.q.status,
          revisionNumber: r.q.revisionNumber,
        }))}
      />
    </div>
  );
}
