"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";

export interface TradeChartPoint {
  label: string;
  importValueUsd: number;
  exportValueUsd: number;
}

export function TradeValueChart({ data }: { data: TradeChartPoint[] }) {
  if (!data.length) return null;

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: 8, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#334E68" }} />
          <YAxis
            tick={{ fontSize: 11, fill: "#627D98" }}
            tickFormatter={(v) => `$${(Number(v) / 1_000_000).toFixed(1)}M`}
          />
          <Tooltip
            formatter={(val) =>
              new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
                maximumFractionDigits: 0,
              }).format(Number(val))
            }
          />
          <Legend />
          <Bar dataKey="importValueUsd" name="Import Value (USD)" fill="#0F1F33" radius={[3, 3, 0, 0]} />
          <Bar dataKey="exportValueUsd" name="Export Value (USD)" fill="#1F7A54" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
