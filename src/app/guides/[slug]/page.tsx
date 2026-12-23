import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EXPORT_GUIDES } from "@/lib/guides";
import { SITE_NAME, SITE_URL } from "@/lib/env";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { Badge } from "@/components/ui/badge";

export async function generateStaticParams() {
  return EXPORT_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = EXPORT_GUIDES.find((g) => g.slug === slug);
  if (!guide) return { title: "Guide Not Found", robots: { index: false, follow: false } };
  return {
    title: guide.title,
    description: guide.summary,
    alternates: { canonical: `/guides/${guide.slug}` },
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = EXPORT_GUIDES.find((g) => g.slug === slug);
  if (!guide) notFound();

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.summary,
    dateModified: guide.lastReviewed,
    author: { "@type": "Organization", name: SITE_NAME },
    publisher: { "@type": "Organization", name: SITE_NAME },
    mainEntityOfPage: `${SITE_URL}/guides/${guide.slug}`,
  };

  return (
    <article className="container-page py-10 max-w-4xl">
      <JsonLd data={articleJsonLd} />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Export Guides", href: "/guides" },
          { label: guide.title },
        ]}
      />

      <div className="flex flex-wrap items-center gap-2 mb-3">
        <Badge variant="default">{guide.category}</Badge>
        <span className="text-xs text-navy-500">Editorial review: {guide.lastReviewed}</span>
      </div>

      <h1 className="text-3xl font-semibold text-navy-900">{guide.title}</h1>
      <p className="mt-3 text-base text-navy-600 leading-relaxed">{guide.summary}</p>

      <div className="mt-8 space-y-6">
        {guide.sections.map((s) => (
          <section key={s.heading} className="rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-navy-900">{s.heading}</h2>
            <p className="mt-2 text-sm text-navy-700 leading-relaxed">{s.body}</p>
          </section>
        ))}
      </div>

      <div className="mt-8 rounded-lg border border-slate-200 bg-surface-subtle p-4 text-xs text-navy-600">
        <strong>Reference Authorities:</strong> {guide.sources.join(" • ")}. Regulatory
        requirements change periodically; always verify shipment-specific requirements with your
        customs broker and destination importer.
      </div>

      <div className="mt-6">
        <Link href="/guides" className="text-sm font-medium text-forest-700 hover:underline">
          ← All Export Guides
        </Link>
      </div>
    </article>
  );
}
