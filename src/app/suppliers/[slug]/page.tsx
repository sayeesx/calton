import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq, and } from "drizzle-orm";
import { Globe, MapPin, ShieldCheck, Building2 } from "lucide-react";
import { withRlsContext } from "@/db";
import { companies, supplierProfiles, products, productCategories } from "@/db/schema";
import { getCurrentUser, toRlsActor } from "@/lib/auth";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EnquiryTrigger } from "@/components/marketplace/enquiry-trigger";

async function loadSupplier(slug: string) {
  const user = await getCurrentUser();
  return withRlsContext(toRlsActor(user), async (tx) => {
    const [row] = await tx
      .select({ company: companies, profile: supplierProfiles })
      .from(companies)
      .leftJoin(supplierProfiles, eq(supplierProfiles.companyId, companies.id))
      .where(and(eq(companies.slug, slug), eq(companies.companyRole, "supplier")))
      .limit(1);

    if (!row) return { data: null, user };

    const catalogue = await tx
      .select({
        id: products.id,
        name: products.name,
        slug: products.slug,
        hsCode: products.hsCode,
        grade: products.grade,
        moq: products.moq,
        unit: products.unit,
        categoryName: productCategories.name,
      })
      .from(products)
      .innerJoin(productCategories, eq(products.categoryId, productCategories.id))
      .where(and(eq(products.companyId, row.company.id), eq(products.status, "published")));

    return { data: { ...row, catalogue }, user };
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { data } = await loadSupplier(slug);
  if (!data) return { title: "Supplier Not Found", robots: { index: false, follow: false } };

  const isIndexable = data.company.verificationStatus === "verified" && data.company.isPublic;
  return {
    title: `${data.company.name} — Verified Agricultural Supplier`,
    description:
      data.company.description?.slice(0, 155) ||
      `${data.company.name} agricultural exporter profile and product catalogue.`,
    alternates: { canonical: `/suppliers/${data.company.slug}` },
    robots: isIndexable ? { index: true, follow: true } : { index: false, follow: false },
  };
}

export default async function SupplierProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { data, user } = await loadSupplier(slug);
  if (!data) notFound();

  const { company, profile, catalogue } = data;

  return (
    <div className="container-page py-10">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Suppliers", href: "/suppliers" },
          { label: company.name },
        ]}
      />

      {company.isSample && (
        <div className="mb-6 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <strong>Sample Demonstration Profile:</strong> This supplier profile is provided as a
          demonstration of the verified exporter layout and does not represent a live business.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {company.verificationStatus === "verified" ? (
                <Badge variant="success">
                  <ShieldCheck className="h-3.5 w-3.5" /> Verified Business
                </Badge>
              ) : (
                <Badge variant="warning">Pending Verification</Badge>
              )}
              {profile && (
                <Badge variant="navy" className="capitalize">
                  {profile.supplierType}
                </Badge>
              )}
            </div>
            <h1 className="text-3xl font-semibold text-navy-900">{company.name}</h1>
            {company.legalName && (
              <p className="mt-1 text-xs text-navy-500">Legal Entity: {company.legalName}</p>
            )}
            <p className="mt-2 flex items-center gap-2 text-sm text-navy-600">
              <MapPin className="h-4 w-4 text-forest-700" />
              {[company.city, company.state, company.countryCode].filter(Boolean).join(", ")}
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Company Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-navy-700 leading-relaxed">
              <p>{company.description || "No company description provided yet."}</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-xs">
                <div>
                  <span className="text-navy-500 block">Year Established</span>
                  <span className="font-semibold text-navy-900">
                    {company.yearEstablished || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-navy-500 block">Export Experience</span>
                  <span className="font-semibold text-navy-900">
                    {profile?.exportExperienceYears ? `${profile.exportExperienceYears} years` : "—"}
                  </span>
                </div>
                <div>
                  <span className="text-navy-500 block">Annual Export Capacity</span>
                  <span className="font-semibold text-navy-900">
                    {profile?.annualExportCapacity || "On request"}
                  </span>
                </div>
              </div>
              {profile?.certifications && profile.certifications.length > 0 && (
                <div className="pt-3 border-t border-slate-100">
                  <p className="text-xs font-semibold uppercase text-navy-500 mb-2">
                    Declared Certifications
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.certifications.map((c) => (
                      <Badge key={c} variant="default">
                        {c}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Export Product Catalogue ({catalogue.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {catalogue.length === 0 ? (
                <p className="text-sm text-navy-500">No published products yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {catalogue.map((p) => (
                    <div key={p.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <Link
                          href={`/products/${p.slug}`}
                          className="font-semibold text-navy-900 hover:text-forest-700"
                        >
                          {p.name}
                        </Link>
                        <p className="text-xs text-navy-500 mt-0.5">
                          {p.categoryName} {p.hsCode ? `• HS ${p.hsCode}` : ""}{" "}
                          {p.grade ? `• ${p.grade}` : ""} • MOQ {p.moq} {p.unit}
                        </p>
                      </div>
                      <Link
                        href={`/products/${p.slug}`}
                        className="text-xs font-semibold text-forest-700 hover:underline shrink-0"
                      >
                        Specs →
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Contact Supplier</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-xs text-navy-600">
                {company.website && (
                  <p className="flex items-center gap-2">
                    <Globe className="h-3.5 w-3.5 text-forest-700" />
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-forest-700 hover:underline truncate"
                    >
                      {company.website}
                    </a>
                  </p>
                )}
                <p className="flex items-center gap-2">
                  <Building2 className="h-3.5 w-3.5 text-forest-700" />
                  <span>Direct contact details are protected via platform messaging.</span>
                </p>
              </div>
              <EnquiryTrigger
                supplierCompanyId={company.id}
                supplierName={company.name}
                isAuthenticated={Boolean(user)}
                userRole={user?.primaryRole}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
