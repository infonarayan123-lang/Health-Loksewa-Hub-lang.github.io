/* Past questions page: the list of past papers of every exam, shown at once (remembered from the last visit, refreshed in the background).
   A tap on a paper opens that exam's paper list in the app. Papers come from the same backend list the app uses, so there is one place to edit. */
(function(){
  'use strict';
  var API = 'https://script.google.com/macros/s/AKfycbzi3jXFZBOLPef9lA2--JT4ApsbTEG44ekplM8o1axL7K5mY4NPyCeEDX8PWaiyB3Dj2w/exec', APP = 'https://healthloksewa.com/app/';
  var EXAMS = [['pho', 'Public Health Officer (PHO)'], ['ha', 'Health Assistant (HA)'], ['sn', 'Staff Nurse'], ['ahw', 'Auxiliary Health Worker (AHW)'], ['anm', 'Auxiliary Nurse Midwife (ANM)'], ['ha_license', 'HA Licence (NHPC)'], ['bph_license', 'BPH Licence (NHPC)']];
  var box = document.getElementById('pqExams'); if(!box) return;
  var search = document.getElementById('pqSearch'), loading = document.getElementById('pqLoading'), none = document.getElementById('pqNone'), emptyBox = document.getElementById('pqEmpty'), count = document.getElementById('pqCount');
  var data = {}, q = '', sel = '', posts = document.getElementById('pqPosts'), note = document.getElementById('pqNote');
  function drawPosts(){
    if(!posts || !window.HLExamList) return;
    posts.hidden = !!sel;
    HLExamList.render(posts, { selected: sel, sub: function(k){ var n = (data[k] || []).length; return n ? n + (n === 1 ? ' paper' : ' papers') + ' \u2022 tap to see' : 'Tap to see the papers'; }, onPick: function(k){ sel = (sel === k) ? '' : k; draw(); if(sel){ var t = document.getElementById('pqNote'); try{ t.scrollIntoView({ behavior: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }catch(e){} } } });
    if(note){ note.hidden = !sel; while(note.firstChild) note.removeChild(note.firstChild); if(sel){ var nm = ''; HLExamList.exams.forEach(function(x){ if(x[0] === sel) nm = x[2]; }); note.appendChild(document.createTextNode(nm + ' \u2013 past papers')); var b = el('button', 'btn btn-ghost btn-sm', '\u2190 All exams'); b.type = 'button'; b.addEventListener('click', function(){ sel = ''; draw(); }); note.appendChild(b); } }
  }
  function el(t, c, x){ var e = document.createElement(t); if(c) e.className = c; if(x != null) e.textContent = x; return e; }
  function clean(s){ return String(s == null ? '' : s).replace(/[\u0000-\u001F<>]/g, '').trim().slice(0, 120); }
  function loadCache(k){ try{ var o = JSON.parse(localStorage.getItem('hl:pq:' + k) || 'null'); return Array.isArray(o) ? o.map(clean).filter(Boolean) : []; }catch(e){ return []; } }
  function draw(){
    while(box.firstChild) box.removeChild(box.firstChild);
    var words = q.toLowerCase().split(/\s+/).filter(Boolean), shown = 0, total = 0;
    drawPosts();
    EXAMS.forEach(function(ex){
      if(sel && ex[0] !== sel) return;
      var all = data[ex[0]] || [], list = all.filter(function(p){ var hay = (ex[1] + ' ' + p).toLowerCase(); return words.every(function(w){ return hay.indexOf(w) !== -1; }); });
      total += all.length; if(!list.length) return; shown += list.length;
      var sec = el('div', 'dsection'), h = el('h3', null, ex[1]); sec.style.setProperty('--c', window.HLExamList ? HLExamList.color(ex[0]) : '#0D7377'); sec.appendChild(h);
      var ul = el('ul', 'doclist');
      list.forEach(function(p){
        var li = el('li', 'docitem'), a = el('a', 'dtitle', p); a.href = APP + '?go=pastexam&exam=' + ex[0]; a.rel = 'noopener';
        li.appendChild(a); li.appendChild(el('span', 'dmeta', 'Open in the app'));
        ul.appendChild(li);
      });
      sec.appendChild(ul); box.appendChild(sec);
    });
    count.textContent = shown ? 'Showing ' + shown + (shown === 1 ? ' paper' : ' papers') : '';
    emptyBox.hidden = !(total && !shown); none.hidden = total > 0;
    loading.hidden = true;
  }
  try{ var qe = (new URLSearchParams(location.search).get('exam') || '').slice(0, 20); EXAMS.forEach(function(ex){ if(ex[0] === qe) sel = qe; }); }catch(e){}
  EXAMS.forEach(function(ex){ data[ex[0]] = loadCache(ex[0]); });
  var haveCache = EXAMS.some(function(ex){ return data[ex[0]].length; });
  if(haveCache) draw();
  var pending = EXAMS.length;
  EXAMS.forEach(function(ex, i){
    function go(tries){
      var c = window.AbortController ? new AbortController() : null, t = setTimeout(function(){ if(c) c.abort(); }, 9000);
      fetch(API + '?action=subjects&list=pastquestions&post=' + ex[0], { signal: c ? c.signal : undefined }).then(function(r){ return r.json(); }).then(function(d){
        clearTimeout(t);
        if(Array.isArray(d)){ var names = d.map(function(r){ return clean(r && r.name); }).filter(Boolean).slice(0, 80); if(names.length){ data[ex[0]] = names; try{ localStorage.setItem('hl:pq:' + ex[0], JSON.stringify(names)); }catch(e){} } }
        if(--pending <= 0 || true) draw();
      }).catch(function(){ clearTimeout(t); if(tries < 1) go(tries + 1); else draw(); });
    }
    setTimeout(function(){ go(0); }, i * 150);
  });
  search.addEventListener('input', function(){ q = clean(search.value).slice(0, 80); draw(); });
})();
