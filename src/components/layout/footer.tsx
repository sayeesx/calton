import Link from "next/link";
import { IN } from "country-flag-icons/react/3x2";
import { SITE_NAME } from "@/lib/env";
import { WeztenLogo } from "./wezten-logo";

export function Footer() {
  return (
    <footer className="bg-[#0E0A1D] text-[#D5D2E3] mt-auto">
      <div className="container-page pt-10 pb-16 lg:pt-12 lg:pb-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Left Column: Reference-Exact Brand + Working Marketplace Search Input */}
          <div className="lg:col-span-4 space-y-6">
            <Link href="/" aria-label={SITE_NAME} className="inline-flex">
              <WeztenLogo variant="white" />
            </Link>

            <form action="/products" method="GET" className="max-w-[260px] space-y-2.5">
              <label
                htmlFor="footer-product-search"
                className="block font-num text-[11px] font-medium uppercase tracking-[0.12em] text-[#D5D2E3]"
              >
                SEARCH EXPORT CATALOGUE
              </label>
              <input
                id="footer-product-search"
                type="search"
                name="q"
                placeholder="Spices, coffee, toys, HS code..."
                className="h-10 w-full rounded-[4px] border border-white/25 bg-[#3A374C]/60 px-3 text-sm text-white placeholder:text-[#A8A3C2] focus:border-[#2B59C3] focus:outline-none"
              />
              <button
                type="submit"
                className="flex h-10 w-full items-center justify-center rounded-[4px] bg-[#2B59C3] border border-[#2B59C3] text-xs sm:text-[13px] font-medium text-white hover:bg-[#3867D6] transition-colors"
              >
                Submit
              </button>
            </form>
          </div>

          {/* 4-Column Materialize Uppercase Link Structure */}
          <div className="lg:col-span-2">
            <h3 className="font-num text-[12px] font-semibold uppercase tracking-[0.1em] text-white">
              PRODUCTS
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#D5D2E3]">
              <li>
                <Link href="/products" className="hover:text-white transition-colors">
                  Overview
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
                <Link href="/register" className="hover:text-white transition-colors">
                  Try {SITE_NAME}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-num text-[12px] font-semibold uppercase tracking-[0.1em] text-white">
              CORRIDORS
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#D5D2E3]">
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
                  UAE &amp; GCC Lanes
                </Link>
              </li>
              <li>
                <Link href="/buyers/germany/cashew-importers" className="hover:text-white transition-colors">
                  EU &amp; Germany Lanes
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-num text-[12px] font-semibold uppercase tracking-[0.1em] text-white">
              RESOURCES
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#D5D2E3]">
              <li>
                <Link href="/guides" className="hover:text-white transition-colors">
                  Guides
                </Link>
              </li>
              <li>
                <Link href="/trade-intelligence" className="hover:text-white transition-colors">
                  Trade Intelligence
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
            <h3 className="font-num text-[12px] font-semibold uppercase tracking-[0.1em] text-white">
              COMPANY
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#D5D2E3]">
              <li className="flex items-center gap-2 flex-wrap">
                <Link href="/register?role=supplier" className="hover:text-white transition-colors">
                  Exporters
                </Link>
                <span className="font-num text-[10px] font-semibold uppercase tracking-wider text-[#14F1D9]">
                  ONBOARDING
                </span>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/register?role=buyer" className="hover:text-white transition-colors">
                  Buyer RFQs
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 border-t border-white/[0.08] pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-[#A8A3C2]">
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
