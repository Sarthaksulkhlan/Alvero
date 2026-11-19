import {
  BRAND_INFO,
  CHAPTERS,
  SERVICES,
  IMPACT_STATS,
  computeDashProgress,
  getActiveChapterIndex,
  filterPortfolioItems
} from './alvero-logic.js';

const SERVICE_ICONS = {
  orbit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><ellipse cx="12" cy="12" rx="9" ry="4.2" transform="rotate(-24 12 12)"/><circle cx="18.2" cy="8.4" r="1.2" fill="currentColor" stroke="none"/></svg>`,
  compass: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="15.5 8.5 13.6 13.6 8.5 15.5 10.4 10.4 15.5 8.5"/></svg>`,
  play: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="3.5" width="12" height="17" rx="2.5"/><polygon points="10.5 9.2 15.2 12 10.5 14.8 10.5 9.2" fill="currentColor" stroke="none"/></svg>`,
  spark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3z"/></svg>`,
  frame: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><circle cx="12" cy="10" r="2.2"/><path d="M8.5 16.5a3.8 3.8 0 0 1 7 0"/></svg>`,
  network: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="6" r="2.4"/><circle cx="6" cy="17" r="2.2"/><circle cx="18" cy="17" r="2.2"/><path d="M10.8 8.1L7.1 15M13.2 8.1L16.9 15M8.2 17h7.6"/></svg>`,
  pulse: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 17l5.2-5.4 3.5 3.4L20 7.5"/><path d="M15.5 7.5H20V12"/></svg>`
};

export function splitTitlesIntoChars() {
  const titles = document.querySelectorAll('.slide-title');
  titles.forEach((title) => {
    if (title.dataset.splitDone === 'true') return;
    const fragment = document.createDocumentFragment();
    let delayCounter = 0;
    const lines = title.innerHTML.split(/<br\s*\/?>/i);
    lines.forEach((line, index) => {
      if (index) fragment.append(document.createElement('br'));
      const lineWrap = document.createElement('span');
      lineWrap.className = 'char';
      lineWrap.style.transitionDelay = `${Math.min(delayCounter * 0.028, 0.52).toFixed(3)}s`;
      const template = document.createElement('template');
      template.innerHTML = line;
      lineWrap.append(template.content);
      fragment.append(lineWrap);
      delayCounter += [...line.replace(/<[^>]*>/g, '')].filter((character) => !/\s/.test(character)).length;
    });
    title.replaceChildren(fragment);
    title.dataset.splitDone = 'true';
  });
}

function renderServicesGrid() {
  const container = document.getElementById('services-grid');
  if (!container) return;

  container.innerHTML =
    SERVICES.map(
      (service) => `
      <article class="service-card" tabindex="0">
        <div class="service-card-top">
          <span class="service-icon-ring" aria-hidden="true">${String(service.number).padStart(2, '0')}</span>
          <span class="service-num">${service.number}</span>
        </div>
        <div class="service-tag">${service.tag}</div>
        <h3 class="service-title">${service.title}</h3>
        <p class="service-summary">${service.summary}</p>
      </article>
    `
    ).join('') +
    `
      <a href="#slide-4" class="service-card service-card--cta" data-chapter-index="3">
        <div class="service-card-top">
          <div class="service-icon-ring" aria-hidden="true">→</div>
          <span class="service-num">08</span>
        </div>
        <div class="service-tag">Next Chapter</div>
        <h3 class="service-title">Explore Brands &amp; Reels</h3>
        <p class="service-summary">See how these capabilities translate into real client growth and organic reel reach.</p>
      </a>
    `;
}

function renderImpactStats() {
  const container = document.getElementById('impact-stats');
  if (!container) return;

  container.innerHTML = IMPACT_STATS.map(
    (stat, idx) => `
      <div class="impact-stat-card">
        <div class="impact-stat-index">0${idx + 1}</div>
        <div class="impact-stat-value" data-impact-value data-target-value="${stat.value}">${stat.value}</div>
        <div class="impact-stat-label">${stat.label}</div>
        <div class="impact-stat-note">${stat.note}</div>
      </div>
    `
  ).join('');
}

