/* Premium page: plans and discounts come from the Pricing tab; features, steps and contact come from App Settings (Admin > App > Premium). Same data as the app's "Get Premium" screen. A part with nothing to show stays hidden. */
(function(){
  'use strict';
  var H = window.HLSite, api = H && H.SITE && H.SITE.api;
  function $(i){ return document.getElementById(i); }
  function el(t, c, x){ var e = document.createElement(t); if(c) e.className = c; if(x != null) e.textContent = x; return e; }
  function get(a){ return new Promise(function(res){ if(!api){ res(null); return; } var c = window.AbortController ? new AbortController() : null, t = setTimeout(function(){ if(c) c.abort(); }, 15000); fetch(api + '?action=' + a, { signal: c ? c.signal : undefined }).then(function(r){ return r.json(); }).then(function(d){ clearTimeout(t); res(d); }).catch(function(){ clearTimeout(t); res(null); }); }); }
  function lines(t, n){ return String(t || '').split(/\n+/).map(function(x){ return x.trim().slice(0, 160); }).filter(Boolean).slice(0, n || 10); }
  Promise.all([get('pricingPlans'), get('appSettings')]).then(function(r){
    var plans = Array.isArray(r[0]) ? r[0] : [], st = (r[1] && r[1].settings && typeof r[1].settings === 'object') ? r[1].settings : {}, any = false, best = 0, maxOff = 0;
    var box = $('pmPlans'), shown = 0;
    plans.slice(0, 8).forEach(function(p){
      var fin = Math.floor(Number(p.finalPrice) || 0), base = Math.floor(Number(p.basePrice) || 0), dis = Math.floor(Number(p.discountPercent) || 0), mo = Math.max(1, Math.floor(Number(p.months) || 1));
      if(!(fin > 0)) return; shown++;
      var c = el('div', 'plan' + (mo >= 12 ? ' pro' : ''));
      if(mo >= 12) c.appendChild(el('span', 'tag', 'Best value'));
      c.appendChild(el('h3', null, String(p.label || '').slice(0, 40) || (mo + (mo === 1 ? ' month' : ' months'))));
      var pr = el('p'); if(dis > 0 && base > fin){ var w = el('s', null, 'Rs ' + base); pr.appendChild(w); pr.appendChild(document.createTextNode(' ')); }
      pr.appendChild(el('strong', null, 'Rs ' + fin)); c.appendChild(pr);
      if(dis > 0 && base > fin){ c.appendChild(el('p', 'muted', dis + '% off')); if(dis > maxOff) maxOff = dis; }
      if(mo > 1) c.appendChild(el('p', 'muted', 'About Rs ' + Math.floor(fin / mo) + ' per month'));
      box.appendChild(c);
    });
    if(shown){ $('pmPlansSec').hidden = false; any = true; if(maxOff) $('pmOffer').textContent = 'Limited offer: up to ' + maxOff + '% off.'; }
    var f = lines(st.premium_features); if(!f.length) f = ['Read every Premium note and PDF in our own reader', 'Premium Second Paper material', 'Higher daily limits on the AI tools', 'New material added all the time'];
    f.forEach(function(x){ $('pmFeat').appendChild(el('li', null, x)); }); $('pmFeatSec').hidden = false; any = true;
    var h = lines(st.premium_howto, 8); if(!h.length) h = ['Choose your plan above.', 'Send us a message with the button below.', 'We tell you how to pay. Send the payment proof.', 'We switch Premium on for your account.'];
    h.forEach(function(x){ $('pmHow').appendChild(el('li', null, x)); });
    var wa = String(st.premium_whatsapp || '').replace(/[^0-9]/g, ''), vb = String(st.premium_viber || '').replace(/[^0-9]/g, ''), em = String(st.premium_email || ''), cb = $('pmContact'), msg = 'Hello, I want Health Loksewa Premium.';
    var mk = function(l, href){ var a = el('a', 'btn btn-primary', l); a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer'; cb.appendChild(a); cb.appendChild(document.createTextNode(' ')); };
    if(/^\d{8,15}$/.test(wa)) mk('WhatsApp', 'https://wa.me/' + wa + '?text=' + encodeURIComponent(msg));
    if(/^\d{8,15}$/.test(vb)) mk('Viber', 'viber://chat?number=%2B' + vb);
    if(/^[A-Za-z0-9._%+\-]{1,64}@[A-Za-z0-9.\-]{1,190}\.[A-Za-z]{2,}$/.test(em)) mk('Email', 'mailto:' + em + '?subject=' + encodeURIComponent('Premium request') + '&body=' + encodeURIComponent(msg));
    if(!cb.children.length) cb.appendChild(el('span', 'muted', 'Open the Health Loksewa app, Profile, Premium, to get access.'));
    $('pmHowSec').hidden = false; $('pmNone').hidden = true;
  });
})();
