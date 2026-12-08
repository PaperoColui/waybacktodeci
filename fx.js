/* Wayback to Deci — animations: page curtain, reveals on scroll, embers,
   pointer glow, scroll line, counter. The site works without this file. */
(function () {
    var html = document.documentElement;
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* safety net: if anything below fails, nothing stays hidden */
    var safety = setTimeout(function () { html.classList.add('rv-all'); }, 6000);

    try {
        /* ---------- hero title: one span per letter ---------- */
        var h1 = document.querySelector('.hero h1');
        if (h1 && !calm) {
            var n = 0;
            (function split(node) {
                [].slice.call(node.childNodes).forEach(function (child) {
                    if (child.nodeType === 3) {
                        var frag = document.createDocumentFragment();
                        child.textContent.split('').forEach(function (ch) {
                            if (ch === ' ') { frag.appendChild(document.createTextNode(' ')); return; }
                            var s = document.createElement('i');
                            s.className = 'c';
                            s.style.setProperty('--i', n++);
                            s.textContent = ch;
                            frag.appendChild(s);
                        });
                        node.replaceChild(frag, child);
                    } else if (child.nodeType === 1 && child.tagName !== 'EM') {
                        split(child);
                    } else if (child.tagName === 'EM') { n += 3; }
                });
            })(h1);
        }

        /* ---------- embers over the photo ---------- */
        if (!calm) {
            [].forEach.call(document.querySelectorAll('.hero, .page-top, .nav-overlay'), function (box) {
                var wrap = document.createElement('div');
                wrap.className = 'embers';
                var count = box.classList.contains('hero') ? 22 : box.classList.contains('nav-overlay') ? 16 : 9;
                for (var i = 0; i < count; i++) {
                    var e = document.createElement('i');
                    e.style.setProperty('--x', (Math.random() * 100).toFixed(1) + '%');
                    e.style.setProperty('--s', (2 + Math.random() * 3.5).toFixed(1) + 'px');
                    e.style.setProperty('--t', (7 + Math.random() * 9).toFixed(1) + 's');
                    e.style.setProperty('--w', (-Math.random() * 14).toFixed(1) + 's');
                    e.style.setProperty('--dx', (Math.random() * 160 - 60).toFixed(0) + 'px');
                    wrap.appendChild(e);
                }
                var veil = box.querySelector('.veil');
                box.insertBefore(wrap, veil ? veil.nextSibling : box.firstChild);
            });
        }

        /* ---------- reveal on scroll ---------- */
        var groups = [
            ['.progress, .latest', ''],
            ['.tile', 'rv-side'],
            ['.ios-card', ''],
            ['.group .row', 'rv-pop'],
            ['.req-list li', 'rv-side'],
            ['.owner-row .person', 'rv-pop'],
            ['.news-rich h3', 'rv-side'],
            ['.tally a', 'rv-pop'],
            ['.zones li', 'rv-pop', 0.28, 40],
            ['.foot-icons .fi', 'rv-pop', 0.5, 12],
            ['.marquee', '']
        ];
        var items = [];
        groups.forEach(function (g) {
            [].forEach.call(document.querySelectorAll(g[0]), function (el) {
                var idx = 0, sib = el;
                while ((sib = sib.previousElementSibling)) idx++;
                el.classList.add('rv');
                if (g[1]) el.classList.add(g[1]);
                el.style.setProperty('--s', (Math.min(idx, g[3] || 7) * (g[2] || 1)).toFixed(2));
                items.push(el);
            });
        });
        function show(el) {
            el.classList.add('in');
            setTimeout(function () { el.classList.remove('rv', 'rv-side', 'rv-pop', 'in'); el.style.removeProperty('--s'); }, 1900);
        }
        if (calm || !('IntersectionObserver' in window)) {
            items.forEach(function (el) { el.classList.remove('rv', 'rv-side', 'rv-pop'); });
        } else {
            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (en) {
                    if (!en.isIntersecting) return;
                    io.unobserve(en.target);
                    show(en.target);
                    if (en.target.classList.contains('progress')) countUp(en.target.querySelector('.progress-head b'));
                    [].forEach.call(en.target.querySelectorAll('[data-count]'), countUp);
                });
            }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
            /* wait for the opening animation before starting to watch */
            var wait = html.classList.contains('intro-on') ? 2100 : 450;
            setTimeout(function () { items.forEach(function (el) { io.observe(el); }); }, wait);
        }

        /* ---------- 0 → 40% ---------- */
        function countUp(el) {
            if (!el || calm) return;
            var end = parseInt(el.getAttribute('data-final') || el.textContent, 10);
            if (!end) return;
            var unit = el.textContent.replace(/[0-9\s]/g, '');
            var t0 = null;
            function step(t) {
                if (!t0) t0 = t;
                var k = Math.min((t - t0) / 1500, 1);
                var live = parseInt(el.getAttribute('data-final') || '', 10);
                if (live) end = live;
                el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))) + unit;
                if (k < 1) requestAnimationFrame(step);
                /* fresh numbers may have arrived from the database meanwhile */
                else if (el.getAttribute('data-final')) el.textContent = el.getAttribute('data-final');
            }
            el.textContent = '0' + unit;
            requestAnimationFrame(step);
        }

        /* ---------- scroll line + photo moving slower than the page ---------- */
        var ticking = false;
        function onScroll() {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(function () {
                var max = document.documentElement.scrollHeight - window.innerHeight;
                var y = window.pageYOffset || 0;
                html.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
                if (!calm) html.style.setProperty('--py', (y * 0.22).toFixed(1) + 'px');
                ticking = false;
            });
        }
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();

        /* ---------- warm light following the pointer ---------- */
        var glow = document.querySelector('.glow');
        if (glow && !calm && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
            var gx = -999, gy = -999, tx = -999, ty = -999, running = false;
            function loop() {
                gx += (tx - gx) * 0.14; gy += (ty - gy) * 0.14;
                glow.style.setProperty('--gx', gx.toFixed(1) + 'px');
                glow.style.setProperty('--gy', gy.toFixed(1) + 'px');
                if (Math.abs(tx - gx) + Math.abs(ty - gy) > 0.5) requestAnimationFrame(loop); else running = false;
            }
            window.addEventListener('mousemove', function (e) {
                if (gx === -999) { gx = e.clientX; gy = e.clientY; }
                tx = e.clientX; ty = e.clientY;
                if (!running) { running = true; requestAnimationFrame(loop); }
            }, { passive: true });
        }

        /* ---------- curtain when moving to another page of the site ---------- */
        if (!calm) {
            document.addEventListener('click', function (e) {
                var a = e.target.closest ? e.target.closest('a[href]') : null;
                if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                var href = a.getAttribute('href');
                if (a.target === '_blank' || !/^[\w-]+\.html$/.test(href) || a.getAttribute('aria-current') === 'page') return;
                e.preventDefault();
                html.classList.add('leaving');
                setTimeout(function () { location.href = href; }, 560);
            });
            /* coming back with the browser's Back button */
            window.addEventListener('pageshow', function (e) { if (e.persisted) html.classList.remove('leaving'); });
        }

        /* ---------- soft fade when the language changes ---------- */
        var menu = document.querySelector('.lang-menu');
        if (menu && !calm) {
            menu.addEventListener('click', function (e) {
                if (!e.target.closest('button')) return;
                html.classList.remove('lang-fade');
                void html.offsetWidth;
                html.classList.add('lang-fade');
            });
        }

        clearTimeout(safety);
        setTimeout(function () { html.classList.add('rv-all'); }, 12000);
    } catch (err) {
        html.classList.add('rv-all');
    }
})();
