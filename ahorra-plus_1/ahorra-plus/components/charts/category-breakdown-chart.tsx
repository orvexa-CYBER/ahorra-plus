"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { formatCurrency } from "@/lib/calculations/savings";

interface CategoryBreakdownChartProps {
  data: { category: string; savings: number }[];
  currency: string;
}

export function CategoryBreakdownChart({ data, currency }: CategoryBreakdownChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-muted-foreground">
        Todavía no hay ahorro registrado por categoría.
      </div>
    );
  }

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} className="stroke-border" />
          <XAxis type="number" tickLine={false} axisLine={false} fontSize={12} />
          <YAxis dataKey="category" type="category" tickLine={false} axisLine={false} fontSize={12} width={90} />
          <Tooltip
            formatter={(value: number) => [formatCurrency(value, currency), "Ahorro"]}
            contentStyle={{ borderRadius: 12, border: "1px solid hsl(214 20% 91%)", fontSize: 13 }}
          />
          <Bar dataKey="savings" fill="hsl(160 84% 30%)" radius={[0, 8, 8, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
