"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Upload, Database, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/form-controls";
import { formatDate } from "@/lib/utils";

interface AdminConsoleProps {
  companies: Array<{
    id: string;
    name: string;
    companyRole: string;
    countryCode: string;
    verificationStatus: string;
    isPublic: boolean;
    isSample: boolean;
    documentsCount: number;
  }>;
  auditLogs: Array<{
    id: string;
    action: string;
    entityType: string;
    entityId: string | null;
    createdAt: string;
  }>;
}

export function AdminConsole({ companies, auditLogs }: AdminConsoleProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"verifications" | "trade" | "audit">("verifications");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function decideVerification(companyId: string, decision: "verified" | "rejected" | "suspended") {
    setError(null);
    setNotice(null);
    const res = await fetch("/api/admin/verifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ companyId, decision }),
    });
    const d = await res.json();
    if (!res.ok) {
      setError(d.error || "Decision failed");
      return;
    }
    setNotice(`Company status updated to ${decision}.`);
    router.refresh();
  }

  async function handleTradeCsvUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/trade/ingest", { method: "POST", body: fd });
    const d = await res.json();
    if (!res.ok) {
      setError(d.error || "CSV ingestion failed");
      return;
    }
    setNotice(`Ingested ${d.inserted} of ${d.processed} trade records.`);
    e.currentTarget.reset();
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-white/[0.08] pb-4">
        <h1 className="text-2xl font-medium tracking-tight text-white">Administrator Console</h1>
        <p className="mt-1 text-xs text-neutral-400">
          Company verification, official trade data ingestion, and security audit logs.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-white/[0.1] pb-3">
        {(
          [
            ["verifications", `Company Verifications (${companies.length})`],
            ["trade", "Trade Data Ingestion"],
            ["audit", `Audit Logs (${auditLogs.length})`],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`rounded-[4px] px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors border ${
              tab === k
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

      {tab === "verifications" && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-forest-700" />
              <CardTitle>Business Verification Queue</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="data-table-th">Company</th>
                  <th className="data-table-th">Role</th>
                  <th className="data-table-th">Country</th>
                  <th className="data-table-th">Docs</th>
                  <th className="data-table-th">Status</th>
                  <th className="data-table-th">Actions</th>
                </tr>
              </thead>
              <tbody>
                {companies.map((c) => (
                  <tr key={c.id}>
                    <td className="data-table-td font-medium">
                      {c.name} {c.isSample && <Badge variant="warning">Sample</Badge>}
                    </td>
                    <td className="data-table-td capitalize">{c.companyRole}</td>
                    <td className="data-table-td">{c.countryCode}</td>
                    <td className="data-table-td">{c.documentsCount}</td>
                    <td className="data-table-td">
                      <Badge
                        variant={
                          c.verificationStatus === "verified"
                            ? "success"
                            : c.verificationStatus === "rejected"
                            ? "danger"
                            : "warning"
                        }
                      >
                        {c.verificationStatus.replace("_", " ")}
                      </Badge>
                    </td>
                    <td className="data-table-td">
                      <div className="flex flex-wrap gap-1.5">
                        {c.verificationStatus !== "verified" && (
                          <Button
                            size="sm"
                            onClick={() => decideVerification(c.id, "verified")}
                          >
                            Approve
                          </Button>
                        )}
                        {c.verificationStatus !== "rejected" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => decideVerification(c.id, "rejected")}
                          >
                            Reject
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {tab === "trade" && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-forest-700" />
              <CardTitle>Import Official Trade Statistics (CSV)</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-navy-600">
              Expected CSV columns:{" "}
              <code className="font-num bg-white/[0.08] px-1.5 py-0.5 rounded text-neutral-200">
                reporter_country_code,partner_country_code,hs_code,commodity_name,direction,reporting_year,reporting_month,trade_value_usd,quantity,unit,currency,classification,source_reference
              </code>
            </p>
            <form onSubmit={handleTradeCsvUpload} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <Label htmlFor="src">Data Source</Label>
                <Select id="src" name="sourceCode" defaultValue="un_comtrade">
                  <option value="un_comtrade">UN Comtrade</option>
                  <option value="faostat">FAOSTAT</option>
                  <option value="usda_fas">USDA FAS</option>
                  <option value="eurostat">Eurostat</option>
                  <option value="apeda">APEDA AgriXchange</option>
                  <option value="india_tradestat">India TradeStat</option>
                </Select>
              </div>
              <div>
                <Label htmlFor="csvFile">Official CSV File</Label>
                <Input id="csvFile" name="file" type="file" accept=".csv" required />
              </div>
              <Button type="submit">
                <Upload className="h-4 w-4" /> Ingest CSV
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {tab === "audit" && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-forest-700" />
              <CardTitle>Recent Audit Events</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="data-table-th">Timestamp</th>
                  <th className="data-table-th">Action</th>
                  <th className="data-table-th">Entity</th>
                  <th className="data-table-th">Entity ID</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((l) => (
                  <tr key={l.id}>
                    <td className="data-table-td text-xs text-navy-500">
                      {formatDate(l.createdAt)}
                    </td>
                    <td className="data-table-td font-mono text-xs font-medium">{l.action}</td>
                    <td className="data-table-td text-xs">{l.entityType}</td>
                    <td className="data-table-td font-mono text-xs text-navy-500">
                      {l.entityId || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
