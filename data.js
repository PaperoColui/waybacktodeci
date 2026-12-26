/* Wayback to Deci — live content.
   Reads the map zones and the news from the database (Supabase) and puts
   them into the pages. If the database cannot be reached, the pages keep
   the content written in the HTML. */
window.WBTD = (function () {
    /* Project address and public key. The key is meant to be public:
       the database itself only lets administrators change things. */
    var URL = 'https://mnqtlgpzetpgtcqezbfa.supabase.co';
    var KEY = 'sb_publishable_h5u093vTtCeDuqTp148BDQ_wvRGJ2SS';
    var GUILD = 'https://discord.com/channels/1540712073472905288/';
    var STATES = ['ready', 'wip', 'todo'];

    function esc(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    /* ---------- news text: Discord-style formatting to HTML ---------- */
    function inline(text) {
        var keep = [];
        function stash(html) { keep.push(html); return '\u0000' + (keep.length - 1) + '\u0000'; }
        var s = String(text);
        /* [label](https://…) */
        s = s.replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, function (m, label, url) {
            return stash('<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(label) + '</a>');
        });
        /* <#channel> as written in Discord */
        s = s.replace(/<#(\d{5,25})>/g, function (m, id) {
            return stash('<a class="mention" href="' + GUILD + id + '" target="_blank" rel="noopener"># Discord</a>');
        });
        /* plain links */
        s = s.replace(/https?:\/\/[^\s<]+[^\s<.,;:!?)\]]/g, function (url) {
            var label = url.replace(/^https?:\/\/(www\.)?/, '');
            if (label.length > 38) label = label.slice(0, 36) + '…';
            return stash('<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(label) + '</a>');
        });
        s = esc(s);
        s = s.replace(/@(everyone|here)\b/g, '<span class="mention">@$1</span>');
        s = s.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
        s = s.replace(/__([^_\n]+)__/g, '<u>$1</u>');
        s = s.replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>');
        s = s.replace(/`([^`\n]+)`/g, '<code>$1</code>');
        return s.replace(/\u0000(\d+)\u0000/g, function (m, i) { return keep[+i]; });
    }

    function render(text) {
        var out = [], para = [], list = null;
        function flush() {
            if (para.length) { out.push('<p>' + para.join('<br>') + '</p>'); para = []; }
            if (list) { out.push('<' + list.tag + '>' + list.items.join('') + '</' + list.tag + '>'); list = null; }
        }
        String(text || '').replace(/\r/g, '').split('\n').forEach(function (raw) {
            var line = raw.trim(), m;
            if (!line) { flush(); return; }
            if ((m = line.match(/^#{1,3}\s+(.+)$/))) { flush(); out.push('<h3>' + inline(m[1]) + '</h3>'); return; }
            if ((m = line.match(/^[-*•]\s+(.+)$/))) {
                if (para.length || (list && list.tag !== 'ul')) flush();
                list = list || { tag: 'ul', items: [] };
                list.items.push('<li>' + inline(m[1]) + '</li>');
                return;
            }
            if ((m = line.match(/^\d{1,2}[.)]\s+(.+)$/))) {
                if (para.length || (list && list.tag !== 'ol')) flush();
                list = list || { tag: 'ol', items: [] };
                list.items.push('<li>' + inline(m[1]) + '</li>');
                return;
            }
            if (list) flush();
            para.push(inline(line));
        });
        flush();
        return out.join('');
    }

    function fmtDate(iso) {
        var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
        return m ? m[3] + '/' + m[2] + '/' + m[1] : String(iso || '');
    }

    /* ---------- numbers of the map status ---------- */
    function stats(zones) {
        var by = { ready: [], wip: [], todo: [] };
        zones.forEach(function (z) { if (by[z.status]) by[z.status].push(z); });
        var total = zones.length, pct = {}, sum = 0, rest = [];
        STATES.forEach(function (k) {
            var exact = total ? by[k].length * 100 / total : 0;
            pct[k] = Math.floor(exact); sum += pct[k];
            rest.push([exact - pct[k], k]);
        });
        /* hand out the missing points so the three always add up to 100 */
        rest.sort(function (a, b) { return b[0] - a[0]; });
        for (var i = 0; total && sum < 100; i++, sum++) pct[rest[i % 3][1]]++;
        return { by: by, total: total, pct: pct };
    }

    /* most recent change among the zones, as an ISO date-time ('' if unknown) */
    function lastUpdate(zones) {
        return zones.reduce(function (m, z) { return z.updated_at && z.updated_at > m ? z.updated_at : m; }, '');
    }

    function setNum(el, text) {
        if (!el) return;
        el.setAttribute('data-final', text);   /* the count-up animation ends on this */
        el.textContent = text;
    }
    function one(sel) { return document.querySelector(sel); }

    function applyStatus(zones) {
        if (!zones || !zones.length) return;
        var st = stats(zones);
        STATES.forEach(function (k) {
            var n = st.by[k].length, p = st.pct[k] + '%', count = n + ' / ' + st.total;
            /* Status page */
            var card = one('.zone-card.z-' + k);
            if (card) {
                var icon = card.querySelector('.zone-mark svg');
                var iconHtml = icon ? icon.outerHTML : '';
                card.querySelector('.zones').innerHTML = st.by[k].map(function (z) {
                    return '<li class="z-' + k + '">' + iconHtml + '<span>' + esc(z.name) + '</span></li>';
                }).join('');
                setNum(card.querySelector('.zone-count b'), p);
                card.querySelector('.zone-count small').textContent = count;
            }
            var tally = one('.tally .t-' + k);
            if (tally) { setNum(tally.querySelector('b'), p); tally.querySelector('small').textContent = count; }
            var seg = one('.seg .s-' + k);
            if (seg) { seg.style.flex = n; seg.style.display = n ? '' : 'none'; seg.querySelector('em').textContent = p; }
        });
        var stamp = one('.status-updated time'), last = lastUpdate(zones);
        if (stamp && last) { stamp.textContent = fmtDate(last); stamp.setAttribute('datetime', last); }
        /* Home page bar */
        var bar = one('.progress .bar');
        if (bar) {
            setNum(one('.progress-head b'), st.pct.ready + '%');
            bar.querySelector('.done').style.width = st.pct.ready + '%';
            bar.querySelector('.wip').style.width = (st.pct.ready + st.pct.wip) + '%';
            var a = one('.pv-ready'), b = one('.pv-wip');
            if (a) a.textContent = st.pct.ready + '%';
            if (b) b.textContent = st.pct.wip + '%';
        }
    }

    function newsCard(n) {
        return '<div class="ios-card glass news-item"><div class="news-header">' +
            '<span class="news-title">' + esc(n.title) + '</span>' +
            '<span class="news-date">' + fmtDate(n.date) + '</span></div>' +
            '<div class="news-body news-rich">' + render(n.body) + '</div></div>';
    }

    function applyNews(news) {
        if (!news || !news.length) return;
        var list = document.getElementById('news-list');
        if (list) list.innerHTML = news.map(newsCard).join('');
        var latest = one('.latest');
        if (latest) {
            latest.querySelector('.news-date').textContent = fmtDate(news[0].date);
            latest.querySelector('b').textContent = news[0].title;
        }
    }

    /* ---------- reading ---------- */
    function get(path) {
        return fetch(URL + '/rest/v1/' + path, { headers: { apikey: KEY } }).then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
        });
    }
    function cacheGet(k) { try { return JSON.parse(localStorage.getItem('wbtd-' + k) || 'null'); } catch (e) { return null; } }
    function cacheSet(k, v) { try { localStorage.setItem('wbtd-' + k, JSON.stringify(v)); } catch (e) {} }

    function live(key, path, apply) {
        var cached = cacheGet(key), before = JSON.stringify(cached);
        if (cached) { try { apply(cached); } catch (e) {} }   /* instantly, from the last visit */
        get(path).then(function (rows) {
            if (!rows.length) return;
            cacheSet(key, rows);
            if (JSON.stringify(rows) !== before) apply(rows);
        }).catch(function () { /* offline or database unreachable: keep what is on the page */ });
    }

    function start() {
        if (one('.zone-card') || one('.progress .bar')) {
            live('zones', 'wbtd_zones?select=name,status,updated_at&order=position.asc,id.asc', applyStatus);
        }
        if (document.getElementById('news-list') || one('.latest')) {
            live('news', 'wbtd_news?select=id,date,title,body&published=is.true&order=date.desc,id.desc', applyNews);
        }
    }
    if (!document.body.hasAttribute('data-admin')) start();

    return { URL: URL, KEY: KEY, GUILD: GUILD, STATES: STATES, esc: esc, render: render, fmtDate: fmtDate, stats: stats, lastUpdate: lastUpdate, newsCard: newsCard };
})();
