"use server";

// lib/actions/product-actions.ts
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { productSchema } from "@/lib/validations/product-schema";
import {
  createProduct,
  updateProduct,
  deleteProduct,
  toggleFavorite,
  syncProductTags,
  getTagsForCurrentUser,
} from "@/lib/supabase/queries";

export async function createProductAction(values: unknown) {
  const parsed = productSchema.parse(values);
  const product = await createProduct({
    name: parsed.name,
    brand: parsed.brand || null,
    model: parsed.model || null,
    category_id: parsed.category_id,
    description: parsed.description || null,
    paid_price: parsed.paid_price,
    regular_price: parsed.regular_price,
    currency: parsed.currency,
    store: parsed.store || null,
    purchase_date: parsed.purchase_date,
    condition: parsed.condition,
    product_url: parsed.product_url || null,
    image_url: parsed.image_url || null,
    is_favorite: false,
    notes: parsed.notes || null,
  });

  await syncProductTags(product.id, parsed.tags ?? []);

  revalidatePath("/dashboard");
  revalidatePath("/productos");
  redirect(`/productos/${product.id}`);
}

export async function updateProductAction(id: string, values: unknown) {
  const parsed = productSchema.partial().parse(values);
  await updateProduct(id, {
    ...parsed,
    brand: parsed.brand || null,
    model: parsed.model || null,
    description: parsed.description || null,
    store: parsed.store || null,
    product_url: parsed.product_url || null,
    image_url: parsed.image_url || null,
    notes: parsed.notes || null,
  });

  if (parsed.tags !== undefined) {
    await syncProductTags(id, parsed.tags);
  }

  revalidatePath("/dashboard");
  revalidatePath("/productos");
  revalidatePath(`/productos/${id}`);
  redirect(`/productos/${id}`);
}

export async function deleteProductAction(id: string) {
  await deleteProduct(id);
  revalidatePath("/dashboard");
  revalidatePath("/productos");
  redirect("/productos");
}

export async function toggleFavoriteAction(id: string, isFavorite: boolean) {
  await toggleFavorite(id, isFavorite);
  revalidatePath("/productos");
  revalidatePath(`/productos/${id}`);
}

/**
 * Nombres de las etiquetas ya creadas por el usuario, para el autocompletado
 * del TagInput en el formulario de productos. Se expone como server action
 * (en vez de llamar a getTagsForCurrentUser directamente) porque el
 * formulario de "nuevo producto" es un componente cliente.
 */
export async function getSuggestedTagsAction(): Promise<string[]> {
  const tags = await getTagsForCurrentUser();
  return tags.map((t) => t.name);
}
