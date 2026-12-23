import type { Metadata } from "next";
import Link from "next/link";
import { SITE_NAME } from "@/lib/env";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: `Contact ${SITE_NAME}`,
  description: "Contact the platform verification, data provenance, and onboarding team.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="container-page py-10 max-w-3xl space-y-6">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />

      <h1 className="text-3xl font-semibold text-navy-900">Contact &amp; Verification Desk</h1>
      <p className="text-sm text-navy-600 leading-relaxed">
        For supplier verification inquiries, official trade dataset corrections, or buyer
        onboarding support, use your registered portal or reach our compliance team.
      </p>

      <Card>
        <CardHeader>
          <CardTitle>Onboarding &amp; Verification Channels</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-navy-700">
          <p>
            <strong>Supplier Verification:</strong> Upload IEC, GSTIN, FSSAI, or incorporation
            documents directly inside your{" "}
            <Link href="/dashboard/supplier" className="text-forest-700 font-medium hover:underline">
              Supplier Portal
            </Link>
            .
          </p>
          <p>
            <strong>Buyer Sourcing Support:</strong> Publish structured RFQs inside the{" "}
            <Link href="/dashboard/buyer" className="text-forest-700 font-medium hover:underline">
              Buyer Portal
            </Link>
            .
          </p>
          <p>
            <strong>Data Provenance &amp; Takedown Requests:</strong> Public importer directory
            records can be updated or removed upon request by verified company representatives.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
