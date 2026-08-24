// types/index.ts
// Tipos centrales del dominio. Reflejan 1:1 el esquema SQL de supabase/migrations.

export type ProductCondition = "nuevo" | "reacondicionado" | "usado";

export type Currency = "EUR" | "USD" | "GBP";

export type CategorySlug =
  | "tecnologia"
  | "videojuegos"
  | "hogar"
  | "ropa"
  | "deportes"
  | "belleza"
  | "alimentacion"
  | "vehiculos"
  | "libros"
  | "juguetes"
  | "otros";

export interface Category {
  id: string;
  slug: CategorySlug;
  name: string;
  icon: string; // nombre de icono lucide-react
  color: string; // clase tailwind o token de color
}

export interface Store {
  id: string;
  name: string;
  domain?: string | null;
}

export interface Tag {
  id: string;
  user_id: string;
  name: string;
}

export interface PriceHistoryEntry {
  id: string;
  product_id: string;
  price: number;
  recorded_at: string; // ISO date
  source: "manual" | "import" | "adapter";
}

/**
 * Resultado del cálculo de ahorro/sobreprecio para un producto.
 * `isOverpaid` distingue explícitamente el caso "pagó más de lo habitual".
 */
export interface SavingsResult {
  difference: number; // siempre positivo, en la moneda del producto
  percentage: number; // siempre positivo, 0-100+ (redondeado a 2 decimales)
  isOverpaid: boolean;
}

export interface Product {
  id: string;
  user_id: string;
  name: string;
  brand?: string | null;
  model?: string | null;
  category_id: string;
  category?: Category; // se hidrata en joins
  description?: string | null;
  paid_price: number;
  regular_price: number;
  savings_amount: number; // columna generada/almacenada, ver SQL
  savings_percentage: number; // columna generada/almacenada, ver SQL
  currency: Currency;
  store?: string | null;
  purchase_date: string; // ISO date
  condition: ProductCondition;
  product_url?: string | null;
  image_url?: string | null;
  image_source?: string | null; // proveedor/atribución de la imagen
  is_favorite: boolean;
  notes?: string | null;
  tags?: Tag[];
  created_at: string;
  updated_at: string;
}

export type ProductInput = Omit<
  Product,
  | "id"
  | "user_id"
  | "savings_amount"
  | "savings_percentage"
  | "created_at"
  | "updated_at"
  | "category"
  | "tags"
>;

export interface ProductFilters {
  query?: string;
  categoryId?: string;
  store?: string;
  minSavingsPercentage?: number;
  maxPrice?: number;
  dateFrom?: string;
  dateTo?: string;
  sortBy?:
    | "savings_amount_desc"
    | "savings_percentage_desc"
    | "recent"
    | "price_asc"
    | "alphabetical";
}

export interface DashboardSummary {
  totalSavings: number;
  totalProducts: number;
  averageSavingsPercentage: number;
  bestSaving: Product | null;
  recentProducts: Product[];
  topDiscountProducts: Product[];
  currency: Currency;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name?: string | null;
  avatar_url?: string | null;
  preferred_currency: Currency;
  theme: "light" | "dark" | "system";
}
