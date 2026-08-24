"use client";

import * as React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { productSchema, type ProductFormValues } from "@/lib/validations/product-schema";
import { calculateSavings, formatCurrency, formatPercentage } from "@/lib/calculations/savings";
import { CATEGORIES } from "@/lib/mock-data";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ImagePicker } from "@/components/products/image-picker";
import { ProductImage } from "@/components/products/product-image";
import { SavingsBadge } from "@/components/products/savings-badge";
import { TagInput } from "@/components/products/tag-input";
import { toast } from "@/components/ui/toaster";

interface ProductFormProps {
  defaultValues?: Partial<ProductFormValues>;
  onSubmit: (values: ProductFormValues) => Promise<void>;
  submitLabel?: string;
  /** Etiquetas ya usadas por el usuario, para sugerirlas por autocompletado. */
  suggestedTags?: string[];
}

export function ProductForm({
  defaultValues,
  onSubmit,
  submitLabel = "Guardar producto",
  suggestedTags = [],
}: ProductFormProps) {
  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      currency: "EUR",
      condition: "nuevo",
      purchase_date: new Date().toISOString().slice(0, 10),
      tags: [],
      ...defaultValues,
    },
  });

  const paidPrice = Number(watch("paid_price")) || 0;
  const regularPrice = Number(watch("regular_price")) || 0;
  const imageUrl = watch("image_url") || "";
  const name = watch("name") || "Nombre del producto";

  const preview = React.useMemo(() => {
    if (paidPrice <= 0 || regularPrice <= 0) return null;
    try {
      return calculateSavings(paidPrice, regularPrice);
    } catch {
      return null;
    }
  }, [paidPrice, regularPrice]);

  async function handleFormSubmit(values: ProductFormValues) {
    try {
      await onSubmit(values);
      toast.success("Producto guardado correctamente");
    } catch (err) {
      toast.error("No se pudo guardar el producto. Inténtalo de nuevo.");
    }
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="name">Nombre del producto *</Label>
            <Input id="name" invalid={!!errors.name} {...register("name")} placeholder="Ej. Mando inalámbrico DualSense" />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="brand">Marca</Label>
            <Input id="brand" {...register("brand")} placeholder="Ej. Sony" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="model">Modelo</Label>
            <Input id="model" {...register("model")} placeholder="Ej. CFI-ZCT1W" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="category_id">Categoría *</Label>
            <Select id="category_id" invalid={!!errors.category_id} {...register("category_id")}>
              <option value="">Selecciona una categoría</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
            {errors.category_id && <p className="text-sm text-destructive">{errors.category_id.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="condition">Estado *</Label>
            <Select id="condition" {...register("condition")}>
              <option value="nuevo">Nuevo</option>
              <option value="reacondicionado">Reacondicionado</option>
              <option value="usado">Usado</option>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="paid_price">Precio pagado (€) *</Label>
            <Input id="paid_price" type="number" step="0.01" min="0" invalid={!!errors.paid_price} {...register("paid_price")} />
            {errors.paid_price && <p className="text-sm text-destructive">{errors.paid_price.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="regular_price">Precio habitual (€) *</Label>
            <Input id="regular_price" type="number" step="0.01" min="0" invalid={!!errors.regular_price} {...register("regular_price")} />
            {errors.regular_price && <p className="text-sm text-destructive">{errors.regular_price.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="store">Tienda</Label>
            <Input id="store" {...register("store")} placeholder="Ej. Amazon" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="purchase_date">Fecha de compra *</Label>
            <Input id="purchase_date" type="date" invalid={!!errors.purchase_date} {...register("purchase_date")} />
            {errors.purchase_date && <p className="text-sm text-destructive">{errors.purchase_date.message}</p>}
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="product_url">URL del producto</Label>
            <Input id="product_url" type="url" invalid={!!errors.product_url} {...register("product_url")} placeholder="https://..." />
            {errors.product_url && <p className="text-sm text-destructive">{errors.product_url.message}</p>}
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="description">Descripción</Label>
            <textarea
              id="description"
              rows={3}
              className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              {...register("description")}
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="notes">Notas personales</Label>
            <textarea
              id="notes"
              rows={2}
              className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              {...register("notes")}
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label>Imagen del producto</Label>
            <Controller
              control={control}
              name="image_url"
              render={({ field }) => (
                <ImagePicker value={field.value ?? ""} onChange={field.onChange} error={errors.image_url?.message} />
              )}
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="tags">Etiquetas</Label>
            <Controller
              control={control}
              name="tags"
              render={({ field }) => (
                <TagInput
                  id="tags"
                  value={field.value ?? []}
                  onChange={field.onChange}
                  suggestions={suggestedTags}
                />
              )}
            />
          </div>
        </div>

        <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full sm:w-auto">
          {submitLabel}
        </Button>
      </div>

      {/* Vista previa en tiempo real */}
      <div className="lg:sticky lg:top-6 lg:self-start">
        <Card>
          <CardContent className="space-y-4 p-5">
            <p className="text-sm font-medium text-muted-foreground">Vista previa</p>
            <ProductImage src={imageUrl} alt={name} productId="preview" className="aspect-video" />
            <h3 className="font-semibold">{name}</h3>

            {preview ? (
              <div className="space-y-2 rounded-xl bg-muted/50 p-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-muted-foreground">Pagado</span>
                  <span className="font-semibold">{formatCurrency(paidPrice)}</span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-muted-foreground">Habitual</span>
                  <span className="text-muted-foreground line-through">{formatCurrency(regularPrice)}</span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <SavingsBadge percentage={preview.percentage} isOverpaid={preview.isOverpaid} />
                  <span className="text-sm font-semibold">
                    {preview.isOverpaid ? "+" : "−"}{formatCurrency(preview.difference)}
                  </span>
                </div>
                {preview.isOverpaid && (
                  <p className="text-xs text-destructive">
                    Has pagado {formatPercentage(preview.percentage)} más que el precio habitual.
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Introduce el precio pagado y el habitual para ver el cálculo del ahorro.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </form>
  );
}
