// lib/mock-data.ts
//
// Datos de demostración. Se usan como fallback en toda la app cuando no hay
// sesión de Supabase configurada (ver lib/supabase/client.ts), para que la
// interfaz sea completamente navegable desde el primer momento.

import type { Category, Product, PriceHistoryEntry, Tag } from "@/types";
import { calculateSavings } from "@/lib/calculations/savings";

export const CATEGORIES: Category[] = [
  { id: "cat-tecnologia", slug: "tecnologia", name: "Tecnología", icon: "Cpu", color: "blue" },
  { id: "cat-videojuegos", slug: "videojuegos", name: "Videojuegos", icon: "Gamepad2", color: "violet" },
  { id: "cat-hogar", slug: "hogar", name: "Hogar", icon: "Home", color: "amber" },
  { id: "cat-ropa", slug: "ropa", name: "Ropa", icon: "Shirt", color: "pink" },
  { id: "cat-deportes", slug: "deportes", name: "Deportes", icon: "Dumbbell", color: "orange" },
  { id: "cat-belleza", slug: "belleza", name: "Belleza", icon: "Sparkles", color: "rose" },
  { id: "cat-alimentacion", slug: "alimentacion", name: "Alimentación", icon: "Apple", color: "green" },
  { id: "cat-vehiculos", slug: "vehiculos", name: "Vehículos", icon: "Car", color: "slate" },
  { id: "cat-libros", slug: "libros", name: "Libros", icon: "BookOpen", color: "yellow" },
  { id: "cat-juguetes", slug: "juguetes", name: "Juguetes", icon: "Puzzle", color: "cyan" },
  { id: "cat-otros", slug: "otros", name: "Otros", icon: "Package", color: "gray" },
];

function categoryBySlug(slug: Category["slug"]) {
  return CATEGORIES.find((c) => c.slug === slug)!;
}

/**
 * Etiquetas de demostración. En producción viven en la tabla `tags`
 * (una por usuario); aquí simplemente las precreamos para que el selector
 * de etiquetas del formulario tenga sugerencias desde el primer momento.
 */
export const MOCK_TAGS: Tag[] = [
  { id: "tag-oferta-flash", user_id: "demo-user", name: "oferta flash" },
  { id: "tag-black-friday", user_id: "demo-user", name: "black friday" },
  { id: "tag-regalo", user_id: "demo-user", name: "regalo" },
  { id: "tag-imprescindible", user_id: "demo-user", name: "imprescindible" },
  { id: "tag-segunda-mano", user_id: "demo-user", name: "segunda mano" },
];

function mockTag(name: string): Tag {
  return MOCK_TAGS.find((t) => t.name === name) ?? { id: `tag-${name}`, user_id: "demo-user", name };
}

/**
 * Asociación producto → etiquetas de demo, aplicada tras construir
 * MOCK_PRODUCTS (ver más abajo).
 */
const MOCK_PRODUCT_TAGS: Record<string, string[]> = {
  "prod-dualsense": ["oferta flash", "regalo"],
  "prod-auriculares": ["imprescindible"],
  "prod-zapatillas": ["black friday"],
  "prod-cafetera": [],
  "prod-sobreprecio": ["segunda mano"],
};

/**
 * Construye un producto de demo calculando el ahorro real con la misma
 * función que usa el formulario de creación, para que nunca haya
 * inconsistencias entre demo y producción.
 */
function buildProduct(
  partial: Omit<Product, "id" | "user_id" | "savings_amount" | "savings_percentage" | "category" | "created_at" | "updated_at" | "tags"> & {
    id: string;
  }
): Product {
  const { difference, percentage } = calculateSavings(partial.paid_price, partial.regular_price);
  return {
    ...partial,
    user_id: "demo-user",
    savings_amount: partial.paid_price > partial.regular_price ? -difference : difference,
    savings_percentage: percentage,
    category: categoryBySlug(
      CATEGORIES.find((c) => c.id === partial.category_id)?.slug ?? "otros"
    ),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    tags: [],
  };
}

