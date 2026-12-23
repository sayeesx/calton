import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { eq, and } from "drizzle-orm";
import { MapPin, Package, ShieldCheck, Ship, Award, Clock } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EnquiryTrigger } from "@/components/marketplace/enquiry-trigger";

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

    const certs = await tx
      .select()
      .from(productCertifications)
      .where(eq(productCertifications.productId, row.product.id));

    const [availability] = await tx
      .select()
      .from(productAvailability)
      .where(eq(productAvailability.productId, row.product.id))
      .limit(1);

    const images = await tx
      .select()
      .from(productImages)
      .where(eq(productImages.productId, row.product.id));

    return {
      redirectTo: null,
      data: { ...row, certs, availability: availability ?? null, images },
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

  const { product, category, subcategory, company, supplierProfile, certs, availability, images } =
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

  const specEntries = Object.entries(product.qualitySpecs || {});

  return (
    <div className="container-page py-10">
      <JsonLd data={productJsonLd} />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Products", href: "/products" },
          { label: category.name, href: `/categories/${category.slug}` },
          { label: product.name },
        ]}
      />

      {product.isSample && (
        <div className="mb-6 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <strong>Sample Demonstration Listing:</strong> This record illustrates structured B2B
          agricultural specifications and is not a live commercial offer.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Specifications */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <Badge variant="default">{category.name}</Badge>
              {subcategory && <Badge variant="neutral">{subcategory.name}</Badge>}
              {product.hsCode && <Badge variant="navy">HS Code: {product.hsCode}</Badge>}
              {product.grade && <Badge variant="info">Grade: {product.grade}</Badge>}
            </div>
            <h1 className="text-3xl font-semibold text-navy-900">{product.name}</h1>
            <p className="mt-2 flex items-center gap-2 text-sm text-navy-600">
              <MapPin className="h-4 w-4 text-forest-700" />
              Origin: {product.originRegion ? `${product.originRegion}, ` : ""}
              {product.originCountryCode}
            </p>
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {images.map((img) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={img.id}
                  src={img.url}
                  alt={img.altText}
                  width={img.width || 600}
                  height={img.height || 400}
                  className="aspect-[4/3] w-full rounded-lg border border-slate-200 object-cover"
                />
              ))}
            </div>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Product Description &amp; Trade Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-navy-700 leading-relaxed">
              <p>{product.description}</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-100">
                <div>
                  <span className="text-xs text-navy-500 block">Minimum Order (MOQ)</span>
                  <span className="font-semibold text-navy-900">
                    {product.moq} {product.unit}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-navy-500 block">Available Stock</span>
                  <span className="font-semibold text-navy-900">
                    {product.availableQuantity
                      ? `${product.availableQuantity} ${product.unit}`
                      : "Made to order"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-navy-500 block">Indicative Price</span>
                  <span className="font-semibold text-navy-900">
                    {product.indicativePrice
                      ? `${formatCurrency(product.indicativePrice, product.currency)} / ${product.unit}`
                      : "Upon RFQ"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-navy-500 block">Production Capacity</span>
                  <span className="font-semibold text-navy-900">
                    {product.productionCapacity || "On request"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {specEntries.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Quality Specifications</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <table className="w-full text-sm">
                  <tbody>
                    {specEntries.map(([k, v]) => (
                      <tr key={k} className="border-b border-slate-100 last:border-0">
                        <th className="w-1/3 bg-surface-subtle px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-navy-600">
                          {k}
                        </th>
                        <td className="px-5 py-3 text-navy-900">{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Packaging, Logistics &amp; Certifications</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="flex items-start gap-2.5">
                <Package className="h-4 w-4 text-forest-700 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold uppercase text-navy-500">Packaging</p>
                  <p className="text-navy-800">{product.packagingInfo || "Standard export packaging"}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-forest-700 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold uppercase text-navy-500">Shelf Life &amp; Lead Time</p>
                  <p className="text-navy-800">
                    {product.shelfLife || "—"}
                    {availability?.leadTimeDays ? ` • Dispatch in ~${availability.leadTimeDays} days` : ""}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Ship className="h-4 w-4 text-forest-700 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold uppercase text-navy-500">Port of Loading &amp; Season</p>
                  <p className="text-navy-800">
                    {availability?.portOfLoading || "Major Indian Export Ports"}
                    {availability?.harvestSeason ? ` • ${availability.harvestSeason}` : ""}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Award className="h-4 w-4 text-forest-700 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold uppercase text-navy-500">Certifications</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {certs.length > 0 ? (
                      certs.map((c) => (
                        <Badge key={c.id} variant="success">
                          {c.name}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-navy-500">Available upon verification</span>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Supplier Sidebar & Enquiry Box */}
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Supplier Profile</CardTitle>
                {company.verificationStatus === "verified" ? (
                  <Badge variant="success">
                    <ShieldCheck className="h-3 w-3" /> Verified
                  </Badge>
                ) : (
                  <Badge variant="warning">Unverified</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Link
                  href={`/suppliers/${company.slug}`}
                  className="text-base font-semibold text-navy-900 hover:text-forest-700"
                >
                  {company.name}
                </Link>
                <p className="mt-1 text-xs text-navy-500">
                  {[company.city, company.state, company.countryCode].filter(Boolean).join(", ")}
                </p>
              </div>
              {supplierProfile && (
                <dl className="grid grid-cols-2 gap-2 text-xs border-t border-slate-100 pt-3">
                  <div>
                    <dt className="text-navy-500">Business Type</dt>
                    <dd className="font-medium capitalize text-navy-900">
                      {supplierProfile.supplierType}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-navy-500">Export Experience</dt>
                    <dd className="font-medium text-navy-900">
                      {supplierProfile.exportExperienceYears ?? 0} years
                    </dd>
                  </div>
                </dl>
              )}

              <EnquiryTrigger
                supplierCompanyId={company.id}
                supplierName={company.name}
                productId={product.id}
                productName={product.name}
                isAuthenticated={Boolean(user)}
                userRole={user?.primaryRole}
              />

              <div className="pt-2 border-t border-slate-100 text-center">
                <Link
                  href={`/suppliers/${company.slug}`}
                  className="text-xs font-medium text-forest-700 hover:underline"
                >
                  View full supplier profile &amp; catalogue →
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-5 space-y-2 text-xs text-navy-600">
              <p className="font-semibold text-navy-900">Need multiple quotes?</p>
              <p>
                Publish a structured Request for Quotation (RFQ) to receive comparable offers from
                verified Indian exporters.
              </p>
              <Link
                href={user?.primaryRole === "buyer" ? "/dashboard/buyer?tab=rfqs" : "/register?role=buyer"}
                className="inline-block font-semibold text-forest-700 hover:underline"
              >
                Create Buyer RFQ →
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
