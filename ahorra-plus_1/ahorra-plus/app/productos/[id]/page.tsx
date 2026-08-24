import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Store, CalendarDays, Tag as TagIcon, History } from "lucide-react";
import { getProductById, getProductsForCurrentUser, getPriceHistoryForProduct } from "@/lib/supabase/queries";
import { ProductImage } from "@/components/products/product-image";
import { SavingsBadge } from "@/components/products/savings-badge";
import { ProductDetailActions } from "@/components/products/product-detail-actions";
import { ProductCard } from "@/components/products/product-card";
import { PriceHistoryTimeline } from "@/components/products/price-history-timeline";
import { formatCurrency } from "@/lib/calculations/savings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface PageProps {
  params: { id: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const product = await getProductById(params.id);
  return { title: product ? product.name : "Producto no encontrado" };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const product = await getProductById(params.id);
  if (!product) notFound();

  const isOverpaid = product.savings_amount < 0;
  const savingsAmount = Math.abs(product.savings_amount);

  const [allProducts, priceHistory] = await Promise.all([
    getProductsForCurrentUser(),
    getPriceHistoryForProduct(product.id),
  ]);
  const similar = allProducts
    .filter((p) => p.id !== product.id && p.category_id === product.category_id)
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-5xl space-y-8 p-4 md:p-8">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <ProductImage
          src={product.image_url ?? ""}
          alt={product.name}
          productId={product.id}
          priority
          className="aspect-square md:aspect-[4/3]"
        />

        <div className="space-y-5">
          <div>
            {product.brand && (
              <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
                {product.brand} {product.model ? `· ${product.model}` : ""}
              </p>
            )}
            <h1 className="text-2xl font-bold tracking-tight">{product.name}</h1>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold">{formatCurrency(product.paid_price, product.currency)}</span>
            <span className="text-lg text-muted-foreground line-through">
              {formatCurrency(product.regular_price, product.currency)}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <SavingsBadge percentage={product.savings_percentage} isOverpaid={isOverpaid} />
            <span className="text-sm text-muted-foreground">
              {isOverpaid ? "Sobreprecio de" : "Has ahorrado"} {formatCurrency(savingsAmount, product.currency)}
            </span>
          </div>

          <Card>
            <CardContent className="grid grid-cols-2 gap-4 p-4 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Store className="h-4 w-4" /> {product.store ?? "Sin especificar"}
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <CalendarDays className="h-4 w-4" />
                {new Date(product.purchase_date).toLocaleDateString("es-ES")}
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <TagIcon className="h-4 w-4" /> {product.category?.name ?? "Otros"}
              </div>
              <div className="text-muted-foreground capitalize">{product.condition}</div>
            </CardContent>
          </Card>

          {product.description && <p className="text-sm text-muted-foreground">{product.description}</p>}
          {product.notes && (
            <div className="rounded-xl bg-muted/50 p-3 text-sm">
              <p className="font-medium">Notas personales</p>
              <p className="text-muted-foreground">{product.notes}</p>
            </div>
          )}

          {product.tags && product.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {product.tags.map((tag) => (
                <Badge key={tag.id} variant="outline" className="gap-1">
                  <TagIcon className="h-3 w-3" aria-hidden="true" />
                  {tag.name}
                </Badge>
              ))}
            </div>
          )}

          <ProductDetailActions product={product} />
        </div>
      </div>

      <Card>
        <CardHeader className="flex-row items-center gap-2 space-y-0">
          <History className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <CardTitle className="text-base">Historial de precios</CardTitle>
        </CardHeader>
        <CardContent>
          <PriceHistoryTimeline entries={priceHistory} currency={product.currency} />
        </CardContent>
      </Card>

      {similar.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Productos similares</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {similar.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
