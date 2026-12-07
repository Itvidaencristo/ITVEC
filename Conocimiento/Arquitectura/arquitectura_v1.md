# Arquitectura Técnica v1 — Instituto Teológico Vida en Cristo (ITVEC)

## 1. Visión General y Principio de Costo $0
La versión 1 está diseñada para operar con **$0/mes** usando únicamente servicios con capa gratuita permanente:
- **Frontend estático:** HTML5 + CSS3 + JavaScript Vanilla (ES Modules, sin Node/Webpack/Vite), compatible directamente con **GitHub Pages**.
- **Base de datos y archivos:** **Supabase Free Tier** (PostgreSQL + Storage).
- **Gestión de pagos:** Calculadora en el navegador + redirección a **WhatsApp Business (`wa.me/573222302236`)** con mensaje prellenado hacia las cuentas Nequi/Daviplata (`3222302236`, Camilo Chinchilla).

## 2. Mapa de Archivos del Proyecto

```text
Clase_hermano/
├── Conocimiento/
│   ├── Archivos_base/instituto_teol_gico_vida_en_cristo_2027.md
│   ├── Arquitectura/arquitectura_v1.md
│   ├── Decisiones/decisiones_diseno.md
│   └── Guias/
│       ├── guia_conexion_supabase.md
│       ├── guia_despliegue_github_pages.md
│       └── guia_continuidad_v2.md
├── supabase/
│   ├── 01_schema.sql
│   └── 02_storage.sql
└── web/
    ├── index.html
    ├── inscripcion.html
    ├── assets/README.md
    ├── css/
    │   ├── tokens.css
    │   └── styles.css
    └── js/
        ├── config.js
        ├── data/pensum-data.js
        ├── services/
        │   ├── calculator.js
        │   ├── supabase-service.js
        │   └── whatsapp.js
        └── pages/
            ├── landing.js
            └── enrollment.js
```

## 3. Flujo de Datos y Seguridad (RLS)

1. El usuario completa el formulario en `web/inscripcion.html`.
2. `calculator.js` calcula el descuento (20% o 30%) y el valor a pagar según modalidad (`pago_unico` o `mensual`) y tipo (`personal` o `grupo_familiar`).
3. `supabase-service.js` genera en el cliente:
   - `inscripcionId` (`crypto.randomUUID()`)
   - `codigoInscripcion` (`ITVEC-2027-XXXX`)
4. **Por qué se genera el UUID en el cliente:** Las políticas RLS de `supabase/01_schema.sql` permiten `INSERT` al rol público `anon`, pero **bloquean `SELECT`** para que ningún visitante pueda leer datos de otros estudiantes. Al generar el `id` en el cliente, no necesitamos usar `.select()` después del `.insert()`.
5. Si `APP_CONFIG.supabase.url` o `anonKey` están vacíos en `web/js/config.js`, `supabase-service.js` entra automáticamente en **modo simulación local** (`localStorage`), permitiendo probar todo el flujo sin conexión.
6. Los documentos se suben al bucket privado `documentos-admision` bajo la ruta `{codigo_inscripcion}/{tipo_documento}_{timestamp}_{nombre}` y sus metadatos se guardan en `documentos_inscripcion`.
7. `whatsapp.js` genera el enlace `https://wa.me/573222302236?text=...` con el código y resumen para que el administrador cruce el comprobante de pago con la fila en Supabase.
