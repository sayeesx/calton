import Link from "next/link";
import { IN } from "country-flag-icons/react/3x2";
import { SITE_NAME } from "@/lib/env";
import { WeztenLogo } from "./wezten-logo";

export function Footer() {
  return (
    <footer className="bg-[#100C21] text-[#D5D2E3] mt-auto border-t border-white/[0.1]">
      <div className="container-page py-16 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Left Column: Materialize-style Brand + Real Quick Catalogue Search */}
          <div className="lg:col-span-4 space-y-6">
            <Link href="/" aria-label={SITE_NAME} className="inline-flex">
              <WeztenLogo variant="white" />
            </Link>

            <form action="/products" method="GET" className="max-w-xs space-y-2.5">
              <label
                htmlFor="footer-product-search"
                className="block font-num text-[11px] font-medium uppercase tracking-[0.14em] text-[#A8A3C2]"
              >
                SEARCH EXPORT CATALOGUE
              </label>
              <input
                id="footer-product-search"
                type="search"
                name="q"
                placeholder="Spices, coffee, toys, HS code..."
                className="h-10 w-full rounded-[4px] border border-white/[0.2] bg-[#1A162D] px-3 text-sm text-white placeholder:text-[#767091] focus:border-[#2B59C3] focus:outline-none"
              />
              <button
                type="submit"
                className="flex h-10 w-full items-center justify-center rounded-[4px] bg-[#2B59C3] border border-[#2B59C3] text-xs sm:text-[13px] font-medium text-white hover:bg-[#3867D6] transition-colors"
              >
                Search Marketplace
              </button>
            </form>
          </div>

          {/* 4-Column Materialize Uppercase Link Structure */}
          <div className="lg:col-span-2">
            <h3 className="font-num text-[11px] font-semibold uppercase tracking-[0.14em] text-[#EAE8F2]">
              MARKETPLACE
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#A8A3C2]">
              <li>
                <Link href="/products" className="hover:text-white transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/categories/spices" className="hover:text-white transition-colors">
                  Indian Spices
                </Link>
              </li>
              <li>
                <Link href="/categories/coffee-tea" className="hover:text-white transition-colors">
                  Coffee &amp; Tea
                </Link>
              </li>
              <li>
                <Link href="/categories/wooden-toys-crafts" className="hover:text-white transition-colors">
                  Wooden Toys
                </Link>
              </li>
              <li>
                <Link href="/categories/cashew" className="hover:text-white transition-colors">
                  Cashew Kernels
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-num text-[11px] font-semibold uppercase tracking-[0.14em] text-[#EAE8F2]">
              CORRIDORS
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#A8A3C2]">
              <li>
                <Link href="/suppliers" className="hover:text-white transition-colors">
                  Verified Suppliers
                </Link>
              </li>
              <li>
                <Link href="/buyers" className="hover:text-white transition-colors">
                  Importer Discovery
                </Link>
              </li>
              <li>
                <Link href="/buyers/uae/black-pepper-importers" className="hover:text-white transition-colors">
                  UAE Importers
                </Link>
              </li>
              <li>
                <Link href="/buyers/germany/cashew-importers" className="hover:text-white transition-colors">
                  Germany Importers
                </Link>
              </li>
              <li>
                <Link href="/buyers/netherlands/coconut-product-importers" className="hover:text-white transition-colors">
                  Netherlands Importers
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-num text-[11px] font-semibold uppercase tracking-[0.14em] text-[#EAE8F2]">
              RESOURCES
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#A8A3C2]">
              <li>
                <Link href="/trade-intelligence" className="hover:text-white transition-colors">
                  Trade Intelligence
                </Link>
              </li>
              <li>
                <Link href="/guides" className="hover:text-white transition-colors">
                  Export Guides
                </Link>
              </li>
              <li>
                <Link href="/trade-intelligence/india/black-pepper" className="hover:text-white transition-colors">
                  HS-6 Analytics
                </Link>
              </li>
              <li>
                <Link href="/sitemap.xml" className="hover:text-white transition-colors">
                  XML Sitemap
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-num text-[11px] font-semibold uppercase tracking-[0.14em] text-[#EAE8F2]">
              PLATFORM
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#A8A3C2]">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About {SITE_NAME}
                </Link>
              </li>
              <li>
                <Link href="/register?role=supplier" className="hover:text-white transition-colors">
                  Supplier Onboarding
                </Link>
              </li>
              <li>
                <Link href="/register?role=buyer" className="hover:text-white transition-colors">
                  Buyer RFQ Portal
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Verification Support
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 border-t border-white/[0.1] pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-[#A8A3C2]">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="inline-flex items-center gap-2 text-white font-medium">
              <IN title="India" className="h-3.5 w-5 rounded-[2px] object-cover" />
              India Origin | Global B2B
            </span>
            <Link href="/about" className="hover:text-white transition-colors">
              Verification Policy
            </Link>
            <Link href="/guides" className="hover:text-white transition-colors">
              Compliance Standards
            </Link>
          </div>
          <p className="text-[#767091]">
            &copy; {new Date().getFullYear()} {SITE_NAME}. Asset-light international trade network.
          </p>
        </div>
      </div>
    </footer>
  );
}
