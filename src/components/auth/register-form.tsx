"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/form-controls";

export function RegisterForm({ defaultRole = "supplier" }: { defaultRole?: "supplier" | "buyer" }) {
  const router = useRouter();
  const [role, setRole] = useState<"supplier" | "buyer">(defaultRole);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [countryCode, setCountryCode] = useState(defaultRole === "supplier" ? "IN" : "AE");
  const [city, setCity] = useState("");
  const [supplierType, setSupplierType] = useState("exporter");
  const [businessType, setBusinessType] = useState("Food Importer & Distributor");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          fullName,
          email,
          password,
          companyName,
          countryCode,
          city: city || undefined,
          supplierType: role === "supplier" ? supplierType : undefined,
          businessType: role === "buyer" ? businessType : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed");
        return;
      }
      router.push(role === "supplier" ? "/dashboard/supplier" : "/dashboard/buyer");
      router.refresh();
    } catch {
      setError("Network error while creating account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && (
        <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            setRole("supplier");
            setCountryCode("IN");
          }}
          className={`rounded-[4px] border px-3 py-2 text-xs sm:text-sm font-medium transition-colors ${
            role === "supplier"
              ? "border-[#2B59C3] bg-[#2B59C3]/20 text-white"
              : "border-white/[0.14] bg-[#151129] text-neutral-400 hover:border-white/30 hover:text-white"
          }`}
        >
          I am a Supplier / Exporter
        </button>
        <button
          type="button"
          onClick={() => {
            setRole("buyer");
            setCountryCode("AE");
          }}
          className={`rounded-[4px] border px-3 py-2 text-xs sm:text-sm font-medium transition-colors ${
            role === "buyer"
              ? "border-[#2B59C3] bg-[#2B59C3]/20 text-white"
              : "border-white/[0.14] bg-[#151129] text-neutral-400 hover:border-white/30 hover:text-white"
          }`}
        >
          I am an International Buyer
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="fullName">Contact Person Name</Label>
          <Input
            id="fullName"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Full name"
          />
        </div>
        <div>
          <Label htmlFor="email">Business Email</Label>
          <Input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="trade@company.com"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="companyName">Company Name</Label>
        <Input
          id="companyName"
          required
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          placeholder={role === "supplier" ? "e.g., Kerala Agro Exports Pvt Ltd" : "e.g., EuroSpice Trading GmbH"}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="countryCode">Country</Label>
          <Select
            id="countryCode"
            value={countryCode}
            onChange={(e) => setCountryCode(e.target.value)}
          >
            <option value="IN">India</option>
            <option value="AE">United Arab Emirates</option>
            <option value="SA">Saudi Arabia</option>
            <option value="DE">Germany</option>
            <option value="NL">Netherlands</option>
            <option value="US">United States</option>
            <option value="VN">Vietnam</option>
            <option value="ID">Indonesia</option>
          </Select>
        </div>
        <div>
          <Label htmlFor="city">City</Label>
          <Input
            id="city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder={role === "supplier" ? "Kochi, Mumbai, Guntur..." : "Dubai, Riyadh, Hamburg..."}
          />
        </div>
      </div>

      {role === "supplier" ? (
        <div>
          <Label htmlFor="supplierType">Supplier Business Type</Label>
          <Select
            id="supplierType"
            value={supplierType}
            onChange={(e) => setSupplierType(e.target.value)}
          >
            <option value="exporter">Agricultural Exporter</option>
            <option value="manufacturer">Manufacturer</option>
            <option value="processor">Processor / Grading Unit</option>
            <option value="producer">Agricultural Producer</option>
            <option value="fpo">Farmer Producer Organisation (FPO)</option>
            <option value="wholesaler">Wholesale Supplier</option>
          </Select>
        </div>
      ) : (
        <div>
          <Label htmlFor="businessType">Buyer Business Type</Label>
          <Input
            id="businessType"
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
            placeholder="Importer, Food Processor, Wholesaler..."
          />
        </div>
      )}

      <div>
        <Label htmlFor="password">Password (minimum 8 characters)</Label>
        <Input
          id="password"
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Creating account..." : "Create Business Account"}
      </Button>

      <p className="text-center text-xs text-navy-500">
        Already registered?{" "}
        <Link href="/login" className="font-medium text-forest-700 hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
