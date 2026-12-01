// Health Loksewa: copies the public document list from the Google Sheet into library.html as plain HTML,
// so search engines and browsers without JavaScript can read it. Run by a free GitHub Action (see library-static.yml).
// SAFE BY DESIGN: if anything looks wrong (no internet, error answer, empty list) the file is left exactly as it is.
// Uses only what Node already has. Nothing is installed.
'use strict';
const fs = require('fs');
const API = process.env.HL_API || 'https://script.google.com/macros/s/AKfycbzQOc8DqEOdd-X7OLEG5z4VRoWpVBOd_bHjYUk2tVngdp9LkFN_W3VqmHkKdfLfqifHOw/exec';
const FILE = process.env.HL_FILE || 'library.html';
const MAX = 120;   // the page stays small; the live page still shows every document
const START = '<!--HL-STATIC-START-->', END = '<!--HL-STATIC-END-->';
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cut = (s, n) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n);
const https = u => { u = String(u == null ? '' : u).trim(); return /^https:\/\/[^\s"'<>]+$/i.test(u) ? u : ''; };
function clean(list) {
  const out = [];
  (Array.isArray(list) ? list : []).slice(0, 1000).forEach(it => {
    if (!it || typeof it !== 'object') return;
    const title = cut(it.title, 160), link = https(it.link);
    if (!title || !link) return;
    out.push({ title, link, section: cut(it.section, 40) || 'Library', group: cut(it.group, 60), subgroup: cut(it.subgroup, 60), date: /^\d{4}-\d\d-\d\d$/.test(String(it.date || '')) ? String(it.date) : '', note: cut(it.note, 200) });
  });
  return out;
}
function row(d) {
  const where = [d.section, d.group, d.subgroup].filter(Boolean).join(' › ');
  const bits = [where, d.date].filter(Boolean).join(' · ');
  return '<li class="docitem"><a class="dtitle" href="' + esc(d.link) + '" target="_blank" rel="noopener noreferrer">' + esc(d.title) + '</a>' +
    (bits ? '<span class="dmeta">' + esc(bits) + '</span>' : '') + (d.note ? '<span class="dnote">' + esc(d.note) + '</span>' : '') + '</li>';
}
async function main() {
  const html = fs.readFileSync(FILE, 'utf8');
  const a = html.indexOf(START), b = html.indexOf(END);
  if (a < 0 || b < a || html.indexOf(START, a + 1) >= 0) { console.log('Markers not found exactly once: nothing changed.'); return; }
  let data = null;
  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 30000);
    const r = await fetch(API + '?action=siteDocuments', { signal: ctl.signal, redirect: 'follow' }); clearTimeout(t);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    data = JSON.parse(await r.text());
  } catch (e) { console.log('Could not read the documents (' + e.message + '): nothing changed.'); return; }
  if (!data || typeof data !== 'object' || data.error) { console.log('The server gave an error answer: nothing changed.'); return; }
  const docs = clean(data.docs);
  if (!docs.length) { console.log('No documents came back: nothing changed (the old list stays).'); return; }
  docs.sort((x, y) => (y.date || '').localeCompare(x.date || ''));
  const inner = docs.slice(0, MAX).map(row).join('\n');
  const out = html.slice(0, a + START.length) + '\n' + inner + '\n' + html.slice(b);
  if (out === html) { console.log('Already up to date.'); return; }
  fs.writeFileSync(FILE, out);
  console.log('Updated ' + FILE + ' with ' + Math.min(docs.length, MAX) + ' documents.');
}
main().catch(e => { console.log('Stopped safely: ' + e.message); });
