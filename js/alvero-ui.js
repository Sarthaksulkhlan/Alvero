import { BRAND_INFO } from './alvero-logic.js';

// UI never depends on WebGL: navigation, themes and portfolio work independently.
export function initAlveroUI() {
  const root = document.documentElement;
  const controller = new AbortController();
  const { signal } = controller;
  const listen = (el, type, fn, options = {}) => el?.addEventListener(type, fn, { ...options, signal });
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  const themeButton = document.querySelector('.theme-toggle');
  let userTheme = false;
  try { userTheme = ['dark', 'light'].includes(localStorage.getItem('alvero-theme')); } catch { /* Storage may be unavailable. */ }
  function setTheme(theme) {
    root.dataset.theme = theme;
    themeButton.setAttribute('aria-pressed', String(theme === 'dark'));
    themeButton.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
    themeButton.querySelector('.theme-label').textContent = theme === 'dark' ? 'Dark' : 'Light';
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#20221f' : '#f2efe8';
    window.dispatchEvent(new CustomEvent('alvero:theme', { detail: theme }));
  }
  setTheme(root.dataset.theme);
  listen(themeButton, 'click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    userTheme = true;
    try { localStorage.setItem('alvero-theme', next); } catch { /* Keep the chosen theme in this page. */ }
    setTheme(next);
  });
  listen(systemTheme, 'change', e => { if (!userTheme) setTheme(e.matches ? 'dark' : 'light'); });

  const drawer = document.getElementById('mobile-drawer');
  const menu = document.getElementById('mobile-menu-toggle');
  function closeMenu(returnFocus = false) {
    drawer.hidden = true;
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Open navigation');
    document.body.classList.remove('menu-open');
    if (returnFocus) menu.focus();
  }
  listen(menu, 'click', () => {
    if (!drawer.hidden) { closeMenu(true); return; }
    drawer.hidden = false;
    menu.setAttribute('aria-expanded', 'true');
    menu.setAttribute('aria-label', 'Close navigation');
    document.body.classList.add('menu-open');
    drawer.querySelector('a').focus();
  });
  listen(drawer, 'click', e => { if (e.target.closest('a')) closeMenu(); });
  listen(document, 'keydown', e => {
    if (drawer.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); }
    if (e.key === 'Tab') {
      const controls = [menu, ...drawer.querySelectorAll('a')];
      const index = controls.indexOf(document.activeElement);
      e.preventDefault();
      controls[(index + (e.shiftKey ? -1 : 1) + controls.length) % controls.length].focus();
    }
  });
  listen(window, 'resize', () => { if (innerWidth > 900) closeMenu(); });

  // Native details remain keyboard- and touch-operable, even without JavaScript.
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  function makeExclusive(selector, hover = false) {
    const items = [...document.querySelectorAll(selector)];
    const activate = selected => items.forEach(item => { if (item !== selected) item.open = false; });
    items.forEach(item => {
      listen(item, 'toggle', () => { if (item.open) activate(item); });
      if (hover) listen(item, 'pointerenter', () => {
        if (finePointer.matches && !item.open) { activate(item); item.open = true; }
      });
    });
  }
  makeExclusive('.service-row', true);
  makeExclusive('.work-item', true);
  makeExclusive('.client-item', true);
  const filters = [...document.querySelectorAll('[data-portfolio-filter]')];
  filters.forEach(button => listen(button, 'click', () => {
    const filter = button.dataset.portfolioFilter;
    filters.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    document.querySelectorAll('[data-work-group]').forEach(group => {
      group.hidden = filter !== 'all' && group.dataset.workGroup !== filter;
    });
    document.getElementById('portfolio-status').textContent = filter === 'all' ? 'Showing all 10 portfolio entries.' : filter === 'clients' ? 'Showing 6 client entries.' : 'Showing 4 reel creatives.';
  }));

  let copyTimer;
  document.querySelectorAll('[data-copy-email]').forEach(button => listen(button, 'click', async () => {
    const label = button.querySelector('.copy-label');
    try {
      await navigator.clipboard.writeText(BRAND_INFO.email);
      label.textContent = 'Copied';
      document.getElementById('copy-status').textContent = 'Email copied to clipboard.';
    } catch {
      label.textContent = BRAND_INFO.email;
      document.getElementById('copy-status').textContent = `Copy this address: ${BRAND_INFO.email}`;
    }
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => { label.textContent = 'Copy email'; }, 2500);
  }));

  const motionToggle = document.getElementById('motion-toggle');
  let userPaused = false;
  const updateMotion = () => {
    const paused = reducedMotion.matches || userPaused;
    root.dataset.motion = paused ? 'paused' : 'running';
    motionToggle.setAttribute('aria-pressed', String(paused));
    motionToggle.disabled = reducedMotion.matches;
    motionToggle.textContent = reducedMotion.matches ? 'Reduced motion' : paused ? 'Resume motion ▷' : 'Pause motion Ⅱ';
    motionToggle.setAttribute('aria-label', paused ? 'Resume motion' : 'Pause motion');
    window.dispatchEvent(new CustomEvent('alvero:motion', { detail: paused }));
  };
  listen(motionToggle, 'click', () => { userPaused = !userPaused; updateMotion(); });
  listen(reducedMotion, 'change', updateMotion);
  updateMotion();

  const observers = [];
  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.remove('is-pending');
        entry.target.classList.add('is-visible');
        reveal.unobserve(entry.target);
      }
    }), { threshold: .08 });
    document.querySelectorAll('.reveal').forEach(el => {
      if (!reducedMotion.matches && el.getBoundingClientRect().top > innerHeight) el.classList.add('is-pending');
      reveal.observe(el);
    });
    observers.push(reveal);
    const sections = [...document.querySelectorAll('section[id^="slide-"]')];
    const navObserver = new IntersectionObserver(entries => {
      const active = entries.filter(e => e.isIntersecting).sort((a,b) => b.intersectionRatio-a.intersectionRatio)[0];
      if (!active) return;
      document.querySelectorAll('.desktop-nav a, .chapter-rail a').forEach(link => {
        if (link.hash === '#' + active.target.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-10% 0px -60% 0px', threshold: 0 });
    sections.forEach(section => navObserver.observe(section));
    observers.push(navObserver);
  }

  let scene;
  let destroyed = false;
  // Load Three.js only when the hero is near the viewport. Module failure leaves the SVG art visible.
  async function loadScene() {
    if (destroyed) return;
    try {
      const { initAlveroScene } = await import('./alvero-scene.js');
      if (!destroyed) scene = initAlveroScene({ canvas: document.getElementById('webgl') });
    } catch {
      document.getElementById('hero-art').dataset.renderer = 'fallback';
    }
  }
  if ('IntersectionObserver' in window) {
    const loader = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { loader.disconnect(); loadScene(); }
    }, { rootMargin: '150px' });
    loader.observe(document.getElementById('hero-art'));
    observers.push(loader);
  } else loadScene();
  return () => {
    destroyed = true;
    controller.abort();
    observers.forEach(observer => observer.disconnect());
    clearTimeout(copyTimer);
    scene?.destroy();
  };
}
let cleanup = initAlveroUI();
window.addEventListener('pagehide', () => cleanup());
window.addEventListener('pageshow', event => { if (event.persisted) cleanup = initAlveroUI(); });
