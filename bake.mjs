// Wayback to Deci — writes the current status and news INTO the pages.
//
// Visitors always get live data from the database (data.js). Search engines
// and AI assistants, however, usually read the page without running any
// script, so they would only see whatever numbers were typed into the HTML.
// This script copies the live data into the HTML itself. GitHub runs it by
// itself (see .github/workflows/update-status.yml); nothing to do by hand.
//
//   node bake.mjs                  reads from the database
//   node bake.mjs --data file.json reads {zones:[…], news:[…]} from a file
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const SITE = 'https://paperocolui.github.io/waybacktodeci/';
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let changed = 0;
function write(f, text) {
    const file = path.join(root, f);
    if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === text) return;
    fs.writeFileSync(file, text);
    changed++;
    console.log('updated', f);
}

// the site's own formatting code (same numbers and same news layout as the live pages)
const win = {};
new Function('window', 'document', read('data.js'))(win, { body: { hasAttribute: () => true } });
const W = win.WBTD;

// ---------- data ----------
async function load() {
    const i = process.argv.indexOf('--data');
    if (i > -1) return JSON.parse(fs.readFileSync(process.argv[i + 1], 'utf8'));
    const base = (process.env.WBTD_URL || W.URL) + '/rest/v1/';
    const get = async (q) => {
        const r = await fetch(base + q, { headers: { apikey: W.KEY } });
        if (!r.ok) throw new Error('database answered HTTP ' + r.status + ' for ' + q.split('?')[0]);
        return r.json();
    };
    return {
        zones: await get('wbtd_zones?select=id,name,status,updated_at&order=position.asc,id.asc'),
        news: await get('wbtd_news?select=id,date,title,body&published=is.true&order=date.desc,id.desc'),
    };
}

let data;
try { data = await load(); }
catch (e) { console.log('Could not read the data, pages left as they are:', e.message); process.exit(1); }
const { zones, news } = data;
if (!Array.isArray(zones) || !zones.length) { console.log('No zones received, pages left as they are.'); process.exit(1); }

// ---------- helpers ----------
function put(html, name, content) {
    const open = '<!--s:' + name + '-->', close = '<!--/s:' + name + '-->';
    const a = html.indexOf(open), b = html.indexOf(close);
    if (a < 0 || b < a) throw new Error('marker "' + name + '" not found');
    return html.slice(0, a + open.length) + content + html.slice(b);
}
const attr = (s) => W.esc(s);
const icons = {};
for (const m of read('admin.html').matchAll(/<span data-i="(\w+)">([\s\S]*?)<\/span>/g)) icons[m[1]] = m[2];
const iconOf = { ready: icons.check, wip: icons.wip, todo: icons.todo };

const st = W.stats(zones);
const last = W.lastUpdate(zones);                 // ISO date-time or ''
const lastText = last ? W.fmtDate(last) : '—';
const n = (k) => st.by[k].length, p = (k) => st.pct[k] + '%';
const NAMES = { ready: 'Ready', wip: 'Work in Progress', todo: 'Not Started Yet' };
const summary = 'Wayback to Deci — Bukovka map rebuild status' + (last ? ' (last update ' + lastText + ')' : '') + ': ' +
    p('ready') + ' ready (' + n('ready') + ' of ' + st.total + ' builds/zones/turfs), ' +
    p('wip') + ' work in progress (' + n('wip') + '), ' + p('todo') + ' not started yet (' + n('todo') + ').';

// ---------- status.html ----------
let h = read('status.html');
h = put(h, 'desc', '<meta name="description" content="' + attr(summary) + '">');
h = put(h, 'ogdesc', '<meta property="og:description" content="' + attr(summary) + '">');
h = put(h, 'jsonld', '<script type="application/ld+json">' + JSON.stringify({
    '@context': 'https://schema.org', '@type': 'WebPage',
    name: 'Wayback to Deci — Status', url: SITE + 'status.html',
    ...(last ? { dateModified: last } : {}),
    description: summary,
}).replace(/</g, '\\u003c') + '</script>');
h = put(h, 'updated', lastText);
h = put(h, 'seg', '<div class="seg" aria-hidden="true">' + W.STATES.map((k) =>
    '<i class="s-' + k + '" style="flex:' + n(k) + (n(k) ? '' : ';display:none') + '"><em>' + p(k) + '</em></i>').join('') + '</div>');
for (const k of W.STATES) {
    h = put(h, 'pct-' + k, p(k));
    h = put(h, 'cnt-' + k, n(k) + ' / ' + st.total);
    h = put(h, 'zpct-' + k, p(k));
    h = put(h, 'zcnt-' + k, n(k) + ' / ' + st.total);
    h = put(h, 'zones-' + k, '\n' + st.by[k].map((z) =>
        '                    <li class="z-' + k + '">' + iconOf[k] + '<span>' + W.esc(z.name) + '</span></li>\n').join('') + '                ');
}
write('status.html', h);

