# Registro de Mejoras Profesionales (v1.1)

**Fecha:** 7 de diciembre de 2026  
**Objetivo:** Elevar la calidad visual, funcional, de accesibilidad y experiencia de usuario de la página web del Instituto Teológico Vida en Cristo (ITVEC), manteniendo el principio de costo **$0/mes** (HTML + CSS + JS Vanilla).

## 1. Mejoras de Identidad Visual y Diseño
- **Favicon institucional:** Se creó `web/assets/favicon.svg` con el emblema "VEC" en azul marino (`#1b365d`) y dorado (`#c59b27`).
- **Tipografía web oficial:** Se cargaron las fuentes **Inter** (lectura y formularios) y **Playfair Display** (títulos institucionales) en `web/index.html`, `web/inscripcion.html` y `web/css/tokens.css`.
- **Metadatos sociales (Open Graph):** Se añadieron etiquetas `og:title`, `og:description`, `og:type`, `og:locale` y `theme-color` en `web/index.html` para que al compartir el enlace por WhatsApp se muestre una vista previa profesional.
- **Jerarquía de precios:** Se diferenció visualmente la tarjeta de **Grupo Familiar** con la etiqueta `"Mayor ahorro · Hasta 30% dto."` frente a la tarjeta de **Matrícula Personal**.
- **Accesibilidad y navegación móvil:** Se añadió foco visible (`:focus-visible`), atributos ARIA (`aria-expanded`, `aria-controls`, `role="tab"`, `aria-selected`, `aria-live="polite"`) y una clase dedicada `.nav-back` en `web/inscripcion.html` para evitar conflictos en pantallas pequeñas.

## 2. Mejoras Funcionales y de Experiencia de Usuario
- **Preselección desde precios:** Los botones de costos en `web/index.html` ahora enlazan a `inscripcion.html?tipo=personal` y `inscripcion.html?tipo=grupo_familiar`, y `web/js/pages/enrollment.js` preselecciona automáticamente el tipo elegido.
- **Conservación de datos en Grupo Familiar:** Al cambiar la cantidad de integrantes en `inscripcion.html`, `enrollment.js` conserva los datos ya escritos en los integrantes anteriores.
- **Validación inmediata de archivos:** Al seleccionar cada documento adjunto, se muestra en tiempo real su nombre y tamaño, o un aviso inmediato si supera los 5 MB o tiene un formato no permitido.
- **Botones de copiado rápido:** Se añadieron botones de un clic para copiar el número de cuenta de recaudo y el código de inscripción generado.
- **Autorización de datos personales:** Se agregó la casilla obligatoria de autorización de tratamiento de datos (Ley 1581 de 2012) en `web/inscripcion.html`.
- **Modo local discreto:** El aviso técnico de almacenamiento en `inscripcion.html` se oculta automáticamente cuando Supabase está configurado.
- **Preguntas Frecuentes y contacto rápido:** Se incorporó la sección `#faq` y un botón flotante discreto de WhatsApp (`+57 322 230 22 36`) en `web/index.html`.

## 3. Canales de Pago y Contacto Registrados
- **WhatsApp Business oficial:** `+57 322 230 22 36` (`573222302236`) — canal confirmado para envío de comprobantes de pago y atención de dudas.
- **Cuenta Nequi / Daviplata oficial:** `3222302236` a nombre de **Camilo Chinchilla** *(confirmado el 7 de diciembre de 2026; reemplaza la referencia anterior del manual base)*.

## 4. Conexión y Próximos Pasos
1. **Supabase conectado (7 de diciembre de 2026):** Se configuraron `url` (`https://yymbnwaphjbzalodkwku.supabase.co`) y la llave pública `publishable` (`anonKey`) en `web/js/config.js`. Se verificó que la tabla `public.inscripciones` existe y que RLS bloquea correctamente `SELECT` para el rol público `anon`.
2. **Publicación en GitHub Pages (`camiloska1@gmail.com`):** Subir el repositorio con `.github/workflows/deploy-pages.yml` y activar **Settings → Pages → Source: GitHub Actions**.
