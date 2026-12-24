"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, Plus, Upload, FileSpreadsheet, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/form-controls";
import { MessagingPanel } from "@/components/messaging/messaging-panel";
import { formatCurrency, formatDate } from "@/lib/utils";

interface SupplierPortalProps {
  userId: string;
  company: {
    id: string;
    name: string;
    slug: string;
    legalName: string | null;
    description: string | null;
    countryCode: string;
    state: string | null;
    city: string | null;
    address: string | null;
    website: string | null;
    businessEmail: string;
    phone: string | null;
    contactPerson: string | null;
    yearEstablished: number | null;
    verificationStatus: string;
    isPublic: boolean;
  };
  supplierProfile: {
    supplierType: string;
    exportExperienceYears: number | null;
    gstin: string | null;
    iecNumber: string | null;
    fssaiLicense: string | null;
    annualExportCapacity: string | null;
  } | null;
  completeness: { percentage: number; missing: string[] };
  documents: Array<{
    id: string;
    documentType: string;
    fileName: string;
    verifiedByAdmin: boolean;
    createdAt: string;
  }>;
  categories: Array<{ id: string; name: string; slug: string }>;
  products: Array<{
    id: string;
    name: string;
    slug: string;
    hsCode: string | null;
    moq: string;
    unit: string;
    status: string;
    categoryName: string;
  }>;
  openRfqs: Array<{
    id: string;
    referenceCode: string;
    title: string;
    productName: string;
    requiredQuantity: string;
    unit: string;
    destinationCountryCode: string;
    closingDate: string;
    status: string;
    buyerCompanyName: string;
  }>;
  quotations: Array<{
    id: string;
    rfqId: string;
    rfqRef: string;
    rfqTitle: string;
    offeredQuantity: string;
    unit: string;
    unitPrice: string;
    currency: string;
    incoterms: string | null;
    status: string;
    revisionNumber: number;
  }>;
}

