/**
 * Protección básica de contenido contra selección, clic derecho, copia y atajos comunes.
 * Mantiene habilitada la escritura dentro de campos de formulario (input, textarea, select).
 */
export function initContentProtection() {
  const esCampoEditable = (target) =>
    target instanceof HTMLElement &&
    Boolean(target.closest('input, textarea, select'));

  document.addEventListener('contextmenu', (e) => {
    if (!esCampoEditable(e.target)) {
      e.preventDefault();
    }
  });

  document.addEventListener('selectstart', (e) => {
    if (!esCampoEditable(e.target)) {
      e.preventDefault();
    }
  });

  ['copy', 'cut'].forEach((evt) => {
    document.addEventListener(evt, (e) => {
      if (!esCampoEditable(e.target)) {
        e.preventDefault();
      }
    });
  });

  document.addEventListener('dragstart', (e) => {
    e.preventDefault();
  });

  document.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    const ctrlOrCmd = e.ctrlKey || e.metaKey;
    const bloqueaImpresion = document.body.classList.contains('protect-print');

    // Bloquear PrintScreen (limpia portapapeles si el navegador lo permite)
    if (e.key === 'PrintScreen') {
      e.preventDefault();
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText('').catch(() => {});
      }
      return;
    }

    // Bloquear F12, herramientas de desarrollador, ver código fuente, guardar y captura de navegador
    if (
      e.key === 'F12' ||
      (ctrlOrCmd && e.shiftKey && (key === 'i' || key === 'j' || key === 'c' || key === 's')) ||
      (ctrlOrCmd && (key === 'u' || key === 's')) ||
      (bloqueaImpresion && ctrlOrCmd && key === 'p')
    ) {
      e.preventDefault();
      return;
    }

    // Bloquear Ctrl+C / Ctrl+X / Ctrl+A fuera de campos editables
    if (ctrlOrCmd && (key === 'c' || key === 'x' || key === 'a') && !esCampoEditable(e.target)) {
      e.preventDefault();
    }
  });

  document.addEventListener('keyup', (e) => {
    if (e.key === 'PrintScreen' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText('').catch(() => {});
    }
  });
}
