"use client";

import * as React from "react";
import { ProductForm } from "@/components/products/product-form";
import type { ProductFormValues } from "@/lib/validations/product-schema";
import { createProductAction, getSuggestedTagsAction } from "@/lib/actions/product-actions";

export default function NewProductPage() {
  const [suggestedTags, setSuggestedTags] = React.useState<string[]>([]);

  React.useEffect(() => {
    let cancelled = false;
    getSuggestedTagsAction()
      .then((tags) => {
        if (!cancelled) setSuggestedTags(tags);
      })
      .catch(() => {
        // El autocompletado de etiquetas es una mejora menor: si falla,
        // el formulario sigue siendo perfectamente usable sin sugerencias.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(values: ProductFormValues) {
    // createProductAction redirige a /productos/[id] al terminar (o lanza si
    // Supabase no está configurado, y el ProductForm mostrará el toast de error).
    await createProductAction(values);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Añadir producto</h1>
        <p className="text-muted-foreground">Registra tu compra y calcula automáticamente cuánto has ahorrado.</p>
      </div>
      <ProductForm onSubmit={handleSubmit} suggestedTags={suggestedTags} />
    </div>
  );
}
