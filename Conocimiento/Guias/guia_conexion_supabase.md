# Guía de Conexión a Supabase (Para Agentes o Administradores)

Esta guía explica cómo conectar el proyecto local de `web/` con tu proyecto existente en **Supabase**.

## Paso 1: Crear las tablas y políticas RLS
1. Ingresa al Dashboard de tu proyecto en [supabase.com](https://supabase.com).
2. Ve al menú lateral **SQL Editor** → **New query**.
3. Copia y pega el contenido completo de `supabase/01_schema.sql` y haz clic en **Run**.
4. Verifica en **Table Editor** que se hayan creado las 3 tablas:
   - `inscripciones`
   - `integrantes_grupo`
   - `documentos_inscripcion`

## Paso 2: Configurar Storage para documentos
1. En el mismo **SQL Editor** abre una nueva consulta.
2. Copia y pega el contenido completo de `supabase/02_storage.sql` y haz clic en **Run**.
3. Verifica en el menú **Storage** que exista el bucket privado `documentos-admision`.

## Paso 3: Conectar las llaves en el Frontend
1. En Supabase, ve a **Project Settings** (ícono de engranaje) → **API**.
2. Copia:
   - **Project URL** (ej. `https://abcdefghijkl.supabase.co`)
   - **anon / public key** (la llave pública diseñada para frontend).
3. Abre `web/js/config.js` y pega ambos valores en `APP_CONFIG.supabase`:
   ```js
   supabase: {
     url: 'https://TU-PROYECTO.supabase.co',
     anonKey: 'TU_ANON_KEY_PUBLICA',
     bucketDocumentos: 'documentos-admision',
   },
   ```

> [!CAUTION]
> **Seguridad:** NUNCA pegues la llave `service_role` en `config.js` ni la subas a GitHub. La `anonKey` es segura para frontend público porque `01_schema.sql` y `02_storage.sql` tienen RLS habilitado y bloquean lecturas públicas.

## Paso 4: Cómo revisar inscripciones y documentos (Admin)
1. Para ver los registros: Supabase Dashboard → **Table Editor** → `inscripciones` (cruza el campo `codigo_inscripcion` con el mensaje que llegó a WhatsApp).
2. Para ver documentos adjuntos: Supabase Dashboard → **Storage** → `documentos-admision` → carpeta `{codigo_inscripcion}`.
3. Para aprobar un pago: edita la columna `estado_pago` en `inscripciones` de `pendiente_whatsapp` a `verificado`.
