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
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 12, fill: "#94A3B8" }}
            axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#94A3B8" }}
            axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
            tickLine={false}
            tickFormatter={(v) => `$${(Number(v) / 1_000_000).toFixed(1)}M`}
          />
          <Tooltip
            cursor={{ fill: "rgba(255,255,255,0.04)" }}
            contentStyle={{
              backgroundColor: "#0D1015",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "10px",
              color: "#F8FAFC",
              fontSize: "12px",
            }}
            formatter={(val) =>
              new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
                maximumFractionDigits: 0,
              }).format(Number(val))
            }
          />
          <Legend wrapperStyle={{ fontSize: "12px", color: "#CBD5E1" }} />
          <Bar
            dataKey="importValueUsd"
            name="Import Value (USD)"
            fill="#38BDF8"
            radius={[4, 4, 0, 0]}
          />
          <Bar
            dataKey="exportValueUsd"
            name="Export Value (USD)"
            fill="#0D99FF"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
