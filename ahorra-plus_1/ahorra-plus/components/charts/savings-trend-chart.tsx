"use client";

import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { formatCurrency } from "@/lib/calculations/savings";

interface SavingsTrendChartProps {
  data: { month: string; savings: number }[];
  currency: string;
}

export function SavingsTrendChart({ data, currency }: SavingsTrendChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-muted-foreground">
        Aún no hay suficientes compras para mostrar la evolución.
      </div>
    );
  }

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="savingsGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(160 84% 30%)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="hsl(160 84% 30%)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-border" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
          <YAxis tickLine={false} axisLine={false} fontSize={12} width={40} />
          <Tooltip
            formatter={(value: number) => [formatCurrency(value, currency), "Ahorro"]}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid hsl(214 20% 91%)",
              fontSize: 13,
            }}
          />
          <Area
            type="monotone"
            dataKey="savings"
            stroke="hsl(160 84% 30%)"
            strokeWidth={2}
            fill="url(#savingsGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
