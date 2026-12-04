/* Footer line: "N total views · M views today". Counts only: no name, no e-mail, no device ID is sent. The page asks to COUNT at most once per device per day; every other visit only reads the two numbers. If the backend is older or offline the line simply does not appear. */
(function(){
  'use strict';
  var d = document;
  Object.assign(window.HL_NE = window.HL_NE || {}, { '57bhvn': 'कुल दर्शन', '1rp0o2k': 'आजका दर्शन' });
  function api(){ var S = window.HLSite && window.HLSite.SITE; return S && S.api ? S.api : ''; }
  function run(){
    var a = api(), foot = d.querySelector('footer .wrap'); if(!a || !foot || d.getElementById('hlViews')) return;
    var day = new Date(Date.now() + 20700000).toISOString().slice(0, 10), seen = '';   /* Nepal day: UTC+5:45 */
    try{ seen = localStorage.getItem('hl:viewday') || ''; }catch(e){}
    var first = seen !== day, c = new AbortController(), t = setTimeout(function(){ c.abort(); }, 9000);
    fetch(a + '?action=siteHit&count=' + (first ? 1 : 0), { signal: c.signal }).then(function(r){ return r.json(); }).then(function(j){
      clearTimeout(t);
      if(!j || typeof j.total !== 'number' || typeof j.today !== 'number') return;
      if(first){ try{ localStorage.setItem('hl:viewday', day); }catch(e){} }
      var p = d.createElement('p'); p.id = 'hlViews'; p.style.cssText = 'text-align:center;margin:14px 0 0;font-size:.9rem;opacity:.9';
      p.innerHTML = '<span aria-hidden="true">📊</span> <b></b> <span>total views</span> · <b></b> <span>views today</span>';
      var b = p.querySelectorAll('b'); b[0].textContent = j.total.toLocaleString('en-US'); b[1].textContent = j.today.toLocaleString('en-US');
      foot.appendChild(p);
    }).catch(function(){});
  }
  if(d.readyState === 'complete') setTimeout(run, 300); else window.addEventListener('load', function(){ setTimeout(run, 300); });
})();
