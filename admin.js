/* Wayback to Deci — staff area.
   Sign in, then edit the map status and the news. The database decides who
   may change things: this page only talks to it. */
(function () {
    var W = window.WBTD;
    function $(s, root) { return (root || document).querySelector(s); }
    function $$(s, root) { return [].slice.call((root || document).querySelectorAll(s)); }
    var LABEL = { ready: 'Ready', wip: 'Work in progress', todo: 'Not started yet' };

    var ICON = {};
    $$('[data-i]', $('#t-icons').content).forEach(function (el) { ICON[el.getAttribute('data-i')] = el.innerHTML; });

    /* If anything stops this page, say so on the sign-in card instead of
       leaving a spinner or an empty screen. */
    function rescue(text) {
        var load = document.getElementById('v-load');
        if (!load || !load.classList.contains('on')) return;
        load.classList.remove('on');
        document.getElementById('v-login').classList.add('on');
        if (text) document.getElementById('m-login').textContent = text;
    }
    window.addEventListener('error', function (e) { rescue('The page hit a problem: ' + (e.message || 'unknown error')); });
    window.addEventListener('unhandledrejection', function (e) { rescue('The page hit a problem: ' + ((e.reason && e.reason.message) || e.reason || 'unknown error')); });

    /* ---------- small helpers ---------- */
    function view(id) {
        $$('.ad-view').forEach(function (v) { v.classList.toggle('on', v.id === id); });
        window.scrollTo(0, 0);
    }
    function toast(text, isError) {
        var t = document.createElement('div');
        t.className = 'ad-toast' + (isError ? ' err' : '');
        t.textContent = text;
        $('#toasts').appendChild(t);
        setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 400); }, isError ? 5200 : 2600);
    }
    function say(el, text, ok) { el.textContent = text || ''; el.classList.toggle('ok', !!ok); }
    function busy(btn, on) { if (btn) btn.classList.toggle('busy', !!on); }
    function done(btn) { if (!btn) return; btn.classList.add('done'); setTimeout(function () { btn.classList.remove('done'); }, 1600); }
    function shake(card) { card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); }
    function when(iso) {
        if (!iso) return '—';
        try { return new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }); } catch (e) { return String(iso); }
    }
    function today() {
        var d = new Date();
        return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    }
    function problem(error) {
        var m = (error && (error.message || error.msg)) || 'Something went wrong';
        if (/failed to fetch|network/i.test(m)) return 'No connection to the database. Check the internet and try again.';
        if (/row-level security|permission denied|not allowed/i.test(m)) return 'This account is not allowed to change that.';
        return m;
    }
    var askResolve = null;
    function ask(title, text) {
        $('#ask-title').textContent = title;
        $('#ask-text').textContent = text;
        $('#ask').hidden = false;
        return new Promise(function (resolve) { askResolve = resolve; });
    }
    function answer(value) { $('#ask').hidden = true; if (askResolve) { askResolve(value); askResolve = null; } }
    $('#ask-yes').addEventListener('click', function () { answer(true); });
    $('#ask-no').addEventListener('click', function () { answer(false); });
    $('#ask').addEventListener('click', function (e) { if (e.target.id === 'ask') answer(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('#ask').hidden) answer(false); });

    /* show / hide password */
    $$('.ad-eye').forEach(function (b) {
        b.addEventListener('click', function () {
            var input = document.getElementById(b.getAttribute('data-eye'));
            var show = input.type === 'password';
            input.type = show ? 'text' : 'password';
            input.setAttribute('data-pw', '');
            b.classList.toggle('on', show);
        });
    });

    if (!window.supabase || !window.supabase.createClient) {
        view('v-login');
        say($('#m-login'), 'The sign-in library could not be loaded. Check the internet connection and reload the page.');
        return;
    }

    var recovering = /type=recovery/.test(location.hash);
    var sb = window.supabase.createClient(W.URL, W.KEY);
    var S = { user: null, name: 'Admin', zones: [], news: [], editing: null, entered: false };

    /* ---------- signing in ---------- */
    sb.auth.onAuthStateChange(function (event) {
        if (event === 'PASSWORD_RECOVERY') { recovering = true; view('v-recover'); }
        if (event === 'SIGNED_OUT' && S.entered) { setTimeout(leave, 0); }
    });

    /* never wait more than a moment for a saved session: show the sign-in card */
    setTimeout(function () { if (!S.entered && !recovering) rescue(''); }, 2500);

    sb.auth.getSession().then(function (r) {
        var session = r.data && r.data.session;
        if (recovering) { view('v-recover'); return; }
        if (session) enter(session.user); else if (!S.entered) view('v-login');
    }).catch(function () { if (!S.entered) view('v-login'); });

    $('#f-login').addEventListener('submit', function (e) {
        e.preventDefault();
        var card = e.currentTarget, btn = $('.ad-btn', card), m = $('#m-login');
        var email = $('#email').value.trim(), password = $('#password').value;
        say(m, '');
        if (!email || !password) { say(m, 'Write your email and your password.'); shake(card); return; }
        busy(btn, true);
        sb.auth.signInWithPassword({ email: email, password: password }).then(function (r) {
            if (r.error) {
                busy(btn, false);
                say(m, /invalid/i.test(r.error.message) ? 'Wrong email or password.' : problem(r.error));
                shake(card);
                return;
            }
            return enter(r.data.user, card, btn);
        }).catch(function (err) { busy(btn, false); say(m, problem(err)); shake(card); });
    });

    $('#b-forgot').addEventListener('click', function () {
        var m = $('#m-login'), email = $('#email').value.trim();
        if (!email) { say(m, 'Write your email above first, then press this again.'); $('#email').focus(); return; }
        sb.auth.resetPasswordForEmail(email, { redirectTo: location.href.split('#')[0].split('?')[0] }).then(function (r) {
            if (r.error) say(m, problem(r.error));
            else say(m, 'If that email belongs to a staff account, a link to choose a new password is on its way.', true);
        });
    });

    $('#f-recover').addEventListener('submit', function (e) {
        e.preventDefault();
        var card = e.currentTarget, btn = $('.ad-btn', card), m = $('#m-recover');
        var a = $('#np1').value, b = $('#np2').value;
        if (a.length < 8) { say(m, 'Use at least 8 characters.'); shake(card); return; }
        if (a !== b) { say(m, 'The two passwords are not the same.'); shake(card); return; }
        busy(btn, true);
        sb.auth.updateUser({ password: a }).then(function (r) {
            busy(btn, false);
            if (r.error) { say(m, problem(r.error)); shake(card); return; }
            recovering = false;
            history.replaceState(null, '', location.pathname);
            toast('Password changed');
            enter(r.data.user, card, btn);
        });
    });

    /* after a good password: is this account really staff? then load everything */
    function enter(user, card, btn) {
        return sb.from('wbtd_admins').select('name').eq('user_id', user.id).maybeSingle().then(function (r) {
            if (r.error || !r.data) {
                busy(btn, false);
                return sb.auth.signOut().then(function () {
                    view('v-login');
                    say($('#m-login'), r.error ? problem(r.error) : 'This account has no staff access.');
                    shake($('#f-login'));
                });
            }
            S.user = user;
            S.name = r.data.name || 'Admin';
            return load().then(function () {
                busy(btn, false);
                var go = function () { S.entered = true; paintAccount(); paintAll(); view('v-app'); tabTo('overview', true); };
                if (card) {
                    $('.ad-lock', card).classList.add('open');
                    setTimeout(function () { card.classList.add('leave'); }, 450);
                    setTimeout(function () { card.classList.remove('leave'); $('.ad-lock', card).classList.remove('open'); go(); }, 1050);
                } else go();
            });
        }).catch(function (err) { busy(btn, false); view('v-login'); say($('#m-login'), problem(err)); });
    }

    function load() {
        return Promise.all([
            sb.from('wbtd_zones').select('*').order('position').order('id'),
            sb.from('wbtd_news').select('*').order('date', { ascending: false }).order('id', { ascending: false })
        ]).then(function (res) {
            if (res[0].error) throw res[0].error;
            if (res[1].error) throw res[1].error;
            S.zones = res[0].data || [];
            S.news = res[1].data || [];
        });
    }

    function leave() {
        S.entered = false; S.user = null;
        $('#ad-chip').hidden = true;
        $('#password').value = '';
        say($('#m-login'), '');
        view('v-login');
    }
    $$('[data-signout]').forEach(function (b) {
        b.addEventListener('click', function () {
            var everywhere = b.getAttribute('data-signout') === 'all';
            sb.auth.signOut({ scope: everywhere ? 'global' : 'local' }).then(function () {
                if (S.entered) leave();
                toast(everywhere ? 'Signed out on every device' : 'Signed out');
            });
        });
    });

    /* ---------- tabs ---------- */
    function tabTo(name, instant) {
        var btnOn = null;
        $$('#tabs button').forEach(function (b) { var on = b.getAttribute('data-tab') === name; b.classList.toggle('on', on); if (on) btnOn = b; });
        $$('.ad-panel').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-panel') === name); });
        var line = $('.ad-tab-line');
        if (btnOn) {
            if (instant) line.style.transition = 'none';
            line.style.setProperty('--x', btnOn.offsetLeft + 'px');
            line.style.setProperty('--w', btnOn.offsetWidth + 'px');
            if (instant) { void line.offsetWidth; line.style.transition = ''; }
            if (btnOn.scrollIntoView) btnOn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
        if (name === 'overview') paintOverview();
    }
    $('#tabs').addEventListener('click', function (e) { var b = e.target.closest('button[data-tab]'); if (b) tabTo(b.getAttribute('data-tab')); });
    window.addEventListener('resize', function () { var b = $('#tabs button.on'); if (b && S.entered) tabTo(b.getAttribute('data-tab'), true); });
    $$('[data-go]').forEach(function (b) { b.addEventListener('click', function () { tabTo(b.getAttribute('data-go')); }); });
    $('#ad-chip').addEventListener('click', function () { tabTo('account'); });

    /* ---------- painting ---------- */
    function paintAll() { paintZones(); paintNews(); paintOverview(); }

    function paintAccount() {
        var initial = (S.name || '?').charAt(0);
        $('#h-avatar').textContent = initial;
        $('#h-name').textContent = S.name;
        $('#h-mail').textContent = S.user.email || '';
        $('#ad-chip').hidden = false;
        $('#ad-chip i').textContent = initial;
        $('#ad-chip span').textContent = S.name;
        $('#a-name').textContent = S.name;
        $('#a-mail').textContent = S.user.email || '—';
        $('#a-last').textContent = when(S.user.last_sign_in_at);
        $('#a-since').textContent = when(S.user.created_at);
    }

    function paintOverview() {
        var st = W.stats(S.zones), C = 2 * Math.PI * 50;
        var r = st.total ? st.by.ready.length / st.total : 0, w = st.total ? st.by.wip.length / st.total : 0, t = st.total ? st.by.todo.length / st.total : 0;
        function arc(sel, part, before) {
            var el = $(sel);
            el.style.strokeDasharray = (part * C).toFixed(2) + ' ' + C.toFixed(2);
            el.style.strokeDashoffset = (-before * C).toFixed(2);
        }
        /* next frame, so the arcs animate from zero when the tab opens */
        requestAnimationFrame(function () { arc('.r-ready', r, 0); arc('.r-wip', w, r); arc('.r-todo', t, r + w); });
        $('#o-pct').textContent = st.pct.ready + '%';
        $('#o-ready').textContent = st.by.ready.length;
        $('#o-wip').textContent = st.by.wip.length;
        $('#o-todo').textContent = st.by.todo.length;
        $('#o-zones').textContent = st.total;
        $('#o-news').textContent = S.news.filter(function (n) { return n.published; }).length;
        $('#o-drafts').textContent = S.news.filter(function (n) { return !n.published; }).length;
        var last = S.zones.reduce(function (m, z) { return z.updated_at && z.updated_at > m ? z.updated_at : m; }, '');
        $('#o-last').textContent = when(last);
        $('#o-latest').innerHTML = S.news.slice(0, 4).map(function (n) {
            return '<li><time>' + W.fmtDate(n.date) + '</time><b>' + W.esc(n.title) + '</b>' + (n.published ? '' : '<span class="ad-tag">Draft</span>') + '</li>';
        }).join('') || '<li class="ad-empty">No news yet.</li>';
    }

    /* ---------- Status ---------- */
    var openZone = null, filter = '';
    function zoneHtml(z) {
        var others = W.STATES.filter(function (k) { return k !== z.status; });
        var hide = filter && z.name.toLowerCase().indexOf(filter) === -1;
        return '<li class="ad-zone z-' + z.status + (openZone === z.id ? ' open' : '') + (hide ? ' hide' : '') + '" data-id="' + z.id + '" draggable="true">' +
            '<button type="button" class="ad-zone-top">' + ICON[z.status === 'ready' ? 'check' : z.status] + '<span>' + W.esc(z.name) + '</span></button>' +
            '<div class="ad-zone-acts">' +
            others.map(function (k) { return '<button type="button" class="z-' + k + '" data-to="' + k + '">' + ICON[k === 'ready' ? 'check' : k] + LABEL[k] + '</button>'; }).join('') +
            '<button type="button" data-act="ren">' + ICON.edit + 'Rename</button>' +
            '<button type="button" data-act="del">' + ICON.trash + 'Delete</button>' +
            '</div></li>';
    }
    function paintZones(flashId) {
        W.STATES.forEach(function (k) {
            var list = S.zones.filter(function (z) { return z.status === k; });
            var col = $('.ad-col[data-col="' + k + '"]');
            $('ul', col).innerHTML = list.map(zoneHtml).join('') || '<li class="ad-empty" style="padding:14px">Nothing here.</li>';
            $('header b', col).textContent = list.length;
            $('#z-switch [data-col="' + k + '"] b').textContent = list.length;
        });
        if (flashId) {
            var el = $('.ad-zone[data-id="' + flashId + '"]');
            if (el) { el.classList.add('flash'); if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
        }
    }
    function zoneById(id) { return S.zones.filter(function (z) { return String(z.id) === String(id); })[0]; }
    function nextPosition() { return S.zones.reduce(function (m, z) { return Math.max(m, z.position || 0); }, 0) + 10; }

    function saved(r) {
        if (r.error) throw r.error;
        if (!r.data || (Array.isArray(r.data) && !r.data.length)) throw new Error('not allowed');
        return Array.isArray(r.data) ? r.data[0] : r.data;
    }

    function moveZone(id, to) {
        var z = zoneById(id);
        if (!z || z.status === to) return;
        var before = { status: z.status, position: z.position };
        z.status = to; z.position = nextPosition(); z.updated_at = new Date().toISOString();
        openZone = null;
        paintZones(z.id);
        if (window.matchMedia('(max-width: 860px)').matches) { /* stay on the column you were working in */ }
        sb.from('wbtd_zones').update({ status: to, position: z.position }).eq('id', z.id).select().then(saved).then(function (row) {
            z.updated_at = row.updated_at || z.updated_at;
            toast(z.name + ' → ' + LABEL[to]);
        }).catch(function (err) {
            z.status = before.status; z.position = before.position;
            paintZones();
            toast(problem(err), true);
        });
    }

    $('#z-cols').addEventListener('click', function (e) {
        var li = e.target.closest('.ad-zone');
        if (!li) return;
        var id = li.getAttribute('data-id'), z = zoneById(id);
        var to = e.target.closest('[data-to]'), act = e.target.closest('[data-act]');
        if (to) { moveZone(id, to.getAttribute('data-to')); return; }
        if (act && act.getAttribute('data-act') === 'del') {
            ask('Delete zone?', '"' + z.name + '" will be removed from the Status page.').then(function (yes) {
                if (!yes) return;
                li.classList.add('gone');
                sb.from('wbtd_zones').delete().eq('id', z.id).select().then(saved).then(function () {
                    S.zones = S.zones.filter(function (x) { return x.id !== z.id; });
                    openZone = null; paintZones(); toast('Zone deleted');
                }).catch(function (err) { li.classList.remove('gone'); toast(problem(err), true); });
            });
            return;
        }
        if (act && act.getAttribute('data-act') === 'ren') { renameZone(li, z); return; }
        if (e.target.closest('.ad-zone-top')) {
            openZone = openZone === z.id ? null : z.id;
            $$('.ad-zone.open').forEach(function (o) { if (o !== li) o.classList.remove('open'); });
            li.classList.toggle('open', openZone === z.id);
        }
    });

    function renameZone(li, z) {
        if ($('.ad-chipname', li)) return;
        var input = document.createElement('input');
        input.className = 'ad-chipname'; input.type = 'text'; input.maxLength = 120; input.value = z.name;
        li.appendChild(input); input.focus(); input.select();
        var finished = false;
        function finish(save) {
            if (finished) return; finished = true;
            var name = input.value.trim();
            input.remove();
            if (!save || !name || name === z.name) return;
            var old = z.name; z.name = name; paintZones(z.id);
            sb.from('wbtd_zones').update({ name: name }).eq('id', z.id).select().then(saved).then(function () { toast('Renamed'); })
                .catch(function (err) { z.name = old; paintZones(); toast(problem(err), true); });
        }
        input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); finish(true); } if (e.key === 'Escape') finish(false); });
        input.addEventListener('blur', function () { finish(true); });
    }

    $('#f-zone').addEventListener('submit', function (e) {
        e.preventDefault();
        var input = $('#z-name'), name = input.value.trim(), status = $('#z-state').value, btn = $('.ad-btn', e.currentTarget);
        if (!name) { input.focus(); return; }
        if (S.zones.some(function (z) { return z.name.toLowerCase() === name.toLowerCase(); })) { toast('There is already a zone with that name', true); return; }
        busy(btn, true);
        sb.from('wbtd_zones').insert({ name: name, status: status, position: nextPosition() }).select().then(saved).then(function (row) {
            busy(btn, false);
            S.zones.push(row); input.value = '';
            $('#z-cols').setAttribute('data-show', status); switchPaint(status);
            paintZones(row.id); toast('Zone added');
        }).catch(function (err) { busy(btn, false); toast(problem(err), true); });
    });

    $('#z-search').addEventListener('input', function (e) { filter = e.target.value.trim().toLowerCase(); paintZones(); });

    function switchPaint(col) { $$('#z-switch button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-col') === col); }); }
    $('#z-switch').addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        var col = b.getAttribute('data-col');
        $('#z-cols').setAttribute('data-show', col); switchPaint(col);
    });

    /* drag and drop between columns (computers) */
    var dragId = null;
    $('#z-cols').addEventListener('dragstart', function (e) {
        var li = e.target.closest && e.target.closest('.ad-zone'); if (!li) return;
        dragId = li.getAttribute('data-id'); li.classList.add('drag');
        try { e.dataTransfer.setData('text/plain', dragId); e.dataTransfer.effectAllowed = 'move'; } catch (err) {}
    });
    $('#z-cols').addEventListener('dragend', function () { dragId = null; $$('.ad-zone.drag').forEach(function (x) { x.classList.remove('drag'); }); $$('.ad-col.drop').forEach(function (c) { c.classList.remove('drop'); }); });
    $$('.ad-col').forEach(function (col) {
        col.addEventListener('dragover', function (e) { if (dragId) { e.preventDefault(); col.classList.add('drop'); } });
        col.addEventListener('dragleave', function (e) { if (!col.contains(e.relatedTarget)) col.classList.remove('drop'); });
        col.addEventListener('drop', function (e) { e.preventDefault(); col.classList.remove('drop'); if (dragId) moveZone(dragId, col.getAttribute('data-col')); });
    });

    /* ---------- News ---------- */
    function paintNews() {
        $('#n-list').innerHTML = S.news.map(function (n, i) {
            return '<li class="' + (n.published ? '' : 'draft') + '" data-id="' + n.id + '" style="animation-delay:' + Math.min(i, 8) * 60 + 'ms">' +
                '<time>' + W.fmtDate(n.date) + '</time>' +
                '<span class="t"><b>' + W.esc(n.title) + (n.published ? '' : '<span class="ad-tag">Draft</span>') + '</b></span>' +
                '<button type="button" class="ad-icon" data-act="edit" aria-label="Edit">' + ICON.edit + '</button>' +
                '<button type="button" class="ad-icon del" data-act="del" aria-label="Delete">' + ICON.trash + '</button></li>';
        }).join('') || '<li class="ad-empty">No news yet. Write the first one.</li>';
    }
    function sortNews() { S.news.sort(function (a, b) { return a.date === b.date ? b.id - a.id : (a.date < b.date ? 1 : -1); }); }
    function preview() { $('#n-preview').innerHTML = W.render($('#n-body').value) || '<p class="ad-empty">Nothing yet.</p>'; }

    function openEditor(n) {
        S.editing = n || null;
        $('#n-heading').textContent = n ? 'Edit post' : 'New post';
        $('#n-title').value = n ? n.title : '';
        $('#n-date').value = n ? n.date : today();
        $('#n-body').value = n ? n.body : '';
        $('#n-pub').checked = n ? !!n.published : true;
        say($('#m-news'), '');
        preview();
        var f = $('#f-news'); f.hidden = false;
        f.style.animation = 'none'; void f.offsetWidth; f.style.animation = '';
        setTimeout(function () { if (f.scrollIntoView) f.scrollIntoView({ block: 'start', behavior: 'smooth' }); $('#n-title').focus({ preventScroll: true }); }, 60);
    }
    function closeEditor() { $('#f-news').hidden = true; S.editing = null; }
    $('#n-close').addEventListener('click', closeEditor);
    $$('[data-new-post]').forEach(function (b) { b.addEventListener('click', function () { tabTo('news'); openEditor(null); }); });
    $('#n-body').addEventListener('input', preview);

    $('.ad-bar').addEventListener('click', function (e) {
        var b = e.target.closest('button[data-md]'); if (!b) return;
        var ta = $('#n-body'), a = ta.selectionStart, z = ta.selectionEnd, v = ta.value, sel = v.slice(a, z), kind = b.getAttribute('data-md'), put, caret;
        var lineStart = v.lastIndexOf('\n', a - 1) + 1;
        if (kind === 'b') { put = '**' + (sel || 'bold text') + '**'; }
        else if (kind === 'i') { put = '*' + (sel || 'italic text') + '*'; }
        else if (kind === 'a') { put = '[' + (sel || 'link text') + '](https://)'; }
        else if (kind === 'h') { a = lineStart; z = lineStart; put = '## '; }
        else { a = lineStart; z = lineStart; put = '- '; }
        ta.value = v.slice(0, a) + put + v.slice(z);
        caret = a + put.length;
        ta.focus(); ta.setSelectionRange(caret, caret);
        preview();
    });

    $('#f-news').addEventListener('submit', function (e) {
        e.preventDefault();
        var btn = $('.ad-editor-foot .ad-btn'), m = $('#m-news');
        var row = { title: $('#n-title').value.trim(), date: $('#n-date').value, body: $('#n-body').value.replace(/\s+$/, ''), published: $('#n-pub').checked };
        if (!row.title) { say(m, 'The post needs a title.'); $('#n-title').focus(); return; }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(row.date)) { say(m, 'Choose the date.'); return; }
        if (!row.body) { say(m, 'Write the text of the news.'); $('#n-body').focus(); return; }
        say(m, ''); busy(btn, true);
        var editing = S.editing;
        var q = editing ? sb.from('wbtd_news').update(row).eq('id', editing.id).select() : sb.from('wbtd_news').insert(row).select();
        q.then(saved).then(function (rec) {
            busy(btn, false); done(btn);
            if (editing) S.news = S.news.map(function (n) { return n.id === rec.id ? rec : n; }); else S.news.push(rec);
            sortNews(); paintNews();
            toast(row.published ? (editing ? 'News updated' : 'News published') : 'Draft saved');
            setTimeout(closeEditor, 500);
        }).catch(function (err) { busy(btn, false); say(m, problem(err)); });
    });

    $('#n-list').addEventListener('click', function (e) {
        var b = e.target.closest('[data-act]'); if (!b) return;
        var li = b.closest('li'), id = li.getAttribute('data-id');
        var n = S.news.filter(function (x) { return String(x.id) === id; })[0];
        if (!n) return;
        if (b.getAttribute('data-act') === 'edit') { openEditor(n); return; }
        ask('Delete news?', '"' + n.title + '" will disappear from the site.').then(function (yes) {
            if (!yes) return;
            sb.from('wbtd_news').delete().eq('id', n.id).select().then(saved).then(function () {
                S.news = S.news.filter(function (x) { return x.id !== n.id; });
                if (S.editing && S.editing.id === n.id) closeEditor();
                paintNews(); toast('News deleted');
            }).catch(function (err) { toast(problem(err), true); });
        });
    });

    /* ---------- Account ---------- */
    $('#cp1').addEventListener('input', function (e) {
        var p = e.target.value, score = 0;
        if (p.length >= 8) score++; if (p.length >= 12) score++;
        if (/[a-z]/.test(p) && /[A-Z]/.test(p)) score++; if (/\d/.test(p)) score++; if (/[^A-Za-z0-9]/.test(p)) score++;
        var m = $('#cp-meter');
        m.style.setProperty('--w', (p ? Math.max(score, 1) * 20 : 0) + '%');
        m.style.setProperty('--c', score >= 4 ? '#3ccf7b' : score >= 3 ? '#f7a928' : '#ff6b5e');
    });
    $('#f-pass').addEventListener('submit', function (e) {
        e.preventDefault();
        var btn = $('.ad-btn', e.currentTarget), m = $('#m-pass'), a = $('#cp1').value, b = $('#cp2').value;
        if (a.length < 8) { say(m, 'Use at least 8 characters.'); return; }
        if (a !== b) { say(m, 'The two passwords are not the same.'); return; }
        say(m, ''); busy(btn, true);
        sb.auth.updateUser({ password: a }).then(function (r) {
            busy(btn, false);
            if (r.error) { say(m, problem(r.error)); return; }
            done(btn); $('#cp1').value = ''; $('#cp2').value = ''; $('#cp-meter').style.setProperty('--w', '0%');
            say(m, 'Password updated.', true); toast('Password updated');
        }).catch(function (err) { busy(btn, false); say(m, problem(err)); });
    });
})();
