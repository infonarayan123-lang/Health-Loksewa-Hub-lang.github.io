/* Health Loksewa: "Next exams" countdown on the Home page.
   Reads the SAME "Exam Dates" list the app already uses (action=examDates), so you change dates in ONE place (the Sheet tab "Exam Dates": Name | Date | ExamType | Link).
   Shows the next 3 exams that are today or later. If there is no future date, or anything fails, the section stays hidden. Text is drawn with textContent only. */
(function(){
  'use strict';
  var sec = document.getElementById('examcount'), box = document.getElementById('ecList');
  if(!sec || !box) return;
  var S = window.HLSite && window.HLSite.SITE, api = S && typeof S.api === 'string' ? S.api : '';
  if(!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,}\/exec$/.test(api)) return;
  var KEY = 'hl_examcount_v1', MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function nepalToday(){ return new Date(Date.now() + 5.75 * 3600e3).toISOString().slice(0, 10); }
  function utc(iso){ var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; }
  function clean(arr){
    if(!Array.isArray(arr)) return null;
    var out = [];
    arr.slice(0, 200).forEach(function(r){
      if(!r || typeof r.Name !== 'string' || typeof r.Date !== 'string') return;
      var d = r.Date.trim().slice(0, 10); if(isNaN(utc(d))) return;
      var name = r.Name.replace(/\s+/g, ' ').trim().slice(0, 90); if(!name) return;
      var link = (typeof r.Link === 'string' && /^https:\/\/[^\s<>"']{3,300}$/.test(r.Link.trim())) ? r.Link.trim() : '';
      out.push({ name: name, date: d, link: link });
    });
    return out;
  }
  function paint(list){
    while(box.firstChild) box.removeChild(box.firstChild);
    if(!list){ sec.hidden = true; return; }
    var today = utc(nepalToday()), up = list.filter(function(x){ return utc(x.date) >= today; });
    up.sort(function(a, b){ return utc(a.date) - utc(b.date); });
    up = up.slice(0, 3);
    if(!up.length){ sec.hidden = true; return; }
    up.forEach(function(x, i){
      var days = Math.round((utc(x.date) - today) / 86400000);
      var card = document.createElement(x.link ? 'a' : 'div'); card.className = 'ec-card' + (i === 0 ? ' ec-first' : '');
      if(x.link){ card.href = x.link; card.target = '_blank'; card.rel = 'noopener noreferrer'; }
      var n = document.createElement('span'); n.className = 'ec-num'; n.textContent = days === 0 ? 'Today' : String(days);
      var u = document.createElement('span'); u.className = 'ec-unit'; u.textContent = days === 0 ? '' : (days === 1 ? 'day left' : 'days left');
      var t = document.createElement('span'); t.className = 'ec-name'; t.textContent = x.name;
      var d = document.createElement('span'); d.className = 'ec-date'; var p = x.date.split('-'); d.textContent = (+p[2]) + ' ' + MONTHS[+p[1] - 1] + ' ' + p[0];
      card.appendChild(n); card.appendChild(u); card.appendChild(t); card.appendChild(d); box.appendChild(card);
    });
    sec.hidden = false;
  }
  var cached = null;
  try { cached = clean(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch(e){}
  if(cached) paint(cached);
  function go(){
    var ctl = ('AbortController' in window) ? new AbortController() : null, to = setTimeout(function(){ try{ if(ctl) ctl.abort(); }catch(e){} }, 8000);
    fetch(api + '?action=examDates', ctl ? { signal: ctl.signal } : undefined).then(function(r){ return r.json(); }).then(function(j){
      clearTimeout(to);
      var list = clean(j); if(list === null) return;
      try { localStorage.setItem(KEY, JSON.stringify(list.map(function(x){ return { Name: x.name, Date: x.date, Link: x.link }; }))); } catch(e){}
      paint(list);
    }).catch(function(){ clearTimeout(to); });
  }
  function later(){ if('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 3000 }); else setTimeout(go, 700); }
  if(document.readyState === 'complete') later(); else window.addEventListener('load', later);
})();
