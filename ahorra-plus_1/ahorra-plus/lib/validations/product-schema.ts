import { z } from "zod";

export const productSchema = z.object({
  name: z.string().min(2, "El nombre es obligatorio (mínimo 2 caracteres)").max(120),
  brand: z.string().max(80).optional().or(z.literal("")),
  model: z.string().max(80).optional().or(z.literal("")),
  category_id: z.string().min(1, "Selecciona una categoría"),
  description: z.string().max(1000).optional().or(z.literal("")),
  paid_price: z.coerce
    .number({ invalid_type_error: "Introduce un precio válido" })
    .positive("El precio pagado debe ser mayor que 0"),
  regular_price: z.coerce
    .number({ invalid_type_error: "Introduce un precio válido" })
    .positive("El precio habitual debe ser mayor que 0"),
  currency: z.enum(["EUR", "USD", "GBP"]).default("EUR"),
  store: z.string().max(80).optional().or(z.literal("")),
  purchase_date: z.string().min(1, "Selecciona una fecha de compra"),
  condition: z.enum(["nuevo", "reacondicionado", "usado"]),
  product_url: z
    .string()
    .url("Introduce una URL válida")
    .optional()
    .or(z.literal("")),
  image_url: z.string().optional().or(z.literal("")),
  notes: z.string().max(2000).optional().or(z.literal("")),
  tags: z.array(z.string()).optional().default([]),
});

export type ProductFormValues = z.infer<typeof productSchema>;

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_SIZE_MB = 5;
