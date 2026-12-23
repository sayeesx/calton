import { NextResponse } from "next/server";
import { requireRole, AuthError } from "@/lib/auth";
import { parseTradeCsv } from "@/lib/ingestion/csv-parser";
import { ingestTradeRecords, runConnectorIngestion } from "@/lib/ingestion/service";
import { logAuditEvent } from "@/lib/audit";

export async function POST(request: Request) {
  try {
    const admin = await requireRole(["admin"]);
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const sourceCode = String(formData.get("sourceCode") || "india_tradestat");
      const file = formData.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json({ error: "CSV file is required" }, { status: 400 });
      }
      const csvText = await file.text();
      const { records, errors } = parseTradeCsv(csvText);
      if (records.length === 0) {
        return NextResponse.json(
          { error: "No valid trade rows found in CSV", errors },
          { status: 400 }
        );
      }
      const result = await ingestTradeRecords(sourceCode, records, {
        fileName: file.name,
        uploadedBy: admin.id,
      });

      await logAuditEvent({
        actorUserId: admin.id,
        action: "trade.csv_ingested",
        entityType: "trade_ingestion_run",
        entityId: result.runId,
        metadata: { sourceCode, ...result },
      });

      return NextResponse.json({ ...result, skippedErrors: errors }, { status: 201 });
    }

    const body = await request.json();
    const sourceCode = String(body.sourceCode || "un_comtrade");
    const reporterCountryCode = String(body.reporterCountryCode || "IN").toUpperCase();
    const year = body.year ? Number(body.year) : new Date().getFullYear() - 2;

    const result = await runConnectorIngestion(sourceCode, {
      reporterCountryCode,
      year,
    });

    await logAuditEvent({
      actorUserId: admin.id,
      action: "trade.connector_ingested",
      entityType: "trade_ingestion_run",
      entityId: result.runId,
      metadata: { sourceCode, reporterCountryCode, year, ...result },
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    const msg = err instanceof Error ? err.message : "Trade ingestion failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
