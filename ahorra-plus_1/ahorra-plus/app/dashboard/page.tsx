import Link from "next/link";
import { PiggyBank, Package, Percent, Trophy, PlusCircle } from "lucide-react";
import { MOCK_PRODUCTS } from "@/lib/mock-data";
import { buildDashboardSummary, groupSavingsByMonth } from "@/lib/calculations/dashboard";
import { formatCurrency, formatPercentage } from "@/lib/calculations/savings";
import { StatCard } from "@/components/products/stat-card";
import { ProductCard } from "@/components/products/product-card";
import { SavingsTrendChart } from "@/components/charts/savings-trend-chart";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// En producción, sustituir por: const products = await getProductsForUser(userId)
// definido en lib/supabase/queries.ts. Mientras no haya sesión de Supabase,
// se usan los datos de demostración para que la interfaz sea navegable.
async function getProducts() {
  return MOCK_PRODUCTS;
}

export default async function DashboardPage() {
  const products = await getProducts();
  const summary = buildDashboardSummary(products);
  const trend = groupSavingsByMonth(products);

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-4 md:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Hola de nuevo 👋</h1>
          <p className="text-muted-foreground">Aquí tienes el resumen de todo lo que has ahorrado.</p>
        </div>
        <Button asChild size="lg">
          <Link href="/productos/nuevo">
            <PlusCircle className="h-5 w-5" />
            Añadir producto
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Ahorro total"
          value={formatCurrency(summary.totalSavings, summary.currency)}
          icon={PiggyBank}
        />
        <StatCard label="Productos registrados" value={String(summary.totalProducts)} icon={Package} accent="secondary" />
        <StatCard
          label="Porcentaje medio ahorrado"
          value={formatPercentage(summary.averageSavingsPercentage)}
          icon={Percent}
        />
        <StatCard
          label="Mayor ahorro conseguido"
          value={summary.bestSaving ? formatCurrency(summary.bestSaving.savings_amount, summary.currency) : "—"}
          hint={summary.bestSaving?.name}
          icon={Trophy}
          accent="secondary"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Evolución del ahorro</CardTitle>
        </CardHeader>
        <CardContent>
          <SavingsTrendChart data={trend} currency={summary.currency} />
        </CardContent>
      </Card>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Añadidos recientemente</h2>
          <Link href="/productos" className="text-sm font-medium text-primary hover:underline">
            Ver todos
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {summary.recentProducts.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Mejores descuentos</h2>
          <Link href="/buscar?sort=savings_percentage_desc" className="text-sm font-medium text-primary hover:underline">
            Ver más
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {summary.topDiscountProducts.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      </section>
    </div>
  );
}
