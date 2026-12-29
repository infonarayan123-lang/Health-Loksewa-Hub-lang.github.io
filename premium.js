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
    if(r[1] && r[1].freeUntil && /^\d{4}-\d\d-\d\d$/.test(r[1].freeUntil)){ var fo = el('p', 'pm-free', 'Premium is free for everybody until ' + new Date(r[1].freeUntil + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) + '. Sign in and start.'); fo.style.cssText = 'font-weight:700;margin:0 0 14px'; box.parentNode.insertBefore(fo, box); if(!shown) $('pmPlansSec').hidden = false; }
    var shut = !!(r[1] && r[1].payOpen === false);   // the owner closed buying in Premium control
    if(shown){ $('pmPlansSec').hidden = false; any = true; if(maxOff) $('pmOffer').textContent = 'Limited offer: up to ' + maxOff + '% off.'; }
    var fl = lines(st.premium_features, 14), drawFeats = function(){}; if(H && H.payLib) H.payLib().then(function(P){ drawFeats = function(){ var u = $('pmFeat'); u.textContent = ''; P.feats(fl.length ? fl : null).forEach(function(x){ u.appendChild(el('li', null, x[lang])); }); $('pm-h2').textContent = lang === 'ne' ? 'Premium मा के के पाइन्छ' : 'What Premium gives'; }; drawFeats(); }, function(){ $('pmFeatSec').hidden = true; });
    $('pmFeatSec').hidden = false; any = true;
    var adminEn = lines(st.premium_howto, 8), adminNe = lines(st.premium_howto_ne, 8), admin = [];   // steps typed in Admin (App > Premium) replace the standard steps; Nepali and English each have their own box
    var T = {
      ne: { h: 'Premium कसरी लिने?', intro: 'Sign in गर्नुहोस्, परीक्षा र plan छान्नुहोस्, भुक्तानी गर्नुहोस् र transaction नम्बर पठाउनुहोस्। भुक्तानी पुष्टि भएपछि तपाईंको account मा Premium सक्रिय हुन्छ।',
        steps: [['आफ्नो account बनाउनुहोस्', 'App वा website मा आफ्नो इमेलबाट साइन अप गर्नुहोस्। Premium यही account मा सक्रिय हुन्छ।'], ['आफ्नो plan छान्नुहोस्', 'माथिको plan र छुट हेरेर आफ्नो plan छान्नुहोस्।'], ['भुक्तानी गरेर जानकारी दिनुहोस्', 'माथिको बाकसमा देखिएको ठाउँमा भुक्तानी गर्नुहोस्, अनि transaction नम्बर त्यहीँ लेखेर पठाउनुहोस्। केही अप्ठ्यारो परे यी विवरणसहित सन्देश पठाउनुहोस्:'], ['भुक्तानी पुष्टि भएपछि Premium सक्रिय हुन्छ', 'माथिको बाकसमा तपाईंको अनुरोधको अवस्था देखिन्छ: "जाँच हुँदैछ", अनि "स्वीकृत"।'], ['Premium प्रयोग गर्नुहोस्', 'App बन्द गरेर फेरि खोल्नुहोस्। Premium नोट हाम्रो reader मा खुल्छन्। App मा save गरेर internet विना पनि पढ्न सकिन्छ।']],
        send: ['तपाईंको पूरा नाम', 'साइन अप गर्दा प्रयोग गरेको इमेल', 'तपाईंले छानेको plan'],
        note: 'App मा, Chrome, Edge, Safari वा Firefox को हालको संस्करणमा चल्छ। किन्नुअघि free sample खोलेर आफ्नो डिभाइसमा चल्छ कि जाँच्नुहोस्।',
        trust: 'हामी तपाईंको password, verification code (OTP) वा wallet PIN कहिल्यै माग्दैनौं।' },
      en: { h: 'How to get Premium', intro: 'Sign in, choose your exam and a plan, pay, and send the transaction number. Premium is activated on your account after the payment is confirmed.',
        steps: [['Create your account', 'Sign up in the app or on the website with your email. Premium is switched on for this account.'], ['Choose your plan', 'Look at the plans and discounts above and choose one.'], ['Pay and tell us', 'Pay to the place shown in the box above, then type the transaction number there. If you have any problem, message us with these details:'], ['Premium is activated after the payment is confirmed', 'The box above shows the status of your request: "Being checked", then "Approved".'], ['Start using Premium', 'Close the app and open it again. Premium notes open in our reader. In the app you can also save them and read without internet.']],
        send: ['Your full name', 'The email you signed up with', 'The plan you chose'],
        note: 'Works in the app and in the latest Chrome, Edge, Safari or Firefox. Before you pay, open a free sample to check that it runs on your device.',
        trust: 'We never ask for your password, verification code (OTP) or wallet PIN.' } };
    var lang = 'ne'; try{ lang = localStorage.getItem('hl_pm_lang') === 'en' ? 'en' : 'ne'; }catch(e){}
    var wa = String(st.premium_whatsapp || '').replace(/[^0-9]/g, ''), vb = String(st.premium_viber || '').replace(/[^0-9]/g, ''), em = String(st.premium_email || '');
    function drawSteps(){
      var L = T[lang], box = $('pmSteps'); box.textContent = ''; admin = lang === 'ne' ? (adminNe.length ? adminNe : adminEn) : (adminEn.length ? adminEn : adminNe);
      drawFeats(); $('pm-h3').textContent = L.h; $('pmIntro').textContent = L.intro; $('pmNote').textContent = L.note; $('pmTrust').textContent = L.trust;
      var steps = admin.length ? admin.map(function(x, i){ return [(lang === 'ne' ? 'चरण ' : 'Step ') + (i + 1), x]; }) : L.steps;
      steps.forEach(function(x, i){
        var c = el('div', 'pm-step'), n = el('span', 'pm-n', String(i + 1)), b = el('div', 'pm-b'); b.appendChild(el('h3', null, x[0])); b.appendChild(el('p', null, x[1]));
        if(!admin.length && i === 2){
          var ul = el('ul'); L.send.forEach(function(t){ ul.appendChild(el('li', null, t)); }); b.appendChild(ul);
          var cb = el('p', 'cta'), msg = 'Hello, I want Health Loksewa Premium.';
          var mk = function(l, href){ var a = el('a', 'btn btn-primary', l); a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer'; cb.appendChild(a); cb.appendChild(document.createTextNode(' ')); };
          if(/^\d{8,15}$/.test(wa)) mk('WhatsApp', 'https://wa.me/' + wa + '?text=' + encodeURIComponent(msg));
          if(/^\d{8,15}$/.test(vb)) mk('Viber', 'viber://chat?number=%2B' + vb);
          if(/^[A-Za-z0-9._%+\-]{1,64}@[A-Za-z0-9.\-]{1,190}\.[A-Za-z]{2,}$/.test(em)) mk('Email', 'mailto:' + em + '?subject=' + encodeURIComponent('Premium request') + '&body=' + encodeURIComponent(msg));
          if(!cb.children.length) cb.appendChild(el('span', 'muted', lang === 'ne' ? 'Health Loksewa app खोल्नुहोस्: Profile, Premium।' : 'Open the Health Loksewa app, Profile, Premium.'));
          b.appendChild(cb);
        }
        c.appendChild(n); c.appendChild(b); box.appendChild(c);
      });
      if(admin.length){ var cb2 = el('p', 'cta'); [['WhatsApp', /^\d{8,15}$/.test(wa) && 'https://wa.me/' + wa], ['Viber', /^\d{8,15}$/.test(vb) && 'viber://chat?number=%2B' + vb], ['Email', /^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(em) && 'mailto:' + em]].forEach(function(x){ if(x[1]){ var a = el('a', 'btn btn-primary', x[0]); a.href = x[1]; a.target = '_blank'; a.rel = 'noopener noreferrer'; cb2.appendChild(a); cb2.appendChild(document.createTextNode(' ')); } }); box.appendChild(cb2); }
      Array.prototype.forEach.call(document.querySelectorAll('.pm-lang button'), function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false'); });
    }
    Array.prototype.forEach.call(document.querySelectorAll('.pm-lang button'), function(b){ b.addEventListener('click', function(){ lang = b.getAttribute('data-lang'); try{ localStorage.setItem('hl_pm_lang', lang); }catch(e){} drawSteps(); }); });
    drawSteps();
    $('pmHowSec').hidden = shut; $('pmNone').hidden = true;
    /* the same Premium sheet as in the app: choose, pay, tell us */
    var pay = $('pmPay'), box = null, mountPay = function(){ if(pay && H && H.payMount) H.payMount(pay, { feats: [], noHow: true, signedIn: localStorage.getItem('hl:auth') ? true : false }).then(function(b){ box = b; }, function(){ pay.textContent = 'Could not load. Please check your internet and open this page again.'; }); };
    mountPay(); Array.prototype.forEach.call(document.querySelectorAll('.pm-lang button'), function(b){ b.addEventListener('click', function(){ if(box) box.draw(); }); });
    var was = !!localStorage.getItem('hl:auth'); setInterval(function(){ var now = !!localStorage.getItem('hl:auth'); if(now !== was){ was = now; mountPay(); } }, 1500);   /* signed in on this page: show the plans at once */
  });
})();
