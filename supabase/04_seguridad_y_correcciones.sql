-- =============================================================================
-- Instituto Teológico Vida en Cristo (ITVEC) - Seguridad y Correcciones (Bloque 1)
-- Ejecutar completo en el SQL Editor de Supabase (idempotente).
-- =============================================================================

-- 1. Lista blanca de correos administradores autorizados para panel admin.html
create or replace function public.es_admin()
returns boolean
language sql
stable
as $$
  select
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) in (
      'itvidaencristo@gmail.com',
      'camiloska1@gmail.com'
    );
$$;

-- 2. Función auxiliar para validar existencia de código sin exponer SELECT público
create or replace function public.existe_codigo_inscripcion(p_codigo text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.inscripciones
    where upper(codigo_inscripcion) = upper(trim(coalesce(p_codigo, '')))
  );
$$;

grant execute on function public.existe_codigo_inscripcion(text) to anon, authenticated;

-- 3. Restricciones de integridad en tabla inscripciones
alter table public.inscripciones
  drop constraint if exists inscripciones_edad_check,
  add constraint inscripciones_edad_check check (edad between 16 and 110);

alter table public.inscripciones
  drop constraint if exists inscripciones_personas_tipo_check,
  add constraint inscripciones_personas_tipo_check check (
    (tipo_inscripcion = 'personal' and cantidad_personas = 1)
    or (tipo_inscripcion = 'grupo_familiar' and cantidad_personas between 2 and 15)
  );

alter table public.inscripciones
  drop constraint if exists inscripciones_campos_no_vacios_check,
  add constraint inscripciones_campos_no_vacios_check check (
    length(trim(nombre_completo)) > 0
    and length(trim(documento_identidad)) > 0
    and length(trim(correo)) > 0
    and length(trim(telefono_whatsapp)) > 0
    and length(trim(iglesia_congregacion)) > 0
  );

-- 4. Endurecer política de INSERT público en inscripciones (bloquea precios falsos o estado 'verificado')
drop policy if exists "Permitir registro publico de inscripciones" on public.inscripciones;
create policy "Permitir registro publico de inscripciones"
  on public.inscripciones
  for insert
  to anon, authenticated
  with check (
    estado_pago in ('preinscrito', 'pendiente_whatsapp')
    and acepta_requisitos = true
    and (
      (tipo_inscripcion = 'personal' and modalidad_pago = 'pago_unico' and cantidad_personas = 1 and valor_unitario = 192000 and valor_total = 192000)
      or (tipo_inscripcion = 'personal' and modalidad_pago = 'mensual' and cantidad_personas = 1 and valor_unitario = 240000 and valor_total = 240000)
      or (tipo_inscripcion = 'grupo_familiar' and modalidad_pago = 'pago_unico' and cantidad_personas between 2 and 15 and valor_unitario = 168000 and valor_total = 168000 * cantidad_personas)
      or (tipo_inscripcion = 'grupo_familiar' and modalidad_pago = 'mensual' and cantidad_personas between 2 and 15 and valor_unitario = 192000 and valor_total = 192000 * cantidad_personas)
    )
  );

-- 5. Endurecer función completar_preinscripcion:
--    - Solo actualiza registros en estado 'preinscrito'
--    - Recalcula tarifas oficiales en el servidor (ignora precios manipulados)
--    - Limpia integrantes previos para evitar duplicados
create or replace function public.completar_preinscripcion(
  p_codigo text,
  p_tipo_inscripcion text,
  p_modalidad_pago text,
  p_cantidad_personas integer,
  p_valor_unitario integer default null,
  p_valor_total integer default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_personas integer;
  v_unitario integer;
  v_total integer;
begin
  if p_tipo_inscripcion not in ('personal', 'grupo_familiar') then
    raise exception 'Tipo de inscripción inválido';
  end if;
  if p_modalidad_pago not in ('pago_unico', 'mensual') then
    raise exception 'Modalidad de pago inválida';
  end if;

  if p_tipo_inscripcion = 'personal' then
    v_personas := 1;
    v_unitario := case when p_modalidad_pago = 'pago_unico' then 192000 else 240000 end;
  else
    v_personas := least(15, greatest(2, coalesce(p_cantidad_personas, 2)));
    v_unitario := case when p_modalidad_pago = 'pago_unico' then 168000 else 192000 end;
  end if;
  v_total := v_unitario * v_personas;

  update public.inscripciones
  set
    tipo_inscripcion = p_tipo_inscripcion,
    modalidad_pago = p_modalidad_pago,
    cantidad_personas = v_personas,
    valor_unitario = v_unitario,
    valor_total = v_total,
    estado_pago = 'pendiente_whatsapp'
  where upper(codigo_inscripcion) = upper(trim(p_codigo))
    and estado_pago = 'preinscrito'
  returning id into v_id;

  if v_id is null then
    raise exception 'No encontramos una preinscripción pendiente con el código %', p_codigo;
  end if;

  -- Evitar integrantes duplicados al completar
  delete from public.integrantes_grupo where inscripcion_id = v_id;

  return v_id;
end;
$$;

grant execute on function public.completar_preinscripcion(text, text, text, integer, integer, integer) to anon, authenticated;

-- 6. Políticas de administrador estrictas (solo correos en es_admin())
grant select, update, delete on table public.inscripciones to authenticated;
grant select, delete on table public.integrantes_grupo to authenticated;
grant select, delete on table public.documentos_inscripcion to authenticated;

drop policy if exists "Admin lee inscripciones" on public.inscripciones;
create policy "Admin lee inscripciones"
  on public.inscripciones for select
  to authenticated
  using (public.es_admin());

drop policy if exists "Admin actualiza inscripciones" on public.inscripciones;
create policy "Admin actualiza inscripciones"
  on public.inscripciones for update
  to authenticated
  using (public.es_admin())
  with check (public.es_admin());

drop policy if exists "Admin elimina inscripciones" on public.inscripciones;
create policy "Admin elimina inscripciones"
  on public.inscripciones for delete
  to authenticated
  using (public.es_admin());

drop policy if exists "Admin lee integrantes" on public.integrantes_grupo;
create policy "Admin lee integrantes"
  on public.integrantes_grupo for select
  to authenticated
  using (public.es_admin());

drop policy if exists "Admin lee documentos" on public.documentos_inscripcion;
create policy "Admin lee documentos"
  on public.documentos_inscripcion for select
  to authenticated
  using (public.es_admin());

-- 7. Storage seguro:
--    - Subida pública solo a carpetas cuyo código exista en inscripciones
--    - Descarga y borrado de archivos únicamente para administradores (evita archivos huérfanos)
drop policy if exists "Permitir subida publica de documentos de admision" on storage.objects;
create policy "Permitir subida publica de documentos de admision"
  on storage.objects
  for insert
  to anon, authenticated
  with check (
    bucket_id = 'documentos-admision'
    and (storage.foldername(name))[1] like 'ITVEC-%'
    and public.existe_codigo_inscripcion((storage.foldername(name))[1])
  );

drop policy if exists "Admin descarga documentos del bucket" on storage.objects;
create policy "Admin descarga documentos del bucket"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'documentos-admision' and public.es_admin());

drop policy if exists "Admin elimina documentos del bucket" on storage.objects;
create policy "Admin elimina documentos del bucket"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'documentos-admision' and public.es_admin());
