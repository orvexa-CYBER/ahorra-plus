"use client";

import Link from "next/link";
import { useFormState, useFormStatus } from "react-dom";
import { PiggyBank } from "lucide-react";
import { signIn, signInWithGoogle, type AuthActionState } from "@/lib/auth/actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const initialState: AuthActionState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" className="w-full" isLoading={pending}>
      Iniciar sesión
    </Button>
  );
}

export default function LoginPage() {
  const [state, formAction] = useFormState(signIn, initialState);

  return (
    <div className="flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <PiggyBank className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold">Bienvenido de nuevo</h1>
          <p className="text-sm text-muted-foreground">Inicia sesión para ver cuánto has ahorrado</p>
        </div>

        <form action={formAction} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" autoComplete="email" required />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Contraseña</Label>
              <Link href="/login/recuperar" className="text-xs font-medium text-primary hover:underline">
                ¿La olvidaste?
              </Link>
            </div>
            <Input id="password" name="password" type="password" autoComplete="current-password" required />
          </div>

          {state.error && <p className="text-sm text-destructive">{state.error}</p>}

          <SubmitButton />
        </form>

        <div className="relative text-center text-xs text-muted-foreground">
          <span className="relative z-10 bg-background px-2">o continúa con</span>
          <div className="absolute inset-x-0 top-1/2 h-px bg-border" />
        </div>

        <form action={signInWithGoogle}>
          <Button type="submit" variant="outline" size="lg" className="w-full">
            Continuar con Google
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          ¿No tienes cuenta?{" "}
          <Link href="/registro" className="font-medium text-primary hover:underline">
            Regístrate
          </Link>
        </p>
      </div>
    </div>
  );
}
