# Registro de Mejoras Profesionales (v1.1)

**Fecha:** 7 de diciembre de 2026  
**Objetivo:** Elevar la calidad visual, funcional, de accesibilidad y experiencia de usuario de la página web del Instituto Teológico Vida en Cristo (ITVEC), manteniendo el principio de costo **$0/mes** (HTML + CSS + JS Vanilla).

## 1. Mejoras de Identidad Visual y Diseño
- **Logo oficial ITVEC:** Se integró `Logo IBLVEC OK.jpg` como `web/assets/logo-itvec.jpg` en la barra de navegación de `web/index.html` y `web/inscripcion.html`, y como `og:image` para vistas previas en redes/WhatsApp.
- **Favicon institucional:** Se creó `web/assets/favicon.svg` con el emblema "VEC" en azul marino (`#1b365d`) y dorado (`#c59b27`).
- **Corrección de contraste en botón de inscripción:** Se ajustó la regla CSS `.nav-links a:not(.btn)` en `web/css/styles.css` para que el botón `"Inscribirme"` mantenga texto blanco (`#ffffff`) sobre fondo azul institucional.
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

## 4. Conexión y Publicación Realizadas
1. **Supabase conectado (7 de diciembre de 2026):** Se configuraron `url` (`https://yymbnwaphjbzalodkwku.supabase.co`) y la llave pública `publishable` (`anonKey`) en `web/js/config.js`. Se verificó que la tabla `public.inscripciones` existe y que RLS bloquea correctamente `SELECT` para el rol público `anon`.
2. **Publicación en GitHub Pages completada (7 de diciembre de 2026):** Repositorio oficial `Itvidaencristo/ITVEC` con despliegue automático activo (`.github/workflows/deploy-pages.yml`).
   - **Página principal en vivo:** `https://itvidaencristo.github.io/ITVEC/`
   - **Formulario de inscripción en vivo:** `https://itvidaencristo.github.io/ITVEC/inscripcion.html`
3. **Actualización académica y redes sociales (9 de diciembre de 2026):**
   - Se actualizó `Conocimiento/Archivos_base/instituto_teol_gico_vida_en_cristo_2027.md`, `web/index.html`, `web/inscripcion.html` y `web/js/pages/enrollment.js`:
     - Los estudiantes antiguos no requieren documentación (el formulario oculta y omite la carga de documentos cuando está marcada la opción de estudiante antiguo).
     - Se ajustó el requisito a **1 foto 3x4**.
     - Se aclaró que los costos aumentan año a año según el **IPC y otros indicadores**.
     - Se actualizó el incentivo académico a **media beca** (sin beca completa).
     - Se añadieron íconos con enlace en el pie de página hacia **YouTube** (`@ITVIDAENCRISTO`), **Facebook** (`1559137247273678`) e **Instagram** (`itvidaencristo`).
4. **Flujo de Preinscripción, Completar Matrícula y Panel Excel (9 de diciembre de 2026):**
   - Se añadió la pestaña **"Preinscripción rápida"** en `web/inscripcion.html` para registrar datos básicos (`estado_pago = 'preinscrito'`) sin documentos ni pago inmediato, y la opción de **"Inscripción completa / Subir documentos y pagar"** ingresando el código de preinscripción.
   - Se creó `supabase/03_preinscripcion_y_admin.sql` con el estado `'preinscrito'`, la función segura `completar_preinscripcion(...)` y permisos RLS para el administrador autenticado.
   - Se creó `web/admin.html` y `web/js/pages/admin.js` (protegidos con Supabase Auth) para consultar registros, abrir WhatsApp directo con cada preinscrito, descargar la base de datos en **Excel (`.csv` UTF-8 BOM)** y vaciar la base de datos (todos los registros) con confirmación doble.
   - Se eliminó el requisito de "al 150%" en el documento de identidad tanto en el archivo base como en la página web y el formulario.
