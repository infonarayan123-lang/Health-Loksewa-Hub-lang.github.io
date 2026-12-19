/* Health Loksewa: "Top learners this week" on the Home page.
   Shows ONLY students who switched it on themselves in the app: first name, weekly points and place. Nothing else exists in the answer.
   Hidden when there are fewer than 3 such students, when the backend is slow or down, or when anything looks wrong. Text is drawn with textContent only. */
(function(){
  'use strict';
  var sec = document.getElementById('toplearners'), list = document.getElementById('tlList');
  if(!sec || !list) return;
  var S = window.HLSite && window.HLSite.SITE, api = S && typeof S.api === 'string' ? S.api : '';
  if(!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,}\/exec$/.test(api)) return;
  var KEY = 'hl_toplearners_v1';
  function clean(d){
    if(!d || d.ok !== true || !Array.isArray(d.rows)) return null;
    var out = [];
    d.rows.slice(0, 5).forEach(function(r){
      if(!r || typeof r.name !== 'string' || typeof r.points !== 'number' || !isFinite(r.points) || r.points <= 0) return;
      var name = r.name.replace(/[^\p{L}\p{M}'\-]/gu, '').slice(0, 14);
      if(name.length < 2) name = 'Learner';
      out.push({ name: name, points: Math.min(Math.floor(r.points), 1e8) });
    });
    return out.length >= 3 ? out : [];
  }
  function paint(rows){
    while(list.firstChild) list.removeChild(list.firstChild);
    if(!rows || rows.length < 3){ sec.hidden = true; return; }
    rows.forEach(function(r, i){
      var li = document.createElement('li'); li.className = 'tl-row tl-' + (i + 1);
      var rk = document.createElement('span'); rk.className = 'tl-rank'; rk.textContent = String(i + 1);
      var nm = document.createElement('span'); nm.className = 'tl-name'; nm.textContent = r.name;
      var pt = document.createElement('span'); pt.className = 'tl-pts'; pt.textContent = r.points.toLocaleString('en-US') + ' points';
      li.appendChild(rk); li.appendChild(nm); li.appendChild(pt); list.appendChild(li);
    });
    sec.hidden = false;
  }
  var cached = null;
  try { var c = JSON.parse(localStorage.getItem(KEY) || 'null'); if(c && Date.now() - c.at < 6 * 3600e3) cached = clean({ ok: true, rows: c.rows }); } catch(e){}
  if(cached) paint(cached);
  function go(){
    var ctl = ('AbortController' in window) ? new AbortController() : null, to = setTimeout(function(){ try{ if(ctl) ctl.abort(); }catch(e){} }, 8000);
    fetch(api + '?action=publicTopLearners', ctl ? { signal: ctl.signal } : undefined).then(function(r){ return r.json(); }).then(function(j){
      clearTimeout(to);
      var rows = clean(j); if(rows === null) return;
      try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), rows: rows })); } catch(e){}
      paint(rows);
    }).catch(function(){ clearTimeout(to); });
  }
  function later(){ if('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 3000 }); else setTimeout(go, 800); }
  if(document.readyState === 'complete') later(); else window.addEventListener('load', later);
})();
