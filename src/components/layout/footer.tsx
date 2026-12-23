import Link from "next/link";
import { Globe2 } from "lucide-react";
import { SITE_NAME } from "@/lib/env";
import { WeztenLogo } from "./wezten-logo";

export function Footer() {
  return (
    <footer className="bg-black text-slate-300 mt-auto border-t border-white/10">
      <div className="container-page py-16 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand Column (exact Shopify footer left column style) */}
          <div className="lg:col-span-1 flex flex-col justify-between gap-6">
            <Link href="/" aria-label={SITE_NAME}>
              <WeztenLogo variant="white" showWordmark={false} />
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed max-w-[210px]">
              Asset-light global agricultural B2B marketplace connecting India with the UAE, Saudi
              Arabia, Germany, and the Netherlands.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">{SITE_NAME}</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li><Link href="/about" className="hover:text-white transition-colors">What is {SITE_NAME}?</Link></li>
              <li><Link href="/products" className="hover:text-white transition-colors">Product Marketplace</Link></li>
              <li><Link href="/suppliers" className="hover:text-white transition-colors">Verified Suppliers</Link></li>
              <li><Link href="/buyers" className="hover:text-white transition-colors">Importer Discovery</Link></li>
              <li><Link href="/trade-intelligence" className="hover:text-white transition-colors">Trade Intelligence</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Commodities</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li><Link href="/categories/spices" className="hover:text-white transition-colors">Indian Spices</Link></li>
              <li><Link href="/categories/coconut-products" className="hover:text-white transition-colors">Coconut Products</Link></li>
              <li><Link href="/categories/cashew" className="hover:text-white transition-colors">Cashew Kernels</Link></li>
              <li><Link href="/products/indian-black-pepper" className="hover:text-white transition-colors">Black Pepper MG1</Link></li>
              <li><Link href="/products/indian-cashew-kernels" className="hover:text-white transition-colors">Cashew W320</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Corridors</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li><Link href="/suppliers/india/spice-exporters" className="hover:text-white transition-colors">India Spice Exporters</Link></li>
              <li><Link href="/buyers/uae/black-pepper-importers" className="hover:text-white transition-colors">UAE Importers</Link></li>
              <li><Link href="/buyers/germany/cashew-importers" className="hover:text-white transition-colors">Germany Importers</Link></li>
              <li><Link href="/buyers/netherlands/coconut-product-importers" className="hover:text-white transition-colors">Netherlands Importers</Link></li>
              <li><Link href="/trade-intelligence/india/black-pepper" className="hover:text-white transition-colors">India Pepper Analytics</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Resources &amp; Portals</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li><Link href="/guides" className="hover:text-white transition-colors">Export Documentation Guides</Link></li>
              <li><Link href="/register?role=supplier" className="hover:text-white transition-colors">Supplier Onboarding</Link></li>
              <li><Link href="/register?role=buyer" className="hover:text-white transition-colors">Buyer RFQ Registration</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Verification Support</Link></li>
              <li><Link href="/login" className="hover:text-white transition-colors">Portal Sign In</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Hairline Bar (exact Shopify footer bottom row) */}
        <div className="mt-14 border-t border-white/15 pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="inline-flex items-center gap-1.5 text-white font-medium">
              <Globe2 className="h-3.5 w-3.5 text-[#0D99FF]" />
              India | English
            </span>
            <Link href="/about" className="hover:text-white transition-colors">About</Link>
            <Link href="/contact" className="hover:text-white transition-colors">Verification Policy</Link>
            <Link href="/sitemap.xml" className="hover:text-white transition-colors">Sitemap</Link>
            <Link href="/guides" className="hover:text-white transition-colors">Compliance Guides</Link>
          </div>
          <p className="text-slate-500">
            &copy; {new Date().getFullYear()} {SITE_NAME}. Asset-light agricultural B2B network.
          </p>
        </div>
      </div>
    </footer>
  );
}
