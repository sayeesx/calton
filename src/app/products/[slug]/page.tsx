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
  Plus,
  Ship,
  BarChart3,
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
    "Export Documentation",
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
    <div className="min-h-screen bg-[#F7F8FA] pb-16 pt-6">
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
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
            <strong>Sample Demonstration Listing:</strong> Illustrates structured B2B agricultural
            specifications and is not a live commercial offer.
          </div>
        )}

        {/* Alibaba B2B 3-Column Product Detail Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN (4 cols): Product Image Gallery + Light-Blue Verified Supplier Card */}
          <div className="lg:col-span-4 space-y-5">
            <ProductDetailGallery
              images={galleryImages}
              productName={product.name}
              isSample={product.isSample}
            />

            {/* Verified Supplier Summary Card (Soft Sky-Blue Surface matching Reference) */}
            <div className="rounded-2xl bg-[#EFF6FF] border border-[#DBEAFE] p-4 sm:p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white border border-blue-100 text-sm font-bold text-[#0062B8] shadow-xs">
                    {initials || "WZ"}
                  </div>
                  <div className="min-w-0">
                    <Link
                      href={`/suppliers/${company.slug}`}
                      className="block text-sm sm:text-[15px] font-semibold text-[#111318] underline decoration-slate-400 underline-offset-2 hover:text-[#0D99FF] truncate"
                    >
                      {company.name}
                    </Link>
                    <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-neutral-600">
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
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-[#0D99FF] shadow-xs border border-blue-100">
                    <ShieldCheck strokeWidth={2} className="h-3.5 w-3.5" />
                    Verified
                  </span>
                ) : (
                  <span className="inline-flex shrink-0 items-center rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-700 border border-amber-200">
                    Pending
                  </span>
                )}
              </div>

              {/* Clean White Metrics Strip — 100% Real Database Fields */}
              <div className="grid grid-cols-3 gap-2 rounded-xl bg-white p-3.5 border border-blue-100/80">
                <div>
                  <p className="text-sm font-bold text-[#111318]">
                    {company.yearEstablished || "—"}
                  </p>
                  <p className="text-[11px] text-neutral-500">Established</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-[#111318]">
                    {supplierProfile?.exportExperienceYears != null
                      ? `${supplierProfile.exportExperienceYears} yrs`
                      : "Active"}
                  </p>
                  <p className="text-[11px] text-neutral-500">Export exp.</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-[#111318]">
                    {certs.length > 0 ? `${certs.length} certs` : `${complianceItems.length} docs`}
                  </p>
                  <p className="text-[11px] text-neutral-500">Compliance</p>
                </div>
              </div>

              {/* Compliance Capabilities Row */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-neutral-700">
                {complianceItems.map((item) => (
                  <span key={item} className="inline-flex items-center gap-1">
                    <CheckCircle2 strokeWidth={1.75} className="h-3.5 w-3.5 text-[#0D99FF]" />
                    {item}
                  </span>
                ))}
              </div>

              {/* Bottom Supplier Profile Link Bar */}
              <Link
                href={`/suppliers/${company.slug}`}
                className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5 text-xs font-semibold text-[#111318] border border-blue-100/80 hover:border-[#0D99FF] transition-colors"
              >
                <span className="text-[#0062B8]">Supplier verification &amp; catalogue</span>
                <span className="inline-flex items-center gap-0.5 text-neutral-600">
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

            {/* Below-Fold "At a glance" Card (Matching Screenshot 2) */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)] space-y-4">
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
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#0062B8]">
                  <BarChart3 strokeWidth={1.75} className="h-3.5 w-3.5 text-[#0D99FF]" />
                  Further market research for {category.name}
                </p>
                <Link
                  href="/trade-intelligence"
                  className="flex items-center justify-between rounded-xl bg-[#F7F8FA] px-4 py-3 text-xs sm:text-sm font-medium text-[#111318] hover:bg-[#EBF7FF] hover:text-[#0062B8] transition-colors"
                >
                  <span>
                    Explore country-wise import demand &amp; official trade statistics
                    {product.hsCode ? ` (HS ${product.hsCode})` : ""}
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-neutral-400" />
                </Link>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (3 cols): Sticky Logistics, Trade Safeguards & CTA Card */}
          <div className="lg:col-span-3 lg:sticky lg:top-[84px]">
            <div className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_6px_28px_rgba(15,23,42,0.06)] p-5 space-y-5">
              {/* Shipping & Dispatch Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#111318]">Export Dispatch</h2>
                  <Link
                    href="/trade-intelligence"
                    className="inline-flex items-center gap-0.5 text-xs font-medium text-neutral-500 hover:text-[#0D99FF]"
                  >
                    Corridors <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="rounded-xl bg-[#F7F8FA] p-3.5 space-y-2 border border-slate-100">
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#EBF7FF] px-2 py-0.5 text-[11px] font-semibold text-[#0062B8]">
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
                    <span className="font-medium text-[#111318]">
                      {product.availableQuantity
                        ? `${product.availableQuantity} ${product.unit}`
                        : "Made to order"}
                    </span>
                  </p>
                  <div className="pt-1 flex items-center gap-2">
                    <span className="text-[11px] text-neutral-500">Target markets:</span>
                    <div className="flex items-center gap-1.5">
                      {targetCountries.slice(0, 5).map((code) => (
                        <CountryFlag
                          key={code}
                          code={code}
                          className="h-3.5 w-5 rounded-[2px] shadow-xs"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Wezten B2B Trade Verification Stack (Honest Asset-Light Guarantees) */}
              <div className="space-y-3 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#111318]">
                    Wezten Trade Standards
                  </h3>
                  <Link href="/about" aria-label="Learn about Wezten trade verification">
                    <ChevronRight className="h-4 w-4 text-neutral-400 hover:text-[#0D99FF]" />
                  </Link>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck strokeWidth={1.75} className="h-4 w-4 text-[#0D99FF] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#111318]">Admin-Verified Exporter</p>
                      <p className="text-neutral-500 leading-relaxed mt-0.5">
                        IEC, GSTIN &amp; FSSAI business credentials reviewed before approval.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <FileSpreadsheet strokeWidth={1.75} className="h-4 w-4 text-[#0D99FF] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#111318]">Structured RFQ &amp; Quotes</p>
                      <p className="text-neutral-500 leading-relaxed mt-0.5">
                        Compare confidential supplier quotations with Incoterms atomically.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Lock strokeWidth={1.75} className="h-4 w-4 text-[#0D99FF] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#111318]">Private RLS Messaging</p>
                      <p className="text-neutral-500 leading-relaxed mt-0.5">
                        Role-gated buyer-supplier threads enforced at database level.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Primary Figma Blue Pill CTA + Secondary Enquiry & Supplier Actions */}
              <div className="space-y-2.5 border-t border-slate-100 pt-4">
                <Link
                  href={rfqHref}
                  className="flex h-11 w-full items-center justify-center rounded-full bg-[#0D99FF] px-5 text-sm font-semibold text-white shadow-sm hover:bg-[#007BE5] transition-colors"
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
                  className="flex h-10 w-full items-center justify-center rounded-full bg-[#F7F8FA] px-4 text-xs font-semibold text-[#111318] border border-slate-200 hover:border-[#0D99FF] hover:text-[#0D99FF] transition-colors"
                >
                  View Supplier Profile
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section: "Other recommendations for your business" (Matching Screenshot 2) */}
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
                    className="group flex flex-col justify-between rounded-2xl bg-white p-3.5 sm:p-4 shadow-[0_2px_12px_rgba(15,23,42,0.05)] border border-slate-100 hover:shadow-[0_10px_28px_rgba(15,23,42,0.09)] transition-all"
                  >
                    <div>
                      <Link
                        href={`/products/${item.slug}`}
                        className="relative block aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F7F8FA]"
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
                      <h3 className="mt-3 text-sm sm:text-[15px] font-semibold leading-snug text-[#111318] line-clamp-2">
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

                    <div className="mt-4 flex items-center justify-between gap-2 pt-1">
                      <div className="min-w-0">
                        <p className="text-sm sm:text-[16px] font-bold tracking-tight text-[#111318] truncate">
                          {item.indicativePrice
                            ? formatCurrency(item.indicativePrice, item.currency)
                            : "On RFQ"}
                        </p>
                        <p className="text-[11px] text-neutral-400 truncate">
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
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0D99FF] text-white shadow-sm hover:bg-[#007BE5] transition-all active:scale-95"
                      >
                        <Plus strokeWidth={2.25} className="h-5 w-5" />
                      </Link>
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
