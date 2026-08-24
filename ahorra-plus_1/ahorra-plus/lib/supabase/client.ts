// lib/supabase/client.ts
// Cliente de Supabase para uso en Client Components ("use client").
// Requiere NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY (ver .env.example).
// La clave anon es segura de exponer en el cliente: el acceso real lo controla RLS.

import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Faltan las variables de entorno de Supabase. Copia .env.example a .env.local y rellena tus credenciales."
    );
  }

  return createBrowserClient(url, anonKey);
}
