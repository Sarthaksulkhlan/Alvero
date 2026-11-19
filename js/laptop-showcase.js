const showcase = document.getElementById('laptop-showcase');
if (!showcase || document.documentElement.classList.contains('is-laptop-preview')) {
  // The embedded tour uses the live homepage but never nests another laptop in its screen.
} else {
  const iframe = document.getElementById('alvero-site-tour');
  const browserViewport = showcase.querySelector('.laptop-browser-page');
  const toggle = showcase.querySelector('[data-laptop-tour-toggle]');
  const status = showcase.querySelector('[data-laptop-tour-status]');
  const studioSlide = document.getElementById('slide-6');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  if (iframe && browserViewport && toggle && status && studioSlide) {
    const stops = [
      { type: 'page', progress: 0.015, hold: 1200 },
      { type: 'page', progress: 0.32, hold: 1000 },
      { type: 'page', progress: 0.66, hold: 1000 },
      { type: 'page', progress: 0.985, hold: 1000 },
      { type: 'studio', progress: 1, hold: 1100 },
      { type: 'page', progress: 0, hold: 1000 }
    ];

    let observerVisible = false;
    let frameLoaded = false;
    let playing = !reduceMotion.matches;
    let stepIndex = 0;
    let loopToken = 0;
    let frameId = 0;
    let timerId = 0;
    let viewportScale = 0;
    let viewportHeight = 0;

    function fitDesktopViewport() {
      const width = browserViewport.clientWidth;
      const height = browserViewport.clientHeight;
      if (!width || !height) return;
      const nextScale = width / 1440;
      if (Math.abs(nextScale - viewportScale) < 0.001 && Math.abs(height - viewportHeight) < 1) return;
      viewportScale = nextScale;
      viewportHeight = height;
      iframe.style.width = '1440px';
      iframe.style.height = `${height / nextScale}px`;
      iframe.style.transform = `scale(${nextScale})`;
    }

    const getWindow = () => {
      try {
        return iframe.contentWindow && iframe.contentWindow.document ? iframe.contentWindow : null;
      } catch {
        return null;
      }
    };

    function isReadyToPlay() {
      return observerVisible && frameLoaded && playing && !document.hidden && studioSlide.classList.contains('active');
    }

    function updateControls() {
      showcase.classList.toggle('is-playing', playing);
      toggle.setAttribute('aria-pressed', playing ? 'true' : 'false');
      toggle.textContent = playing ? 'Pause tour' : 'Play tour';
      if (!playing && reduceMotion.matches) status.textContent = 'Paused for reduced motion';
      else status.textContent = playing ? 'Auto tour playing' : 'Tour paused · screen is interactive';
    }

    function stopLoop() {
      loopToken += 1;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      frameId = 0;
      timerId = 0;
    }

    function getTarget(win, stop) {
      const doc = win.document;
      if (stop.type === 'page') {
        const maxScroll = Math.max(0, doc.documentElement.scrollHeight - win.innerHeight);
        return { current: win.scrollY, target: maxScroll * stop.progress, max: maxScroll, scrollTo: (value) => win.scrollTo(0, value) };
      }

      const embeddedStudio = doc.getElementById('slide-6');
      if (!embeddedStudio) return null;
      const current = embeddedStudio.scrollTop;
      const maxScroll = Math.max(0, embeddedStudio.scrollHeight - embeddedStudio.clientHeight);
      return { current, target: maxScroll * stop.progress, max: maxScroll, scrollTo: (value) => embeddedStudio.scrollTo(0, value) };
    }

    function runNextStep(token) {
      if (token !== loopToken || !isReadyToPlay()) return;
      const win = getWindow();
      if (!win) return;
      const stop = stops[stepIndex];
      const scroll = getTarget(win, stop);
      if (!scroll) return;
      const distance = Math.abs(scroll.target - scroll.current);
      const fullTravelMs = stop.type === 'page' ? 18500 : 5200;
      const duration = Math.max(1500, fullTravelMs * (distance / Math.max(scroll.max, 1)));
      const startedAt = performance.now();

      const animate = (now) => {
        if (token !== loopToken || !isReadyToPlay()) return;
        const progress = Math.min((now - startedAt) / duration, 1);
        const eased = 0.5 - Math.cos(Math.PI * progress) * 0.5;
        scroll.scrollTo(scroll.current + (scroll.target - scroll.current) * eased);

        if (progress < 1) {
          frameId = requestAnimationFrame(animate);
          return;
        }

        scroll.scrollTo(scroll.target);
        if (stop.type === 'page' && stop.progress === 0) {
          const embeddedStudio = win.document.getElementById('slide-6');
          if (embeddedStudio) embeddedStudio.scrollTop = 0;
        }
        stepIndex = (stepIndex + 1) % stops.length;
        timerId = window.setTimeout(() => runNextStep(token), stop.hold);
      };

      frameId = requestAnimationFrame(animate);
    }

    function syncPlayback() {
      if (isReadyToPlay()) {
        if (!frameId && !timerId) runNextStep(loopToken);
      } else {
        stopLoop();
      }
    }

    iframe.addEventListener('load', () => {
      frameLoaded = true;
      fitDesktopViewport();
      syncPlayback();
    });
    const viewportObserver = new ResizeObserver(fitDesktopViewport);
    viewportObserver.observe(browserViewport);
    toggle.addEventListener('click', () => {
      playing = !playing;
      updateControls();
      syncPlayback();
    });
    document.addEventListener('visibilitychange', syncPlayback);
    window.addEventListener('pagehide', stopLoop, { once: true });
    studioSlide.addEventListener('scroll', syncPlayback, { passive: true });

    const intersectionObserver = new IntersectionObserver((entries) => {
      observerVisible = entries.some((entry) => entry.isIntersecting);
      syncPlayback();
    }, { threshold: 0.08 });
    intersectionObserver.observe(showcase);

    const slideObserver = new MutationObserver(syncPlayback);
    slideObserver.observe(studioSlide, { attributes: true, attributeFilter: ['class'] });

    reduceMotion.addEventListener('change', () => {
      if (reduceMotion.matches) playing = false;
      updateControls();
      syncPlayback();
    });

    updateControls();
    window.addEventListener('pagehide', () => {
      intersectionObserver.disconnect();
      viewportObserver.disconnect();
      slideObserver.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      studioSlide.removeEventListener('scroll', syncPlayback);
    }, { once: true });
  }
}
