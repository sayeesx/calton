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
  Package,
  Building2,
  BarChart3,
  BookOpen,
  FileSpreadsheet,
  Globe,
  ArrowRight,
  Boxes,
  Compass,
  Ship,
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
      setScrolled(window.scrollY > 36);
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
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 border-0 ${
        solidBg
          ? "bg-[#100C21]/82 backdrop-blur-xl"
          : "bg-[#100C21]/55 backdrop-blur-xl"
      }`}
    >
      <div className="w-full px-4 sm:px-6 lg:px-8 flex h-[52px] items-center justify-between gap-4">
        <div className="flex items-center gap-7">
          <Link
            href="/"
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B59C3] rounded-[4px]"
          >
            <WeztenLogo variant="color" showWordmark />
          </Link>

          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
            {/* Why Wezten dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === "why"}
                onClick={() => setOpenMenu(openMenu === "why" ? null : "why")}
                className="inline-flex items-center gap-1.5 rounded-[4px] px-3 py-1.5 text-[14px] font-medium text-white/95 hover:text-[#7BA4FF] transition-colors"
              >
                Why Wezten
                <ChevronDown
                  strokeWidth={1.75}
                  className={`h-3.5 w-3.5 opacity-75 transition-transform duration-200 ${
                    openMenu === "why" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openMenu === "why" && (
                <div className="absolute left-0 top-full mt-2 w-[360px] rounded-[6px] bg-[#0A0A0A] p-2.5 border border-white/[0.16]">
                  <div className="space-y-0.5">
                    <Link
                      href="/about"
                      className="flex items-start gap-3 rounded-[4px] p-3 hover:bg-white/[0.06] transition-colors"
                    >
                      <Globe strokeWidth={1.75} className="h-4 w-4 text-white shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-white">Asset-Light Global Network</p>
                        <p className="text-xs text-neutral-400 mt-0.5">
                          Direct B2B trade between India, UAE, Saudi Arabia, Germany &amp; Netherlands.
                        </p>
                      </div>
                    </Link>
                    <Link
                      href="/guides"
                      className="flex items-start gap-3 rounded-[4px] p-3 hover:bg-white/[0.06] transition-colors"
                    >
                      <BookOpen strokeWidth={1.75} className="h-4 w-4 text-white shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-white">Export Compliance Guides</p>
                        <p className="text-xs text-neutral-400 mt-0.5">
                          EU MRLs, SFDA/GCC standards, Spices Board &amp; AFI cashew specs.
                        </p>
                      </div>
                    </Link>
                    <Link
                      href="/contact"
                      className="flex items-start gap-3 rounded-[4px] p-3 hover:bg-white/[0.06] transition-colors"
                    >
                      <ShieldCheck strokeWidth={1.75} className="h-4 w-4 text-white shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-white">Verification &amp; Trust Desk</p>
                        <p className="text-xs text-neutral-400 mt-0.5">
                          Admin-reviewed IEC, GSTIN, FSSAI &amp; strict data provenance.
                        </p>
                      </div>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Products dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === "marketplace"}
                onClick={() => setOpenMenu(openMenu === "marketplace" ? null : "marketplace")}
                className="inline-flex items-center gap-1.5 rounded-[4px] px-3 py-1.5 text-[14px] font-medium text-white/95 hover:text-[#7BA4FF] transition-colors"
              >
                Products
                <ChevronDown
                  strokeWidth={1.75}
                  className={`h-3.5 w-3.5 opacity-75 transition-transform duration-200 ${
                    openMenu === "marketplace" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openMenu === "marketplace" && (
                <div className="absolute left-0 top-full mt-2 w-[440px] rounded-[6px] bg-[#0A0A0A] p-3 border border-white/[0.16] grid grid-cols-2 gap-1.5">
                  <Link
                    href="/products"
                    className="col-span-2 flex items-center justify-between rounded-[4px] bg-white/[0.06] p-3 hover:bg-white/[0.1] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Boxes strokeWidth={1.75} className="h-4 w-4 text-white" />
                      <div>
                        <p className="text-sm font-medium text-white">All Export Products</p>
                        <p className="text-xs text-neutral-400">Filter by HS code, grade &amp; MOQ</p>
                      </div>
                    </div>
                    <ArrowRight strokeWidth={1.75} className="h-4 w-4 text-white" />
                  </Link>
                  <Link href="/categories/spices" className="rounded-[4px] p-3 hover:bg-white/[0.06] transition-colors">
                    <p className="text-sm font-medium text-white">Indian Spices</p>
                    <p className="text-xs text-neutral-400 mt-0.5">Pepper, Cardamom, Turmeric</p>
                  </Link>
                  <Link href="/categories/coconut-products" className="rounded-[4px] p-3 hover:bg-white/[0.06] transition-colors">
                    <p className="text-sm font-medium text-white">Coconut Products</p>
                    <p className="text-xs text-neutral-400 mt-0.5">Desiccated, Oil, Copra, Milk</p>
                  </Link>
                  <Link href="/categories/cashew" className="rounded-[4px] p-3 hover:bg-white/[0.06] transition-colors">
                    <p className="text-sm font-medium text-white">Cashew Kernels</p>
                    <p className="text-xs text-neutral-400 mt-0.5">W180, W240, W320 &amp; RCN</p>
                  </Link>
                  <Link href="/suppliers" className="rounded-[4px] p-3 hover:bg-white/[0.06] transition-colors">
                    <p className="text-sm font-medium text-white">Verified Suppliers</p>
                    <p className="text-xs text-neutral-400 mt-0.5">Exporters, Processors &amp; FPOs</p>
                  </Link>
                </div>
              )}
            </div>

            <Link
              href="/buyers"
              className="rounded-[4px] px-3 py-1.5 text-[14px] font-medium text-white/95 hover:text-[#7BA4FF] transition-colors"
            >
              Importers
            </Link>
            <Link
              href="/trade-intelligence"
              className="rounded-[4px] px-3 py-1.5 text-[14px] font-medium text-white/95 hover:text-[#7BA4FF] transition-colors"
            >
              Trade Intel
            </Link>
            <Link
              href="/guides"
              className="rounded-[4px] px-3 py-1.5 text-[14px] font-medium text-white/95 hover:text-[#7BA4FF] transition-colors"
            >
              Guides
            </Link>
          </nav>
        </div>

        {/* Right: Square Materialize-style Auth Buttons matching reference */}
        <div className="hidden lg:flex items-center gap-2.5">
          {user ? (
            <>
              <Link
                href={dashboardHref}
                className="inline-flex h-8 items-center gap-2 rounded-[4px] bg-[#2B59C3] border border-[#2B59C3] px-3.5 text-xs font-medium text-white hover:bg-[#3867D6] transition-colors"
              >
                {user.primaryRole === "admin" ? (
                  <ShieldCheck strokeWidth={1.75} className="h-3.5 w-3.5 text-white" />
                ) : (
                  <LayoutDashboard strokeWidth={1.75} className="h-3.5 w-3.5 text-white" />
                )}
                <span>
                  {user.primaryRole === "admin"
                    ? "Admin Console"
                    : user.primaryRole === "supplier"
                    ? "Supplier Portal"
                    : "Buyer Portal"}
                </span>
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex h-8 items-center justify-center rounded-[4px] border border-white/80 bg-[#1B2A38] px-3.5 text-xs font-medium text-white hover:bg-white hover:text-[#100C21] transition-colors"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="inline-flex h-8 items-center justify-center rounded-[4px] border border-[#2B59C3] bg-[#2B59C3] px-3.5 text-xs font-medium text-white hover:bg-[#3867D6] hover:border-[#3867D6] transition-colors"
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
              className="inline-flex h-8 items-center rounded-[4px] bg-[#2B59C3] px-3 text-xs font-medium text-white"
            >
              Start free
            </Link>
          )}
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-white/25 bg-[#1B2A38]/80 text-white hover:bg-[#1B2A38]"
          >
            {mobileOpen ? <X strokeWidth={1.75} className="h-4 w-4" /> : <Menu strokeWidth={1.75} className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-black/95 backdrop-blur-xl px-5 py-6 space-y-5 max-h-[calc(100dvh-52px)] overflow-y-auto border-t border-white/[0.12]">
          <div className="space-y-1">
            <Link href="/products" className="flex items-center gap-3 rounded-[4px] px-3 py-2.5 text-sm font-medium text-white hover:bg-white/10">
              <Package strokeWidth={1.75} className="h-4 w-4 text-white" /> Export Products
            </Link>
            <Link href="/suppliers" className="flex items-center gap-3 rounded-[4px] px-3 py-2.5 text-sm font-medium text-white hover:bg-white/10">
              <Building2 strokeWidth={1.75} className="h-4 w-4 text-white" /> Verified Suppliers
            </Link>
            <Link href="/buyers" className="flex items-center gap-3 rounded-[4px] px-3 py-2.5 text-sm font-medium text-white hover:bg-white/10">
              <Compass strokeWidth={1.75} className="h-4 w-4 text-white" /> Importer Discovery
            </Link>
            <Link href="/trade-intelligence" className="flex items-center gap-3 rounded-[4px] px-3 py-2.5 text-sm font-medium text-white hover:bg-white/10">
              <BarChart3 strokeWidth={1.75} className="h-4 w-4 text-white" /> Trade Intelligence
            </Link>
            <Link href="/guides" className="flex items-center gap-3 rounded-[4px] px-3 py-2.5 text-sm font-medium text-white hover:bg-white/10">
              <Ship strokeWidth={1.75} className="h-4 w-4 text-white" /> Export Guides
            </Link>
          </div>

          <div className="pt-2 grid grid-cols-3 gap-2 text-center text-xs">
            <Link href="/categories/spices" className="rounded-[4px] bg-[#0A0A0A] border border-white/[0.14] py-2 text-white">
              Spices
            </Link>
            <Link href="/categories/coconut-products" className="rounded-[4px] bg-[#0A0A0A] border border-white/[0.14] py-2 text-white">
              Coconut
            </Link>
            <Link href="/categories/cashew" className="rounded-[4px] bg-[#0A0A0A] border border-white/[0.14] py-2 text-white">
              Cashew
            </Link>
          </div>

          <div className="pt-2 flex flex-col gap-2.5">
            {user ? (
              <>
                <Link
                  href={dashboardHref}
                  className="flex h-9 items-center justify-center gap-2 rounded-[4px] bg-[#2B59C3] text-sm font-medium text-white"
                >
                  <FileSpreadsheet strokeWidth={1.75} className="h-4 w-4 text-white" /> Open Portal
                </Link>
                <div className="flex justify-center text-white">
                  <LogoutButton />
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/register"
                  className="flex h-9 items-center justify-center rounded-[4px] bg-[#2B59C3] text-sm font-medium text-white"
                >
                  Start for free
                </Link>
                <Link
                  href="/login"
                  className="flex h-9 items-center justify-center rounded-[4px] border border-white/80 bg-[#1B2A38] text-sm font-medium text-white"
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
