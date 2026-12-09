-- =============================================================================
-- Instituto Teológico Vida en Cristo (ITVEC) - Esquema Inicial (v1)
-- Ejecutar en el SQL Editor de Supabase
-- =============================================================================

-- Extensión para UUIDs (habilitada por defecto en Supabase, pero se asegura)
create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. Tabla principal de inscripciones
-- -----------------------------------------------------------------------------
create table if not exists public.inscripciones (
  id uuid primary key default gen_random_uuid(),
  codigo_inscripcion text not null unique, -- Ej: ITVEC-2027-A1B2
  semestre_objetivo integer not null default 6,
  es_estudiante_antiguo boolean not null default true,
  tipo_inscripcion text not null check (tipo_inscripcion in ('personal', 'grupo_familiar')),
  modalidad_pago text not null check (modalidad_pago in ('pago_unico', 'mensual')),
  cantidad_personas integer not null default 1 check (cantidad_personas >= 1),
  valor_unitario integer not null check (valor_unitario >= 0),
  valor_total integer not null check (valor_total >= 0),

  -- Datos del titular / estudiante principal
  nombre_completo text not null,
  documento_identidad text not null,
  edad integer not null check (edad >= 16),
  correo text not null,
  telefono_whatsapp text not null,
  iglesia_congregacion text not null,
  tiene_acceso_internet boolean not null default true,
  acepta_requisitos boolean not null default true,

  -- Seguimiento administrativo
  estado_pago text not null default 'pendiente_whatsapp'
    check (estado_pago in ('pendiente_whatsapp', 'comprobante_enviado', 'verificado', 'rechazado')),
  notas_admin text,
  created_at timestamptz not null default now()
);

create index if not exists idx_inscripciones_codigo on public.inscripciones (codigo_inscripcion);
create index if not exists idx_inscripciones_estado on public.inscripciones (estado_pago);

-- -----------------------------------------------------------------------------
-- 2. Integrantes adicionales (cuando tipo_inscripcion = 'grupo_familiar')
-- -----------------------------------------------------------------------------
create table if not exists public.integrantes_grupo (
  id uuid primary key default gen_random_uuid(),
  inscripcion_id uuid not null references public.inscripciones(id) on delete cascade,
  nombre_completo text not null,
  documento_identidad text not null,
  correo text not null,
  telefono text,
  created_at timestamptz not null default now()
);

create index if not exists idx_integrantes_inscripcion on public.integrantes_grupo (inscripcion_id);

-- -----------------------------------------------------------------------------
-- 3. Registro de documentos subidos a Supabase Storage
-- -----------------------------------------------------------------------------
create table if not exists public.documentos_inscripcion (
  id uuid primary key default gen_random_uuid(),
  inscripcion_id uuid not null references public.inscripciones(id) on delete cascade,
  tipo_documento text not null, -- ej: documento_identidad, foto_3x4, carta_pastoral, etc.
  storage_path text not null,
  nombre_archivo text not null,
  mime_type text,
  tamano_bytes bigint,
  created_at timestamptz not null default now()
);

create index if not exists idx_documentos_inscripcion on public.documentos_inscripcion (inscripcion_id);

-- -----------------------------------------------------------------------------
-- 4. Seguridad: Row Level Security (RLS)
-- -----------------------------------------------------------------------------
-- La web v1 es pública (rol `anon`). Permitimos INSERT desde el formulario web,
-- pero BLOQUEAMOS SELECT/UPDATE/DELETE para `anon` para proteger la privacidad
-- de los estudiantes. El equipo administrativo revisa los datos desde el
-- Dashboard de Supabase (que usa privilegios de administrador).

alter table public.inscripciones enable row level security;
alter table public.integrantes_grupo enable row level security;
alter table public.documentos_inscripcion enable row level security;

-- Permisos de tabla explícitos para el rol público (solo INSERT; sin SELECT/UPDATE/DELETE)
grant usage on schema public to anon, authenticated;
grant insert on table public.inscripciones to anon, authenticated;
grant insert on table public.integrantes_grupo to anon, authenticated;
grant insert on table public.documentos_inscripcion to anon, authenticated;

-- Políticas de inserción pública controlada
drop policy if exists "Permitir registro publico de inscripciones" on public.inscripciones;
create policy "Permitir registro publico de inscripciones"
  on public.inscripciones
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Permitir registro publico de integrantes" on public.integrantes_grupo;
create policy "Permitir registro publico de integrantes"
  on public.integrantes_grupo
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Permitir registro publico de documentos" on public.documentos_inscripcion;
create policy "Permitir registro publico de documentos"
  on public.documentos_inscripcion
  for insert
  to anon, authenticated
  with check (true);
