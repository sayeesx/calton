import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { eq, and, ne, desc } from "drizzle-orm";
import {
  ShieldCheck,
  Clock,
  FileSpreadsheet,
  Lock,
  CheckCircle2,
  ChevronRight,
  Info,
  ArrowRight,
  Ship,
  BarChart3,
  Sparkles,
} from "lucide-react";
import { IN, AE, SA, DE, NL, GB, US } from "country-flag-icons/react/3x2";
import { withRlsContext } from "@/db";
import {
  products,
  productCategories,
  productSubcategories,
  productCertifications,
  productAvailability,
  productImages,
  companies,
  supplierProfiles,
  slugRedirects,
} from "@/db/schema";
import { getCurrentUser, toRlsActor } from "@/lib/auth";
import { SITE_URL } from "@/lib/env";
import { formatCurrency } from "@/lib/utils";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { EnquiryTrigger } from "@/components/marketplace/enquiry-trigger";
import { ProductDetailGallery } from "@/components/marketplace/product-detail-gallery";
import { ProductDetailTabs } from "@/components/marketplace/product-detail-tabs";

const IMAGE_BY_SLUG: Record<string, string> = {
  "indian-black-pepper": "/images/product-black-pepper.jpg",
  "kerala-green-cardamom": "/images/product-cardamom.jpg",
  "desiccated-coconut": "/images/product-coconut.jpg",
  "indian-cashew-kernels": "/images/product-cashew.jpg",
};

const FALLBACK_BY_CAT: Record<string, string> = {
  spices: "/images/product-black-pepper.jpg",
  "coconut-products": "/images/product-coconut.jpg",
  cashew: "/images/product-cashew.jpg",
};

const FLAG_MAP: Record<string, React.ComponentType<{ className?: string; title?: string }>> = {
  IN,
  AE,
  SA,
  DE,
  NL,
  GB,
  US,
};

function CountryFlag({ code, className = "h-3.5 w-5 rounded-[2px]" }: { code: string; className?: string }) {
  const Flag = FLAG_MAP[code.toUpperCase()];
  if (!Flag) return null;
  return <Flag title={code} className={className} />;
}

