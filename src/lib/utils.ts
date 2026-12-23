import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export function formatCurrency(
  amount: number | string | null | undefined,
  currency = "USD",
  compact = false
): string {
  if (amount === null || amount === undefined || amount === "") return "On request";
  const num = typeof amount === "string" ? Number(amount) : amount;
  if (Number.isNaN(num)) return "On request";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
      notation: compact ? "compact" : "standard",
      maximumFractionDigits: compact ? 1 : 2,
    }).format(num);
  } catch {
    return `${currency.toUpperCase()} ${num.toLocaleString("en-US")}`;
  }
}

export function formatNumber(value: number | string | null | undefined, compact = false): string {
  if (value === null || value === undefined || value === "") return "—";
  const num = typeof value === "string" ? Number(value) : value;
  if (Number.isNaN(num)) return "—";
  return new Intl.NumberFormat("en-US", {
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: compact ? 1 : 2,
  }).format(num);
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function sanitizeText(input: string): string {
  return input.replace(/[<>]/g, "").trim();
}

export function computeProfileCompleteness(company: {
  name?: string | null;
  legalName?: string | null;
  description?: string | null;
  countryCode?: string | null;
  city?: string | null;
  address?: string | null;
  website?: string | null;
  businessEmail?: string | null;
  phone?: string | null;
  contactPerson?: string | null;
  yearEstablished?: number | null;
  gstin?: string | null;
  iecNumber?: string | null;
  fssaiLicense?: string | null;
}): { percentage: number; missing: string[] } {
  const checks: Array<[string, boolean]> = [
    ["Company Name", Boolean(company.name)],
    ["Legal Business Name", Boolean(company.legalName)],
    ["Company Description", Boolean(company.description && company.description.length >= 20)],
    ["Country", Boolean(company.countryCode)],
    ["City", Boolean(company.city)],
    ["Business Address", Boolean(company.address)],
    ["Website", Boolean(company.website)],
    ["Business Email", Boolean(company.businessEmail)],
    ["Contact Number", Boolean(company.phone)],
    ["Contact Person", Boolean(company.contactPerson)],
    ["Year Established", Boolean(company.yearEstablished)],
    ["Trade Registration (IEC / GSTIN / FSSAI)", Boolean(company.iecNumber || company.gstin || company.fssaiLicense)],
  ];
  const completed = checks.filter(([, ok]) => ok).length;
  const missing = checks.filter(([, ok]) => !ok).map(([label]) => label);
  return {
    percentage: Math.round((completed / checks.length) * 100),
    missing,
  };
}