5. **Bloque 1 — Endurecimiento de Seguridad y Correcciones Funcionales (11 de diciembre de 2026):**
   - **Seguridad SQL (`supabase/04_seguridad_y_correcciones.sql`):** Se creó la función `es_admin()` restringida a correos autorizados (`itvidaencristo@gmail.com`, `camiloska1@gmail.com`), se endureció el `INSERT` público validando tarifas y estados permitidos, se protegió `completar_preinscripcion` (solo actualiza `'preinscrito'`, recalcula tarifas en servidor y evita duplicar integrantes), y se restringió la subida/borrado en Storage.
   - **Frontend y Panel Admin:** Se protegió `web/js/pages/admin.js` contra XSS (`escapeHtml`) e inyección de fórmulas en Excel (`escaparCsv`), se añadió limpieza de archivos en Storage al vaciar la base de datos, filtros `comprobante_enviado` y `rechazado`, códigos criptográficos de 8 caracteres (`crypto.getRandomValues`), inferencia correcta de MIME al subir archivos, mensaje de WhatsApp adaptado para preinscripción, aviso de vencimiento de plazo (`cierreMatriculas`) y validación contra campos con solo espacios.
6. **Bloque 2 — Diseño, Accesibilidad, Cumplimiento Legal (Ley 1581) y SEO Técnico (11 de diciembre de 2026):**
   - **Diseño y accesibilidad:** Se corrigió el botón "Ver Pensum (3 años)" en hover (`.btn-outline-light`), contraste WCAG AA en `.section-eyebrow` (`#8a6808`), ajuste de botones y texto en móviles (`<= 720px`), etiqueta `<main>`, enlace `.skip-link`, cierre del menú móvil con `Escape`/clic fuera y regiones `aria-live`.
   - **Cumplimiento legal (Ley 1581 de 2012):** Se creó `web/privacidad.html` enlazada desde el pie de página y el formulario, se añadió autorización condicional de acudiente para menores de 16 y 17 años (con columna `acudiente_info` en Supabase y en el Excel `.csv`) y casilla de aceptación de condiciones económicas.
   - **SEO e infraestructura:** Se crearon `web/robots.txt`, `web/sitemap.xml` y `web/404.html`, y se añadieron etiquetas `canonical`, `og:url`, `twitter:*` y JSON-LD (`EducationalOrganization`).
7. **Bloque 3 — Panel Admin v2 y Comprobante Imprimible (11 de diciembre de 2026):**
   - **Panel Admin (`web/admin.html`, `web/js/pages/admin.js`):** Se añadieron tarjetas de resumen (KPIs de total, preinscritos, pendientes, verificados y recaudo), buscador instantáneo, modal de detalle con integrantes del grupo familiar, descarga segura de documentos adjuntos mediante enlaces firmados temporales (5 min), edición de `notas_admin` (también exportadas en el Excel `.csv`) y borrado individual con limpieza de Storage.
   - **Comprobante para el estudiante (`web/inscripcion.html`, `web/js/pages/enrollment.js`, `web/css/styles.css`):** Se añadió resumen imprimible y botón **"Imprimir o guardar comprobante en PDF"** con hoja de estilos `@media print`.
8. **Mejoras Visuales de Portada y Experiencia (11 de diciembre de 2026):**
   - Se añadió la **franja de cifras clave** (6 semestres, 24 materias, 8 docentes, 100% virtual), el **contador automático** hacia el cierre de matrículas (`10 feb 2027`), la **guía visual "Cómo inscribirte en 3 pasos"**, **íconos SVG editoriales** en tarjetas, **indicador de sección activa** en el menú, animaciones suaves al bajar (`IntersectionObserver`) y botón discreto **Volver arriba**.
   - Se integraron las **8 fotografías reales del cuerpo docente** en `web/assets/docentes/` (`claudio-espinosa.jpg`, `maria-cristina-fernandez.jpg`, `nicolas-espinosa.jpg`, `catalina-diaz.jpg`, `camilo-chinchilla.jpg`, `camila-yepes.jpg`, `juan-carlos-melo.jpg`, `paola-espinosa.jpg`) con encuadre circular y borde dorado institucional.
9. **Unificación de Proyectos ITVEC en GitHub, Supabase y Antigravity IDE (12 de diciembre de 2026):**
   - Se transfirió el repositorio del Portal Académico a la organización oficial `Itvidaencristo/portal-academico` (`https://itvidaencristo.github.io/portal-academico/`) y se actualizó el enlace del botón **Portal Académico** en `web/index.html`.
   - Se clonó localmente en `F:\ITVEC\Portal_Academico` y se creó el espacio de trabajo unificado `F:\ITVEC\ITVEC.code-workspace` para abrir ambos proyectos juntos en Antigravity IDE.