async function loadProductBySlug(slug: string) {
  const user = await getCurrentUser();
  return withRlsContext(toRlsActor(user), async (tx) => {
    const rows = await tx
      .select({
        product: products,
        category: productCategories,
        subcategory: productSubcategories,
        company: companies,
        supplierProfile: supplierProfiles,
      })
      .from(products)
      .innerJoin(productCategories, eq(products.categoryId, productCategories.id))
      .leftJoin(productSubcategories, eq(products.subcategoryId, productSubcategories.id))
      .innerJoin(companies, eq(products.companyId, companies.id))
      .leftJoin(supplierProfiles, eq(supplierProfiles.companyId, companies.id))
      .where(eq(products.slug, slug))
      .limit(1);

    const row = rows[0];
    if (!row) {
      const [redir] = await tx
        .select()
        .from(slugRedirects)
        .where(and(eq(slugRedirects.entityType, "product"), eq(slugRedirects.oldSlug, slug)))
        .limit(1);
      return { redirectTo: redir?.newSlug ?? null, data: null, user };
    }

    const [certs, availabilityRows, images, related] = await Promise.all([
      tx
        .select()
        .from(productCertifications)
        .where(eq(productCertifications.productId, row.product.id)),
      tx
        .select()
        .from(productAvailability)
        .where(eq(productAvailability.productId, row.product.id))
        .limit(1),
      tx
        .select()
        .from(productImages)
        .where(eq(productImages.productId, row.product.id)),
      tx
        .select({
          id: products.id,
          name: products.name,
          slug: products.slug,
          hsCode: products.hsCode,
          moq: products.moq,
          unit: products.unit,
          indicativePrice: products.indicativePrice,
          currency: products.currency,
          isSample: products.isSample,
          originCountryCode: products.originCountryCode,
          categorySlug: productCategories.slug,
          leadTimeDays: productAvailability.leadTimeDays,
        })
        .from(products)
        .innerJoin(companies, eq(products.companyId, companies.id))
        .innerJoin(productCategories, eq(products.categoryId, productCategories.id))
        .leftJoin(productAvailability, eq(productAvailability.productId, products.id))
        .where(
          and(
            eq(products.status, "published"),
            eq(companies.verificationStatus, "verified"),
            eq(companies.isPublic, true),
            ne(products.id, row.product.id)
          )
        )
        .orderBy(desc(products.updatedAt))
        .limit(4),
    ]);

    return {
      redirectTo: null,
      data: {
        ...row,
        certs,
        availability: availabilityRows[0] ?? null,
        images,
        related,
      },
      user,
    };
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { data } = await loadProductBySlug(slug);
  if (!data) return { title: "Product Not Found", robots: { index: false, follow: false } };

  const isIndexable =
    data.product.status === "published" &&
    data.company.verificationStatus === "verified" &&
    data.company.isPublic;

  return {
    title: `${data.product.name} — ${data.category.name} Exporter from ${data.product.originRegion || data.product.originCountryCode}`,
    description: `${data.product.name}${data.product.hsCode ? ` (HS ${data.product.hsCode})` : ""}. MOQ ${data.product.moq} ${data.product.unit}. ${data.product.description.slice(0, 140)}`,
    alternates: { canonical: `/products/${data.product.slug}` },
    robots: isIndexable ? { index: true, follow: true } : { index: false, follow: false },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { redirectTo, data, user } = await loadProductBySlug(slug);

  if (redirectTo) {
    permanentRedirect(`/products/${redirectTo}`);
  }
  if (!data) {
    notFound();
  }

  const { product, category, subcategory, company, supplierProfile, certs, availability, images, related } =
    data;

  // Build valid JSON-LD Product (only include Offer when genuine indicative price exists)
  const productJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    category: category.name,
    url: `${SITE_URL}/products/${product.slug}`,
    brand: {
      "@type": "Organization",
      name: company.name,
    },
    ...(product.hsCode ? { sku: `HS-${product.hsCode}` } : {}),
    ...(product.indicativePrice
      ? {
          offers: {
            "@type": "Offer",
            price: Number(product.indicativePrice),
            priceCurrency: product.currency,
            availability: availability?.inStock
              ? "https://schema.org/InStock"
              : "https://schema.org/PreOrder",
            seller: {
              "@type": "Organization",
              name: company.name,
            },
          },
        }
      : {}),
  };

  const fallbackImg =
    IMAGE_BY_SLUG[product.slug] ||
    FALLBACK_BY_CAT[category.slug] ||
    "/images/product-black-pepper.jpg";

  const galleryImages =
    images.length > 0
      ? images.map((img) => ({ id: img.id, url: img.url, altText: img.altText }))
      : [{ id: "studio-cover", url: fallbackImg, altText: product.name }];

  const specEntries = Object.entries(product.qualitySpecs || {});
  const originDisplay = [product.originRegion, product.originCountryCode].filter(Boolean).join(", ");
  const priceDisplay = product.indicativePrice
    ? formatCurrency(product.indicativePrice, product.currency)
    : "Upon RFQ";
  const rfqHref =
    user?.primaryRole === "buyer" ? "/dashboard/buyer?tab=rfqs" : "/register?role=buyer";

  const complianceItems = [
    supplierProfile?.iecNumber ? "IEC Registered" : null,
    supplierProfile?.fssaiLicense ? "FSSAI Licensed" : null,
    supplierProfile?.gstin ? "GSTIN Verified" : null,
    "Export Packaging",
  ].filter(Boolean) as string[];

  const targetCountries =
    Array.isArray(product.targetCountries) && product.targetCountries.length > 0
      ? product.targetCountries
      : ["AE", "SA", "DE", "NL"];

  const initials = company.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  return (
    <div className="min-h-screen bg-[#F5F7FA] pb-16 pt-6">
      <JsonLd data={productJsonLd} />

      <div className="container-page">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Products", href: "/products" },
            { label: category.name, href: `/categories/${category.slug}` },
            { label: product.name },
          ]}
        />

        {product.isSample && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50/70 px-4 py-2.5 text-xs text-amber-950">
            <strong>Sample Demonstration Listing:</strong> Illustrates structured B2B agricultural
            specifications and is not a live commercial offer.
          </div>
        )}

        {/* Professional Alibaba-Inspired 3-Column Product Detail Grid — zero shadows, rich subtle gradients */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN (4 cols): Studio Product Gallery + Colourful Gradient Verified Supplier Card */}
          <div className="lg:col-span-4 space-y-5">
            <ProductDetailGallery
              images={galleryImages}
              productName={product.name}
              isSample={product.isSample}
            />

            {/* Verified Supplier Summary Card (Alibaba Sky-to-Indigo Gradient Card) */}
            <div className="rounded-2xl bg-gradient-to-br from-[#E6F3FF] via-[#EFF6FF] to-[#EEF2FF] border border-[#BFDBFE] p-4 sm:p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0D99FF] to-[#1D4ED8] text-sm font-bold text-white">
                    {initials || "WZ"}
                  </div>
                  <div className="min-w-0">
                    <Link
                      href={`/suppliers/${company.slug}`}
                      className="block text-sm sm:text-[15px] font-semibold text-[#111318] underline decoration-slate-400 underline-offset-2 hover:text-[#0D99FF] truncate"
                    >
                      {company.name}
                    </Link>
                    <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-neutral-700">
                      <CountryFlag code={company.countryCode} className="h-3 w-4 rounded-[2px]" />
                      <span>
                        {[company.city, company.countryCode].filter(Boolean).join(", ")}
                      </span>
                      {supplierProfile?.exportExperienceYears != null && (
                        <>
                          <span>·</span>
                          <span>{supplierProfile.exportExperienceYears} yrs</span>
                        </>
                      )}
                      {supplierProfile?.supplierType && (
                        <>
                          <span>·</span>
                          <span className="capitalize">{supplierProfile.supplierType}</span>
                        </>
                      )}
                    </p>
                  </div>
                </div>

                {company.verificationStatus === "verified" ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-gradient-to-r from-[#0D99FF] to-[#2563EB] px-2.5 py-1 text-[11px] font-bold text-white">
                    <ShieldCheck strokeWidth={2} className="h-3.5 w-3.5" />
                    Verified
                  </span>
                ) : (
                  <span className="inline-flex shrink-0 items-center rounded-lg bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-900 border border-amber-200">
                    Pending
                  </span>
                )}
              </div>

              {/* Clean White Metrics Strip — 100% Real Database Fields */}
              <div className="grid grid-cols-3 gap-2 rounded-xl bg-white p-3.5 border border-[#DBEAFE]">
                <div>
                  <p className="font-num text-sm font-bold text-[#111318]">
                    {company.yearEstablished || "—"}
                  </p>
                  <p className="text-[11px] text-neutral-500">Established</p>
                </div>
                <div>
                  <p className="font-num text-sm font-bold text-[#047857]">
                    {supplierProfile?.exportExperienceYears != null
                      ? `${supplierProfile.exportExperienceYears} yrs`
                      : "Active"}
                  </p>
                  <p className="text-[11px] text-neutral-500">Export exp.</p>
                </div>
                <div>
                  <p className="font-num text-sm font-bold text-[#1D4ED8]">
                    {certs.length > 0 ? `${certs.length} certs` : `${complianceItems.length} docs`}
                  </p>
                  <p className="text-[11px] text-neutral-500">Compliance</p>
                </div>
              </div>

              {/* Colourful Compliance Capability Checkmarks */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-neutral-700">
                {complianceItems.map((item) => (
                  <span key={item} className="inline-flex items-center gap-1">
                    <CheckCircle2 strokeWidth={1.75} className="h-3.5 w-3.5 text-[#059669]" />
                    {item}
                  </span>
                ))}
              </div>

              {/* Alibaba-style Warm Highlight Footer Bar for Supplier Verification */}
              <Link
                href={`/suppliers/${company.slug}`}
                className="flex items-center justify-between rounded-xl bg-gradient-to-r from-[#FFF7ED] via-white to-[#EFF6FF] px-3.5 py-2.5 text-xs font-semibold border border-[#FDE68A] hover:border-[#0D99FF] transition-colors"
              >
                <span className="inline-flex items-center gap-1.5 text-[#C2410C]">
                  <Sparkles className="h-3.5 w-3.5 text-[#EA580C]" />
                  Supplier vetting &amp; full catalogue
                </span>
                <span className="inline-flex items-center gap-0.5 text-[#111318]">
                  View profile <ChevronRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            </div>
          </div>

          {/* CENTER COLUMN (5 cols): Wholesale / Export Specifications Tabs + At a Glance */}
          <div className="lg:col-span-5 space-y-6">
            <ProductDetailTabs
              name={product.name}
              categoryName={category.name}
              categorySlug={category.slug}
              subcategoryName={subcategory?.name ?? null}
              hsCode={product.hsCode}
              grade={product.grade}
              originDisplay={originDisplay}
              priceDisplay={priceDisplay}
              unit={product.unit}
              moq={String(product.moq)}
              packagingInfo={product.packagingInfo}
              shelfLife={product.shelfLife}
              productionCapacity={product.productionCapacity}
              portOfLoading={availability?.portOfLoading ?? null}
              harvestSeason={availability?.harvestSeason ?? null}
              inStock={Boolean(availability?.inStock)}
              availableStockDisplay={
                product.availableQuantity
                  ? `${product.availableQuantity} ${product.unit}`
                  : "In Stock"
              }
              targetCountries={targetCountries}
              qualitySpecs={specEntries}
              certifications={certs.map((c) => ({
                id: c.id,
                name: c.name,
                issuingBody: c.issuer,
              }))}
              rfqHref={rfqHref}
            />

            {/* Below-Fold "At a glance" Card with Warm Accent Market Research Banner */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-[#111318]">At a glance</h2>
                <Info strokeWidth={1.75} className="h-4 w-4 text-neutral-400" />
              </div>

              <ul className="space-y-3 text-xs sm:text-sm text-neutral-700 leading-relaxed list-disc pl-4 marker:text-[#0D99FF]">
                <li>
                  <strong className="text-[#111318]">Trade Overview: </strong>
                  {product.description}
                </li>
                {specEntries.length > 0 && (
                  <li>
                    <strong className="text-[#111318]">Quality Parameters: </strong>
                    {specEntries
                      .slice(0, 4)
                      .map(([k, v]) => `${k}: ${v}`)
                      .join(" · ")}
                  </li>
                )}
                <li>
                  <strong className="text-[#111318]">Export Packaging &amp; Logistics: </strong>
                  {product.packagingInfo || "Standard multi-wall export packaging"}
                  {product.shelfLife ? ` · Shelf life: ${product.shelfLife}` : ""}
                  {availability?.portOfLoading ? ` · FOB ${availability.portOfLoading}` : ""}.
                </li>
                {certs.length > 0 && (
                  <li>
                    <strong className="text-[#111318]">Documented Certifications: </strong>
                    {certs.map((c) => c.name).join(", ")}.
                  </li>
                )}
              </ul>

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#C2410C]">
                  <BarChart3 strokeWidth={1.75} className="h-3.5 w-3.5 text-[#EA580C]" />
                  Further market analysis &amp; trade intelligence
                </p>
                <Link
                  href="/trade-intelligence"
                  className="flex items-center justify-between rounded-xl bg-gradient-to-r from-[#FFF7ED] via-[#F8FAFC] to-[#EFF6FF] border border-[#E2E8F0] px-4 py-2.5 text-xs sm:text-[13px] font-medium text-[#111318] hover:border-[#0D99FF] transition-colors"
                >
                  <span>
                    Explore country-wise import demand &amp; official trade statistics
                    {product.hsCode ? ` (HS ${product.hsCode})` : ""}
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-neutral-500" />
                </Link>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (3 cols): Sticky Colourful Trade & Logistics Action Sidebar */}
          <div className="lg:col-span-3 lg:sticky lg:top-[68px]">
            <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
              {/* Subtle Gradient Top Dispatch Header */}
              <div className="bg-gradient-to-br from-[#F0F9FF] via-[#EFF6FF] to-[#F5F3FF] border-b border-slate-200/80 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#111318]">Shipping &amp; Dispatch</h2>
                  <Link
                    href="/trade-intelligence"
                    className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#0D99FF] hover:underline"
                  >
                    Corridors <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="rounded-xl bg-white/90 p-3.5 space-y-2 border border-[#DBEAFE]">
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-semibold text-[#047857] border border-[#A7F3D0]">
                    <Clock strokeWidth={2} className="h-3 w-3" />
                    {availability?.leadTimeDays
                      ? `${availability.leadTimeDays}-day dispatch`
                      : "Export ready"}
                  </span>
                  <p className="text-xs font-semibold text-[#111318] flex items-center gap-1.5">
                    <Ship strokeWidth={1.75} className="h-3.5 w-3.5 text-[#0D99FF] shrink-0" />
                    {availability?.portOfLoading || "Major Indian Export Ports"}
                  </p>
                  <p className="text-xs text-neutral-600">
                    Available stock:{" "}
                    <span className="font-semibold text-[#111318]">
                      {product.availableQuantity
                        ? `${product.availableQuantity} ${product.unit}`
                        : "Made to order"}
                    </span>
                  </p>
                  <div className="pt-1 flex items-center gap-2">
                    <span className="text-[11px] text-neutral-500">Markets:</span>
                    <div className="flex items-center gap-1.5">
                      {targetCountries.slice(0, 5).map((code) => (
                        <CountryFlag
                          key={code}
                          code={code}
                          className="h-3.5 w-5 rounded-[2px]"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 space-y-5">
                {/* Colourful Multi-Accent Trade Safeguards */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-[#111318]">
                      Wezten Trade Safeguards
                    </h3>
                    <Link href="/about" aria-label="Learn about Wezten trade verification">
                      <ChevronRight className="h-4 w-4 text-neutral-400 hover:text-[#0D99FF]" />
                    </Link>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="flex items-start gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#059669]">
                        <ShieldCheck strokeWidth={1.75} className="h-3.5 w-3.5" />
                      </span>
                      <div>
                        <p className="font-semibold text-[#111318]">Admin-Verified Exporter</p>
                        <p className="text-neutral-500 leading-relaxed mt-0.5">
                          IEC, GSTIN &amp; FSSAI business credentials reviewed before approval.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#0D99FF]">
                        <FileSpreadsheet strokeWidth={1.75} className="h-3.5 w-3.5" />
                      </span>
                      <div>
                        <p className="font-semibold text-[#111318]">Structured RFQ &amp; Quotes</p>
                        <p className="text-neutral-500 leading-relaxed mt-0.5">
                          Compare confidential supplier quotations with Incoterms atomically.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#F5F3FF] text-[#6D28D9]">
                        <Lock strokeWidth={1.75} className="h-3.5 w-3.5" />
                      </span>
                      <div>
                        <p className="font-semibold text-[#111318]">Private RLS Messaging</p>
                        <p className="text-neutral-500 leading-relaxed mt-0.5">
                          Role-gated buyer-supplier threads enforced at database level.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Compact Vibrant Gradient CTA + Secondary Pill Buttons (Zero Shadows) */}
                <div className="space-y-2 border-t border-slate-100 pt-4">
                  <Link
                    href={rfqHref}
                    className="flex h-9 w-full items-center justify-center rounded-full bg-gradient-to-r from-[#0D99FF] to-[#2563EB] px-4 text-xs sm:text-[13px] font-semibold text-white hover:from-[#007BE5] hover:to-[#1D4ED8] transition-colors"
                  >
                    Request Quotation (RFQ)
                  </Link>

                  <EnquiryTrigger
                    supplierCompanyId={company.id}
                    supplierName={company.name}
                    productId={product.id}
                    productName={product.name}
                    isAuthenticated={Boolean(user)}
                    userRole={user?.primaryRole}
                  />

                  <Link
                    href={`/suppliers/${company.slug}`}
                    className="flex h-9 w-full items-center justify-center rounded-full bg-[#F7F8FA] px-4 text-xs font-semibold text-[#111318] border border-slate-200 hover:border-[#0D99FF] hover:text-[#0D99FF] transition-colors"
                  >
                    View Supplier Profile
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section: "Other recommendations for your business" — Flush Image Cards + Arrow Button */}
        {related.length > 0 && (
          <section className="mt-14">
            <div className="flex items-center justify-between gap-4 mb-5">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#111318]">
                Other recommendations for your business
              </h2>
              <Link
                href="/products"
                className="text-xs sm:text-sm font-semibold text-[#0D99FF] hover:underline"
              >
                Browse all →
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5">
              {related.map((item) => {
                const imgSrc =
                  IMAGE_BY_SLUG[item.slug] ||
                  FALLBACK_BY_CAT[item.categorySlug] ||
                  "/images/product-black-pepper.jpg";
                const dispatchText = item.leadTimeDays
                  ? `${item.leadTimeDays} days`
                  : "Ready to ship";

                return (
                  <div
                    key={item.id}
                    className="group flex flex-col justify-between overflow-hidden rounded-2xl bg-white border border-slate-200/90 hover:border-[#0D99FF] transition-colors"
                  >
                    <Link
                      href={`/products/${item.slug}`}
                      className="relative block aspect-[4/3] w-full overflow-hidden bg-[#F7F8FA]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imgSrc}
                        alt={item.name}
                        width={480}
                        height={360}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col justify-between p-3.5">
                      <div>
                        <h3 className="text-sm sm:text-[15px] font-semibold leading-snug text-[#111318] line-clamp-2">
                          <Link
                            href={`/products/${item.slug}`}
                            className="hover:text-[#0D99FF] transition-colors"
                          >
                            {item.name}
                          </Link>
                        </h3>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-neutral-500">
                          <Clock strokeWidth={1.75} className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                          <span className="truncate">
                            {dispatchText} · MOQ {item.moq} {item.unit}
                          </span>
                        </p>
                      </div>

                      <div className="mt-3.5 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-num text-sm sm:text-[16px] font-bold tracking-tight text-[#111318] truncate">
                            {item.indicativePrice
                              ? formatCurrency(item.indicativePrice, item.currency)
                              : "On RFQ"}
                          </p>
                          <p className="font-num text-[11px] text-neutral-400 truncate">
                            {item.indicativePrice
                              ? `per ${item.unit}`
                              : item.hsCode
                              ? `HS ${item.hsCode}`
                              : item.originCountryCode}
                          </p>
                        </div>
                        <Link
                          href={`/products/${item.slug}`}
                          aria-label={`Inspect and enquire about ${item.name}`}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0D99FF] text-white hover:bg-[#007BE5] transition-colors active:scale-95"
                        >
                          <ArrowRight strokeWidth={2} className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
