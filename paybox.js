/* PREMIUM SHEET (Dec 2026): the same file in the app and on the website. Shows why something is locked, the plans, where to pay (online / offline) and "I have paid".
   Plans, prices and the places to pay come from the owner's Admin. The amount is worked out again by the server. We never ask for a password, PIN or OTP. */
(function(){
  'use strict';
  var T = {
    en: { un:'Your payment username', unH:'Write this in "Remarks" when you pay. It helps us find your payment.', warnT:'Please check before you pay', warn:'Send money only to the number, QR or account on this page.\nCheck the account name and the amount before you send.\nIf someone calls or messages you with another number, do not pay. Ask us first.\nKeep a screenshot of the receipt until your access is activated.', aft:'Send the screenshot of your payment and your username {username} to us on WhatsApp or Viber. It is activated after the payment is confirmed.', sv:'Open the QR picture to save it', vbH:'The message is copied. Paste it in Viber and add the screenshot.', waH:'Add the payment screenshot in the chat before you send.', ownT:'Only you, the owner, see this', ownH:'You have not typed where students pay. Add your eSewa ID, QR, bank or cash place now, and your WhatsApp or Viber number.', ownB:'Add payment details', shut:'Buying is closed for now. Please send us a message.', brk:'Practice break', opn:'Opens', inT:'in', nowO:'It is open now', cont:'Continue', mean:'Until then', noW:'Do not want to wait?', gotit:'OK', todayT:'today', tomT:'tomorrow', hr:'h', mi:'min', dy:'days', buy:'Buy now', ask:'Ask us a question', inc:'What is included', from:'From', st1:'Step 1 of 2. Your details', st2:'Step 2 of 2. Pay, then tell us', name:'Your name', phone:'WhatsApp or mobile number', phoneH:'10-digit mobile number', acc:'Activated on this account', go2:'Continue to payment', back:'Back', exs:'Your exam. Tick one or more', tot:'Total', less:'less', paidT:'I have paid', auto:'Automatic', manual:'Manual', autoH:'You pay in eSewa or Khalti and it opens by itself in a moment.', manH:'Pay to our account and send the transaction number. Premium is activated after the payment is confirmed.', autoOne:'Automatic payment is for one exam at a time.', cpm:'Copy the message', tickP:'Please tick "I have paid" after you pay.', pickE:'Please tick your exam.', pickN:'Please type your name.', pickP:'Please type a correct mobile number, for example 98XXXXXXXX.', how:'How to get Premium', howD:'How to get this document', notInc:'Notes and questions open only inside the app and the website. We do not give a PDF file. Documents marked "Paid separately" are not included.', grp:'Many students together?', ref:'Refund', vid:'Watch how to pay', mat:'Item', tag:'Premium', sep:'Paid separately', give:'What you get', s1:'Your exam', s2:'Choose a plan', s3:'Pay', s4:'Tell us you paid', online:'Online', offline:'Offline', off:'% off', per:'per month', pay:'Pay exactly', copy:'Copy', copied:'Copied',
      qr:'Scan this QR in your wallet or bank app.', txn:'Transaction number', txnH:'It is in the payment message or receipt.', rc:'Receipt number (if you have one)', payer:'Name of the person who paid', note:'Note (optional)', send:'I have paid. Send', sending:'Sending…',
      ok:'We received your request.', okH:'It is activated on your account as soon as the payment is confirmed. You can see the result on this page.', tell:'Last step: send the screenshot', mine:'Your requests', pending:'Being checked', saving:'Being checked', approved:'Approved', rejected:'Not accepted', sign:'Please sign in first. Premium is activated on that account.', signB:'Sign in',
      load:'Loading…', fail:'Could not load. Please check your internet and try again.', again:'Try again', noWay:'Send us a message to get the payment details. It is activated on your account after the payment is confirmed.', noPlan:'Plans will appear here soon.', safe:'We never ask for your password, verification code (OTP) or wallet PIN.', life:'for life', valid:'Valid for', days:'days', only:'This exam only. For another exam, send another request.', reg:'Your Premium now', close:'Close', dayW:'Offline payment: after you pay, write the details below.' },
    ne: { un:'तपाईंको भुक्तानी username', unH:'भुक्तानी गर्दा "Remarks" मा यो लेख्नुहोस्। तपाईंको भुक्तानी चिन्न सजिलो हुन्छ।', warnT:'भुक्तानी गर्नुअघि विचार गर्नुपर्ने कुरा', warn:'यही पेजमा देखिएको नम्बर, QR वा खातामा मात्र पैसा पठाउनुहोस्।\nपठाउनुअघि खातावालाको नाम र रकम मिलेको हेर्नुहोस्।\nकसैले फोन वा सन्देशबाट अर्को नम्बर दिए पैसा नपठाउनुहोस्। पहिले हामीलाई सोध्नुहोस्।\nसक्रिय नभएसम्म रसिदको screenshot सुरक्षित राख्नुहोस्।', aft:'भुक्तानीको screenshot र तपाईंको username {username} हाम्रो WhatsApp वा Viber मा पठाउनुहोस्। भुक्तानी पुष्टि भएपछि सक्रिय हुन्छ।', sv:'QR को फोटो खोलेर save गर्नुहोस्', vbH:'सन्देश copy भयो। Viber मा paste गरी screenshot थप्नुहोस्।', waH:'पठाउनुअघि chat मा भुक्तानीको screenshot थप्नुहोस्।', ownT:'यो तपाईं (owner) लाई मात्र देखिन्छ', ownH:'विद्यार्थीले कहाँ तिर्ने भन्ने विवरण राखिएको छैन। आफ्नो eSewa ID, QR, bank वा नगदको ठाउँ, र WhatsApp वा Viber नम्बर राख्नुहोस्।', ownB:'भुक्तानीको विवरण राख्नुहोस्', shut:'अहिले किन्न बन्द छ। कृपया हामीलाई सन्देश पठाउनुहोस्।', brk:'छोटो विश्राम', opn:'खुल्ने समय', inT:'बाँकी', nowO:'अब खुल्यो', cont:'जारी राख्नुहोस्', mean:'त्यतिन्जेल', noW:'पर्खन चाहनुहुन्न?', gotit:'ठीक छ', todayT:'आज', tomT:'भोलि', hr:'घण्टा', mi:'मिनेट', dy:'दिन', buy:'किन्नुहोस्', ask:'हामीलाई सोध्नुहोस्', inc:'के के पाइन्छ', from:'सुरु मूल्य', st1:'चरण १/२: तपाईंको विवरण', st2:'चरण २/२: भुक्तानी गरेर जानकारी दिनुहोस्', name:'तपाईंको नाम', phone:'WhatsApp वा मोबाइल नम्बर', phoneH:'१० अङ्कको मोबाइल नम्बर', acc:'यो account मा सक्रिय हुन्छ', go2:'भुक्तानीमा जानुहोस्', back:'पछाडि', exs:'तपाईंको परीक्षा। एक वा धेरै छान्न मिल्छ', tot:'जम्मा', less:'छुट', paidT:'मैले तिरिसकें', auto:'Automatic', manual:'Manual', autoH:'eSewa वा Khalti मा तिर्नेबित्तिकै आफैं खुल्छ।', manH:'तल देखिएको खातामा भुक्तानी गरी transaction नम्बर पठाउनुहोस्। भुक्तानी पुष्टि भएपछि सक्रिय हुन्छ।', autoOne:'Automatic भुक्तानी एक पटकमा एउटा परीक्षाका लागि हो।', cpm:'सन्देश copy गर्नुहोस्', tickP:'तिरेपछि "मैले तिरिसकें" मा tick गर्नुहोस्।', pickE:'आफ्नो परीक्षा छान्नुहोस्।', pickN:'आफ्नो नाम लेख्नुहोस्।', pickP:'सही मोबाइल नम्बर लेख्नुहोस्, जस्तै 98XXXXXXXX।', how:'Premium कसरी लिने?', howD:'यो document कसरी लिने?', notInc:'नोट र प्रश्न app र website भित्र मात्र खुल्छन्, PDF file दिइँदैन। "छुट्टै भुक्तानी" लेखिएका document यसमा पर्दैनन्।', grp:'धेरै जना सँगै हुनुहुन्छ?', ref:'पैसा फिर्ता', vid:'भुक्तानी गर्ने तरिका हेर्नुहोस्', mat:'सामग्री', tag:'Premium', sep:'छुट्टै भुक्तानी', give:'के पाइन्छ', s1:'तपाईंको परीक्षा', s2:'Plan छान्नुहोस्', s3:'भुक्तानी गर्नुहोस्', s4:'भुक्तानी गरेको जानकारी दिनुहोस्', online:'Online', offline:'Offline', off:'% छुट', per:'प्रति महिना', pay:'ठ्याक्कै यति तिर्नुहोस्', copy:'Copy', copied:'Copy भयो',
      qr:'आफ्नो wallet वा bank app बाट यो QR scan गर्नुहोस्।', txn:'Transaction नम्बर', txnH:'यो भुक्तानीको message वा रसिदमा हुन्छ।', rc:'रसिद नम्बर (भएमा)', payer:'भुक्तानी गर्नेको नाम', note:'थप कुरा (नलेखे पनि हुन्छ)', send:'मैले तिरें, पठाउनुहोस्', sending:'पठाउँदै…',
      ok:'तपाईंको अनुरोध प्राप्त भयो।', okH:'भुक्तानी पुष्टि भएपछि तपाईंको account मा सक्रिय हुन्छ। नतिजा यहीँ देखिन्छ।', tell:'अन्तिम चरण: screenshot पठाउनुहोस्', mine:'तपाईंका अनुरोध', pending:'जाँच हुँदैछ', saving:'जाँच हुँदैछ', approved:'स्वीकृत', rejected:'स्वीकृत भएन', sign:'पहिले sign in गर्नुहोस्। Premium त्यही account मा सक्रिय हुन्छ।', signB:'Sign in',
      load:'खुल्दैछ…', fail:'खुलेन। Internet जाँचेर फेरि प्रयास गर्नुहोस्।', again:'फेरि प्रयास', noWay:'भुक्तानीको विवरणका लागि हामीलाई सन्देश पठाउनुहोस्। भुक्तानी पुष्टि भएपछि तपाईंको account मा सक्रिय हुन्छ।', noPlan:'Plan छिट्टै यहाँ देखिनेछन्।', safe:'हामी तपाईंको password, verification code (OTP) वा wallet PIN कहिल्यै माग्दैनौं।', life:'सधैंका लागि', valid:'अवधि', days:'दिन', only:'यो परीक्षाका लागि मात्र। अर्को परीक्षाका लागि छुट्टै अनुरोध पठाउनुहोस्।', reg:'तपाईंको हालको Premium', close:'बन्द', dayW:'Offline भुक्तानी: तिरेपछि तल विवरण लेख्नुहोस्।' }
  };
  var CSS = '.pbx{display:grid;grid-template-columns:minmax(0,1fr);gap:18px;font-size:14px;line-height:1.5;color:var(--t-ink);text-align:left}.pbx h3{margin:0;font-size:18px;line-height:1.3;color:var(--t-ink)}.pbx h4{margin:0 0 8px;font-size:14px;font-weight:700;color:var(--t-ink)}.pbx p{margin:0;color:var(--t-ink)}.pbx .px-sub{color:var(--t-sub);font-size:13px}.pbx>*{grid-column:1;min-width:0;max-width:none}.pbx section{display:block;padding:0;margin:0}.pbx [hidden]{display:none !important}'
    + '.pbx .px-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.pbx .px-top{display:flex;justify-content:space-between;align-items:center;gap:8px}.pbx .px-tag{display:inline-block;padding:3px 10px;border-radius:99px;background:#0F766E;color:#fff;font-size:12px;font-weight:700}.pbx .px-tag.px-sep{background:#C2410C}'
    + '.pbx button,.pbx a.px-b{font:inherit;font-weight:650;margin:0;width:auto;min-height:44px;padding:9px 16px;border-radius:12px;border:1px solid var(--pbx-line);background:var(--t-plain);color:var(--t-ink);cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;box-shadow:none}.pbx button[aria-pressed="true"]{background:#0F766E;border-color:#0F766E;color:#fff}.pbx button.px-go{background:#0F766E;border-color:#0F766E;color:#fff;width:100%;min-height:50px;font-size:15px}.pbx button:disabled{opacity:.6}.pbx button.px-sm{min-height:36px;padding:5px 12px;font-size:12.5px}'
    + '.pbx .px-plans{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}.pbx button.px-plan{display:grid;justify-items:start;gap:2px;padding:12px;text-align:left;align-content:start;justify-content:start;background:var(--t-plain);border:1px solid var(--pbx-line);color:var(--t-ink);transform:none}.pbx button.px-plan b{font-size:18px}.pbx button.px-plan s{opacity:.7;font-weight:500}.pbx button.px-plan small{font-size:12px;font-weight:500}.pbx button.px-plan[aria-pressed="true"]{background:#0F766E;border-color:#0F766E;color:#fff}'
    + '.pbx .px-card{display:grid;gap:8px;padding:14px;border-radius:12px;background:var(--t-plain);border:1px solid var(--pbx-line)}.pbx .px-kv{display:flex;justify-content:space-between;align-items:center;gap:10px}.pbx .px-kv span{color:var(--t-sub);font-size:12.5px;display:block}.pbx .px-kv b{font-size:15px;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text}.pbx .px-amt{font-size:20px;font-weight:800}.pbx .px-qr{width:min(240px,100%);height:auto;border-radius:10px;background:#fff;justify-self:center}'
    + '.pbx label.px-f{display:grid;gap:4px;font-weight:650;font-size:13px;color:var(--t-ink)}.pbx input{width:100%;box-sizing:border-box;min-height:46px;padding:10px 12px;border-radius:10px;border:1px solid var(--pbx-line);background:var(--pbx-in);color:var(--t-ink);font:inherit;font-weight:500;margin:0}.pbx label .px-sub{font-weight:500}.pbx ul{margin:0;padding-left:20px}.pbx li{margin:3px 0;color:var(--t-ink)}.pbx .px-inc{list-style:none;padding:0;display:grid;gap:6px}.pbx .px-inc li{display:flex;gap:10px;margin:0}.pbx .px-inc li::before{content:"\\2713";color:var(--pbx-ok);font-weight:800}.pbx .px-ln{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid var(--pbx-line)}.pbx .px-ln span{color:var(--t-sub);flex:none}.pbx .px-ln b{text-align:right;overflow-wrap:anywhere;min-width:0}.pbx label.px-ck{display:flex;align-items:center;gap:10px;min-height:44px;font-weight:650;cursor:pointer}.pbx label.px-ck input{width:22px;height:22px;min-height:0;flex:none;accent-color:#0F766E;padding:0}.pbx summary{cursor:pointer;font-weight:650;min-height:40px;display:flex;align-items:center;justify-content:space-between;list-style:none}.pbx summary::-webkit-details-marker{display:none}.pbx summary::after{content:"+";font-size:20px;color:var(--t-sub)}.pbx details[open] summary::after{content:"\\2212"}.pbx .px-how{list-style:none;padding:0;margin:4px 0 0;counter-reset:h;display:grid;gap:12px}.pbx .px-how li{counter-increment:h;display:flex;gap:12px;margin:0}.pbx .px-how li::before{content:counter(h);flex:none;width:26px;height:26px;border-radius:50%;border:1px solid var(--pbx-ok);color:var(--pbx-ok);font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center}.pbx .px-how.px-ne li::before{content:counter(h,devanagari)}.pbx .px-how li>div{min-width:0}.pbx .px-how b{display:block;font-weight:650}.pbx .px-how span{color:var(--t-sub);font-size:13px}.pbx-sh:focus{outline:none}.pbx-sh .pbx .px-top{position:sticky;top:-18px;z-index:3;background:var(--pbx-bg);margin:-18px 0 0;padding:14px 0 10px}@media (min-width:700px){.pbx-sh .pbx .px-top{top:-24px;margin-top:-24px;padding-top:20px}}.pbx .px-warn{border-color:#D97706;border-width:1.5px}.pbx .px-offer{border-color:#0F766E;border-width:1.5px}.pbx .px-warn b{color:var(--t-ink)}.pbx .px-kv b.px-user{font-size:18px;letter-spacing:.06em;font-weight:800}.pbx .px-kv>div{min-width:0}.pbx .px-kv button{flex:none}.pbx .px-2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pbx .px-err{color:var(--pbx-err);font-weight:650}.pbx .px-st{font-weight:700}.pbx .px-st.px-approved{color:var(--pbx-ok)}.pbx .px-st.px-rejected{color:var(--pbx-err)}'
    + '.pbx-bk{position:fixed;inset:0;z-index:2147482000;background:rgba(5,12,24,.62);display:flex;align-items:flex-end;justify-content:center}.pbx-sh{width:min(560px,100%);max-height:92vh;max-height:92dvh;overflow-y:auto;overscroll-behavior:contain;box-sizing:border-box;padding:18px 18px calc(22px + env(safe-area-inset-bottom));border-radius:18px 18px 0 0;background:var(--pbx-bg)}@media (min-width:700px){.pbx-bk{align-items:center;padding:20px}.pbx-sh{border-radius:18px;padding:24px}}'
    + ':root{--pbx-bg:#FFFFFF;--pbx-in:#FFFFFF;--pbx-line:rgba(20,35,58,.18);--pbx-err:#B42318;--pbx-ok:#0F766E}.pbx-dark{--pbx-bg:#101E34;--pbx-in:#0C182B;--pbx-line:rgba(255,255,255,.18);--pbx-err:#FCA5A5;--pbx-ok:#5EEAD4}';
  function el(t, c, x){ var e = document.createElement(t); if(c) e.className = c; if(x != null) e.textContent = x; return e; }
  function css(){ if(document.getElementById('pbxCss')) return; var s = el('style'); s.id = 'pbxCss'; s.textContent = CSS; document.head.appendChild(s); }
  function lang(){ try{ return localStorage.getItem('hl_pm_lang') === 'en' ? 'en' : 'ne'; }catch(e){ return 'ne'; } }
  function rs(n){ return 'Rs ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  /* What Premium gives, and the steps: the standard lists. The owner can type other ones in Admin (App settings: premium_features, one per line, "English | नेपाली"; premium_howto and premium_howto_ne, one step per line). */
  var FEATS = [
    ['All Premium notes for your exam, to read in the app and on the website', 'तपाईंको परीक्षाका सबै Premium नोट, app र website भित्रै पढ्न मिल्ने'],
    ['Save notes and question sets on your phone and study without internet, inside the app', 'नोट र प्रश्न सेट phone मा save गरेर internet विना पनि app भित्र पढ्ने सुविधा'],
    ['All MCQ sets of every subject, with answers and explanations', 'सबै विषयका सबै MCQ सेट, उत्तर र व्याख्यासहित'],
    ['Mock tests and past question papers without a limit', 'सीमाविना Mock Test र पुराना प्रश्नपत्र'],
    ['Second Paper notes and solved questions', 'Second Paper का नोट र प्रश्नोत्तर'],
    ['Special question sets', 'विशेष प्रश्न सेट (Special Set)'],
    ['Rapid Fire and Revision Mode for quick revision', 'छिटो पुनरावलोकनका लागि Rapid Fire र Revision Mode'],
    ['Live classes and recorded classes, when they are held', 'Live Class र रेकर्ड गरिएका कक्षा (सञ्चालन भएका बेला)'],
    ['Higher daily limits on the AI study helper', 'AI study helper को बढी दैनिक सीमा'],
    ['New material for your exam at no extra cost while your Premium runs', 'Premium अवधिभर थपिने नयाँ सामग्री, थप शुल्कविना'],
    ['One account for the app and the website', 'एउटै account बाट app र website दुवै']
  ].map(function(x){ return { en: x[0], ne: x[1] }; });
  function steps(ne, doc, auto){   /* [title, what to do] */
    return ne ? [
      ['"किन्नुहोस्" थिच्नुहोस्', doc ? 'Document को नाम, मूल्य र अवधि हेर्नुहोस्।' : 'आफ्नो परीक्षा (एक वा धेरै) र plan छान्नुहोस्। तिर्नुपर्ने जम्मा रकम त्यहीँ देखिन्छ।'],
      ['आफ्नो विवरण भर्नुहोस्', 'नाम र मोबाइल नम्बर लेख्नुहोस्। अहिले sign in गरेकै account मा सक्रिय हुन्छ, त्यसैले इमेल एक पटक जाँच्नुहोस्।'],
      ['भुक्तानी गर्नुहोस्', 'Online वा Offline तरिका छान्नुहोस्। देखिएको खाता वा QR मा ठ्याक्कै उही रकम तिर्नुहोस्। रसिदको screenshot राख्नुहोस्।'],
      ['जानकारी पठाउनुहोस्', '"मैले तिरिसकें" मा tick गर्नुहोस्, रसिदमा भएको transaction नम्बर लेखेर पठाउनुहोस्। तपाईंले अनुरोध नम्बर पाउनुहुन्छ।'],
      ['भुक्तानी पुष्टि हुन्छ', 'त्यतिन्जेल यहीँ "जाँच हुँदैछ" देखिन्छ। केही नमिले कारणसहित जानकारी आउँछ।'],
      [doc ? 'Document सक्रिय हुन्छ' : 'Premium सक्रिय हुन्छ', 'पुष्टि भएपछि यहीँ "स्वीकृत" देखिन्छ। App बन्द गरेर फेरि खोल्नुहोस् र पढ्न सुरु गर्नुहोस्।']
    ].concat(auto ? [['Automatic छान्नुभयो भने', 'eSewa वा Khalti मा तिरेपछि आफैँ सक्रिय हुन्छ। चरण ४ र ५ चाहिँदैन।']] : []) : [
      ['Press "Buy now"', doc ? 'Look at the name, the price and how long it stays open.' : 'Choose your exam (one or more) and a plan. The total to pay is shown there.'],
      ['Fill in your details', 'Type your name and mobile number. It is activated on the account you are signed in with now, so please check the email once.'],
      ['Pay', 'Choose Online or Offline. Pay exactly the amount shown to the account or QR shown. Keep a screenshot of the receipt.'],
      ['Send the details', 'Tick "I have paid", type the transaction number from the receipt and send. You get a request number.'],
      ['The payment is confirmed', 'Until then you see "Being checked" here. If something does not match, you see the reason.'],
      [doc ? 'The document is activated' : 'Premium is activated', 'You see "Approved" here. Close the app, open it again and start reading.']
    ].concat(auto ? [['If you choose Automatic', 'It is activated by itself after you pay in eSewa or Khalti. Steps 4 and 5 are not needed.']] : []);
  }
  function feats(list){ return !list ? FEATS : list.map(function(x){ var p = String(x).split('|'); return { en: p[0].trim(), ne: (p[1] || p[0]).trim() }; }); }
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
      var c = o.contact || {}, dc = (S.d && S.d.contact) || {}; c = { wa: dc.wa || c.wa, vb: dc.vb || c.vb, em: c.em }; var w = String(c.wa || '').replace(/\D/g, ''), v = String(c.vb || '').replace(/\D/g, ''), m = String(c.em || ''), r = el('div', 'px-row');
      var mk = function(t, h){ var a = el('a', 'px-b', t); a.href = h; a.target = '_blank'; a.rel = 'noopener noreferrer'; r.appendChild(a); };
      if(/^\d{8,15}$/.test(w)) mk('WhatsApp', 'https://wa.me/' + w + '?text=' + encodeURIComponent(msg));
      if(/^\d{8,15}$/.test(v)) { mk('Viber', 'viber://chat?number=%2B' + v); r.lastChild.removeAttribute('target'); r.lastChild.addEventListener('click', function(){ try{ navigator.clipboard.writeText(msg); }catch(e){} }); }
      if(/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(m)) mk('Email', 'mailto:' + m + '?subject=' + encodeURIComponent('Health Loksewa Premium') + '&body=' + encodeURIComponent(msg));
      return r.children.length ? r : null;
    }
    function hello(id){ var l = ['Hello, Health Loksewa.', id ? 'Payment request: ' + id : 'I want to ask about: ' + (o.doc ? o.doc.title : 'Premium')]; if(id){ l.push('Item: ' + S.sent.item, 'Amount: ' + rs(S.sent.amount)); if(S.sent.exam) l.push('Exam: ' + S.sent.exam); if(S.sent.txn) l.push('Transaction: ' + S.sent.txn); if(S.v.name) l.push('Name: ' + S.v.name); l.push('I am sending the payment screenshot here.'); } if(S.d && S.d.username) l.splice(1, 0, 'Username: ' + S.d.username); if(o.email) l.push('My account: ' + o.email); return l.join('\n'); }
    function own(k, t){ var m = S.d && S.d[k], x = m ? (lang() === 'ne' ? m.ne || m.en : m.en || m.ne) : ''; return String(x || t).replace(/\{username\}/gi, (S.d && S.d.username) || '').replace(/\{amount\}/gi, S.sent ? rs(S.sent.amount) : rs(amount())).replace(/\{request\}/gi, S.done || ''); }   /* the owner's words, else the standard ones */
    function para(p, x){ String(x).split('\n').forEach(function(z){ if(z.trim()) p.appendChild(el('p', null, z)); }); }
    function warnBox(t){ var w = el('div', 'px-card px-warn'); w.setAttribute('role', 'note'); w.appendChild(el('b', null, t.warnT)); var L1 = own('warn', t.warn).split('\n').filter(function(z){ return z.trim(); }), u = el('ul'); if(L1.length < 2) para(w, L1.join('')); else { L1.forEach(function(z){ u.appendChild(el('li', null, z.trim())); }); w.appendChild(u); } return w; }
    function userRow(t, note){ if(!S.d || !S.d.username) return null; var k = el('div', 'px-kv'), a = el('div'); a.appendChild(el('span', null, t.un)); a.appendChild(el('b', 'px-user', S.d.username)); if(note) a.appendChild(el('span', null, t.unH)); k.appendChild(a); k.appendChild(copyBtn(t, S.d.username, t.copy)); return k; }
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
      var f = feats(o.feats).slice(0, 14); if(f.length && !sep){ var s = sec(t.inc), u = el('ul', 'px-inc'); f.forEach(function(x){ u.appendChild(el('li', null, x[lang()])); }); s.appendChild(u); var ni = el('p', 'px-sub', t.notInc); ni.style.marginTop = '8px'; s.appendChild(ni); }
      if(!d){ box.appendChild(el('p', 'px-sub', t.load)); return; }
      if(d.sign){ var sg = el('div', 'px-card'); sg.appendChild(el('p', null, t.sign)); if(o.signIn) sg.appendChild(btn('px-go', t.signB, o.signIn)); box.appendChild(sg); return; }
      if(d.open === false){ var cl = el('div', 'px-card'); cl.appendChild(el('p', null, d.closedMsg || t.shut)); var cq = contact(hello()); if(cq) cl.appendChild(cq); box.appendChild(cl); return; }
      if(!d.item && !d.plans.length){ box.appendChild(el('p', 'px-sub', t.noPlan)); return; }
      var pr = el('div'), am = el('p', 'px-amt'), low = d.item ? d.item : d.plans.slice().sort(function(a, b){ return a.price - b.price; })[0];
      am.textContent = (d.item || d.plans.length < 2 ? '' : t.from + ' ') + rs(low.price); if(low.base > low.price){ am.appendChild(document.createTextNode('  ')); am.appendChild(el('s', 'px-sub', rs(low.base))); } pr.appendChild(am); if(d.item) pr.appendChild(el('p', 'px-sub', t.valid + ': ' + (d.item.days ? d.item.days + ' ' + t.days : t.life))); box.appendChild(pr); offerLine(d);
      box.appendChild(btn('px-go', t.buy, function(){ go(1); }));
      var hw = el('details'), ol = el('ol', 'px-how' + (lang() === 'ne' ? ' px-ne' : '')), ne = lang() === 'ne', own = o.how ? (ne ? (o.how.ne.length ? o.how.ne : o.how.en) : (o.how.en.length ? o.how.en : o.how.ne)) : []; hw.open = S.how !== false; hw.addEventListener('toggle', function(){ S.how = hw.open; }); hw.appendChild(el('summary', null, sep ? t.howD : t.how));
      (own.length && !sep ? own.map(function(x){ return ['', x]; }) : steps(ne, sep, !sep && !!o.autoPay && (d.auto || []).length > 0)).forEach(function(z){ var li = el('li'), w = el('div'); if(z[0]) w.appendChild(el('b', null, z[0])); w.appendChild(el('span', null, z[1])); li.appendChild(w); ol.appendChild(li); }); hw.appendChild(ol); if(o.noHow){ ol.hidden = true; hw.hidden = !d.video; } if(d.video){ var va = el('a', 'px-b', t.vid); va.href = d.video; va.target = '_blank'; va.rel = 'noopener noreferrer'; va.style.marginTop = '8px'; hw.appendChild(va); } box.appendChild(hw);
      if(d.group){ var g = sec(t.grp); g.appendChild(el('p', 'px-sub', d.group)); } if(d.refund){ var rf = sec(t.ref); rf.appendChild(el('p', 'px-sub', d.refund)); }
      var c = contact(hello()); if(c){ var q = sec(t.ask); q.appendChild(c); } box.appendChild(el('p', 'px-sub', t.safe));
    }
    /* the owner's limited offer: how much, until when, how many places are left (real numbers from the server) */
    function offerLine(d){
      var f = d && d.offer; if(!f || !f.pct || (d.item)) return; var ne = lang() === 'ne', c = el('div', 'px-card px-offer'), nm = ne ? f.ne || f.en : f.en || f.ne, a = [], dt = '';
      if(f.until){ var q = f.until.split('-'); dt = Number(q[2]) + ' ' + (ne ? ['जनवरी','फेब्रुअरी','मार्च','अप्रिल','मे','जुन','जुलाई','अगस्ट','सेप्टेम्बर','अक्टोबर','नोभेम्बर','डिसेम्बर'] : ['January','February','March','April','May','June','July','August','September','October','November','December'])[q[1] - 1] + ' ' + q[0]; }
      c.appendChild(el('b', null, (nm ? nm + ': ' : '') + (ne ? f.pct + '% छुट' : f.pct + '% off')));
      if(f.kept) a.push(ne ? 'यो मूल्य तपाईंका लागि केही समय मात्र रहन्छ।' : 'This price stays for you for a short time only.');
      if(dt) a.push(ne ? dt + ' सम्म मात्र।' : 'Until ' + dt + '.');
      if(f.left) a.push(ne ? 'अब ' + f.left + ' जनाका लागि मात्र बाँकी।' : f.left === 1 ? 'Only 1 place left.' : 'Only ' + f.left + ' places left.');
      if(a.length) c.appendChild(el('p', 'px-sub', a.join(' '))); box.appendChild(c);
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
        offerLine(d);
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
      if(!M.length && o.ownerSetup){ var ow = el('div', 'px-card px-warn'); ow.appendChild(el('b', null, t.ownT)); ow.appendChild(el('p', null, t.ownH)); ow.appendChild(btn('px-go', t.ownB, function(){ if(o.close) o.close(); o.ownerSetup(); })); box.appendChild(ow); }
      if(!M.length){ var nw = el('div', 'px-card'); nw.appendChild(el('p', null, t.noWay)); var c1 = contact('Hello, Health Loksewa.' + (d.username ? '\nUsername: ' + d.username : '') + '\nI want to buy: ' + item() + (d.item ? '' : ' for ' + names()) + ', ' + rs(amount()) + '.\nName: ' + S.v.name + (o.email ? '\nMy account: ' + o.email : '')); if(c1) nw.appendChild(c1); box.appendChild(nw); box.appendChild(btn(null, t.back, function(){ go(1); })); box.appendChild(el('p', 'px-sub', t.safe)); return; }
      var onl = M.filter(function(m){ return m.where !== 'offline'; }), offl = M.filter(function(m){ return m.where !== 'online'; });
      if(!S.where || !(S.where === 'online' ? onl : offl).length) S.where = onl.length ? 'online' : 'offline';
      var list = S.where === 'online' ? onl : offl; if(!list.some(function(m){ return m.key === S.way; })) S.way = list[0].key;
      box.appendChild(warnBox(t));
      var p3 = el('div'); p3.style.cssText = 'display:grid;gap:8px'; box.appendChild(p3);
      if(onl.length && offl.length){ var tabs = el('div', 'px-2'); [['online', t.online], ['offline', t.offline]].forEach(function(x){ tabs.appendChild(btn(null, x[1], function(){ keep(); S.where = x[0]; S.way = ''; draw(); }, S.where === x[0])); }); p3.appendChild(tabs); }
      if(list.length > 1){ var ws = el('div', 'px-row'); list.forEach(function(m){ ws.appendChild(btn('px-sm', m.name, function(){ keep(); S.way = m.key; draw(); }, S.way === m.key)); }); p3.appendChild(ws); }
      var m = list.filter(function(q){ return q.key === S.way; })[0], c = el('div', 'px-card'); line(c, t.mat, item()); if(!d.item) line(c, t.s1, names()); if(list.length === 1) line(c, t.s3, m.name);
      if(m.qr && /^https:\/\/lh3\.googleusercontent\.com\//.test(m.qr)){ var im = el('img', 'px-qr'); im.alt = m.name; im.src = m.qr; c.appendChild(im); c.appendChild(el('p', 'px-sub', t.qr)); var sv = el('a', 'px-b', t.sv); sv.href = m.qr; sv.target = '_blank'; sv.rel = 'noopener noreferrer'; c.appendChild(sv); }
      (m.rows || []).forEach(function(r){ var kv = el('div', 'px-kv'), a = el('div'); a.appendChild(el('span', null, r[0])); a.appendChild(el('b', null, r[1])); kv.appendChild(a); if(/ID|number/i.test(r[0])) kv.appendChild(copyBtn(t, r[1], t.copy)); c.appendChild(kv); });
      if(m.text) String(m.text).split('\n').forEach(function(x){ if(x.trim()) c.appendChild(el('p', null, x)); });
      var ur = S.way === 'cash' ? null : userRow(t, true); if(ur) c.appendChild(ur); if(d.note) c.appendChild(el('p', 'px-sub', d.note)); p3.appendChild(c);
      var fm = el('form'); fm.style.cssText = 'display:grid;gap:12px;margin:0'; fm.noValidate = true;
      var ck = el('label', 'px-ck'), ci = el('input'); ci.type = 'checkbox'; ci.checked = S.paid; ck.appendChild(ci); ck.appendChild(document.createTextNode(t.paidT + ': ' + rs(amount()))); fm.appendChild(ck); ci.addEventListener('change', function(){ S.paid = ci.checked; });
      inp(fm, 'txn', S.way === 'cash' ? t.rc : t.txn, S.way === 'cash' ? '' : t.txnH, 60); inp(fm, 'note', t.note, '', 200);
      var er = errLine(fm), sb = el('button', 'px-go', t.send); sb.type = 'submit'; fm.appendChild(sb); fm.appendChild(btn(null, t.back, function(){ go(1); })); box.appendChild(fm); box.appendChild(el('p', 'px-sub', t.safe));
      var show = function(x){ S.msg = x; er.textContent = x; er.hidden = false; sb.disabled = false; sb.textContent = t.send; try{ er.scrollIntoView({ block: 'nearest' }); }catch(z){} };
      fm.addEventListener('submit', function(e){
        e.preventDefault(); keep(); if(!S.paid){ show(t.tickP); return; } sb.disabled = true; sb.textContent = t.sending; er.hidden = true;
        var sent = { item: item(), amount: amount(), exam: d.item ? '' : names(), txn: S.v.txn };
        o.api({ action: 'payRequest', kind: d.item ? 'doc' : 'plan', fid: d.item ? d.item.fid : '', plan: S.plan, exams: S.exams.join(','), amount: amount(), method: S.way, txn: S.v.txn, payer: S.v.name, phone: S.v.phone, note: S.v.note }).then(function(q){
          if(q && q.ok){ if(q.username) S.d.username = q.username; S.done = q.id; S.sent = sent; S.d.requests = q.requests || []; S.v.txn = S.v.note = ''; S.paid = false; S.msg = ''; draw(); host.scrollTop = 0; if(o.onSent) o.onSent(q.id); return; }
          if(q && q.error === 'priceChanged'){ S.msg = q.message; o.api({ action: 'payInfo', fid: sep ? o.doc.fid : '' }).then(function(z){ if(z && z.ok) S.d = z; draw(); }); return; }
          show((q && q.message) || t.fail);
        }, function(){ show(t.fail); });
      });
    }
    function copyBtn(t, text, lab){ var b = btn('px-sm', lab, function(){ try{ navigator.clipboard.writeText(text).then(function(){ b.textContent = t.copied; }, function(){}); }catch(e){} }); return b; }
    function done(t, d){ var ok = el('div', 'px-card'); ok.setAttribute('role', 'status'); ok.appendChild(el('h3', null, t.ok)); ok.appendChild(el('p', 'px-sub', S.done)); var ur = userRow(t); if(ur) ok.appendChild(ur); ok.appendChild(el('h4', null, t.tell)); para(ok, own('after', t.aft)); var c0 = contact(hello(S.done)), hp = el('p', 'px-sub', t.waH); if(c0){ ok.appendChild(c0); hp.setAttribute('role', 'status'); ok.appendChild(hp); Array.prototype.forEach.call(c0.querySelectorAll('a'), function(x){ x.addEventListener('click', function(){ hp.textContent = x.textContent === 'Viber' ? t.vbH : t.waH; }); }); } ok.appendChild(copyBtn(t, hello(S.done), t.cpm)); box.appendChild(ok); mine(t, d); }
    function mine(t, d){ var q = d.requests || []; if(!q.length) return; var s = sec(t.mine), l = el('div'); l.style.cssText = 'display:grid;gap:8px'; q.slice(0, 3).forEach(function(r){ var c = el('div', 'px-card'), k = el('div', 'px-kv'), a = el('div'); a.appendChild(el('b', null, r.item + (r.exam ? ', ' + r.exam : ''))); a.appendChild(el('span', null, rs(r.amount) + ' \u00B7 ' + r.method + ' \u00B7 ' + r.time.slice(0, 10) + ' \u00B7 ' + r.id)); k.appendChild(a); k.appendChild(el('span', 'px-st px-' + r.status, t[r.status] || r.status)); c.appendChild(k); if(r.reason) c.appendChild(el('p', 'px-sub', r.reason)); if(r.status === 'approved' && o.offline && !sep) c.appendChild(btn(null, lang() === 'ne' ? 'Offline पढ्नका लागि save गर्नुहोस्' : 'Save for offline study', function(){ if(o.close) o.close(); o.offline(); })); l.appendChild(c); }); s.appendChild(l); var w = q.filter(function(r){ return r.status === 'pending'; })[0]; if(w && !S.done){ S.sent = { item: w.item, amount: w.amount, exam: w.exam, txn: '' }; var id0 = S.done; S.done = w.id; var tx = own('after', t.aft); S.done = id0; var c0 = contact(hello(w.id)); if(c0){ var g = el('div'); g.style.cssText = 'display:grid;gap:8px;margin-top:10px'; g.appendChild(el('p', 'px-sub', tx)); g.appendChild(c0); s.appendChild(g); } } }
    if(o.limit && o.limit.only){ S.d = {}; draw(); } else load(); return { reload: load, draw: draw };
  }
  function open(o){   /* the same thing in a sheet over the page */
    css(); var old = document.getElementById('pbxBk'); if(old) old.remove(); var last = document.activeElement, bk = el('div', 'pbx-bk'), sh = el('div', 'pbx-sh'); bk.id = 'pbxBk'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-label', o.limit ? 'Practice limit' : 'Premium'); sh.tabIndex = -1; bk.appendChild(sh); document.body.appendChild(bk);
    var close = function(){ document.removeEventListener('keydown', key, true); bk.remove(); try{ last && last.focus({ preventScroll: true }); }catch(e){} if(o.onClose) o.onClose(); }, key = function(e){ if(e.key === 'Escape'){ e.stopPropagation(); close(); } };
    document.addEventListener('keydown', key, true); bk.addEventListener('click', function(e){ if(e.target === bk) close(); });
    o.close = close; if(o.signIn){ var si = o.signIn; o.signIn = function(){ close(); si(); }; } if(o.autoPay){ var ap = o.autoPay; o.autoPay = function(w, i, p){ close(); ap(w, i, p); }; }
    mount(sh, o); try{ sh.focus({ preventScroll: true }); }catch(e){} return close;
  }
  window.HLPay = { words: function(k, l){ return T[l][k === 'after' ? 'aft' : k]; }, mount: mount, open: open, feats: feats };
})();