export const MOCK_PRODUCTS: Product[] = [
  buildProduct({
    id: "prod-dualsense",
    name: "Mando inalámbrico DualSense",
    brand: "Sony",
    model: "CFI-ZCT1W",
    category_id: "cat-videojuegos",
    description: "Mando oficial para PS5 con gatillos adaptativos.",
    paid_price: 45,
    regular_price: 70,
    currency: "EUR",
    store: "Amazon",
    purchase_date: "2026-06-12",
    condition: "nuevo",
    product_url: "https://example.com/dualsense",
    image_url: "/images/dualsense.jpg",
    is_favorite: true,
    notes: "Oferta del día, aprovechada justo a tiempo.",
  }),
  buildProduct({
    id: "prod-auriculares",
    name: "Auriculares inalámbricos con cancelación de ruido",
    brand: "Sony",
    model: "WH-1000XM5",
    category_id: "cat-tecnologia",
    description: "Auriculares premium con ANC líder en su categoría.",
    paid_price: 60,
    regular_price: 100,
    currency: "EUR",
    store: "MediaMarkt",
    purchase_date: "2026-05-02",
    condition: "nuevo",
    product_url: "https://example.com/wh1000xm5",
    image_url: "/images/auriculares.jpg",
    is_favorite: false,
    notes: null,
  }),
  buildProduct({
    id: "prod-zapatillas",
    name: "Zapatillas running Pegasus",
    brand: "Nike",
    model: "Pegasus 40",
    category_id: "cat-deportes",
    description: "Zapatillas de entrenamiento diario con amortiguación React.",
    paid_price: 55,
    regular_price: 85,
    currency: "EUR",
    store: "Decathlon",
    purchase_date: "2026-04-18",
    condition: "nuevo",
    product_url: "https://example.com/pegasus40",
    image_url: "/images/zapatillas.jpg",
    is_favorite: true,
    notes: "Talla 42, quedan perfectas.",
  }),
  buildProduct({
    id: "prod-cafetera",
    name: "Cafetera superautomática",
    brand: "De'Longhi",
    model: "Magnifica S",
    category_id: "cat-hogar",
    description: "Cafetera con molinillo integrado y espumador de leche.",
    paid_price: 79,
    regular_price: 129,
    currency: "EUR",
    store: "El Corte Inglés",
    purchase_date: "2026-03-25",
    condition: "nuevo",
    product_url: "https://example.com/magnifica-s",
    image_url: "/images/cafetera.jpg",
    is_favorite: false,
    notes: null,
  }),
  buildProduct({
    id: "prod-sobreprecio",
    name: "Entradas concierto (última hora)",
    brand: null,
    model: null,
    category_id: "cat-otros",
    description: "Compradas de reventa a última hora; ejemplo de sobreprecio.",
    paid_price: 95,
    regular_price: 70,
    currency: "EUR",
    store: "Reventa particular",
    purchase_date: "2026-07-01",
    condition: "nuevo",
    product_url: null,
    image_url: "/images/entradas.jpg",
    is_favorite: false,
    notes: "Pagué de más por la urgencia, sirve como ejemplo de sobreprecio.",
  }),
].map((product) => ({
  ...product,
  tags: (MOCK_PRODUCT_TAGS[product.id] ?? []).map(mockTag),
}));

/**
 * Genera un historial de precios de demostración para un producto: parte del
 * precio habitual y desciende en 2-3 pasos hasta el precio pagado, con fechas
 * anteriores a la fecha de compra. Simula lo que en producción inserta
 * automáticamente el trigger `trg_products_price_history` (ver
 * supabase/migrations/0001_init.sql) cada vez que cambia `paid_price`.
 */
export function getMockPriceHistory(productId: string): PriceHistoryEntry[] {
  const product = MOCK_PRODUCTS.find((p) => p.id === productId);
  if (!product) return [];

  const purchaseDate = new Date(product.purchase_date);
  const steps = [product.regular_price, ...midpoints(product.regular_price, product.paid_price), product.paid_price];

  return steps.map((price, i) => {
    const daysBefore = (steps.length - 1 - i) * 9;
    const recordedAt = new Date(purchaseDate);
    recordedAt.setDate(recordedAt.getDate() - daysBefore);
    return {
      id: `${productId}-price-${i}`,
      product_id: productId,
      price: Math.round(price * 100) / 100,
      recorded_at: recordedAt.toISOString(),
      source: i === steps.length - 1 ? "manual" : "adapter",
    };
  });
}

function midpoints(from: number, to: number): number[] {
  if (Math.abs(from - to) < 1) return [];
  const mid = from + (to - from) * 0.5;
  return [Math.round(mid * 100) / 100];
}
