import type { Metadata } from "next";
import Link from "next/link";
import { SITE_NAME } from "@/lib/env";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: `About ${SITE_NAME}`,
  description:
    "Asset-light global agricultural B2B marketplace connecting Indian exporters with international buyers through verified profiles, sourced trade intelligence, and structured RFQs.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="container-page py-10 max-w-4xl space-y-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} />

      <div>
        <h1 className="text-3xl font-semibold text-navy-900">About {SITE_NAME}</h1>
        <p className="mt-3 text-base text-navy-600 leading-relaxed">
          {SITE_NAME} is an asset-light global agricultural B2B trading network designed to connect
          exporters, processors, and Farmer Producer Organisations with international food
          importers and distributors.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card>
          <CardHeader>
            <CardTitle>Asset-Light Marketplace Model</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-navy-600 leading-relaxed">
            We do not own farms, agricultural inventory, warehouses, trucks, or vessels. Our focus
            is transparent supplier discovery, verified business documentation, sourced trade
            intelligence, and structured RFQ &amp; quotation workflows.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Focused Launch, Global Architecture</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-navy-600 leading-relaxed">
            Our initial trade corridor connects Indian suppliers of spices, coconut products, and
            cashew kernels with buyers in the UAE, Saudi Arabia, Germany, and the Netherlands—built
            on a normalized taxonomy ready for global multi-origin expansion.
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-3">
        <Button asChild>
          <Link href="/register?role=supplier">Join as Supplier</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/register?role=buyer">Join as Buyer</Link>
        </Button>
      </div>
    </div>
  );
}
