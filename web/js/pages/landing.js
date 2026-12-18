import { APP_CONFIG } from '../config.js';
import { DOCENTES, PENSUM_SEMESTRES } from '../data/pensum-data.js?v=23';
import { initContentProtection } from '../services/protect.js';
import { initAnalytics } from '../services/analytics.js';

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
            ? `<img src="${d.foto}" alt="Foto de ${d.nombre}" class="teacher-avatar" style="object-position: ${d.posicionFoto || 'center 20%'};" loading="lazy" decoding="async" width="68" height="68" />`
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

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function renderPensum() {
  const tabsEl = document.getElementById('pensumTabs');
  const contentEl = document.getElementById('pensumContent');
  const searchInput = document.getElementById('pensumSearch');
  const searchClearBtn = document.getElementById('pensumSearchClear');
  if (!tabsEl || !contentEl) return;

  // Mostrar Sexto Semestre por defecto (cohorte activa 2027)
  let activeSemestre = 6;
  let searchTerm = '';

  function drawSearchResults() {
    const query = normalizeText(searchTerm.trim());
    const matches = [];
    PENSUM_SEMESTRES.forEach((s) => {
      s.materias.forEach((m) => {
        const haystack = normalizeText(`${m.nombre} ${m.division} ${m.descripcion} ${s.titulo}`);
        if (haystack.includes(query)) {
          matches.push({ semestre: s.titulo, activo2027: s.activo2027, ...m });
        }
      });
    });

    tabsEl.classList.add('hidden');

    if (matches.length === 0) {
      contentEl.innerHTML = `
        <div class="alert-box info">
          No encontramos materias que coincidan con <strong>"${searchTerm.trim().replace(/</g, '&lt;')}"</strong>.
          Intenta con otra palabra clave (por ejemplo: <em>Biblia</em>, <em>Teología</em>, <em>Evangelismo</em> o <em>Liderazgo</em>).
        </div>
      `;
      return;
    }

    contentEl.innerHTML = `
      <p class="pensum-search-meta">
        Mostrando <strong>${matches.length}</strong> ${matches.length === 1 ? 'materia encontrada' : 'materias encontradas'} en el plan de estudios:
      </p>
      <div class="grid-2">
        ${matches
          .map(
            (m) => `
          <div class="card">
            <div class="section-eyebrow" style="margin-bottom: 0.35rem;">
              ${m.semestre} · ${m.division} · ${m.horas} horas${m.activo2027 ? ' ★' : ''}
            </div>
            <h3>${m.nombre}</h3>
            <p>${m.descripcion}</p>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  }

  function draw() {
    if (searchTerm.trim()) {
      drawSearchResults();
      return;
    }

    tabsEl.classList.remove('hidden');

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

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      searchTerm = searchInput.value;
      if (searchClearBtn) {
        searchClearBtn.classList.toggle('hidden', !searchTerm.trim());
      }
      draw();
    });
  }

  if (searchClearBtn && searchInput) {
    searchClearBtn.addEventListener('click', () => {
      searchTerm = '';
      searchInput.value = '';
      searchClearBtn.classList.add('hidden');
      draw();
      searchInput.focus();
    });
  }

  draw();
}

function initCopyButtons() {
  document.querySelectorAll('.btn-copy[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy') || '';
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        const original = btn.textContent;
        btn.textContent = '¡Copiado!';
        setTimeout(() => {
          btn.textContent = original;
        }, 1800);
      } catch {
        // Si el navegador bloquea clipboard API, el usuario igual puede seleccionar y copiar el texto
      }
    });
  });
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
  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const targetsSelector = [
    '.hero-grid > div',
    '.hero-card',
    '.stats-strip .stat-item',
    'main > section:not(.hero) .section-header',
    'main > section:not(.hero) .card',
    'main > section:not(.hero) .alert-box',
    'main > section:not(.hero) .steps-box',
    'main > section:not(.hero) .step-card',
    'main > section:not(.hero) .pensum-table-wrap',
    'main > section:not(.hero) .faq-item',
    '.site-footer .footer-grid',
  ].join(', ');

  if (!('IntersectionObserver' in window) || prefersReduced) {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'));
    return;
  }

  // Marcar cada bloque individual (de arriba a abajo) para que flote al entrar a la vista
  document.querySelectorAll(targetsSelector).forEach((el) => {
    el.classList.add('reveal');
  });

  // Retraso escalonado dentro de cada cuadrícula o lista
  document.querySelectorAll('.hero-grid, .stats-grid, .grid-2, .grid-3, .steps-grid, .faq-list').forEach((grid) => {
    Array.from(grid.children).forEach((child, idx) => {
      if (child.classList.contains('reveal')) {
        child.style.transitionDelay = `${Math.min(idx * 90, 320)}ms`;
      }
    });
  });

  const items = Array.from(document.querySelectorAll('.reveal'));
  if (items.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        } else {
          // Si salió por arriba, al subir entrará flotando hacia abajo (.from-top)
          entry.target.classList.toggle('from-top', entry.boundingClientRect.top < 0);
          entry.target.classList.remove('visible');
        }
      });
    },
    { threshold: 0.08, rootMargin: '-20px 0px -20px 0px' }
  );

  // Esperar un frame para que el navegador pinte el estado inicial antes de animar
  requestAnimationFrame(() => {
    items.forEach((el) => observer.observe(el));
  });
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

function initVideoPlaybackSync() {
  const videos = Array.from(document.querySelectorAll('video.video-player'));
  if (videos.length === 0) return;
  const INTRO_SECONDS = 5;

  videos.forEach((video) => {
    const frame = video.closest('.video-frame');
    const banner = frame?.querySelector('.video-speaker-banner');

    const updateBannerVisibility = () => {
      if (!banner) return;
      const show = video.paused ? video.currentTime <= INTRO_SECONDS : video.currentTime <= INTRO_SECONDS;
      banner.classList.toggle('show-intro', show);
    };

    video.addEventListener('play', () => {
      frame?.classList.add('is-playing');
      updateBannerVisibility();
      videos.forEach((other) => {
        if (other !== video && !other.paused) {
          other.pause();
        }
      });
    });

    video.addEventListener('timeupdate', updateBannerVisibility);
    video.addEventListener('seeked', updateBannerVisibility);
    video.addEventListener('pause', () => {
      frame?.classList.remove('is-playing');
      updateBannerVisibility();
    });
    video.addEventListener('ended', () => {
      frame?.classList.remove('is-playing');
      banner?.classList.add('show-intro');
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initAnalytics();
  initContentProtection();
  initNavToggle();
  renderDocentes();
  renderPensum();
  initCopyButtons();
  initVideoPlaybackSync();
  initCountdown();
  initScrollSpy();
  initRevealAnimations();
  initBackToTop();
});
