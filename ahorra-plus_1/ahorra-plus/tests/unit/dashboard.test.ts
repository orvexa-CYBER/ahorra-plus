// tests/unit/dashboard.test.ts
import { describe, it, expect } from "vitest";
import { buildDashboardSummary, groupSavingsByMonth, groupSavingsByCategory } from "@/lib/calculations/dashboard";
import { MOCK_PRODUCTS } from "@/lib/mock-data";

describe("buildDashboardSummary", () => {
  it("devuelve un resumen vacío cuando no hay productos", () => {
    const summary = buildDashboardSummary([]);
    expect(summary.totalProducts).toBe(0);
    expect(summary.totalSavings).toBe(0);
    expect(summary.bestSaving).toBeNull();
  });

  it("excluye los productos con sobreprecio del ahorro total y del ahorro medio", () => {
    const summary = buildDashboardSummary(MOCK_PRODUCTS);
    const overpaidProduct = MOCK_PRODUCTS.find((p) => p.savings_amount < 0)!;
    expect(overpaidProduct).toBeDefined();
    // El total de productos sí cuenta todos, incluido el sobreprecio.
    expect(summary.totalProducts).toBe(MOCK_PRODUCTS.length);
    // Pero el ahorro total nunca debe ser negativo por su culpa.
    expect(summary.totalSavings).toBeGreaterThan(0);
  });

  it("identifica correctamente la mejor compra (mayor ahorro absoluto)", () => {
    const summary = buildDashboardSummary(MOCK_PRODUCTS);
    const expectedBest = MOCK_PRODUCTS.filter((p) => p.savings_amount > 0).reduce((best, p) =>
      p.savings_amount > best.savings_amount ? p : best
    );
    expect(summary.bestSaving?.id).toBe(expectedBest.id);
  });

  it("limita los productos recientes y de mejor descuento a un máximo de 4", () => {
    const summary = buildDashboardSummary(MOCK_PRODUCTS);
    expect(summary.recentProducts.length).toBeLessThanOrEqual(4);
    expect(summary.topDiscountProducts.length).toBeLessThanOrEqual(4);
  });
});

describe("groupSavingsByMonth", () => {
  it("nunca incluye el ahorro negativo de un producto con sobreprecio", () => {
    const groups = groupSavingsByMonth(MOCK_PRODUCTS);
    const totalGrouped = groups.reduce((sum, g) => sum + g.savings, 0);
    expect(totalGrouped).toBeGreaterThan(0);
    groups.forEach((g) => expect(g.savings).toBeGreaterThanOrEqual(0));
  });

  it("ordena los meses cronológicamente", () => {
    const groups = groupSavingsByMonth(MOCK_PRODUCTS);
    const months = groups.map((g) => g.month);
    const sorted = [...months].sort();
    expect(months).toEqual(sorted);
  });
});

describe("groupSavingsByCategory", () => {
  it("agrupa el ahorro por nombre de categoría", () => {
    const groups = groupSavingsByCategory(MOCK_PRODUCTS);
    expect(groups.length).toBeGreaterThan(0);
    groups.forEach((g) => {
      expect(typeof g.category).toBe("string");
      expect(g.savings).toBeGreaterThan(0);
    });
  });

  it("ordena las categorías de mayor a menor ahorro", () => {
    const groups = groupSavingsByCategory(MOCK_PRODUCTS);
    for (let i = 1; i < groups.length; i++) {
      expect(groups[i - 1].savings).toBeGreaterThanOrEqual(groups[i].savings);
    }
  });
});
