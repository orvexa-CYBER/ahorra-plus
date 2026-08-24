import { notFound } from "next/navigation";
import { getProductById } from "@/lib/supabase/queries";
import { ProductForm } from "@/components/products/product-form";
import { updateProductAction, getSuggestedTagsAction } from "@/lib/actions/product-actions";
import type { ProductFormValues } from "@/lib/validations/product-schema";

interface PageProps {
  params: { id: string };
}

export default async function EditProductPage({ params }: PageProps) {
  const product = await getProductById(params.id);
  if (!product) notFound();

  // Sugerencias de etiquetas: las del propio producto van primero, aunque el
  // usuario ya las tenga, no molesta que aparezcan también en la lista.
  const suggestedTags = await getSuggestedTagsAction();

  async function handleSubmit(values: ProductFormValues) {
    "use server";
    await updateProductAction(params.id, values);
  }

  const defaultValues: Partial<ProductFormValues> = {
    name: product.name,
    brand: product.brand ?? "",
    model: product.model ?? "",
    category_id: product.category_id,
    description: product.description ?? "",
    paid_price: product.paid_price,
    regular_price: product.regular_price,
    currency: product.currency,
    store: product.store ?? "",
    purchase_date: product.purchase_date,
    condition: product.condition,
    product_url: product.product_url ?? "",
    image_url: product.image_url ?? "",
    notes: product.notes ?? "",
    tags: product.tags?.map((t) => t.name) ?? [],
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Editar producto</h1>
        <p className="text-muted-foreground">Actualiza los datos de tu compra.</p>
      </div>
      <ProductForm
        defaultValues={defaultValues}
        onSubmit={handleSubmit}
        submitLabel="Guardar cambios"
        suggestedTags={suggestedTags}
      />
    </div>
  );
}
