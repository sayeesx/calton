import type { Metadata } from "next";
import Link from "next/link";
import { eq, and, desc } from "drizzle-orm";
import { MapPin, ShieldCheck } from "lucide-react";
import { withRlsContext } from "@/db";
import { companies, supplierProfiles } from "@/db/schema";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Verified Agricultural Suppliers & Exporters Directory",
  description:
    "Browse verified Indian agricultural exporters, processors, and FPOs supplying spices, coconut products, and cashew kernels to international buyers.",
  alternates: { canonical: "/suppliers" },
};

export const revalidate = 180;

export default async function SuppliersDirectoryPage() {
  const suppliers = await withRlsContext({ userId: null, role: "public" }, async (tx) =>
    tx
      .select({
        company: companies,
        profile: supplierProfiles,
      })
      .from(companies)
      .leftJoin(supplierProfiles, eq(supplierProfiles.companyId, companies.id))
      .where(
        and(
          eq(companies.companyRole, "supplier"),
          eq(companies.verificationStatus, "verified"),
          eq(companies.isPublic, true)
        )
      )
      .orderBy(desc(companies.updatedAt))
  );

  return (
    <div className="container-page py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Suppliers" }]} />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-navy-900">Verified Agricultural Suppliers</h1>
          <p className="mt-1.5 text-sm text-navy-600">
            Only administrator-verified public supplier profiles are listed in this directory.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <Link
            href="/suppliers/india/spice-exporters"
            className="rounded-[4px] border border-white/[0.14] bg-[#1A162D] px-3 py-1.5 font-medium text-neutral-300 hover:border-[#2B59C3] hover:text-white transition-colors"
          >
            India Spice Exporters
          </Link>
          <Link
            href="/suppliers/india/coconut-products-exporters"
            className="rounded-[4px] border border-white/[0.14] bg-[#1A162D] px-3 py-1.5 font-medium text-neutral-300 hover:border-[#2B59C3] hover:text-white transition-colors"
          >
            India Coconut Exporters
          </Link>
          <Link
            href="/suppliers/india/cashew-exporters"
            className="rounded-[4px] border border-white/[0.14] bg-[#1A162D] px-3 py-1.5 font-medium text-neutral-300 hover:border-[#2B59C3] hover:text-white transition-colors"
          >
            India Cashew Exporters
          </Link>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
        {suppliers.map(({ company, profile }) => (
          <Card key={company.id} className="hover:border-forest-400 transition-colors">
            <CardContent className="pt-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-navy-900">
                    <Link href={`/suppliers/${company.slug}`} className="hover:text-forest-700">
                      {company.name}
                    </Link>
                  </h2>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-navy-500">
                    <MapPin className="h-3.5 w-3.5 text-forest-700" />
                    {[company.city, company.state, company.countryCode].filter(Boolean).join(", ")}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Badge variant="success">
                    <ShieldCheck className="h-3 w-3" /> Verified
                  </Badge>
                  {company.isSample && <Badge variant="warning">Sample</Badge>}
                </div>
              </div>

              {company.description && (
                <p className="text-sm text-navy-600 line-clamp-2">{company.description}</p>
              )}

              {profile && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <Badge variant="navy" className="capitalize">
                    {profile.supplierType}
                  </Badge>
                  {(profile.primaryCategories || []).map((cat) => (
                    <Badge key={cat} variant="default">
                      {cat}
                    </Badge>
                  ))}
                  {(profile.certifications || []).slice(0, 3).map((cert) => (
                    <Badge key={cert} variant="neutral">
                      {cert}
                    </Badge>
                  ))}
                </div>
              )}

              <div className="pt-3 border-t border-white/[0.1] flex items-center justify-between text-xs">
                <span className="font-num text-neutral-400">
                  {company.yearEstablished ? `Est. ${company.yearEstablished}` : "Registered exporter"}
                </span>
                <Link
                  href={`/suppliers/${company.slug}`}
                  className="font-medium text-[#7BA4FF] hover:underline"
                >
                  View Profile &amp; Catalogue →
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
