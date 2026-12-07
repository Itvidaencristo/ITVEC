# Guía de Continuidad — Hoja de Ruta v2 (Para Futuros Agentes)

Este documento resume qué queda pendiente para la **segunda iteración (v2)** y dónde debe intervenir cada agente sobre la base ya construida.

## 1. Identidad Visual y Multimedia
- **Dónde trabajar:** `web/assets/`, `web/css/tokens.css`, `web/index.html`, `web/js/pages/landing.js`.
- **Tareas:**
  - Reemplazar el bloque `.brand-mark` ("VEC") por el logotipo oficial en `web/assets/`.
  - Actualizar los colores de `tokens.css` según el manual de marca de la iglesia/instituto.
  - Reemplazar `.avatar-placeholder` en `landing.js` por fotografías reales de los 8 docentes almacenadas en `web/assets/docentes/`.

## 2. Seguridad y Gestión de Llaves en GitHub
- Verificar que `web/js/config.js` contenga **únicamente** `url` y `anonKey` pública (nunca `service_role`).
- Si en v2 se agregan Edge Functions o integraciones con APIs privadas (como WhatsApp Cloud API), guardar los secretos en **Supabase Edge Function Secrets**, nunca en el repositorio.

## 3. Portal Administrativo y de Estudiantes (Opcional v2)
- Activar **Supabase Auth** para secretaría académica/operativa (`itvidaencristo@gmail.com`).
- Añadir políticas RLS de `SELECT` y `UPDATE` únicamente para usuarios autenticados con rol de administrador, y construir una página `web/admin.html` para aprobar pagos y descargar documentos sin entrar al Dashboard de Supabase.

## 4. Automatización de WhatsApp Business API (Opcional v2)
- Si el volumen de inscripciones crece, reemplazar o complementar el flujo manual `wa.me` (`web/js/services/whatsapp.js`) con una **Supabase Edge Function** conectada a la **WhatsApp Cloud API** de Meta para enviar confirmaciones automáticas cuando `estado_pago` cambie a `verificado`.

## 5. Apertura de Nuevos Semestres
- Cuando se abran inscripciones para otros semestres (ej. Primer Semestre):
  - Actualizar `APP_CONFIG.instituto.cohorteActiva` en `web/js/config.js`.
  - Marcar `activo2027: true` (o el año vigente) en el semestre correspondiente dentro de `web/js/data/pensum-data.js`.
