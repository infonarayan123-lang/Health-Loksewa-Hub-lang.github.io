/* PREMIUM SHEET (Dec 2026): the same file in the app and on the website. Shows why something is locked, the plans, where to pay (online / offline) and "I have paid".
   Plans, prices and the places to pay come from the owner's Admin. The amount is worked out again by the server. We never ask for a password, PIN or OTP. */
(function(){
  'use strict';
  var T = {
    en: { shut:'Buying is closed for now. Please send us a message.', brk:'Practice break', opn:'Opens', inT:'in', nowO:'It is open now', cont:'Continue', mean:'Until then', noW:'Do not want to wait?', gotit:'OK', todayT:'today', tomT:'tomorrow', hr:'h', mi:'min', dy:'days', buy:'Buy now', ask:'Ask us a question', inc:'What is included', from:'From', st1:'Step 1 of 2. Your details', st2:'Step 2 of 2. Pay, then tell us', name:'Your name', phone:'WhatsApp or mobile number', phoneH:'10-digit mobile number', acc:'Opens on this account', go2:'Continue to payment', back:'Back', exs:'Your exam. Tick one or more', tot:'Total', less:'less', paidT:'I have paid', auto:'Automatic', manual:'Manual', autoH:'You pay in eSewa or Khalti and it opens by itself in a moment.', manH:'You pay to our account, send the transaction number, and we open it after checking.', autoOne:'Automatic payment is for one exam at a time.', cpm:'Copy the message', tickP:'Please tick "I have paid" after you pay.', pickE:'Please tick your exam.', pickN:'Please type your name.', pickP:'Please type a correct mobile number, for example 98XXXXXXXX.', how:'How it works', h1:'Choose your exam and plan.', h2:'Pay the exact amount.', h3:'Type the transaction number and send.', h4:'We check it and open it for your account.', grp:'Many students together?', ref:'Refund', vid:'Watch how to pay', mat:'Item', tag:'Premium', sep:'Paid separately', give:'What you get', s1:'Your exam', s2:'Choose a plan', s3:'Pay', s4:'Tell us you paid', online:'Online', offline:'Offline', off:'% off', per:'per month', pay:'Pay exactly', copy:'Copy', copied:'Copied',
      qr:'Scan this QR in your wallet or bank app.', txn:'Transaction number', txnH:'It is in the payment message or receipt.', rc:'Receipt number (if you have one)', payer:'Name of the person who paid', note:'Note (optional)', send:'I have paid. Send', sending:'Sending…',
      ok:'We received your request.', okH:'We check the money and open it for your account. This page shows the result.', tell:'Send the receipt too', mine:'Your requests', pending:'Being checked', saving:'Being checked', approved:'Approved', rejected:'Not accepted', sign:'Sign in first, so we know which account to open.', signB:'Sign in',
      load:'Loading…', fail:'Could not load. Please check your internet and try again.', again:'Try again', noWay:'Send us a message. We tell you how to pay and open it for your account.', noPlan:'Plans will appear here soon.', safe:'We never ask for your password, verification code (OTP) or wallet PIN.', life:'for life', valid:'Valid for', days:'days', only:'This exam only. For another exam, send another request.', reg:'Your Premium now', close:'Close', dayW:'Offline payment: after you pay, write the details below.' },
    ne: { shut:'अहिले किन्न बन्द छ। कृपया हामीलाई सन्देश पठाउनुहोस्।', brk:'छोटो विश्राम', opn:'खुल्ने समय', inT:'बाँकी', nowO:'अब खुल्यो', cont:'जारी राख्नुहोस्', mean:'त्यतिन्जेल', noW:'पर्खन चाहनुहुन्न?', gotit:'ठीक छ', todayT:'आज', tomT:'भोलि', hr:'घण्टा', mi:'मिनेट', dy:'दिन', buy:'किन्नुहोस्', ask:'हामीलाई सोध्नुहोस्', inc:'के के पाइन्छ', from:'सुरु मूल्य', st1:'चरण १/२: तपाईंको विवरण', st2:'चरण २/२: भुक्तानी गरेर जानकारी दिनुहोस्', name:'तपाईंको नाम', phone:'WhatsApp वा मोबाइल नम्बर', phoneH:'१० अङ्कको मोबाइल नम्बर', acc:'यो account मा खुल्छ', go2:'भुक्तानीमा जानुहोस्', back:'पछाडि', exs:'तपाईंको परीक्षा। एक वा धेरै छान्न मिल्छ', tot:'जम्मा', less:'छुट', paidT:'मैले तिरिसकें', auto:'Automatic', manual:'Manual', autoH:'eSewa वा Khalti मा तिर्नेबित्तिकै आफैं खुल्छ।', manH:'हाम्रो खातामा तिर्नुहोस्, transaction नम्बर पठाउनुहोस्। हामी जाँचेर खोल्छौं।', autoOne:'Automatic भुक्तानी एक पटकमा एउटा परीक्षाका लागि हो।', cpm:'सन्देश copy गर्नुहोस्', tickP:'तिरेपछि "मैले तिरिसकें" मा tick गर्नुहोस्।', pickE:'आफ्नो परीक्षा छान्नुहोस्।', pickN:'आफ्नो नाम लेख्नुहोस्।', pickP:'सही मोबाइल नम्बर लेख्नुहोस्, जस्तै 98XXXXXXXX।', how:'कसरी गर्ने?', h1:'परीक्षा र plan छान्नुहोस्।', h2:'देखिएको ठ्याक्कै रकम तिर्नुहोस्।', h3:'Transaction नम्बर लेखेर पठाउनुहोस्।', h4:'हामी जाँचेर तपाईंको account मा खोल्छौं।', grp:'धेरै जना सँगै हुनुहुन्छ?', ref:'पैसा फिर्ता', vid:'भुक्तानी गर्ने तरिका हेर्नुहोस्', mat:'सामग्री', tag:'Premium', sep:'छुट्टै भुक्तानी', give:'के पाइन्छ', s1:'तपाईंको परीक्षा', s2:'Plan छान्नुहोस्', s3:'भुक्तानी गर्नुहोस्', s4:'भुक्तानी गरेको जानकारी दिनुहोस्', online:'Online', offline:'Offline', off:'% छुट', per:'प्रति महिना', pay:'ठ्याक्कै यति तिर्नुहोस्', copy:'Copy', copied:'Copy भयो',
      qr:'आफ्नो wallet वा bank app बाट यो QR scan गर्नुहोस्।', txn:'Transaction नम्बर', txnH:'यो भुक्तानीको message वा रसिदमा हुन्छ।', rc:'रसिद नम्बर (भएमा)', payer:'भुक्तानी गर्नेको नाम', note:'थप कुरा (नलेखे पनि हुन्छ)', send:'मैले तिरें, पठाउनुहोस्', sending:'पठाउँदै…',
      ok:'तपाईंको अनुरोध प्राप्त भयो।', okH:'हामी रकम जाँचेर तपाईंको account मा खोल्छौं। नतिजा यहीं देखिन्छ।', tell:'रसिद पनि पठाउनुहोस्', mine:'तपाईंका अनुरोध', pending:'जाँच हुँदैछ', saving:'जाँच हुँदैछ', approved:'स्वीकृत', rejected:'स्वीकृत भएन', sign:'पहिले sign in गर्नुहोस्, अनि कुन account मा खोल्ने थाहा हुन्छ।', signB:'Sign in',
      load:'खुल्दैछ…', fail:'खुलेन। Internet जाँचेर फेरि प्रयास गर्नुहोस्।', again:'फेरि प्रयास', noWay:'हामीलाई सन्देश पठाउनुहोस्। हामी भुक्तानी गर्ने तरिका बताउँछौं र तपाईंको account मा खोल्छौं।', noPlan:'Plan छिट्टै यहाँ देखिनेछन्।', safe:'हामी तपाईंको password, verification code (OTP) वा wallet PIN कहिल्यै माग्दैनौं।', life:'सधैंका लागि', valid:'अवधि', days:'दिन', only:'यो परीक्षाका लागि मात्र। अर्को परीक्षाका लागि छुट्टै अनुरोध पठाउनुहोस्।', reg:'तपाईंको हालको Premium', close:'बन्द', dayW:'Offline भुक्तानी: तिरेपछि तल विवरण लेख्नुहोस्।' }
  };
  var CSS = '.pbx{display:grid;grid-template-columns:minmax(0,1fr);gap:18px;font-size:14px;line-height:1.5;color:var(--t-ink);text-align:left}.pbx h3{margin:0;font-size:18px;line-height:1.3;color:var(--t-ink)}.pbx h4{margin:0 0 8px;font-size:14px;font-weight:700;color:var(--t-ink)}.pbx p{margin:0;color:var(--t-ink)}.pbx .px-sub{color:var(--t-sub);font-size:13px}.pbx>*{grid-column:1;min-width:0;max-width:none}.pbx section{display:block;padding:0;margin:0}.pbx [hidden]{display:none !important}'
    + '.pbx .px-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.pbx .px-top{display:flex;justify-content:space-between;align-items:center;gap:8px}.pbx .px-tag{display:inline-block;padding:3px 10px;border-radius:99px;background:#0F766E;color:#fff;font-size:12px;font-weight:700}.pbx .px-tag.px-sep{background:#C2410C}'
    + '.pbx button,.pbx a.px-b{font:inherit;font-weight:650;margin:0;width:auto;min-height:44px;padding:9px 16px;border-radius:12px;border:1px solid var(--pbx-line);background:var(--t-plain);color:var(--t-ink);cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;box-shadow:none}.pbx button[aria-pressed="true"]{background:#0F766E;border-color:#0F766E;color:#fff}.pbx button.px-go{background:#0F766E;border-color:#0F766E;color:#fff;width:100%;min-height:50px;font-size:15px}.pbx button:disabled{opacity:.6}.pbx button.px-sm{min-height:36px;padding:5px 12px;font-size:12.5px}'
    + '.pbx .px-plans{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}.pbx button.px-plan{display:grid;justify-items:start;gap:2px;padding:12px;text-align:left;align-content:start;justify-content:start;background:var(--t-plain);border:1px solid var(--pbx-line);color:var(--t-ink);transform:none}.pbx button.px-plan b{font-size:18px}.pbx button.px-plan s{opacity:.7;font-weight:500}.pbx button.px-plan small{font-size:12px;font-weight:500}.pbx button.px-plan[aria-pressed="true"]{background:#0F766E;border-color:#0F766E;color:#fff}'
    + '.pbx .px-card{display:grid;gap:8px;padding:14px;border-radius:12px;background:var(--t-plain);border:1px solid var(--pbx-line)}.pbx .px-kv{display:flex;justify-content:space-between;align-items:center;gap:10px}.pbx .px-kv span{color:var(--t-sub);font-size:12.5px;display:block}.pbx .px-kv b{font-size:15px;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text}.pbx .px-amt{font-size:20px;font-weight:800}.pbx .px-qr{width:min(240px,100%);height:auto;border-radius:10px;background:#fff;justify-self:center}'
    + '.pbx label.px-f{display:grid;gap:4px;font-weight:650;font-size:13px;color:var(--t-ink)}.pbx input{width:100%;box-sizing:border-box;min-height:46px;padding:10px 12px;border-radius:10px;border:1px solid var(--pbx-line);background:var(--pbx-in);color:var(--t-ink);font:inherit;font-weight:500;margin:0}.pbx label .px-sub{font-weight:500}.pbx ul{margin:0;padding-left:20px}.pbx li{margin:3px 0;color:var(--t-ink)}.pbx .px-inc{list-style:none;padding:0;display:grid;gap:6px}.pbx .px-inc li{display:flex;gap:10px;margin:0}.pbx .px-inc li::before{content:"\\2713";color:var(--pbx-ok);font-weight:800}.pbx .px-ln{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid var(--pbx-line)}.pbx .px-ln span{color:var(--t-sub);flex:none}.pbx .px-ln b{text-align:right;overflow-wrap:anywhere;min-width:0}.pbx label.px-ck{display:flex;align-items:center;gap:10px;min-height:44px;font-weight:650;cursor:pointer}.pbx label.px-ck input{width:22px;height:22px;min-height:0;flex:none;accent-color:#0F766E;padding:0}.pbx summary{cursor:pointer;font-weight:650;min-height:40px;display:flex;align-items:center;justify-content:space-between;list-style:none}.pbx summary::-webkit-details-marker{display:none}.pbx summary::after{content:"+";font-size:20px;color:var(--t-sub)}.pbx details[open] summary::after{content:"\\2212"}.pbx .px-2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pbx .px-err{color:var(--pbx-err);font-weight:650}.pbx .px-st{font-weight:700}.pbx .px-st.px-approved{color:var(--pbx-ok)}.pbx .px-st.px-rejected{color:var(--pbx-err)}'
    + '.pbx-bk{position:fixed;inset:0;z-index:2147482000;background:rgba(5,12,24,.62);display:flex;align-items:flex-end;justify-content:center}.pbx-sh{width:min(560px,100%);max-height:92vh;max-height:92dvh;overflow-y:auto;overscroll-behavior:contain;box-sizing:border-box;padding:18px 18px calc(22px + env(safe-area-inset-bottom));border-radius:18px 18px 0 0;background:var(--pbx-bg)}@media (min-width:700px){.pbx-bk{align-items:center;padding:20px}.pbx-sh{border-radius:18px;padding:24px}}'
    + ':root{--pbx-bg:#FFFFFF;--pbx-in:#FFFFFF;--pbx-line:rgba(20,35,58,.18);--pbx-err:#B42318;--pbx-ok:#0F766E}.pbx-dark{--pbx-bg:#101E34;--pbx-in:#0C182B;--pbx-line:rgba(255,255,255,.18);--pbx-err:#FCA5A5;--pbx-ok:#5EEAD4}';
  function el(t, c, x){ var e = document.createElement(t); if(c) e.className = c; if(x != null) e.textContent = x; return e; }
  function css(){ if(document.getElementById('pbxCss')) return; var s = el('style'); s.id = 'pbxCss'; s.textContent = CSS; document.head.appendChild(s); }
  function lang(){ try{ return localStorage.getItem('hl_pm_lang') === 'en' ? 'en' : 'ne'; }catch(e){ return 'ne'; } }
  function rs(n){ return 'Rs ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  /* o: api(payload) -> Promise(answer), exams [[key,label]], exam, now (names of the exams paid now), doc {fid,title,extra}, why {en,ne}, feats [..], contact {wa,vb,em}, email, signedIn, signIn(), autoPay(), dark(), close() */
  function mount(host, o){
    css(); var S = { step: 0, exams: [o.exam || (o.exams[0] || [])[0]], plan: 0, kind: '', where: '', way: '', d: null, err: '', done: null, paid: false, msg: '', v: { name: o.name || '' } }, box = el('div', 'pbx'), sep = !!(o.doc && o.doc.extra);
    host.textContent = ''; host.appendChild(box);
    function L(){ return T[lang()]; }
    function btn(c, x, f, on){ var b = el('button', c, x); b.type = 'button'; if(on !== undefined) b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.addEventListener('click', f); return b; }
    function load(){
      S.err = ''; if(o.signedIn === false){ S.d = { sign: true }; draw(); return; }
      S.d = null; draw();
      o.api({ action: 'payInfo', fid: sep ? o.doc.fid : '' }).then(function(d){
        if(d && d.error === 'auth'){ S.d = { sign: true }; draw(); return; }
        if(!d || !d.ok){ S.err = 'load'; draw(); return; }
        S.d = d; if(!d.plans[S.plan]) S.plan = 0; draw();
      }, function(){ S.err = 'load'; draw(); });
    }
    function off(){ var n = S.exams.length; return Number(n >= 3 ? S.d.combo3 : n === 2 ? S.d.combo2 : 0) || 0; }
    function amount(){ if(S.d.item) return S.d.item.price; var p = S.d.plans[S.plan]; return p ? Math.round(p.price * S.exams.length * (100 - off()) / 100) : 0; }   /* the server works out the same number and refuses any other */
    function names(){ return o.exams.filter(function(e){ return S.exams.indexOf(e[0]) >= 0; }).map(function(e){ return e[1]; }).join(', '); }
    function item(){ return S.d && S.d.item ? S.d.item.title : 'Premium, ' + (S.d && S.d.plans && S.d.plans[S.plan] ? S.d.plans[S.plan].label : ''); }
    function contact(msg){
      var c = o.contact || {}, w = String(c.wa || '').replace(/\D/g, ''), v = String(c.vb || '').replace(/\D/g, ''), m = String(c.em || ''), r = el('div', 'px-row');
      var mk = function(t, h){ var a = el('a', 'px-b', t); a.href = h; a.target = '_blank'; a.rel = 'noopener noreferrer'; r.appendChild(a); };
      if(/^\d{8,15}$/.test(w)) mk('WhatsApp', 'https://wa.me/' + w + '?text=' + encodeURIComponent(msg));
      if(/^\d{8,15}$/.test(v)) mk('Viber', 'viber://chat?number=%2B' + v);
      if(/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(m)) mk('Email', 'mailto:' + m + '?subject=' + encodeURIComponent('Health Loksewa Premium') + '&body=' + encodeURIComponent(msg));
      return r.children.length ? r : null;
    }
    function hello(id){ var l = ['Hello, Health Loksewa.', id ? 'Payment request: ' + id : 'I want to ask about: ' + (o.doc ? o.doc.title : 'Premium')]; if(id){ l.push('Item: ' + S.sent.item, 'Amount: ' + rs(S.sent.amount)); if(S.sent.exam) l.push('Exam: ' + S.sent.exam); if(S.sent.txn) l.push('Transaction: ' + S.sent.txn); if(S.v.name) l.push('Name: ' + S.v.name); l.push('I am sending the payment screenshot here.'); } if(o.email) l.push('My account: ' + o.email); return l.join('\n'); }
    function sec(t){ var s = el('section'); if(t) s.appendChild(el('h4', null, t)); box.appendChild(s); return s; }
    function line(p, a, b){ if(!b) return; var l = el('div', 'px-ln'); l.appendChild(el('span', null, a)); l.appendChild(el('b', null, b)); p.appendChild(l); }
    function go(n){ keep(); S.step = n; S.msg = ''; draw(); host.scrollTop = 0; if(!o.close) try{ host.scrollIntoView({ block: 'start' }); }catch(e){} }
    function keep(){ box.querySelectorAll('input[type=text],input[type=tel]').forEach(function(i){ S.v[i.name] = i.value.trim(); }); }
    function phoneOk(v){ var t = String(v || '').replace(/[\u0966-\u096F]/g, function(c){ return String(c.charCodeAt(0) - 0x0966); }), plus = /^\s*(\+|00)/.test(t); t = t.replace(/\D/g, '').replace(/^00/, ''); if(/^977\d{10}$/.test(t)) t = t.slice(3); return /^9\d{9}$/.test(t) || (plus && /^\d{8,15}$/.test(t)); }
    function inp(p, k, lab, help, max, type){ var l = el('label', 'px-f', lab), i = el('input'); i.type = type || 'text'; i.name = k; i.maxLength = max; i.autocomplete = k === 'name' ? 'name' : k === 'phone' ? 'tel' : 'off'; i.value = S.v[k] || ''; l.appendChild(i); if(help) l.appendChild(el('span', 'px-sub', help)); p.appendChild(l); return i; }
    function errLine(p){ var e = el('p', 'px-err', S.msg); e.setAttribute('role', 'alert'); e.hidden = !S.msg; p.addEventListener('input', function(){ e.hidden = true; S.msg = ''; }); p.appendChild(e); return e; }
    function say(m){ S.msg = m; draw(); var e = box.querySelector('.px-err'); if(e) try{ e.scrollIntoView({ block: 'center' }); }catch(x){} }
    function draw(){
      var t = L(), d = S.d, y = host.scrollTop; host.classList.toggle('pbx-dark', !!(o.dark && o.dark())); box.textContent = '';
      var top = el('div', 'px-top'), lr = el('div', 'px-row'); top.appendChild(el('span', 'px-tag' + (sep ? ' px-sep' : ''), o.limit && S.step === 0 && !S.done ? t.brk : sep ? t.sep : t.tag));
      [['ne', 'नेपाली'], ['en', 'English']].forEach(function(x){ lr.appendChild(btn('px-sm', x[1], function(){ keep(); try{ localStorage.setItem('hl_pm_lang', x[0]); }catch(e){} S.msg = ''; draw(); }, lang() === x[0])); });
      if(o.close){ var x = btn('px-sm', '\u2715', o.close); x.setAttribute('aria-label', t.close); lr.appendChild(x); } top.appendChild(lr); box.appendChild(top);
      if(S.err === 'load'){ var f = el('div', 'px-card'); f.appendChild(el('p', null, t.fail)); f.appendChild(btn(null, t.again, load)); box.appendChild(f); return; }
      if(S.done) done(t, d); else if(S.step === 1 && d && !d.sign) step1(t, d); else if(S.step === 2 && d && !d.sign) step2(t, d); else step0(t, d);
      host.scrollTop = y;
    }
    /* what it is, what you get, the price, Buy now */
    function step0(t, d){
      if(o.limit){ limitCard(t); if(o.limit.only) return; }
      if(o.doc || o.why){ var hd = el('div'); if(o.doc) hd.appendChild(el('h3', null, o.doc.title)); if(o.why){ var w = el('p', o.doc ? 'px-sub' : null, typeof o.why === 'string' ? o.why : o.why[lang()] || o.why.en); if(o.doc) w.style.marginTop = '6px'; hd.appendChild(w); } box.appendChild(hd); }
      if(o.now && o.now.length) box.appendChild(el('p', 'px-sub', t.reg + ': ' + o.now.join(', ')));
      if(d && !d.sign) mine(t, d);
      var f = (o.feats || []).slice(0, 7); if(f.length && !sep){ var s = sec(t.inc), u = el('ul', 'px-inc'); f.forEach(function(x){ u.appendChild(el('li', null, x)); }); s.appendChild(u); }
      if(!d){ box.appendChild(el('p', 'px-sub', t.load)); return; }
      if(d.sign){ var sg = el('div', 'px-card'); sg.appendChild(el('p', null, t.sign)); if(o.signIn) sg.appendChild(btn('px-go', t.signB, o.signIn)); box.appendChild(sg); return; }
      if(d.open === false){ var cl = el('div', 'px-card'); cl.appendChild(el('p', null, d.closedMsg || t.shut)); var cq = contact(hello()); if(cq) cl.appendChild(cq); box.appendChild(cl); return; }
      if(!d.item && !d.plans.length){ box.appendChild(el('p', 'px-sub', t.noPlan)); return; }
      var pr = el('div'), am = el('p', 'px-amt'), low = d.item ? d.item : d.plans.slice().sort(function(a, b){ return a.price - b.price; })[0];
      am.textContent = (d.item || d.plans.length < 2 ? '' : t.from + ' ') + rs(low.price); if(low.base > low.price){ am.appendChild(document.createTextNode('  ')); am.appendChild(el('s', 'px-sub', rs(low.base))); } pr.appendChild(am); if(d.item) pr.appendChild(el('p', 'px-sub', t.valid + ': ' + (d.item.days ? d.item.days + ' ' + t.days : t.life))); box.appendChild(pr);
      box.appendChild(btn('px-go', t.buy, function(){ go(1); }));
      var hw = el('details'), ol = el('ol'); hw.appendChild(el('summary', null, t.how)); ol.style.cssText = 'margin:0;padding-left:20px'; [t.h1, t.h2, t.h3, t.h4].forEach(function(z){ ol.appendChild(el('li', null, z)); }); hw.appendChild(ol); if(d.video){ var va = el('a', 'px-b', t.vid); va.href = d.video; va.target = '_blank'; va.rel = 'noopener noreferrer'; va.style.marginTop = '8px'; hw.appendChild(va); } box.appendChild(hw);
      if(d.group){ var g = sec(t.grp); g.appendChild(el('p', 'px-sub', d.group)); } if(d.refund){ var rf = sec(t.ref); rf.appendChild(el('p', 'px-sub', d.refund)); }
      var c = contact(hello()); if(c){ var q = sec(t.ask); q.appendChild(c); } box.appendChild(el('p', 'px-sub', t.safe));
    }
    /* a limit was reached: what happened, the rule, when it opens again, what to do until then */
    function limitCard(t){
      var m = o.limit, w = function(x){ return typeof x === 'string' ? x : (x && (x[lang()] || x.en)) || ''; }, c = el('div', 'px-card'); c.setAttribute('role', 'status');
      c.appendChild(el('h3', null, w(m.title))); if(m.text) c.appendChild(el('p', null, w(m.text)));
      (m.rows || []).forEach(function(x){ line(c, w(x[0]), w(x[1])); });
      if(m.until){
        var l = el('div', 'px-ln'), v = el('b'); l.appendChild(el('span', null, t.opn)); l.appendChild(v); c.appendChild(l); var go1 = null;
        var tick = function(){
          var ms = m.until - Date.now(); if(ms <= 0){ v.textContent = t.nowO; if(!go1 && o.close){ go1 = btn('px-go', t.cont, function(){ o.close(); if(m.again) m.again(); }); c.appendChild(go1); } return false; }
          var mn = Math.ceil(ms / 60000), d = Math.floor(mn / 1440), h = Math.floor(mn % 1440 / 60), q = mn % 60, left = d ? d + ' ' + t.dy + (h ? ' ' + h + ' ' + t.hr : '') : h ? h + ' ' + t.hr + (q ? ' ' + q + ' ' + t.mi : '') : q + ' ' + t.mi, at = new Date(m.until), n = new Date(), day = function(z){ return new Date(z.getFullYear(), z.getMonth(), z.getDate()).getTime(); }, df = Math.round((day(at) - day(n)) / 86400000);
          v.textContent = (df === 0 ? t.todayT : df === 1 ? t.tomT : at.toLocaleDateString(lang() === 'ne' ? 'ne-NP' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' })) + ' ' + at.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + ' (' + (lang() === 'ne' ? left + ' ' + t.inT : t.inT + ' ' + left) + ')'; return true;
        };
        if(tick()){ var tm = setInterval(function(){ if(!c.isConnected || !tick()) clearInterval(tm); }, 5000); }
      }
      box.appendChild(c);
      if(m.acts && m.acts.length){ var s = sec(t.mean), g = el('div', 'px-2'); m.acts.forEach(function(a){ g.appendChild(btn(null, w(a[0]), function(){ if(o.close) o.close(); a[1](); })); }); s.appendChild(g); }
      if(m.only){ if(o.close) box.appendChild(btn(null, t.gotit, o.close)); }
      else { var h4 = el('h3', null, t.noW); box.appendChild(h4); if(m.prem) box.appendChild(el('p', 'px-sub', w(m.prem))); }
    }
    /* step 1 of 2: exam, plan, name, number */
    function step1(t, d){
      box.appendChild(el('h3', null, t.st1));
      if(d.item){ var c0 = el('div', 'px-card'); c0.appendChild(el('b', null, d.item.title)); c0.appendChild(el('p', 'px-amt', rs(d.item.price))); box.appendChild(c0); }
      else {
        var e1 = sec(t.exs), r1 = el('div', 'px-row'); o.exams.forEach(function(x){ var on = S.exams.indexOf(x[0]) >= 0; r1.appendChild(btn('px-sm', (on ? '\u2713 ' : '') + x[1], function(){ keep(); S.exams = on ? S.exams.filter(function(k){ return k !== x[0]; }) : S.exams.concat([x[0]]); S.msg = ''; draw(); }, on)); }); e1.appendChild(r1);
        var cb = [d.combo2 ? '2: ' + d.combo2 + t.off : '', d.combo3 ? '3+: ' + d.combo3 + t.off : ''].filter(Boolean); if(cb.length){ var cp = el('p', 'px-sub', cb.join('  \u00B7  ')); cp.style.marginTop = '6px'; e1.appendChild(cp); }
        var p1 = sec(t.s2), g = el('div', 'px-plans');
        d.plans.forEach(function(p, i){ var b = btn('px-plan', null, function(){ keep(); S.plan = i; draw(); }, S.plan === i); b.appendChild(el('span', null, p.label)); b.appendChild(el('b', null, rs(p.price))); if(p.off > 0 && p.base > p.price){ var sm = el('small'); sm.appendChild(el('s', null, rs(p.base))); sm.appendChild(document.createTextNode('  ' + p.off + t.off)); b.appendChild(sm); } if(p.months > 1) b.appendChild(el('small', null, rs(Math.round(p.price / p.months)) + ' ' + t.per)); g.appendChild(b); });
        p1.appendChild(g);
        var tt = el('div', 'px-kv'), ta = el('div'), n = S.exams.length; ta.appendChild(el('span', null, t.tot)); ta.appendChild(el('b', 'px-amt', rs(amount()))); tt.appendChild(ta); if(n > 1) tt.appendChild(el('span', null, rs(d.plans[S.plan].price) + ' \u00D7 ' + n + (off() ? ', ' + off() + '% ' + t.less : ''))); box.appendChild(tt);
      }
      var fm = el('form'); fm.style.cssText = 'display:grid;gap:12px;margin:0'; fm.noValidate = true;
      inp(fm, 'name', t.name, '', 80); inp(fm, 'phone', t.phone, t.phoneH, 24, 'tel'); if(o.email){ var ac = el('p', 'px-sub', t.acc + ': '); ac.appendChild(el('b', null, o.email)); fm.appendChild(ac); }
      errLine(fm); var gb = el('button', 'px-go', t.go2); gb.type = 'submit'; fm.appendChild(gb); fm.appendChild(btn(null, t.back, function(){ go(0); })); box.appendChild(fm);
      fm.addEventListener('submit', function(e){ e.preventDefault(); keep(); if(!d.item && !S.exams.length){ say(t.pickE); return; } if((S.v.name || '').length < 3){ say(t.pickN); return; } if(!phoneOk(S.v.phone)){ say(t.pickP); return; } go(2); });
    }
    /* step 2 of 2: automatic or manual, pay, tell us */
    function step2(t, d){
      box.appendChild(el('h3', null, t.st2));
      var am = el('div'); am.appendChild(el('p', 'px-sub', t.pay)); am.appendChild(el('p', 'px-amt', rs(amount()))); box.appendChild(am);
      var M = d.methods || [], canAuto = !!o.autoPay && !d.item && (d.auto || []).length > 0; if(!S.kind || (S.kind === 'auto' && !canAuto)) S.kind = canAuto ? 'auto' : 'manual';
      if(canAuto){ var kd = el('div', 'px-2'); [['auto', t.auto], ['manual', t.manual]].forEach(function(x){ kd.appendChild(btn(null, x[1], function(){ keep(); S.kind = x[0]; S.msg = ''; draw(); }, S.kind === x[0])); }); box.appendChild(kd); box.appendChild(el('p', 'px-sub', S.kind === 'auto' ? t.autoH : t.manH)); }
      if(S.kind === 'auto'){
        var ac = el('div', 'px-card'); line(ac, t.mat, item()); line(ac, t.s1, names());
        if(S.exams.length > 1){ ac.appendChild(el('p', null, t.autoOne)); }
        else [['esewa', 'eSewa'], ['khalti', 'Khalti']].filter(function(w){ return d.auto.indexOf(w[0]) >= 0; }).forEach(function(w){ ac.appendChild(btn('px-go', w[1], function(){ var b = this; b.disabled = true; o.api({ action: 'payIntent', exam: S.exams[0] }).then(function(r){ b.disabled = false; if(r && r.ok) o.autoPay(w[0], S.plan, d.plans[S.plan]); else say((r && r.message) || t.fail); }, function(){ b.disabled = false; say(t.fail); }); })); });
        box.appendChild(ac); errLine(box); box.appendChild(btn(null, t.back, function(){ go(1); })); box.appendChild(el('p', 'px-sub', t.safe)); return;
      }
      if(!M.length){ var nw = el('div', 'px-card'); nw.appendChild(el('p', null, t.noWay)); var c1 = contact('Hello, Health Loksewa. I want to buy: ' + item() + (d.item ? '' : ' for ' + names()) + ', ' + rs(amount()) + '.\nName: ' + S.v.name + (o.email ? '\nMy account: ' + o.email : '')); if(c1) nw.appendChild(c1); box.appendChild(nw); box.appendChild(btn(null, t.back, function(){ go(1); })); box.appendChild(el('p', 'px-sub', t.safe)); return; }
      var onl = M.filter(function(m){ return m.where !== 'offline'; }), offl = M.filter(function(m){ return m.where !== 'online'; });
      if(!S.where || !(S.where === 'online' ? onl : offl).length) S.where = onl.length ? 'online' : 'offline';
      var list = S.where === 'online' ? onl : offl; if(!list.some(function(m){ return m.key === S.way; })) S.way = list[0].key;
      var p3 = el('div'); p3.style.cssText = 'display:grid;gap:8px'; box.appendChild(p3);
      if(onl.length && offl.length){ var tabs = el('div', 'px-2'); [['online', t.online], ['offline', t.offline]].forEach(function(x){ tabs.appendChild(btn(null, x[1], function(){ keep(); S.where = x[0]; S.way = ''; draw(); }, S.where === x[0])); }); p3.appendChild(tabs); }
      if(list.length > 1){ var ws = el('div', 'px-row'); list.forEach(function(m){ ws.appendChild(btn('px-sm', m.name, function(){ keep(); S.way = m.key; draw(); }, S.way === m.key)); }); p3.appendChild(ws); }
      var m = list.filter(function(q){ return q.key === S.way; })[0], c = el('div', 'px-card'); line(c, t.mat, item()); if(!d.item) line(c, t.s1, names()); if(list.length === 1) line(c, t.s3, m.name);
      if(m.qr && /^https:\/\/lh3\.googleusercontent\.com\//.test(m.qr)){ var im = el('img', 'px-qr'); im.alt = m.name; im.src = m.qr; c.appendChild(im); c.appendChild(el('p', 'px-sub', t.qr)); }
      (m.rows || []).forEach(function(r){ var kv = el('div', 'px-kv'), a = el('div'); a.appendChild(el('span', null, r[0])); a.appendChild(el('b', null, r[1])); kv.appendChild(a); if(/ID|number/i.test(r[0])) kv.appendChild(copyBtn(t, r[1], t.copy)); c.appendChild(kv); });
      if(m.text) String(m.text).split('\n').forEach(function(x){ if(x.trim()) c.appendChild(el('p', null, x)); });
      if(d.note) c.appendChild(el('p', 'px-sub', d.note)); p3.appendChild(c);
      var fm = el('form'); fm.style.cssText = 'display:grid;gap:12px;margin:0'; fm.noValidate = true;
      var ck = el('label', 'px-ck'), ci = el('input'); ci.type = 'checkbox'; ci.checked = S.paid; ck.appendChild(ci); ck.appendChild(document.createTextNode(t.paidT + ': ' + rs(amount()))); fm.appendChild(ck); ci.addEventListener('change', function(){ S.paid = ci.checked; });
      inp(fm, 'txn', S.way === 'cash' ? t.rc : t.txn, S.way === 'cash' ? '' : t.txnH, 60); inp(fm, 'note', t.note, '', 200);
      var er = errLine(fm), sb = el('button', 'px-go', t.send); sb.type = 'submit'; fm.appendChild(sb); fm.appendChild(btn(null, t.back, function(){ go(1); })); box.appendChild(fm); box.appendChild(el('p', 'px-sub', t.safe));
      var show = function(x){ S.msg = x; er.textContent = x; er.hidden = false; sb.disabled = false; sb.textContent = t.send; try{ er.scrollIntoView({ block: 'nearest' }); }catch(z){} };
      fm.addEventListener('submit', function(e){
        e.preventDefault(); keep(); if(!S.paid){ show(t.tickP); return; } sb.disabled = true; sb.textContent = t.sending; er.hidden = true;
        var sent = { item: item(), amount: amount(), exam: d.item ? '' : names(), txn: S.v.txn };
        o.api({ action: 'payRequest', kind: d.item ? 'doc' : 'plan', fid: d.item ? d.item.fid : '', plan: S.plan, exams: S.exams.join(','), amount: amount(), method: S.way, txn: S.v.txn, payer: S.v.name, phone: S.v.phone, note: S.v.note }).then(function(q){
          if(q && q.ok){ S.done = q.id; S.sent = sent; S.d.requests = q.requests || []; S.v.txn = S.v.note = ''; S.paid = false; S.msg = ''; draw(); host.scrollTop = 0; if(o.onSent) o.onSent(q.id); return; }
          if(q && q.error === 'priceChanged'){ S.msg = q.message; o.api({ action: 'payInfo', fid: sep ? o.doc.fid : '' }).then(function(z){ if(z && z.ok) S.d = z; draw(); }); return; }
          show((q && q.message) || t.fail);
        }, function(){ show(t.fail); });
      });
    }
    function copyBtn(t, text, lab){ var b = btn('px-sm', lab, function(){ try{ navigator.clipboard.writeText(text).then(function(){ b.textContent = t.copied; }, function(){}); }catch(e){} }); return b; }
    function done(t, d){ var ok = el('div', 'px-card'); ok.setAttribute('role', 'status'); ok.appendChild(el('h3', null, t.ok)); ok.appendChild(el('p', 'px-sub', S.done)); ok.appendChild(el('p', null, t.okH)); var c0 = contact(hello(S.done)); ok.appendChild(el('h4', null, t.tell)); if(c0) ok.appendChild(c0); ok.appendChild(copyBtn(t, hello(S.done), t.cpm)); box.appendChild(ok); mine(t, d); }
    function mine(t, d){ var q = d.requests || []; if(!q.length) return; var s = sec(t.mine), l = el('div'); l.style.cssText = 'display:grid;gap:8px'; q.slice(0, 3).forEach(function(r){ var c = el('div', 'px-card'), k = el('div', 'px-kv'), a = el('div'); a.appendChild(el('b', null, r.item + (r.exam ? ', ' + r.exam : ''))); a.appendChild(el('span', null, rs(r.amount) + ' \u00B7 ' + r.method + ' \u00B7 ' + r.time.slice(0, 10) + ' \u00B7 ' + r.id)); k.appendChild(a); k.appendChild(el('span', 'px-st px-' + r.status, t[r.status] || r.status)); c.appendChild(k); if(r.reason) c.appendChild(el('p', 'px-sub', r.reason)); l.appendChild(c); }); s.appendChild(l); }
    if(o.limit && o.limit.only){ S.d = {}; draw(); } else load(); return { reload: load, draw: draw };
  }
  function open(o){   /* the same thing in a sheet over the page */
    css(); var old = document.getElementById('pbxBk'); if(old) old.remove(); var last = document.activeElement, bk = el('div', 'pbx-bk'), sh = el('div', 'pbx-sh'); bk.id = 'pbxBk'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-label', o.limit ? 'Practice limit' : 'Premium'); sh.tabIndex = -1; bk.appendChild(sh); document.body.appendChild(bk);
    var close = function(){ document.removeEventListener('keydown', key, true); bk.remove(); try{ last && last.focus({ preventScroll: true }); }catch(e){} if(o.onClose) o.onClose(); }, key = function(e){ if(e.key === 'Escape'){ e.stopPropagation(); close(); } };
    document.addEventListener('keydown', key, true); bk.addEventListener('click', function(e){ if(e.target === bk) close(); });
    o.close = close; if(o.signIn){ var si = o.signIn; o.signIn = function(){ close(); si(); }; } if(o.autoPay){ var ap = o.autoPay; o.autoPay = function(w, i, p){ close(); ap(w, i, p); }; }
    mount(sh, o); try{ sh.focus({ preventScroll: true }); }catch(e){} return close;
  }
  window.HLPay = { mount: mount, open: open };
})();
