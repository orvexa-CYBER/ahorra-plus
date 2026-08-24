// lib/export/csv.ts
import type { Product } from "@/types";

const COLUMNS: { key: keyof Product; label: string }[] = [
  { key: "name", label: "Nombre" },
  { key: "brand", label: "Marca" },
  { key: "model", label: "Modelo" },
  { key: "paid_price", label: "Precio pagado" },
  { key: "regular_price", label: "Precio habitual" },
  { key: "savings_amount", label: "Ahorro" },
  { key: "savings_percentage", label: "Porcentaje" },
  { key: "currency", label: "Moneda" },
  { key: "store", label: "Tienda" },
  { key: "purchase_date", label: "Fecha de compra" },
  { key: "condition", label: "Estado" },
];

function escapeCsvValue(value: unknown): string {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function productsToCsv(products: Product[]): string {
  const header = COLUMNS.map((c) => c.label).join(",");
  const rows = products.map((p) => COLUMNS.map((c) => escapeCsvValue(p[c.key])).join(","));
  return [header, ...rows].join("\n");
}

export function downloadCsv(filename: string, csvContent: string) {
  const blob = new Blob([`\uFEFF${csvContent}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
