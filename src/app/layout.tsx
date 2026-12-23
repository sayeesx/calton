import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SITE_NAME, SITE_URL } from "@/lib/env";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { MainShell } from "@/components/layout/main-shell";
import { JsonLd } from "@/components/seo/json-ld";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const tickerFont = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ticker",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | Global Agricultural B2B Marketplace`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Connect with verified Indian agricultural exporters of spices, coconut products, and cashew kernels. Discover international importers, trade intelligence, and B2B RFQs across UAE, Saudi Arabia, Germany, and the Netherlands.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    url: SITE_URL,
    title: `${SITE_NAME} | Global Agricultural B2B Marketplace`,
    description:
      "International agricultural B2B sourcing network for spices, coconut products, and cashew kernels.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | Global Agricultural B2B Marketplace`,
    description:
      "International agricultural B2B sourcing network for spices, coconut products, and cashew kernels.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    description:
      "Asset-light global agricultural B2B marketplace connecting suppliers with international buyers.",
  };

  const siteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/products?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <html lang="en" className={`${inter.variable} ${tickerFont.variable}`}>
      <body className="min-h-screen flex flex-col bg-surface text-navy-900 font-sans antialiased">
        <JsonLd data={orgJsonLd} />
        <JsonLd data={siteJsonLd} />
        <Navbar />
        <MainShell>{children}</MainShell>
        <Footer />
      </body>
    </html>
  );
}
