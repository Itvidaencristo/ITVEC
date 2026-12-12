import { APP_CONFIG } from '../config.js';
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
    <article class="card teacher-card reveal">
      <div class="teacher-head">
        ${
          d.foto
            ? `<img src="${d.foto}" alt="Foto de ${d.nombre}" class="teacher-avatar" style="object-position: ${d.posicionFoto || 'center 20%'};" loading="lazy" width="68" height="68" />`
            : `<div class="avatar-placeholder" aria-hidden="true">${d.iniciales}</div>`
        }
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

function initCountdown() {
  const el = document.getElementById('countdownHero');
  if (!el) return;
  const cierreIso = APP_CONFIG?.instituto?.cohorteActiva?.cierreMatriculas || '2027-02-10';
  const cierre = new Date(`${cierreIso}T23:59:59-05:00`);
  const ahora = new Date();
  const diffDias = Math.ceil((cierre.getTime() - ahora.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDias > 1) {
    el.textContent = `Faltan ${diffDias} días para el cierre de matrículas con descuento`;
    el.classList.remove('hidden');
  } else if (diffDias === 1) {
    el.textContent = '¡Último día para matricularte con hasta 30% de descuento!';
    el.classList.remove('hidden');
  }
}

function initScrollSpy() {
  const navLinks = Array.from(document.querySelectorAll('#navLinks a[href^="#"]'));
  if (navLinks.length === 0) return;
  const sections = navLinks
    .map((link) => ({ link, section: document.querySelector(link.getAttribute('href')) }))
    .filter((item) => item.section);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.remove('active-section'));
        const match = sections.find((s) => s.section === entry.target);
        if (match) match.link.classList.add('active-section');
      });
    },
    { rootMargin: '-35% 0px -55% 0px' }
  );

  sections.forEach(({ section }) => observer.observe(section));
}

function initRevealAnimations() {
  const items = document.querySelectorAll('.reveal');
  if (items.length === 0) return;
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('visible'));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  items.forEach((el) => observer.observe(el));
}

function initBackToTop() {
  const btn = document.getElementById('backToTopBtn');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 500);
  }, { passive: true });
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initContentProtection();
  initNavToggle();
  renderDocentes();
  renderPensum();
  initCountdown();
  initScrollSpy();
  initRevealAnimations();
  initBackToTop();
});