function renderCaseStudy(item) {
  if (!item.caseStudy) return '';
  const details = [
    ['Objective', item.caseStudy.objective],
    ['Strategy', item.caseStudy.strategy],
    ['Creative', item.caseStudy.creative],
    ['Reported result', `${item.metric.replace(' Views', '')} organic views`]
  ];
  return `<div class="portfolio-case-study"><div class="portfolio-case-grid">${details.map(([label, value], index) => `
    <div class="portfolio-case-point ${index === 3 ? 'is-result' : ''}"><span>${label}</span><p>${value}</p></div>
  `).join('')}</div><p class="portfolio-case-source">Approach summarized from supplied portfolio notes; views are portfolio-reported.</p></div>`;
}

function renderPortfolioDeck(filterKey = 'all') {
  const deckEl = document.getElementById('portfolio-deck');
  const accordionEl = document.getElementById('portfolio-accordion');
  const items = filterPortfolioItems(filterKey);

  if (deckEl) {
    deckEl.innerHTML = items
      .map((item, index) => {
        const expanded = index === 0 ? 'is-expanded' : '';
        const mediaHtml = item.image
          ? `<img src="${item.image}" alt="${item.brand} — ${item.tagline}">`
          : `<div class="portfolio-monogram-plate" style="--item-accent: ${item.accent}">
               <span class="portfolio-monogram-glyph">${item.monogram}</span>
               <span class="portfolio-monogram-caption">${item.tagline}</span>
             </div>`;

        const serviceListHtml = item.services
          .map((srv) => `<span class="portfolio-service-item">${srv}</span>`)
          .join('');

        return `
          <article
            class="portfolio-panel ${expanded}"
            data-portfolio-id="${item.id}"
            tabindex="0"
            role="button"
            aria-expanded="${index === 0 ? 'true' : 'false'}"
            aria-label="${item.brand} — ${item.category}"
          >
            <div class="portfolio-panel-bg">
              ${mediaHtml}
              <div class="portfolio-panel-scrim"></div>
            </div>
            <div class="portfolio-panel-collapsed-rail">
              <span class="portfolio-rail-index">0${index + 1}</span>
              <span class="portfolio-rail-brand">${item.brand}</span>
              <span class="portfolio-rail-metric">${item.metric}</span>
            </div>
            <div class="portfolio-panel-content">
              <div class="portfolio-meta-row">
                <span class="portfolio-auth-badge" data-auth="${item.authenticityType}">${item.authenticity}</span>
                <span class="portfolio-metric-chip">${item.metric}</span>
              </div>
              <h3 class="portfolio-brand-name">${item.brand}</h3>
              <p class="portfolio-category">${item.category} · ${item.tagline}</p>
              <p class="portfolio-description">${item.description}</p>
              ${renderCaseStudy(item)}
              <div class="portfolio-services-list">
                ${serviceListHtml}
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    const panels = Array.from(deckEl.querySelectorAll('.portfolio-panel'));
    const activatePanel = (targetPanel) => {
      panels.forEach((panel) => {
        const active = panel === targetPanel;
        panel.classList.toggle('is-expanded', active);
        panel.setAttribute('aria-expanded', active ? 'true' : 'false');
      });
    };

    panels.forEach((panel) => {
      panel.addEventListener('mouseenter', () => activatePanel(panel));
      panel.addEventListener('focus', () => activatePanel(panel));
      panel.addEventListener('click', () => activatePanel(panel));
      panel.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activatePanel(panel);
        }
      });
    });
  }

  if (accordionEl) {
    accordionEl.innerHTML = items
      .map((item, index) => {
        const isOpen = index === 0;
        const thumbHtml = item.image
          ? `<div class="acc-media"><img src="${item.image}" alt="${item.brand} — ${item.tagline}"></div>`
          : `<div class="acc-media acc-media-crest" style="--item-accent: ${item.accent}">
               <span class="acc-crest-glyph">${item.monogram}</span>
               <span class="acc-crest-sub">${item.tagline}</span>
             </div>`;
        const serviceListHtml = item.services
          .map((srv) => `<span class="portfolio-service-item">${srv}</span>`)
          .join('');

        return `
          <div class="acc-card ${isOpen ? 'is-open' : ''}" data-acc-id="${item.id}">
            <button
              type="button"
              class="acc-trigger"
              aria-expanded="${isOpen ? 'true' : 'false'}"
              aria-controls="acc-body-${item.id}"
            >
              <div class="acc-trigger-left">
                <span class="acc-index">${String(index + 1).padStart(2, '0')}</span>
                <div class="acc-titles">
                  <span class="acc-brand">${item.brand}</span>
                  <span class="acc-sub">${item.category} · ${item.metric}</span>
                </div>
              </div>
              <span class="acc-chevron" aria-hidden="true">${isOpen ? '−' : '+'}</span>
            </button>
            <div class="acc-body" id="acc-body-${item.id}" ${isOpen ? '' : 'hidden'}>
              <div class="acc-body-inner">
                ${thumbHtml}
                <div class="acc-details">
                  <span class="portfolio-auth-badge" data-auth="${item.authenticityType}">${item.authenticity}</span>
                  <p class="acc-desc">${item.description}</p>
                  ${renderCaseStudy(item)}
                  <div class="portfolio-services-list">${serviceListHtml}</div>
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    const cards = Array.from(accordionEl.querySelectorAll('.acc-card'));
    cards.forEach((card) => {
      const btn = card.querySelector('.acc-trigger');
      const body = card.querySelector('.acc-body');
      const chevron = card.querySelector('.acc-chevron');
      btn.addEventListener('click', () => {
        const willOpen = !card.classList.contains('is-open');
        cards.forEach((other) => {
          const otherBtn = other.querySelector('.acc-trigger');
          const otherBody = other.querySelector('.acc-body');
          const otherChevron = other.querySelector('.acc-chevron');
          other.classList.remove('is-open');
          otherBtn.setAttribute('aria-expanded', 'false');
          otherBody.hidden = true;
          if (otherChevron) otherChevron.textContent = '+';
        });

        if (willOpen) {
          card.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
          body.hidden = false;
          if (chevron) chevron.textContent = '−';
        }
      });
    });
  }
}

function setupPortfolioFilters() {
  const filterButtons = document.querySelectorAll('[data-portfolio-filter]');
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filterKey = btn.dataset.portfolioFilter || 'all';
      filterButtons.forEach((other) => {
        const active = other === btn;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      renderPortfolioDeck(filterKey);
    });
  });
}

