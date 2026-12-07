# Decisiones de Diseño y Reglas de Negocio (v1)

Registro de las decisiones acordadas para la primera versión de la web del Instituto Teológico Vida en Cristo.

## 1. Alcance Funcional v1
- **Objetivo principal:** Presentar el instituto (propósito, visión, docentes, organigrama, pensum de 3 años, costos y admisión) y recibir inscripciones al **Sexto Semestre 2027**.
- **Cohorte activa:** Únicamente **Sexto Semestre 2027** (4 de febrero al 27 de mayo de 2027, jueves 7:00 p. m. – 9:00 p. m., virtual por Microsoft Teams). Matrículas del 1 al 10 de febrero de 2027.
- **Sin login de estudiantes en v1:** La web es 100% pública para el estudiante. La gestión y verificación de documentos y pagos se realiza desde el Dashboard de Supabase y WhatsApp.
- **Carga directa de documentos:** Se habilita la subida de archivos desde el formulario hacia Supabase Storage (límite 5 MB por archivo; formatos PDF, JPG, PNG, WEBP).

## 2. Reglas de Tarifas y Descuentos
Extraídas de `Conocimiento/Archivos_base/instituto_teol_gico_vida_en_cristo_2027.md`:
- **Matrícula base:** $240.000 COP.
- **Personal — Modalidad 1 (Pago único hasta 10 feb 2027):** 20% dto. → $192.000.
- **Personal — Modalidad 2 (4 cuotas feb–may 2027):** $60.000/mes ($240.000 total).
- **Grupo familiar (2+ personas) — Modalidad 1 (Pago único hasta 10 feb 2027):** 30% dto. → $168.000/persona.
- **Grupo familiar (2+ personas) — Modalidad 2 (4 cuotas feb–may 2027):** 20% dto. → $48.000/mes/persona ($192.000 total/persona).
- **Otros conceptos informativos:** Mora diaria fuera de plazo ($5.000/día), recuperación de clases ($20.000), habilitaciones ($24.000).

## 3. Canales de Pago y Contacto
- **WhatsApp Business oficial:** `+57 322 230 22 36` (flujo manual vía `wa.me` con mensaje prellenado en v1).
- **Cuentas de recaudo:** Nequi / Daviplata `3222302236` a nombre de **Camilo Chinchilla** *(actualizado por decisión administrativa respecto al manual base)*.
- **Correo institucional:** `itvidaencristo@gmail.com`.

## 4. Decisiones Técnicas y Costos
- **Stack:** HTML + CSS + JS Vanilla (sin frameworks pesados) + Supabase Free Tier + GitHub Pages (en v2).
- **Identidad visual:** Marcadores de posición limpios en v1; logotipo y fotografías reales de docentes se integrarán en v2.
