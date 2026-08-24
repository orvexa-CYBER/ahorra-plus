// lib/supabase/server.ts
// Cliente de Supabase para Server Components, Server Actions y Route Handlers.
// Nunca importar este archivo desde un componente "use client".

import { cookies } from "next/headers";
import { createServerClient, type CookieOptions } from "@supabase/ssr";

export function createClient() {
  const cookieStore = cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Faltan las variables de entorno de Supabase. Copia .env.example a .env.local y rellena tus credenciales."
    );
  }

  return createServerClient(url, anonKey, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value;
      },
      set(name: string, value: string, options: CookieOptions) {
        try {
          cookieStore.set({ name, value, ...options });
        } catch {
          // Se puede ignorar si se llama desde un Server Component sin capacidad de escritura;
          // el middleware se encarga de refrescar la sesión en ese caso.
        }
      },
      remove(name: string, options: CookieOptions) {
        try {
          cookieStore.set({ name, value: "", ...options });
        } catch {
          // Ver nota anterior.
        }
      },
    },
  });
}

/**
 * Clave de servicio (service_role): SOLO para uso en el servidor (route handlers,
 * server actions), NUNCA importar desde el cliente. Salta RLS — úsala con cuidado,
 * por ejemplo para tareas administrativas o el adaptador de imágenes externas.
 */
export function createServiceRoleClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en el servidor.");
  }

  const { createClient: createSupabaseClient } = require("@supabase/supabase-js");
  return createSupabaseClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
