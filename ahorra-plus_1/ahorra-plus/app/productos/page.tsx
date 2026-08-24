"use client";

import * as React from "react";
import Link from "next/link";
import { LayoutGrid, List, Download, Trash2, Star, Search as SearchIcon } from "lucide-react";
import { MOCK_PRODUCTS } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/calculations/savings";
import { productsToCsv, downloadCsv } from "@/lib/export/csv";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductCard } from "@/components/products/product-card";
import { SavingsBadge } from "@/components/products/savings-badge";
import { toast } from "@/components/ui/toaster";

type ViewMode = "grid" | "list";

const PAGE_SIZE = 8;

export default function MyProductsPage() {
  const [view, setView] = React.useState<ViewMode>("grid");
  const [query, setQuery] = React.useState("");
  const [onlyFavorites, setOnlyFavorites] = React.useState(false);
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [visibleCount, setVisibleCount] = React.useState(PAGE_SIZE);

  const filtered = React.useMemo(() => {
    return MOCK_PRODUCTS.filter((p) => {
      const matchesQuery = !query || p.name.toLowerCase().includes(query.toLowerCase());
      const matchesFavorite = !onlyFavorites || p.is_favorite;
      return matchesQuery && matchesFavorite;
    });
  }, [query, onlyFavorites]);

  const visible = filtered.slice(0, visibleCount);

  function toggleSelected(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function handleExportSelected() {
    const productsToExport = selected.size
      ? filtered.filter((p) => selected.has(p.id))
      : filtered;
    downloadCsv("ahorra-plus-productos.csv", productsToCsv(productsToExport));
    toast.success(`Exportados ${productsToExport.length} productos`);
  }

  function handleDeleteSelected() {
    toast.info(`${selected.size} producto(s) marcados para eliminar (conecta Supabase para persistirlo)`);
    setSelected(new Set());
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Mis productos</h1>
          <p className="text-muted-foreground">{filtered.length} productos registrados</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" aria-pressed={view === "grid"} onClick={() => setView("grid")}>
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" aria-pressed={view === "list"} onClick={() => setView("list")}>
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-10"
            placeholder="Buscar en mi colección…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Button
          variant={onlyFavorites ? "default" : "outline"}
          onClick={() => setOnlyFavorites((v) => !v)}
        >
          <Star className="h-4 w-4" /> Favoritos
        </Button>
        <Button variant="outline" onClick={handleExportSelected}>
          <Download className="h-4 w-4" /> Exportar CSV
        </Button>
        {selected.size > 0 && (
          <Button variant="destructive" onClick={handleDeleteSelected}>
            <Trash2 className="h-4 w-4" /> Eliminar ({selected.size})
          </Button>
        )}
      </div>

      {view === "grid" ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {visible.map((product, i) => (
            <div key={product.id} className="relative">
              <input
                type="checkbox"
                checked={selected.has(product.id)}
                onChange={() => toggleSelected(product.id)}
                aria-label={`Seleccionar ${product.name}`}
                className="absolute left-5 top-5 z-10 h-4 w-4 rounded border-border"
              />
              <ProductCard product={product} index={i} />
            </div>
          ))}
        </div>
      ) : (
        <div className="divide-y divide-border rounded-2xl border border-border bg-card">
          {visible.map((product) => {
            const isOverpaid = product.savings_amount < 0;
            return (
              <div key={product.id} className="flex items-center gap-4 p-4">
                <input
                  type="checkbox"
                  checked={selected.has(product.id)}
                  onChange={() => toggleSelected(product.id)}
                  aria-label={`Seleccionar ${product.name}`}
                  className="h-4 w-4 rounded border-border"
                />
                <Link href={`/productos/${product.id}`} className="flex flex-1 items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold">{product.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {product.store} · {new Date(product.purchase_date).toLocaleDateString("es-ES")}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium">{formatCurrency(product.paid_price, product.currency)}</span>
                    <SavingsBadge percentage={product.savings_percentage} isOverpaid={isOverpaid} />
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      )}

      {visibleCount < filtered.length && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>
            Cargar más
          </Button>
        </div>
      )}
    </div>
  );
}
