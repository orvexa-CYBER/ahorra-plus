-- ============================================================================
-- Ahorra+ — Esquema inicial de base de datos (Supabase / Postgres)
-- Ejecutar con: supabase db push   (o pegar en el SQL Editor del panel de Supabase)
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- 1. CATEGORÍAS (catálogo global, no depende del usuario)
-- ---------------------------------------------------------------------------
create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  name        text not null,
  icon        text not null default 'Package',
  color       text not null default 'gray',
  created_at  timestamptz not null default now()
);

insert into public.categories (slug, name, icon, color) values
  ('tecnologia',    'Tecnología',     'Cpu',       'blue'),
  ('videojuegos',   'Videojuegos',    'Gamepad2',  'violet'),
  ('hogar',         'Hogar',          'Home',      'amber'),
  ('ropa',          'Ropa',           'Shirt',     'pink'),
  ('deportes',      'Deportes',       'Dumbbell',  'orange'),
  ('belleza',       'Belleza',        'Sparkles',  'rose'),
  ('alimentacion',  'Alimentación',   'Apple',     'green'),
  ('vehiculos',     'Vehículos',      'Car',       'slate'),
  ('libros',        'Libros',         'BookOpen',  'yellow'),
  ('juguetes',      'Juguetes',       'Puzzle',    'cyan'),
  ('otros',         'Otros',          'Package',   'gray')
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- 2. TIENDAS (catálogo compartido, se reutiliza entre usuarios)
-- ---------------------------------------------------------------------------
create table if not exists public.stores (
  id          uuid primary key default gen_random_uuid(),
  name        text unique not null,
  domain      text,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 3. PERFILES DE USUARIO (extiende auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id                  uuid primary key references auth.users (id) on delete cascade,
  full_name           text,
  avatar_url          text,
  preferred_currency  text not null default 'EUR' check (preferred_currency in ('EUR','USD','GBP')),
  theme               text not null default 'system' check (theme in ('light','dark','system')),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 4. PRODUCTOS (tabla principal)
-- ---------------------------------------------------------------------------
create table if not exists public.products (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references auth.users (id) on delete cascade,
  name                text not null check (char_length(trim(name)) > 0),
  brand               text,
  model               text,
  category_id         uuid not null references public.categories (id),
  description         text,
  paid_price          numeric(12,2) not null check (paid_price >= 0),
  regular_price       numeric(12,2) not null check (regular_price >= 0),
  -- Columnas generadas: nunca se desincronizan de los precios almacenados.
  savings_amount      numeric(12,2) generated always as (regular_price - paid_price) stored,
  savings_percentage  numeric(6,2) generated always as (
                        case when regular_price = 0 then 0
                             else round(abs((regular_price - paid_price) / regular_price) * 100, 2)
                        end
                      ) stored,
  currency            text not null default 'EUR' check (currency in ('EUR','USD','GBP')),
  store               text,
  purchase_date       date not null default current_date,
  condition           text not null default 'nuevo' check (condition in ('nuevo','reacondicionado','usado')),
  product_url         text,
  image_url           text,
  image_source        text,
  is_favorite         boolean not null default false,
  notes               text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index if not exists idx_products_user_id on public.products (user_id);
create index if not exists idx_products_category_id on public.products (category_id);
create index if not exists idx_products_purchase_date on public.products (purchase_date desc);
create index if not exists idx_products_savings_amount on public.products (savings_amount desc);
create index if not exists idx_products_name_trgm on public.products using gin (name gin_trgm_ops);
create extension if not exists pg_trgm;

-- ---------------------------------------------------------------------------
-- 5. ETIQUETAS (por usuario) y su tabla puente con productos
-- ---------------------------------------------------------------------------
create table if not exists public.tags (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  name        text not null,
  created_at  timestamptz not null default now(),
  unique (user_id, name)
);

create table if not exists public.product_tags (
  product_id  uuid not null references public.products (id) on delete cascade,
  tag_id      uuid not null references public.tags (id) on delete cascade,
  primary key (product_id, tag_id)
);

-- ---------------------------------------------------------------------------
-- 6. FAVORITOS
-- Nota: is_favorite en products cubre el caso simple; esta tabla permite
-- listar/orderar favoritos con su propia fecha si el producto se vuelve a marcar.
-- ---------------------------------------------------------------------------
create table if not exists public.favorites (
  user_id     uuid not null references auth.users (id) on delete cascade,
  product_id  uuid not null references public.products (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- ---------------------------------------------------------------------------
-- 7. HISTORIAL DE PRECIOS
-- ---------------------------------------------------------------------------
create table if not exists public.price_history (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references public.products (id) on delete cascade,
  price         numeric(12,2) not null check (price >= 0),
  recorded_at   timestamptz not null default now(),
  source        text not null default 'manual' check (source in ('manual','import','adapter'))
);

create index if not exists idx_price_history_product_id on public.price_history (product_id);

-- ---------------------------------------------------------------------------
-- 8. IMÁGENES (galería opcional por producto, más allá de image_url principal)
-- ---------------------------------------------------------------------------
create table if not exists public.product_images (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references public.products (id) on delete cascade,
  url           text not null,
  source        text,           -- proveedor: 'upload' | 'url' | nombre del adaptador externo
  attribution   text,           -- atribución legal, si el proveedor la requiere
  created_at    timestamptz not null default now()
);

create index if not exists idx_product_images_product_id on public.product_images (product_id);

-- ---------------------------------------------------------------------------
-- 9. TRIGGER genérico para mantener updated_at
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Registra automáticamente cada cambio de precio en el historial.
create or replace function public.log_price_change()
returns trigger as $$
begin
  if (tg_op = 'INSERT') or (new.paid_price is distinct from old.paid_price) then
    insert into public.price_history (product_id, price, source)
    values (new.id, new.paid_price, 'manual');
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_products_price_history on public.products;
create trigger trg_products_price_history
  after insert or update of paid_price on public.products
  for each row execute function public.log_price_change();

-- Crea automáticamente el perfil al registrarse un usuario.
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'avatar_url')
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists trg_on_auth_user_created on auth.users;
create trigger trg_on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================

alter table public.profiles       enable row level security;
alter table public.products       enable row level security;
alter table public.tags           enable row level security;
alter table public.product_tags   enable row level security;
alter table public.favorites      enable row level security;
alter table public.price_history  enable row level security;
alter table public.product_images enable row level security;
alter table public.categories     enable row level security;
alter table public.stores         enable row level security;

-- Categorías y tiendas: catálogo de solo lectura para cualquier usuario autenticado.
create policy "categories_select_all" on public.categories
  for select using (auth.role() = 'authenticated');

create policy "stores_select_all" on public.stores
  for select using (auth.role() = 'authenticated');

create policy "stores_insert_authenticated" on public.stores
  for insert with check (auth.role() = 'authenticated');

-- Perfiles: cada usuario solo ve y edita el suyo.
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- Productos: aislamiento total por user_id (CRUD completo solo del propietario).
create policy "products_select_own" on public.products
  for select using (auth.uid() = user_id);

create policy "products_insert_own" on public.products
  for insert with check (auth.uid() = user_id);

create policy "products_update_own" on public.products
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "products_delete_own" on public.products
  for delete using (auth.uid() = user_id);

-- Etiquetas: propias del usuario.
create policy "tags_select_own" on public.tags
  for select using (auth.uid() = user_id);
create policy "tags_insert_own" on public.tags
  for insert with check (auth.uid() = user_id);
create policy "tags_delete_own" on public.tags
  for delete using (auth.uid() = user_id);

-- Tabla puente producto-etiqueta: se valida contra el producto asociado.
create policy "product_tags_select_own" on public.product_tags
  for select using (
    exists (select 1 from public.products p where p.id = product_id and p.user_id = auth.uid())
  );
create policy "product_tags_insert_own" on public.product_tags
  for insert with check (
    exists (select 1 from public.products p where p.id = product_id and p.user_id = auth.uid())
  );
create policy "product_tags_delete_own" on public.product_tags
  for delete using (
    exists (select 1 from public.products p where p.id = product_id and p.user_id = auth.uid())
  );

-- Favoritos: propios del usuario.
create policy "favorites_select_own" on public.favorites
  for select using (auth.uid() = user_id);
create policy "favorites_insert_own" on public.favorites
  for insert with check (auth.uid() = user_id);
create policy "favorites_delete_own" on public.favorites
  for delete using (auth.uid() = user_id);

-- Historial de precios: visible solo si el producto es del usuario.
create policy "price_history_select_own" on public.price_history
  for select using (
    exists (select 1 from public.products p where p.id = product_id and p.user_id = auth.uid())
  );
create policy "price_history_insert_own" on public.price_history
  for insert with check (
    exists (select 1 from public.products p where p.id = product_id and p.user_id = auth.uid())
  );

-- Imágenes de producto: visibles/editables solo si el producto es del usuario.
create policy "product_images_select_own" on public.product_images
  for select using (
    exists (select 1 from public.products p where p.id = product_id and p.user_id = auth.uid())
  );
create policy "product_images_insert_own" on public.product_images
  for insert with check (
    exists (select 1 from public.products p where p.id = product_id and p.user_id = auth.uid())
  );
create policy "product_images_delete_own" on public.product_images
  for delete using (
    exists (select 1 from public.products p where p.id = product_id and p.user_id = auth.uid())
  );

-- ============================================================================
-- STORAGE: bucket para imágenes de producto
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "product_images_public_read"
  on storage.objects for select
  using (bucket_id = 'product-images');

create policy "product_images_owner_write"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and auth.role() = 'authenticated');

create policy "product_images_owner_delete"
  on storage.objects for delete
  using (bucket_id = 'product-images' and owner = auth.uid());
