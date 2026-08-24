// lib/calculations/dashboard.ts
import type { DashboardSummary, Product } from "@/types";

/**
 * Agrega los productos del usuario en el resumen mostrado en la página de inicio.
 * Solo considera ahorro real (savings_amount > 0) para las métricas de "mejor ahorro"
 * y "porcentaje medio", ya que un sobreprecio distorsionaría el mensaje motivacional.
 */
export function buildDashboardSummary(products: Product[]): DashboardSummary {
  const currency = products[0]?.currency ?? "EUR";

  if (products.length === 0) {
    return {
      totalSavings: 0,
      totalProducts: 0,
      averageSavingsPercentage: 0,
      bestSaving: null,
      recentProducts: [],
      topDiscountProducts: [],
      currency,
    };
  }

  const savedProducts = products.filter((p) => p.savings_amount > 0);

  const totalSavings = savedProducts.reduce((sum, p) => sum + p.savings_amount, 0);
  const averageSavingsPercentage =
    savedProducts.length > 0
      ? savedProducts.reduce((sum, p) => sum + p.savings_percentage, 0) / savedProducts.length
      : 0;

  const bestSaving = savedProducts.length
    ? savedProducts.reduce((best, p) => (p.savings_amount > best.savings_amount ? p : best))
    : null;

  const recentProducts = [...products]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 4);

  const topDiscountProducts = [...savedProducts]
    .sort((a, b) => b.savings_percentage - a.savings_percentage)
    .slice(0, 4);

  return {
    totalSavings: round2(totalSavings),
    totalProducts: products.length,
    averageSavingsPercentage: round2(averageSavingsPercentage),
    bestSaving,
    recentProducts,
    topDiscountProducts,
    currency,
  };
}

/** Agrupa el ahorro por mes (YYYY-MM) para el gráfico de evolución. */
export function groupSavingsByMonth(products: Product[]): { month: string; savings: number }[] {
  const map = new Map<string, number>();
  for (const p of products) {
    if (p.savings_amount <= 0) continue;
    const month = p.purchase_date.slice(0, 7); // YYYY-MM
    map.set(month, (map.get(month) ?? 0) + p.savings_amount);
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, savings]) => ({ month, savings: round2(savings) }));
}

/** Agrupa el ahorro por categoría para el gráfico de distribución. */
export function groupSavingsByCategory(products: Product[]): { category: string; savings: number }[] {
  const map = new Map<string, number>();
  for (const p of products) {
    if (p.savings_amount <= 0) continue;
    const name = p.category?.name ?? "Otros";
    map.set(name, (map.get(name) ?? 0) + p.savings_amount);
  }
  return Array.from(map.entries())
    .sort(([, a], [, b]) => b - a)
    .map(([category, savings]) => ({ category, savings: round2(savings) }));
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
