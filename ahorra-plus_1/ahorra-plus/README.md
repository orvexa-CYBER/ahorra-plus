# Ahorra+

Aplicación para registrar productos comprados por debajo de su precio habitual
y ver cuánto dinero has ahorrado en total.

## 1. Arquitectura y estructura de carpetas

```
ahorra-plus/
├── app/                        # Next.js App Router
│   ├── dashboard/              # Página de inicio (resumen de ahorro)
│   ├── buscar/                 # Buscador de productos con filtros
│   ├── productos/
│   │   ├── nuevo/              # Formulario de creación
│   │   ├── [id]/                # Detalle de producto (pendiente: fase 7)
│   │   └── [id]/editar/         # Edición (pendiente: fase 7)
│   ├── estadisticas/           # Estadísticas y gráficos (pendiente: fase 8)
│   ├── login/ registro/        # Autenticación (pendiente: fase 6)
│   ├── perfil/                 # Perfil de usuario (pendiente: fase 6)
│   ├── layout.tsx              # Layout raíz + navegación
│   └── globals.css             # Tokens de color (modo claro/oscuro)
├── components/
│   ├── ui/                     # Primitivas estilo shadcn/ui (button, card…)
│   ├── products/                # ProductCard, ProductImage, ProductForm…
│   ├── layout/                  # Sidebar, BottomNav, ThemeProvider
│   └── charts/                  # Gráficos (recharts)
├── lib/
│   ├── calculations/            # Núcleo de negocio: ahorro y agregados del dashboard
│   ├── validations/              # Esquemas Zod (formularios)
│   ├── adapters/                 # Arquitectura de proveedores externos de imágenes
│   ├── supabase/                 # Clientes de Supabase (browser/server)
│   └── mock-data.ts              # Datos de demostración
├── supabase/migrations/0001_init.sql  # Esquema SQL completo + RLS
├── tests/unit/                   # Pruebas unitarias (Vitest)
├── middleware.ts                 # Protección de rutas + refresco de sesión
└── .env.example
```

**Principio de diseño clave:** toda la lógica de cálculo de ahorro vive en
`lib/calculations/savings.ts`, una función pura sin dependencias. Tanto el
formulario (vista previa en tiempo real) como el backend (columnas generadas
en SQL) usan la misma fórmula, así que nunca hay discrepancias entre lo que
ves en pantalla y lo que se guarda.

## 2–4. Estado actual (implementado en esta entrega)

- ✅ Interfaz principal (dashboard) con datos simulados y gráfico de evolución
- ✅ Buscador con filtros, orden, historial de búsquedas y estados vacío/carga
- ✅ Formulario de "Añadir producto" con validación Zod y vista previa en vivo
- ✅ Componentes reutilizables (Button, Card, Badge, Skeleton, Toaster…)
- ✅ Animación premium de imagen (fade-in, tilt 3D, parallax, zoom, brillo,
  flotación en móvil, `prefers-reduced-motion` respetado)
- ✅ Esquema SQL completo de Supabase con RLS (fase 5)
- ✅ Clientes de Supabase (browser/server) y middleware de sesión
- ✅ Autenticación completa: registro, login, recuperación de contraseña,
  login con Google, cierre de sesión, protección de rutas (fase 6)
- ✅ CRUD real de productos contra Supabase: crear, buscar, editar, eliminar,
  favoritos (fase 7) — con fallback automático a datos de demo si Supabase
  no está configurado
- ✅ Página de detalle de producto con transición fluida desde la tarjeta
  (`layoutId` compartido), productos similares y acciones (editar/eliminar/
  compartir/favorito con confirmación)
- ✅ "Mis productos": vista grid/lista, selección múltiple, exportación CSV,
  filtro de favoritos, carga progresiva
- ✅ Estadísticas con filtros por periodo (semana/mes/año/todo), evolución
  mensual y distribución por categoría
- ✅ Pruebas unitarias: cálculo de ahorro, validación de formulario,
  agregación del dashboard (fase 9)
- ✅ Prueba E2E del flujo completo: login → añadir producto → buscar → editar

- ✅ Gestión de etiquetas (tags) desde la UI: input tipo "chips" con
  autocompletado de etiquetas ya usadas, en el formulario de crear/editar
  producto (`components/products/tag-input.tsx`), y visibles en la página de
  detalle
- ✅ Historial de precios visible en el detalle de producto: línea de tiempo
  con la variación entre cada precio registrado
  (`components/products/price-history-timeline.tsx`), alimentada por el
  trigger `trg_products_price_history` de `0001_init.sql`

## Pendiente / próximos pasos sugeridos

- Conectar `product_url` a un proveedor real en `lib/adapters/product-image-provider.ts`
  cuando tengas credenciales de un catálogo autorizado
- Confirmación de email tras el registro (activarla en Supabase → Authentication)

## 5. Instalación y ejecución

### Requisitos
- Node.js 18.18 o superior
- Una cuenta de Supabase (gratuita) si quieres conectar datos reales;
  sin ella, la app funciona igualmente con los productos de demostración.

### Pasos

```bash
# 1. Instala las dependencias
npm install

# 2. Copia las variables de entorno
cp .env.example .env.local
# Edita .env.local con tus credenciales de Supabase (opcional en esta fase)

# 3. Arranca el servidor de desarrollo
npm run dev
# Abre http://localhost:3000/dashboard
```

### Conectar Supabase (cuando quieras persistencia real)

1. Crea un proyecto en https://supabase.com
2. En el SQL Editor, pega y ejecuta el contenido de
   `supabase/migrations/0001_init.sql`
3. Copia la URL del proyecto y las claves `anon` / `service_role` desde
   *Project Settings → API* a tu `.env.local`
4. Activa "Email" como proveedor en *Authentication → Providers*
   (y Google si quieres login social)

### Pruebas

```bash
npm run test        # pruebas unitarias (cálculos de ahorro, validaciones)
npm run test:e2e     # flujo end-to-end con Playwright (fase 9)
```

### Build de producción

```bash
npm run build
npm run start
```
