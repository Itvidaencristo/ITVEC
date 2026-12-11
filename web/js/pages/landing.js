import { DOCENTES, PENSUM_SEMESTRES } from '../data/pensum-data.js';
import { initContentProtection } from '../services/protect.js';

function initNavToggle() {
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  if (!toggle || !links) return;

  toggle.addEventListener('click', () => {
    const isOpen = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  links.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && links.classList.contains('open')) {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.focus();
    }
  });

  document.addEventListener('click', (e) => {
    if (links.classList.contains('open') && !e.target.closest('.site-header')) {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
}

function renderDocentes() {
  const container = document.getElementById('docentesGrid');
  if (!container) return;

  container.innerHTML = DOCENTES.map(
    (d) => `
    <article class="card teacher-card">
      <div class="teacher-head">
        <div class="avatar-placeholder" aria-hidden="true">${d.iniciales}</div>
        <div>
          <h3>${d.nombre}</h3>
          <div class="teacher-role">${d.cargo}</div>
        </div>
      </div>
      <p>${d.resumen}</p>
    </article>
  `
  ).join('');
}

function renderPensum() {
  const tabsEl = document.getElementById('pensumTabs');
  const contentEl = document.getElementById('pensumContent');
  if (!tabsEl || !contentEl) return;

  // Mostrar Sexto Semestre por defecto (cohorte activa 2027)
  let activeSemestre = 6;

  function draw() {
    tabsEl.innerHTML = PENSUM_SEMESTRES.map(
      (s) => `
      <button
        type="button"
        role="tab"
        aria-selected="${s.semestre === activeSemestre}"
        aria-controls="pensumContent"
        class="tab-btn ${s.semestre === activeSemestre ? 'active' : ''}"
        data-semestre="${s.semestre}"
      >
        ${s.titulo}${s.activo2027 ? ' ★' : ''}
      </button>
    `
    ).join('');

    const current = PENSUM_SEMESTRES.find((s) => s.semestre === activeSemestre);
    if (!current) return;

    const badge = current.activo2027
      ? '<span class="badge-active-cohort">Inscripciones abiertas Feb 2027</span>'
      : '';

    contentEl.innerHTML = `
      <h3 style="margin-bottom: 1rem; color: var(--color-primary);">
        ${current.titulo} ${badge}
      </h3>
      <div class="pensum-table-wrap">
        <table class="pensum-table">
          <thead>
            <tr>
              <th>División</th>
              <th>Materia</th>
              <th>Intensidad horaria</th>
            </tr>
          </thead>
          <tbody>
            ${current.materias
              .map(
                (m) => `
              <tr>
                <td><strong>${m.division}</strong></td>
                <td>${m.nombre}</td>
                <td>${m.horas} horas</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
      <div class="grid-2">
        ${current.materias
          .map(
            (m) => `
          <div class="card">
            <h3>${m.nombre}</h3>
            <p>${m.descripcion}</p>
          </div>
        `
          )
          .join('')}
      </div>
    `;

    tabsEl.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSemestre = Number(btn.dataset.semestre);
        draw();
      });
    });
  }

  draw();
}

document.addEventListener('DOMContentLoaded', () => {
  initContentProtection();
  initNavToggle();
  renderDocentes();
  renderPensum();
});
