/* Past questions page: the list of past papers of every exam, shown at once (remembered from the last visit, refreshed in the background).
   A tap on a paper opens that exam's paper list in the app. Papers come from the same backend list the app uses, so there is one place to edit. */
(function(){
  'use strict';
  var API = 'https://script.google.com/macros/s/AKfycbzi3jXFZBOLPef9lA2--JT4ApsbTEG44ekplM8o1axL7K5mY4NPyCeEDX8PWaiyB3Dj2w/exec', APP = 'https://healthloksewa.com/app/';
  var EXAMS = [['pho', 'Public Health Officer (PHO)'], ['ha', 'Health Assistant (HA)'], ['sn', 'Staff Nurse'], ['ahw', 'Auxiliary Health Worker (AHW)'], ['anm', 'Auxiliary Nurse Midwife (ANM)'], ['ha_license', 'HA Licence (NHPC)'], ['bph_license', 'BPH Licence (NHPC)']];
  var box = document.getElementById('pqExams'); if(!box) return;
  var search = document.getElementById('pqSearch'), loading = document.getElementById('pqLoading'), none = document.getElementById('pqNone'), emptyBox = document.getElementById('pqEmpty'), count = document.getElementById('pqCount');
  var data = {}, docs = [], paper = '', q = '', sel = '', pBox = document.getElementById('pqPapers'), pAdmin = document.getElementById('pqAdminNote'), posts = document.getElementById('pqPosts'), note = document.getElementById('pqNote');
  function drawPosts(){
    if(!posts || !window.HLExamList) return;
    posts.hidden = !!sel;
    HLExamList.render(posts, { selected: sel, sub: function(k){ var n = (data[k] || []).length; return n ? n + (n === 1 ? ' paper' : ' papers') + ' \u2022 tap to see' : 'Tap to see the papers'; }, onPick: function(k){ sel = (sel === k) ? '' : k; draw(); if(sel){ var t = document.getElementById('pqNote'); try{ t.scrollIntoView({ behavior: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }catch(e){} } } });
    if(note){ note.hidden = !sel; while(note.firstChild) note.removeChild(note.firstChild); if(sel){ var nm = ''; HLExamList.exams.forEach(function(x){ if(x[0] === sel) nm = x[2]; }); note.appendChild(document.createTextNode(nm + ' \u2013 past papers')); var b = el('button', 'btn btn-ghost btn-sm', '\u2190 All exams'); b.type = 'button'; b.addEventListener('click', function(){ sel = ''; draw(); }); note.appendChild(b); } }
  }
  function el(t, c, x){ var e = document.createElement(t); if(c) e.className = c; if(x != null) e.textContent = x; return e; }
  function clean(s){ return String(s == null ? '' : s).replace(/[\u0000-\u001F<>]/g, '').trim().slice(0, 120); }
  function normPaper(v){ return v === 'Second Paper' ? 'Second Paper' : 'First Paper'; }
  function loadCache(k){ try{ var o = JSON.parse(localStorage.getItem('hl:pq:' + k) || 'null'); return Array.isArray(o) ? o.map(function(x){ return (x && typeof x === 'object') ? { name: clean(x.name), paper: normPaper(x.paper) } : { name: clean(x), paper: 'First Paper' }; }).filter(function(x){ return x.name; }) : []; }catch(e){ return []; } }
  var IS_ADMIN = false; function chkAdmin(){ try{ IS_ADMIN = !!sessionStorage.getItem('hl:own'); }catch(e){} } chkAdmin(); setTimeout(function(){ var was = IS_ADMIN; chkAdmin(); if(IS_ADMIN !== was) draw(); }, 2500);   // the owner also sees the empty buttons (a preview); students never do
  var RX = { pho: /\bpho\b|public health officer/i, ha: /\bha\b|health assistant/i, sn: /staff nurse|\bsn\b|nursing/i, ahw: /\bahw\b|auxiliary health worker/i, anm: /\banm\b|auxiliary nurse/i };
  var RX_HAL = /health assistant licen[cs]e|\bha[- ]licen[cs]e/i, RX_BPH = /bph[- ]licen[cs]e|bachelor.{0,24}public health.{0,24}licen/i;
  function docExams(d){
    var t = String(d.title + ' ' + d.group + ' ' + d.subgroup), r = [], x = String(d.exam || '');
    var keys = function(s){ var o = [], hl = RX_HAL.test(s), bp = RX_BPH.test(s); if(hl) o.push('ha_license'); if(bp) o.push('bph_license'); if(!hl && !bp) Object.keys(RX).forEach(function(k){ if(RX[k].test(s)) o.push(k); }); return o; };
    if(/^(all|every|everyone|all exams)$/i.test(x)) return EXAMS.map(function(e){ return e[0]; });
    if(x) r = keys(x); if(!r.length) r = keys(t); return r;
  }
  function docPaper(d){   // only past papers belong here: the Past papers shelf, anything marked with a paper, and the Second Paper past question solutions
    var sec = String(d.section || '').toLowerCase();
    if(d.paper) return d.paper;
    if(sec === 'past papers') return 'First Paper';
    if(sec === 'second paper' && /past question/i.test(d.subgroup || '')) return 'Second Paper';
    return '';
  }
  function itemsFor(ex, pp){
    var names = (data[ex] || []).filter(function(x){ return x.paper === pp; });
    var ds = docs.filter(function(d){ return docPaper(d) === pp && docExams(d).indexOf(ex) !== -1; });
    return { names: names, docs: ds };
  }
  function countFor(pp){ var n = 0; EXAMS.forEach(function(ex){ if(sel && ex[0] !== sel) return; var it = itemsFor(ex[0], pp); n += it.names.length + it.docs.length; }); return n; }
  function drawPapers(){
    if(!pBox) return; while(pBox.firstChild) pBox.removeChild(pBox.firstChild);
    var cnt = { 'First Paper': countFor('First Paper'), 'Second Paper': countFor('Second Paper') }, opts = ['First Paper', 'Second Paper'].filter(function(pp){ return cnt[pp] > 0 || IS_ADMIN; });
    if(opts.indexOf(paper) === -1) paper = opts[0] || '';
    pBox.hidden = !opts.length;
    opts.forEach(function(pp){ var b = el('button', 'fchip', pp + (cnt[pp] ? ' (' + cnt[pp] + ')' : '')); b.type = 'button'; b.setAttribute('aria-pressed', paper === pp ? 'true' : 'false'); b.addEventListener('click', function(){ paper = pp; draw(); }); pBox.appendChild(b); });
    if(pAdmin){ var emptyOne = IS_ADMIN && ['First Paper', 'Second Paper'].filter(function(pp){ return !cnt[pp]; }); pAdmin.hidden = !(emptyOne && emptyOne.length); if(!pAdmin.hidden) pAdmin.textContent = 'Only you can see this: ' + emptyOne.join(' and ') + ' ' + (emptyOne.length === 1 ? 'has' : 'have') + ' no papers yet, so students do not see the button. Add them in Admin > Uploads or Library and choose the paper.'; }
  }
  function draw(){
    while(box.firstChild) box.removeChild(box.firstChild);
    var words = q.toLowerCase().split(/\s+/).filter(Boolean), shown = 0, total = 0;
    drawPosts(); drawPapers();
    EXAMS.forEach(function(ex){
      if(sel && ex[0] !== sel) return;
      var it = itemsFor(ex[0], paper), hay0 = ex[1] + ' ';
      var names = it.names.filter(function(p){ var hay = (hay0 + p.name).toLowerCase(); return words.every(function(w){ return hay.indexOf(w) !== -1; }); });
      var dl = it.docs.filter(function(d){ var hay = (hay0 + d.title + ' ' + d.group).toLowerCase(); return words.every(function(w){ return hay.indexOf(w) !== -1; }); });
      total += it.names.length + it.docs.length; if(!names.length && !dl.length) return; shown += names.length + dl.length;
      var sec = el('div', 'dsection'), h = el('h3', null, ex[1]); sec.style.setProperty('--c', window.HLExamList ? HLExamList.color(ex[0]) : '#0D7377'); sec.appendChild(h);
      if(names.length){
        if(dl.length) sec.appendChild(el('h4', null, 'Solve in the app'));
        var ul = el('ul', 'doclist');
        names.forEach(function(p){
          var li = el('li', 'docitem'), a = el('a', 'dtitle', p.name); a.href = APP + '?go=pastexam&exam=' + ex[0]; a.rel = 'noopener';
          li.appendChild(a); li.appendChild(el('span', 'dmeta', 'Open in the app'));
          ul.appendChild(li);
        });
        sec.appendChild(ul);
      }
      if(dl.length && window.HLSite_ && HLSite_.docRow){
        if(names.length) sec.appendChild(el('h4', null, 'Read the paper (PDF)'));
        var ul2 = el('ul', 'doclist'); dl.forEach(function(d){ ul2.appendChild(HLSite_.docRow(d, false)); }); sec.appendChild(ul2);
      }
      box.appendChild(sec);
    });
    count.textContent = shown ? 'Showing ' + shown + (shown === 1 ? ' paper' : ' papers') : '';
    emptyBox.hidden = !(total && !shown); none.hidden = total > 0;
    loading.hidden = true;
  }
  window.HLPageUrl = function(){ try{ var u = new URL(location.href); u.hash = ''; u.search = ''; if(sel) u.searchParams.set('exam', sel); return u.toString(); }catch(e){ return location.href; } };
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
        if(Array.isArray(d)){ var names = d.map(function(r){ return { name: clean(r && r.name), paper: normPaper(r && r.paper) }; }).filter(function(x){ return x.name; }).slice(0, 80); if(names.length){ data[ex[0]] = names; try{ localStorage.setItem('hl:pq:' + ex[0], JSON.stringify(names)); }catch(e){} } }
        if(--pending <= 0 || true) draw();
      }).catch(function(){ clearTimeout(t); if(tries < 1) go(tries + 1); else draw(); });
    }
    setTimeout(function(){ go(0); }, i * 150);
  });
  try{ if(window.HLSite && HLSite.u && HLSite.u.getDocs) HLSite.u.getDocs().then(function(l){ docs = Array.isArray(l) ? l : []; draw(); }, function(){}); }catch(e){}
  search.addEventListener('input', function(){ q = clean(search.value).slice(0, 80); draw(); });
})();
