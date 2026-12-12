import { APP_CONFIG } from '../config.js';
import { formatCOP } from '../services/calculator.js';
import { getSupabaseClient } from '../services/supabase-service.js';

let todasLasFilas = [];
let filtroActual = 'todos';
let terminoBusqueda = '';
let registroSeleccionado = null;

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizarTelefonoCO(tel) {
  const digits = String(tel || '').replace(/\D/g, '');
  if (!digits) return '';
  return digits.startsWith('57') ? digits : `57${digits}`;
}

function crearEnlaceWhatsAppAdmin(row) {
  const num = normalizarTelefonoCO(row.telefono_whatsapp);
  if (!num) return '#';
  const msg = `Hola ${row.nombre_completo}, te saludamos del *Instituto Teológico Vida en Cristo (ITVEC)* respecto a tu registro *${row.codigo_inscripcion}*. ¿En qué te podemos ayudar para completar tu matrícula?`;
  return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
}

function escaparCsv(val) {
  let s = String(val ?? '').replace(/\r?\n/g, ' ');
  // Neutralizar inyección de fórmulas en Excel (=, +, -, @, tab)
  if (/^[=+\-@\t]/.test(s)) {
    s = `'${s}`;
  }
  return `"${s.replace(/"/g, '""')}"`;
}