function scrollToChapter(index) {
  const chapter = CHAPTERS[index];
  if (!chapter) return;
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const targetY = maxScroll * chapter.targetScroll;
  window.scrollTo({ top: targetY, behavior: 'smooth' });
}

function setupNavigation() {
  const navTriggers = document.querySelectorAll('[data-chapter-index]');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const menuBtn = document.getElementById('mobile-menu-toggle');

  navTriggers.forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const idx = Number(trigger.dataset.chapterIndex);
      scrollToChapter(idx);

      if (mobileDrawer && mobileDrawer.classList.contains('is-open')) {
        mobileDrawer.classList.remove('is-open');
        mobileDrawer.hidden = true;
        if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  });

  if (menuBtn && mobileDrawer) {
    menuBtn.addEventListener('click', () => {
      const open = !mobileDrawer.classList.contains('is-open');
      mobileDrawer.classList.toggle('is-open', open);
      mobileDrawer.hidden = !open;
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileDrawer && mobileDrawer.classList.contains('is-open')) {
      mobileDrawer.classList.remove('is-open');
      mobileDrawer.hidden = true;
      if (menuBtn) {
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.focus();
      }
    }
  });
}

function setupCopyEmail() {
  const copyBtns = document.querySelectorAll('[data-copy-email]');
  copyBtns.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const labelEl = btn.querySelector('.copy-label') || btn;
      const original = labelEl.textContent;
      try {
        await navigator.clipboard.writeText(BRAND_INFO.email);
        labelEl.textContent = 'Copied alvero.inn@gmail.com';
      } catch {
        labelEl.textContent = BRAND_INFO.email;
      }
      window.setTimeout(() => {
        labelEl.textContent = original;
      }, 2200);
    });
  });
}

