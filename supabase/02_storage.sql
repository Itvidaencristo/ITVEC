-- =============================================================================
-- Instituto Teológico Vida en Cristo (ITVEC) - Storage de Documentos (v1)
-- Ejecutar en el SQL Editor de Supabase después de 01_schema.sql
-- =============================================================================

-- 1. Crear bucket privado 'documentos-admision'
-- Límite: 5 MB por archivo, solo PDF, JPG, PNG, WEBP
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'documentos-admision',
  'documentos-admision',
  false,
  5242880,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- 2. Política de subida pública (INSERT) al bucket privado
-- Los aspirantes anónimos pueden subir archivos a la carpeta de su código,
-- pero NO pueden listar ni descargar archivos de otros estudiantes.
drop policy if exists "Permitir subida publica de documentos de admision" on storage.objects;
create policy "Permitir subida publica de documentos de admision"
  on storage.objects
  for insert
  to anon, authenticated
  with check (
    bucket_id = 'documentos-admision'
    and (storage.foldername(name))[1] like 'ITVEC-%'
  );