// ---------- index.html ----------
h = read('index.html');
h = put(h, 'home-pct', p('ready'));
h = put(h, 'home-bar', '<span class="bar"><i class="wip" style="width:' + (st.pct.ready + st.pct.wip) + '%"></i><i class="done" style="width:' + st.pct.ready + '%"></i></span>');
h = put(h, 'home-pv-ready', p('ready'));
h = put(h, 'home-pv-wip', p('wip'));
if (news && news.length) {
    h = put(h, 'latest-date', W.fmtDate(news[0].date));
    h = put(h, 'latest-title', W.esc(news[0].title));
}
write('index.html', h);

// ---------- map.html ----------
const mapText = 'Interactive map of Bukovka (beta, still approximate) with directions, stops and alternative routes, the classic Minecraft Decimation map being rebuilt by Wayback to Deci: cities, bunkers, military bases and roads with the progress of every zone. ' + p('ready') + ' ready, ' + p('wip') + ' work in progress, ' + p('todo') + ' not started yet.';
h = read('map.html');
h = put(h, 'mapdesc', '<meta name="description" content="' + attr(mapText) + '">');
h = put(h, 'mapog', '<meta property="og:description" content="' + attr(mapText) + '">');
if (zones.every((z) => z.id)) h = put(h, 'mapzones', JSON.stringify(zones.map(({ id, name, status }) => ({ id, name, status }))).replace(/</g, '\\u003c'));
write('map.html', h);

// ---------- news.html ----------
if (news && news.length) {
    write('news.html', put(read('news.html'), 'news', '\n' + news.map((x) => '            ' + W.newsCard(x)).join('\n') + '\n            '));
}

// ---------- plain files for programs and AI assistants ----------
write('status.json', JSON.stringify({
    project: 'Wayback to Deci',
    page: SITE + 'status.html',
    last_update: last || null,
    total: st.total,
    ...Object.fromEntries(W.STATES.map((k) => [k, { label: NAMES[k], count: n(k), percent: st.pct[k], zones: st.by[k].map((z) => z.name) }])),
    latest_news: news && news.length ? { date: news[0].date, title: news[0].title } : null,
}, null, 2) + '\n');

const plain = (md) => String(md).replace(/<#\d+>/g, 'our Discord').replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '$1 ($2)').replace(/\*\*/g, '');
write('llms.txt', [
    '# Wayback to Deci',
    '',
    '> Community-driven Minecraft server project recreating the classic Decimation experience with the original Bukovka map. The server is not public yet (work in progress).',
    '',
    '## Current status of the Bukovka map rebuild',
    '',
    'Last update: ' + (last ? lastText + ' (day/month/year)' : 'unknown'),
    '',
    ...W.STATES.map((k) => '- ' + NAMES[k] + ': ' + p(k) + ' (' + n(k) + ' of ' + st.total + ' builds/zones/turfs)'),
    '',
    'These figures are current and replace any older percentage mentioned in the news posts below.',
    '',
    ...W.STATES.flatMap((k) => ['### ' + NAMES[k], '', st.by[k].map((z) => z.name).join(', ') || '(none)', '']),
    '## Contacts',
    '',
    '- Email: paperoesiste@gmail.com',
    '- Discord server: https://discord.gg/eGAmnQsYCA',
    '- Owners on Discord: paperocolui, livingfate',
    '',
    '## Pages',
    '',
    '- [Status](' + SITE + 'status.html): live map progress',
    '- [Bukovka Map (Beta)](' + SITE + 'map.html): interactive map, still approximate, with directions from A to B and the position and state of every zone',
    '- [Latest News & Updates](' + SITE + 'news.html)',
    '- [About Us](' + SITE + 'about.html)',
    '- [Social Media & Community Listings](' + SITE + 'community.html)',
    '- [Joining Building Team](' + SITE + 'building-team.html)',
    '- [Status as data](' + SITE + 'status.json)',
    '',
    '## News (newest first; each post describes the situation on its own date)',
    '',
    ...(news || []).flatMap((x) => ['### ' + W.fmtDate(x.date) + ' — ' + x.title, '', plain(x.body), '']),
].join('\n'));

const day = (iso) => String(iso || '').slice(0, 10);
const pages = [['', day(last) || (news && news[0] && news[0].date)], ['status.html', day(last)], ['map.html', day(last)], ['news.html', news && news[0] && news[0].date], ['about.html'], ['community.html'], ['building-team.html']];
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    pages.map(([u, d]) => '  <url><loc>' + SITE + u + '</loc>' + (d ? '<lastmod>' + d + '</lastmod>' : '') + '</url>').join('\n') + '\n</urlset>\n');

console.log(changed ? changed + ' file(s) updated. ' + summary : 'Everything was already up to date.');