function setupNewsletterSignup() {
  const form = document.getElementById('newsletter-form');
  const emailInput = document.getElementById('newsletter-email');
  const status = document.getElementById('newsletter-status');
  if (!form || !emailInput || !status) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = emailInput.value.trim();
    if (!email) return;
    const subject = encodeURIComponent('Alvero newsletter subscription');
    const body = encodeURIComponent(`Please add ${email} to the Alvero Marketing newsletter.`);
    status.textContent = 'Your email app is opening. Send the message to complete your signup.';
    window.location.href = `mailto:${BRAND_INFO.email}?subject=${subject}&body=${body}`;
  });
}

function setupLicenseDialog() {
  const dialog = document.getElementById('license-dialog');
  const trigger = document.querySelector('[data-open-license]');
  if (!dialog || !trigger || typeof dialog.showModal !== 'function') return;
  trigger.addEventListener('click', () => dialog.showModal());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

function setupCursor() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const cursorInner = document.querySelector('.cursor-inner');
  const cursorOuter = document.querySelector('.cursor-outer');
  if (!cursorInner || !cursorOuter) return;

  let cursorX = window.innerWidth / 2;
  let cursorY = window.innerHeight / 2;
  let outerX = cursorX;
  let outerY = cursorY;

  window.addEventListener(
    'mousemove',
    (event) => {
      cursorX = event.clientX;
      cursorY = event.clientY;
      cursorInner.style.left = `${cursorX}px`;
      cursorInner.style.top = `${cursorY}px`;
    },
    { passive: true }
  );

  const hoverTargets = 'a, button, [role="button"], .service-card, .story-dash-btn';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(hoverTargets)) {
      cursorOuter.classList.add('is-hovering');
    }
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(hoverTargets)) {
      cursorOuter.classList.remove('is-hovering');
    }
  });

  function updateOuter() {
    outerX += (cursorX - outerX) * 0.22;
    outerY += (cursorY - outerY) * 0.22;
    cursorOuter.style.left = `${outerX}px`;
    cursorOuter.style.top = `${outerY}px`;
    window.requestAnimationFrame(updateOuter);
  }
  window.requestAnimationFrame(updateOuter);
}

