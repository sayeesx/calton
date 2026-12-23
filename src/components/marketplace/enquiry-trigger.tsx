"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MessageSquare, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/form-controls";

export function EnquiryTrigger({
  supplierCompanyId,
  supplierName,
  productId,
  productName,
  isAuthenticated,
  userRole,
}: {
  supplierCompanyId: string;
  supplierName: string;
  productId?: string;
  productName?: string;
  isAuthenticated: boolean;
  userRole?: string | null;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState(
    productName ? `Trade Enquiry: ${productName}` : `Sourcing Enquiry for ${supplierName}`
  );
  const [requestedQuantity, setRequestedQuantity] = useState("");
  const [destinationCountry, setDestinationCountry] = useState("AE");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  if (!isAuthenticated) {
    return (
      <div className="space-y-2">
        <Button asChild variant="outline" className="w-full rounded-full h-9 text-xs font-semibold">
          <Link href="/register?role=buyer">
            <MessageSquare className="h-3.5 w-3.5" />
            Chat / Send Enquiry
          </Link>
        </Button>
        <p className="text-[11px] text-neutral-500 text-center">
          Already registered?{" "}
          <Link href="/login" className="text-[#0D99FF] font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    );
  }

  if (userRole === "supplier") {
    return (
      <p className="text-xs text-neutral-600 rounded-xl border border-slate-200 bg-[#F7F8FA] p-3">
        Signed in as a Supplier. Switch to a Buyer account to send purchase enquiries or RFQs.
      </p>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supplierCompanyId,
          productId,
          subject,
          requestedQuantity: requestedQuantity || undefined,
          destinationCountry,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send enquiry.");
        return;
      }
      setSent(true);
      setOpen(false);
      router.refresh();
    } catch {
      setError("Network error while sending enquiry.");
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-md border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900 space-y-2">
        <p className="font-medium">Enquiry sent to {supplierName}.</p>
        <Link
          href="/dashboard/buyer?tab=messages"
          className="inline-block text-xs font-semibold text-forest-700 underline"
        >
          View conversation in Buyer Portal →
        </Link>
      </div>
    );
  }

  if (!open) {
    return (
      <Button
        onClick={() => setOpen(true)}
        variant="outline"
        className="w-full rounded-full h-9 text-xs font-semibold"
      >
        <Send className="h-3.5 w-3.5" />
        Send Direct Enquiry
      </Button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-md border border-slate-200 bg-surface-subtle p-4">
      <h4 className="text-sm font-semibold text-navy-900">Contact {supplierName}</h4>
      {error && (
        <div className="rounded border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs text-red-800">
          {error}
        </div>
      )}
      <div>
        <Label htmlFor="enq-subject">Subject</Label>
        <Input
          id="enq-subject"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label htmlFor="enq-qty">Target Quantity</Label>
          <Input
            id="enq-qty"
            placeholder="e.g., 10 MT"
            value={requestedQuantity}
            onChange={(e) => setRequestedQuantity(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="enq-dest">Destination</Label>
          <Input
            id="enq-dest"
            placeholder="AE, DE, NL, SA"
            value={destinationCountry}
            onChange={(e) => setDestinationCountry(e.target.value)}
          />
        </div>
      </div>
      <div>
        <Label htmlFor="enq-msg">Requirements / Specification Notes</Label>
        <Textarea
          id="enq-msg"
          required
          rows={3}
          placeholder="Specify required grade, packaging, Incoterms (FOB/CIF), and target shipment window..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm" disabled={loading}>
          {loading ? "Sending..." : "Submit Enquiry"}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
