// lib/supabase/queries.ts
//
// Capa de acceso a datos para productos. Encapsula todas las consultas a
// Supabase para que las páginas/componentes nunca hablen con el cliente
// directamente. Cuando NEXT_PUBLIC_SUPABASE_URL no está configurado, cada
// función cae automáticamente a lib/mock-data.ts para que la app siga siendo
// completamente navegable en modo demo.

import { createClient } from "@/lib/supabase/server";
import { MOCK_PRODUCTS, CATEGORIES, MOCK_TAGS, getMockPriceHistory } from "@/lib/mock-data";
import type { Product, ProductFilters, ProductInput, Tag, PriceHistoryEntry } from "@/types";

function isSupabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

/**
 * Supabase devuelve las etiquetas de la tabla puente con la forma
 * `[{ tag: {...} }]` (ver el select anidado `tags:product_tags(tag:tags(*))`).
 * Esta función la aplana a `Tag[]` para que coincida con el tipo `Product`.
 */
function normalizeProduct(row: any): Product {
  const rawTags = row?.tags;
  const tags: Tag[] = Array.isArray(rawTags) ? rawTags.map((t: any) => t.tag).filter(Boolean) : [];
  return { ...row, tags } as Product;
}

export async function getProductsForCurrentUser(filters: ProductFilters = {}): Promise<Product[]> {
  if (!isSupabaseConfigured()) {
    return applyMockFilters(MOCK_PRODUCTS, filters);
  }

  const supabase = createClient();
  let query = supabase.from("products").select("*, category:categories(*), tags:product_tags(tag:tags(*))");

  if (filters.query) {
    query = query.ilike("name", `%${filters.query}%`);
  }
  if (filters.categoryId) {
    query = query.eq("category_id", filters.categoryId);
  }
  if (filters.minSavingsPercentage) {
    query = query.gte("savings_percentage", filters.minSavingsPercentage);
  }
  if (filters.dateFrom) {
    query = query.gte("purchase_date", filters.dateFrom);
  }
  if (filters.dateTo) {
    query = query.lte("purchase_date", filters.dateTo);
  }

  switch (filters.sortBy) {
    case "savings_amount_desc":
      query = query.order("savings_amount", { ascending: false });
      break;
    case "savings_percentage_desc":
      query = query.order("savings_percentage", { ascending: false });
      break;
    case "price_asc":
      query = query.order("paid_price", { ascending: true });
      break;
    case "alphabetical":
      query = query.order("name", { ascending: true });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }

  const { data, error } = await query;
  if (error) throw new Error(`Error al obtener productos: ${error.message}`);
  return (data ?? []).map(normalizeProduct);
}

export async function getProductById(id: string): Promise<Product | null> {
  if (!isSupabaseConfigured()) {
    return MOCK_PRODUCTS.find((p) => p.id === id) ?? null;
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*, category:categories(*), tags:product_tags(tag:tags(*))")
    .eq("id", id)
    .single();

  if (error) return null;
  return normalizeProduct(data);
}

export async function createProduct(input: ProductInput): Promise<Product> {
  if (!isSupabaseConfigured()) {
    throw new Error(
      "Supabase no está configurado. Añade tus credenciales en .env.local para guardar productos de verdad."
    );
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Debes iniciar sesión para añadir productos.");

  const { data, error } = await supabase
    .from("products")
    .insert({ ...input, user_id: user.id })
    .select()
    .single();

  if (error) throw new Error(`Error al crear el producto: ${error.message}`);
  return data as Product;
}

export async function updateProduct(id: string, input: Partial<ProductInput>): Promise<Product> {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase no está configurado.");
  }

  const supabase = createClient();
  const { data, error } = await supabase.from("products").update(input).eq("id", id).select().single();

  if (error) throw new Error(`Error al actualizar el producto: ${error.message}`);
  return data as Product;
}

export async function deleteProduct(id: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase no está configurado.");
  }

  const supabase = createClient();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw new Error(`Error al eliminar el producto: ${error.message}`);
}

