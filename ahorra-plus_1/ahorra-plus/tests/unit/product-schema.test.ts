// tests/unit/product-schema.test.ts
import { describe, it, expect } from "vitest";
import { productSchema } from "@/lib/validations/product-schema";

const validProduct = {
  name: "Mando DualSense",
  brand: "Sony",
  model: "CFI-ZCT1W",
  category_id: "cat-videojuegos",
  description: "",
  paid_price: 45,
  regular_price: 70,
  currency: "EUR" as const,
  store: "Amazon",
  purchase_date: "2026-06-12",
  condition: "nuevo" as const,
  product_url: "",
  image_url: "",
  notes: "",
  tags: [],
};

describe("productSchema", () => {
  it("acepta un producto válido", () => {
    const result = productSchema.safeParse(validProduct);
    expect(result.success).toBe(true);
  });

  it("rechaza un nombre vacío", () => {
    const result = productSchema.safeParse({ ...validProduct, name: "" });
    expect(result.success).toBe(false);
  });

  it("rechaza un precio pagado negativo", () => {
    const result = productSchema.safeParse({ ...validProduct, paid_price: -10 });
    expect(result.success).toBe(false);
  });

  it("rechaza un precio pagado igual a cero", () => {
    const result = productSchema.safeParse({ ...validProduct, paid_price: 0 });
    expect(result.success).toBe(false);
  });

  it("rechaza una categoría vacía", () => {
    const result = productSchema.safeParse({ ...validProduct, category_id: "" });
    expect(result.success).toBe(false);
  });

  it("rechaza una URL de producto con formato inválido", () => {
    const result = productSchema.safeParse({ ...validProduct, product_url: "no-es-una-url" });
    expect(result.success).toBe(false);
  });

  it("acepta un product_url vacío (campo opcional)", () => {
    const result = productSchema.safeParse({ ...validProduct, product_url: "" });
    expect(result.success).toBe(true);
  });

  it("rechaza una fecha de compra vacía", () => {
    const result = productSchema.safeParse({ ...validProduct, purchase_date: "" });
    expect(result.success).toBe(false);
  });

  it("rechaza un estado (condition) fuera del enum permitido", () => {
    const result = productSchema.safeParse({ ...validProduct, condition: "roto" });
    expect(result.success).toBe(false);
  });
});
