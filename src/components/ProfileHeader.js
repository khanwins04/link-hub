import { getIcon } from '../utils/icons.js';
import { attachTiltPhysics } from '../utils/tiltPhysics.js';
import { isSafeUrl } from './SocialRow.js';

let clockIntervalId = null;

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatLocalTime(timeZone = 'Asia/Tashkent') {
  try {
    return new Intl.DateTimeFormat('uz-UZ', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '';
  }
}

/**
 * Shisha effektli, jonli vaqt va 3D tiltli Profil kartasini chizadi.
 * @param {HTMLElement} container
 * @param {object} profile
 */
export function renderProfileHeader(container, profile = {}) {
  container.innerHTML = '';
  if (clockIntervalId) {
    clearInterval(clockIntervalId);
    clockIntervalId = null;
  }

  const card = document.createElement('div');
  card.className = 'profile-card';

  const spotlight = document.createElement('div');
  spotlight.className = 'bento-spotlight';
  spotlight.setAttribute('aria-hidden', 'true');
  card.appendChild(spotlight);

  // Avatar + tasdiqlash belgisi
  const avatarWrapper = document.createElement('div');
  avatarWrapper.className = 'avatar-wrapper';

  const avatarInner = document.createElement('div');
  avatarInner.className = 'avatar-inner';

  const initials = profile.initials || getInitials(profile.name);

  const buildFallback = () => {
    const fallback = document.createElement('div');
    fallback.className = 'avatar-fallback';
    fallback.setAttribute('aria-label', `${profile.name || 'Profil'} bosh harflari`);
    fallback.textContent = initials;
    return fallback;
  };

  if (profile.avatarUrl && typeof profile.avatarUrl === 'string') {
    const img = document.createElement('img');
    img.className = 'avatar-img';
    img.src = profile.avatarUrl;
    img.alt = `${profile.name || 'Profil'} surati`;
    img.loading = 'eager';
    img.decoding = 'async';
    img.addEventListener('error', () => {
      avatarInner.innerHTML = '';
      avatarInner.appendChild(buildFallback());
    });
    avatarInner.appendChild(img);
  } else {
    avatarInner.appendChild(buildFallback());
  }

  avatarWrapper.appendChild(avatarInner);

  if (profile.verified) {
    const verified = document.createElement('span');
    verified.className = 'verified-badge';
    verified.title = 'Tasdiqlangan profil';
    verified.setAttribute('aria-label', 'Tasdiqlangan profil');
    verified.innerHTML = getIcon('check');
    avatarWrapper.appendChild(verified);
  }

  card.appendChild(avatarWrapper);

  // Mavjudlik holati
  if (profile.availability && profile.availability.label) {
    const badge = document.createElement('div');
    badge.className = 'status-badge';
    if (profile.availability.active !== false) {
      const dot = document.createElement('span');
      dot.className = 'status-dot';
      dot.setAttribute('aria-hidden', 'true');
      badge.appendChild(dot);
    }
    const label = document.createElement('span');
    label.textContent = profile.availability.label;
    badge.appendChild(label);
    card.appendChild(badge);
  }

  // Ism-sharif
  const nameEl = document.createElement('h1');
  nameEl.className = 'profile-name';
  nameEl.textContent = profile.name || 'Shaxsiy sahifa';
  card.appendChild(nameEl);

  // Kasbiy sarlavha
  if (profile.headline) {
    const headlineEl = document.createElement('p');
    headlineEl.className = 'profile-headline';
    headlineEl.textContent = profile.headline;
    card.appendChild(headlineEl);
  }

  // Qisqa tavsif
  if (profile.bio) {
    const bioEl = document.createElement('p');
    bioEl.className = 'profile-bio';
    bioEl.textContent = profile.bio;
    card.appendChild(bioEl);
  }

  // Joylashuv, taxallus va jonli mahalliy vaqt
  const tz = profile.timezone || 'Asia/Tashkent';
  const currentTime = formatLocalTime(tz);

  if (profile.location || profile.handle || currentTime) {
    const metaRow = document.createElement('div');
    metaRow.className = 'profile-meta-row';

    if (profile.location) {
      const locItem = document.createElement('span');
      locItem.className = 'profile-meta-item';
      locItem.innerHTML = getIcon('mapPin');
      const locText = document.createElement('span');
      locText.textContent = profile.location;
      locItem.appendChild(locText);
      metaRow.appendChild(locItem);
    }

    if (currentTime) {
      const clockItem = document.createElement('span');
      clockItem.className = 'profile-meta-item';
      clockItem.innerHTML = getIcon('clock');
      const clockText = document.createElement('span');
      clockText.textContent = `Mahalliy vaqt: ${currentTime}`;
      clockItem.appendChild(clockText);
      metaRow.appendChild(clockItem);

      clockIntervalId = setInterval(() => {
        const updated = formatLocalTime(tz);
        if (updated) clockText.textContent = `Mahalliy vaqt: ${updated}`;
      }, 30000);
    }

    if (profile.handle) {
      const handleItem = document.createElement('span');
      handleItem.className = 'profile-meta-item';
      handleItem.textContent = profile.handle;
      metaRow.appendChild(handleItem);
    }

    card.appendChild(metaRow);
  }

  // Ishonch ko‘rsatkichlari
  if (Array.isArray(profile.highlights) && profile.highlights.length > 0) {
    const grid = document.createElement('div');
    grid.className = 'profile-highlights';

    for (const item of profile.highlights.slice(0, 3)) {
      const cell = document.createElement('div');
      cell.className = 'highlight-item';

      const val = document.createElement('span');
      val.className = 'highlight-value';
      val.textContent = item.value;

      const lbl = document.createElement('span');
      lbl.className = 'highlight-label';
      lbl.textContent = item.label;

      cell.append(val, lbl);
      grid.appendChild(cell);
    }

    card.appendChild(grid);
  }

  // Yumshoq asosiy harakat tugmasi
  if (profile.primaryAction && isSafeUrl(profile.primaryAction.url)) {
    const ctaWrap = document.createElement('div');
    ctaWrap.className = 'profile-cta-wrap';

    const cta = document.createElement('a');
    cta.className = 'btn-cta-primary';
    cta.href = profile.primaryAction.url;

    const isMailOrTel =
      profile.primaryAction.url.startsWith('mailto:') ||
      profile.primaryAction.url.startsWith('tel:');
    if (!isMailOrTel) {
      cta.target = '_blank';
      cta.rel = 'noopener noreferrer';
    }

    const iconEl = document.createElement('span');
    iconEl.className = 'btn-icon';
    iconEl.innerHTML = getIcon(profile.primaryAction.icon || 'calendar');

    const textEl = document.createElement('span');
    textEl.textContent = profile.primaryAction.label;

    const arrowEl = document.createElement('span');
    arrowEl.className = 'btn-icon';
    arrowEl.innerHTML = getIcon('externalArrow');

    cta.append(iconEl, textEl, arrowEl);
    ctaWrap.appendChild(cta);
    card.appendChild(ctaWrap);
  }

  attachTiltPhysics(card, { maxTilt: 3.5, lift: -2, scale: 1.005 });
  container.appendChild(card);
}
