import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-forest-700">404 — Not Found</p>
      <h1 className="mt-2 text-3xl font-semibold text-navy-900">Page not found</h1>
      <p className="mt-3 text-sm text-navy-600 max-w-md mx-auto">
        The product, supplier profile, or trade report you requested does not exist or is not
        publicly available.
      </p>
      <div className="mt-6 flex items-center justify-center gap-3">
        <Button asChild>
          <Link href="/products">Browse Products</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Return Home</Link>
        </Button>
      </div>
    </div>
  );
}
