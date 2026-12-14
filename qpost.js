/* Question of the day: choose your exam (question-of-the-day.html only). PHO keeps the page exactly as it was. Other exams read the same public
   ?action=questionOfDay&post=KEY and ?action=questionOfYesterday&post=KEY answers the app uses. Plain text only; nothing is saved except the chosen exam on this device. */
(function(){
  'use strict';
  var H = window.HLSite, bar = document.getElementById('qpBar'), qbox = document.querySelector('[data-qotd]'), ybox = document.getElementById('yqBox'), ysec = document.getElementById('yq');
  if(!H || !H.SITE || !bar || !qbox || !window.fetch) return;
  var EXAMS = [['pho', 'PHO'], ['ha', 'Health Assistant'], ['sn', 'Staff Nurse'], ['ahw', 'AHW'], ['anm', 'ANM'], ['ha_license', 'HA Licence'], ['bph_license', 'BPH Licence']];
  var KEY = 'hl:qpost', cur = 'pho', saved = {}, token = 0, chips = [];
  var el = function(t, c, x){ var n = document.createElement(t); if(c) n.className = c; if(x != null) n.textContent = x; return n; };
  function clear(n){ while(n.firstChild) n.removeChild(n.firstChild); }
  function draw(box, q, withShare){
    clear(box);
    if(q.subject) box.appendChild(el('p', 'qsubject', q.subject));
    box.appendChild(el('p', 'qtext', q.q));
    var list = el('div', 'qopts'), res = el('div', 'qresult'), btns = [];
    res.setAttribute('aria-live', 'polite');
    ['A', 'B', 'C', 'D'].forEach(function(l, i){
      if(!q.opts[i]) return;
      var b = el('button', 'qopt'); b.type = 'button'; b.setAttribute('data-letter', l);
      b.appendChild(el('b', null, l + '.')); b.appendChild(document.createTextNode(' ' + q.opts[i]));
      b.addEventListener('click', function(){
        btns.forEach(function(x){ x.disabled = true; if(x.getAttribute('data-letter') === q.ans){ x.classList.add('right'); x.appendChild(el('span', 'mark', 'Correct answer')); } });
        if(l !== q.ans){ b.classList.add('wrong'); b.appendChild(el('span', 'mark', 'Your answer')); }
        clear(res); res.className = 'qresult ' + (l === q.ans ? 'ok' : 'no');
        res.appendChild(el('b', null, l === q.ans ? 'Correct!' : 'Not quite. The correct answer is ' + q.ans + '.'));
        if(q.expl) res.appendChild(el('span', 'qexpl', q.expl));
        if(withShare){ res.appendChild(el('span', 'qmore', 'Want more? Practise MCQs by subject in the app.')); var sa = box.querySelector('#shAns'); if(sa){ sa.hidden = false; sa.setAttribute('data-picked', l); } }
      });
      btns.push(b); list.appendChild(b);
    });
    box.appendChild(list); box.appendChild(res);
    if(withShare) box.appendChild(share(q));
  }
  /* ---- sharing (same buttons as the PHO question; the picture cards come from qcard.js) ---- */
  function examName(){ var x = EXAMS.filter(function(e){ return e[0] === cur; })[0]; return x ? x[1] : ''; }
  function shUrl(){ try{ return new URL('question-of-the-day.html?exam=' + cur, location.href).href; }catch(e){ return location.href.split('#')[0]; } }
  function shBody(q){ var L = ['Question of the day (' + examName() + ') | Health Loksewa', '', q.q, '']; ['A', 'B', 'C', 'D'].forEach(function(l, i){ if(q.opts[i]) L.push(l + '. ' + q.opts[i]); }); return L.join('\n'); }
  var cardP = null;
  function loadCard(){
    if(window.HLCard) return Promise.resolve(window.HLCard);
    if(!cardP) cardP = new Promise(function(res, rej){
      var sc = document.createElement('script'); sc.src = 'qcard.js';
      sc.onload = function(){ var lg = window.__hlQLogo, wt = (lg && !lg.complete) ? new Promise(function(r){ lg.onload = lg.onerror = r; setTimeout(r, 1500); }) : Promise.resolve(); wt.then(function(){ if(window.HLCard) res(window.HLCard); else { cardP = null; rej(new Error('card')); } }); };
      sc.onerror = function(){ cardP = null; rej(new Error('card')); }; document.head.appendChild(sc);
    });
    return cardP;
  }
  function toBlob(cv, cb){ try{ cv.toBlob(function(b){ cb(b); }, 'image/jpeg', 0.92); }catch(e){ cb(null); } }
  function save(blob, name){ var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.style.display = 'none'; document.body.appendChild(a); a.click(); setTimeout(function(){ try{ URL.revokeObjectURL(a.href); }catch(e){} if(a.parentNode) a.parentNode.removeChild(a); }, 1500); }
  function picture(q, opt, say){
    var fail = 'Could not make the picture. Please check your internet connection and try again.'; say('Making the picture...');
    loadCard().then(function(C){
      var cv; try{ cv = C.make(q, opt); }catch(e){ say(fail); return; }
      toBlob(cv, function(blob){
        if(!blob){ say(fail); return; }
        var day = new Date(Date.now() + 20700000).toISOString().slice(0, 10), name = 'question-of-the-day-' + cur + '-' + day + (opt.kind === 'answer' ? '-answer' : (opt.format === 'story' ? '-story' : '')) + '.jpg', file = null;
        try{ file = new File([blob], name, { type: 'image/jpeg' }); }catch(e){}
        if(file && navigator.canShare && navigator.share && navigator.canShare({ files: [file] })){
          navigator.share({ files: [file], title: 'Question of the day', text: 'Question of the day | Health Loksewa' }).then(function(){ say(''); }, function(err){ if(err && err.name === 'AbortError') say(''); else { save(blob, name); say('The picture was saved. Now post it anywhere.'); } });
        } else { save(blob, name); say('The picture was saved to your device. Now post it anywhere.'); }
      });
    }, function(){ say(fail); });
  }
  function copy(text, done){
    var fb = function(){ try{ var t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); var ok = document.execCommand && document.execCommand('copy'); document.body.removeChild(t); done(!!ok); }catch(e){ done(false); } };
    try{ if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(function(){ done(true); }, fb); return; } }catch(e){}
    fb();
  }
  function share(q){
    var url = shUrl(), body = shBody(q), full = body + '\n\nDo you know the answer? Try it here: ' + url, box = el('div', 'sharebox'), row = el('div', 'sharerow'), msg = el('p', 'sharemsg'), say = function(t){ msg.textContent = t; };
    msg.setAttribute('aria-live', 'polite'); box.appendChild(el('p', 'sharetitle', 'Share this question'));
    if(navigator.share){ var nb = el('button', 'btn btn-primary', 'Share'); nb.type = 'button'; nb.addEventListener('click', function(){ try{ navigator.share({ title: 'Question of the day', text: body, url: url }).catch(function(){}); }catch(e){} }); row.appendChild(nb); }
    [['WhatsApp', 'https://wa.me/?text=' + encodeURIComponent(full)], ['Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url)], ['Telegram', 'https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(body)]].forEach(function(p){
      var a = el('a', 'btn btn-ghost', p[0]); a.href = p[1]; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.setAttribute('data-share', p[0].toLowerCase()); a.setAttribute('aria-label', 'Share on ' + p[0] + ' (opens in a new tab)'); row.appendChild(a);
    });
    var cp = el('button', 'btn btn-ghost', 'Copy text'); cp.type = 'button'; cp.addEventListener('click', function(){ copy(full, function(ok){ say(ok ? 'Copied. Now paste it anywhere.' : 'Could not copy on this device. Please use another button.'); }); }); row.appendChild(cp);
    var pb = el('button', 'btn btn-ghost', 'Share as picture'); pb.type = 'button'; pb.addEventListener('click', function(){ picture(q, { kind: 'question', format: 'square' }, say); });
    var sb = el('button', 'btn btn-ghost', 'Story picture'); sb.type = 'button'; sb.addEventListener('click', function(){ picture(q, { kind: 'question', format: 'story' }, say); });
    var ab = el('button', 'btn btn-ghost', 'Answer picture'); ab.type = 'button'; ab.id = 'shAns'; ab.hidden = true; ab.addEventListener('click', function(){ picture(q, { kind: 'answer', format: 'square', picked: ab.getAttribute('data-picked') || '' }, say); });
    row.appendChild(pb); row.appendChild(sb); row.appendChild(ab); box.appendChild(row); box.appendChild(msg);
    box.appendChild(el('p', 'sharenote', 'Picture sizes: "Share as picture" is square (Facebook and Instagram posts). "Story picture" is tall (WhatsApp status, TikTok, Instagram stories). "Answer picture" appears after you answer, to post the next day.'));
    return box;
  }
  function get(action, post){
    var ctl = new AbortController(), t = setTimeout(function(){ ctl.abort(); }, 9000);
    return fetch(H.SITE.api + '?action=' + action + '&post=' + encodeURIComponent(post), { signal: ctl.signal }).then(function(r){ clearTimeout(t); return r.json(); }).then(H.cleanQotd).catch(function(){ clearTimeout(t); return null; });
  }
  function stash(box, k){ if(saved[k]) return; var f = document.createDocumentFragment(); while(box.firstChild) f.appendChild(box.firstChild); saved[k] = f; }
  function restore(box, k){ if(!saved[k]) return; clear(box); box.appendChild(saved[k]); saved[k] = null; }
  function pick(key){
    if(key === cur) return; var my = ++token; cur = key;
    try{ if(key === 'pho') localStorage.removeItem(KEY); else localStorage.setItem(KEY, key); }catch(e){}
    chips.forEach(function(c){ c.setAttribute('aria-pressed', c.getAttribute('data-post') === key ? 'true' : 'false'); });
    if(key === 'pho'){ restore(qbox, 'q'); restore(ybox, 'y'); return; }
    stash(qbox, 'q'); stash(ybox, 'y');
    clear(qbox); qbox.appendChild(el('p', 'empty', 'Loading today\'s question...')); clear(ybox); ysec.hidden = true;
    get('questionOfDay', key).then(function(q){
      if(my !== token) return;
      if(!q){ clear(qbox); qbox.appendChild(el('p', 'empty', 'This exam has no question for today yet. Please try another exam, or open the app for more questions.')); return; }
      draw(qbox, q, true);
    });
    get('questionOfYesterday', key).then(function(q){ if(my !== token || !q) return; draw(ybox, q, false); ysec.hidden = false; });
  }
  EXAMS.forEach(function(x){
    var b = el('button', 'fchip', x[1]); b.type = 'button'; b.setAttribute('data-post', x[0]); b.setAttribute('aria-pressed', x[0] === 'pho' ? 'true' : 'false');
    b.addEventListener('click', function(){ pick(x[0]); }); chips.push(b); bar.appendChild(b);
  });
  var qs = (location.search.match(/[?&]exam=([a-z_]+)/) || [])[1];
  if(qs && EXAMS.some(function(x){ return x[0] === qs; })){ setTimeout(function(){ pick(qs); }, 1500); return; }
  try{ var s = localStorage.getItem(KEY); if(s && EXAMS.some(function(x){ return x[0] === s; })){ /* wait until the page's own question has drawn, so it can be put back when PHO is chosen again */ setTimeout(function(){ pick(s); }, 1500); } }catch(e){}
})();
