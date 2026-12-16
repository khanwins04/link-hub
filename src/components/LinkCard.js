import { getIcon } from '../utils/icons.js';
import { attachTiltPhysics } from '../utils/tiltPhysics.js';
import { isSafeUrl } from './SocialRow.js';

/**
 * Karta turi (`visual`) ga mos mini-vizual Bento kompozitsiyani yaratadi.
 * @param {string} visual
 * @returns {HTMLElement|null}
 */
function buildBentoVisual(visual) {
  if (!visual) return null;

  const box = document.createElement('div');
  box.className = 'bento-visual';
  box.setAttribute('aria-hidden', 'true');

  if (visual === 'portfolio') {
    box.classList.add('vis-portfolio');
    box.innerHTML = `
      <div class="vis-browser-bar">
        <span class="vis-dot"></span>
        <span class="vis-dot"></span>
        <span class="vis-dot"></span>
      </div>
      <div class="vis-browser-cards">
        <div class="vis-mock-block">
          <div class="vis-line"></div>
          <div class="vis-line vis-line--muted"></div>
        </div>
        <div class="vis-mock-block">
          <div class="vis-line" style="width: 75%"></div>
          <div class="vis-line vis-line--muted" style="width: 48%"></div>
        </div>
      </div>
    `;
    return box;
  }

  if (visual === 'calendar') {
    box.classList.add('vis-calendar');
    box.innerHTML = `
      <div class="vis-slot">10:30</div>
      <div class="vis-slot vis-slot--active">14:00</div>
      <div class="vis-slot">16:30</div>
    `;
    return box;
  }

  if (visual === 'code') {
    box.classList.add('vis-heatmap');
    const levels = [1, 2, 3, 2, 1, 3, 2, 2, 3, 1, 2, 3, 3, 2];
    box.innerHTML = levels
      .map((lv) => `<span class="vis-cell${lv > 1 ? ` vis-cell--l${lv}` : ''}"></span>`)
      .join('');
    return box;
  }

  if (visual === 'layers') {
    box.classList.add('vis-stack');
    const chips = ['Auth va JWT', 'REST API', 'MongoDB', 'UI Tizimi', 'Tezkor kesh'];
    box.innerHTML = chips.map((c) => `<span class="vis-chip">${c}</span>`).join('');
    return box;
  }

  return null;
}

/**
 * 3D Tilt va shisha effektli Bento havola kartasini yaratadi.
 * @param {object} link
 * @param {number} index
 * @param {boolean} forceWide
 * @returns {HTMLAnchorElement|null}
 */
export function createLinkCard(link, index = 0, forceWide = false) {
  if (!isSafeUrl(link.url)) return null;

  const isWide = forceWide || link.bento === 'wide';

  const card = document.createElement('a');
  card.className = `bento-card${isWide ? ' bento-card--wide' : ''}${
    link.featured ? ' bento-card--featured' : ''
  }`;
  card.href = link.url;
  card.style.setProperty('--stagger', String(index));

  if (link.accentColor) {
    card.style.setProperty('--card-accent', link.accentColor);
  }

  const isMailOrTel = link.url.startsWith('mailto:') || link.url.startsWith('tel:');
  if (!isMailOrTel) {
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
  }

  // Kursor yorug‘ligi va shisha yaltirashi qatlamlari
  const spotlight = document.createElement('div');
  spotlight.className = 'bento-spotlight';
  spotlight.setAttribute('aria-hidden', 'true');

  const glare = document.createElement('div');
  glare.className = 'bento-glare';
  glare.setAttribute('aria-hidden', 'true');

  card.append(spotlight, glare);

  // Yuqori qator: Ikonka + Teg + Tashqi havola o‘qi (↗)
  const top = document.createElement('div');
  top.className = 'bento-top';

  const topLeft = document.createElement('div');
  topLeft.className = 'bento-top-left';

  const iconBox = document.createElement('div');
  iconBox.className = 'bento-icon';
  iconBox.setAttribute('aria-hidden', 'true');
  iconBox.innerHTML = getIcon(link.icon);
  topLeft.appendChild(iconBox);

  if (link.tag) {
    const tag = document.createElement('span');
    tag.className = 'bento-tag';
    tag.textContent = link.tag;
    topLeft.appendChild(tag);
  }

  const arrow = document.createElement('span');
  arrow.className = 'bento-arrow';
  arrow.setAttribute('aria-hidden', 'true');
  arrow.innerHTML = getIcon('externalArrow');

  top.append(topLeft, arrow);
  card.appendChild(top);

  // O‘rta qism: Matn + (agar mavjud bo‘lsa) Bento mini-vizual
  const contentWrap = document.createElement('div');
  contentWrap.className = 'bento-content-wrap';

  const textBlock = document.createElement('div');
  textBlock.className = 'bento-text';

  const title = document.createElement('h2');
  title.className = 'bento-title';
  title.textContent = link.title;
  textBlock.appendChild(title);

  if (link.description) {
    const desc = document.createElement('p');
    desc.className = 'bento-desc';
    desc.textContent = link.description;
    textBlock.appendChild(desc);
  }

  contentWrap.appendChild(textBlock);

  const visualEl = buildBentoVisual(link.visual);
  if (visualEl) {
    contentWrap.appendChild(visualEl);
  }

  card.appendChild(contentWrap);

  // Pastki qator: Meta ma’lumot
  if (link.metaBadge) {
    const metaFoot = document.createElement('div');
    metaFoot.className = 'bento-meta-foot';

    const dot = document.createElement('span');
    dot.className = 'bento-meta-dot';
    dot.setAttribute('aria-hidden', 'true');

    const metaText = document.createElement('span');
    metaText.textContent = link.metaBadge;

    metaFoot.append(dot, metaText);
    card.appendChild(metaFoot);
  }

  attachTiltPhysics(card, {
    maxTilt: isWide ? 4.5 : 7,
    lift: -4,
    scale: 1.012,
  });

  return card;
}

/**
 * Havolalarni mutanosib Bento panjarasida bo‘sh kataklarsiz chizadi.
 * @param {HTMLElement} container
 * @param {Array<object>} links
 * @param {string} activeCategory
 */
export function renderLinkList(container, links = [], activeCategory = 'all') {
  container.innerHTML = '';

  const enabledLinks = links.filter((item) => item.enabled !== false && isSafeUrl(item.url));
  const filtered =
    activeCategory === 'all'
      ? enabledLinks
      : enabledLinks.filter((item) => item.category === activeCategory);

  const grid = document.createElement('div');
  grid.className = 'bento-grid';

  if (filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = 'Ushbu toifada hozircha havolalar mavjud emas.';
    grid.appendChild(empty);
    container.appendChild(grid);
    return;
  }

  // Filtrlanganda toq qolgan kataklarni avtomatik kengaytirib mutanosiblikni saqlash
  const isFiltered = activeCategory !== 'all';
  const oddFiltered = isFiltered && filtered.length % 2 === 1;

  filtered.forEach((item, index) => {
    const forceWide = isFiltered && (filtered.length === 1 || (oddFiltered && index === 0));
    const card = createLinkCard(item, index, forceWide);
    if (card) grid.appendChild(card);
  });

  container.appendChild(grid);
}
