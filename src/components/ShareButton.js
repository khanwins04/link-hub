import { getIcon } from '../utils/icons.js';
import { showToast } from './Toast.js';

/**
 * Matnni buferga nusxalaydi (Clipboard API va zaxira DOM usuli bilan).
 * @param {string} text
 * @returns {Promise<boolean>}
 */
async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Quyidagi zaxira usulga o‘tish
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Sahifa havolasini bir bosishda nusxalash tugmasini o‘rnatadi.
 * @param {HTMLElement} container
 */
export function mountShareButton(container) {
  container.innerHTML = '';

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn-pill';
  button.setAttribute('aria-label', 'Sahifa havolasini nusxalash');

  const iconSlot = document.createElement('span');
  iconSlot.className = 'btn-icon';
  iconSlot.innerHTML = getIcon('copy');

  const fullLabel = document.createElement('span');
  fullLabel.className = 'share-label-full';
  fullLabel.textContent = 'Havolani nusxalash';

  const shortLabel = document.createElement('span');
  shortLabel.className = 'share-label-short';
  shortLabel.textContent = 'Nusxalash';

  button.append(iconSlot, fullLabel, shortLabel);

  let resetTimer = null;

  button.addEventListener('click', async () => {
    const pageUrl = window.location.href;
    const copied = await copyToClipboard(pageUrl);

    if (copied) {
      if (resetTimer) clearTimeout(resetTimer);
      iconSlot.innerHTML = getIcon('check');
      fullLabel.textContent = 'Nusxalandi';
      shortLabel.textContent = 'Nusxalandi';
      showToast('Sahifa havolasi buferga nusxalandi!');

      resetTimer = setTimeout(() => {
        iconSlot.innerHTML = getIcon('copy');
        fullLabel.textContent = 'Havolani nusxalash';
        shortLabel.textContent = 'Nusxalash';
      }, 2000);
    } else {
      showToast('Havolani nusxalashda xatolik yuz berdi.');
    }
  });

  container.appendChild(button);
}
