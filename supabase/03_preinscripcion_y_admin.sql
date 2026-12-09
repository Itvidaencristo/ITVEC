-- =============================================================================
-- Instituto Teológico Vida en Cristo (ITVEC) - Preinscripción y Panel Admin (v1.2)
-- Ejecutar en el SQL Editor de Supabase
-- =============================================================================

-- 1. Ampliar estados de pago para soportar 'preinscrito'
alter table public.inscripciones
  drop constraint if exists inscripciones_estado_pago_check;

alter table public.inscripciones
  add constraint inscripciones_estado_pago_check
  check (estado_pago in ('preinscrito', 'pendiente_whatsapp', 'comprobante_enviado', 'verificado', 'rechazado'));

-- 2. Función segura para que un preinscrito complete su matrícula usando su código
-- Sin exponer datos de otros estudiantes al rol público `anon`.
create or replace function public.completar_preinscripcion(
  p_codigo text,
  p_tipo_inscripcion text,
  p_modalidad_pago text,
  p_cantidad_personas integer,
  p_valor_unitario integer,
  p_valor_total integer
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  update public.inscripciones
  set
    tipo_inscripcion = p_tipo_inscripcion,
    modalidad_pago = p_modalidad_pago,
    cantidad_personas = p_cantidad_personas,
    valor_unitario = p_valor_unitario,
    valor_total = p_valor_total,
    estado_pago = 'pendiente_whatsapp'
  where upper(codigo_inscripcion) = upper(trim(p_codigo))
  returning id into v_id;

  if v_id is null then
    raise exception 'No encontramos una preinscripción con el código %', p_codigo;
  end if;

  return v_id;
end;
$$;

grant execute on function public.completar_preinscripcion(text, text, text, integer, integer, integer) to anon, authenticated;

-- 3. Permisos y políticas para el administrador autenticado (web/admin.html)
grant select, update, delete on table public.inscripciones to authenticated;
grant select on table public.integrantes_grupo to authenticated;
grant select on table public.documentos_inscripcion to authenticated;

drop policy if exists "Admin lee inscripciones" on public.inscripciones;
create policy "Admin lee inscripciones"
  on public.inscripciones for select
  to authenticated
  using (true);

drop policy if exists "Admin actualiza inscripciones" on public.inscripciones;
create policy "Admin actualiza inscripciones"
  on public.inscripciones for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Admin elimina inscripciones" on public.inscripciones;
create policy "Admin elimina inscripciones"
  on public.inscripciones for delete
  to authenticated
  using (true);

drop policy if exists "Admin lee integrantes" on public.integrantes_grupo;
create policy "Admin lee integrantes"
  on public.integrantes_grupo for select
  to authenticated
  using (true);

drop policy if exists "Admin lee documentos" on public.documentos_inscripcion;
create policy "Admin lee documentos"
  on public.documentos_inscripcion for select
  to authenticated
  using (true);

drop policy if exists "Admin descarga documentos del bucket" on storage.objects;
create policy "Admin descarga documentos del bucket"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'documentos-admision');
