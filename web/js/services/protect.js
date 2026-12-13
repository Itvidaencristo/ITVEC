/**
 * Protección de imágenes (fotos de docentes y logo) contra clic derecho y arrastre,
 * manteniendo habilitada la selección y copia de texto informativo (Nequi, correo, fechas)
 * para una mejor experiencia de usuario y accesibilidad.
 */
export function initContentProtection() {
  const esImagenProtegida = (target) =>
    target instanceof HTMLElement &&
    Boolean(target.closest('img, video, .teacher-head, .brand-logo'));

  document.addEventListener('contextmenu', (e) => {
    if (esImagenProtegida(e.target)) {
      e.preventDefault();
    }
  });

  document.addEventListener('dragstart', (e) => {
    if (esImagenProtegida(e.target)) {
      e.preventDefault();
    }
  });
}
