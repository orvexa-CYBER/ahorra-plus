// lib/adapters/product-image-provider.ts
//
// Arquitectura de adaptadores para buscar imágenes/datos de producto en un
// proveedor externo AUTORIZADO (p. ej. una API de catálogo de productos con
// licencia comercial). Nunca hagas scraping de Google Images ni de sitios sin
// permiso: además de frágil, puede infringir sus términos de servicio.
//
// Este archivo solo define la interfaz y un adaptador "null" que se usa
// mientras no haya credenciales configuradas. Para conectar un proveedor real:
//   1. Crea lib/adapters/providers/tu-proveedor.ts implementando ProductImageProvider.
//   2. Añade su API key a .env.example y .env.local como variable de SOLO SERVIDOR.
//   3. Regístralo en getActiveProvider() más abajo.
//   4. Llama a este adaptador únicamente desde Route Handlers o Server Actions:
//      la clave privada nunca debe llegar al cliente.

export interface ProductImageSearchResult {
  imageUrl: string;
  attribution?: string;
  sourceName: string;
}

export interface ProductImageProvider {
  name: string;
  search(query: string): Promise<ProductImageSearchResult[]>;
}

/**
 * Adaptador nulo: se activa automáticamente si no hay API key configurada.
 * Devuelve un array vacío para que la UI recurra a los productos de demo
 * o pida al usuario que suba su propia imagen.
 */
class NullProductImageProvider implements ProductImageProvider {
  name = "none";
  async search(): Promise<ProductImageSearchResult[]> {
    return [];
  }
}

// Caché en memoria muy simple para no repetir peticiones idénticas en la misma
// instancia del servidor. En producción, sustituir por una caché con TTL
// (p. ej. Redis o el KV de tu plataforma) y por un rate limiter real.
const searchCache = new Map<string, ProductImageSearchResult[]>();
let lastRequestAt = 0;
const MIN_INTERVAL_MS = 250; // límite de peticiones básico

export function getActiveProvider(): ProductImageProvider {
  const apiKey = process.env.PRODUCT_IMAGE_PROVIDER_API_KEY;
  if (!apiKey) return new NullProductImageProvider();

  // Ejemplo de cómo se conectaría un proveedor real (comentado a propósito):
  //
  // const { AcmeCatalogProvider } = require("./providers/acme-catalog");
  // return new AcmeCatalogProvider(apiKey);

  return new NullProductImageProvider();
}

export async function searchProductImages(query: string): Promise<ProductImageSearchResult[]> {
  if (searchCache.has(query)) return searchCache.get(query)!;

  const now = Date.now();
  const waitMs = Math.max(0, MIN_INTERVAL_MS - (now - lastRequestAt));
  if (waitMs > 0) await new Promise((r) => setTimeout(r, waitMs));
  lastRequestAt = Date.now();

  const provider = getActiveProvider();
  const results = await provider.search(query);
  searchCache.set(query, results);
  return results;
}