function setupCreativeImageTrail() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const section = document.getElementById('slide-3');
  if (!section) return;
  const keywords = [
    'SEO', 'GEO', 'REDDIT MARKETING', 'CONTENT STRATEGY', 'PAID SOCIAL',
    'BRAND POSITIONING', 'SEARCH INTENT', 'PERFORMANCE', 'COMMUNITY GROWTH', 'CONVERSION'
  ];
  const activeCards = new Set();
  let keywordIndex = 0;
  let lastX = -Infinity;
  let lastY = -Infinity;

  section.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || !section.classList.contains('active')) return;
    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;
    if (dx * dx + dy * dy < 72 * 72) return;
    lastX = event.clientX;
    lastY = event.clientY;

    const card = document.createElement('span');
    card.className = 'creative-trail-card';
    card.setAttribute('aria-hidden', 'true');
    card.style.left = `${event.clientX}px`;
    card.style.top = `${event.clientY}px`;
    card.style.setProperty('--trail-rotation', `${((keywordIndex % 5) - 2) * 3}deg`);
    card.style.setProperty('--trail-x', `${((keywordIndex % 3) - 1) * 24}px`);
    const kicker = document.createElement('span');
    kicker.className = 'creative-trail-kicker';
    kicker.textContent = 'ALVERO / SIGNAL';
    const keyword = document.createElement('span');
    keyword.className = 'creative-trail-keyword';
    keyword.textContent = keywords[keywordIndex % keywords.length];
    card.append(kicker, keyword);
    document.body.append(card);
    activeCards.add(card);
    if (activeCards.size > 8) {
      const oldestCard = activeCards.values().next().value;
      oldestCard.remove();
      activeCards.delete(oldestCard);
    }
    window.setTimeout(() => {
      activeCards.delete(card);
      card.remove();
    }, 820);
    keywordIndex++;
  }, { passive: true });

  section.addEventListener('pointerleave', () => {
    lastX = -Infinity;
    lastY = -Infinity;
  }, { passive: true });
}

