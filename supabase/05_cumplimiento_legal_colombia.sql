-- =============================================================================
-- Instituto Teológico Vida en Cristo (ITVEC) - Cumplimiento Legal Colombia
-- Constancia auditable de autorización de datos (Art. 8 Decreto 1377 de 2013)
-- =============================================================================

alter table public.inscripciones
  add column if not exists acepta_datos boolean not null default true,
  add column if not exists acepta_datos_at timestamptz not null default now(),
  add column if not exists version_politica text not null default 'v1.0-2026-12-17';
