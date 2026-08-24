"use client";

// Toaster minimalista basado en un store en memoria (Zustand-like sin dependencia extra).
// Uso: import { toast } from "@/components/ui/toaster"; toast.success("Producto guardado");

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, XCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastVariant = "success" | "error" | "info";
interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
}

type Listener = (toasts: ToastItem[]) => void;
let toasts: ToastItem[] = [];
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((l) => l(toasts));
}

function push(message: string, variant: ToastVariant) {
  const id = crypto.randomUUID();
  toasts = [...toasts, { id, message, variant }];
  emit();
  setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id);
    emit();
  }, 3500);
}

export const toast = {
  success: (message: string) => push(message, "success"),
  error: (message: string) => push(message, "error"),
  info: (message: string) => push(message, "info"),
};

const ICONS: Record<ToastVariant, React.ElementType> = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
};

export function Toaster() {
  const [items, setItems] = React.useState<ToastItem[]>([]);

  React.useEffect(() => {
    listeners.add(setItems);
    return () => {
      listeners.delete(setItems);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-4 z-50 flex flex-col items-center gap-2 md:bottom-4 md:top-auto md:right-4 md:items-end"
      aria-live="polite"
    >
      <AnimatePresence>
        {items.map((t) => {
          const Icon = ICONS[t.variant];
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className={cn(
                "pointer-events-auto flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm shadow-soft-lg",
                t.variant === "success" && "text-emerald-600 dark:text-emerald-400",
                t.variant === "error" && "text-destructive"
              )}
              role="status"
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="text-foreground">{t.message}</span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