export function initAlveroUI() {
  splitTitlesIntoChars();
  renderServicesGrid();
  renderImpactStats();
  renderPortfolioDeck('all');
  setupPortfolioFilters();
  setupNavigation();
  setupCopyEmail();
  setupNewsletterSignup();
  setupLicenseDialog();
  setupCursor();
  setupCreativeImageTrail();

  const slides = CHAPTERS.map((ch) => document.getElementById(ch.id));
  const dashFills = CHAPTERS.map((_, i) => document.getElementById(`dash-fill-${i + 1}`));
  const slide2Img = document.getElementById('slide-2-img');
  const bgWatermark = document.getElementById('bg-watermark');
  const chapterCounter = document.getElementById('chapter-counter');
  const chapterCounterCurrent = document.getElementById('chapter-counter-current');
  const chapterCounterLabel = document.getElementById('chapter-counter-label');
  const gridDots = Array.from(document.querySelectorAll('.grid-dot'));
  const navTriggers = Array.from(document.querySelectorAll('[data-chapter-index]'));

  let lastChapterIndex = -99;
  let counterFrame = 0;
  let displayedChapter = 1;
  let impactShuffleTimer = 0;

  function transitionChapterCounter(index) {
    if (!chapterCounter || !chapterCounterCurrent || !chapterCounterLabel || index < 0) return;
    const target = index + 1;
    const from = displayedChapter;
    const startedAt = performance.now();
    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 4500;
    cancelAnimationFrame(counterFrame);
    chapterCounterLabel.textContent = CHAPTERS[index].navLabel;
    chapterCounter.setAttribute('aria-label', `Chapter ${String(target).padStart(2, '0')} of ${CHAPTERS.length}: ${CHAPTERS[index].navLabel}`);
    chapterCounter.classList.remove('is-transitioning');
    void chapterCounter.offsetWidth;
    chapterCounter.classList.add('is-transitioning');

    const tick = (now) => {
      const progress = Math.min((now - startedAt) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      displayedChapter = from + (target - from) * eased;
      chapterCounterCurrent.textContent = String(Math.round(displayedChapter)).padStart(2, '0');
      if (progress < 1) counterFrame = requestAnimationFrame(tick);
      else {
        displayedChapter = target;
        chapterCounterCurrent.textContent = String(target).padStart(2, '0');
        chapterCounter.classList.remove('is-transitioning');
      }
    };
    counterFrame = requestAnimationFrame(tick);
  }

  function shuffleImpactValues() {
    const values = Array.from(document.querySelectorAll('[data-impact-value]'));
    if (!values.length) return;
    window.clearTimeout(impactShuffleTimer);
    values.forEach((value) => { value.textContent = value.dataset.targetValue; });
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rollingDigits = [];
    values.forEach((value) => {
      const target = value.dataset.targetValue;
      const fragment = document.createDocumentFragment();
      let digitIndex = 0;

      for (const character of target) {
        if (!/\d/.test(character)) {
          const staticPart = document.createElement('span');
          staticPart.textContent = character;
          staticPart.setAttribute('aria-hidden', 'true');
          fragment.append(staticPart);
          continue;
        }

        const digit = Number(character);
        const finalPosition = 20 + digit;
        const startPosition = finalPosition + (digitIndex % 2 === 0 ? 10 : -10);
        const windowEl = document.createElement('span');
        const reel = document.createElement('span');
        windowEl.className = 'impact-digit-window';
        windowEl.setAttribute('aria-hidden', 'true');
        reel.className = 'impact-digit-reel';
        reel.innerHTML = Array.from({ length: 5 }, () => '0123456789')
          .join('')
          .split('')
          .map((number) => `<span>${number}</span>`)
          .join('');
        reel.style.transform = `translateY(-${startPosition}em)`;
        windowEl.append(reel);
        fragment.append(windowEl);
        rollingDigits.push({ reel, finalPosition, digitIndex });
        digitIndex += 1;
      }

      value.setAttribute('role', 'img');
      value.setAttribute('aria-label', target);
      value.replaceChildren(fragment);
    });

    // Commit the starting wheel positions before animating each digit to its real value.
    void values[0].offsetHeight;
    requestAnimationFrame(() => {
      rollingDigits.forEach(({ reel, finalPosition, digitIndex }) => {
        reel.style.transitionDelay = `${digitIndex * 28}ms`;
        reel.style.transform = `translateY(-${finalPosition}em)`;
      });
    });

    impactShuffleTimer = window.setTimeout(() => {
      values.forEach((value) => {
        value.textContent = value.dataset.targetValue;
        value.removeAttribute('role');
        value.removeAttribute('aria-label');
      });
    }, 2650);
  }

  return function updateUI(currentScroll) {
    const activeIndex = getActiveChapterIndex(currentScroll, CHAPTERS);
    const fills = computeDashProgress(currentScroll, CHAPTERS.length);

    for (let i = 0; i < dashFills.length; i++) {
      if (dashFills[i]) {
        dashFills[i].style.height = `${fills[i]}%`;
      }
    }

    if (activeIndex !== lastChapterIndex) {
      lastChapterIndex = activeIndex;
      transitionChapterCounter(activeIndex);
      if (activeIndex === 4) shuffleImpactValues();
      slides.forEach((slideEl, idx) => {
        if (slideEl) {
          const isActive = idx === activeIndex;
          slideEl.classList.toggle('active', isActive);
          slideEl.setAttribute('aria-hidden', isActive ? 'false' : 'true');
        }
      });
      if (activeIndex === 5 && slides[5]) slides[5].scrollTop = 0;

      if (slide2Img) {
        slide2Img.classList.toggle('active', activeIndex === 1);
      }

      navTriggers.forEach((btn) => {
        const idx = Number(btn.dataset.chapterIndex);
        btn.classList.toggle('is-active', idx === activeIndex);
      });

      document.body.dataset.activeChapter =
        activeIndex >= 0 ? CHAPTERS[activeIndex].key : 'transition';
    }

    document.body.dataset.scroll = currentScroll.toFixed(3);

    // Subtle parallax on controlled background watermark (behind all foreground cards)
    if (bgWatermark) {
      const shiftX = (currentScroll - 0.5) * -48;
      bgWatermark.style.transform = `translate3d(${shiftX}px, -50%, 0)`;
    }

    gridDots.forEach((dot, i) => {
      const startY = ((i * 17) % 80) + 10;
      let speed = 90 + ((i * 55) % 180);
      if (i % 2 === 0) speed = -speed;
      let y = startY + currentScroll * speed;
      y = ((y % 100) + 100) % 100;
      dot.style.top = `${y}%`;
    });
  };
}
