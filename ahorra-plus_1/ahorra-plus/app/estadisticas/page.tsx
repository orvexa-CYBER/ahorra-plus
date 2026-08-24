"use client";

import * as React from "react";
import { PiggyBank, TrendingUp, Trophy, Store } from "lucide-react";
import { MOCK_PRODUCTS } from "@/lib/mock-data";
import { buildDashboardSummary, groupSavingsByMonth, groupSavingsByCategory } from "@/lib/calculations/dashboard";
import { formatCurrency, formatPercentage } from "@/lib/calculations/savings";
import { StatCard } from "@/components/products/stat-card";
import { SavingsTrendChart } from "@/components/charts/savings-trend-chart";
import { CategoryBreakdownChart } from "@/components/charts/category-breakdown-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";

type Period = "week" | "month" | "year" | "all";

function filterByPeriod(period: Period) {
  if (period === "all") return MOCK_PRODUCTS;
  const now = new Date();
  const cutoff = new Date(now);
  if (period === "week") cutoff.setDate(now.getDate() - 7);
  if (period === "month") cutoff.setMonth(now.getMonth() - 1);
  if (period === "year") cutoff.setFullYear(now.getFullYear() - 1);
  return MOCK_PRODUCTS.filter((p) => new Date(p.purchase_date) >= cutoff);
}

export default function StatisticsPage() {
  const [period, setPeriod] = React.useState<Period>("all");
  const products = React.useMemo(() => filterByPeriod(period), [period]);
  const summary = buildDashboardSummary(products);
  const trend = groupSavingsByMonth(products);
  const byCategory = groupSavingsByCategory(products);

  const storeTotals = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      if (p.savings_amount <= 0 || !p.store) continue;
      map.set(p.store, (map.get(p.store) ?? 0) + p.savings_amount);
    }
    return Array.from(map.entries()).sort(([, a], [, b]) => b - a)[0];
  }, [products]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Estadísticas</h1>
          <p className="text-muted-foreground">Analiza tu comportamiento de ahorro en detalle.</p>
        </div>
        <Select value={period} onChange={(e) => setPeriod(e.target.value as Period)} className="max-w-[180px]">
          <option value="week">Última semana</option>
          <option value="month">Último mes</option>
          <option value="year">Último año</option>
          <option value="all">Todo el periodo</option>
        </Select>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Ahorro total" value={formatCurrency(summary.totalSavings, summary.currency)} icon={PiggyBank} />
        <StatCard
          label="Ahorro medio por compra"
          value={
            summary.totalProducts > 0
              ? formatCurrency(summary.totalSavings / summary.totalProducts, summary.currency)
              : formatCurrency(0)
          }
          icon={TrendingUp}
          accent="secondary"
        />
        <StatCard
          label="Mejor compra"
          value={summary.bestSaving ? formatPercentage(summary.bestSaving.savings_percentage) : "—"}
          hint={summary.bestSaving?.name}
          icon={Trophy}
        />
        <StatCard
          label="Tienda con más ahorro"
          value={storeTotals ? formatCurrency(storeTotals[1], summary.currency) : "—"}
          hint={storeTotals?.[0]}
          icon={Store}
          accent="secondary"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Evolución mensual</CardTitle>
          </CardHeader>
          <CardContent>
            <SavingsTrendChart data={trend} currency={summary.currency} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Distribución por categoría</CardTitle>
          </CardHeader>
          <CardContent>
            <CategoryBreakdownChart data={byCategory} currency={summary.currency} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
