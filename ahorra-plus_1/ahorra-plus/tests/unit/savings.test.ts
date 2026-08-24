// tests/unit/savings.test.ts
// Ejecutar con: npm run test

import { describe, it, expect } from "vitest";
import { calculateSavings, InvalidPriceError, formatCurrency, formatPercentage } from "@/lib/calculations/savings";

describe("calculateSavings", () => {
  it("calcula correctamente el ejemplo del mando DualSense", () => {
    const result = calculateSavings(45, 70);
    expect(result.difference).toBe(25);
    expect(result.percentage).toBeCloseTo(35.71, 2);
    expect(result.isOverpaid).toBe(false);
  });

  it("calcula correctamente unos auriculares con 40% de ahorro", () => {
    const result = calculateSavings(60, 100);
    expect(result.difference).toBe(40);
    expect(result.percentage).toBe(40);
    expect(result.isOverpaid).toBe(false);
  });

  it("marca sobreprecio cuando el precio pagado supera al habitual", () => {
    const result = calculateSavings(90, 70);
    expect(result.isOverpaid).toBe(true);
    expect(result.difference).toBe(20);
    expect(result.percentage).toBeCloseTo(28.57, 2);
  });

  it("devuelve ahorro cero cuando el precio pagado es igual al habitual", () => {
    const result = calculateSavings(50, 50);
    expect(result.difference).toBe(0);
    expect(result.percentage).toBe(0);
    expect(result.isOverpaid).toBe(false);
  });

  it("evita división por cero si el precio habitual es 0", () => {
    const result = calculateSavings(10, 0);
    expect(result.difference).toBe(0);
    expect(result.percentage).toBe(0);
    expect(result.isOverpaid).toBe(false);
  });

  it("rechaza precios negativos", () => {
    expect(() => calculateSavings(-5, 70)).toThrow(InvalidPriceError);
    expect(() => calculateSavings(45, -70)).toThrow(InvalidPriceError);
  });

  it("rechaza valores no numéricos", () => {
    // @ts-expect-error prueba deliberada de entrada inválida
    expect(() => calculateSavings("45", 70)).toThrow(InvalidPriceError);
    expect(() => calculateSavings(NaN, 70)).toThrow(InvalidPriceError);
  });
});

describe("formatCurrency / formatPercentage", () => {
  it("formatea en euros con locale español", () => {
    expect(formatCurrency(25, "EUR")).toMatch(/25,00\s?€/);
  });

  it("formatea un porcentaje con dos decimales", () => {
    expect(formatPercentage(35.71)).toMatch(/35,71\s?%/);
  });
});
