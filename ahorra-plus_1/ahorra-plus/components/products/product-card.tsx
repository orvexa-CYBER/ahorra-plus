"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import type { Product } from "@/types";
import { ProductImage } from "@/components/products/product-image";
import { SavingsBadge } from "@/components/products/savings-badge";
import { formatCurrency } from "@/lib/calculations/savings";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  index?: number;
  onToggleFavorite?: (id: string) => void;
}

export function ProductCard({ product, index = 0, onToggleFavorite }: ProductCardProps) {
  const isOverpaid = product.savings_amount < 0;
  const savingsAmount = Math.abs(product.savings_amount);

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index, 8) * 0.04, ease: "easeOut" }}
      className="group relative"
    >
      <Link
        href={`/productos/${product.id}`}
        className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={`Ver detalle de ${product.name}`}
      >
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-shadow hover:shadow-soft-lg">
          <div className="relative p-3 pb-0">
            <ProductImage
              src={product.image_url ?? ""}
              alt={product.name}
              productId={product.id}
            />
            {onToggleFavorite && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  onToggleFavorite(product.id);
                }}
                aria-pressed={product.is_favorite}
                aria-label={product.is_favorite ? "Quitar de favoritos" : "Añadir a favoritos"}
                className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-background/80 backdrop-blur transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Heart
                  className={cn("h-4 w-4", product.is_favorite ? "fill-destructive text-destructive" : "text-muted-foreground")}
                  aria-hidden="true"
                />
              </button>
            )}
          </div>

          <div className="space-y-2 p-4">
            {product.brand && (
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{product.brand}</p>
            )}
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{product.name}</h3>

            <div className="flex items-baseline gap-2">
              <span className="text-base font-bold text-foreground">
                {formatCurrency(product.paid_price, product.currency)}
              </span>
              <span className="text-sm text-muted-foreground line-through">
                {formatCurrency(product.regular_price, product.currency)}
              </span>
            </div>

            <div className="flex items-center justify-between pt-1">
              <SavingsBadge percentage={product.savings_percentage} isOverpaid={isOverpaid} />
              <span className="text-xs text-muted-foreground">
                {isOverpaid ? "+" : "−"}{formatCurrency(savingsAmount, product.currency)}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
