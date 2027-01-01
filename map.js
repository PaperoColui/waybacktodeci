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
    /* "Nakovsky Airfield (all)" → "Nakovsky Airfield": the brackets stay in the card */
    function shortName(n) { return n.replace(/\s*\([^)]*\)\s*$/, ''); }
    function mix(ids) {
        var s = ids.map(function (i) { return zones[i] && zones[i].status; }).filter(Boolean);
        if (!s.length) return 'none';
        return s.every(function (x) { return x === s[0]; }) ? s[0] : 'wip';
    }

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
        it.el = b; it.order = it.t * 1000 + i;
        layer.appendChild(b);
    });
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
    function fitK() { return Math.min((vw - pad()) / D.w, (vh - padY()) / D.h); }
    function clamp() {
        k = Math.max(kmin, Math.min(kmax, k));
        var mx = vw / 2 / k, my = vh / 2 / k, off = pad() / k * (document.documentElement.dir === 'rtl' ? -1 : 1);
        /* the map may move until its edge reaches the middle of the free space */
        cx = Math.max(Math.min(D.w / 2, mx * 0.5) - Math.max(off, 0), Math.min(D.w - Math.min(D.w / 2, mx * 0.5) - Math.min(off, 0), cx));
        cy = Math.max(Math.min(D.h / 2, my * 0.5), Math.min(D.h - Math.min(D.h / 2, my * 0.5) + padY() / k, cy));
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
        ctx.globalAlpha = mode === 'sat' ? 0.82 : 1;
        for (i = 4; i >= 1; i--) { ctx.strokeStyle = mode === 'sat' ? 'rgba(10,10,11,.75)' : c.rc[i - 1]; ctx.lineWidth = base * wid[i - 1] + 2 / k; ctx.stroke(R['r' + i]); }
        for (i = 4; i >= 1; i--) { ctx.strokeStyle = mode === 'sat' ? ['#ff5a2e', '#ffa36b', '#f4e3b5', '#d9dde2'][i - 1] : c.r[i - 1]; ctx.lineWidth = base * wid[i - 1]; ctx.stroke(R['r' + i]); }
        ctx.globalAlpha = 1;
        /* outline of the places in the colour of their state */
        D.places.forEach(function (p) {
            (p.s || []).forEach(function (sh) {
                var st = mix(sh[1]), rgb = TINT[st].join(','), off = filter && st !== filter, me = p.id === sel;
                ctx.fillStyle = 'rgba(' + rgb + ',' + (off ? 0.04 : me ? 0.5 : mode === 'sat' ? 0.3 : 0.34) + ')'; ctx.fill(sh.path);
                ctx.strokeStyle = 'rgba(' + rgb + ',' + (off ? 0.15 : 0.95) + ')'; ctx.lineWidth = (me ? 2.6 : 1.3) / k; ctx.stroke(sh.path);
            });
        });
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,74,31,.55)'; ctx.lineWidth = 1.5 / k; ctx.strokeRect(0, 0, D.w, D.h);
        labels(); scaleState();
    }

    /* Which names fit: important ones first, the small ones appear while zooming in */
    var FROM = { 1: 0, 2: 1.15, 3: 1.9, 4: 2.9 };
    function labels() {
        var placed = [], order = items.slice().sort(function (a, b) { return (b.p.id === sel && !b.area) - (a.p.id === sel && !a.area) || a.order - b.order; });
        order.forEach(function (it) {
            var me = it.p.id === sel, x = (it.x - cx) * k + vw / 2, y = (it.y - cy) * k + vh / 2;
            var vis = it.label && (k >= FROM[it.t] || (me && !it.area)) && (!filter || it.s === filter || (it.area && it.plain && mix(it.p.z) === filter) || zoneMatch(it));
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
            if (!moved) { moved = true; root.classList.add('grab'); try { stage.setPointerCapture(e.pointerId); } catch (x) {} if (small.matches) panel.classList.remove('full'); }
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
        var q = plain(search.value.trim()), placed = {}, rows = [];
        D.places.forEach(function (p) {
            var it = byId[p.id]; p.z.forEach(function (i) { placed[i] = 1; });
            var hay = plain([it.label].concat(p.z.map(zname), (p.a || []).map(function (a) { return a.name; })).join(' | '));
            if (!it.label || (q && hay.indexOf(q) < 0)) return;
            if (filter && it.s !== filter && !zoneMatch(it)) return;
            rows.push({ n: it.label, s: it.s, id: p.id, c: p.z.length, top: q && plain(it.label).indexOf(q) === 0 });
        });
        all.forEach(function (z) {
            if (placed[z.id] || (filter && z.status !== filter) || (q && plain(z.name).indexOf(q) < 0)) return;
            rows.push({ n: z.name, s: z.status, id: '', c: 1 });
        });
        rows.sort(function (a, b) { return (b.top ? 1 : 0) - (a.top ? 1 : 0) || a.n.localeCompare(b.n); });
        listEl.innerHTML = rows.map(function (r) {
            return '<li><button type="button" class="s-' + r.s + '"' + (r.id ? ' data-id="' + r.id + '"' : ' disabled') + '>' + (ICON[r.s] || ICON.none) +
                '<span>' + W.esc(r.n) + (r.id ? '' : '<small>' + W.esc(tr('mp_unplaced')) + '</small>') + '</span>' + (r.c > 1 ? '<em>' + r.c + '</em>' : '') + '</button></li>';
        }).join('') || '<li class="bm-empty">' + W.esc(tr('mp_empty')) + '</li>';
    }
    search.addEventListener('input', function () { if (sel) select(''); list(); openList(); });
    search.addEventListener('focus', openList);
    search.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { var b = $('button[data-id]', listEl); if (b) { b.click(); search.blur(); } }
        if (e.key === 'Escape') { search.value = ''; list(); search.blur(); }
    });
    function openList() { if (small.matches) { if (sel) select(''); panel.classList.add('full'); } }
    $('.bm-grip', root).addEventListener('click', function () { panel.classList.toggle('full'); });
    listEl.addEventListener('click', function (e) { var b = e.target.closest('button[data-id]'); if (b) select(b.getAttribute('data-id'), true); });

    function pill(s) { return '<span class="bm-pill s-' + s + '">' + (ICON[s] || ICON.none) + W.esc(tr(KEYNAME[s])) + '</span>'; }
    function card() {
        var it = byId[sel], p = it.p, h = '';
        h += '<button type="button" class="bm-x" aria-label="Close">' + ICON.x + '</button>';
        h += pill(it.s) + '<h2>' + W.esc(it.label) + '</h2>';
        if (p.z.length === 1 && zname(p.z[0]) !== it.label) h += '<p class="bm-full">' + W.esc(zname(p.z[0])) + '</p>';
        if (p.z.length > 1) h += '<ul class="bm-zones">' + p.z.map(function (i) { return zones[i] ? '<li class="s-' + zones[i].status + '">' + ICON[zones[i].status] + '<span>' + W.esc(zones[i].name) + '</span></li>' : ''; }).join('') + '</ul>';
        var areas = (p.a || []).filter(function (a, n, l) { return !a.z && l.findIndex(function (b) { return b.name === a.name; }) === n; });
        if (areas.length) h += '<p class="bm-areas">' + areas.map(function (a) { return '<span>' + W.esc(a.name) + '</span>'; }).join('') + '</p>';
        if (p.g) h += '<p class="bm-tags">' + p.g.map(function (g) { return '<span>' + W.esc(tr('mp_' + g)) + '</span>'; }).join('') + '</p>';
        h += '<button type="button" class="bm-copy">' + ICON.link + '<span>' + W.esc(tr('mp_link')) + '</span></button>';
        cardEl.innerHTML = h;
    }
    cardEl.addEventListener('click', function (e) {
        if (e.target.closest('.bm-x')) { select(''); return; }
        var b = e.target.closest('.bm-copy'); if (!b) return;
        var url = location.href.split('#')[0] + '#' + sel, done = function () { $('span', b).textContent = tr('mp_copied'); b.classList.add('ok'); };
        if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () { window.prompt('', url); });
    });
    function select(id, go) {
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
    window.addEventListener('hashchange', function () { var h = location.hash.slice(1); if (h !== sel && byId[h]) select(h, true); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sel && !document.documentElement.classList.contains('menu-open')) select(''); });

    /* ---------- start ---------- */
    try { setZones(JSON.parse($('#bm-zones').textContent.replace(/<!--[^>]*-->/g, ''))); } catch (e) { setZones([]); }
    resize(); paint();
    var h0 = home(), first = location.hash.slice(1);
    if (calm) { cx = h0.x; cy = h0.y; k = h0.k; } else { cx = h0.x; cy = h0.y; k = h0.k * 1.5; }
    clamp(); draw();
    var wait = calm ? 0 : document.documentElement.classList.contains('intro-on') ? 1900 : 350;
    setTimeout(function () {
        root.classList.add('go');
        if (byId[first]) select(first, true); else fly(h0.x, h0.y, h0.k, 1500);
    }, wait);
    fetch(W.URL + '/rest/v1/wbtd_zones?select=id,name,status&order=position.asc,id.asc', { headers: { apikey: W.KEY } })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (rows) { if (rows.length) { setZones(rows); paint(); } })
        .catch(function () { /* keep the built-in copy */ });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); draw(); });
    window.addEventListener('resize', resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(root);
    if (dark.addEventListener) dark.addEventListener('change', draw);
    new MutationObserver(function () { list(); if (sel) card(); measure(); clamp(); draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
})();
