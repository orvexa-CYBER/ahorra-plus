// components/products/price-history-timeline.tsx
//
// Muestra la evolución del precio de un producto a lo largo del tiempo.
// La tabla `price_history` se alimenta automáticamente vía trigger SQL cada
// vez que cambia `paid_price` (ver supabase/migrations/0001_init.sql), así
// que este componente es puramente de presentación: recibe las entradas ya
// ordenadas cronológicamente y dibuja una línea de tiempo compacta.

import { TrendingDown, TrendingUp, Minus } from "lucide-react";
import type { PriceHistoryEntry } from "@/types";
import { formatCurrency } from "@/lib/calculations/savings";
import { cn } from "@/lib/utils";

interface PriceHistoryTimelineProps {
  entries: PriceHistoryEntry[];
  currency: string;
}

const SOURCE_LABELS: Record<PriceHistoryEntry["source"], string> = {
  manual: "Actualización manual",
  import: "Importado",
  adapter: "Proveedor externo",
};

export function PriceHistoryTimeline({ entries, currency }: PriceHistoryTimelineProps) {
  if (entries.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Todavía no hay historial de precios registrado para este producto.
      </p>
    );
  }

  // Ordenado ascendente por fecha para poder comparar cada punto con el anterior.
  const sorted = [...entries].sort(
    (a, b) => new Date(a.recorded_at).getTime() - new Date(b.recorded_at).getTime()
  );

  return (
    <ol className="space-y-0">
      {sorted.map((entry, i) => {
        const prev = sorted[i - 1];
        const delta = prev ? entry.price - prev.price : 0;
        const isLast = i === sorted.length - 1;

        return (
          <li key={entry.id} className="relative flex gap-3 pb-5 last:pb-0">
            {!isLast && (
              <span className="absolute left-[7px] top-4 h-full w-px bg-border" aria-hidden="true" />
            )}
            <span
              className={cn(
                "relative z-10 mt-1.5 flex h-3.5 w-3.5 flex-none items-center justify-center rounded-full border-2 border-background",
                isLast ? "bg-primary" : "bg-muted-foreground/40"
              )}
              aria-hidden="true"
            />
            <div className="flex flex-1 flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
              <div>
                <span className="text-sm font-semibold">{formatCurrency(entry.price, currency)}</span>
                <span className="ml-2 text-xs text-muted-foreground">{SOURCE_LABELS[entry.source]}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {prev && (
                  <span
                    className={cn(
                      "inline-flex items-center gap-0.5 font-medium",
                      delta < 0 && "text-emerald-600 dark:text-emerald-400",
                      delta > 0 && "text-destructive"
                    )}
                  >
                    {delta < 0 && <TrendingDown className="h-3 w-3" aria-hidden="true" />}
                    {delta > 0 && <TrendingUp className="h-3 w-3" aria-hidden="true" />}
                    {delta === 0 && <Minus className="h-3 w-3" aria-hidden="true" />}
                    {delta !== 0 ? formatCurrency(Math.abs(delta), currency) : "Sin cambio"}
                  </span>
                )}
                <time dateTime={entry.recorded_at}>
                  {new Date(entry.recorded_at).toLocaleDateString("es-ES", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </time>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
