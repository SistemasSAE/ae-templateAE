/* Herramientas: carrusel 3D (coverflow) */
(function () {
    'use strict';
    var root = document.getElementById('cf');
    if (!root) return;
    var stage = document.getElementById('cfStage');
    var cards = Array.prototype.slice.call(stage.querySelectorAll('.cf-card'));
    var dots = Array.prototype.slice.call(root.querySelectorAll('.cf-dot'));
    var n = cards.length;
    var cur = 0;
    var timer = null;
    var stopped = false;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function step() {
        return window.innerWidth < 576 ? 54 : (window.innerWidth < 992 ? 170 : 290);
    }

    function layout() {
        var st = step();
        cards.forEach(function (c, i) {
            var o = ((i - cur + n + n / 2) % n) - n / 2;
            var a = Math.abs(o);
            var vis = a <= 2.5;
            var x = o * st;
            var z = -a * 130;
            var ry = Math.max(-1, Math.min(1, o)) * -38 * Math.min(a, 1);
            c.style.transform = 'translate(-50%, -50%) translateX(' + x + 'px) translateZ(' + z + 'px) rotateY(' + ry + 'deg)';
            c.style.zIndex = String(100 - Math.round(a * 10));
            c.style.opacity = vis ? String(Math.max(0.35, 1 - a * 0.28)) : '0';
            c.style.pointerEvents = vis ? 'auto' : 'none';
            var on = i === cur;
            c.classList.toggle('is-center', on);
            c.setAttribute('aria-hidden', on ? 'false' : 'true');
            Array.prototype.forEach.call(c.querySelectorAll('a'), function (l) {
                l.tabIndex = on ? 0 : -1;
            });
        });
        dots.forEach(function (d, i) {
            d.classList.toggle('is-on', i === cur);
            if (i === cur) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
        });
    }

    function go(i) {
        cur = (i + n) % n;
        layout();
    }

    function start() {
        if (stopped || reduce || timer) return;
        timer = setInterval(function () { go(cur + 1); }, 4500);
    }
    function pause() { clearInterval(timer); timer = null; }
    function halt() { stopped = true; pause(); }

    document.getElementById('cfNext').addEventListener('click', function () { halt(); go(cur + 1); });
    document.getElementById('cfPrev').addEventListener('click', function () { halt(); go(cur - 1); });
    dots.forEach(function (d) {
        d.addEventListener('click', function () { halt(); go(parseInt(d.getAttribute('data-i'), 10)); });
    });

    var moved = false;
    cards.forEach(function (c, i) {
        c.addEventListener('click', function (e) {
            if (moved) { e.preventDefault(); return; }
            if (i !== cur) { e.preventDefault(); halt(); go(i); }
        });
    });

    root.addEventListener('mouseenter', pause);
    root.addEventListener('mouseleave', start);
    root.addEventListener('focusin', pause);
    root.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { halt(); go(cur + 1); }
        if (e.key === 'ArrowLeft') { halt(); go(cur - 1); }
    });

    // Arrastrar / deslizar
    var sx = null;
    stage.addEventListener('pointerdown', function (e) { sx = e.clientX; moved = false; });
    window.addEventListener('pointerup', function (e) {
        if (sx === null) return;
        var dx = e.clientX - sx;
        sx = null;
        if (Math.abs(dx) > 45) {
            moved = true;
            halt();
            go(dx < 0 ? cur + 1 : cur - 1);
            setTimeout(function () { moved = false; }, 60);
        }
    });

    window.addEventListener('resize', layout);
    layout();

    if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) {
            en.forEach(function (x) { x.isIntersecting ? start() : pause(); });
        }, { threshold: 0.4 }).observe(root);
    } else {
        start();
    }
})();
