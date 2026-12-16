import { getIcon } from '../utils/icons.js';

/**
 * Havola sxemasini XSS va xavfli protokollardan tekshiradi.
 * @param {string} url
 * @returns {boolean}
 */
export function isSafeUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('./') || trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(parsed.protocol);
  } catch {
    return false;
  }
}

/**
 * Bento uslubidagi tezkor ijtimoiy tarmoq katakchalarini chizadi.
 * @param {HTMLElement} container
 * @param {Array<object>} socials
 */
export function renderSocialRow(container, socials = []) {
  container.innerHTML = '';

  const validSocials = socials.filter((item) => isSafeUrl(item.url));
  if (validSocials.length === 0) return;

  const nav = document.createElement('nav');
  nav.className = 'social-row';
  nav.setAttribute('aria-label', 'Ijtimoiy tarmoqlar');

  for (const item of validSocials) {
    const anchor = document.createElement('a');
    anchor.className = 'social-link';
    anchor.href = item.url;
    anchor.setAttribute('aria-label', item.label || item.platform);
    anchor.title = item.label || item.platform;

    if (item.brandColor) {
      anchor.style.setProperty('--social-accent', item.brandColor);
    }

    if (!item.url.startsWith('mailto:') && !item.url.startsWith('tel:')) {
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
    }

    anchor.innerHTML = getIcon(item.icon);
    nav.appendChild(anchor);
  }

  container.appendChild(nav);
}
