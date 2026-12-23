import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, ArrowRight } from "lucide-react";
import { EXPORT_GUIDES } from "@/lib/guides";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Agricultural Export Guides & Compliance Resources",
  description:
    "Editorial guides on Indian spice export documentation, EU MRL & phytosanitary compliance, GCC import requirements, and cashew kernel grading.",
  alternates: { canonical: "/guides" },
};

export default function GuidesIndexPage() {
  return (
    <div className="container-page py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Export Guides" }]} />

      <div className="max-w-3xl">
        <h1 className="text-3xl font-semibold text-navy-900">
          Agricultural Export &amp; Sourcing Guides
        </h1>
        <p className="mt-2 text-sm text-navy-600">
          Editorially reviewed documentation, grading, and destination compliance guides for
          agricultural trade between India, the GCC, and Europe.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        {EXPORT_GUIDES.map((g) => (
          <Card key={g.slug} className="flex flex-col justify-between hover:border-forest-400 transition-colors">
            <CardHeader>
              <div className="flex items-center justify-between gap-2 mb-1">
                <Badge variant="default">{g.category}</Badge>
                <span className="text-xs text-navy-400">Reviewed {g.lastReviewed}</span>
              </div>
              <CardTitle className="text-lg">
                <Link href={`/guides/${g.slug}`} className="hover:text-forest-700">
                  {g.title}
                </Link>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-navy-600 leading-relaxed">{g.summary}</p>
              <Link
                href={`/guides/${g.slug}`}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-forest-700 hover:underline"
              >
                <BookOpen className="h-4 w-4" /> Read guide <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