export async function toggleFavorite(id: string, isFavorite: boolean): Promise<void> {
  if (!isSupabaseConfigured()) return; // no-op en modo demo

  const supabase = createClient();
  const { error } = await supabase.from("products").update({ is_favorite: isFavorite }).eq("id", id);
  if (error) throw new Error(`Error al actualizar favorito: ${error.message}`);
}

export async function getCategories() {
  if (!isSupabaseConfigured()) return CATEGORIES;

  const supabase = createClient();
  const { data, error } = await supabase.from("categories").select("*").order("name");
  if (error) throw new Error(`Error al obtener categorías: ${error.message}`);
  return data;
}

/**
 * Etiquetas del usuario actual, usadas como sugerencias de autocompletado
 * en el selector de etiquetas del formulario de productos.
 */
export async function getTagsForCurrentUser(): Promise<Tag[]> {
  if (!isSupabaseConfigured()) {
    return MOCK_TAGS;
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase.from("tags").select("*").eq("user_id", user.id).order("name");
  if (error) throw new Error(`Error al obtener etiquetas: ${error.message}`);
  return (data ?? []) as Tag[];
}

/**
 * Sincroniza el conjunto de etiquetas de un producto a partir de una lista
 * de nombres: crea las etiquetas que el usuario todavía no tenga, y sustituye
 * por completo las asociaciones en `product_tags` (borra y vuelve a insertar,
 * más simple y seguro que calcular un diff con cada guardado del formulario).
 */
export async function syncProductTags(productId: string, tagNames: string[]): Promise<void> {
  if (!isSupabaseConfigured()) return; // no-op en modo demo

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const cleanNames = Array.from(new Set(tagNames.map((n) => n.trim()).filter(Boolean)));

  const { error: clearError } = await supabase.from("product_tags").delete().eq("product_id", productId);
  if (clearError) throw new Error(`Error al limpiar etiquetas: ${clearError.message}`);

  if (cleanNames.length === 0) return;

  const { data: existing, error: existingError } = await supabase
    .from("tags")
    .select("*")
    .eq("user_id", user.id)
    .in("name", cleanNames);
  if (existingError) throw new Error(`Error al leer etiquetas: ${existingError.message}`);

  const existingByName = new Map((existing ?? []).map((t: any) => [t.name as string, t]));
  const missingNames = cleanNames.filter((n) => !existingByName.has(n));

  let createdTags: any[] = [];
  if (missingNames.length > 0) {
    const { data: inserted, error: insertError } = await supabase
      .from("tags")
      .insert(missingNames.map((name) => ({ user_id: user.id, name })))
      .select();
    if (insertError) throw new Error(`Error al crear etiquetas: ${insertError.message}`);
    createdTags = inserted ?? [];
  }

  const allTags = [...(existing ?? []), ...createdTags];
  const links = allTags.map((t: any) => ({ product_id: productId, tag_id: t.id }));

  const { error: linkError } = await supabase.from("product_tags").insert(links);
  if (linkError) throw new Error(`Error al asociar etiquetas: ${linkError.message}`);
}

/**
 * Historial de precios de un producto, ordenado cronológicamente. En
 * producción se alimenta solo (trigger SQL en cada cambio de `paid_price`);
 * aquí solo lo leemos.
 */
export async function getPriceHistoryForProduct(productId: string): Promise<PriceHistoryEntry[]> {
  if (!isSupabaseConfigured()) {
    return getMockPriceHistory(productId);
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from("price_history")
    .select("*")
    .eq("product_id", productId)
    .order("recorded_at", { ascending: true });

  if (error) throw new Error(`Error al obtener el historial de precios: ${error.message}`);
  return (data ?? []) as PriceHistoryEntry[];
}

function applyMockFilters(products: Product[], filters: ProductFilters): Product[] {
  let result = [...products];
  if (filters.query) {
    const q = filters.query.toLowerCase();
    result = result.filter((p) => p.name.toLowerCase().includes(q));
  }
  if (filters.categoryId) {
    result = result.filter((p) => p.category_id === filters.categoryId);
  }
  return result;
}
