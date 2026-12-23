import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq, and } from "drizzle-orm";
import { ShieldCheck, MapPin } from "lucide-react";
import { withRlsContext } from "@/db";
import { countries, companies, supplierProfiles } from "@/db/schema";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const CATEGORY_MAP: Record<string, { label: string; filterTerm: string }> = {
  "spice-exporters": { label: "Spice Exporters", filterTerm: "Spices" },
  "coconut-products-exporters": {
    label: "Coconut Products Exporters",
    filterTerm: "Coconut Products",
  },
  "cashew-exporters": { label: "Cashew Exporters", filterTerm: "Cashew" },
};

async function loadDirectory(countrySlug: string, categorySlug: string) {
  const catInfo = CATEGORY_MAP[categorySlug];
  if (!catInfo) return null;

  return withRlsContext({ userId: null, role: "public" }, async (tx) => {
    const [country] = await tx
      .select()
      .from(countries)
      .where(eq(countries.slug, countrySlug.toLowerCase()))
      .limit(1);
    if (!country) return null;

    const rows = await tx
      .select({ company: companies, profile: supplierProfiles })
      .from(companies)
      .innerJoin(supplierProfiles, eq(supplierProfiles.companyId, companies.id))
      .where(
        and(
          eq(companies.countryCode, country.code),
          eq(companies.companyRole, "supplier"),
          eq(companies.verificationStatus, "verified"),
          eq(companies.isPublic, true)
        )
      );

    const matching = rows.filter((r) =>
      (r.profile.primaryCategories || []).some(
        (c) => c.toLowerCase() === catInfo.filterTerm.toLowerCase()
      )
    );

    return { country, catInfo, suppliers: matching };
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; category: string }>;
}): Promise<Metadata> {
  const { slug: country, category } = await params;
  const data = await loadDirectory(country, category);
  if (!data) return { title: "Directory Not Found", robots: { index: false, follow: false } };

  return {
    title: `${data.country.name} ${data.catInfo.label} — Verified B2B Directory`,
    description: `Connect with verified ${data.country.name} ${data.catInfo.label.toLowerCase()} supplying international buyers across UAE, Saudi Arabia, Germany, and the Netherlands.`,
    alternates: { canonical: `/suppliers/${data.country.slug}/${category}` },
    robots: data.suppliers.length > 0 ? { index: true, follow: true } : { index: false, follow: true },
  };
}

export default async function CountryCategorySuppliersPage({
  params,
}: {
  params: Promise<{ slug: string; category: string }>;
}) {
  const { slug: country, category } = await params;
  const data = await loadDirectory(country, category);
  if (!data) notFound();

  return (
    <div className="container-page py-10">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Suppliers", href: "/suppliers" },
          { label: `${data.country.name} ${data.catInfo.label}` },
        ]}
      />

      <h1 className="text-3xl font-semibold text-navy-900">
        {data.country.name} {data.catInfo.label}
      </h1>
      <p className="mt-2 text-sm text-navy-600 max-w-2xl">
        Verified exporters and processors in {data.country.name} active in {data.catInfo.filterTerm}.
      </p>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
        {data.suppliers.map(({ company, profile }) => (
          <Card key={company.id}>
            <CardContent className="pt-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-base font-semibold text-navy-900">
                    <Link href={`/suppliers/${company.slug}`} className="hover:text-forest-700">
                      {company.name}
                    </Link>
                  </h2>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-navy-500">
                    <MapPin className="h-3.5 w-3.5 text-forest-700" />
                    {[company.city, company.state, data.country.name].filter(Boolean).join(", ")}
                  </p>
                </div>
                <Badge variant="success">
                  <ShieldCheck className="h-3 w-3" /> Verified
                </Badge>
              </div>
              <p className="text-sm text-navy-600 line-clamp-2">{company.description}</p>
              <div className="flex flex-wrap gap-1.5">
                {(profile.certifications || []).map((c) => (
                  <Badge key={c} variant="neutral">
                    {c}
                  </Badge>
                ))}
              </div>
              <Link
                href={`/suppliers/${company.slug}`}
                className="inline-block text-xs font-semibold text-forest-700 hover:underline"
              >
                View supplier profile →
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
