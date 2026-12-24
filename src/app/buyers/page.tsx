import type { Metadata } from "next";
import Link from "next/link";
import { eq, and, ilike, or, desc, inArray } from "drizzle-orm";
import { Building2, Globe, Search, ShieldCheck, Info } from "lucide-react";
import { adminDb } from "@/db";
import { importers, importerProducts, countries } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface Props {
  searchParams: Promise<{
    country?: string;
    q?: string;
    hs?: string;
    provenance?: string;
  }>;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const hasFilters = Boolean(sp.country || sp.q || sp.hs || sp.provenance);
  return {
    title: "International Agricultural Importer Discovery",
    description:
      "Discover agricultural importers across the UAE, Saudi Arabia, Germany, and the Netherlands by HS code and commodity, with transparent source provenance.",
    alternates: { canonical: "/buyers" },
    robots: hasFilters ? { index: false, follow: true } : { index: true, follow: true },
  };
}

const PROVENANCE_LABELS: Record<
  string,
  { label: string; variant: "success" | "info" | "navy" | "default" | "warning" }
> = {
  verified_business: { label: "Officially Verified Business", variant: "success" },
  active_rfq_buyer: { label: "Active Purchase Requirement", variant: "default" },
  historical_shipment: { label: "Historical Shipment Evidence", variant: "navy" },
  public_directory: { label: "Public Source Record", variant: "info" },
  sample_demo: { label: "Sample / Demo Record", variant: "warning" },
};

