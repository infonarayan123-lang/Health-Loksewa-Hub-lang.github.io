/* Health Loksewa: what a SIGNED-IN student sees on every page: a "My dashboard" link, a welcome line on Home, and a jump to the dashboard right after signing in. A visitor who is not signed in gets exactly the normal page. */
(function(){
  'use strict';
  var d = document, name = '', page = location.pathname.split('/').pop() || 'index.html';
  try{ name = (localStorage.getItem('hl:auth') || '').slice(0, 40); }catch(e){}
  function addNav(){
    var ul = d.querySelector('nav.main ul'); if(!ul || d.getElementById('mdLink')) return;
    var app = ul.querySelector('a[data-app]'), ref = app && app.parentNode && app.parentNode.parentNode === ul ? app.parentNode : null;
    var li = d.createElement('li'), a = d.createElement('a'); a.id = 'mdLink'; a.href = 'dashboard.html'; a.textContent = 'My dashboard';
    if(page === 'dashboard.html') a.setAttribute('aria-current', 'page');
    li.appendChild(a); ul.insertBefore(li, ref); window.dispatchEvent(new Event('hl-fit'));
  }
  function addBand(who){
    var main = d.getElementById('main'); if(!main || d.getElementById('mdBand') || !/^(index\.html)?$/.test(page)) return;
    var band = d.createElement('div'), w = d.createElement('div'), p = d.createElement('p'), s = d.createElement('span'), b = d.createElement('b'), a = d.createElement('a');
    band.className = 'welcome'; band.id = 'mdBand'; w.className = 'wrap'; s.textContent = 'Welcome back,'; b.textContent = ' ' + who; p.appendChild(s); p.appendChild(b);
    a.className = 'btn btn-primary btn-sm'; a.href = 'dashboard.html'; a.textContent = 'Go to my dashboard'; w.appendChild(p); w.appendChild(a); band.appendChild(w); main.insertBefore(band, main.firstChild);
  }
  function remove(){ var l = d.getElementById('mdLink'), b = d.getElementById('mdBand'); if(l && l.parentNode) l.parentNode.parentNode.removeChild(l.parentNode); if(b && b.parentNode) b.parentNode.removeChild(b); window.dispatchEvent(new Event('hl-fit')); }
  function show(who){ addNav(); addBand(who); goHide(true); }
  /* the "Create free account" button is only for people who are not signed in (the links into the app come from site.js: data-app + data-go) */
  function goHide(inNow){ [].forEach.call(d.querySelectorAll('a[data-go="signup"]'), function(a){ a.style.display = inNow ? 'none' : ''; }); }
  /* ONE ACTIVE DEVICE (the same rule as the app): the last device to sign in wins; every other device is signed out. The app and this website in the SAME
     browser share one device ID, so they never sign each other out. Needs no setup: it uses the account's own "devices" records. Every step FAILS OPEN. */
  var SID = ''; try{ SID = localStorage.getItem('hl_device_id') || ''; if(!SID){ SID = 'dev_' + Date.now() + '_' + Math.random().toString(36).slice(2, 10); localStorage.setItem('hl_device_id', SID); } }catch(e){}
  window.hlWebSid_ = SID;
  var FSU = 'https://firestore.googleapis.com/v1/projects/health-loksewa/databases/(default)/documents/users/', timer = null, started = false;
  function lab(){ var u = navigator.userAgent || '', os = /Android/i.test(u) ? 'Android' : /iPhone|iPad|iPod/i.test(u) ? 'iPhone/iPad' : /Windows/i.test(u) ? 'Windows' : /Mac/i.test(u) ? 'Mac' : /Linux/i.test(u) ? 'Linux' : 'Unknown device'; return 'Website (' + os + ')'; }
  function A(){ return (window.HLAuth && window.HLAuth.token && window.HLAuth.uid) ? window.HLAuth : null; }
  function call(method, body){
    var au = A(); if(!au || !SID) return Promise.resolve(null); var uid = au.uid(); if(!uid) return Promise.resolve(null);
    return au.token().then(function(tk){
      if(!tk) return null;
      var url = FSU + encodeURIComponent(uid) + '/devices/_active' + (method === 'PATCH' ? '?updateMask.fieldPaths=deviceId&updateMask.fieldPaths=label&updateMask.fieldPaths=at' : '');
      var o = { method: method, headers: { Authorization: 'Bearer ' + tk } }; if(body){ o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(body); }
      return fetch(url, o).then(function(r){ if(r.status === 404) return { none: true }; if(!r.ok) return null; return method === 'DELETE' ? { ok: true } : r.json(); });
    }).catch(function(){ return null; });
  }
  function owner(r){ return !!(r && r.fields && r.fields.deviceId && r.fields.deviceId.stringValue); }
  function claim(){ return call('PATCH', { fields: { deviceId: { stringValue: SID }, label: { stringValue: lab() }, at: { timestampValue: new Date().toISOString() } } }).then(function(r){ return !!r; }); }
  function who(r){ return owner(r) ? r.fields.deviceId.stringValue : ''; }
  function check(){ return call('GET').then(function(r){ var o = who(r); if(o && o !== SID) kicked(); }); }
  function ensure(){ return call('GET').then(function(r){ if(!r) return false; if(r.none) return claim(); var o = who(r); if(o && o !== SID){ kicked(); return false; } return true; }); }
  function stop(){ if(timer){ clearInterval(timer); timer = null; } started = false; }
  function begin(ok){ if(!ok || started) return; started = true; var ms = window.HL_SESS_POLL_MS || 45000; timer = setInterval(function(){ if(!d.hidden && d.visibilityState !== 'hidden') check(); }, ms); }
  function notice(){
    if(d.getElementById('mdKick')) return; var b = d.createElement('div'), p = d.createElement('p'), c = d.createElement('button');
    b.id = 'mdKick'; b.className = 'kick'; b.setAttribute('role', 'alert'); p.textContent = 'You signed in on another device, so this device was signed out. You can be signed in on one device at a time.';
    c.type = 'button'; c.textContent = 'OK'; c.className = 'btn btn-primary btn-sm'; c.addEventListener('click', function(){ if(b.parentNode) b.parentNode.removeChild(b); }); b.appendChild(p); b.appendChild(c); d.body.insertBefore(b, d.body.firstChild);
  }
  function kicked(){ stop(); var au = A(); if(!au) return; var f = function(){ notice(); }; au.signOut().then(f, f); }
  window.hlWebRelease = function(){   /* the student signs out here: let go of the note, but only if it names THIS device */
    stop(); return call('GET').then(function(r){ if(who(r) === SID) return call('DELETE'); }).then(function(){}, function(){});
  };
  /* MY EXAMS: which exam(s) this account is registered for. One small read of the student's own record, at most every 10 minutes. */
  function myExams(){
    try{ if(sessionStorage.getItem('hl:own')) return; }catch(e){}
    var au = A(), uid = au && au.uid(); if(!uid) return; var old = null; try{ old = JSON.parse(localStorage.getItem('hl:myexams') || 'null'); }catch(e){}
    if(old && old.o) return; if(old && old.u === uid && Date.now() - old.t < 600000) return;
    au.token().then(function(tk){
      if(!tk) return; return fetch(FSU + encodeURIComponent(uid) + '?mask.fieldPaths=selectedPosts&mask.fieldPaths=premium&mask.fieldPaths=premiumExams&mask.fieldPaths=premiumExpiresAt', { headers: { Authorization: 'Bearer ' + tk } }).then(function(r){ return r.ok ? r.json() : null; });
    }).then(function(r){
      if(!r || sessionStorage.getItem('hl:own')) return;
      var f = r.fields || {}, run = function(t){ if(!t) return true; var ms = Date.parse(/^\d{4}-\d\d-\d\d$/.test(t) ? t + 'T23:59:59+05:45' : t); return isFinite(ms) && Date.now() < ms; }, sv = function(k){ return f[k] && f[k].stringValue || ''; }, ks = [];
      var sel = f.selectedPosts && f.selectedPosts.arrayValue && f.selectedPosts.arrayValue.values && f.selectedPosts.arrayValue.values[0] && f.selectedPosts.arrayValue.values[0].stringValue || '';
      if(f.premium && f.premium.booleanValue === true && run(sv('premiumExpiresAt'))) sv('premiumExams').split(';').forEach(function(x){ var i = x.indexOf('='); if(i > 0 && run(x.slice(i + 1))) ks.push(x.slice(0, i)); });
      var e = ks.indexOf('*') !== -1 ? 'all' : (ks.join(',') || sel || 'all'), was = old && old.u === uid ? old.e : 'all';
      localStorage.setItem('hl:myexams', JSON.stringify({ u: uid, e: e, t: Date.now() }));
      if(e !== was && d.querySelector('#libList, #examShelves, #docHubSec, #featured') && !sessionStorage.getItem('hl:myx')){ sessionStorage.setItem('hl:myx', '1'); location.reload(); }   /* the list on this page was drawn before we knew the exam: draw it again, once */
    }).catch(function(){});
  }
  function whenReady(fn, n){ if(A()){ fn(); return; } if((n || 0) > 40) return; setTimeout(function(){ whenReady(fn, (n || 0) + 1); }, 600); }
  d.addEventListener('visibilitychange', function(){ if(started && d.visibilityState === 'visible') check(); });
  function init(){ goHide(!!name); if(name) whenReady(function(){ ensure().then(begin); myExams(); }); }
  if(d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
  if(name) show(name);
  var btn = d.getElementById('siBtn'); if(!btn) return;
  /* LOGIN FIRST (Dec 2026): a visitor who is NOT signed in and taps a link that opens a study feature in the app (Syllabus, MCQs, Mock Test, Notes ...) sees the sign-in box first.
     The tapped link is remembered for 10 minutes; right after a successful sign-in the visitor is taken straight to that feature (the app and this website share the same
     sign-in on this address, so the app opens without asking again). Plain information pages are NOT hidden, and the generic "Open the app" button is not touched. */
  var PEND = 'hl_after_login';
  function isIn(){ return /^Hi, /.test(btn.textContent.trim()); }
  function appOk(h){ try{ var base = window.HLSite && window.HLSite.https && window.HLSite.https(window.HLSite.SITE.appUrl); return !!(base && typeof h === 'string' && h.indexOf(base) === 0); }catch(e){ return false; } }
  function hint(){
    if(d.getElementById('mdNeed')) return; var b = d.createElement('div'), p = d.createElement('p'), c = d.createElement('button');
    b.id = 'mdNeed'; b.setAttribute('role', 'status'); b.style.cssText = 'position:fixed;left:12px;right:12px;bottom:14px;z-index:2147483000;max-width:520px;margin:0 auto;padding:12px 14px;border-radius:14px;background:#0F172A;color:#fff;box-shadow:0 12px 30px rgba(0,0,0,.35);display:flex;gap:10px;align-items:center;font:600 14px/1.4 inherit';
    p.style.cssText = 'margin:0;flex:1'; p.textContent = 'Please sign in first. After you sign in, you will go straight to what you tapped.';
    c.type = 'button'; c.textContent = 'OK'; c.className = 'btn btn-primary btn-sm'; c.addEventListener('click', function(){ if(b.parentNode) b.parentNode.removeChild(b); });
    b.appendChild(p); b.appendChild(c); d.body.appendChild(b); setTimeout(function(){ if(b.parentNode) b.parentNode.removeChild(b); }, 15000);
  }
  d.addEventListener('click', function(ev){
    var a = ev.target && ev.target.closest ? ev.target.closest('a[data-app][data-go]') : null; if(!a) return;
    var g = a.getAttribute('data-go'); if(g === 'signup' || isIn()) return;
    var h = a.getAttribute('href'); if(!appOk(h)) return;
    ev.preventDefault(); try{ sessionStorage.setItem(PEND, JSON.stringify({ h: h, t: Date.now() })); }catch(e){}
    hint(); btn.click();
  }, true);
  function pendingGo(){ try{ var o = JSON.parse(sessionStorage.getItem(PEND) || 'null'); sessionStorage.removeItem(PEND); if(o && Date.now() - o.t < 600000 && appOk(o.h)) return o.h; }catch(e){} return ''; }
  var was = btn.textContent.trim();
  new MutationObserver(function(){
    var now = btn.textContent.trim(), inNow = /^Hi, /.test(now), inWas = /^Hi, /.test(was);
    if(inNow){ show(now.slice(4)); if(!inWas){ whenReady(function(){ claim().then(begin); myExams(); }); var go = pendingGo(); var nd = d.getElementById('mdNeed'); if(nd && nd.parentNode) nd.parentNode.removeChild(nd); if(go){ setTimeout(function(){ location.href = go; }, 900); } else if(page !== 'dashboard.html'){ setTimeout(function(){ location.href = 'dashboard.html'; }, 900); } } }
    else { remove(); goHide(false); stop(); try{ localStorage.removeItem('hl:myexams'); sessionStorage.removeItem('hl:myx'); }catch(e){} }
    was = now;
  }).observe(btn, { childList: true, characterData: true, subtree: true });
})();
