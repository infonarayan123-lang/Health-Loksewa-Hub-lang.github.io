/* Yesterday's question (question-of-the-day.html only). Reads the public ?action=questionOfYesterday answer. Shows nothing at all when there is none or the internet fails. Uses plain text only. */
(function(){
  'use strict';
  var H = window.HLSite, sec = document.getElementById('yq'), box = document.getElementById('yqBox');
  if(!H || !H.SITE || !sec || !box || !window.fetch) return;
  var el = function(t, c, x){ var n = document.createElement(t); if(c) n.className = c; if(x != null) n.textContent = x; return n; };
  var ctl = new AbortController(), timer = setTimeout(function(){ ctl.abort(); }, 9000);
  fetch(H.SITE.api + '?action=questionOfYesterday', { signal: ctl.signal }).then(function(r){ return r.json(); }).then(function(d){
    clearTimeout(timer);
    var q = H.cleanQotd(d); if(!q) return;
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
        while(res.firstChild) res.removeChild(res.firstChild);
        res.className = 'qresult ' + (l === q.ans ? 'ok' : 'no');
        res.appendChild(el('b', null, l === q.ans ? 'Correct!' : 'Not quite. The correct answer is ' + q.ans + '.'));
        if(q.expl) res.appendChild(el('span', 'qexpl', q.expl));
      });
      btns.push(b); list.appendChild(b);
    });
    box.appendChild(list); box.appendChild(res); sec.hidden = false;
  }).catch(function(){ clearTimeout(timer); });
})();
