import { getIcon } from '../utils/icons.js';

const STORAGE_KEY = 'linkhub_theme_preference';

const MODES = [
  { id: 'system', label: 'Tizim mavzusi (Avto)', icon: 'monitor' },
  { id: 'light', label: 'Yorug‘ rejim', icon: 'sun' },
  { id: 'dark', label: 'Qorong‘i rejim', icon: 'moon' },
];

function getSavedPreference() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'system';
}

function applyTheme(preference) {
  const systemDark =
    window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const resolved = preference === 'system' ? (systemDark ? 'dark' : 'light') : preference;
  document.documentElement.setAttribute('data-theme', resolved);
  document.documentElement.setAttribute('data-theme-pref', preference);
}

/**
 * Renders a 3-mode theme switcher (System / Light / Dark) with persistent preference.
 * @param {HTMLElement} container
 */
export function mountThemeToggle(container) {
  let currentPref = getSavedPreference();
  applyTheme(currentPref);

  const wrapper = document.createElement('div');
  wrapper.className = 'theme-switcher';
  wrapper.setAttribute('role', 'group');
  wrapper.setAttribute('aria-label', 'Mavzu rejimi');

  const buttons = new Map();

  const syncPressedState = () => {
    for (const [id, btn] of buttons.entries()) {
      btn.setAttribute('aria-pressed', String(id === currentPref));
    }
  };

  for (const mode of MODES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'theme-btn';
    btn.title = mode.label;
    btn.setAttribute('aria-label', mode.label);
    btn.innerHTML = getIcon(mode.icon);

    btn.addEventListener('click', () => {
      currentPref = mode.id;
      try {
        localStorage.setItem(STORAGE_KEY, currentPref);
      } catch {
        // Ignore storage errors
      }
      applyTheme(currentPref);
      syncPressedState();
    });

    buttons.set(mode.id, btn);
    wrapper.appendChild(btn);
  }

  syncPressedState();

  // Keep system mode synchronized with OS theme changes
  if (window.matchMedia) {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemChange = () => {
      if (currentPref === 'system') {
        applyTheme('system');
      }
    };
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleSystemChange);
    } else if (typeof mediaQuery.addListener === 'function') {
      mediaQuery.addListener(handleSystemChange);
    }
  }

  container.innerHTML = '';
  container.appendChild(wrapper);
}
