import { loadHubConfig } from './utils/configLoader.js';
import { renderProfileHeader } from './components/ProfileHeader.js';
import { renderSocialRow } from './components/SocialRow.js';
import { renderCategoryFilter } from './components/CategoryFilter.js';
import { renderLinkList } from './components/LinkCard.js';
import { mountThemeToggle } from './components/ThemeToggle.js';
import { mountShareButton } from './components/ShareButton.js';

function applySeoMeta(seo = {}) {
  if (seo.title) {
    document.title = seo.title;
    setMetaContent('meta[property="og:title"]', seo.title);
    setMetaContent('meta[name="twitter:title"]', seo.title);
  }
  if (seo.description) {
    setMetaContent('meta[name="description"]', seo.description);
    setMetaContent('meta[property="og:description"]', seo.description);
    setMetaContent('meta[name="twitter:description"]', seo.description);
  }
  if (seo.ogImage) {
    setMetaContent('meta[property="og:image"]', seo.ogImage);
    setMetaContent('meta[name="twitter:image"]', seo.ogImage);
  }
  if (seo.canonicalUrl) {
    setMetaContent('meta[property="og:url"]', seo.canonicalUrl);
  }
}

function setMetaContent(selector, value) {
  const el = document.querySelector(selector);
  if (el) el.setAttribute('content', value);
}

async function initApp() {
  const brandLabelEl = document.getElementById('brand-label');
  const shareRoot = document.getElementById('share-button-root');
  const themeRoot = document.getElementById('theme-toggle-root');
  const profileRoot = document.getElementById('profile-header-root');
  const socialRoot = document.getElementById('social-row-root');
  const filterRoot = document.getElementById('category-filter-root');
  const linksRoot = document.getElementById('links-list-root');
  const footerText = document.getElementById('footer-text');

  mountShareButton(shareRoot);
  mountThemeToggle(themeRoot);

  try {
    const config = await loadHubConfig();
    applySeoMeta(config.seo);

    if (brandLabelEl && config.brandLabel) {
      brandLabelEl.textContent = config.brandLabel;
    }

    renderProfileHeader(profileRoot, config.profile);
    renderSocialRow(socialRoot, config.socials);

    let activeCategory = 'all';

    const updateFilterAndLinks = () => {
      renderCategoryFilter(filterRoot, {
        categories: config.categories || [],
        links: config.links || [],
        activeCategory,
        onSelect: (nextCategory) => {
          activeCategory = nextCategory;
          updateFilterAndLinks();
        },
      });
      renderLinkList(linksRoot, config.links || [], activeCategory);
    };

    updateFilterAndLinks();

    if (footerText) {
      const year = new Date().getFullYear();
      const baseText = config.footer?.text || 'Shaxsiy havolalar markazi';
      footerText.textContent = `© ${year} ${config.profile?.name || ''} — ${baseText}`;
    }
  } catch (error) {
    linksRoot.innerHTML = '';
    const errBox = document.createElement('div');
    errBox.className = 'empty-state';
    errBox.textContent =
      error?.message ||
      'Ma’lumotlarni yuklashda xatolik yuz berdi. Loyihani mahalliy server orqali ishga tushiring.';
    linksRoot.appendChild(errBox);
  }
}

initApp();
