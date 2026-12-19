/* Health Loksewa: "Health Loksewa in numbers" on the Home page.
   Real totals only, from the backend request publicStats (rounded; no names, no emails). They update by themselves: the backend recounts every 6 hours and this page asks each time it opens.
   The last good answer is remembered in the browser, so numbers show at once; a tile with no honest number is hidden; if nothing at all is known the whole section stays hidden.
   Everything is drawn with textContent only. */
(function(){
  'use strict';
  var sec = document.getElementById('numbers');
  if(!sec) return;
  var S = window.HLSite && window.HLSite.SITE;
  var api = S && typeof S.api === 'string' ? S.api : '';
  if(!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,}\/exec$/.test(api)) return;
  var KEY = 'hl_numbers_v1', MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var tiles = [].slice.call(sec.querySelectorAll('[data-num]'));
  var note = document.getElementById('numbersNote'), shown = {};

  function good(n){ return typeof n === 'number' && isFinite(n) && n >= 0 && n < 1e9 ? Math.floor(n) : null; }
  function clean(d){
    if(!d || typeof d !== 'object' || d.ok !== true) return null;
    var o = { exams: good(d.exams), subjects: good(d.subjects), questions: good(d.questions), students: good(d.students), sessions: good(d.sessions), updated: '' };
    if(typeof d.updated === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(d.updated)) o.updated = d.updated.slice(0, 10);
    return o;
  }
  function fmt(n){ return n.toLocaleString('en-US'); }
  function niceDate(iso){ var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m && +m[2] >= 1 && +m[2] <= 12 ? (+m[3]) + ' ' + MONTHS[+m[2] - 1] + ' ' + m[1] : ''; }
  function setNum(node, n, plus){
    var from = shown[node.id || node.dataset.num] || 0; shown[node.id || node.dataset.num] = n;
    if(reduce || n === from || n < 20){ node.textContent = fmt(n) + (plus ? '+' : ''); return; }
    var t0 = null, dur = 1100;
    function step(ts){
      if(t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      node.textContent = fmt(Math.round(from + (n - from) * e)) + (plus ? '+' : '');
      if(p < 1) requestAnimationFrame(step); else node.textContent = fmt(n) + (plus ? '+' : '');
    }
    requestAnimationFrame(step);
  }
  function paint(d){
    if(!d) return;
    var visible = 0;
    tiles.forEach(function(t){
      var k = t.getAttribute('data-num'), v = d[k], num = t.querySelector('.nb');
      if(v == null || v <= 0 || !num){ t.hidden = true; return; }
      t.hidden = false; visible++;
      setNum(num, v, k !== 'exams' && k !== 'subjects');
    });
    if(visible >= 2){
      sec.hidden = false;
      var nd = niceDate(d.updated);
      if(note) note.textContent = nd ? 'Counted from our own records, updated ' + nd + '. Numbers are rounded down.' : 'Counted from our own records. Numbers are rounded down.';
    }
  }
  var cached = null;
  try { cached = clean(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch(e){ cached = null; }
  var started = false;
  function go(){
    if(started) return; started = true;
    if(cached) paint(cached);
    var ctl = ('AbortController' in window) ? new AbortController() : null, to = setTimeout(function(){ try{ if(ctl) ctl.abort(); }catch(e){} }, 8000);
    fetch(api + '?action=publicStats', ctl ? { signal: ctl.signal } : undefined).then(function(r){ return r.json(); }).then(function(j){
      clearTimeout(to);
      var d = clean(j); if(!d) return;
      try { localStorage.setItem(KEY, JSON.stringify(Object.assign({ ok: true }, d))); } catch(e){}
      paint(d);
    }).catch(function(){ clearTimeout(to); });
  }
  if(cached) paint(cached);                    /* last good numbers at once */
  function later(){ if('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 2500 }); else setTimeout(go, 600); }
  if(document.readyState === 'complete') later(); else window.addEventListener('load', later);
})();
