"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, CheckCircle2, XCircle, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/form-controls";
import { MessagingPanel } from "@/components/messaging/messaging-panel";
import { formatCurrency, formatDate } from "@/lib/utils";

interface BuyerPortalProps {
  userId: string;
  company: {
    id: string;
    name: string;
    countryCode: string;
    city: string | null;
    verificationStatus: string;
  };
  categories: Array<{ id: string; name: string }>;
  rfqs: Array<{
    id: string;
    referenceCode: string;
    title: string;
    productName: string;
    requiredQuantity: string;
    unit: string;
    destinationCountryCode: string;
    closingDate: string;
    status: string;
    quotations: Array<{
      id: string;
      supplierCompanyId: string;
      supplierName: string;
      supplierSlug: string;
      offeredQuantity: string;
      unit: string;
      unitPrice: string;
      currency: string;
      incoterms: string | null;
      leadTimeDays: number | null;
      status: string;
      notes: string | null;
    }>;
  }>;
}

export function BuyerPortal({ userId, company, categories, rfqs }: BuyerPortalProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"rfqs" | "messages">("rfqs");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [rfqForm, setRfqForm] = useState({
    title: "",
    categoryId: categories[0]?.id || "",
    productName: "",
    hsCode: "090411",
    requiredQuantity: "20",
    unit: "MT",
    grade: "",
    qualitySpecs: "",
    packagingRequirements: "25 kg export PP bags with inner liner",
    destinationCountryCode: company.countryCode || "AE",
    destinationPort: "",
    closingDate: new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10),
  });

  async function handleCreateRfq(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const res = await fetch("/api/rfqs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...rfqForm,
        requiredQuantity: Number(rfqForm.requiredQuantity),
        status: "open",
      }),
    });
    const d = await res.json();
    if (!res.ok) {
      setError(d.error || "Failed to publish RFQ");
      return;
    }
    setNotice(`RFQ ${d.rfq.referenceCode} published and visible to suppliers.`);
    setRfqForm((prev) => ({ ...prev, title: "", productName: "", grade: "", qualitySpecs: "" }));
    router.refresh();
  }

  async function handleQuoteDecision(
    quotationId: string,
    action: "accept" | "reject" | "request_clarification"
  ) {
    setError(null);
    setNotice(null);
    const res = await fetch(`/api/quotations/${quotationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const d = await res.json();
    if (!res.ok) {
      setError(d.error || "Action failed");
      return;
    }
    setNotice(`Quotation updated: ${action.replace("_", " ")}.`);
    router.refresh();
  }

  async function startSupplierChat(supplierCompanyId: string, rfqId: string, rfqTitle: string) {
    const res = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subject: `Clarification: ${rfqTitle}`,
        contextType: "rfq",
        rfqId,
        buyerCompanyId: company.id,
        supplierCompanyId,
        initialMessage: `Hello, we would like to discuss your quotation for "${rfqTitle}".`,
      }),
    });
    if (res.ok) {
      setTab("messages");
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <h1 className="text-2xl font-medium tracking-tight text-white">{company.name}</h1>
          <p className="mt-1 text-xs text-neutral-400">
            Buyer Portal • {[company.city, company.countryCode].filter(Boolean).join(", ")}
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/suppliers">Discover Suppliers</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/products">Browse Catalogue</Link>
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-white/[0.1] pb-3">
        <button
          type="button"
          onClick={() => setTab("rfqs")}
          className={`rounded-[4px] px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors border ${
            tab === "rfqs"
              ? "bg-[#2B59C3] border-[#2B59C3] text-white"
              : "bg-[#1A162D] border-white/[0.14] text-neutral-300 hover:border-white/30 hover:text-white"
          }`}
        >
          RFQs &amp; Quotations ({rfqs.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("messages")}
          className={`rounded-[4px] px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors border ${
            tab === "messages"
              ? "bg-[#2B59C3] border-[#2B59C3] text-white"
              : "bg-[#1A162D] border-white/[0.14] text-neutral-300 hover:border-white/30 hover:text-white"
          }`}
        >
          Messages &amp; Enquiries
        </button>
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

      {tab === "rfqs" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            {rfqs.length === 0 ? (
              <Card>
                <CardContent className="py-10 text-center text-sm text-navy-500">
                  No RFQs published yet. Create your first purchase requirement on the right.
                </CardContent>
              </Card>
            ) : (
              rfqs.map((rfq) => (
                <Card key={rfq.id}>
                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="navy">{rfq.referenceCode}</Badge>
                        <Badge
                          variant={
                            rfq.status === "accepted"
                              ? "success"
                              : rfq.status === "quotation_received"
                              ? "info"
                              : "default"
                          }
                        >
                          {rfq.status.replace("_", " ")}
                        </Badge>
                      </div>
                      <span className="text-xs text-navy-500">
                        Closes {formatDate(rfq.closingDate)}
                      </span>
                    </div>
                    <CardTitle className="mt-2">{rfq.title}</CardTitle>
                    <p className="text-xs text-navy-500">
                      {rfq.productName} • Qty: {rfq.requiredQuantity} {rfq.unit} • Dest:{" "}
                      {rfq.destinationCountryCode}
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-navy-600">
                      Received Quotations ({rfq.quotations.length})
                    </h4>
                    {rfq.quotations.length === 0 ? (
                      <p className="text-xs text-navy-500">
                        Awaiting supplier quotations. Suppliers can view this RFQ in their portal.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {rfq.quotations.map((q) => (
                          <div
                            key={q.id}
                            className="rounded-[6px] border border-white/[0.12] bg-[#151129] p-3.5 space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <Link
                                  href={`/suppliers/${q.supplierSlug}`}
                                  className="text-sm font-semibold text-navy-900 hover:text-forest-700"
                                >
                                  {q.supplierName}
                                </Link>
                                <p className="text-xs text-navy-600">
                                  <strong>
                                    {formatCurrency(q.unitPrice, q.currency)} / {q.unit}
                                  </strong>{" "}
                                  • Qty: {q.offeredQuantity} {q.unit} • {q.incoterms || "FOB"}
                                  {q.leadTimeDays ? ` • ${q.leadTimeDays}d lead time` : ""}
                                </p>
                              </div>
                              <Badge
                                variant={
                                  q.status === "accepted"
                                    ? "success"
                                    : q.status === "rejected"
                                    ? "danger"
                                    : "info"
                                }
                              >
                                {q.status.replace("_", " ")}
                              </Badge>
                            </div>
                            {q.notes && <p className="text-xs text-navy-600">{q.notes}</p>}
                            <div className="flex flex-wrap gap-2 pt-1">
                              {!["accepted", "rejected", "withdrawn"].includes(q.status) && (
                                <>
                                  <Button
                                    size="sm"
                                    onClick={() => handleQuoteDecision(q.id, "accept")}
                                  >
                                    <CheckCircle2 className="h-3.5 w-3.5" /> Accept Quote
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                      handleQuoteDecision(q.id, "request_clarification")
                                    }
                                  >
                                    Request Clarification
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => handleQuoteDecision(q.id, "reject")}
                                  >
                                    <XCircle className="h-3.5 w-3.5" /> Reject
                                  </Button>
                                </>
                              )}
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() =>
                                  startSupplierChat(q.supplierCompanyId, rfq.id, rfq.title)
                                }
                              >
                                <MessageSquare className="h-3.5 w-3.5" /> Message Supplier
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          <Card className="h-fit">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Plus className="h-4 w-4 text-forest-700" />
                <CardTitle>Publish Purchase RFQ</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateRfq} className="space-y-3">
                <div>
                  <Label htmlFor="rfq-title">RFQ Title</Label>
                  <Input
                    id="rfq-title"
                    required
                    value={rfqForm.title}
                    onChange={(e) => setRfqForm({ ...rfqForm, title: e.target.value })}
                    placeholder="e.g., 20 MT Indian Black Pepper MG1 CIF Jebel Ali"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="rfq-cat">Category</Label>
                    <Select
                      id="rfq-cat"
                      value={rfqForm.categoryId}
                      onChange={(e) => setRfqForm({ ...rfqForm, categoryId: e.target.value })}
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="rfq-hs">HS Code</Label>
                    <Input
                      id="rfq-hs"
                      value={rfqForm.hsCode}
                      onChange={(e) => setRfqForm({ ...rfqForm, hsCode: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="rfq-prod">Product Name</Label>
                  <Input
                    id="rfq-prod"
                    required
                    value={rfqForm.productName}
                    onChange={(e) => setRfqForm({ ...rfqForm, productName: e.target.value })}
                    placeholder="e.g., Malabar Black Pepper"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="rfq-qty">Quantity</Label>
                    <Input
                      id="rfq-qty"
                      type="number"
                      required
                      value={rfqForm.requiredQuantity}
                      onChange={(e) => setRfqForm({ ...rfqForm, requiredQuantity: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="rfq-unit">Unit</Label>
                    <Select
                      id="rfq-unit"
                      value={rfqForm.unit}
                      onChange={(e) => setRfqForm({ ...rfqForm, unit: e.target.value })}
                    >
                      <option value="MT">MT</option>
                      <option value="KG">KG</option>
                      <option value="Container">Container</option>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="rfq-dest">Destination Country</Label>
                    <Select
                      id="rfq-dest"
                      value={rfqForm.destinationCountryCode}
                      onChange={(e) =>
                        setRfqForm({ ...rfqForm, destinationCountryCode: e.target.value })
                      }
                    >
                      <option value="AE">UAE (AE)</option>
                      <option value="SA">Saudi Arabia (SA)</option>
                      <option value="DE">Germany (DE)</option>
                      <option value="NL">Netherlands (NL)</option>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="rfq-close">Closing Date</Label>
                    <Input
                      id="rfq-close"
                      type="date"
                      required
                      value={rfqForm.closingDate}
                      onChange={(e) => setRfqForm({ ...rfqForm, closingDate: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="rfq-specs">Quality &amp; Packaging Specs</Label>
                  <Textarea
                    id="rfq-specs"
                    rows={3}
                    value={rfqForm.qualitySpecs}
                    onChange={(e) => setRfqForm({ ...rfqForm, qualitySpecs: e.target.value })}
                    placeholder="Moisture max %, bulk density, phytosanitary requirements..."
                  />
                </div>
                <Button type="submit" className="w-full">
                  Publish RFQ
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "messages" && <MessagingPanel currentUserId={userId} />}
    </div>
  );
}