function descargarExcelCsv(filas) {
  const encabezados = [
    'Codigo',
    'Fecha',
    'Estado',
    'Estudiante Antiguo',
    'Nombre Completo',
    'Documento',
    'Edad',
    'Acudiente (Menores)',
    'Correo',
    'WhatsApp',
    'Enlace WhatsApp',
    'Iglesia',
    'Tipo Inscripcion',
    'Modalidad Pago',
    'Personas',
    'Valor Total COP',
    'Notas Admin',
  ];

  const lineas = [encabezados.map(escaparCsv).join(';')];
  for (const r of filas) {
    const waUrl = crearEnlaceWhatsAppAdmin(r);
    const fecha = r.created_at ? new Date(r.created_at).toLocaleString('es-CO') : '';
    const cols = [
      r.codigo_inscripcion,
      fecha,
      r.estado_pago,
      r.es_estudiante_antiguo ? 'Si' : 'No',
      r.nombre_completo,
      r.documento_identidad,
      r.edad,
      r.acudiente_info || '',
      r.correo,
      r.telefono_whatsapp,
      waUrl,
      r.iglesia_congregacion,
      r.tipo_inscripcion,
      r.modalidad_pago,
      r.cantidad_personas,
      r.valor_total,
      r.notas_admin || '',
    ];
    lineas.push(cols.map(escaparCsv).join(';'));
  }

  // BOM UTF-8 para que Excel abra tildes y eñes correctamente en columnas
  const contenido = `\uFEFF${lineas.join('\r\n')}`;
  const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const hoy = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `ITVEC_Inscripciones_${hoy}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function obtenerFilasFiltradas() {
  const q = terminoBusqueda.trim().toLowerCase();
  return todasLasFilas.filter((r) => {
    if (filtroActual !== 'todos' && r.estado_pago !== filtroActual) return false;
    if (!q) return true;
    const texto = [
      r.codigo_inscripcion,
      r.nombre_completo,
      r.documento_identidad,
      r.telefono_whatsapp,
      r.correo,
      r.iglesia_congregacion,
    ]
      .join(' ')
      .toLowerCase();
    return texto.includes(q);
  });
}

function actualizarKpis() {
  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  const pre = todasLasFilas.filter((r) => r.estado_pago === 'preinscrito').length;
  const pend = todasLasFilas.filter(
    (r) => r.estado_pago === 'pendiente_whatsapp' || r.estado_pago === 'comprobante_enviado'
  ).length;
  const verifFilas = todasLasFilas.filter((r) => r.estado_pago === 'verificado');
  const recaudo = verifFilas.reduce((acc, r) => acc + (Number(r.valor_total) || 0), 0);

  set('kpiTotal', String(todasLasFilas.length));
  set('kpiPre', String(pre));
  set('kpiPend', String(pend));
  set('kpiVerif', String(verifFilas.length));
  set('kpiRecaudo', formatCOP(recaudo));
}

async function abrirDetalle(client, row) {
  registroSeleccionado = row;
  const modal = document.getElementById('detailModal');
  const titleEl = document.getElementById('detailModalTitle');
  const infoEl = document.getElementById('detailInfoGrid');
  const familySec = document.getElementById('detailFamilySection');
  const familyList = document.getElementById('detailFamilyList');
  const docsList = document.getElementById('detailDocsList');
  const notesInput = document.getElementById('detailAdminNotes');
  const notesStatus = document.getElementById('saveNotesStatus');
  const waBtn = document.getElementById('detailWhatsappBtn');

  if (!modal) return;
  titleEl.textContent = `${row.codigo_inscripcion} — ${row.nombre_completo}`;
  notesInput.value = row.notas_admin || '';
  notesStatus.textContent = '';
  waBtn.href = crearEnlaceWhatsAppAdmin(row);

  const fecha = row.created_at ? new Date(row.created_at).toLocaleString('es-CO') : '';
  infoEl.innerHTML = `
    <div><strong>Fecha de registro:</strong> ${escapeHtml(fecha)}</div>
    <div><strong>Tipo estudiante:</strong> ${row.es_estudiante_antiguo ? 'Antiguo' : 'Nuevo'} · <strong>Edad:</strong> ${escapeHtml(row.edad)} años</div>
    ${row.acudiente_info ? `<div><strong>Acudiente (menor):</strong> ${escapeHtml(row.acudiente_info)}</div>` : ''}
    <div><strong>Documento:</strong> ${escapeHtml(row.documento_identidad)}</div>
    <div><strong>Correo:</strong> ${escapeHtml(row.correo)} · <strong>WhatsApp:</strong> ${escapeHtml(row.telefono_whatsapp)}</div>
    <div><strong>Iglesia:</strong> ${escapeHtml(row.iglesia_congregacion)}</div>
    <div><strong>Matrícula:</strong> ${escapeHtml(row.tipo_inscripcion)} (${escapeHtml(row.cantidad_personas)} pers.) · ${escapeHtml(row.modalidad_pago)} · <strong>${escapeHtml(formatCOP(row.valor_total))}</strong></div>
  `;

  familySec.classList.add('hidden');
  familyList.innerHTML = '';
  docsList.innerHTML = '<span style="color: var(--color-text-muted); font-size: 0.88rem;">Cargando documentos...</span>';
  modal.classList.remove('hidden');

  // Cargar integrantes familiares si aplica
  if (row.tipo_inscripcion === 'grupo_familiar') {
    const { data: integrantes } = await client
      .from('integrantes_grupo')
      .select('*')
      .eq('inscripcion_id', row.id);
    if (integrantes && integrantes.length > 0) {
      familySec.classList.remove('hidden');
      familyList.innerHTML = integrantes
        .map(
          (m) => `
          <div class="doc-item">
            <div>
              <strong>${escapeHtml(m.nombre_completo)}</strong> (${escapeHtml(m.documento_identidad)})<br>
              <span style="font-size: 0.8rem; color: var(--color-text-muted);">${escapeHtml(m.correo)} ${m.telefono ? `· ${escapeHtml(m.telefono)}` : ''}</span>
            </div>
          </div>`
        )
        .join('');
    }
  }

  // Cargar documentos y generar enlaces firmados temporales (5 min)
  const { data: docs, error: docsErr } = await client
    .from('documentos_inscripcion')
    .select('*')
    .eq('inscripcion_id', row.id);

  if (docsErr) {
    docsList.innerHTML = `<span style="color: var(--color-error); font-size: 0.88rem;">Error cargando documentos: ${escapeHtml(docsErr.message)}</span>`;
    return;
  }

  if (!docs || docs.length === 0) {
    docsList.innerHTML = '<span style="color: var(--color-text-muted); font-size: 0.88rem;">Sin documentos adjuntos (estudiante antiguo o preinscrito).</span>';
    return;
  }

  const bucket = APP_CONFIG.supabase.bucketDocumentos;
  const itemsHtml = [];
  for (const d of docs) {
    const { data: signed } = await client.storage.from(bucket).createSignedUrl(d.storage_path, 300);
    const linkBtn = signed?.signedUrl
      ? `<a href="${escapeHtml(signed.signedUrl)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">Abrir / Descargar</a>`
      : '<span style="font-size: 0.8rem; color: var(--color-error);">No disponible</span>';
    itemsHtml.push(`
      <div class="doc-item">
        <div>
          <strong>${escapeHtml(d.tipo_documento.replaceAll('_', ' '))}</strong><br>
          <span style="font-size: 0.8rem; color: var(--color-text-muted);">${escapeHtml(d.nombre_archivo)}</span>
        </div>
        ${linkBtn}
      </div>
    `);
  }
  docsList.innerHTML = itemsHtml.join('');
}

function renderTabla(client) {
  const tbody = document.getElementById('adminTableBody');
  if (!tbody) return;

  actualizarKpis();
  const filtradas = obtenerFilasFiltradas();

  if (filtradas.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color: var(--color-text-muted);">No hay registros que coincidan.</td></tr>';
    return;
  }

  tbody.innerHTML = filtradas
    .map((r) => {
      const waUrl = crearEnlaceWhatsAppAdmin(r);
      const tipoLabel = r.es_estudiante_antiguo ? 'Antiguo' : 'Nuevo';
      const estados = ['preinscrito', 'pendiente_whatsapp', 'comprobante_enviado', 'verificado', 'rechazado'];
      return `
        <tr>
          <td><strong>${escapeHtml(r.codigo_inscripcion)}</strong><br><span style="font-size:0.78rem; color:var(--color-text-muted);">${tipoLabel}</span></td>
          <td>${escapeHtml(r.nombre_completo)}<br><span style="font-size:0.78rem; color:var(--color-text-muted);">${escapeHtml(r.documento_identidad)}</span></td>
          <td>${escapeHtml(r.telefono_whatsapp)}</td>
          <td>${escapeHtml(r.correo)}<br><span style="font-size:0.78rem; color:var(--color-text-muted);">${escapeHtml(r.iglesia_congregacion)}</span></td>
          <td>${escapeHtml(r.tipo_inscripcion)}<br><strong>${escapeHtml(formatCOP(r.valor_total))}</strong></td>
          <td>
            <select class="estado-select" aria-label="Estado de ${escapeHtml(r.codigo_inscripcion)}" data-id="${escapeHtml(r.id)}" data-prev="${escapeHtml(r.estado_pago)}" style="padding:0.35rem; border:1px solid var(--color-border); border-radius:var(--radius-sm);">
              ${estados.map((est) => `<option value="${est}" ${r.estado_pago === est ? 'selected' : ''}>${est}</option>`).join('')}
            </select>
          </td>
          <td style="display:flex; gap:0.4rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm btn-detail" data-id="${escapeHtml(r.id)}">Ver detalle</button>
            <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm">WhatsApp</a>
          </td>
        </tr>
      `;
    })
    .join('');

  tbody.querySelectorAll('.btn-detail').forEach((btn) => {
    btn.addEventListener('click', () => {
      const row = todasLasFilas.find((x) => x.id === btn.dataset.id);
      if (row) abrirDetalle(client, row);
    });
  });

  tbody.querySelectorAll('.estado-select').forEach((sel) => {
    sel.addEventListener('change', async () => {
      const id = sel.dataset.id;
      const previo = sel.dataset.prev;
      const nuevoEstado = sel.value;
      sel.disabled = true;
      const { error } = await client
        .from('inscripciones')
        .update({ estado_pago: nuevoEstado })
        .eq('id', id);
      sel.disabled = false;
      if (error) {
        sel.value = previo;
        alert(`Error actualizando estado: ${error.message}`);
      } else {
        sel.dataset.prev = nuevoEstado;
        const item = todasLasFilas.find((x) => x.id === id);
        if (item) item.estado_pago = nuevoEstado;
        actualizarKpis();
      }
    });
  });
}

async function cargarRegistros(client) {
  const errBox = document.getElementById('adminError');
  errBox.classList.add('hidden');
  const { data, error } = await client
    .from('inscripciones')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    errBox.textContent = `No se pudieron cargar los registros: ${error.message}`;
    errBox.classList.remove('hidden');
    return;
  }
  todasLasFilas = data || [];
  renderTabla(client);
}

function bindPasswordToggle(inputId, btnId) {
  const input = document.getElementById(inputId);
  const btn = document.getElementById(btnId);
  if (!input || !btn) return;
  btn.addEventListener('click', () => {
    const mostrar = input.type === 'password';
    input.type = mostrar ? 'text' : 'password';
    btn.textContent = mostrar ? 'Ocultar' : 'Ver';
    btn.setAttribute('aria-pressed', String(mostrar));
    btn.setAttribute('aria-label', mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña');
  });
}

async function initAdmin() {
  bindPasswordToggle('adminPassword', 'togglePasswordBtn');
  bindPasswordToggle('newAdminPassword', 'toggleNewPasswordBtn');

  const client = await getSupabaseClient();
  const loginSection = document.getElementById('loginSection');
  const recoverySection = document.getElementById('recoverySection');
  const dashboardSection = document.getElementById('dashboardSection');
  const logoutBtn = document.getElementById('logoutBtn');
  const loginForm = document.getElementById('loginForm');
  const loginError = document.getElementById('loginError');
  const loginSuccess = document.getElementById('loginSuccess');
  const forgotBtn = document.getElementById('forgotPasswordBtn');
  const recoveryForm = document.getElementById('recoveryForm');
  const recoveryError = document.getElementById('recoveryError');

  if (!client) {
    loginForm.addEventListener('submit', (e) => e.preventDefault());
    loginError.textContent = 'Supabase no está configurado en config.js.';
    loginError.classList.remove('hidden');
    return;
  }

  let enRecuperacion = false;

  async function mostrarSiAutenticado() {
    if (enRecuperacion) {
      loginSection.classList.add('hidden');
      dashboardSection.classList.add('hidden');
      logoutBtn.classList.add('hidden');
      recoverySection?.classList.remove('hidden');
      return;
    }
    recoverySection?.classList.add('hidden');
    const { data } = await client.auth.getSession();
    const autenticado = Boolean(data?.session);
    loginSection.classList.toggle('hidden', autenticado);
    dashboardSection.classList.toggle('hidden', !autenticado);
    logoutBtn.classList.toggle('hidden', !autenticado);
    if (autenticado) {
      await cargarRegistros(client);
    }
  }

  client.auth.onAuthStateChange((event) => {
    if (event === 'PASSWORD_RECOVERY') {
      enRecuperacion = true;
      mostrarSiAutenticado();
    }
  });

  forgotBtn?.addEventListener('click', async () => {
    loginError.classList.add('hidden');
    loginSuccess?.classList.add('hidden');
    const email = document.getElementById('adminEmail').value.trim();
    if (!email) {
      loginError.textContent = 'Escribe primero tu correo electrónico arriba y luego haz clic en recuperar contraseña.';
      loginError.classList.remove('hidden');
      document.getElementById('adminEmail')?.focus();
      return;
    }
    forgotBtn.disabled = true;
    forgotBtn.textContent = 'Enviando enlace...';
    try {
      const redirectTo = `${window.location.origin}${window.location.pathname}`;
      const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo });
      if (error) {
        loginError.textContent = `No se pudo enviar el correo de recuperación: ${error.message}`;
        loginError.classList.remove('hidden');
        return;
      }
      if (loginSuccess) {
        loginSuccess.textContent = `Te enviamos un enlace de recuperación a ${email}. Revisa tu bandeja de entrada o carpeta de spam.`;
        loginSuccess.classList.remove('hidden');
      }
    } finally {
      forgotBtn.disabled = false;
      forgotBtn.textContent = '¿Olvidaste tu contraseña? Recupérala aquí';
    }
  });

  recoveryForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    recoveryError?.classList.add('hidden');
    const newPassword = document.getElementById('newAdminPassword').value;
    const saveBtn = document.getElementById('saveNewPasswordBtn');
    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.textContent = 'Guardando...';
    }
    try {
      const { error } = await client.auth.updateUser({ password: newPassword });
      if (error) {
        if (recoveryError) {
          recoveryError.textContent = `No se pudo actualizar la contraseña: ${error.message}`;
          recoveryError.classList.remove('hidden');
        }
        return;
      }
      enRecuperacion = false;
      alert('Contraseña actualizada correctamente. Ya estás dentro del panel.');
      await mostrarSiAutenticado();
    } finally {
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Guardar nueva contraseña';
      }
    }
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.classList.add('hidden');
    loginSuccess?.classList.add('hidden');
    const loginBtn = document.getElementById('loginBtn');
    const email = document.getElementById('adminEmail').value.trim();
    const password = document.getElementById('adminPassword').value;
    if (loginBtn) {
      loginBtn.disabled = true;
      loginBtn.textContent = 'Iniciando sesión...';
    }
    try {
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) {
        loginError.textContent = `Error de acceso: ${error.message}`;
        loginError.classList.remove('hidden');
        return;
      }
      await mostrarSiAutenticado();
    } finally {
      if (loginBtn) {
        loginBtn.disabled = false;
        loginBtn.textContent = 'Iniciar sesión';
      }
    }
  });

  logoutBtn.addEventListener('click', async () => {
    await client.auth.signOut();
    await mostrarSiAutenticado();
  });

  document.getElementById('refreshBtn')?.addEventListener('click', () => cargarRegistros(client));
  document.getElementById('exportExcelBtn')?.addEventListener('click', () => {
    descargarExcelCsv(obtenerFilasFiltradas());
  });

  document.getElementById('adminSearchInput')?.addEventListener('input', (e) => {
    terminoBusqueda = e.target.value || '';
    renderTabla(client);
  });

  const detailModal = document.getElementById('detailModal');
  const cerrarModal = () => detailModal?.classList.add('hidden');
  document.getElementById('closeDetailModalBtn')?.addEventListener('click', cerrarModal);
  detailModal?.addEventListener('click', (e) => {
    if (e.target === detailModal) cerrarModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && detailModal && !detailModal.classList.contains('hidden')) {
      cerrarModal();
    }
  });

  document.getElementById('saveNotesBtn')?.addEventListener('click', async () => {
    if (!registroSeleccionado) return;
    const notesInput = document.getElementById('detailAdminNotes');
    const statusEl = document.getElementById('saveNotesStatus');
    const nuevaNota = notesInput.value.trim();
    statusEl.textContent = 'Guardando...';
    const { error } = await client
      .from('inscripciones')
      .update({ notas_admin: nuevaNota || null })
      .eq('id', registroSeleccionado.id);
    if (error) {
      statusEl.style.color = 'var(--color-error)';
      statusEl.textContent = `Error: ${error.message}`;
    } else {
      registroSeleccionado.notas_admin = nuevaNota || null;
      statusEl.style.color = 'var(--color-success)';
      statusEl.textContent = '✓ Nota guardada';
    }
  });

  document.getElementById('deleteSingleBtn')?.addEventListener('click', async () => {
    if (!registroSeleccionado) return;
    const ok = confirm(
      `¿Seguro que deseas eliminar el registro ${registroSeleccionado.codigo_inscripcion} (${registroSeleccionado.nombre_completo}) y sus archivos adjuntos?`
    );
    if (!ok) return;

    const { data: docs } = await client
      .from('documentos_inscripcion')
      .select('storage_path')
      .eq('inscripcion_id', registroSeleccionado.id);
    if (docs && docs.length > 0) {
      const paths = docs.map((d) => d.storage_path).filter(Boolean);
      if (paths.length > 0) {
        await client.storage.from(APP_CONFIG.supabase.bucketDocumentos).remove(paths);
      }
    }

    const { error } = await client
      .from('inscripciones')
      .delete()
      .eq('id', registroSeleccionado.id);
    if (error) {
      alert(`Error eliminando registro: ${error.message}`);
      return;
    }

    cerrarModal();
    await cargarRegistros(client);
  });

  document.getElementById('deleteAllBtn')?.addEventListener('click', async () => {
    const cantidad = todasLasFilas.length;
    if (cantidad === 0) {
      alert('La base de datos ya está vacía.');
      return;
    }

    const paso1 = confirm(
      `ATENCIÓN: Vas a eliminar TODOS los ${cantidad} registro(s) de la base de datos (preinscritos, pendientes de pago y demás).\n\n¿Ya descargaste primero el respaldo en Excel (.csv)?`
    );
    if (!paso1) return;

    const confirmTexto = prompt(
      `Confirmación final: escribe ELIMINAR en mayúsculas para vaciar definitivamente los ${cantidad} registro(s):`
    );
    if (confirmTexto !== 'ELIMINAR') {
      alert('Operación cancelada. No se eliminó ningún registro.');
      return;
    }

    const errBox = document.getElementById('adminError');
    errBox.classList.add('hidden');

    // 1. Limpiar primero archivos físicos en Storage para no dejar huérfanos
    const { data: docsData } = await client
      .from('documentos_inscripcion')
      .select('storage_path');

    if (docsData && docsData.length > 0) {
      const paths = docsData.map((d) => d.storage_path).filter(Boolean);
      const bucket = APP_CONFIG.supabase.bucketDocumentos;
      for (let i = 0; i < paths.length; i += 100) {
        await client.storage.from(bucket).remove(paths.slice(i, i + 100));
      }
    }

    // 2. Eliminar filas de inscripciones (en cascada borra integrantes_grupo y documentos_inscripcion)
    const { error } = await client
      .from('inscripciones')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000');

    if (error) {
      errBox.textContent = `No se pudo vaciar la base de datos: ${error.message}`;
      errBox.classList.remove('hidden');
      return;
    }

    await cargarRegistros(client);
    alert(`Se eliminaron ${cantidad} registro(s) correctamente. La base de datos quedó limpia.`);
  });

  document.querySelectorAll('#estadoFilterTabs .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#estadoFilterTabs .tab-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      filtroActual = btn.dataset.filter;
      renderTabla(client);
    });
  });

  await mostrarSiAutenticado();
}

document.addEventListener('DOMContentLoaded', initAdmin);