10. **Cumplimiento Normativo Colombia (17 de diciembre de 2026):**
    - Se identificó formalmente al responsable en todo el sitio: **Iglesia Vida en Cristo · NIT 90031098-9 · Carrera 2b # 11a-05, Cota, Cundinamarca**.
    - Se completó `web/privacidad.html` conforme a Ley 1581 de 2012 y Decreto 1377 de 2013 (fecha de vigencia, datos sensibles facultativos Arts. 5 y 6, plazos de 10 y 15 días hábiles Arts. 14 y 15, transferencia internacional a Supabase Art. 26 y ausencia de cookies publicitarias).
    - Se creó `web/terminos.html` (aclaración Ley 133 de 1994 no conducente a título SNIES, tarifas e IPC, derecho de retracto 5 días hábiles Art. 47 Ley 1480 de 2011, canal PQRSD y enlace oficial a la SIC `www.sic.gov.co`).
    - Se creó `supabase/05_cumplimiento_legal_colombia.sql` para registrar prueba auditable de autorización (`acepta_datos`, `acepta_datos_at`, `version_politica`).
11. **Pensum Descargable en PDF y Ajuste Sexto Semestre (18 de diciembre de 2026):**
    - Se creó el folleto oficial descargable `web/assets/Pensum_ITVEC_2027.pdf` (3 páginas con logo ITVEC, 6 semestres completos y pie legal) y se agregó el botón **"Descargar Pensum (PDF)"** en la sección `#pensum` de `web/index.html`.
    - Se reemplazó **Teología I** por **Matrimonio y Familia** (División: Ministerio, 8 h) en el Sexto Semestre tanto en el PDF como en `web/js/data/pensum-data.js` y en el archivo base `Conocimiento/Archivos_base/instituto_teol_gico_vida_en_cristo_2027.md` hasta nueva orden.
10. **Auditoría de Calidad Web — UX, Rendimiento, SEO y Analítica (12 de diciembre de 2026):**
   - **Jerarquía de CTAs:** Se dejó un único botón principal destacado para inscripciones en la portada (`btn-accent` en el Hero y `btn-primary` en la barra superior), diferenciando **Portal Académico ↗** con estilo secundario (`btn-outline-light` / `btn-outline`).
   - **UX y accesibilidad:** Se eliminó el bloqueo global de selección de texto (`user-select: none` y `selectstart`/`copy`) manteniendo protegidas únicamente las imágenes (clic derecho y arrastre), y se añadió un botón **Copiar** junto al número de Nequi/Daviplata (`3222302236`) en la portada.
   - **Rendimiento y caché:** Se optimizaron las 8 fotografías de docentes en `web/assets/docentes/` (de ~643 KB a ~75 KB en total, ~88% menos peso), se unificó la versión de caché CSS (`?v=14`) en todas las páginas HTML y se limpiaron reglas duplicadas en `web/css/styles.css`.
   - **Navegación y SEO:** Se añadió el pie de página consistente (`no-print`) en `web/inscripcion.html`, datos estructurados `FAQPage` (JSON-LD) en `web/index.html` y un buscador instantáneo de materias en el Pensum.
   - **Analítica ligera opcional:** Se añadió `web/js/services/analytics.js` y `APP_CONFIG.analytics.cloudflareBeaconToken` en `web/js/config.js` para activar Cloudflare Web Analytics ($0/mes, sin cookies) cuando se configure el token.
11. **Video de Invitación del Director y Testimonios Estudiantiles (12 de diciembre de 2026):**
   - Se integraron en `web/assets/videos/` y en la nueva sección `#testimonios` de `web/index.html` el video oficial de invitación del Director **Pastor Camilo Chinchilla** (`0:39`) y los testimonios reales de **Virginia Quintero** (`0:12`) y **Martha Espinosa** (`1:38`).
   - Se configuró `preload="metadata"`, `#t=0.5` para vista previa inmediata sin penalizar la carga inicial, `controlsList="nodownload"`, pausa automática entre videos (`initVideoPlaybackSync` en `web/js/pages/landing.js`) y versión de caché CSS unificada (`?v=15`).
