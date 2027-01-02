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

    var route = { on: false, stops: [], act: -1, ways: [], way: null, hot: null };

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
    /* roads and routes with rounded corners */
    function trace(path, l) {
        path.moveTo(l[0][0], l[0][1]);
        for (var i = 1; i < l.length - 1; i++) {
            var a = l[i - 1], p = l[i], b = l[i + 1], da = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, db = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, r = Math.min(5, da / 2, db / 2);
            path.lineTo(p[0] - (p[0] - a[0]) * r / da, p[1] - (p[1] - a[1]) * r / da);
            path.quadraticCurveTo(p[0], p[1], p[0] + (b[0] - p[0]) * r / db, p[1] + (b[1] - p[1]) * r / db);
        }
        path.lineTo(l[l.length - 1][0], l[l.length - 1][1]);
    }
    Object.keys(D.roads).forEach(function (n) {
        R[n] = new Path2D();
        D.roads[n].split('M').forEach(function (l) { if (l) trace(R[n], l.split('L').map(function (p) { return p.split(' ').map(Number); })); });
    });
    D.places.forEach(function (p) { (p.s || []).forEach(function (s) { s.path = new Path2D(s[0]); }); });
    var dark = window.matchMedia('(prefers-color-scheme: light)');
    function theme() {
        return dark.matches
            ? { land: '#e9e6df', snow: '#ffffff', sand: '#f1dfb4', water: '#9fc3dd', edge: '#7ea8c6', r: ['#ee3d12', '#f58a4b', '#ffffff', '#ffffff'], rc: ['#b92c0a', '#cf6a2e', '#bdb6a8', '#cfc9bd'], grid: 'rgba(22,22,23,.06)', shade: 'rgba(120,120,130,.35)' }
            : { land: '#303034', snow: '#4a4a50', sand: '#4a4234', water: '#101c2b', edge: '#2b4563', r: ['#ff4a1f', '#ff9a5c', '#8d8d95', '#5f5f67'], rc: ['#5e1808', '#5a3015', '#161617', '#161617'], grid: 'rgba(255,255,255,.035)', shade: 'rgba(0,0,0,.4)' };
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
            /* a hint of the real woods and hills under the flat colours */
            if (ready) { ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = dark.matches ? 0.45 : 0.4; ctx.drawImage(img, 0, 0, D.w, D.h); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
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
        if (route.way) drawWays(base);
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,74,31,.55)'; ctx.lineWidth = 1.5 / k; ctx.strokeRect(0, 0, D.w, D.h);
        labels(); scaleState();
    }

    /* Which names fit: important ones first, the small ones appear while zooming in */
    var FROM = { 1: 0, 2: 1.15, 3: 1.9, 4: 2.9 };
    function main(it) { return it.p.id === sel || route.stops.some(function (q) { return q && q.id === it.p.id; }); }
    function labels() {
        marks();
        /* names keep clear of the bubbles on the routes */
        var placed = bubbles.filter(function (b) { return b && !b.hidden; }).map(function (b) { var w = b.textContent.length * 4.3 + 14; return [b.px - w, b.py - 16, b.px + w, b.py + 16]; }), order = items.slice().sort(function (a, b) { return (main(b) && !b.area) - (main(a) && !a.area) || a.order - b.order; });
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
        if (route.on) { if (route.act < 0 && tapWay(wx, wy)) return; if (hit) pick(endOf(hit)); else if (route.act < 0) ask.hidden = true; else if (wx > 0 && wy > 0 && wx < D.w && wy < D.h) pick({ x: wx, y: wy }); return; }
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
        var q = plain((route.on ? (route.act >= 0 && typed ? inputs()[route.act].value : '') : search.value).trim()), placed = {}, rows = [], filter = route.on ? '' : curFilter();
        D.places.forEach(function (p) {
            var it = byId[p.id]; p.z.forEach(function (i) { placed[i] = 1; });
            var hay = plain([it.label].concat(p.z.map(zname), (p.a || []).map(function (a) { return a.name; })).join(' | '));
            if (!it.label || (q && hay.indexOf(q) < 0)) return;
            if (filter && it.s !== filter && !zoneMatch(it)) return;
            rows.push({ n: it.label, s: it.s, id: p.id, top: q && plain(it.label).indexOf(q) === 0 });
        });
        all.forEach(function (z) {
            if (route.on || placed[z.id] || (filter && z.status !== filter) || (q && plain(z.name).indexOf(q) < 0)) return;
            rows.push({ n: shortName(z.name), s: z.status, id: '' });
        });
        rows.sort(function (a, b) { return (b.top ? 1 : 0) - (a.top ? 1 : 0) || a.n.localeCompare(b.n); });
        listEl.innerHTML = rows.map(function (r) {
            return '<li><button type="button" class="s-' + r.s + '"' + (r.id ? ' data-id="' + r.id + '"' : ' disabled') + '>' + (ICON[r.s] || ICON.none) +
                '<span>' + W.esc(r.n) + (r.id ? '' : '<small>' + W.esc(tr('mp_unplaced')) + '</small>') + '</span>' + '</button></li>';
        }).join('') || '<li class="bm-empty">' + W.esc(tr('mp_empty')) + '</li>';
    }
    search.addEventListener('input', function () { if (sel) select(''); list(); openList(); });
    search.addEventListener('focus', openList);
    $('.bm-dir', root).addEventListener('click', function () { startRoute(); });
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
        if (e.target.closest('.bm-godir')) { startRoute(endOf(sel)); return; }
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
        if (two.length > 1) { var l = two.map(endOf); if (l.every(Boolean) && l.length <= MAX && h !== routeHash()) { sel = ''; panel.classList.remove('has-card'); route.on = true; route.stops = l; route.act = -1; typed = false; rows(); routeView(true); } return true; }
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

    /* ---------- directions: from A to B, with stops and alternative ways ----------
       Dijkstra on the road network of map-data.js. Big roads are preferred; the stretch between a place
       and the nearest good road is a straight line, and water costs much more than land. */
    var N = D.net, near = [], COST = [3.5, 1, 1.04, 1.1, 1.25], MAX = 8, typed = false, LET = 'ABCDEFGH';
    for (var q0 = 0; q0 < N.n.length / 2; q0++) near.push([]);
    N.e.forEach(function (e, i) { var d = gap(e[0], e[1]); near[e[0]].push([e[1], e[2], d, i]); near[e[1]].push([e[0], e[2], d, i]); });
    function px(i) { return N.n[i * 2]; } function py(i) { return N.n[i * 2 + 1]; }
    function gap(i, j) { return Math.hypot(px(i) - px(j), py(i) - py(j)); }
    var routeEl = $('.bm-route', root), rowsEl = $('.bm-ends', root), wayEl = $('.bm-way', root), sumEl = $('.bm-sum', root), ask = $('.bm-ask', root);
    var pins = [], bubbles = [];
    function endOf(id) {
        var m = /^(\d+(?:\.\d+)?),(\d+(?:\.\d+)?)$/.exec(id);
        if (m) return { x: Math.min(+m[1], D.w), y: Math.min(+m[2], D.h) };
        return byId[id] ? { id: id, x: byId[id].x, y: byId[id].y } : null;
    }
    function endName(q) { return !q ? '' : q.id ? byId[q.id].label : tr('mp_point'); }
    function endHash(q) { return q.id || q.x.toFixed(1) + ',' + q.y.toFixed(1); }
    function full() { return route.stops.every(Boolean); }
    function routeHash() { return route.on && full() ? route.stops.map(endHash).join('/') : ''; }
    function inputs() { return $$('input', rowsEl); }

    /* --- the calculation --- */
    function wet(x, y) { return ctx.isPointInPath(P.water, x, y, 'evenodd'); }
    function offroad(ax, ay, bx, by) {
        var d = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(d / 3)), w = 0;
        for (var i = 0; i < n; i++) { var t = (i + 0.5) / n; if (wet(ax + (bx - ax) * t, ay + (by - ay) * t)) w++; }
        return { c: d * COST[0] * (1 + 4 * w / n), w: w / n * d > 8 };
    }
    /* where somebody standing in q can get on the road */
    function access(q) {
        if (q.acc) return q.acc;
        var l = N.e.map(function (e, i) {
            var ax = px(e[0]), ay = py(e[0]), dx = px(e[1]) - ax, dy = py(e[1]) - ay;
            var t = Math.max(0, Math.min(1, ((q.x - ax) * dx + (q.y - ay) * dy) / (dx * dx + dy * dy || 1)));
            return { e: e, i: i, x: ax + t * dx, y: ay + t * dy, d: Math.hypot(q.x - ax - t * dx, q.y - ay - t * dy) };
        }).sort(function (a, b) { return a.d - b.d; });
        var lim = l[0].d * 1.8 + 30;
        l = l.filter(function (c, i) { return i < 90 && c.d <= lim; });
        l.forEach(function (c) { var o = offroad(q.x, q.y, c.x, c.y); c.c = o.c; c.w = o.w; });
        return (q.acc = l);
    }
    /* best way between two stops; pen makes some roads dearer, to look for another way */
    function leg(A, B, pen) {
        var from = access(A), to = access(B), dist = [], prev = [], done = [], i, o = offroad(A.x, A.y, B.x, B.y);
        function cost(l, e, d) { return d * COST[l] * (pen[e] || 1); }
        for (i = 0; i < near.length; i++) dist.push(Infinity);
        from.forEach(function (c) { [0, 1].forEach(function (s) { var n = c.e[s], d = c.c + cost(c.e[2], c.i, Math.hypot(c.x - px(n), c.y - py(n))); if (d < dist[n]) { dist[n] = d; prev[n] = c; } }); });
        for (;;) {
            var u = -1;
            for (i = 0; i < dist.length; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
            if (u < 0) break;
            done[u] = 1;
            near[u].forEach(function (n) { var d = dist[u] + cost(n[1], n[3], n[2]); if (d < dist[n[0]]) { dist[n[0]] = d; prev[n[0]] = [u, n[1], n[3]]; } });
        }
        var best = { c: o.c, direct: true };
        to.forEach(function (c) {
            [0, 1].forEach(function (s) { var n = c.e[s], d = dist[n] + c.c + cost(c.e[2], c.i, Math.hypot(c.x - px(n), c.y - py(n))); if (d < best.c) best = { c: d, n: n, t: c }; });
            from.forEach(function (f) { if (f.e === c.e) { var d = f.c + c.c + cost(c.e[2], c.i, Math.hypot(f.x - c.x, f.y - c.y)); if (d < best.c) best = { c: d, f: f, t: c }; } });
        });
        /* points of the way; l = kind of road used to get there (0 on foot, -1 over water), e = its stretch */
        var pts = [{ x: A.x, y: A.y }], back = [], n, p, used = [], sum = 0;
        if (best.direct) { pts.push({ x: B.x, y: B.y, l: o.w ? -1 : 0 }); sum = o.c; }
        else {
            var t = best.t, f = best.f;
            if (!f) {
                for (n = best.n; ; n = p[0]) { p = prev[n]; back.push({ x: px(n), y: py(n), l: p.e ? p.e[2] : p[1], e: p.e ? p.i : p[2], n: n }); if (p.e) { f = p; break; } }
                back.reverse();
            }
            pts.push({ x: f.x, y: f.y, l: f.w ? -1 : 0 });
            pts = pts.concat(back);
            pts.push({ x: t.x, y: t.y, l: t.e[2], e: t.i }, { x: B.x, y: B.y, l: t.w ? -1 : 0 });
            sum = f.c + t.c;
        }
        pts = pts.filter(function (q, i) { return !i || Math.hypot(q.x - pts[i - 1].x, q.y - pts[i - 1].y) > 0.05; });
        if (pts.length < 2) pts.push({ x: B.x + 0.1, y: B.y, l: 0 });
        pts[0].d = 0;
        for (i = 1; i < pts.length; i++) {
            var g = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); pts[i].d = pts[i - 1].d + g;
            if (pts[i].e !== undefined) { used.push([pts[i].e, g]); sum += g * COST[pts[i].l]; }
        }
        return { pts: pts, used: used, c: sum, len: pts[pts.length - 1].d };
    }
    function trip(pen) {
        var w = { legs: [], c: 0, len: 0, used: {}, seq: [], road: 0 };
        for (var i = 1; i < route.stops.length; i++) {
            var g = leg(route.stops[i - 1], route.stops[i], pen); g.at = w.len;
            w.legs.push(g); w.c += g.c; w.len += g.len;
            g.used.forEach(function (u) { w.used[u[0]] = Math.max(w.used[u[0]] || 0, u[1]); w.seq.push(u[0]); });
        }
        Object.keys(w.used).forEach(function (e) { w.road += w.used[e]; });
        return w;
    }
    /* the best way, then others that are really different and not much worse */
    function findWays() {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        var best = trip({}), list = [best], tries = [], n = best.seq.length;
        function add(t) {
            /* no long walks: they are not another road */
            if (list.length > 2 || t.c > best.c * 1.4 || t.len - t.road > best.len - best.road + 15) return;
            var fresh = list.every(function (o) {
                var same = 0; Object.keys(t.used).forEach(function (e) { if (o.used[e]) same += Math.min(o.used[e], t.used[e]); });
                return same < 0.78 * Math.max(t.road, 1) && t.road - same > 18;
            });
            if (fresh) list.push(t);
        }
        [1.3, 1.7, 2.5, 4].forEach(function (f) { var pen = {}; list.forEach(function (w) { w.seq.forEach(function (e) { pen[e] = f; }); }); add(trip(pen)); });
        for (var s = 0; s < 4; s++) { var pen = {}; best.seq.slice(Math.floor(n * s / 4), Math.ceil(n * (s + 1) / 4)).forEach(function (e) { pen[e] = 6; }); tries.push(trip(pen)); }
        tries.sort(function (a, b) { return a.c - b.c; }).forEach(add);
        list = [best].concat(list.slice(1).sort(function (a, b) { return a.c - b.c; }));
        list.forEach(describe);
        var named = {};
        list.forEach(function (w) {
            /* "via": a known place, as far as possible from the other ways */
            var top = -1; w.via = '';
            w.by.forEach(function (b) {
                var q = byId[b.id], far = Math.min.apply(0, [45].concat(list.map(function (o) { return o === w ? 45 : away(o, q.x, q.y); }))), v = far + q.p.f * 2;
                if (!named[b.id] && v > top) { top = v; w.via = b.id; }
            });
            named[w.via] = 1;
            w.diff = Math.round((w.len / best.len - 1) * 100);
            /* where the bubble goes: the point furthest from the other ways */
            var m = -1;
            for (var d = w.len * 0.06; list.length > 1 && d < w.len * 0.94; d += 6) {
                var q = spot(w, d), g = Math.min.apply(0, list.map(function (o) { return o === w ? 1e9 : away(o, q.x, q.y); }));
                if (g > m) { m = g; w.mid = q; }
            }
        });
        return list;
    }
    function spot(w, d) {
        d = Math.max(0, Math.min(w.len - 0.01, d));
        var g = w.legs[w.legs.length - 1]; for (var j = 0; j < w.legs.length; j++) if (d < w.legs[j].at + w.legs[j].len) { g = w.legs[j]; break; }
        return along(g, d - g.at);
    }
    function along(g, d) {
        d = Math.max(0, Math.min(g.len, d));
        for (var i = 1; i < g.pts.length - 1 && g.pts[i].d < d; i++);
        var a = g.pts[i - 1], b = g.pts[i], t = (d - a.d) / (b.d - a.d || 1);
        return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    }
    function away(w, x, y) {
        var m = 1e9;
        w.legs.forEach(function (g) {
            for (var i = 1; i < g.pts.length; i++) {
                var a = g.pts[i - 1], b = g.pts[i], dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1)));
                m = Math.min(m, Math.hypot(x - a.x - t * dx, y - a.y - t * dy));
            }
        });
        return m;
    }
    function angle(t) { return ((t % 360) + 540) % 360 - 180; }
    function reach(n, from, left) { return left <= 0 || near[n].some(function (m) { return m[0] !== from && reach(m[0], n, left - m[2]); }); }
    /* a real crossing: some other road, long enough to be seen, leaves from here */
    function crossing(pts, i) {
        var q = pts[i]; if (q.n === undefined || near[q.n].length < 3) return false;
        function dir(x, y) { return Math.atan2(y - q.y, x - q.x) * 180 / Math.PI; }
        var a = dir(pts[i - 1].x, pts[i - 1].y), b = pts[i + 1] ? dir(pts[i + 1].x, pts[i + 1].y) : a;
        return near[q.n].some(function (m) { var c = dir(px(m[0]), py(m[0])); return Math.abs(angle(c - a)) > 12 && Math.abs(angle(c - b)) > 12 && reach(m[0], q.n, 14 - m[2]); });
    }
    function describe(w) {
        var mine = {}; route.stops.forEach(function (q) { if (q.id) mine[q.id] = 1; });
        w.by = [];
        w.legs.forEach(function (g) {
            var pts = g.pts, steps = [], i;
            function bearing(d, e) { var a = along(g, d), b = along(g, e); return Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI; }
            function turn(d) { return angle(bearing(d, Math.min(g.len, d + 9)) - bearing(Math.max(0, d - 9), d)); }
            function kind(l) { return l > 0 ? 1 : l; }
            for (i = 1; i < pts.length; i++) {
                var k = kind(pts[i].l), d = pts[i - 1].d, last = steps[steps.length - 1], run = 0;
                for (var j = i; j < pts.length && kind(pts[j].l) === k; j++) run = pts[j].d - d;
                if (!last) { if (run >= 6 || j === pts.length) steps.push({ k: k, d: 0, b: bearing(0, 12) }); }
                else if (k !== last.k && run >= 6) steps.push({ k: k, d: d, t: turn(d), sw: true });
                else if (k === 1 && crossing(pts, i - 1) && Math.abs(turn(d)) > 38 && d - last.d > 9 && g.len - d > 5) steps.push({ k: k, d: d, t: turn(d) });
            }
            D.places.forEach(function (p) {
                if (mine[p.id]) return;
                var m = 15, at = -1, q, e;
                for (var d = 0; d <= g.len; d += 4) { q = along(g, d); e = Math.hypot(q.x - p.x, q.y - p.y); if (e < m) { m = e; at = d; } }
                if (at < 0) return;
                for (var i = steps.length - 1; i > 0 && steps[i].d > at; i--);
                var b = { d: at, id: p.id }; w.by.push(b);
                var nx = steps[i + 1];
                if (nx && nx.d - at < 16) i++;
                (steps[i].by = steps[i].by || []).push(b);
            });
            steps.forEach(function (s, n) {
                if (!s.by) return;
                s.by.sort(function (a, b) { return a.d - b.d; });
                if (n && Math.abs(s.by[0].d - s.d) < 16) s.near = s.by.shift().id;
            });
            g.steps = steps;
        });
        w.p = calm ? 1 : 0;
    }

    /* --- drawing on the map --- */
    function strokes(w, show) {
        var road = new Path2D(), foot = new Path2D();
        w.legs.forEach(function (g) {
            var run = [], was = null;
            function flush() { if (run.length > 1) trace(was ? road : foot, run); }
            for (var i = 1; i < g.pts.length; i++) {
                var a = g.pts[i - 1], b = g.pts[i], r = b.l > 0;
                if (g.at + a.d >= show) break;
                if (r !== was) { flush(); run = [[a.x, a.y]]; was = r; }
                var t = Math.min(1, (show - g.at - a.d) / (b.d - a.d || 1));
                run.push([a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t]);
            }
            flush();
        });
        return { road: road, foot: foot };
    }
    function drawWays(base) {
        var line = Math.max(5, Math.min(11, base * k * 1.5));
        route.ways.forEach(function (w) { if (w !== route.way) one(w, false); });
        one(route.way, true);
        function one(w, on) {
            if (!w.all) w.all = strokes(w, Infinity);
            var s = on && w.p < 1 ? strokes(w, w.len * w.p) : w.all, z = on ? line : line * 0.8;
            function put(path, c, l) { ctx.strokeStyle = c; ctx.lineWidth = l / k; ctx.stroke(path); }
            put(s.road, 'rgba(8,16,32,.5)', z + 6); put(s.road, on ? '#fff' : '#eef3fa', z + 3); put(s.road, on ? '#2b7fff' : '#8ea6c6', z);
            ctx.setLineDash([0.01, 11 / k]);
            put(s.foot, 'rgba(8,16,32,.5)', 10); put(s.foot, '#fff', 8); put(s.foot, on ? '#2b7fff' : '#8ea6c6', 5.5);
            ctx.setLineDash([]);
        }
        if (route.hot !== null) {
            var q = spot(route.way, route.hot);
            ctx.beginPath(); ctx.arc(q.x, q.y, 9 / k, 0, 7); ctx.fillStyle = '#2b7fff'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5 / k; ctx.stroke();
        }
    }
    function marks() {
        function at(e, q) { e.style.transform = 'translate(' + Math.round((q.x - cx) * k + vw / 2) + 'px,' + Math.round((q.y - cy) * k + vh / 2) + 'px)'; }
        route.stops.forEach(function (q, i) {
            var e = pins[i];
            if (!e) { e = pins[i] = document.createElement('b'); e.innerHTML = '<span></span>'; layer.appendChild(e); }
            e.hidden = !q || !route.on; if (!q) return;
            e.className = 'bm-pin ' + tone(i); e.firstChild.textContent = LET[i]; at(e, q);
        });
        pins.forEach(function (e, i) { if (i >= route.stops.length) e.hidden = true; });
        for (var i = 0; i < 3; i++) {
            var w = route.ways.length > 1 && route.ways[i], b = bubbles[i];
            if (!b) { if (!w) continue; b = bubbles[i] = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; layer.appendChild(b); b.addEventListener('click', choose.bind(null, i)); }
            b.hidden = !w || !w.mid; if (b.hidden) continue;
            b.className = 'bm-bub' + (w === route.way ? ' on' : ''); b.textContent = i && w.diff ? (w.diff > 0 ? '+' : '\u2212') + Math.abs(w.diff) + '%' : i ? '=' : tr('mp_best'); at(b, w.mid);
            b.px = (w.mid.x - cx) * k + vw / 2; b.py = (w.mid.y - cy) * k + vh / 2;
        }
    }
    function tone(i) { return i === 0 ? 'a' : i === route.stops.length - 1 ? 'b' : 'm'; }
    function grow() {
        var w = route.way, t0 = 0;
        if (!w || calm) { draw(); return; }
        w.p = 0;
        requestAnimationFrame(function go(t) {
            if (route.way !== w) return;
            if (!t0) t0 = t;
            var q = Math.min(1, (t - t0) / 1400); w.p = 1 - Math.pow(1 - q, 2.4); draw();
            if (q < 1) requestAnimationFrame(go);
        });
    }
    function choose(i) { if (moved || route.ways[i] === route.way) return; route.way = route.ways[i]; route.hot = null; steps(); grow(); }
    /* a tap on a grey way picks it */
    function tapWay(x, y) {
        if (route.ways.length < 2) return false;
        var d = route.ways.map(function (w) { return away(w, x, y) * k; }), cur = route.ways.indexOf(route.way), b = -1;
        d.forEach(function (v, i) { if (i !== cur && v < 13 && v < d[cur] && (b < 0 || v < d[b])) b = i; });
        if (b < 0) return false;
        choose(b); return true;
    }

    /* --- the panel --- */
    function startRoute(to) {
        sel = ''; panel.classList.remove('has-card');
        route.on = true; route.stops = [null, to || null]; route.act = 0; route.ways = []; route.way = null; route.hot = null;
        typed = false; note.classList.remove('open'); rows(); routeView();
        if (!small.matches) inputs()[0].focus(); else if (!to) panel.classList.add('full');
    }
    function stopRoute() {
        route.on = false; route.stops = []; route.ways = []; route.way = null; route.act = -1; ask.hidden = true;
        panel.classList.remove('has-route', 'has-way', 'full', 'edit'); list();
        try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
        draw();
    }
    function rows() {
        var n = route.stops.length;
        rowsEl.innerHTML = route.stops.map(function (q, i) {
            var ph = tr(i === 0 ? 'mp_from' : i === n - 1 ? 'mp_to' : 'mp_stop');
            return '<div class="bm-row"><b class="bm-dot ' + tone(i) + '">' + LET[i] + '</b><input type="text" autocomplete="off" spellcheck="false" placeholder="' + W.esc(ph) + '" aria-label="' + W.esc(ph) + '">' +
                (n > 2 ? '<button type="button" class="bm-del" aria-label="Remove">' + ICON.x + '</button>' : '') +
                '<button type="button" class="bm-grab" aria-label="Move">' + ICON.grab + '</button></div>';
        }).join('');
        routeEl.classList.toggle('many', n > 3); routeEl.classList.toggle('max', n >= MAX);
    }
    function routeView(fresh) {
        var ok = full();
        if (ok && (fresh || !route.way)) { route.ways = findWays(); route.way = route.ways[0]; route.hot = null; }
        else if (!ok) { route.ways = []; route.way = null; }
        panel.classList.add('has-route'); panel.classList.toggle('has-way', ok && route.act < 0);
        inputs().forEach(function (f, i) { if (!(typed && route.act === i)) f.value = endName(route.stops[i]); f.parentNode.classList.toggle('act', route.act === i); });
        if (ok) {
            steps();
            if (fresh) { panel.classList.remove('full', 'edit'); note.classList.remove('open'); frame(); grow(); }
            try { history.replaceState(null, '', '#' + routeHash()); } catch (e) {}
        }
        list(); draw();
    }
    function nextEmpty() { return route.stops.indexOf(null); }
    function pick(q) {
        if (!q) return;
        if (route.act < 0) { if (q.id) offer(q); return; }
        route.stops[route.act] = q; typed = false; route.act = nextEmpty();
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        routeView(true);
        if (route.act >= 0 && !small.matches) inputs()[route.act].focus();
    }
    /* with a route on screen, a tap on a place offers to stop there */
    function offer(q) {
        if (route.stops.length >= MAX || route.stops.some(function (s) { return s.id === q.id; })) { ask.hidden = true; return; }
        ask.q = q; $('span', ask).textContent = endName(q); ask.hidden = false;
        ask.classList.remove('in'); void ask.offsetWidth; ask.classList.add('in');
    }
    $('.bm-yes', ask).addEventListener('click', function () {
        /* put it where the way gets longer the least */
        var s = route.stops, at = 1, m = Infinity, q = ask.q;
        for (var i = 1; i < s.length; i++) { var d = Math.hypot(s[i - 1].x - q.x, s[i - 1].y - q.y) + Math.hypot(s[i].x - q.x, s[i].y - q.y) - Math.hypot(s[i].x - s[i - 1].x, s[i].y - s[i - 1].y); if (d < m) { m = d; at = i; } }
        s.splice(at, 0, q); ask.hidden = true; rows(); routeView(true);
    });
    $('.bm-no', ask).addEventListener('click', function () { ask.hidden = true; });
    $('.bm-add', root).addEventListener('click', function () {
        if (route.stops.length >= MAX) return;
        var i = route.stops.length - 1;
        if (nextEmpty() < 0) { route.stops.splice(i, 0, null); rows(); }
        route.act = nextEmpty(); routeView(); inputs()[route.act].focus();
    });
    $('.bm-rev', root).addEventListener('click', function () { route.stops.reverse(); typed = false; route.act = nextEmpty(); rows(); routeView(true); });
    /* the order of the stops that makes the shortest trip; start and end stay where they are */
    $('.bm-sort', root).addEventListener('click', function () {
        if (!full()) return;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        var s = route.stops, n = s.length, c = s.map(function (a) { return s.map(function (b) { return a === b ? 0 : leg(a, b, {}).c; }); }), best = null, m = Infinity;
        (function go(path, left, sum) {
            var l = path[path.length - 1];
            if (sum >= m) return;
            if (!left.length) { if (sum + c[l][n - 1] < m - 0.01) { m = sum + c[l][n - 1]; best = path.concat(n - 1); } return; }
            left.forEach(function (i) { go(path.concat(i), left.filter(function (x) { return x !== i; }), sum + c[l][i]); });
        })([0], s.map(function (x, i) { return i; }).slice(1, -1), 0);
        route.stops = best.map(function (i) { return s[i]; }); rows(); routeView(true);
    });
    $('.bm-end', root).addEventListener('click', stopRoute);
    sumEl.addEventListener('click', function () { panel.classList.add('edit', 'full'); });
    function rowOf(e) { var r = e.target.closest('.bm-row'); return r ? [].indexOf.call(rowsEl.children, r) : -1; }
    rowsEl.addEventListener('focusin', function (e) {
        if (e.target.tagName !== 'INPUT') return;
        route.act = rowOf(e); typed = false; e.target.select(); ask.hidden = true; routeView(); if (small.matches) panel.classList.add('full', 'edit');
    });
    rowsEl.addEventListener('input', function () { typed = true; list(); });
    rowsEl.addEventListener('keydown', function (e) {
        var i = rowOf(e);
        if (e.target.tagName === 'INPUT' && e.key === 'Enter') { var b = $('button[data-id]', listEl); if (b && typed && e.target.value.trim()) pick(endOf(b.getAttribute('data-id'))); }
        if (e.target.classList.contains('bm-grab') && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); var j = i + (e.key === 'ArrowUp' ? -1 : 1); if (shift(i, j)) { route.act = nextEmpty(); routeView(true); $$('.bm-grab', rowsEl)[j].focus(); } }
    });
    rowsEl.addEventListener('click', function (e) {
        if (!e.target.closest('.bm-del')) return;
        route.stops.splice(rowOf(e), 1); typed = false; route.act = nextEmpty(); rows(); routeView(true);
    });
    function shift(i, j) {
        if (j < 0 || j >= route.stops.length || i === j) return false;
        route.stops.splice(j, 0, route.stops.splice(i, 1)[0]); typed = false; rows();
        inputs().forEach(function (f, n) { f.value = endName(route.stops[n]); });
        return true;
    }
    /* drag a stop up or down */
    var held = -1, shifted = false;
    rowsEl.addEventListener('pointerdown', function (e) {
        if (!e.target.closest('.bm-grab')) return;
        e.preventDefault(); held = rowOf(e); shifted = false; rowsEl.children[held].classList.add('held');
    });
    window.addEventListener('pointermove', function (e) {
        if (held < 0) return;
        var r = [].map.call(rowsEl.children, function (c) { return c.getBoundingClientRect(); }), j = held;
        if (held > 0 && e.clientY < r[held - 1].top + r[held - 1].height / 2) j--; else if (held < r.length - 1 && e.clientY > r[held + 1].top + r[held + 1].height / 2) j++;
        if (j !== held && shift(held, j)) { held = j; shifted = true; rowsEl.children[held].classList.add('held'); }
    });
    ['pointerup', 'pointercancel'].forEach(function (t) { window.addEventListener(t, function () {
        if (held < 0) return;
        held = -1; $$('.held', rowsEl).forEach(function (x) { x.classList.remove('held'); });
        if (shifted) { route.act = nextEmpty(); routeView(true); }
    }); });
    rowsEl.addEventListener('touchmove', function (e) { if (held >= 0) e.preventDefault(); }, { passive: false });

    function frame() {
        var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, d = document.documentElement.dir === 'rtl' ? -1 : 1, low = small.matches ? vh * 0.46 : 0;
        route.ways.forEach(function (w) { w.legs.forEach(function (g) { g.pts.forEach(function (p) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }); }); });
        var z = Math.min((vw - pad() - (small.matches ? 90 : 200)) / Math.max(20, x1 - x0), (vh - low - (small.matches ? 150 : 200)) / Math.max(20, y1 - y0), 4.2);
        z = Math.max(kmin, z);
        /* the pins stand above their point, under the buttons at the top */
        fly(small.matches && z * D.w < vw ? D.w / 2 : (x0 + x1) / 2 - d * pad() / 2 / z, (y0 + y1) / 2 + (low / 2 - 45) / z, z, 1100);
    }
    function fill(key, v) { return tr(key).replace('#', v); }
    function steps() {
        var w = route.way, h = '', last = route.stops.length - 1;
        h += '<div class="bm-alts" role="group">' + route.ways.map(function (o, i) {
            var sub = !i ? tr('mp_best') : !o.diff ? tr('mp_same') : fill(o.diff > 0 ? 'mp_longer' : 'mp_shorter', Math.abs(o.diff));
            return '<button type="button" data-w="' + i + '" aria-pressed="' + (o === w) + '"><i></i><span><strong>' + W.esc(o.via ? fill('mp_via', byId[o.via].label) : endName(route.stops[last])) + '</strong><small>' + W.esc(sub) + '</small></span></button>';
        }).join('') + '</div><ol class="bm-steps">';
        function stop(i) { return '<li class="end"><b class="bm-dot ' + tone(i) + '">' + LET[i] + '</b><strong>' + W.esc(endName(route.stops[i])) + '</strong></li>'; }
        w.legs.forEach(function (g, n) {
            h += stop(n);
            g.steps.forEach(function (s) {
                var side = Math.abs(s.t) < 32 ? 0 : s.t > 0 ? 90 : -90, head, rot = s.t === undefined ? s.b + 90 : side;
                if (s.k < 1 && s.k === 0) head = 'mp_off'; else if (s.k < 0) head = 'mp_water';
                else if (s.t === undefined) head = 'mp_go'; else if (s.sw) head = 'mp_join'; else head = s.t > 0 ? 'mp_right' : 'mp_left';
                var by = (s.by || []).slice(0, 6).map(function (b) { return byId[b.id].label; }).join(', ');
                h += '<li><button type="button" data-d="' + (g.at + s.d).toFixed(1) + '"' + (s.k < 1 ? ' class="foot"' : '') + '><span class="ar"><i style="transform:rotate(' + Math.round(rot) + 'deg)">' + ICON.up + '</i></span><span><strong>' + W.esc(tr(head)) +
                    (s.near ? ' <em>' + W.esc(fill('mp_near', byId[s.near].label)) + '</em>' : '') + '</strong>' + (by ? '<small>' + W.esc(tr('mp_by')) + ' ' + W.esc(by) + '</small>' : '') + '</span></button></li>';
            });
        });
        wayEl.innerHTML = h + stop(last) + '</ol><button type="button" class="bm-copy">' + ICON.link + '<span>' + W.esc(tr('mp_link')) + '</span></button>';
        sumEl.firstElementChild.textContent = route.stops.map(endName).join(' \u2192 ');
    }
    wayEl.addEventListener('click', function (e) {
        var a = e.target.closest('button[data-w]'), b = e.target.closest('button[data-d]');
        if (a) { choose(+a.getAttribute('data-w')); return; }
        if (!b) { copyLink(e, routeHash()); return; }
        route.hot = +b.getAttribute('data-d'); panel.classList.remove('full');
        $$('.now', wayEl).forEach(function (x) { x.classList.remove('now'); }); b.classList.add('now');
        var q = spot(route.way, route.hot), z = Math.max(k, 3.4);
        fly(q.x - (document.documentElement.dir === 'rtl' ? -1 : 1) * pad() / 2 / z, q.y + (small.matches ? vh * 0.23 / z : 0), z, 800);
    });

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
    new MutationObserver(function () { list(); if (sel) card(); if (route.on) { rows(); routeView(); } measure(); clamp(); draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
})();
