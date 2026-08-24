"use client";

import { LogOut } from "lucide-react";
import { signOut } from "@/lib/auth/actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/theme-toggle";

// En producción: cargar/actualizar desde public.profiles vía lib/supabase/queries.ts
export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 p-4 md:p-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Perfil</h1>
        <p className="text-muted-foreground">Gestiona tus preferencias de la cuenta.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Preferencias</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="currency">Moneda</Label>
            <Select id="currency" defaultValue="EUR" className="max-w-xs">
              <option value="EUR">Euro (€)</option>
              <option value="USD">Dólar estadounidense ($)</option>
              <option value="GBP">Libra esterlina (£)</option>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Tema</Label>
            <div className="max-w-xs">
              <ThemeToggle />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sesión</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={signOut}>
            <Button type="submit" variant="outline">
              <LogOut className="h-4 w-4" /> Cerrar sesión
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
