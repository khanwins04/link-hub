/**
 * Fizik inersiyali 3D Tilt va kursor ortidan yuruvchi yorug‘lik (spotlight) moduli.
 * Sensorli qurilmalar va `prefers-reduced-motion` rejimini hurmat qiladi.
 */

function canUseTilt() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  return !reduced && finePointer;
}

/**
 * Elementga silliq 3D tilt va radial yorug‘lik kuzatuvini biriktiradi.
 * @param {HTMLElement} element
 * @param {{ maxTilt?: number, lift?: number, scale?: number }} [options]
 */
export function attachTiltPhysics(element, { maxTilt = 7, lift = -4, scale = 1.012 } = {}) {
  if (!element || !canUseTilt()) return;

  let targetRx = 0;
  let targetRy = 0;
  let targetTy = 0;
  let targetScale = 1;

  let currentRx = 0;
  let currentRy = 0;
  let currentTy = 0;
  let currentScale = 1;

  let rafId = null;
  let hovering = false;

  const step = () => {
    const ease = hovering ? 0.16 : 0.11;
    currentRx += (targetRx - currentRx) * ease;
    currentRy += (targetRy - currentRy) * ease;
    currentTy += (targetTy - currentTy) * ease;
    currentScale += (targetScale - currentScale) * ease;

    element.style.setProperty('--rx', `${currentRx.toFixed(2)}deg`);
    element.style.setProperty('--ry', `${currentRy.toFixed(2)}deg`);
    element.style.setProperty('--ty', `${currentTy.toFixed(2)}px`);
    element.style.setProperty('--sc', currentScale.toFixed(4));

    const settled =
      !hovering &&
      Math.abs(currentRx) < 0.03 &&
      Math.abs(currentRy) < 0.03 &&
      Math.abs(currentTy) < 0.05 &&
      Math.abs(currentScale - 1) < 0.0005;

    if (settled) {
      element.style.setProperty('--rx', '0deg');
      element.style.setProperty('--ry', '0deg');
      element.style.setProperty('--ty', '0px');
      element.style.setProperty('--sc', '1');
      rafId = null;
      return;
    }

    rafId = requestAnimationFrame(step);
  };

  const ensureRunning = () => {
    if (rafId === null) {
      rafId = requestAnimationFrame(step);
    }
  };

  element.addEventListener('pointermove', (event) => {
    const rect = element.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
    const py = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1);

    hovering = true;
    targetRx = (0.5 - py) * maxTilt * 2;
    targetRy = (px - 0.5) * maxTilt * 2;
    targetTy = lift;
    targetScale = scale;

    element.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    element.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    element.style.setProperty('--gx', `${((px - 0.5) * 65).toFixed(1)}%`);

    ensureRunning();
  });

  element.addEventListener('pointerleave', () => {
    hovering = false;
    targetRx = 0;
    targetRy = 0;
    targetTy = 0;
    targetScale = 1;
    ensureRunning();
  });
}
