"use client";

import { useRouter } from "next/navigation";
import * as React from "react";
import { Edit, Trash2, Share2, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toaster";
import { deleteProductAction, toggleFavoriteAction } from "@/lib/actions/product-actions";
import type { Product } from "@/types";

export function ProductDetailActions({ product }: { product: Product }) {
  const router = useRouter();
  const [isFavorite, setIsFavorite] = React.useState(product.is_favorite);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [confirmingDelete, setConfirmingDelete] = React.useState(false);

  async function handleDelete() {
    setIsDeleting(true);
    try {
      await deleteProductAction(product.id);
    } catch {
      toast.error("No se pudo eliminar el producto.");
      setIsDeleting(false);
    }
  }

  async function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: product.name, url }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(url);
      toast.info("Enlace copiado al portapapeles");
    }
  }

  async function handleToggleFavorite() {
    setIsFavorite((prev) => !prev);
    try {
      await toggleFavoriteAction(product.id, !isFavorite);
    } catch {
      setIsFavorite((prev) => !prev); // revertir en caso de error
      toast.error("No se pudo actualizar el favorito.");
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => router.push(`/productos/${product.id}/editar`)}>
        <Edit className="h-4 w-4" /> Editar
      </Button>
      <Button variant="outline" onClick={handleShare}>
        <Share2 className="h-4 w-4" /> Compartir
      </Button>
      <Button variant="outline" onClick={handleToggleFavorite} aria-pressed={isFavorite}>
        <Heart className={isFavorite ? "h-4 w-4 fill-destructive text-destructive" : "h-4 w-4"} />
        {isFavorite ? "En favoritos" : "Añadir a favoritos"}
      </Button>

      {confirmingDelete ? (
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">¿Seguro?</span>
          <Button variant="destructive" size="sm" isLoading={isDeleting} onClick={handleDelete}>
            Sí, eliminar
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setConfirmingDelete(false)}>
            Cancelar
          </Button>
        </div>
      ) : (
        <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setConfirmingDelete(true)}>
          <Trash2 className="h-4 w-4" /> Eliminar
        </Button>
      )}
    </div>
  );
}
