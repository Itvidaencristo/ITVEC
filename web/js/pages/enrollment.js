import { APP_CONFIG } from '../config.js';
import { calcularCostosMatricula, formatCOP } from '../services/calculator.js';
import { isSupabaseConfigured, registrarInscripcion } from '../services/supabase-service.js';
import { generarEnlaceWhatsApp, generarMensajeWhatsApp } from '../services/whatsapp.js';
import { initContentProtection } from '../services/protect.js';
import { initAnalytics } from '../services/analytics.js';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_EXTENSIONS = /\.(pdf|jpe?g|png|webp)$/i;

function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function validateFileInput(inputEl, feedbackEl) {
  const file = inputEl?.files?.[0];
  if (!feedbackEl) return;
  if (!file) {
    feedbackEl.textContent = '';
    feedbackEl.className = 'file-feedback';
    return;
  }

  const validMime = file.type ? ALLOWED_MIME_TYPES.has(file.type) : ALLOWED_EXTENSIONS.test(file.name);
  if (!validMime || !ALLOWED_EXTENSIONS.test(file.name)) {
    feedbackEl.textContent = 'Formato no permitido. Usa PDF, JPG, PNG o WEBP.';
    feedbackEl.className = 'file-feedback error';
    return;
  }

  if (file.size > MAX_FILE_SIZE) {
    feedbackEl.textContent = `Archivo muy pesado (${formatFileSize(file.size)}). Máximo permitido: 5 MB.`;
    feedbackEl.className = 'file-feedback error';
    return;
  }

  feedbackEl.textContent = `✓ ${file.name} (${formatFileSize(file.size)})`;
  feedbackEl.className = 'file-feedback ok';
}

function initCopyButtons() {
  document.querySelectorAll('.btn-copy').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        const original = btn.textContent;
        btn.textContent = '¡Copiado!';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = original;
          btn.classList.remove('copied');
        }, 1800);
      } catch {
        // Fallback silencioso si el navegador bloquea el portapapeles
      }
    });
  });
}

