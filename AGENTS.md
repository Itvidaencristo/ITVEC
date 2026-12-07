# AGENTS.md — Guía para Agentes en `Clase_hermano`

Este repositorio contiene la página web oficial, scripts de base de datos y base de conocimiento del **Instituto Teológico Vida en Cristo (ITVEC)**.

## 1. Principios del Proyecto
- **Costo mínimo ($0/mes):** Mantener arquitectura estática (**HTML5 + CSS3 + JavaScript Vanilla**, sin pasos de compilación obligatorios) compatible con **GitHub Pages**, junto con **Supabase Free Tier** y flujo de pagos manual vía **WhatsApp Business**.
- **Documentación viva:** Todo nuevo conocimiento, decisión de negocio o guía técnica debe registrarse de forma organizada dentro de `Conocimiento/`.
- **Comunicación clara y pedagógica:** La persona que administra este repositorio no tiene un conocimiento profundo sobre varias tecnologías, así que cada recomendación, paso o cambio técnico debe ir acompañado de una explicación sencilla y fácil de entender para ayudar en el proceso de desarrollo.

## 2. Lectura Obligatoria Antes de Editar
Antes de proponer cambios o escribir código, consulta en orden:
1. `Conocimiento/Archivos_base/instituto_teol_gico_vida_en_cristo_2027.md` — Fuente de verdad institucional (visión, docentes, pensum, costos, admisión).
2. `Conocimiento/Decisiones/decisiones_diseno.md` — Reglas de negocio y alcance acordado para v1.
3. `Conocimiento/Arquitectura/arquitectura_v1.md` — Mapa técnico, flujo de datos y seguridad RLS.

## 3. Estructura del Repositorio
```text
Clase_hermano/
├── AGENTS.md                 # Esta guía para agentes
├── Conocimiento/
│   ├── Archivos_base/        # Manual oficial del instituto (2027)
│   ├── Arquitectura/         # Arquitectura técnica y diagramas
│   ├── Decisiones/           # Decisiones de diseño y reglas de negocio
│   └── Guias/                # Guías de Supabase, GitHub Pages y hoja de ruta v2
├── supabase/
│   ├── 01_schema.sql         # Tablas (inscripciones, integrantes_grupo, documentos_inscripcion) y RLS
│   └── 02_storage.sql        # Bucket privado 'documentos-admision' y políticas de subida
└── web/
    ├── index.html            # Landing institucional, docentes, pensum (1-6), costos y admisión
    ├── inscripcion.html      # Formulario público, calculadora, carga de documentos y WhatsApp
    ├── assets/               # Recursos visuales (placeholders en v1; branding real en v2)
    ├── css/                  # tokens.css (variables) y styles.css
    └── js/
        ├── config.js         # Parámetros globales y llaves públicas de Supabase
        ├── data/             # pensum-data.js (docentes y pensum 1-6)
        ├── services/         # calculator.js, supabase-service.js, whatsapp.js
        └── pages/            # landing.js, enrollment.js
```

## 4. Reglas Técnicas y de Seguridad
- **Seguridad en Supabase (CRÍTICO):**
  - Nunca colocar la llave `service_role` en `web/js/config.js` ni en ningún archivo del frontend.
  - Solo usar la llave pública `anonKey` en `web/js/config.js`.
  - Mantener bloqueado el `SELECT` público (`anon`) en las tablas y en el bucket `documentos-admision` mientras no exista autenticación administrativa (`v2`).
  - `supabase-service.js` genera el `UUID` en el cliente (`crypto.randomUUID()`) para poder hacer `.insert()` sin `.select()`. No romper este patrón.
- **Modo local sin llaves:** Si `url` o `anonKey` están vacíos en `web/js/config.js`, `supabase-service.js` guarda automáticamente en `localStorage` para permitir pruebas locales sin errores.
- **Cohorte activa actual:** **Sexto Semestre 2027** (4 feb – 27 may 2027, jueves 7:00 p. m., virtual por Microsoft Teams).
- **Canales de pago actuales:** WhatsApp Business `+57 322 230 22 36` (`573222302236`) y Nequi/Daviplata `3222302236` (Camilo Chinchilla).

## 5. Cómo Probar Localmente
Levanta un servidor estático desde la raíz del proyecto:
```bash
python3 -m http.server 8080 --directory web
```
Luego abre `http://localhost:8080/index.html` y `http://localhost:8080/inscripcion.html`.

## 6. Siguientes Pasos (v2 y Conexión)
- Conectar Supabase: seguir `Conocimiento/Guias/guia_conexion_supabase.md`.
- Publicar en GitHub Pages: seguir `Conocimiento/Guias/guia_despliegue_github_pages.md`.
- Continuar con branding, fotos, portal admin o WhatsApp API: seguir `Conocimiento/Guias/guia_continuidad_v2.md`.