export function SupplierPortal({
  userId,
  company,
  supplierProfile,
  completeness,
  documents,
  categories,
  products,
  openRfqs,
  quotations,
}: SupplierPortalProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"overview" | "profile" | "products" | "rfqs" | "messages">("overview");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Company profile state
  const [profileForm, setProfileForm] = useState({
    name: company.name,
    legalName: company.legalName || "",
    description: company.description || "",
    state: company.state || "",
    city: company.city || "",
    address: company.address || "",
    website: company.website || "",
    phone: company.phone || "",
    contactPerson: company.contactPerson || "",
    yearEstablished: company.yearEstablished ? String(company.yearEstablished) : "",
    gstin: supplierProfile?.gstin || "",
    iecNumber: supplierProfile?.iecNumber || "",
    fssaiLicense: supplierProfile?.fssaiLicense || "",
    annualExportCapacity: supplierProfile?.annualExportCapacity || "",
  });

  // New product state
  const [prodForm, setProdForm] = useState({
    name: "",
    categoryId: categories[0]?.id || "",
    hsCode: "090411",
    description: "",
    originRegion: company.state || "Kerala",
    grade: "",
    moq: "5",
    unit: "MT",
    packagingInfo: "25 kg food-grade PP bags with inner liner",
    certifications: "FSSAI, Spices Board India",
    status: "published",
  });

  // Quotation state
  const [quotingRfqId, setQuotingRfqId] = useState<string | null>(null);
  const [quoteForm, setQuoteForm] = useState({
    offeredQuantity: "10",
    unit: "MT",
    unitPrice: "4200",
    currency: "USD",
    incoterms: "CIF",
    leadTimeDays: "14",
    validUntil: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    notes: "",
  });

  async function saveProfile(submitForVerification = false) {
    setError(null);
    setNotice(null);
    const res = await fetch("/api/company", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...profileForm,
        yearEstablished: profileForm.yearEstablished ? Number(profileForm.yearEstablished) : null,
        submitForVerification,
      }),
    });
    const d = await res.json();
    if (!res.ok) {
      setError(d.error || "Failed to update profile");
      return;
    }
    setNotice(
      submitForVerification
        ? "Company profile submitted for administrator verification."
        : "Company profile saved."
    );
    router.refresh();
  }

  async function handleDocUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const fd = new FormData(e.currentTarget);
    const file = fd.get("file");
    const docType = String(fd.get("documentType") || "iec");
    if (!(file instanceof File) || file.size === 0) {
      setError("Select a PDF or image file first.");
      return;
    }
    const uploadFd = new FormData();
    uploadFd.append("file", file);
    uploadFd.append("namespace", "private/verifications");

    const upRes = await fetch("/api/uploads", { method: "POST", body: uploadFd });
    const upData = await upRes.json();
    if (!upRes.ok) {
      setError(upData.error || "Upload failed");
      return;
    }

    const docRes = await fetch("/api/company/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        documentType: docType,
        fileName: upData.fileName,
        storageKey: upData.storageKey,
        mimeType: upData.mimeType,
        fileSizeBytes: upData.fileSizeBytes,
      }),
    });
    if (!docRes.ok) {
      setError("Failed to record document metadata.");
      return;
    }
    setNotice("Document uploaded. It will remain unverified until reviewed by an administrator.");
    e.currentTarget.reset();
    router.refresh();
  }

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...prodForm,
        moq: Number(prodForm.moq),
        certifications: prodForm.certifications
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      }),
    });
    const d = await res.json();
    if (!res.ok) {
      setError(d.error || "Could not create product");
      return;
    }
    setNotice(`Product "${d.product.name}" saved.`);
    setProdForm((prev) => ({ ...prev, name: "", description: "", grade: "" }));
    router.refresh();
  }

  async function handleSubmitQuotation(e: React.FormEvent) {
    e.preventDefault();
    if (!quotingRfqId) return;
    setError(null);
    setNotice(null);
    const res = await fetch("/api/quotations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rfqId: quotingRfqId,
        offeredQuantity: Number(quoteForm.offeredQuantity),
        unit: quoteForm.unit,
        unitPrice: Number(quoteForm.unitPrice),
        currency: quoteForm.currency,
        incoterms: quoteForm.incoterms,
        leadTimeDays: Number(quoteForm.leadTimeDays),
        validUntil: quoteForm.validUntil,
        notes: quoteForm.notes,
      }),
    });
    const d = await res.json();
    if (!res.ok) {
      setError(d.error || "Failed to submit quotation");
      return;
    }
    setNotice("Quotation submitted successfully.");
    setQuotingRfqId(null);
    router.refresh();
  }

  async function handleWithdrawQuotation(quotationId: string) {
    const res = await fetch(`/api/quotations/${quotationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "withdraw" }),
    });
    if (res.ok) {
      setNotice("Quotation withdrawn.");
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-medium tracking-tight text-white">{company.name}</h1>
            <Badge variant={company.verificationStatus === "verified" ? "success" : "warning"}>
              <ShieldCheck className="h-3 w-3" /> {company.verificationStatus.replace("_", " ")}
            </Badge>
          </div>
          <p className="mt-1 text-xs text-neutral-400">
            Supplier Portal • Profile completeness:{" "}
            <span className="font-num text-neutral-200">{completeness.percentage}%</span>
          </p>
        </div>
        {company.isPublic && (
          <Button asChild variant="outline" size="sm">
            <Link href={`/suppliers/${company.slug}`}>View Public Profile</Link>
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/[0.1] pb-3">
        {(
          [
            ["overview", "Overview"],
            ["profile", "Company & Verification"],
            ["products", `Products (${products.length})`],
            ["rfqs", `RFQs & Quotations (${openRfqs.length})`],
            ["messages", "Messages & Enquiries"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-[4px] px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors border ${
              tab === key
                ? "bg-[#2B59C3] border-[#2B59C3] text-white"
                : "bg-[#1A162D] border-white/[0.14] text-neutral-300 hover:border-white/30 hover:text-white"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {notice && (
        <div className="rounded-[6px] border border-[#2B59C3]/40 bg-[#2B59C3]/15 px-4 py-2.5 text-sm text-[#DCE7FF]">
          {notice}
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-[6px] border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
          {error}
        </div>
      )}

      {tab === "overview" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                Profile Completeness
              </p>
              <p className="mt-1 font-num text-2xl font-semibold text-white">
                {completeness.percentage}%
              </p>
              <div className="mt-2 h-1.5 w-full rounded-[2px] bg-white/[0.08] overflow-hidden">
                <div
                  className="h-full bg-[#2B59C3]"
                  style={{ width: `${completeness.percentage}%` }}
                />
              </div>
              {completeness.missing.length > 0 && (
                <p className="mt-2 text-xs text-navy-500">
                  Missing: {completeness.missing.slice(0, 3).join(", ")}
                </p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5">
              <p className="text-xs font-semibold uppercase text-navy-500">Published Products</p>
              <p className="mt-1 text-2xl font-semibold text-navy-900">{products.length}</p>
              <button
                type="button"
                onClick={() => setTab("products")}
                className="mt-2 text-xs font-semibold text-forest-700 hover:underline"
              >
                Manage catalogue →
              </button>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5">
              <p className="text-xs font-semibold uppercase text-navy-500">Active Quotations</p>
              <p className="mt-1 text-2xl font-semibold text-navy-900">{quotations.length}</p>
              <button
                type="button"
                onClick={() => setTab("rfqs")}
                className="mt-2 text-xs font-semibold text-forest-700 hover:underline"
              >
                Browse open RFQs →
              </button>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "profile" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Company Profile &amp; Export Registrations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label>Company Name</Label>
                  <Input
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Legal Business Name</Label>
                  <Input
                    value={profileForm.legalName}
                    onChange={(e) => setProfileForm({ ...profileForm, legalName: e.target.value })}
                  />
                </div>
                <div>
                  <Label>City</Label>
                  <Input
                    value={profileForm.city}
                    onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                  />
                </div>
                <div>
                  <Label>State / Region</Label>
                  <Input
                    value={profileForm.state}
                    onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                  />
                </div>
                <div>
                  <Label>GSTIN (India)</Label>
                  <Input
                    value={profileForm.gstin}
                    onChange={(e) => setProfileForm({ ...profileForm, gstin: e.target.value })}
                  />
                </div>
                <div>
                  <Label>IEC Number</Label>
                  <Input
                    value={profileForm.iecNumber}
                    onChange={(e) => setProfileForm({ ...profileForm, iecNumber: e.target.value })}
                  />
                </div>
                <div>
                  <Label>FSSAI License</Label>
                  <Input
                    value={profileForm.fssaiLicense}
                    onChange={(e) => setProfileForm({ ...profileForm, fssaiLicense: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Year Established</Label>
                  <Input
                    type="number"
                    value={profileForm.yearEstablished}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, yearEstablished: e.target.value })
                    }
                  />
                </div>
              </div>
              <div>
                <Label>Company Description</Label>
                <Textarea
                  rows={3}
                  value={profileForm.description}
                  onChange={(e) => setProfileForm({ ...profileForm, description: e.target.value })}
                />
              </div>
              <div className="flex flex-wrap gap-3">
                <Button type="button" onClick={() => saveProfile(false)}>
                  Save Profile
                </Button>
                {company.verificationStatus !== "verified" && (
                  <Button type="button" variant="secondary" onClick={() => saveProfile(true)}>
                    Submit for Admin Verification
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Verification Documents</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleDocUpload} className="space-y-3">
                <div>
                  <Label htmlFor="docType">Document Type</Label>
                  <Select id="docType" name="documentType" defaultValue="iec">
                    <option value="iec">IEC Certificate</option>
                    <option value="gstin">GSTIN Registration</option>
                    <option value="fssai">FSSAI License</option>
                    <option value="incorporation">Certificate of Incorporation</option>
                    <option value="phytosanitary">Phytosanitary / Spices Board</option>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="docFile">Upload PDF / Image (max 10 MB)</Label>
                  <Input id="docFile" name="file" type="file" accept=".pdf,.png,.jpg,.jpeg,.webp" />
                </div>
                <Button type="submit" size="sm" className="w-full">
                  <Upload className="h-4 w-4" /> Upload Document
                </Button>
              </form>

              <div className="border-t border-white/[0.1] pt-3 space-y-2">
                {documents.length === 0 ? (
                  <p className="text-xs text-neutral-500">No documents uploaded yet.</p>
                ) : (
                  documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between text-xs border border-white/[0.1] bg-[#151129] rounded-[4px] p-2.5"
                    >
                      <div className="truncate">
                        <p className="font-medium text-navy-900 truncate">{doc.fileName}</p>
                        <p className="text-navy-500 uppercase">{doc.documentType}</p>
                      </div>
                      <Badge variant={doc.verifiedByAdmin ? "success" : "warning"}>
                        {doc.verifiedByAdmin ? "Verified" : "Unverified"}
                      </Badge>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "products" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-forest-700" />
                <CardTitle>Your Product Catalogue</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr>
                    <th className="data-table-th">Product</th>
                    <th className="data-table-th">Category / HS</th>
                    <th className="data-table-th">MOQ</th>
                    <th className="data-table-th">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="data-table-td font-medium">
                        <Link href={`/products/${p.slug}`} className="text-forest-700 hover:underline">
                          {p.name}
                        </Link>
                      </td>
                      <td className="data-table-td text-xs">
                        {p.categoryName} {p.hsCode ? `• ${p.hsCode}` : ""}
                      </td>
                      <td className="data-table-td text-xs">
                        {p.moq} {p.unit}
                      </td>
                      <td className="data-table-td">
                        <Badge variant={p.status === "published" ? "success" : "neutral"}>
                          {p.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                  {products.length === 0 && (
                    <tr>
                      <td colSpan={4} className="data-table-td text-center text-navy-500 py-6">
                        No products yet. Add your first export listing on the right.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Plus className="h-4 w-4 text-forest-700" />
                <CardTitle>Add Export Product</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateProduct} className="space-y-3">
                <div>
                  <Label htmlFor="p-name">Product Name</Label>
                  <Input
                    id="p-name"
                    required
                    value={prodForm.name}
                    onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                    placeholder="e.g., Tellicherry Black Pepper TGEB"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="p-cat">Category</Label>
                    <Select
                      id="p-cat"
                      value={prodForm.categoryId}
                      onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="p-hs">HS Code</Label>
                    <Input
                      id="p-hs"
                      value={prodForm.hsCode}
                      onChange={(e) => setProdForm({ ...prodForm, hsCode: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="p-moq">MOQ</Label>
                    <Input
                      id="p-moq"
                      type="number"
                      required
                      value={prodForm.moq}
                      onChange={(e) => setProdForm({ ...prodForm, moq: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="p-unit">Unit</Label>
                    <Select
                      id="p-unit"
                      value={prodForm.unit}
                      onChange={(e) => setProdForm({ ...prodForm, unit: e.target.value })}
                    >
                      <option value="MT">MT</option>
                      <option value="KG">KG</option>
                      <option value="Container">Container</option>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="p-grade">Grade / Specification</Label>
                  <Input
                    id="p-grade"
                    value={prodForm.grade}
                    onChange={(e) => setProdForm({ ...prodForm, grade: e.target.value })}
                    placeholder="e.g., W320, MG1 550g/L, 8mm AGEB"
                  />
                </div>
                <div>
                  <Label htmlFor="p-desc">Description (min 20 chars)</Label>
                  <Textarea
                    id="p-desc"
                    required
                    minLength={20}
                    rows={3}
                    value={prodForm.description}
                    onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                  />
                </div>
                <Button type="submit" className="w-full">
                  Publish Product
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "rfqs" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4 text-forest-700" />
                <CardTitle>Open International Buyer RFQs</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {openRfqs.length === 0 ? (
                <p className="text-sm text-navy-500">No open RFQs available right now.</p>
              ) : (
                openRfqs.map((rfq) => (
                  <div key={rfq.id} className="rounded-lg border border-white/[0.12] bg-[#151129] p-4 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge variant="navy">{rfq.referenceCode}</Badge>
                          <Badge variant="default">{rfq.destinationCountryCode}</Badge>
                        </div>
                        <h3 className="mt-1.5 text-base font-medium text-white">{rfq.title}</h3>
                        <p className="font-num text-xs text-neutral-400">
                          {rfq.productName} • Qty: {rfq.requiredQuantity} {rfq.unit} • Closes{" "}
                          {formatDate(rfq.closingDate)}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() =>
                          setQuotingRfqId(quotingRfqId === rfq.id ? null : rfq.id)
                        }
                      >
                        {quotingRfqId === rfq.id ? "Close Form" : "Submit Quotation"}
                      </Button>
                    </div>

                    {quotingRfqId === rfq.id && (
                      <form
                        onSubmit={handleSubmitQuotation}
                        className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-[6px] bg-[#1A162D] p-4 border border-white/[0.12]"
                      >
                        <div>
                          <Label>Offered Quantity</Label>
                          <Input
                            type="number"
                            required
                            value={quoteForm.offeredQuantity}
                            onChange={(e) =>
                              setQuoteForm({ ...quoteForm, offeredQuantity: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <Label>Unit Price (USD)</Label>
                          <Input
                            type="number"
                            step="0.01"
                            required
                            value={quoteForm.unitPrice}
                            onChange={(e) =>
                              setQuoteForm({ ...quoteForm, unitPrice: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <Label>Incoterms</Label>
                          <Select
                            value={quoteForm.incoterms}
                            onChange={(e) =>
                              setQuoteForm({ ...quoteForm, incoterms: e.target.value })
                            }
                          >
                            <option value="FOB">FOB</option>
                            <option value="CIF">CIF</option>
                            <option value="CFR">CFR</option>
                            <option value="EXW">EXW</option>
                          </Select>
                        </div>
                        <div>
                          <Label>Lead Time (days)</Label>
                          <Input
                            type="number"
                            value={quoteForm.leadTimeDays}
                            onChange={(e) =>
                              setQuoteForm({ ...quoteForm, leadTimeDays: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <Label>Valid Until</Label>
                          <Input
                            type="date"
                            required
                            value={quoteForm.validUntil}
                            onChange={(e) =>
                              setQuoteForm({ ...quoteForm, validUntil: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <Label>Notes</Label>
                          <Input
                            value={quoteForm.notes}
                            onChange={(e) => setQuoteForm({ ...quoteForm, notes: e.target.value })}
                            placeholder="Packaging, port of loading..."
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <Button type="submit" size="sm">
                            Confirm &amp; Send Quotation
                          </Button>
                        </div>
                      </form>
                    )}
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Submitted Quotations ({quotations.length})</CardTitle>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr>
                    <th className="data-table-th">RFQ</th>
                    <th className="data-table-th">Offered Qty</th>
                    <th className="data-table-th">Unit Price</th>
                    <th className="data-table-th">Incoterms</th>
                    <th className="data-table-th">Status</th>
                    <th className="data-table-th">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {quotations.map((q) => (
                    <tr key={q.id}>
                      <td className="data-table-td">
                        <span className="font-mono text-xs">{q.rfqRef}</span> — {q.rfqTitle}
                      </td>
                      <td className="data-table-td">
                        {q.offeredQuantity} {q.unit}
                      </td>
                      <td className="data-table-td font-medium">
                        {formatCurrency(q.unitPrice, q.currency)} / {q.unit}
                      </td>
                      <td className="data-table-td">{q.incoterms || "—"}</td>
                      <td className="data-table-td">
                        <Badge
                          variant={
                            q.status === "accepted"
                              ? "success"
                              : q.status === "rejected" || q.status === "withdrawn"
                              ? "danger"
                              : "info"
                          }
                        >
                          {q.status.replace("_", " ")}
                        </Badge>
                      </td>
                      <td className="data-table-td">
                        {!["accepted", "rejected", "withdrawn"].includes(q.status) && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleWithdrawQuotation(q.id)}
                          >
                            Withdraw
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "messages" && <MessagingPanel currentUserId={userId} />}
    </div>
  );
}
