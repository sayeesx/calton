import Link from "next/link";
import { Globe2, ShieldCheck, LayoutDashboard } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { SITE_NAME } from "@/lib/env";
import { Button } from "@/components/ui/button";
import { LogoutButton } from "./logout-button";

export async function Navbar() {
  const user = await getCurrentUser();

  const dashboardHref =
    user?.primaryRole === "admin"
      ? "/admin"
      : user?.primaryRole === "supplier"
      ? "/dashboard/supplier"
      : "/dashboard/buyer";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5 font-semibold text-navy-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-forest-700 text-white">
              <Globe2 className="h-4 w-4" />
            </span>
            <span className="text-base tracking-tight">{SITE_NAME}</span>
          </Link>

          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1">
            <Link
              href="/products"
              className="rounded-md px-3 py-2 text-sm font-medium text-navy-700 hover:bg-slate-100 hover:text-navy-900"
            >
              Products
            </Link>
            <Link
              href="/suppliers"
              className="rounded-md px-3 py-2 text-sm font-medium text-navy-700 hover:bg-slate-100 hover:text-navy-900"
            >
              Suppliers
            </Link>
            <Link
              href="/buyers"
              className="rounded-md px-3 py-2 text-sm font-medium text-navy-700 hover:bg-slate-100 hover:text-navy-900"
            >
              Importer Discovery
            </Link>
            <Link
              href="/trade-intelligence"
              className="rounded-md px-3 py-2 text-sm font-medium text-navy-700 hover:bg-slate-100 hover:text-navy-900"
            >
              Trade Intelligence
            </Link>
            <Link
              href="/guides"
              className="rounded-md px-3 py-2 text-sm font-medium text-navy-700 hover:bg-slate-100 hover:text-navy-900"
            >
              Export Guides
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Button asChild variant="outline" size="sm">
                <Link href={dashboardHref}>
                  {user.primaryRole === "admin" ? (
                    <ShieldCheck className="h-4 w-4 text-forest-700" />
                  ) : (
                    <LayoutDashboard className="h-4 w-4 text-forest-700" />
                  )}
                  <span>
                    {user.primaryRole === "admin"
                      ? "Admin Console"
                      : user.primaryRole === "supplier"
                      ? "Supplier Portal"
                      : "Buyer Portal"}
                  </span>
                </Link>
              </Button>
              <LogoutButton />
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Sign in</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/register">Register Business</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
