import { APP_CONFIG } from '../config.js';

/**
 * Carga analítica web ligera y respetuosa con la privacidad (Cloudflare Web Analytics, sin cookies)
 * únicamente si se configura `APP_CONFIG.analytics.cloudflareBeaconToken`.
 */
export function initAnalytics() {
  const token = APP_CONFIG?.analytics?.cloudflareBeaconToken?.trim();
  if (!token) return;
  if (document.querySelector('script[data-cf-beacon]')) return;

  const script = document.createElement('script');
  script.defer = true;
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  script.setAttribute('data-cf-beacon', JSON.stringify({ token }));
  document.head.appendChild(script);
}
