/* ============================================================
   AJ RESTAURANT & CAFE — CHRISTMAS EDITION INTERACTIVE THEME
   Only keeps:
   1. Twinkling fairy string lights under the navbar
   2. Light & smooth Snowfall canvas animation
   3. Swinging Christmas Bell next to the navbar greeting
      (preloader & food card festive glow handled in CSS)
   ============================================================ */

(function () {
    'use strict';

    function initSantaRunIcon() {
        const runIcon = document.querySelector('.animated-football-header img');
        if (!runIcon) return;

        runIcon.src = 'assets/christmas_run_icon.webp?v=2';
        runIcon.alt = 'Santa Sleigh with Gifts';
        runIcon.style.objectFit = 'contain';
        runIcon.style.filter = 'none';
    }

    function initChristmasBell() {
        const greetingEl = document.querySelector('.rath-yatra-header-text, .diwali-header-text');
        if (!greetingEl || greetingEl.querySelector('.xmas-bell-badge')) {
            return;
        }

        const bellImg = document.createElement('img');
        bellImg.src = 'assets/christmas_bell_icon.webp';
        bellImg.alt = 'Christmas Bell';
        bellImg.className = 'xmas-bell-badge';

        // Prepend inside the centered greeting element so the bell stays aligned with "Welcome"
        greetingEl.prepend(bellImg);
    }

    function initNavbarLights() {
        const navbar = document.querySelector('.navbar');
        if (!navbar || navbar.querySelector('.xmas-lights-bar')) return;

        const bar = document.createElement('div');
        bar.className = 'xmas-lights-bar';
        bar.setAttribute('aria-hidden', 'true');

        const colors = ['red', 'gold', 'green', 'ice'];

        function populateBulbs() {
            bar.innerHTML = '';
            const isMobile = window.innerWidth < 768;
            const spacing = isMobile ? 54 : 46;
            const maxBulbs = isMobile ? 16 : 36;
            const count = Math.max(8, Math.min(maxBulbs, Math.floor(window.innerWidth / spacing)));
            const frag = document.createDocumentFragment();
            for (let i = 0; i < count; i++) {
                const bulb = document.createElement('span');
                bulb.className = 'xmas-bulb ' + colors[i % colors.length];
                bulb.style.animationDelay = ((i * 0.28) % 2.4).toFixed(2) + 's';
                frag.appendChild(bulb);
            }
            bar.appendChild(frag);
        }

        populateBulbs();
        navbar.appendChild(bar);

        let resizeTimer;
        window.addEventListener('resize', function () {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(populateBulbs, 250);
        });
    }

    function initSnowfall() {
        const prefersReduced = window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced) return;

        const canvas = document.createElement('canvas');
        canvas.id = 'xmas-snow-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        document.body.appendChild(canvas);

        const ctx = canvas.getContext('2d', { alpha: true, desynchronized: true });
        if (!ctx) return;

        const isMobileInit = window.innerWidth < 768;
        const isLowEnd =
            (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
            (navigator.deviceMemory && navigator.deviceMemory <= 4);
        const lightMode = isMobileInit || isLowEnd;
        const frameInterval = lightMode ? 33 : 0; // ~30fps on mobile/low-end, full 60fps on desktop

        let width = 0;
        let height = 0;
        let rafId = null;
        let running = false;
        let lastFrameTime = 0;

        function resize() {
            const isMobile = window.innerWidth < 768;
            const dpr = (isMobile || isLowEnd) ? 1 : Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        resize();
        let snowResizeTimer;
        window.addEventListener('resize', function () {
            clearTimeout(snowResizeTimer);
            snowResizeTimer = setTimeout(resize, 200);
        }, { passive: true });

        const flakeCount = isLowEnd ? (isMobileInit ? 22 : 42) : (isMobileInit ? 30 : 70);
        const flakes = [];

        function createFlake(startTop) {
            return {
                x: Math.random() * width,
                y: startTop ? -10 : Math.random() * height,
                r: Math.random() * 2.4 + 1.1,
                speedY: (Math.random() * 0.9 + 0.45) * (lightMode ? 1.55 : 1),
                speedX: (Math.random() * 0.4 - 0.2) * (lightMode ? 1.55 : 1),
                swayAmp: Math.random() * 0.7 + 0.25,
                swayPhase: Math.random() * Math.PI * 2,
                bright: Math.random() > 0.45
            };
        }

        for (let i = 0; i < flakeCount; i++) {
            flakes.push(createFlake(false));
        }

        function drawBucket(isBright) {
            ctx.beginPath();
            for (let i = 0; i < flakes.length; i++) {
                const f = flakes[i];
                if (f.bright !== isBright) continue;
                ctx.moveTo(f.x + f.r, f.y);
                ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            }
            ctx.fill();
        }

        function draw(now) {
            if (!running) return;
            rafId = window.requestAnimationFrame(draw);

            if (frameInterval && now - lastFrameTime < frameInterval) {
                return;
            }
            lastFrameTime = now;

            ctx.clearRect(0, 0, width, height);

            const phaseStep = lightMode ? 0.022 : 0.014;
            for (let i = 0; i < flakes.length; i++) {
                const f = flakes[i];
                f.swayPhase += phaseStep;
                f.y += f.speedY;
                f.x += f.speedX + Math.sin(f.swayPhase) * f.swayAmp;

                if (f.y > height + 10) {
                    flakes[i] = createFlake(true);
                    continue;
                }
                if (f.x > width + 10) f.x = -10;
                if (f.x < -10) f.x = width + 10;
            }

            // Batched draws: 2 fill calls total instead of N per frame
            ctx.fillStyle = 'rgba(248, 250, 252, 0.48)';
            drawBucket(false);
            ctx.fillStyle = 'rgba(248, 250, 252, 0.82)';
            drawBucket(true);
        }

        function start() {
            if (running) return;
            running = true;
            lastFrameTime = 0;
            rafId = window.requestAnimationFrame(draw);
        }

        function stop() {
            running = false;
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
                rafId = null;
            }
            ctx.clearRect(0, 0, width, height);
        }

        document.addEventListener('visibilitychange', function () {
            if (document.hidden) stop();
            else start();
        });

        start();
    }

    function init() {
        initSantaRunIcon();
        initChristmasBell();
        initNavbarLights();
        initSnowfall();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
