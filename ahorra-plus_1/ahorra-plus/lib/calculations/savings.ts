// lib/calculations/savings.ts
//
// Núcleo de cálculo del ahorro. Función pura, sin dependencias de React ni de
// Supabase, para que sea trivial de testear (ver tests/unit/savings.test.ts).

import type { SavingsResult } from "@/types";

export class InvalidPriceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidPriceError";
  }
}

function assertPositiveFinite(value: number, label: string) {
  if (typeof value !== "number" || Number.isNaN(value) || !Number.isFinite(value)) {
    throw new InvalidPriceError(`${label} debe ser un número válido`);
  }
  if (value < 0) {
    throw new InvalidPriceError(`${label} no puede ser negativo`);
  }
}

/**
 * Calcula el ahorro (o sobreprecio) entre el precio habitual y el precio pagado.
 *
 * Fórmulas:
 *  - Ahorro = precioHabitual - precioPagado
 *  - Porcentaje = ((precioHabitual - precioPagado) / precioHabitual) * 100
 *
 * Si precioPagado > precioHabitual, el resultado se marca como `isOverpaid`
 * y `difference`/`percentage` se devuelven en positivo (magnitud del sobreprecio),
 * dejando que la capa de presentación decida cómo etiquetarlo.
 */
export function calculateSavings(paidPrice: number, regularPrice: number): SavingsResult {
  assertPositiveFinite(paidPrice, "El precio pagado");
  assertPositiveFinite(regularPrice, "El precio habitual");

  if (regularPrice === 0) {
    // Evita división por cero; sin precio habitual de referencia no hay % posible.
    return { difference: 0, percentage: 0, isOverpaid: false };
  }

  const rawDifference = regularPrice - paidPrice;
  const isOverpaid = rawDifference < 0;
  const difference = Math.abs(round2(rawDifference));
  const percentage = Math.abs(round2((rawDifference / regularPrice) * 100));

  return { difference, percentage, isOverpaid };
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/** Formatea una cantidad monetaria según la moneda del usuario. */
export function formatCurrency(amount: number, currency: string = "EUR", locale = "es-ES"): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatPercentage(value: number, locale = "es-ES"): string {
  return new Intl.NumberFormat(locale, {
    style: "percent",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value / 100);
}
