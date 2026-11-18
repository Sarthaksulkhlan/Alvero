/* Original SVG liquid reveal inspired by Skiper12's image refraction concept.
   Independent of the cinematic scene: no extra WebGL context or dependencies. */
(() => {
    const brand = document.querySelector('.brand');
    const image = brand.querySelector('.brand-logo');
    const mask = brand.querySelector('#logo-reveal path');
    const displacement = brand.querySelector('feDisplacementMap');
    const turbulence = brand.querySelector('feTurbulence');
    const sheen = brand.querySelector('.logo-sheen');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let origin = null;
    let lastPaint = 0;
    let disposed = false;
    // Five-second reveal, a clean hold, then a soft dissolve into the next cycle.
    const cycle = 6800;
    const smooth = value => {
        const t = Math.max(0, Math.min(1, value));
        return t * t * (3 - 2 * t);
    };

    function stop() {
        cancelAnimationFrame(frame);
        frame = 0;
        origin = null;
        brand.classList.remove('is-animating');
        brand.querySelector('.brand-liquid').style.opacity = '';
    }

    function draw(now) {
        if (disposed || motion.matches || document.documentElement.dataset.motion === 'paused' || document.hidden) { stop(); return; }
        if (origin === null) origin = now;
        const elapsed = (now - origin) % cycle;
        // Limit the small filtered surface to 30 fps; the scroll scene stays independent.
        if (now - lastPaint >= 32) {
            lastPaint = now;
            const t = elapsed / 1000;
            const progress = smooth(t / 3);
            const edge = -65 + progress * 1110;
            const wave = 32 * (1 - smooth((t - 2.2) / .8));
            const points = [];
            for (let y = -20; y <= 625; y += 15) {
                const x = edge + wave * (Math.sin(y * .012 + t * 2.3) + .35 * Math.sin(y * .027 - t * 1.8));
                points.push(`${x.toFixed(2)},${y}`);
            }
            mask.setAttribute('d', `M-80,-20 L${points.join(' L')} L-80,625Z`);
            displacement.setAttribute('scale', (24 * (1 - smooth(t / 3.2))).toFixed(2));
            turbulence.setAttribute('baseFrequency', `${(.008 + Math.sin(t * .9) * .001).toFixed(4)} .018`);
            sheen.setAttribute('x', (-300 + smooth((t - 3) / 1.6) * 1568).toFixed(1));
            brand.querySelector('.brand-liquid').style.opacity = String(1 - smooth((t - 6.1) / .7));
            // Exactly restore the original image for the clean part of each cycle.
            brand.classList.toggle('is-animating', t < 5 || t > 6.1);
        }
        frame = requestAnimationFrame(draw);
    }

    function start() {
        stop();
        if (!disposed && !motion.matches && document.documentElement.dataset.motion !== 'paused' && !document.hidden && image.complete && image.naturalWidth
            && typeof SVGFEDisplacementMapElement !== 'undefined') {
            lastPaint = 0;
            frame = requestAnimationFrame(draw);
        }
    }
    function destroy() {
        disposed = true;
        stop();
        image.removeEventListener('load', start);
        motion.removeEventListener('change', start);
        document.removeEventListener('visibilitychange', start);
        window.removeEventListener('alvero:motion', start);
    }
    image.addEventListener('load', start);
    motion.addEventListener('change', start);
    document.addEventListener('visibilitychange', start);
    window.addEventListener('alvero:motion', start);
    window.addEventListener('pagehide', destroy);
    window.addEventListener('pageshow', event => {
        if (event.persisted) {
            disposed = false;
            image.addEventListener('load', start);
            motion.addEventListener('change', start);
            document.addEventListener('visibilitychange', start);
            window.addEventListener('alvero:motion', start);
            start();
        }
    });
    start();
})();

