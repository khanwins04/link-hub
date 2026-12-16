import { getIcon } from '../utils/icons.js';

let activeToastTimer = null;

/**
 * Displays a non-intrusive toast notification inside `#toast-root`.
 * @param {string} message
 * @param {{ duration?: number }} [options]
 */
export function showToast(message, { duration = 2600 } = {}) {
  const root = document.getElementById('toast-root');
  if (!root) return;

  if (activeToastTimer) {
    clearTimeout(activeToastTimer);
    activeToastTimer = null;
  }

  root.innerHTML = '';

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');

  const iconWrap = document.createElement('span');
  iconWrap.innerHTML = getIcon('check');

  const text = document.createElement('span');
  text.textContent = message;

  toast.append(iconWrap.firstElementChild, text);
  root.appendChild(toast);

  // Trigger CSS transition on next animation frame
  requestAnimationFrame(() => {
    toast.classList.add('is-visible');
  });

  activeToastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
    setTimeout(() => {
      if (toast.parentNode === root) {
        root.removeChild(toast);
      }
    }, 260);
  }, duration);
}
