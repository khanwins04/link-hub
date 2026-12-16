/**
 * Renders interactive category filter tabs with keyboard arrow navigation.
 * @param {HTMLElement} container
 * @param {{
 *   categories: Array<{ id: string, label: string }>,
 *   links: Array<object>,
 *   activeCategory: string,
 *   onSelect: (categoryId: string) => void
 * }} params
 */
export function renderCategoryFilter(container, { categories = [], links = [], activeCategory, onSelect }) {
  container.innerHTML = '';

  const enabledLinks = links.filter((item) => item.enabled !== false);
  if (categories.length <= 1 || enabledLinks.length === 0) return;

  const tablist = document.createElement('div');
  tablist.className = 'filter-bar';
  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-label', 'Havolalarni toifa bo‘yicha filtrlash');

  const countFor = (catId) =>
    catId === 'all'
      ? enabledLinks.length
      : enabledLinks.filter((item) => item.category === catId).length;

  const buttons = [];

  for (const category of categories) {
    const count = countFor(category.id);
    if (category.id !== 'all' && count === 0) continue;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'filter-tab';
    btn.setAttribute('role', 'tab');
    const isSelected = activeCategory === category.id;
    btn.setAttribute('aria-selected', String(isSelected));
    btn.tabIndex = isSelected ? 0 : -1;

    const labelSpan = document.createElement('span');
    labelSpan.textContent = category.label;

    const countSpan = document.createElement('span');
    countSpan.className = 'filter-count';
    countSpan.textContent = String(count);

    btn.append(labelSpan, countSpan);

    btn.addEventListener('click', () => {
      if (category.id !== activeCategory) {
        onSelect(category.id);
      }
    });

    buttons.push({ btn, id: category.id });
    tablist.appendChild(btn);
  }

  // Accessible left/right/home/end keyboard navigation within tablist
  tablist.addEventListener('keydown', (event) => {
    const currentIndex = buttons.findIndex((item) => item.btn === document.activeElement);
    if (currentIndex === -1) return;

    let nextIndex = null;
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % buttons.length;
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + buttons.length) % buttons.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = buttons.length - 1;

    if (nextIndex !== null) {
      event.preventDefault();
      const target = buttons[nextIndex];
      target.btn.focus();
      onSelect(target.id);
    }
  });

  container.appendChild(tablist);
}
