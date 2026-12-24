"use client";

import { usePathname } from "next/navigation";

export function MainShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  return <main className={isHome ? "flex-1" : "flex-1 pt-[52px]"}>{children}</main>;
}
