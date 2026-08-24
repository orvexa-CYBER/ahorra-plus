"use client";

import * as React from "react";
import { Search as SearchIcon, SlidersHorizontal, PackageSearch } from "lucide-react";
import { MOCK_PRODUCTS, CATEGORIES } from "@/lib/mock-data";
import type { ProductFilters } from "@/types";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/products/product-card";
import { ProductCardSkeleton } from "@/components/products/product-card-skeleton";

function applyFilters(products = MOCK_PRODUCTS, filters: ProductFilters) {
  let result = [...products];

  if (filters.query) {
    const q = filters.query.toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand?.toLowerCase().includes(q) ||
        p.model?.toLowerCase().includes(q) ||
        p.store?.toLowerCase().includes(q)
    );
  }

  if (filters.categoryId) {
    result = result.filter((p) => p.category_id === filters.categoryId);
  }

  if (filters.minSavingsPercentage) {
    result = result.filter((p) => p.savings_percentage >= filters.minSavingsPercentage!);
  }

  switch (filters.sortBy) {
    case "savings_amount_desc":
      result.sort((a, b) => b.savings_amount - a.savings_amount);
      break;
    case "savings_percentage_desc":
      result.sort((a, b) => b.savings_percentage - a.savings_percentage);
      break;
    case "price_asc":
      result.sort((a, b) => a.paid_price - b.paid_price);
      break;
    case "alphabetical":
      result.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "recent":
    default:
      result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  return result;
}

export default function SearchPage() {
  const [filters, setFilters] = React.useState<ProductFilters>({ sortBy: "recent" });
  const [isLoading, setIsLoading] = React.useState(false);
  const [recentSearches, setRecentSearches] = React.useState<string[]>([]);
  const [showFilters, setShowFilters] = React.useState(false);

  // Simula el estado de carga cuando cambian los filtros (en producción sería
  // la latencia real de la consulta a Supabase).
  React.useEffect(() => {
    setIsLoading(true);
    const t = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(t);
  }, [filters]);

  const results = React.useMemo(() => applyFilters(MOCK_PRODUCTS, filters), [filters]);

  function handleSearchCommit(query: string) {
    if (query && !recentSearches.includes(query)) {
      setRecentSearches((prev) => [query, ...prev].slice(0, 5));
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Buscar productos</h1>
        <p className="text-muted-foreground">Encuentra cualquier compra por nombre, marca, modelo o tienda.</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="h-12 pl-10 text-base"
            placeholder="Busca por nombre, marca, modelo o tienda…"
            onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
            onKeyDown={(e) => e.key === "Enter" && handleSearchCommit((e.target as HTMLInputElement).value)}
          />
        </div>
        <Button type="button" variant="outline" size="lg" onClick={() => setShowFilters((s) => !s)}>
          <SlidersHorizontal className="h-4 w-4" /> Filtros
        </Button>
      </div>

      {recentSearches.length > 0 && !filters.query && (
        <div className="flex flex-wrap gap-2">
          {recentSearches.map((s) => (
            <button
              key={s}
              onClick={() => setFilters((f) => ({ ...f, query: s }))}
              className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:bg-accent"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {showFilters && (
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-3">
          <Select
            value={filters.categoryId ?? ""}
            onChange={(e) => setFilters((f) => ({ ...f, categoryId: e.target.value || undefined }))}
          >
            <option value="">Todas las categorías</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>

          <Select
            value={filters.sortBy}
            onChange={(e) => setFilters((f) => ({ ...f, sortBy: e.target.value as ProductFilters["sortBy"] }))}
          >
            <option value="recent">Más reciente</option>
            <option value="savings_amount_desc">Mayor ahorro</option>
            <option value="savings_percentage_desc">Mayor descuento</option>
            <option value="price_asc">Menor precio</option>
            <option value="alphabetical">Orden alfabético</option>
          </Select>

          <Select
            value={filters.minSavingsPercentage ?? ""}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                minSavingsPercentage: e.target.value ? Number(e.target.value) : undefined,
              }))
            }
          >
            <option value="">Cualquier % de ahorro</option>
            <option value="10">10% o más</option>
            <option value="25">25% o más</option>
            <option value="50">50% o más</option>
          </Select>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : results.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {results.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-16 text-center">
          <PackageSearch className="h-10 w-10 text-muted-foreground" aria-hidden="true" />
          <p className="font-medium">No se encontraron productos</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Prueba con otro término de búsqueda o ajusta los filtros. También puedes añadir este producto tú mismo.
          </p>
        </div>
      )}
    </div>
  );
}
