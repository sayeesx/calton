import Link from "next/link";
import { Globe2 } from "lucide-react";
import { SITE_NAME } from "@/lib/env";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-navy-900 text-slate-300 mt-auto">
      <div className="container-page py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2.5 text-white font-semibold">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-forest-600 text-white">
                <Globe2 className="h-4 w-4" />
              </span>
              <span>{SITE_NAME}</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm text-slate-400 leading-relaxed">
              Asset-light global agricultural B2B marketplace connecting Indian exporters,
              processors, and FPOs with international buyers across the UAE, Saudi Arabia,
              Germany, and the Netherlands.
            </p>
            <p className="mt-4 text-xs text-slate-500">
              We facilitate direct B2B discovery, RFQs, and trade intelligence. We do not own
              physical inventory, farms, or logistics assets.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Commodities
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/categories/spices" className="hover:text-white">Indian Spices</Link></li>
              <li><Link href="/categories/coconut-products" className="hover:text-white">Coconut Products</Link></li>
              <li><Link href="/categories/cashew" className="hover:text-white">Cashew Kernels & RCN</Link></li>
              <li><Link href="/products" className="hover:text-white">All Export Products</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Trade Corridors
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/suppliers/india/spice-exporters" className="hover:text-white">India Spice Exporters</Link></li>
              <li><Link href="/buyers/uae/black-pepper-importers" className="hover:text-white">UAE Black Pepper Importers</Link></li>
              <li><Link href="/buyers/germany/cashew-importers" className="hover:text-white">Germany Cashew Importers</Link></li>
              <li><Link href="/buyers/netherlands/coconut-product-importers" className="hover:text-white">Netherlands Coconut Importers</Link></li>
              <li><Link href="/trade-intelligence" className="hover:text-white">Trade Intelligence</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Company & Resources
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/guides" className="hover:text-white">Export Documentation Guides</Link></li>
              <li><Link href="/about" className="hover:text-white">About {SITE_NAME}</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact & Verification</Link></li>
              <li><Link href="/register" className="hover:text-white">Supplier & Buyer Registration</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-navy-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>&copy; {new Date().getFullYear()} {SITE_NAME}. All rights reserved.</p>
          <p>Launch markets: India → UAE, Saudi Arabia, Germany, Netherlands</p>
        </div>
      </div>
    </footer>
  );
}