export default async function BuyersDiscoveryPage({ searchParams }: Props) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  const country = sp.country?.trim().toUpperCase() || "";
  const q = sp.q?.trim() || "";
  const hs = sp.hs?.trim() || "";
  const provenance = sp.provenance?.trim() || "";

  const demandCountries = await adminDb
    .select()
    .from(countries)
    .where(eq(countries.isLaunchDemandMarket, true));

  const conditions = [eq(importers.isPublic, true)];
  if (country) conditions.push(eq(importers.countryCode, country));
  if (provenance) {
    conditions.push(
      eq(
        importers.provenanceType,
        provenance as
          | "verified_business"
          | "public_directory"
          | "historical_shipment"
          | "active_rfq_buyer"
          | "sample_demo"
      )
    );
  }
  if (q) {
    conditions.push(
      or(
        ilike(importers.companyName, `%${q}%`),
        ilike(importers.city, `%${q}%`),
        ilike(importers.businessType, `%${q}%`)
      )!
    );
  }

  if (hs) {
    const hsMatches = await adminDb
      .select({ importerId: importerProducts.importerId })
      .from(importerProducts)
      .where(eq(importerProducts.hsCode, hs));
    const ids = hsMatches.map((m) => m.importerId);
    if (ids.length > 0) {
      conditions.push(inArray(importers.id, ids));
    } else {
      conditions.push(eq(importers.id, "00000000-0000-0000-0000-000000000000"));
    }
  }

  const rows = await adminDb
    .select()
    .from(importers)
    .where(and(...conditions))
    .orderBy(desc(importers.updatedAt))
    .limit(40);

  const impIds = rows.map((r) => r.id);
  const productsMap = new Map<string, Array<typeof importerProducts.$inferSelect>>();
  if (impIds.length > 0) {
    const ipRows = await adminDb
      .select()
      .from(importerProducts)
      .where(inArray(importerProducts.importerId, impIds));
    for (const ip of ipRows) {
      const list = productsMap.get(ip.importerId) || [];
      list.push(ip);
      productsMap.set(ip.importerId, list);
    }
  }

  const canSeeContacts = Boolean(user && (user.primaryRole === "supplier" || user.primaryRole === "admin"));

  return (
    <div className="container-page py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Importer Discovery" }]} />

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-semibold text-navy-900">
            International Agricultural Importer Discovery
          </h1>
          <p className="mt-1.5 text-sm text-navy-600">
            Search international buyer records across the UAE, Saudi Arabia, Germany, and the
            Netherlands. Every record clearly states its data provenance and verification status.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <Link
            href="/buyers/uae/black-pepper-importers"
            className="rounded-[4px] border border-white/[0.14] bg-[#1A162D] px-3 py-1.5 font-medium text-neutral-300 hover:border-[#2B59C3] hover:text-white transition-colors"
          >
            UAE Black Pepper
          </Link>
          <Link
            href="/buyers/germany/cashew-importers"
            className="rounded-[4px] border border-white/[0.14] bg-[#1A162D] px-3 py-1.5 font-medium text-neutral-300 hover:border-[#2B59C3] hover:text-white transition-colors"
          >
            Germany Cashew
          </Link>
          <Link
            href="/buyers/netherlands/coconut-product-importers"
            className="rounded-[4px] border border-white/[0.14] bg-[#1A162D] px-3 py-1.5 font-medium text-neutral-300 hover:border-[#2B59C3] hover:text-white transition-colors"
          >
            Netherlands Coconut
          </Link>
        </div>
      </div>

      {/* Provenance Notice */}
      <div className="mt-5 rounded-[6px] border border-white/[0.12] bg-[#1A162D] p-4 text-xs text-neutral-300 flex items-start gap-2.5">
        <Info className="h-4 w-4 text-[#7BA4FF] shrink-0 mt-0.5" />
        <p>
          <strong className="text-white">Data Provenance Standard:</strong> We strictly distinguish officially verified
          businesses, public directory records, historical shipment records, and buyers with active
          RFQs. Historical importers are never labeled as active buyers without current purchase
          evidence.
        </p>
      </div>

      {/* Filter Form */}
      <form
        method="GET"
        action="/buyers"
        className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 rounded-[6px] border border-white/[0.12] bg-[#1A162D] p-3.5"
      >
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Company, city, industry..."
            className="h-9 w-full rounded-[4px] border border-white/[0.14] bg-[#151129] pl-9 pr-3 text-sm text-white placeholder:text-neutral-500 focus:border-[#2B59C3] focus:outline-none"
          />
        </div>
        <select
          name="country"
          defaultValue={country}
          className="h-9 rounded-[4px] border border-white/[0.14] bg-[#151129] px-3 text-sm text-white focus:border-[#2B59C3] focus:outline-none"
        >
          <option value="">All Demand Markets</option>
          {demandCountries.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          type="text"
          name="hs"
          defaultValue={hs}
          placeholder="HS Code (e.g. 090411)"
          className="h-9 rounded-[4px] border border-white/[0.14] bg-[#151129] px-3 text-sm font-num text-white placeholder:text-neutral-500 focus:border-[#2B59C3] focus:outline-none"
        />
        <select
          name="provenance"
          defaultValue={provenance}
          className="h-9 rounded-[4px] border border-white/[0.14] bg-[#151129] px-3 text-sm text-white focus:border-[#2B59C3] focus:outline-none"
        >
          <option value="">All Provenance Types</option>
          <option value="verified_business">Officially Verified Business</option>
          <option value="active_rfq_buyer">Active Purchase Requirement</option>
          <option value="historical_shipment">Historical Shipment Evidence</option>
          <option value="public_directory">Public Source Record</option>
          <option value="sample_demo">Sample / Demo Record</option>
        </select>
        <div className="flex gap-2">
          <Button type="submit" className="flex-1">
            Search
          </Button>
          {(country || q || hs || provenance) && (
            <Button asChild variant="outline">
              <Link href="/buyers">Reset</Link>
            </Button>
          )}
        </div>
      </form>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
        {rows.map((imp) => {
          const prov = PROVENANCE_LABELS[imp.provenanceType] || {
            label: imp.provenanceType,
            variant: "neutral" as const,
          };
          const prods = productsMap.get(imp.id) || [];
          return (
            <Card key={imp.id}>
              <CardContent className="pt-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold text-navy-900">{imp.companyName}</h2>
                    <p className="text-xs text-navy-500 mt-0.5">
                      {[imp.city, imp.countryCode].filter(Boolean).join(", ")} • {imp.businessType}
                    </p>
                  </div>
                  <Badge variant={prov.variant}>{prov.label}</Badge>
                </div>

                {imp.historicalTradeSummary && (
                  <p className="text-xs text-navy-600 leading-relaxed">
                    {imp.historicalTradeSummary}
                  </p>
                )}

                {prods.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {prods.map((p) => (
                      <Badge key={p.id} variant="navy">
                        {p.productName} {p.hsCode ? `(HS ${p.hsCode})` : ""}
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="rounded-md bg-surface-subtle p-3 text-xs space-y-1 text-navy-600">
                  <p>
                    <strong>Source:</strong> {imp.sourceName} • Collected {formatDate(imp.collectedAt)}
                  </p>
                  <p>
                    <strong>Verification:</strong>{" "}
                    <span className="capitalize">{imp.verificationStatus.replace("_", " ")}</span>
                    {imp.lastKnownImportAt
                      ? ` • Last known import: ${formatDate(imp.lastKnownImportAt)}`
                      : ""}
                  </p>
                  {canSeeContacts ? (
                    <p>
                      <strong>Public Business Contact:</strong>{" "}
                      {imp.publicContactEmail || imp.publicContactPhone || "Not published by source"}
                    </p>
                  ) : (
                    <p className="text-navy-500">
                      Sign in as a registered Supplier to inspect eligible public business contact details.
                    </p>
                  )}
                </div>

                {imp.website && (
                  <div className="flex items-center justify-between pt-2.5 border-t border-white/[0.1] text-xs">
                    <a
                      href={imp.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#7BA4FF] hover:underline"
                    >
                      <Globe className="h-3.5 w-3.5" /> Website
                    </a>
                    {imp.verificationStatus === "verified" && (
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                        <ShieldCheck className="h-3.5 w-3.5" /> Verified Entity
                      </span>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {rows.length === 0 && (
        <div className="mt-8 rounded-[6px] border border-white/[0.12] bg-[#1A162D] p-10 text-center">
          <Building2 className="h-8 w-8 text-neutral-500 mx-auto" />
          <p className="mt-2 text-sm font-medium text-white">No matching importer records</p>
          <p className="mt-1 text-xs text-neutral-400">
            Adjust filters or check active Buyer RFQs in the Supplier Portal.
          </p>
        </div>
      )}
    </div>
  );
}
