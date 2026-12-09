import { formatCOP } from '../services/calculator.js';
import { getSupabaseClient } from '../services/supabase-service.js';

let todasLasFilas = [];
let filtroActual = 'todos';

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
  const s = String(val ?? '').replace(/\r?\n/g, ' ');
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
    'Correo',
    'WhatsApp',
    'Enlace WhatsApp',
    'Iglesia',
    'Tipo Inscripcion',
    'Modalidad Pago',
    'Personas',
    'Valor Total COP',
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
      r.correo,
      r.telefono_whatsapp,
      waUrl,
      r.iglesia_congregacion,
      r.tipo_inscripcion,
      r.modalidad_pago,
      r.cantidad_personas,
      r.valor_total,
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

function renderTabla(client) {
  const tbody = document.getElementById('adminTableBody');
  if (!tbody) return;

  const filtradas = filtroActual === 'todos'
    ? todasLasFilas
    : todasLasFilas.filter((r) => r.estado_pago === filtroActual);

  if (filtradas.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color: var(--color-text-muted);">No hay registros en esta categoría.</td></tr>';
    return;
  }

  tbody.innerHTML = filtradas
    .map((r) => {
      const waUrl = crearEnlaceWhatsAppAdmin(r);
      const tipoLabel = r.es_estudiante_antiguo ? 'Antiguo' : 'Nuevo';
      const estados = ['preinscrito', 'pendiente_whatsapp', 'comprobante_enviado', 'verificado', 'rechazado'];
      return `
        <tr>
          <td><strong>${r.codigo_inscripcion}</strong><br><span style="font-size:0.78rem; color:var(--color-text-muted);">${tipoLabel}</span></td>
          <td>${r.nombre_completo}<br><span style="font-size:0.78rem; color:var(--color-text-muted);">${r.documento_identidad}</span></td>
          <td>${r.telefono_whatsapp}</td>
          <td>${r.correo}<br><span style="font-size:0.78rem; color:var(--color-text-muted);">${r.iglesia_congregacion}</span></td>
          <td>${r.tipo_inscripcion}<br><strong>${formatCOP(r.valor_total)}</strong></td>
          <td>
            <select class="estado-select" data-id="${r.id}" style="padding:0.35rem; border:1px solid var(--color-border); border-radius:var(--radius-sm);">
              ${estados.map((est) => `<option value="${est}" ${r.estado_pago === est ? 'selected' : ''}>${est}</option>`).join('')}
            </select>
          </td>
          <td>
            <a href="${waUrl}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm">WhatsApp</a>
          </td>
        </tr>
      `;
    })
    .join('');

  tbody.querySelectorAll('.estado-select').forEach((sel) => {
    sel.addEventListener('change', async () => {
      const id = sel.dataset.id;
      const nuevoEstado = sel.value;
      const { error } = await client
        .from('inscripciones')
        .update({ estado_pago: nuevoEstado })
        .eq('id', id);
      if (error) {
        alert(`Error actualizando estado: ${error.message}`);
      } else {
        const item = todasLasFilas.find((x) => x.id === id);
        if (item) item.estado_pago = nuevoEstado;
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

async function initAdmin() {
  const client = await getSupabaseClient();
  const loginSection = document.getElementById('loginSection');
  const dashboardSection = document.getElementById('dashboardSection');
  const logoutBtn = document.getElementById('logoutBtn');
  const loginForm = document.getElementById('loginForm');
  const loginError = document.getElementById('loginError');

  if (!client) {
    loginError.textContent = 'Supabase no está configurado en config.js.';
    loginError.classList.remove('hidden');
    return;
  }

  async function mostrarSiAutenticado() {
    const { data } = await client.auth.getSession();
    const autenticado = Boolean(data?.session);
    loginSection.classList.toggle('hidden', autenticado);
    dashboardSection.classList.toggle('hidden', !autenticado);
    logoutBtn.classList.toggle('hidden', !autenticado);
    if (autenticado) {
      await cargarRegistros(client);
    }
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.classList.add('hidden');
    const email = document.getElementById('adminEmail').value.trim();
    const password = document.getElementById('adminPassword').value;
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) {
      loginError.textContent = `Error de acceso: ${error.message}`;
      loginError.classList.remove('hidden');
      return;
    }
    await mostrarSiAutenticado();
  });

  logoutBtn.addEventListener('click', async () => {
    await client.auth.signOut();
    await mostrarSiAutenticado();
  });

  document.getElementById('refreshBtn')?.addEventListener('click', () => cargarRegistros(client));
  document.getElementById('exportExcelBtn')?.addEventListener('click', () => {
    const filtradas = filtroActual === 'todos'
      ? todasLasFilas
      : todasLasFilas.filter((r) => r.estado_pago === filtroActual);
    descargarExcelCsv(filtradas);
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