function initEnrollmentPage() {
  const form = document.getElementById('enrollmentForm');
  if (!form) return;

  const tipoSelect = document.getElementById('tipoInscripcion');
  const modalidadSelect = document.getElementById('modalidadPago');
  const cantidadWrapper = document.getElementById('cantidadPersonasWrapper');
  const cantidadInput = document.getElementById('cantidadPersonas');
  const integrantesContainer = document.getElementById('integrantesContainer');
  const tabPreinscripcion = document.getElementById('tabPreinscripcion');
  const tabCompleta = document.getElementById('tabCompleta');
  const codigoPreWrapper = document.getElementById('codigoPreinscripcionWrapper');
  const codigoPreInput = document.getElementById('codigoPreinscripcion');
  const submitBtnEl = document.getElementById('submitBtn');

  let modoRegistro = 'completa'; // 'preinscripcion' | 'completa'

  const resumenTipo = document.getElementById('resumenTipo');
  const resumenModalidad = document.getElementById('resumenModalidad');
  const resumenDescuento = document.getElementById('resumenDescuento');
  const resumenUnitario = document.getElementById('resumenUnitario');
  const resumenTotalSemestre = document.getElementById('resumenTotalSemestre');
  const resumenPagarAhora = document.getElementById('resumenPagarAhora');

  const modeWrapper = document.getElementById('connectionModeWrapper');
  const modeBadge = document.getElementById('connectionModeBadge');
  if (!isSupabaseConfigured() && modeWrapper && modeBadge) {
    modeWrapper.classList.remove('hidden');
    modeBadge.textContent = 'Modo local de prueba (sin llaves Supabase configuradas)';
  }

  // Preseleccionar tipo de inscripción desde URL (?tipo=grupo_familiar)
  const urlParams = new URLSearchParams(window.location.search);
  const tipoParam = urlParams.get('tipo');
  if (tipoParam === 'personal' || tipoParam === 'grupo_familiar') {
    tipoSelect.value = tipoParam;
  }

  initCopyButtons();

  const antiguoCheckbox = document.getElementById('esEstudianteAntiguo');
  const documentacionSection = document.getElementById('documentacionSection');
  const antiguoDocNotice = document.getElementById('antiguoDocNotice');
  const requiredDocIds = ['docIdentidad', 'docFoto', 'docMembresia', 'docCartaPastoral'];

  function toggleDocumentacion() {
    const esPre = modoRegistro === 'preinscripcion';
    const esAntiguo = Boolean(antiguoCheckbox?.checked);
    const mostrarDocs = !esPre && !esAntiguo;

    if (documentacionSection) documentacionSection.classList.toggle('hidden', !mostrarDocs);
    if (antiguoDocNotice) antiguoDocNotice.classList.toggle('hidden', esPre || !esAntiguo);
    if (codigoPreWrapper) codigoPreWrapper.classList.toggle('hidden', esPre);

    requiredDocIds.forEach((id) => {
      const inp = document.getElementById(id);
      if (inp) inp.required = mostrarDocs;
    });

    if (submitBtnEl) {
      submitBtnEl.textContent = esPre
        ? 'Guardar preinscripción (sin pago aún)'
        : 'Confirmar inscripción y continuar a WhatsApp';
    }

    const pagarLabel = document.getElementById('resumenPagarAhoraLabel');
    if (pagarLabel) {
      pagarLabel.textContent = esPre ? 'Valor estimado (sin pago hoy)' : 'A pagar ahora';
    }
  }

  function setModoRegistro(nuevoModo) {
    modoRegistro = nuevoModo;
    if (tabPreinscripcion && tabCompleta) {
      const esPre = nuevoModo === 'preinscripcion';
      tabPreinscripcion.classList.toggle('active', esPre);
      tabPreinscripcion.setAttribute('aria-selected', String(esPre));
      tabCompleta.classList.toggle('active', !esPre);
      tabCompleta.setAttribute('aria-selected', String(!esPre));
    }
    toggleDocumentacion();
  }

  tabPreinscripcion?.addEventListener('click', () => setModoRegistro('preinscripcion'));
  tabCompleta?.addEventListener('click', () => setModoRegistro('completa'));
  antiguoCheckbox?.addEventListener('change', toggleDocumentacion);

  if (urlParams.get('modo') === 'preinscripcion') {
    setModoRegistro('preinscripcion');
  } else {
    toggleDocumentacion();
  }

  const edadInput = document.getElementById('edad');
  const acudienteSection = document.getElementById('acudienteSection');
  const acudienteNombreInput = document.getElementById('acudienteNombre');
  const acudienteContactoInput = document.getElementById('acudienteContacto');
  const acudienteAutorizaInput = document.getElementById('acudienteAutoriza');

  function toggleAcudiente() {
    const edadVal = Number(edadInput?.value);
    const esMenor = Number.isFinite(edadVal) && edadVal >= 16 && edadVal < 18;
    if (acudienteSection) acudienteSection.classList.toggle('hidden', !esMenor);
    if (acudienteNombreInput) acudienteNombreInput.required = esMenor;
    if (acudienteContactoInput) acudienteContactoInput.required = esMenor;
    if (acudienteAutorizaInput) acudienteAutorizaInput.required = esMenor;
  }

  edadInput?.addEventListener('input', toggleAcudiente);
  edadInput?.addEventListener('change', toggleAcudiente);
  toggleAcudiente();

  const fileIds = ['docIdentidad', 'docFoto', 'docMembresia', 'docCartaPastoral', 'docNotasPrevias'];
  fileIds.forEach((id) => {
    const input = document.getElementById(id);
    const feedback = document.getElementById(`feedback_${id}`);
    if (input && feedback) {
      input.addEventListener('change', () => validateFileInput(input, feedback));
    }
  });

  function renderIntegrantesFields() {
    const esFamiliar = tipoSelect.value === 'grupo_familiar';
    cantidadWrapper.classList.toggle('hidden', !esFamiliar);

    if (!esFamiliar) {
      integrantesContainer.innerHTML = '';
      return;
    }

    // Conservar valores ya escritos antes de re-renderizar
    const valoresPrevios = {};
    integrantesContainer.querySelectorAll('input').forEach((inp) => {
      if (inp.id) valoresPrevios[inp.id] = inp.value;
    });

    const parsed = Number(cantidadInput.value);
    if (!Number.isFinite(parsed) || parsed < 2) {
      return;
    }
    const totalPersonas = Math.min(15, Math.max(2, Math.floor(parsed)));
    const adicionales = totalPersonas - 1;

    let html = `<h3 class="form-section-title" style="margin-top: 1.5rem;">Integrantes adicionales del grupo familiar (${adicionales})</h3>`;
    for (let i = 1; i <= adicionales; i += 1) {
      html += `
        <div class="member-box">
          <strong style="display:block; margin-bottom:0.75rem;">Integrante #${i + 1}</strong>
          <div class="form-grid">
            <div class="form-group">
              <label for="member_nombre_${i}">Nombre completo *</label>
              <input id="member_nombre_${i}" name="member_nombre_${i}" type="text" required />
            </div>
            <div class="form-group">
              <label for="member_doc_${i}">Documento de identidad *</label>
              <input id="member_doc_${i}" name="member_doc_${i}" type="text" required />
            </div>
            <div class="form-group">
              <label for="member_correo_${i}">Correo electrónico *</label>
              <input id="member_correo_${i}" name="member_correo_${i}" type="email" required />
            </div>
            <div class="form-group">
              <label for="member_tel_${i}">Teléfono / WhatsApp</label>
              <input id="member_tel_${i}" name="member_tel_${i}" type="tel" />
            </div>
          </div>
        </div>
      `;
    }
    integrantesContainer.innerHTML = html;

    Object.entries(valoresPrevios).forEach(([id, value]) => {
      const el = document.getElementById(id);
      if (el) el.value = value;
    });
  }

  function updateSummary() {
    const calculo = calcularCostosMatricula({
      tipoInscripcion: tipoSelect.value,
      modalidadPago: modalidadSelect.value,
      cantidadPersonas: cantidadInput.value,
    });

    resumenTipo.textContent = calculo.esFamiliar
      ? `Grupo familiar (${calculo.personas} personas)`
      : 'Personal (1 persona)';
    resumenModalidad.textContent = calculo.esPagoUnico ? 'Pago único' : '4 cuotas mensuales';
    resumenDescuento.textContent = `${calculo.descuentoPorcentaje}%`;
    resumenUnitario.textContent = formatCOP(calculo.valorSemestrePorPersona);
    resumenTotalSemestre.textContent = formatCOP(calculo.totalSemestre);
    resumenPagarAhora.textContent = formatCOP(calculo.totalAPagarAhora);
    const deadlineWarning = document.getElementById('deadlineWarning');
    if (deadlineWarning) {
      deadlineWarning.classList.toggle('hidden', !calculo.fueraDePlazo);
    }
  }

  tipoSelect.addEventListener('change', () => {
    renderIntegrantesFields();
    updateSummary();
  });

  modalidadSelect.addEventListener('change', updateSummary);
  cantidadInput.addEventListener('input', () => {
    const val = Number(cantidadInput.value);
    if (cantidadInput.value !== '' && val >= 2 && val <= 15) {
      renderIntegrantesFields();
      updateSummary();
    }
  });
  cantidadInput.addEventListener('change', () => {
    const clamped = Math.min(15, Math.max(2, Math.floor(Number(cantidadInput.value) || 2)));
    cantidadInput.value = String(clamped);
    renderIntegrantesFields();
    updateSummary();
  });

  renderIntegrantesFields();
  updateSummary();

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const errorBox = document.getElementById('formError');
    const submitBtn = document.getElementById('submitBtn');
    errorBox.classList.add('hidden');
    errorBox.textContent = '';

    try {
      const calculo = calcularCostosMatricula({
        tipoInscripcion: tipoSelect.value,
        modalidadPago: modalidadSelect.value,
        cantidadPersonas: cantidadInput.value,
      });

      const integrantes = [];
      if (calculo.esFamiliar) {
        for (let i = 1; i < calculo.personas; i += 1) {
          const mNombre = document.getElementById(`member_nombre_${i}`)?.value.trim() || '';
          const mDoc = document.getElementById(`member_doc_${i}`)?.value.trim() || '';
          const mCorreo = document.getElementById(`member_correo_${i}`)?.value.trim() || '';
          const mTel = document.getElementById(`member_tel_${i}`)?.value.trim() || '';
          if (!mNombre || !mDoc || !mCorreo) {
            throw new Error(`Completa nombre, documento y correo del Integrante #${i + 1}.`);
          }
          integrantes.push({
            nombreCompleto: mNombre,
            documentoIdentidad: mDoc,
            correo: mCorreo,
            telefono: mTel,
          });
        }
      }

      const esEstudianteAntiguo = document.getElementById('esEstudianteAntiguo').checked;
      const esPreinscripcion = modoRegistro === 'preinscripcion';
      const codigoExistente = !esPreinscripcion && codigoPreInput ? codigoPreInput.value.trim() : '';

      // Recolectar archivos adjuntos únicamente en inscripción completa para estudiantes nuevos
      const archivos = [];
      if (!esPreinscripcion && !esEstudianteAntiguo) {
        const camposArchivo = [
          { id: 'docIdentidad', tipo: 'documento_identidad', requerido: true },
          { id: 'docFoto', tipo: 'foto_3x4', requerido: true },
          { id: 'docMembresia', tipo: 'certificado_membresia', requerido: true },
          { id: 'docCartaPastoral', tipo: 'carta_recomendacion_pastoral', requerido: true },
          { id: 'docNotasPrevias', tipo: 'otros_soportes', requerido: false },
        ];

        for (const campo of camposArchivo) {
          const input = document.getElementById(campo.id);
          const file = input?.files?.[0];
          if (campo.requerido && !file) {
            throw new Error(`Falta adjuntar el archivo obligatorio: ${campo.tipo.replaceAll('_', ' ')}.`);
          }
          if (file) {
            if (file.size > MAX_FILE_SIZE) {
              throw new Error(`El archivo "${file.name}" supera el límite de 5 MB.`);
            }
            archivos.push({ tipo: campo.tipo, file });
          }
        }
      }

      const nombreCompleto = document.getElementById('nombreCompleto').value.trim();
      const documentoIdentidad = document.getElementById('documentoIdentidad').value.trim();
      const correo = document.getElementById('correo').value.trim();
      const telefonoWhatsapp = document.getElementById('telefonoWhatsapp').value.trim();
      const iglesiaCongregacion = document.getElementById('iglesiaCongregacion').value.trim();

      if (!nombreCompleto || !documentoIdentidad || !correo || !telefonoWhatsapp || !iglesiaCongregacion) {
        throw new Error('Por favor completa todos los campos obligatorios sin dejar solo espacios en blanco.');
      }

      const edadNum = Number(document.getElementById('edad').value);
      let acudienteInfo = null;
      if (edadNum >= 16 && edadNum < 18) {
        const acNombre = acudienteNombreInput?.value.trim() || '';
        const acContacto = acudienteContactoInput?.value.trim() || '';
        const acAutoriza = Boolean(acudienteAutorizaInput?.checked);
        if (!acNombre || !acContacto || !acAutoriza) {
          throw new Error('Para aspirantes de 16 o 17 años es obligatoria la información y autorización del acudiente (Ley 1581 de 2012).');
        }
        acudienteInfo = `${acNombre} (${acContacto})`;
      }

      const payload = {
        esEstudianteAntiguo,
        nombreCompleto,
        documentoIdentidad,
        edad: edadNum,
        acudienteInfo,
        correo,
        telefonoWhatsapp,
        iglesiaCongregacion,
        tieneAccesoInternet: document.getElementById('tieneAccesoInternet').checked,
        aceptaRequisitos: document.getElementById('aceptaRequisitos').checked,
        tipoInscripcion: tipoSelect.value,
        modalidadPago: modalidadSelect.value,
        calculo,
        integrantes,
      };

      submitBtn.disabled = true;
      submitBtn.textContent = esPreinscripcion ? 'Guardando preinscripción...' : 'Guardando inscripción...';

      const resultado = await registrarInscripcion(payload, archivos, {
        esPreinscripcion,
        codigoExistente,
      });

      // Mostrar pantalla de éxito y enlace a WhatsApp
      const waLink = generarEnlaceWhatsApp({
        codigoInscripcion: resultado.codigoInscripcion,
        payload,
        esPreinscripcion,
      });
      const waTexto = generarMensajeWhatsApp({
        codigoInscripcion: resultado.codigoInscripcion,
        payload,
        esPreinscripcion,
      });

      document.getElementById('enrollmentFormSection').classList.add('hidden');
      const successSection = document.getElementById('enrollmentSuccessSection');
      successSection.classList.remove('hidden');

      const successEyebrow = document.getElementById('successEyebrow');
      const successPaymentBox = document.getElementById('successPaymentBox');
      const successPreBox = document.getElementById('successPreBox');
      const successPreCodeInline = document.getElementById('successPreCodeInline');

      if (successEyebrow) {
        successEyebrow.textContent = esPreinscripcion ? '¡Preinscripción Registrada!' : '¡Inscripción Registrada!';
      }
      if (successPaymentBox) successPaymentBox.classList.toggle('hidden', esPreinscripcion);
      if (successPreBox) successPreBox.classList.toggle('hidden', !esPreinscripcion);
      if (successPreCodeInline) successPreCodeInline.textContent = resultado.codigoInscripcion;

      document.getElementById('successCode').textContent = resultado.codigoInscripcion;
      const copyCodeBtn = document.getElementById('copySuccessCodeBtn');
      if (copyCodeBtn) copyCodeBtn.dataset.copy = resultado.codigoInscripcion;
      document.getElementById('successModeNote').textContent =
        resultado.modo === 'supabase'
          ? (esPreinscripcion
            ? 'Tus datos de preinscripción quedaron guardados. Te contactaremos pronto por WhatsApp.'
            : 'Tu inscripción y documentos quedaron guardados en nuestra base de datos.')
          : 'Guardado en modo simulación local (conecta tus llaves de Supabase para almacenamiento en la nube).';
      document.getElementById('successAmount').textContent = formatCOP(calculo.totalAPagarAhora);
      document.getElementById('successNequi').textContent =
        `${APP_CONFIG.pagos.nequiDaviplata} (${APP_CONFIG.pagos.titularCuenta})`;

      // Llenar constancia imprimible / PDF
      const setTxt = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
      };
      setTxt('receiptDate', new Date().toLocaleString('es-CO'));
      setTxt('receiptName', payload.nombreCompleto);
      setTxt('receiptDoc', payload.documentoIdentidad);
      setTxt('receiptChurch', payload.iglesiaCongregacion);
      setTxt('receiptModality', `${calculo.esFamiliar ? `Grupo familiar (${calculo.personas})` : 'Personal'} · ${calculo.etiquetaModalidad}`);
      document.getElementById('printReceiptBtn')?.addEventListener('click', () => window.print());

      const whatsappBtn = document.getElementById('whatsappBtn');
      whatsappBtn.href = waLink;
      if (esPreinscripcion) {
        whatsappBtn.textContent = `Opcional: escribir ahora por WhatsApp (${APP_CONFIG.pagos.whatsappVisible})`;
      }
      document.getElementById('whatsappPreview').textContent = waTexto;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      errorBox.textContent = err.message || 'Ocurrió un error al procesar la inscripción.';
      errorBox.classList.remove('hidden');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = modoRegistro === 'preinscripcion'
        ? 'Guardar preinscripción (sin pago aún)'
        : 'Confirmar inscripción y continuar a WhatsApp';
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initAnalytics();
  initContentProtection();
  initEnrollmentPage();
});
