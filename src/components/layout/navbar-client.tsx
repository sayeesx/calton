"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Menu,
  X,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
  Package,
  Building2,
  BarChart3,
  BookOpen,
  FileSpreadsheet,
  Globe2,
  ArrowRight,
} from "lucide-react";
import { WeztenLogo } from "./wezten-logo";
import { LogoutButton } from "./logout-button";

interface NavbarUser {
  primaryRole: "supplier" | "buyer" | "admin";
  fullName: string;
}

export function NavbarClient({ user }: { user: NavbarUser | null }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<"why" | "marketplace" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 24);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const dashboardHref =
    user?.primaryRole === "admin"
      ? "/admin"
      : user?.primaryRole === "supplier"
      ? "/dashboard/supplier"
      : "/dashboard/buyer";

  const solidBg = !isHome || scrolled || openMenu !== null || mobileOpen;

  return (
    <header
      ref={navRef}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        solidBg
          ? "bg-black/95 backdrop-blur-md border-b border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.35)]"
          : "bg-gradient-to-b from-black/75 via-black/35 to-transparent"
      }`}
    >
      <div className="container-page flex h-[68px] items-center justify-between gap-4">
        {/* Left: Logo + Nav Links */}
        <div className="flex items-center gap-6 lg:gap-7">
          <Link href="/" className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded-md">
            <WeztenLogo variant="color" showWordmark />
          </Link>

          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
            {/* Why Wezten dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === "why"}
                onClick={() => setOpenMenu(openMenu === "why" ? null : "why")}
                className="inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-[14px] font-medium text-white/90 hover:text-white transition-colors"
              >
                Why Wezten
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    openMenu === "why" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openMenu === "why" && (
                <div className="absolute left-0 top-full mt-2 w-[360px] rounded-2xl border border-white/15 bg-[#060D1C]/98 p-3 shadow-2xl backdrop-blur-xl">
                  <div className="space-y-1">
                    <Link
                      href="/about"
                      className="flex items-start gap-3 rounded-xl p-3 hover:bg-white/5 transition-colors"
                    >
                      <Globe2 className="h-5 w-5 text-sky-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-white">Asset-Light Global Network</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Direct B2B trade between India, UAE, Saudi Arabia, Germany &amp; Netherlands.
                        </p>
                      </div>
                    </Link>
                    <Link
                      href="/guides"
                      className="flex items-start gap-3 rounded-xl p-3 hover:bg-white/5 transition-colors"
                    >
                      <BookOpen className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-white">Export Compliance Guides</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          EU MRLs, SFDA/GCC standards, Spices Board &amp; AFI cashew specs.
                        </p>
                      </div>
                    </Link>
                    <Link
                      href="/contact"
                      className="flex items-start gap-3 rounded-xl p-3 hover:bg-white/5 transition-colors"
                    >
                      <ShieldCheck className="h-5 w-5 text-sky-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-white">Verification &amp; Trust Desk</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Admin-reviewed IEC, GSTIN, FSSAI &amp; strict data provenance.
                        </p>
                      </div>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Marketplace dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === "marketplace"}
                onClick={() => setOpenMenu(openMenu === "marketplace" ? null : "marketplace")}
                className="inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-[14px] font-medium text-white/90 hover:text-white transition-colors"
              >
                Products
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    openMenu === "marketplace" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openMenu === "marketplace" && (
                <div className="absolute left-0 top-full mt-2 w-[460px] rounded-2xl border border-white/15 bg-[#060D1C]/98 p-4 shadow-2xl backdrop-blur-xl grid grid-cols-2 gap-2">
                  <Link
                    href="/products"
                    className="col-span-2 flex items-center justify-between rounded-xl bg-blue-600/15 border border-blue-500/25 p-3 hover:bg-blue-600/25 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Package className="h-5 w-5 text-sky-400" />
                      <div>
                        <p className="text-sm font-semibold text-white">All Export Products</p>
                        <p className="text-xs text-slate-300">Search by HS code, grade &amp; MOQ</p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-sky-400" />
                  </Link>
                  <Link href="/categories/spices" className="rounded-xl p-3 hover:bg-white/5 transition-colors">
                    <p className="text-sm font-semibold text-white">Indian Spices</p>
                    <p className="text-xs text-slate-400 mt-0.5">Pepper, Cardamom, Turmeric, Chilli</p>
                  </Link>
                  <Link href="/categories/coconut-products" className="rounded-xl p-3 hover:bg-white/5 transition-colors">
                    <p className="text-sm font-semibold text-white">Coconut Products</p>
                    <p className="text-xs text-slate-400 mt-0.5">Desiccated, Oil, Copra, Milk</p>
                  </Link>
                  <Link href="/categories/cashew" className="rounded-xl p-3 hover:bg-white/5 transition-colors">
                    <p className="text-sm font-semibold text-white">Cashew Kernels</p>
                    <p className="text-xs text-slate-400 mt-0.5">W180, W240, W320 &amp; RCN</p>
                  </Link>
                  <Link href="/suppliers" className="rounded-xl p-3 hover:bg-white/5 transition-colors">
                    <p className="text-sm font-semibold text-white">Verified Suppliers</p>
                    <p className="text-xs text-slate-400 mt-0.5">Indian Exporters &amp; FPOs</p>
                  </Link>
                </div>
              )}
            </div>

            <Link
              href="/buyers"
              className="rounded-full px-3.5 py-2 text-[14px] font-medium text-white/90 hover:text-white transition-colors"
            >
              Importers
            </Link>
            <Link
              href="/trade-intelligence"
              className="rounded-full px-3.5 py-2 text-[14px] font-medium text-white/90 hover:text-white transition-colors"
            >
              Trade Intel
            </Link>

            {/* Shopify-style Edition pill in Blue */}
            <Link
              href="/trade-intelligence"
              className="ml-2 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-white/20 transition-all"
            >
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-blue-500 text-white">
                <Sparkles className="h-2.5 w-2.5" />
              </span>
              <span>India → GCC/EU &apos;26</span>
            </Link>
          </nav>
        </div>

        {/* Right: Auth / Portal CTA */}
        <div className="hidden lg:flex items-center gap-3">
          {user ? (
            <>
              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-semibold text-black hover:bg-blue-50 transition-all"
              >
                {user.primaryRole === "admin" ? (
                  <ShieldCheck className="h-4 w-4 text-blue-600" />
                ) : (
                  <LayoutDashboard className="h-4 w-4 text-blue-600" />
                )}
                <span>
                  {user.primaryRole === "admin"
                    ? "Admin Console"
                    : user.primaryRole === "supplier"
                    ? "Supplier Portal"
                    : "Buyer Portal"}
                </span>
              </Link>
              <div className="text-white">
                <LogoutButton />
              </div>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-4 py-2 text-sm font-medium text-white/90 hover:text-white transition-colors"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-blue-50 transition-all shadow-sm active:scale-[0.98]"
              >
                Start for free
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex lg:hidden items-center gap-2">
          {!user && (
            <Link
              href="/register"
              className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-black"
            >
              Start free
            </Link>
          )}
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white hover:bg-white/10"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Full-Screen Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-black/98 px-5 py-6 space-y-5 max-h-[calc(100dvh-68px)] overflow-y-auto">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-blue-400 px-2 pb-1">
              Marketplace
            </p>
            <Link href="/products" className="flex items-center gap-3 rounded-xl px-3 py-3 text-base font-medium text-white hover:bg-white/10">
              <Package className="h-5 w-5 text-sky-400" /> Export Products
            </Link>
            <Link href="/suppliers" className="flex items-center gap-3 rounded-xl px-3 py-3 text-base font-medium text-white hover:bg-white/10">
              <Building2 className="h-5 w-5 text-sky-400" /> Verified Suppliers
            </Link>
            <Link href="/buyers" className="flex items-center gap-3 rounded-xl px-3 py-3 text-base font-medium text-white hover:bg-white/10">
              <Globe2 className="h-5 w-5 text-sky-400" /> Importer Discovery
            </Link>
            <Link href="/trade-intelligence" className="flex items-center gap-3 rounded-xl px-3 py-3 text-base font-medium text-white hover:bg-white/10">
              <BarChart3 className="h-5 w-5 text-sky-400" /> Trade Intelligence
            </Link>
            <Link href="/guides" className="flex items-center gap-3 rounded-xl px-3 py-3 text-base font-medium text-white hover:bg-white/10">
              <BookOpen className="h-5 w-5 text-sky-400" /> Export Guides
            </Link>
          </div>

          <div className="border-t border-white/10 pt-4 grid grid-cols-3 gap-2 text-center text-xs">
            <Link href="/categories/spices" className="rounded-xl border border-white/15 bg-white/5 py-2.5 text-white">
              Spices
            </Link>
            <Link href="/categories/coconut-products" className="rounded-xl border border-white/15 bg-white/5 py-2.5 text-white">
              Coconut
            </Link>
            <Link href="/categories/cashew" className="rounded-xl border border-white/15 bg-white/5 py-2.5 text-white">
              Cashew
            </Link>
          </div>

          <div className="border-t border-white/10 pt-4 flex flex-col gap-3">
            {user ? (
              <>
                <Link
                  href={dashboardHref}
                  className="flex h-12 items-center justify-center gap-2 rounded-full bg-white text-sm font-semibold text-black"
                >
                  <FileSpreadsheet className="h-4 w-4 text-blue-600" /> Open Portal
                </Link>
                <div className="flex justify-center text-white">
                  <LogoutButton />
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/register"
                  className="flex h-12 items-center justify-center rounded-full bg-white text-sm font-semibold text-black"
                >
                  Start for free
                </Link>
                <Link
                  href="/login"
                  className="flex h-12 items-center justify-center rounded-full border border-white/25 text-sm font-semibold text-white"
                >
                  Log in
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
