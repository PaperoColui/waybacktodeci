/* Wayback to Deci — interactive map of Bukovka.
   Drag, pinch or scroll like any online map. Positions come from map-data.js,
   the state of every zone comes live from the database. */
(function () {
    var D = window.WBTD_MAP, W = window.WBTD, root = document.getElementById('bmap');
    if (!D || !W || !root) return;
    function $(s, r) { return (r || document).querySelector(s); }
    function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var canvas = $('canvas', root), ctx = canvas.getContext('2d'), layer = $('.bm-labels', root), panel = $('.bm-panel', root);
    var small = window.matchMedia('(max-width: 760px)');
    var STATES = W.STATES, KEYNAME = { ready: 'st_ready', wip: 'st_wip', todo: 'st_todo', none: 'mp_none' };
    function tr(key) { var e = $('#bm-words [data-i18n="' + key + '"]'); return e ? e.textContent.trim() : key; }

    /* ---------- zones ---------- */
    var zones = {}, all = [];
    function setZones(rows) { all = rows; zones = {}; rows.forEach(function (z) { zones[z.id] = z; }); }
    /* "Nakovsky Airfield (all)" → "Nakovsky Airfield": no brackets in the names on the map */
    function shortName(n) { return n.replace(/\s*\([^)]*\)\s*$/, ''); }
    function mix(ids) {
        var s = ids.map(function (i) { return zones[i] && zones[i].status; }).filter(Boolean);
        if (!s.length) return 'none';
        return s.every(function (x) { return x === s[0]; }) ? s[0] : 'wip';
    }

    var route = { on: false, a: null, b: null, act: '', way: null };

    /* ---------- labels: one for each place, one for each area inside a place ---------- */
    var items = [], byId = {};
    D.places.forEach(function (p) {
        var it = { p: p, x: p.x, y: p.y, t: p.t, z: p.z, fixed: p.name, place: p };
        items.push(it); byId[p.id] = it;
        (p.a || []).forEach(function (a) { items.push({ p: p, x: a.x, y: a.y, t: 4, z: a.z ? [a.z] : [], fixed: a.name, area: true, plain: !a.z }); });
    });
    items.forEach(function (it, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.tabIndex = -1;
        b.innerHTML = '<i></i><span></span>';
        b.addEventListener('click', function () { if (!moved) select(it.p.id, true); });
        it.el = b; it.order = it.area ? 9000 + i : it.t * 1000 - p_size(it) * 10 + i / 100;
        if (!it.area) b.style.setProperty('--fs', p_size(it).toFixed(1));
        layer.appendChild(b);
    });
    /* every name keeps the proportions it has on the original map: cities big, farmhouses small */
    function p_size(it) { return Math.max(12.4, it.p.f * 1.03); }
    function label(it) {
        if (it.fixed) return it.fixed;
        var z = zones[it.z[0]];
        return z ? shortName(z.name) : '';
    }
    function paint() {
        items.forEach(function (it) {
            it.s = it.plain ? 'plain' : mix(it.z);
            it.label = label(it);
            it.el.className = 'bm-l t' + it.t + ' s-' + it.s + (it.on ? ' on' : '') + (it.p.id === sel ? ' sel' : '');
            it.el.lastChild.textContent = it.label;
            it.el.style.display = it.label ? '' : 'none';
        });
        measure(); counts(); list(); if (sel) card(); draw();
    }
    function measure() { items.forEach(function (it) { it.w = it.el.offsetWidth; it.h = it.el.offsetHeight; }); }

    /* ---------- camera: centre (cx, cy) in map units, k = pixels per unit ---------- */
    var vw = 0, vh = 0, dpr = 1, cx = D.w / 2, cy = D.h / 2, k = 1, kmin = 1, kmax = 9, anim = 0;
    function pad() { return small.matches || !panel.offsetWidth ? 0 : panel.offsetWidth + 20; }
    function padY() { return small.matches ? 136 : 0; }   /* the sheet at the bottom of a phone */
    function sheet() { return small.matches && route.way ? vh * 0.46 : padY(); }
    function fitK() { return Math.min((vw - pad()) / D.w, (vh - padY()) / D.h); }
    function clamp() {
        k = Math.max(kmin, Math.min(kmax, k));
        var mx = vw / 2 / k, my = vh / 2 / k, off = pad() / k * (document.documentElement.dir === 'rtl' ? -1 : 1);
        /* the map may move until its edge reaches the middle of the free space */
        cx = Math.max(Math.min(D.w / 2, mx * 0.5) - Math.max(off, 0), Math.min(D.w - Math.min(D.w / 2, mx * 0.5) - Math.min(off, 0), cx));
        cy = Math.max(Math.min(D.h / 2, my * 0.5) - (route.way ? 50 / k : 0), Math.min(D.h - Math.min(D.h / 2, my * 0.5) + sheet() / k, cy));
    }
    function home() { var d = document.documentElement.dir === 'rtl' ? -1 : 1, f = fitK(); return { x: D.w / 2 - d * pad() / 2 / f, y: D.h / 2 + padY() / 2 / f, k: f }; }
    function resize() {
        vw = root.clientWidth; vh = root.clientHeight; dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
        kmin = fitK() * 0.9; clamp(); draw();
    }
    function fly(x, y, z, ms) {
        cancelAnimationFrame(anim);
        z = Math.max(kmin, Math.min(kmax, z));
        if (calm || !ms) { cx = x; cy = y; k = z; clamp(); draw(); return; }
        var x0 = cx, y0 = cy, l0 = Math.log(k), l1 = Math.log(z), t0 = 0;
        var far = Math.hypot(x - x0, y - y0) * Math.min(k, z) / Math.max(vw, vh), dip = Math.min(0.9, far * 0.35);
        (function step(t) {
            if (!t) { anim = requestAnimationFrame(step); return; }
            if (!t0) t0 = t;
            var q = Math.min((t - t0) / ms, 1), e = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
            k = Math.exp(l0 + (l1 - l0) * e - Math.sin(Math.PI * e) * dip);
            cx = x0 + (x - x0) * e; cy = y0 + (y - y0) * e;
            clamp(); draw();
            if (q < 1) anim = requestAnimationFrame(step);
        })();
    }
    function zoomAt(px, py, f) {
        var wx = cx + (px - vw / 2) / k, wy = cy + (py - vh / 2) / k;
        k = Math.max(kmin, Math.min(kmax, k * f));
        cx = wx - (px - vw / 2) / k; cy = wy - (py - vh / 2) / k;
        clamp(); draw();
    }

    /* ---------- drawing ---------- */
    var img = new Image(), ready = false, mode = 'sat', queued = false, filter = '', sel = '';
    img.onload = function () { ready = true; draw(); };
    img.src = root.getAttribute('data-terrain');
    var P = {}, R = {};
    Object.keys(D.terrain).forEach(function (n) { P[n] = new Path2D(D.terrain[n]); });
    Object.keys(D.roads).forEach(function (n) { R[n] = new Path2D(D.roads[n]); });
    D.places.forEach(function (p) { (p.s || []).forEach(function (s) { s.path = new Path2D(s[0]); }); });
    var dark = window.matchMedia('(prefers-color-scheme: light)');
    function theme() {
        return dark.matches
            ? { land: '#e9e6df', snow: '#ffffff', sand: '#f1dfb4', water: '#9fc3dd', edge: '#7ea8c6', r: ['#ee3d12', '#f58a4b', '#ffffff', '#ffffff'], rc: ['#b92c0a', '#cf6a2e', '#bdb6a8', '#cfc9bd'], grid: 'rgba(22,22,23,.06)', shade: 'rgba(120,120,130,.35)' }
            : { land: '#232326', snow: '#3a3a3f', sand: '#4a4234', water: '#101c2b', edge: '#2b4563', r: ['#ff4a1f', '#ff9a5c', '#8d8d95', '#5f5f67'], rc: ['#5e1808', '#5a3015', '#161617', '#161617'], grid: 'rgba(255,255,255,.035)', shade: 'rgba(0,0,0,.4)' };
    }
    var TINT = { ready: [60, 207, 123], wip: [247, 169, 40], todo: [240, 105, 94], none: [170, 170, 178] };
    function draw() { if (!queued) { queued = true; requestAnimationFrame(render); } }
    function render() {
        queued = false;
        var c = theme(), s = k * dpr, i;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.setTransform(s, 0, 0, s, canvas.width / 2 - cx * s, canvas.height / 2 - cy * s);
        ctx.save();
        ctx.beginPath(); ctx.rect(0, 0, D.w, D.h); ctx.clip();
        if (mode === 'sat') {
            ctx.fillStyle = '#24382a'; ctx.fillRect(0, 0, D.w, D.h);
            /* close up the pixels stay sharp: it is a Minecraft map, after all */
            ctx.imageSmoothingEnabled = s < 2.4; ctx.imageSmoothingQuality = 'high';
            if (ready) ctx.drawImage(img, 0, 0, D.w, D.h);
        } else {
            ctx.fillStyle = c.land; ctx.fillRect(0, 0, D.w, D.h);
            ctx.strokeStyle = c.grid; ctx.lineWidth = 1 / k; ctx.beginPath();
            for (i = 0; i < D.w; i += 44.45) { ctx.moveTo(i, 0); ctx.lineTo(i, D.h); ctx.moveTo(0, i); ctx.lineTo(D.w, i); }
            ctx.stroke();
            ctx.fillStyle = c.snow; ctx.fill(P.snow, 'evenodd');
            ctx.strokeStyle = c.shade; ctx.lineWidth = 1.2 / k; ctx.stroke(P.snow);
            ctx.fillStyle = c.sand; ctx.fill(P.sand, 'evenodd');
            ctx.fillStyle = c.water; ctx.fill(P.water, 'evenodd');
            ctx.strokeStyle = c.edge; ctx.lineWidth = 1.3 / k; ctx.stroke(P.water);
        }
        /* roads, the main ones on top */
        ctx.lineJoin = ctx.lineCap = 'round';
        var base = Math.max(1.1, Math.min(7, Math.pow(k, 0.75) * 1.9)) / k, wid = [1.35, 1.05, 0.85, 0.6];
        ctx.globalAlpha = (mode === 'sat' ? 0.82 : 1) * (route.way ? 0.5 : 1);
        for (i = 4; i >= 1; i--) { ctx.strokeStyle = mode === 'sat' ? 'rgba(10,10,11,.75)' : c.rc[i - 1]; ctx.lineWidth = base * wid[i - 1] + 2 / k; ctx.stroke(R['r' + i]); }
        for (i = 4; i >= 1; i--) { ctx.strokeStyle = mode === 'sat' ? ['#ff5a2e', '#ffa36b', '#f4e3b5', '#d9dde2'][i - 1] : c.r[i - 1]; ctx.lineWidth = base * wid[i - 1]; ctx.stroke(R['r' + i]); }
        ctx.globalAlpha = 1;
        /* outline of the places in the colour of their state: only on the drawn map, the satellite stays clean */
        if (mode === 'map') D.places.forEach(function (p) {
            (p.s || []).forEach(function (sh) {
                var st = mix(sh[1]), rgb = TINT[st].join(','), off = filter && st !== filter, me = p.id === sel;
                ctx.fillStyle = 'rgba(' + rgb + ',' + (off ? 0.04 : me ? 0.5 : 0.34) + ')'; ctx.fill(sh.path);
                ctx.strokeStyle = 'rgba(' + rgb + ',' + (off ? 0.15 : 0.95) + ')'; ctx.lineWidth = (me ? 2.6 : 1.3) / k; ctx.stroke(sh.path);
            });
        });
        if (route.way) drawWay(base);
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,74,31,.55)'; ctx.lineWidth = 1.5 / k; ctx.strokeRect(0, 0, D.w, D.h);
        labels(); scaleState();
    }

    /* Which names fit: important ones first, the small ones appear while zooming in */
    var FROM = { 1: 0, 2: 1.15, 3: 1.9, 4: 2.9 };
    function main(it) { return it.p.id === sel || (route.a && route.a.id === it.p.id) || (route.b && route.b.id === it.p.id); }
    function labels() {
        var placed = [], order = items.slice().sort(function (a, b) { return (main(b) && !b.area) - (main(a) && !a.area) || a.order - b.order; });
        order.forEach(function (it) {
            var me = !!main(it), x = (it.x - cx) * k + vw / 2, y = (it.y - cy) * k + vh / 2;
            var vis = it.label && (k >= FROM[it.t] || ((me || filter) && !it.area)) && (!filter || it.s === filter || (it.area && it.plain && mix(it.p.z) === filter) || zoneMatch(it));
            var text = false;
            if (vis) {
                var g = it.on ? -3 : 3, d = it.plain ? it.h / 2 : 8;   /* hysteresis: names do not flicker */
                /* a place close to the edge of the screen keeps its name readable */
                var lim = vw - 6, w2 = it.w / 2, sh = x > 0 && x < vw ? Math.max(0, 6 - (x - w2)) - Math.max(0, x + w2 - lim) : 0;
                if (sh !== it.sh) { it.sh = sh; it.el.lastChild.style.translate = sh ? Math.round(sh) + 'px' : ''; }
                var b = [x + sh - it.w / 2 - g, y - d - g, x + sh + it.w / 2 + g, y - d + it.h + g];
                text = !placed.some(function (q) { return b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]; });
                if (text) placed.push(b);
            }
            it.on = text;
            /* no room for the name: the coloured dot stays */
            var cl = it.el.classList;
            cl.toggle('on', text); cl.toggle('dot', !text && vis && !it.plain); cl.toggle('sel', me && !it.area);
            /* up close the parts have their own dots: the whole place keeps only its name */
            cl.toggle('group', !it.area && k >= FROM[4] && !!it.p.a && it.p.a.filter(function (a) { return a.z; }).length > 1);
            if (x > -200 && y > -80 && x < vw + 200 && y < vh + 80) it.el.style.transform = 'translate(' + Math.round(x - it.w / 2) + 'px,' + Math.round(y - (it.plain ? it.h / 2 : 8)) + 'px)';
            else if (text || vis) it.el.style.transform = 'translate(-999px,-999px)';
        });
        ['a', 'b'].forEach(function (e) {
            var q = route.on && route[e], pin = pins[e]; pin.hidden = !q;
            if (q) pin.style.transform = 'translate(' + Math.round((q.x - cx) * k + vw / 2) + 'px,' + Math.round((q.y - cy) * k + vh / 2) + 'px)';
        });
    }
    function zoneMatch(it) { return !it.area && it.z.some(function (i) { return zones[i] && zones[i].status === filter; }); }

    /* ---------- hands: mouse, touch, wheel, keyboard ---------- */
    var pts = {}, moved = false, vx = 0, vy = 0, lastT = 0, pinch = 0, downX = 0, downY = 0, tapT = 0, tapX = 0, tapY = 0;
    var stage = $('.bm-stage', root);
    function at(e) { var r = root.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    stage.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button) return;
        cancelAnimationFrame(anim);
        pts[e.pointerId] = at(e); pinch = 0; vx = vy = 0; lastT = e.timeStamp;
        if (Object.keys(pts).length === 1) { moved = false; downX = e.clientX; downY = e.clientY; }
    });
    window.addEventListener('pointermove', function (e) {
        var o = pts[e.pointerId]; if (!o) return;
        var n = at(e), ids = Object.keys(pts);
        if (ids.length === 1) {
            if (!moved && Math.hypot(e.clientX - downX, e.clientY - downY) < 5) return;
            if (!moved) { moved = true; root.classList.add('grab'); try { stage.setPointerCapture(e.pointerId); } catch (x) {} if (small.matches) { panel.classList.remove('full'); note.classList.remove('open'); } }
            var dt = Math.max(1, e.timeStamp - lastT); lastT = e.timeStamp;
            vx = 0.7 * (n.x - o.x) / dt + 0.3 * vx; vy = 0.7 * (n.y - o.y) / dt + 0.3 * vy;
            cx -= (n.x - o.x) / k; cy -= (n.y - o.y) / k; pts[e.pointerId] = n; clamp(); draw();
        } else if (ids.length === 2) {
            moved = true;
            var other = pts[ids[0] === String(e.pointerId) ? ids[1] : ids[0]];
            var d0 = Math.hypot(o.x - other.x, o.y - other.y) || 1, d1 = Math.hypot(n.x - other.x, n.y - other.y) || 1;
            cx -= (n.x - o.x) / 2 / k; cy -= (n.y - o.y) / 2 / k; pts[e.pointerId] = n;
            zoomAt((n.x + other.x) / 2, (n.y + other.y) / 2, d1 / d0);
        }
    });
    function up(e) {
        if (!pts[e.pointerId]) return;
        delete pts[e.pointerId];
        if (Object.keys(pts).length) return;
        root.classList.remove('grab');
        if (moved) {
            setTimeout(function () { moved = false; }, 0);
            if (e.timeStamp - lastT < 60 && !calm) glide();
        } else if (e.type === 'pointerup' && !(e.target.closest && e.target.closest('.bm-l'))) {
            var p = at(e), twice = e.timeStamp - tapT < 300 && Math.hypot(p.x - tapX, p.y - tapY) < 30;
            tapT = twice ? 0 : e.timeStamp; tapX = p.x; tapY = p.y;
            if (twice) step(2, p); else tap(p);
        }
    }
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    function glide() {
        var t0 = performance.now();
        (function go(t) {
            var dt = Math.min(40, Math.max(0, t - t0)); t0 = t;
            vx *= Math.pow(0.995, dt); vy *= Math.pow(0.995, dt);
            cx -= vx * dt / k; cy -= vy * dt / k; clamp(); draw();
            if (Math.hypot(vx, vy) > 0.02) anim = requestAnimationFrame(go);
        })(t0);
    }
    /* a tap on the coloured outline opens the place as well */
    function tap(p) {
        var hit = '';
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        var wx = cx + (p.x - vw / 2) / k, wy = cy + (p.y - vh / 2) / k;
        D.places.forEach(function (q) { (q.s || []).forEach(function (s) { if (ctx.isPointInPath(s.path, wx, wy)) hit = q.id; }); });
        if (route.on) { if (hit) pick(endOf(hit)); else if (route.act && wx > 0 && wy > 0 && wx < D.w && wy < D.h) pick({ x: wx, y: wy }); return; }
        if (hit) select(hit, true); else if (sel) select('');
        if (document.activeElement === search) search.blur();
        if (small.matches && !hit) panel.classList.remove('full');
    }
    stage.addEventListener('wheel', function (e) {
        e.preventDefault(); cancelAnimationFrame(anim);
        var p = at(e), d = e.deltaY * (e.deltaMode === 1 ? 24 : 1);
        zoomAt(p.x, p.y, Math.exp(-Math.max(-160, Math.min(160, d)) * (e.ctrlKey ? 0.01 : 0.0024)));
    }, { passive: false });
    function step(f, p) {
        p = p || { x: vw / 2 + (document.documentElement.dir === 'rtl' ? -1 : 1) * pad() / 2, y: vh / 2 };
        var z = Math.max(kmin, Math.min(kmax, k * f)), wx = cx + (p.x - vw / 2) / k, wy = cy + (p.y - vh / 2) / k;
        fly(wx - (p.x - vw / 2) / z, wy - (p.y - vh / 2) / z, z, 380);
    }
    $('.bm-in', root).addEventListener('click', function () { step(1.8); });
    $('.bm-out', root).addEventListener('click', function () { step(1 / 1.8); });
    $('.bm-home', root).addEventListener('click', function () { var h = home(); fly(h.x, h.y, h.k, 900); });
    function scaleState() { $('.bm-in', root).disabled = k >= kmax - 0.001; $('.bm-out', root).disabled = k <= kmin + 0.001; }
    stage.addEventListener('keydown', function (e) {
        var s = 90 / k, m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
        if (m) { e.preventDefault(); fly(cx + m[0], cy + m[1], k, 180); }
        else if (e.key === '+' || e.key === '=') step(1.5); else if (e.key === '-') step(1 / 1.5);
    });

    /* ---------- satellite / map ---------- */
    $('.bm-modes', root).addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        mode = b.getAttribute('data-mode');
        root.setAttribute('data-mode', mode);
        $$('.bm-modes button', root).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        canvas.classList.remove('swap'); void canvas.offsetWidth; canvas.classList.add('swap');
        draw();
    });

    function curFilter() { return filter; }
    /* ---------- panel: search, filters, list, card ---------- */
    var search = $('#bm-search'), listEl = $('.bm-list', root), cardEl = $('.bm-card', root);
    var ICON = {}; $$('#bm-icons [data-i]').forEach(function (e) { ICON[e.getAttribute('data-i')] = e.innerHTML; });
    function counts() {
        var st = W.stats(all);
        STATES.forEach(function (s) { var b = $('.bm-chips [data-s="' + s + '"] b', root); b.textContent = st.by[s].length; });
        $('.bm-pct', root).textContent = st.pct.ready + '%';
        STATES.forEach(function (s) { $('.bm-bar .b-' + s, root).style.flexGrow = st.by[s].length; });
    }
    $('.bm-chips', root).addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        var s = b.getAttribute('data-s'); filter = filter === s ? '' : s;
        $$('.bm-chips button', root).forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-s') === filter); });
        if (sel) select(''); list(); draw();
    });
    function plain(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f']/g, ''); }
    function zname(i) { return zones[i] ? zones[i].name : ''; }
    function list() {
        var q = plain((route.on ? (route.act && typed ? ends[route.act].value : '') : search.value).trim()), placed = {}, rows = [], filter = route.on ? '' : curFilter();
        D.places.forEach(function (p) {
            var it = byId[p.id]; p.z.forEach(function (i) { placed[i] = 1; });
            var hay = plain([it.label].concat(p.z.map(zname), (p.a || []).map(function (a) { return a.name; })).join(' | '));
            if (!it.label || (q && hay.indexOf(q) < 0)) return;
            if (filter && it.s !== filter && !zoneMatch(it)) return;
            rows.push({ n: it.label, s: it.s, id: p.id, c: p.z.length, top: q && plain(it.label).indexOf(q) === 0 });
        });
        all.forEach(function (z) {
            if (route.on || placed[z.id] || (filter && z.status !== filter) || (q && plain(z.name).indexOf(q) < 0)) return;
            rows.push({ n: shortName(z.name), s: z.status, id: '', c: 1 });
        });
        rows.sort(function (a, b) { return (b.top ? 1 : 0) - (a.top ? 1 : 0) || a.n.localeCompare(b.n); });
        listEl.innerHTML = rows.map(function (r) {
            return '<li><button type="button" class="s-' + r.s + '"' + (r.id ? ' data-id="' + r.id + '"' : ' disabled') + '>' + (ICON[r.s] || ICON.none) +
                '<span>' + W.esc(r.n) + (r.id ? '' : '<small>' + W.esc(tr('mp_unplaced')) + '</small>') + '</span>' + (r.c > 1 ? '<em>' + r.c + '</em>' : '') + '</button></li>';
        }).join('') || '<li class="bm-empty">' + W.esc(tr('mp_empty')) + '</li>';
    }
    search.addEventListener('input', function () { if (sel) select(''); list(); openList(); });
    search.addEventListener('focus', openList);
    $('.bm-dir', root).addEventListener('click', function () { startRoute('a', null); });
    search.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { var b = $('button[data-id]', listEl); if (b) { b.click(); search.blur(); } }
        if (e.key === 'Escape') { search.value = ''; list(); search.blur(); }
    });
    function openList() { if (small.matches) { if (sel) select(''); panel.classList.add('full'); } }
    $('.bm-grip', root).addEventListener('click', function () { panel.classList.toggle('full'); });
    listEl.addEventListener('click', function (e) { var b = e.target.closest('button[data-id]'); if (b) { select(b.getAttribute('data-id'), true); if (document.activeElement) document.activeElement.blur(); } });

    function pill(s) { return '<span class="bm-pill s-' + s + '">' + (ICON[s] || ICON.none) + W.esc(tr(KEYNAME[s])) + '</span>'; }
    function card() {
        var it = byId[sel], p = it.p, h = '';
        h += '<button type="button" class="bm-x" aria-label="Close">' + ICON.x + '</button>';
        h += pill(it.s) + '<h2>' + W.esc(it.label) + '</h2>';
        if (p.z.length > 1) h += '<ul class="bm-zones">' + p.z.map(function (i) { return zones[i] ? '<li class="s-' + zones[i].status + '">' + ICON[zones[i].status] + '<span>' + W.esc(shortName(zones[i].name)) + '</span></li>' : ''; }).join('') + '</ul>';
        var areas = (p.a || []).filter(function (a, n, l) { return !a.z && l.findIndex(function (b) { return b.name === a.name; }) === n; });
        if (areas.length) h += '<p class="bm-areas">' + areas.map(function (a) { return '<span>' + W.esc(a.name) + '</span>'; }).join('') + '</p>';
        if (p.g) h += '<p class="bm-tags">' + p.g.map(function (g) { return '<span>' + W.esc(tr('mp_' + g)) + '</span>'; }).join('') + '</p>';
        h += '<div class="bm-acts"><button type="button" class="bm-godir">' + ICON.dir + '<span>' + W.esc(tr('mp_dir')) + '</span></button>';
        h += '<button type="button" class="bm-copy">' + ICON.link + '<span>' + W.esc(tr('mp_link')) + '</span></button></div>';
        cardEl.innerHTML = h;
    }
    cardEl.addEventListener('click', function (e) {
        if (e.target.closest('.bm-x')) { select(''); return; }
        if (e.target.closest('.bm-godir')) { startRoute('a', endOf(sel)); return; }
        copyLink(e, sel);
    });
    function copyLink(e, hash) {
        var b = e.target.closest('.bm-copy'); if (!b) return;
        var url = location.href.split('#')[0] + '#' + hash, done = function () { $('span', b).textContent = tr('mp_copied'); b.classList.add('ok'); };
        if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () { window.prompt('', url); });
    }
    function select(id, go) {
        if (route.on && id) { pick(endOf(id)); return; }
        sel = id && byId[id] ? id : '';
        panel.classList.toggle('has-card', !!sel); panel.classList.remove('full');
        if (sel) {
            card(); cardEl.classList.remove('in'); void cardEl.offsetWidth; cardEl.classList.add('in');
            var it = byId[sel], z = Math.max(k, { 1: 2.4, 2: 3, 3: 3.6 }[it.t]);
            if (it.p.a) z = Math.max(z, 3.1);
            if (go) {
                var d = document.documentElement.dir === 'rtl' ? -1 : 1;
                fly(it.x - d * pad() / 2 / z, it.y + (small.matches ? Math.min(panel.offsetHeight, vh * 0.5) / 2 / z : 0), z, 1100);
            }
        }
        try { history.replaceState(null, '', sel ? '#' + sel : location.pathname + location.search); } catch (e) {}
        draw();
    }
    window.addEventListener('hashchange', function () { openHash(); });
    function openHash() {
        var h = decodeURIComponent(location.hash.slice(1)), two = h.split('/');
        if (two.length === 2) { var a = endOf(two[0]), b = endOf(two[1]); if (a && b && h !== routeHash()) { route.on = true; route.a = a; route.b = b; route.act = ''; routeView(true); } return true; }
        if (!byId[h]) return false;
        if (route.on) stopRoute();
        if (h !== sel) select(h, true);
        return true;
    }
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && route.on && !document.documentElement.classList.contains('menu-open')) stopRoute();
        else if (e.key === 'Escape' && sel && !document.documentElement.classList.contains('menu-open')) select(''); });

    /* ---------- beta note ---------- */
    var note = $('.bm-note', root);
    note.addEventListener('click', function () { note.classList.toggle('open'); });

    /* ---------- directions from A to B ----------
       Dijkstra on the road network of map-data.js. Big roads are preferred; the stretch between a place
       and the nearest good road is a straight line, and water costs much more than land. */
    var N = D.net, near = [], COST = [3.5, 1, 1.12, 1.3, 1.6], typed = false;
    for (var q0 = 0; q0 < N.n.length / 2; q0++) near.push([]);
    N.e.forEach(function (e) { var d = gap(e[0], e[1]); near[e[0]].push([e[1], e[2], d]); near[e[1]].push([e[0], e[2], d]); });
    function px(i) { return N.n[i * 2]; } function py(i) { return N.n[i * 2 + 1]; }
    function gap(i, j) { return Math.hypot(px(i) - px(j), py(i) - py(j)); }
    var ends = { a: $('.bm-from input', root), b: $('.bm-to input', root) }, pins = { a: $('.bm-pin.a', root), b: $('.bm-pin.b', root) };
    var wayEl = $('.bm-way', root);
    function endOf(id) {
        var m = /^(\d+(?:\.\d+)?),(\d+(?:\.\d+)?)$/.exec(id);
        if (m) return { x: Math.min(+m[1], D.w), y: Math.min(+m[2], D.h) };
        return byId[id] ? { id: id, x: byId[id].x, y: byId[id].y } : null;
    }
    function endName(q) { return !q ? '' : q.id ? byId[q.id].label : tr('mp_point'); }
    function endHash(q) { return q.id || q.x.toFixed(1) + ',' + q.y.toFixed(1); }
    function routeHash() { return route.a && route.b ? endHash(route.a) + '/' + endHash(route.b) : ''; }
    function wet(x, y) { return ctx.isPointInPath(P.water, x, y, 'evenodd'); }
    function offroad(ax, ay, bx, by) {
        var d = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(d / 3)), w = 0;
        for (var i = 0; i < n; i++) { var t = (i + 0.5) / n; if (wet(ax + (bx - ax) * t, ay + (by - ay) * t)) w++; }
        return { c: d * COST[0] * (1 + 4 * w / n), w: w / n * d > 8 };
    }
    /* where somebody standing in q can get on the road */
    function access(q) {
        var l = N.e.map(function (e) {
            var ax = px(e[0]), ay = py(e[0]), dx = px(e[1]) - ax, dy = py(e[1]) - ay;
            var t = Math.max(0, Math.min(1, ((q.x - ax) * dx + (q.y - ay) * dy) / (dx * dx + dy * dy || 1)));
            return { e: e, x: ax + t * dx, y: ay + t * dy, d: Math.hypot(q.x - ax - t * dx, q.y - ay - t * dy) };
        }).sort(function (a, b) { return a.d - b.d; });
        var lim = l[0].d * 1.8 + 30;
        l = l.filter(function (c, i) { return i < 90 && c.d <= lim; });
        l.forEach(function (c) { var o = offroad(q.x, q.y, c.x, c.y); c.c = o.c; c.w = o.w; });
        return l;
    }
    function findWay(A, B) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        var from = access(A), to = access(B), dist = [], prev = [], done = [], i, best, o = offroad(A.x, A.y, B.x, B.y);
        for (i = 0; i < near.length; i++) dist.push(Infinity);
        from.forEach(function (c) { [0, 1].forEach(function (s) { var n = c.e[s], d = c.c + Math.hypot(c.x - px(n), c.y - py(n)) * COST[c.e[2]]; if (d < dist[n]) { dist[n] = d; prev[n] = c; } }); });
        for (;;) {
            var u = -1;
            for (i = 0; i < dist.length; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
            if (u < 0) break;
            done[u] = 1;
            near[u].forEach(function (n) { var d = dist[u] + n[2] * COST[n[1]]; if (d < dist[n[0]]) { dist[n[0]] = d; prev[n[0]] = [u, n[1]]; } });
        }
        best = { c: o.c, direct: true };
        to.forEach(function (c) {
            [0, 1].forEach(function (s) { var n = c.e[s], d = dist[n] + c.c + Math.hypot(c.x - px(n), c.y - py(n)) * COST[c.e[2]]; if (d < best.c) best = { c: d, n: n, t: c }; });
            from.forEach(function (f) { if (f.e === c.e) { var d = f.c + c.c + Math.hypot(f.x - c.x, f.y - c.y) * COST[c.e[2]]; if (d < best.c) best = { c: d, f: f, t: c }; } });
        });
        /* points of the way; l = kind of road used to get there (0 on foot, -1 over water) */
        var pts = [{ x: A.x, y: A.y }], back = [], n, p;
        if (best.direct) pts.push({ x: B.x, y: B.y, l: o.w ? -1 : 0 });
        else {
            var t = best.t, f = best.f;
            if (!f) {
                for (n = best.n; ; n = p[0]) { p = prev[n]; back.push({ x: px(n), y: py(n), l: p.e ? p.e[2] : p[1], j: near[n].length }); if (p.e) { f = p; break; } }
                back.reverse();
            }
            pts.push({ x: f.x, y: f.y, l: f.w ? -1 : 0 });
            pts = pts.concat(back);
            pts.push({ x: t.x, y: t.y, l: t.e[2] }, { x: B.x, y: B.y, l: t.w ? -1 : 0 });
        }
        pts = pts.filter(function (q, i) { return !i || Math.hypot(q.x - pts[i - 1].x, q.y - pts[i - 1].y) > 0.05; });
        pts[0].d = 0;
        for (i = 1; i < pts.length; i++) pts[i].d = pts[i - 1].d + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
        return describe(pts);
    }
    function describe(pts) {
        var len = pts[pts.length - 1].d, i, steps = [], share = {};
        function spot(d) {
            d = Math.max(0, Math.min(len, d));
            for (var i = 1; i < pts.length - 1 && pts[i].d < d; i++);
            var a = pts[i - 1], b = pts[i], t = (d - a.d) / (b.d - a.d || 1);
            return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
        }
        function bearing(d, e) { var a = spot(d), b = spot(e); return Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI; }
        function turn(d) { var t = bearing(d, d + 9) - bearing(d - 9, d); return ((t + 540) % 360) - 180; }
        for (i = 1; i < pts.length; i++) {
            var l = pts[i].l, d = pts[i - 1].d, last = steps[steps.length - 1];
            share[l] = (share[l] || 0) + pts[i].d - d;
            if (!last) { steps.push({ l: l, d: 0, b: bearing(0, 12) }); continue; }
            var run = 0, j = i;
            while (j < pts.length && pts[j].l === l) { run = pts[j].d - d; j++; }
            /* a few metres of another road are not worth a line */
            if (l !== last.l && run >= 6 && last.d2 !== l) {
                if (d - last.d < 6) { last.l = l; continue; }
                steps.push({ l: l, d: d, t: turn(d) });
            } else if (l === last.l && pts[i - 1].j > 2 && Math.abs(turn(d)) > 50 && d - last.d > 8) steps.push({ l: l, d: d, t: turn(d) });
        }
        /* places along the way, each one in the step that goes by it */
        D.places.forEach(function (p) {
            if ((route.a.id === p.id) || (route.b.id === p.id)) return;
            var m = 15, at = -1;
            for (var d = 0; d <= len; d += 4) { var q = spot(d), g = Math.hypot(q.x - p.x, q.y - p.y); if (g < m) { m = g; at = d; } }
            if (at < 0) return;
            for (var i = steps.length - 1; i > 0 && steps[i].d > at; i--);
            (steps[i].by = steps[i].by || []).push({ d: at, id: p.id });
        });
        steps.forEach(function (s) { if (s.by) s.by.sort(function (a, b) { return a.d - b.d; }); });
        var road = new Path2D(), foot = new Path2D(), roadLen = 0;
        for (i = 1; i < pts.length; i++) {
            var w = pts[i].l > 0 ? road : foot; w.moveTo(pts[i - 1].x, pts[i - 1].y); w.lineTo(pts[i].x, pts[i].y);
        }
        return { pts: pts, steps: steps, len: len, share: share, road: road, foot: foot, p: calm ? 1 : 0 };
    }
    function drawWay(base) {
        var w = route.way, show = w.len * w.p, line = Math.max(5, Math.min(11, base * k * 1.5)), i, a, b, t;
        var road = w.road, foot = w.foot;
        if (w.p < 1) {   /* the way draws itself from A to B */
            road = new Path2D(); foot = new Path2D();
            for (i = 1; i < w.pts.length && w.pts[i - 1].d < show; i++) {
                a = w.pts[i - 1]; b = w.pts[i]; t = Math.min(1, (show - a.d) / (b.d - a.d));
                var q = b.l > 0 ? road : foot; q.moveTo(a.x, a.y); q.lineTo(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
            }
        }
        ctx.strokeStyle = 'rgba(8,16,32,.55)'; ctx.lineWidth = (line + 6) / k; ctx.stroke(road);
        ctx.strokeStyle = '#fff'; ctx.lineWidth = (line + 3) / k; ctx.stroke(road);
        ctx.strokeStyle = '#2b7fff'; ctx.lineWidth = line / k; ctx.stroke(road);
        ctx.setLineDash([0.01, 11 / k]);
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 8 / k; ctx.stroke(foot);
        ctx.strokeStyle = '#2b7fff'; ctx.lineWidth = 5.5 / k; ctx.stroke(foot);
        ctx.setLineDash([]);
    }
    function grow() {
        var w = route.way, t0 = 0;
        if (!w || calm) { draw(); return; }
        requestAnimationFrame(function go(t) {
            if (route.way !== w) return;
            if (!t0) t0 = t;
            var q = Math.min(1, (t - t0) / 1500); w.p = 1 - Math.pow(1 - q, 2.4); draw();
            if (q < 1) requestAnimationFrame(go);
        });
    }
    function startRoute(act, to) {
        sel = ''; panel.classList.remove('has-card');
        route.on = true; route.a = null; route.b = to; route.act = act; route.way = null;
        typed = false; note.classList.remove('open'); routeView();
        if (!small.matches) ends[act].focus(); else if (!to) panel.classList.add('full');
    }
    function stopRoute() {
        route.on = false; route.a = route.b = route.way = null; route.act = '';
        panel.classList.remove('has-route', 'has-way', 'full'); list();
        try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
        draw();
    }
    function pick(q) {
        if (!q || !route.act) return;
        route[route.act] = q; typed = false;
        route.act = !route.a ? 'a' : !route.b ? 'b' : '';
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        routeView(true);
        if (route.act && !small.matches) ends[route.act].focus();
    }
    function routeView(fresh) {
        var both = route.a && route.b;
        if (both && (fresh || !route.way)) { route.way = findWay(route.a, route.b); } else if (!both) route.way = null;
        panel.classList.add('has-route'); panel.classList.toggle('has-way', !!both && !route.act);
        ['a', 'b'].forEach(function (e) { if (!(typed && route.act === e)) ends[e].value = endName(route[e]); ends[e].parentNode.classList.toggle('act', route.act === e); });
        if (both) {
            steps();
            if (fresh) { panel.classList.remove('full'); note.classList.remove('open'); frame(); grow(); }
            try { history.replaceState(null, '', '#' + routeHash()); } catch (e) {}
        }
        list(); draw();
    }
    function frame() {
        var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, d = document.documentElement.dir === 'rtl' ? -1 : 1, low = small.matches ? vh * 0.46 : 0;
        route.way.pts.forEach(function (p) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); });
        var z = Math.min((vw - pad() - (small.matches ? 90 : 200)) / Math.max(20, x1 - x0), (vh - low - (small.matches ? 150 : 200)) / Math.max(20, y1 - y0), 4.2);
        z = Math.max(kmin, z);
        /* the pins stand above their point, under the buttons at the top */
        fly(small.matches && z * D.w < vw ? D.w / 2 : (x0 + x1) / 2 - d * pad() / 2 / z, (y0 + y1) / 2 + (low / 2 - 45) / z, z, 1100);
    }
    function roadName(l) { return l > 0 ? tr('mp_road').replace('#', 'LV' + l) : tr(l ? 'mp_water' : 'mp_off'); }
    function steps() {
        var w = route.way, h = '<div class="bm-share" aria-hidden="true">', keys = ['1', '2', '3', '4', '0', '-1'].filter(function (l) { return (w.share[l] || 0) / w.len > 0.01; });
        h += keys.map(function (l) { return '<i class="r' + l + '" style="flex-grow:' + Math.round(w.share[l]) + '"></i>'; }).join('') + '</div><p class="bm-legend">';
        h += keys.map(function (l) { return '<span><i class="r' + l + '"></i>' + W.esc(roadName(+l)) + ' ' + Math.max(1, Math.round(w.share[l] / w.len * 100)) + '%</span>'; }).join('') + '</p><ol class="bm-steps">';
        h += '<li class="end"><b class="bm-dot a">A</b><div><strong>' + W.esc(endName(route.a)) + '</strong></div></li>';
        w.steps.forEach(function (s, i) {
            var head = s.t === undefined ? '' : Math.abs(s.t) < 32 ? 'mp_on' : s.t > 0 ? 'mp_right' : 'mp_left';
            var rot = s.t === undefined ? s.b + 90 : Math.abs(s.t) < 32 ? 0 : s.t > 0 ? 90 : -90;
            h += '<li><button type="button" data-d="' + s.d + '"><span class="ar" style="transform:rotate(' + Math.round(rot) + 'deg)">' + ICON.up + '</span><div><strong>' + W.esc(head ? tr(head) : tr('mp_go')) + '</strong><em><i class="r' + s.l + '"></i>' + W.esc(roadName(s.l)) + '</em>' +
                (s.by ? '<small>' + W.esc(tr('mp_by')) + ' ' + W.esc(s.by.slice(0, 5).map(function (b) { return byId[b.id].label; }).join(', ')) + '</small>' : '') + '</div></button></li>';
        });
        h += '<li class="end"><b class="bm-dot b">B</b><div><strong>' + W.esc(endName(route.b)) + '</strong></div></li></ol>';
        wayEl.innerHTML = h + '<button type="button" class="bm-copy">' + ICON.link + '<span>' + W.esc(tr('mp_link')) + '</span></button>';
    }
    wayEl.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-d]');
        if (!b) { copyLink(e, routeHash()); return; }
        var d = +b.getAttribute('data-d'), w = route.way, i = 1; while (i < w.pts.length - 1 && w.pts[i].d <= d) i++;
        var q = w.pts[i - 1], z = Math.max(k, 3.4);
        fly(q.x - (document.documentElement.dir === 'rtl' ? -1 : 1) * pad() / 2 / z, q.y + (small.matches ? vh * 0.23 / z : 0), z, 800);
    });
    ['a', 'b'].forEach(function (e) {
        var f = ends[e];
        f.addEventListener('focus', function () { route.act = e; typed = false; f.select(); routeView(); if (small.matches) panel.classList.add('full'); });
        f.addEventListener('input', function () { typed = true; list(); });
        f.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { var b = $('button[data-id]', listEl); if (b && typed && f.value.trim()) pick(endOf(b.getAttribute('data-id'))); } });
    });
    $('.bm-swap', root).addEventListener('click', function () {
        var t = route.a; route.a = route.b; route.b = t; typed = false;
        route.act = !route.a ? 'a' : !route.b ? 'b' : ''; routeView(true);
    });
    $('.bm-end', root).addEventListener('click', stopRoute);

    /* ---------- start ---------- */
    try { setZones(JSON.parse($('#bm-zones').textContent.replace(/<!--[^>]*-->/g, ''))); } catch (e) { setZones([]); }
    resize(); paint();
    var h0 = home();
    if (calm) { cx = h0.x; cy = h0.y; k = h0.k; } else { cx = h0.x; cy = h0.y; k = h0.k * 1.5; }
    clamp(); draw();
    var wait = calm ? 0 : document.documentElement.classList.contains('intro-on') ? 1900 : 350;
    setTimeout(function () {
        root.classList.add('go');
        if (!openHash()) fly(h0.x, h0.y, h0.k, 1500);
    }, wait);
    fetch(W.URL + '/rest/v1/wbtd_zones?select=id,name,status&order=position.asc,id.asc', { headers: { apikey: W.KEY } })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (rows) { if (rows.length) { setZones(rows); paint(); } })
        .catch(function () { /* keep the built-in copy */ });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); draw(); });
    window.addEventListener('resize', resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(root);
    if (dark.addEventListener) dark.addEventListener('change', draw);
    new MutationObserver(function () { list(); if (sel) card(); if (route.on) routeView(); measure(); clamp(); draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
})();
