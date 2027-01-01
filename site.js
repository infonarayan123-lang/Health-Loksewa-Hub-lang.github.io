/* Health Loksewa website: shared script for every page. No libraries. Everything shown from your Google Sheet is drawn as plain text only. */
(function(){
  'use strict';
  /* Google Play app: the shop pages of the website never open inside it (Google rule). Legal, help and account pages do. */
  try{ if(sessionStorage.getItem('hl_play') === '1'){
    if(!/(privacy|terms|content-policy|delete|trust|contact|faqs|about|admin)/.test(location.pathname)){ location.replace('/app/'); return; }
    var hp = document.createElement('style'); hp.textContent = 'a[href*="premium"],a[href*="products"]{display:none !important}'; document.head.appendChild(hp);
  } }catch(e){}
  /* ======= EASY SETTINGS: change these when you have your own domain ======= */
  var SITE = {
    mail:     'healthloksewa026@gmail.com',   /* used by "Found a mistake? Tell us" under the shared question; the Contact page uses App Settings */
    appUrl:   'https://healthloksewa.com/app/',   /* where "Open the app" goes */
    legalUrl: 'https://healthloksewa.com/app/',   /* where privacy.html, terms.html ... live */
    signIn:   true,                                                          /* true = every visitor sees "Sign in" in the menu (keep false until you have tested it; open the site once with ?signin=1 to test on your own phone) */
    lang:     true,   /* true = every visitor sees the English / नेपाली button (turn on after the Nepali has been checked) */
    apkUrl:   '',                                                            /* a direct link to the APK file, when you have one */
    playUrl:  '',                                                            /* your Google Play link, when you have one */
    api:      'https://script.google.com/macros/s/AKfycbzi3jXFZBOLPef9lA2--JT4ApsbTEG44ekplM8o1axL7K5mY4NPyCeEDX8PWaiyB3Dj2w/exec'
  };
  /* ======= nothing below needs editing ======= */
  var MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var TONES = ['t1','t2','t3','t4','t5','t6'];
  function https(u){ u = String(u == null ? '' : u).trim(); return /^https:\/\/[^\s"'<>\\]{4,300}$/i.test(u) ? u : ''; }
  function email(e){ e = String(e == null ? '' : e).trim(); return /^[A-Za-z0-9._%+\-]{1,64}@[A-Za-z0-9.\-]{1,190}\.[A-Za-z]{2,}$/.test(e) ? e : ''; }
  function txt(v, max){ return (typeof v === 'string') ? v.replace(/\s+/g, ' ').trim().slice(0, max) : ''; }
  function all(sel, root){ return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function el(tag, cls, text){ var e = document.createElement(tag); if(cls) e.className = cls; if(text != null) e.textContent = text; return e; }
  function clear(node){ while(node.firstChild) node.removeChild(node.firstChild); }
  function isoDate(d){ return (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) ? d : ''; }
  function niceDate(d){ d = isoDate(d); if(!d) return ''; var p = d.split('-'), m = +p[1]; return (m >= 1 && m <= 12) ? (+p[2]) + ' ' + MONTHS[m - 1] + ' ' + p[0] : ''; }
  /* ---------- loading data from the Google Sheet backend: fast and honest ----------
     1. The last good answer is remembered in this phone's browser (public data only: news, links, documents, packs, health days, holidays, FAQs, testimonials, company, settings).
     2. A page waits at most 2.5 seconds for the Sheet; if it is slower and a remembered answer exists, the remembered one is shown at once, and the new answer is saved for next time.
     3. If the Sheet does not answer, it is asked ONE more time at once (the first request often only wakes it up).
     4. If it still fails and nothing is remembered, the page says so clearly and offers "Try again" (it never says "coming soon" for a failure). ---------- */
  var netFail = Object.create(null);
  var CACHE_RE = /^(siteNews|siteLinks|siteDocuments|siteProducts|siteHealthDays|sitePublicHolidays|siteFaqs|siteTestimonials|sitePeople|siteCompany|appSettings|siteStartCards|recommendedTopics|siteArticles|siteArticle)(&|$)/;
  function cacheGet(action){
    var m = CACHE_RE.exec(action); if(!m) return null;
    try{ var o = JSON.parse(localStorage.getItem('hl:c:' + action)), age = Date.now() - o.t, max = (m[1] === 'siteNews' ? 3 : 24) * 3600000; if(o && typeof o.t === 'number' && o.d && typeof o.d === 'object' && age >= 0 && age < max) return o; }catch(e){}
    return null;
  }
  function cachePut(action, d){
    if(!CACHE_RE.test(action) || !d || typeof d !== 'object' || d.error) return;
    try{ localStorage.setItem('hl:c:' + action, JSON.stringify({ t: Date.now(), d: d })); }catch(e){}
  }
  function fetchOnce(action, ms){
    return new Promise(function(resolve){
      try{
        var c = new AbortController(), t = setTimeout(function(){ c.abort(); }, ms);
        fetch(SITE.api + '?action=' + action, { signal: c.signal }).then(function(r){ return r.json(); }).then(function(d){ clearTimeout(t); resolve(d); }).catch(function(){ clearTimeout(t); resolve(null); });
      }catch(e){ resolve(null); }
    });
  }
  function getJSON(action, ms, fresh){
    var per = Math.min(ms || 7000, 9000), cached = cacheGet(action);
    return new Promise(function(resolve){
      var done = false, finish = function(d){ if(done) return; done = true; resolve(d); };
      fetchOnce(action, per).then(function(d){ return d || fetchOnce(action, per); }).then(function(d){
        if(d) cachePut(action, d); else if(!done) netFail[action] = true;
        /* instant mode (only when the page gave a "fresh" callback): the remembered answer was shown at once; if the new answer is different, the page is told */
        if(done && fresh && d){ try{ if(!cached || JSON.stringify(d) !== JSON.stringify(cached.d)) fresh(d); }catch(e){} }
        finish(d);
      });
      if(cached) setTimeout(function(){ finish(cached.d); }, fresh ? 0 : 2500);
    });
  }
  function failNote(box, actions){
    if(!box || !actions.some(function(a){ return netFail[a]; })) return false;
    clear(box); box.appendChild(el('b', 'neterr', 'We could not load this right now.'));
    box.appendChild(document.createTextNode('Please check your internet connection and try again.'));
    var b = el('button', 'btn btn-ghost', 'Try again'); b.type = 'button'; b.addEventListener('click', function(){ location.reload(); }); box.appendChild(document.createElement('br')); box.appendChild(b);
    return true;
  }
  function showNone(box, actions){ failNote(box, actions); if(box) box.hidden = false; }
  /* patient wording: after 4 seconds a "Loading..." line explains the first visit can be slow */
  setTimeout(function(){ all('.empty').forEach(function(n){ if(!n.hidden && /^Loading/.test(n.textContent) && n.textContent.indexOf('few seconds') === -1) n.textContent = n.textContent.replace(/\.*$/, '') + '... still loading. The first visit can take a few seconds.'; }); }, 4000);

  /* ---------- built-in official links (used until the Site Links tab has rows). Please check each one opens. ---------- */
  var DEFAULT_LINKS = [
    ['Loksewa Aayog','Public Service Commission (federal)','https://psc.gov.np','Notices, syllabus, annual calendar, forms and results for federal service exams.'],
    ['Loksewa Aayog','Koshi Province Public Service Commission','https://psc.koshi.gov.np','Official site of the Koshi Province commission.'],
    ['Loksewa Aayog','Madhesh Province Public Service Commission','https://ppsc.madhesh.gov.np','Official site of the Madhesh Province commission.'],
    ['Loksewa Aayog','Bagmati Province Public Service Commission','https://spsc.bagamati.gov.np','Official site of the Bagmati Province commission.'],
    ['Loksewa Aayog','Gandaki Province Public Service Commission','https://ppsc.gandaki.gov.np','Official site of the Gandaki Province commission.'],
    ['Loksewa Aayog','Lumbini Province Public Service Commission','https://ppsc.lumbini.gov.np','Official site of the Lumbini Province commission.'],
    ['Loksewa Aayog','Karnali Province Public Service Commission','https://ppsc.karnali.gov.np','Official site of the Karnali Province commission.'],
    ['Loksewa Aayog','Sudurpashchim Province Public Service Commission','https://psc.sudurpashchim.gov.np','Official site of the Sudurpashchim Province commission.'],
    ['Other service commissions','Tribhuvan University Service Commission','https://tusc.tu.edu.np','Vacancies and notices for Tribhuvan University posts.'],
    ['Other service commissions','Teachers Service Commission','https://tsc.gov.np','Teacher recruitment notices.'],
    ['Health councils','Nepal Health Professional Council (NHPC)','https://nhpc.gov.np','Licensing for many health professions: syllabus, exam calendar, rules and notices.'],
    ['Health councils','Nepal Medical Council (NMC)','https://www.nmc.org.np','Registration and licensing of medical doctors.'],
    ['Health councils','Nepal Nursing Council (NNC)','https://nnc.org.np','Registration and licensing of nurses.'],
    ['Health councils','Nepal Pharmacy Council (NPC)','https://www.nepalpharmacycouncil.org.np','Registration and licensing of pharmacists.'],
    ['Health councils','Nepal Ayurveda Medical Council (NAMC)','https://namc.gov.np','Registration and licensing of Ayurveda practitioners.'],
    ['Ministry and health bodies','Ministry of Health and Population','https://mohp.gov.np','Policies, reports and notices from the ministry.'],
    ['Ministry and health bodies','Department of Health Services (DoHS)','https://dohs.gov.np','Programme information and annual reports.'],
    ['Ministry and health bodies','Epidemiology and Disease Control Division','https://edcd.gov.np','Disease surveillance and outbreak information.'],
    ['Ministry and health bodies','Family Welfare Division','https://fwd.gov.np','Family planning, maternal and child health programmes.'],
    ['Ministry and health bodies','Health Emergency Operation Centre','https://heoc.mohp.gov.np','Health emergency updates.'],
    ['Ministry and health bodies','National Health Education, Information and Communication Centre','https://nheicc.gov.np','Health education materials.'],
    ['Ministry and health bodies','Nepal Health Research Council','https://nhrc.gov.np','Health research and ethical review.'],
    ['Ministry and health bodies','Medical Education Commission','https://www.mec.gov.np','Medical education notices and entrance information.'],
    ['International agencies','World Health Organization (WHO)','https://www.who.int','Global health guidance and data.'],
    ['International agencies','WHO Nepal','https://www.who.int/nepal','WHO work in Nepal.'],
    ['International agencies','UNICEF Nepal','https://www.unicef.org/nepal','Child health and nutrition programmes.'],
    ['International agencies','UNFPA Nepal','https://nepal.unfpa.org/en','Reproductive health and population programmes.'],
    ['Universities','Tribhuvan University','https://tu.edu.np','Programmes, results and notices.'],
    ['Universities','Kathmandu University','https://www.ku.edu.np','Programmes and notices.'],
    ['Universities','Pokhara University','https://pu.edu.np','Programmes and notices.'],
    ['Universities','Purbanchal University','https://www.puexam.edu.np','Examination notices and results.'],
    ['Universities','CTEVT','https://ctevt.org.np','Technical and vocational education notices.'],
    ['Universities','University Grants Commission','https://ugcnepal.edu.np','Higher education policy and notices.'],
    ['Research and journals','PubMed','https://pubmed.ncbi.nlm.nih.gov','Free search of health research articles.'],
    ['Research and journals','Nepal Journals Online (NepJOL)','https://nepjol.info','Journals published in Nepal.'],
    ['Research and journals','Journal of Nepal Medical Association','https://jnma.com.np/jnma/index.php/jnma','Medical research from Nepal.'],
    ['Research and journals','Nepal Journal of Public Health','https://njph.com.np','Public health research from Nepal.'],
    ['Research and journals','Google Scholar','https://scholar.google.com','Search scholarly articles.']
  ].map(function(r){ return { category: r[0], title: r[1], link: r[2], note: r[3] }; });

  /* ---------- common parts of every page ---------- */
  /* every "open the app" link goes to the app; data-go (a short lowercase word from a fixed list inside the app) makes the app open at that screen */
  all('[data-app]').forEach(function(a){
    var u = https(SITE.appUrl); if(!u) return;
    var g = a.getAttribute('data-go'), ex = a.getAttribute('data-exam'), q = '';
    if(g && /^[a-z]{2,12}$/.test(g)){ q = '?go=' + g; if(g === 'exam' && ex && /^[a-z][a-z0-9_]{1,19}$/.test(ex)) q += '&exam=' + ex; var tl = a.getAttribute('data-tool'); if(g === 'pdftool' && tl && /^[a-z0-9]{2,12}$/.test(tl)) q += '&tool=' + tl; }   /* exam = a plain exam key such as pho or ha_license */
    a.setAttribute('href', u + q);
  });
  all('[data-legal]').forEach(function(a){ var base = https(SITE.legalUrl); if(base) a.setAttribute('href', base + a.getAttribute('data-legal')); });
  var yr = document.getElementById('year'); if(yr) yr.textContent = String(new Date().getFullYear());
  /* footer credit line: typed in Admin (App > Footer credit line); saved on the device for 6 hours so pages do not ask the server again and again */
  (function(){
    var fc = document.getElementById('footCredit'); if(!fc) return;
    var K = 'hl_footer_credit', c = null; try{ c = JSON.parse(localStorage.getItem(K) || 'null'); }catch(e){}
    if(c && typeof c.v === 'string' && c.v) fc.textContent = c.v.slice(0, 120);
    if(c && Date.now() - c.t < 21600000) return;
    setTimeout(function(){ try{ getPremCfg().then(function(st){ var v = String((st && st.footer_credit) || '').trim().slice(0, 120); try{ localStorage.setItem(K, JSON.stringify({ t: Date.now(), v: v })); }catch(e){} if(v) fc.textContent = v; else fc.textContent = 'Developed and maintained by Health Loksewa Hub Team'; }).catch(function(){}); }catch(e){} }, 1500);
  })();

  function android(playUrl){
    var play = https(playUrl) || https(SITE.playUrl), apk = https(SITE.apkUrl);
    ['androidBtn', 'androidBtn2'].forEach(function(id){
      var b = document.getElementById(id); if(!b) return;
      if(play){ b.textContent = 'Get it on Google Play'; b.setAttribute('href', play); b.removeAttribute('aria-disabled'); b.setAttribute('target', '_blank'); b.setAttribute('rel', 'noopener noreferrer'); }
      else if(apk){ b.textContent = 'Download for Android'; b.setAttribute('href', apk); b.removeAttribute('aria-disabled'); }
    });
  }
  android('');

  function applySettings(s){
    if(!s || typeof s !== 'object' || Array.isArray(s)) return;
    all('[data-social]').forEach(function(a){
      var key = a.getAttribute('data-social');
      if(!Object.prototype.hasOwnProperty.call(s, key) || typeof s[key] !== 'string') return;
      var u = https(s[key]);
      if(u){ a.setAttribute('href', u); a.hidden = false; } else if(s[key].trim() === ''){ a.hidden = true; }
    });
    var ml = document.getElementById('mailLink');
    var m = (ml && Object.prototype.hasOwnProperty.call(s, 'contact_email')) ? email(s.contact_email) : '';
    if(m) ml.setAttribute('href', 'mailto:' + m);
    if(typeof s.play_store_url === 'string') android(s.play_store_url);
  }
  if(document.querySelector('[data-social],#mailLink,#androidBtn')) getJSON('appSettings').then(function(d){ if(d && d.settings) applySettings(d.settings); });

  var toggle = document.getElementById('navToggle'), menu = document.getElementById('menu');
  if(toggle && menu){
    var setMenu = function(open){ menu.classList.toggle('open', open); toggle.setAttribute('aria-expanded', open ? 'true' : 'false'); };
    toggle.addEventListener('click', function(){ setMenu(!menu.classList.contains('open')); });
    menu.addEventListener('click', function(e){ if(e.target && e.target.closest && e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && menu.classList.contains('open')){ setMenu(false); toggle.focus(); } });
  }

  /* gentle fade-in while scrolling. If anything goes wrong, everything is simply shown. */
  var items = all('.reveal');
  function showAll(){ items.forEach(function(x){ x.classList.add('in'); }); }
  if(items.length){
    if('IntersectionObserver' in window){
      var io = new IntersectionObserver(function(entries){ entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
      items.forEach(function(x){ io.observe(x); });
      setTimeout(showAll, 4000);
    } else { showAll(); }
  }

  /* ---------- news (your Site News tab) ---------- */
  var newsP = null;
  function getNews(){ if(!newsP) newsP = getJSON('siteNews'); return newsP; }
  function cleanNews(items){
    var out = [];
    (Array.isArray(items) ? items : []).slice(0, 60).forEach(function(it){
      if(!it || typeof it !== 'object') return;
      var title = txt(it.title, 140); if(!title || out.length >= 30) return;
      var cat = (it.category === 'Vacancy' || it.category === 'Notice' || it.category === 'Exam') ? it.category : 'News';
      out.push({ title: title, summary: txt(it.summary, 300), source: txt(it.source, 60), link: https(it.link), date: niceDate(it.date), iso: isoDate(it.date), category: cat, tag: stripTags(it.tag, 30), closing: isoDate(it.closing) });
    });
    return out;
  }
  var nowD0 = new Date(), TODAY_MS = Date.UTC(nowD0.getFullYear(), nowD0.getMonth(), nowD0.getDate());
  function closingDays(n){ if(!n.closing) return null; var p = n.closing.split('-'); return Math.round((Date.UTC(+p[0], +p[1] - 1, +p[2]) - TODAY_MS) / 86400000); }
  function closingInfo(n){
    var d = closingDays(n); if(d === null) return null;
    if(d < 0) return { text: 'Closed', cls: 'closed' };
    if(d === 0) return { text: 'Closes today', cls: 'soon' };
    if(d <= 7) return { text: 'Closing soon: ' + d + (d === 1 ? ' day' : ' days') + ' left', cls: 'soon' };
    return { text: 'Open until ' + niceDate(n.closing), cls: 'open' };
  }
  /* ---------- SHARE buttons (articles and news). Opens each platform's own share page in a new tab; nothing is sent from here. The phone's own share menu is added when the browser has one (TikTok, Viber, SMS and others appear there). ---------- */
  var SH_ICON = {
    Facebook: ['#1877F2', '<path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>'],
    X: ['#111111', '<path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/>'],
    Messenger: ['#0A7CFF', '<path d="M12 0C5.373 0 0 4.974 0 11.111c0 3.498 1.744 6.614 4.469 8.654V24l4.088-2.242c1.092.3 2.246.464 3.443.464 6.627 0 12-4.974 12-11.111S18.627 0 12 0zm1.191 14.963l-3.055-3.26-5.963 3.26L10.732 8l3.131 3.259L19.752 8l-6.561 6.963z"/>'],
    WhatsApp: ['#25D366', '<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>'],
    Telegram: ['#26A5E4', '<path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>'],
    LinkedIn: ['#0A66C2', '<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>']
  };
  var SH_LINK = '<path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', SH_MORE = '<g fill="currentColor"><circle cx="6" cy="12" r="2.4"/><circle cx="18" cy="6" r="2.4"/><circle cx="18" cy="18" r="2.4"/></g><path fill="none" stroke="currentColor" stroke-width="1.8" d="M7.8 11l8.4-4M7.8 13l8.4 4"/>';
  function svgIcon(inner){ var span = document.createElement('span'); span.className = 'shico'; span.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor">' + inner + '</svg>'; return span; }
  function shareRow(url, title, icons){
    var u = encodeURIComponent(url), t = encodeURIComponent(title), tu = encodeURIComponent(title + ' ' + url);
    var row = el('div', 'sharerow'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Share');
    var list = [
      ['Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + u],
      ['WhatsApp', 'https://wa.me/?text=' + tu],
      ['Telegram', 'https://t.me/share/url?url=' + u + '&text=' + t],
      ['X', 'https://twitter.com/intent/tweet?url=' + u + '&text=' + t],
      ['LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/?url=' + u]
    ];
    if(/Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '')) list.push(['Messenger', 'fb-messenger://share/?link=' + u]);
    if(icons) row.className += ' shareicons';
    list.forEach(function(x){ var a = el('a', icons ? 'shareic' : 'sharebtn', icons ? null : x[0]); a.href = x[1]; if(x[0] !== 'Messenger'){ a.target = '_blank'; a.rel = 'noopener noreferrer'; } a.setAttribute('aria-label', 'Share on ' + x[0]); if(icons && SH_ICON[x[0]]){ a.style.background = SH_ICON[x[0]][0]; a.appendChild(svgIcon(SH_ICON[x[0]][1])); a.title = 'Share on ' + x[0]; } row.appendChild(a); });
    var cp = el('button', icons ? 'shareic shareic-n' : 'sharebtn', icons ? null : 'Copy link'); cp.type = 'button'; if(icons){ cp.setAttribute('aria-label', 'Copy link'); cp.title = 'Copy link'; cp.appendChild(svgIcon(SH_LINK)); }
    cp.addEventListener('click', function(){
      var done = function(ok){ var msg = ok ? 'Link copied' : 'Press and hold to copy'; if(icons){ cp.title = msg; var t = row.querySelector('.copied'); if(!t){ t = el('span', 'copied'); t.setAttribute('role', 'status'); row.appendChild(t); } t.textContent = msg; setTimeout(function(){ t.textContent = ''; }, 2200); } else { cp.textContent = msg; setTimeout(function(){ cp.textContent = 'Copy link'; }, 2200); } };
      try{
        if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(url).then(function(){ done(true); }, function(){ done(false); }); return; }
        var ta = document.createElement('textarea'); ta.value = url; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); var ok = document.execCommand('copy'); document.body.removeChild(ta); done(ok);
      }catch(e){ done(false); }
    });
    row.appendChild(cp);
    if(navigator.share){ var mo = el('button', icons ? 'shareic shareic-n' : 'sharebtn', icons ? null : 'More...'); mo.type = 'button'; if(icons){ mo.setAttribute('aria-label', 'More ways to share'); mo.title = 'More ways to share'; mo.appendChild(svgIcon(SH_MORE)); } mo.addEventListener('click', function(){ try{ navigator.share({ title: title, url: url }).catch(function(){}); }catch(e){} }); row.appendChild(mo); }
    return row;
  }
  function shareToggle(url, title){
    var box = el('div', 'sharebox'), btn = el('button', 'sharetoggle', 'Share'); btn.type = 'button'; btn.setAttribute('aria-expanded', 'false');
    var row = null;
    btn.addEventListener('click', function(){
      if(!row){ row = shareRow(url, title); box.appendChild(row); }
      var open = row.hidden; row.hidden = !open; btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    box.appendChild(btn); return box;
  }
  /* v138: a "Copy link" button that copies a direct link to this exact page (or document). Same look everywhere. */
  function copyText(text, done){
    try{
      if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(function(){ done(true); }, function(){ done(fallbackCopy(text)); }); return; }
    }catch(e){}
    done(fallbackCopy(text));
  }
  function fallbackCopy(text){ try{ var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0'; document.body.appendChild(ta); ta.select(); var ok = document.execCommand('copy'); document.body.removeChild(ta); return !!ok; }catch(e){ return false; } }
  function docLink(fid){ try{ return new URL('library.html?doc=' + encodeURIComponent(fid), location.href).toString(); }catch(e){ return location.origin + '/library.html?doc=' + encodeURIComponent(fid); } }
  function copyBtn(getUrl, cls, label){
    var b = el('button', cls || 'copylink'); b.type = 'button'; b.appendChild(svgIcon(SH_LINK)); var t = el('span', null, label || 'Copy link'); b.appendChild(t); b.setAttribute('aria-label', 'Copy a direct link');
    b.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); var u = getUrl(); copyText(u, function(ok){ t.textContent = ok ? 'Link copied' : 'Press and hold the address bar to copy'; setTimeout(function(){ t.textContent = label || 'Copy link'; }, 2500); }); });
    return b;
  }
  function pageUrl(){ try{ if(window.HLPageUrl) return window.HLPageUrl(); var u = new URL(location.href); u.hash = ''; ['signin', 'go'].forEach(function(k){ u.searchParams.delete(k); }); return u.toString(); }catch(e){ return location.href; } }
  (function(){
    var h = document.getElementById('h1'); if(!h || /admin|dashboard|404/.test(location.pathname)) return; if(document.querySelector('.pagecopy')) return;
    var w = el('div', 'pagecopy'); w.appendChild(copyBtn(pageUrl, 'copylink', 'Copy link to this page')); h.parentNode.insertBefore(w, h.nextSibling);
  })();
  window.HLSite_ = window.HLSite_ || {};
  window.HLSite_.copyBtn = copyBtn; window.HLSite_.docLink = docLink;
  window.HLSite_.shareRow = shareRow;
  window.HLSite_.docRow = function(d, w){ return docRow(d, w); };

  var CAT_TONE = { News: 't1', Vacancy: 't4', Notice: 't2', Exam: 't3' }, CAT_LABEL = { News: 'News', Vacancy: 'Vacancy', Notice: 'Notice', Exam: 'Exam calendar' };
  function newsCard(n, tone, showCat){
    var a = el('article', 'newscard ' + tone);
    if(n.date || showCat){
      var head = el('div'), t;
      if(n.date){ t = el('time', null, n.date); if(n.iso) t.setAttribute('datetime', n.iso); head.appendChild(t); }
      if(showCat){ head.appendChild(el('span', 'cat ' + CAT_TONE[n.category], CAT_LABEL[n.category])); }
      a.appendChild(head);
    }
    a.appendChild(el('h3', null, n.title));
    var ci = closingInfo(n);
    var fresh = isRecent(n.iso);
    if(n.tag || ci || fresh){ var pills = el('div', 'pills'); if(fresh) pills.appendChild(el('span', 'xpill newpill', 'New')); if(n.tag) pills.appendChild(el('span', 'xpill', n.tag)); if(ci) pills.appendChild(el('span', 'xpill cstate ' + ci.cls, ci.text)); a.appendChild(pills); }
    if(n.summary) a.appendChild(el('p', null, n.summary));
    if(n.source || n.link){
      var f = el('div', 'src');
      if(n.source) f.appendChild(document.createTextNode('Source: ' + n.source));
      if(n.link){ if(n.source) f.appendChild(document.createTextNode(' \u00b7 ')); var l = el('a', 'read', 'Read the official source'); l.href = n.link; l.target = '_blank'; l.rel = 'noopener noreferrer'; f.appendChild(l); }
      a.appendChild(f);
    }
    a.appendChild(shareToggle(n.link || 'https://healthloksewa.com/news.html', n.title));
    return a;
  }
  var homeNews = document.getElementById('newsList');
  if(homeNews){
    getNews().then(function(d){
      var clean = cleanNews(d && d.items); if(!clean.length) return;
      var more = document.getElementById('newsMore'), SHOW = 6;
      clear(homeNews);
      clean.forEach(function(n, i){ var c = newsCard(n, TONES[i % TONES.length], false); if(i >= SHOW) c.hidden = true; homeNews.appendChild(c); });
      if(clean.length > SHOW){ more.hidden = false; more.onclick = function(){ all('.newscard', homeNews).forEach(function(c){ c.hidden = false; }); more.hidden = true; }; } else { more.hidden = true; }
      document.getElementById('news').hidden = false;
    });
  }
  var hlBar = document.getElementById('highlights');
  if(hlBar){
    getNews().then(function(d){
      var list = (d && Array.isArray(d.highlights)) ? d.highlights.slice(0, 3) : [], ul = document.getElementById('highlightList'), n = 0;
      clear(ul);
      list.forEach(function(h){
        if(!h || typeof h !== 'object') return; var text = stripTags(h.text, 120); if(!text) return;
        var li = el('li'), u = https(h.link);
        if(u){ var a = el('a', null, text); a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; li.appendChild(a); } else { li.appendChild(el('span', null, text)); }
        ul.appendChild(li); n++;
      });
      if(n) hlBar.hidden = false;
    });
  }
  var latestBar = document.getElementById('latestStrip');
  if(latestBar){
    getNews().then(function(d){
      var list = cleanNews(d && d.items).slice(0, 5), ul = document.getElementById('latestList'); if(!list.length || !ul) return;
      clear(ul);
      list.forEach(function(n){
        var li = el('li'), a = el('a', null, n.title);
        if(n.link){ a.href = n.link; a.target = '_blank'; a.rel = 'noopener noreferrer'; } else { a.href = 'news.html'; }
        li.appendChild(a);
        if(n.date){ var t = el('time', null, n.date); if(n.iso) t.setAttribute('datetime', n.iso); li.appendChild(t); }
        ul.appendChild(li);
      });
      latestBar.hidden = false;
    });
  }
  var newsPage = document.getElementById('newsPage');
  if(newsPage){
    var nList = document.getElementById('newsPageList'), nMore = document.getElementById('newsPageMore'), nEmpty = document.getElementById('newsEmpty'), nSearch = document.getElementById('newsSearch');
    var state = { all: [], cat: 'All', q: '', shown: 12, tag: 'All', hide: false };
    var draw = function(){
      var q = state.q.toLowerCase();
      var list = state.all.filter(function(n){ return (state.cat === 'All' || n.category === state.cat) && (state.tag === 'All' || n.tag === state.tag) && (!state.hide || closingDays(n) === null || closingDays(n) >= 0) && (!q || (n.title + ' ' + n.summary + ' ' + n.source + ' ' + n.tag).toLowerCase().indexOf(q) !== -1); });
      clear(nList);
      list.slice(0, state.shown).forEach(function(n, i){ nList.appendChild(newsCard(n, CAT_TONE[n.category] || TONES[i % TONES.length], true)); });
      nMore.hidden = list.length <= state.shown;
      nEmpty.hidden = list.length > 0; if(!nEmpty.hidden && !state.all.length) failNote(nEmpty, ['siteNews']);
      document.getElementById('newsCount').textContent = list.length ? (list.length + (list.length === 1 ? ' item' : ' items')) : '';
    };
    all('.fchip', newsPage).forEach(function(b){ b.addEventListener('click', function(){ state.cat = b.getAttribute('data-cat'); state.shown = 12; all('.fchip', newsPage).forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); draw(); }); });
    nSearch.addEventListener('input', function(){ state.q = nSearch.value.slice(0, 80); state.shown = 12; draw(); });
    try{ var nc = new URLSearchParams(location.search).get('cat'); if(nc && /^[A-Za-z]{2,12}$/.test(nc)){ var ch = newsPage.querySelector('.fchip[data-cat="' + nc + '"]'); if(ch) ch.click(); } }catch(e){}
    nMore.addEventListener('click', function(){ state.shown += 12; draw(); });
    getNews().then(function(d){
      state.all = cleanNews(d && d.items); document.getElementById('newsLoading').hidden = true;
      var box = document.getElementById('newsTags'), tags = [], seen = Object.create(null), anyClosing = false;
      state.all.forEach(function(n){ if(n.tag && !(n.tag in seen) && tags.length < 12){ seen[n.tag] = 1; tags.push(n.tag); } if(n.closing) anyClosing = true; });
      if(box && (tags.length || anyClosing)){
        if(anyClosing){ var hb = el('button', 'fchip', 'Hide closed'); hb.type = 'button'; hb.setAttribute('aria-pressed', 'false'); hb.addEventListener('click', function(){ state.hide = !state.hide; state.shown = 12; hb.setAttribute('aria-pressed', state.hide ? 'true' : 'false'); draw(); }); box.appendChild(hb); }
        if(tags.length){
          ['All'].concat(tags).forEach(function(tg){
            var b = el('button', 'fchip tagchip', tg === 'All' ? 'All tags' : tg); b.type = 'button'; b.setAttribute('data-tag', tg); b.setAttribute('aria-pressed', state.tag === tg ? 'true' : 'false');
            b.addEventListener('click', function(){ state.tag = tg; state.shown = 12; all('.tagchip', box).forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); draw(); });
            box.appendChild(b);
          });
        }
        box.hidden = false;
      }
      draw();
    });
  }

  /* ---------- links directory (your Site Links tab, or the built-in list) ---------- */
  var linksP = null;
  function cleanLinks(list){
    var out = [], cats = {}, nCats = 0;
    (Array.isArray(list) ? list : []).slice(0, 300).forEach(function(it){
      if(!it || typeof it !== 'object') return;
      var title = txt(it.title, 100), link = https(it.link); if(!title || !link) return;
      var cat = txt(it.category, 40) || 'Links', key = cat.toLowerCase();
      if(!Object.prototype.hasOwnProperty.call(cats, key)){ if(nCats >= 40) return; cats[key] = nCats++; }
      out.push({ category: cat, title: title, link: link, note: txt(it.note, 160) });
    });
    return out;
  }
  function getLinks(){
    if(!linksP) linksP = getJSON('siteLinks').then(function(d){ var c = cleanLinks(d && d.links); return c.length ? c : DEFAULT_LINKS.slice(); });
    return linksP;
  }
  function groupBy(list){
    var groups = [], idx = {};
    list.forEach(function(l){ var k = l.category.toLowerCase(); if(!Object.prototype.hasOwnProperty.call(idx, k)){ idx[k] = groups.length; groups.push({ name: l.category, items: [] }); } groups[idx[k]].items.push(l); });
    return groups;
  }
  function linkCard(l, tone){
    var a = el('a', 'linkcard ' + tone); a.href = l.link; a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.appendChild(el('b', null, l.title));
    if(l.note) a.appendChild(el('span', 'note', l.note));
    a.appendChild(el('span', 'go', 'Visit the official site \u2192'));
    return a;
  }
  function drawGroups(container, list, headingTag){
    clear(container);
    groupBy(list).forEach(function(g, gi){
      var sec = el('div', 'linkgroup');
      sec.appendChild(el(headingTag, null, g.name));
      sec.appendChild(el('p', 'count', g.items.length + (g.items.length === 1 ? ' link' : ' links')));
      var grid = el('div', 'linkgrid');
      g.items.forEach(function(l, i){ grid.appendChild(linkCard(l, TONES[(gi + i) % TONES.length])); });
      sec.appendChild(grid); container.appendChild(sec);
    });
  }
  all('.linksection').forEach(function(box){
    var wanted = (box.getAttribute('data-cats') || '').toLowerCase().split('|').filter(Boolean);
    var inGroup = function(l){ return wanted.indexOf(l.category.toLowerCase()) !== -1; };
    getLinks().then(function(list){ var pick = list.filter(inGroup); if(!pick.length) pick = DEFAULT_LINKS.filter(inGroup); if(pick.length) drawGroups(box, pick, 'h3'); });   /* your tab has none for this page: the built-in ones are used */
  });
  var resPage = document.getElementById('linksPage');
  if(resPage){
    var rBox = document.getElementById('linksBox'), rSearch = document.getElementById('linksSearch'), rEmpty = document.getElementById('linksEmpty'), rAll = [];
    var rDraw = function(){
      var q = rSearch.value.slice(0, 80).toLowerCase();
      var list = rAll.filter(function(l){ return !q || (l.title + ' ' + l.note + ' ' + l.category).toLowerCase().indexOf(q) !== -1; });
      drawGroups(rBox, list, 'h2'); rEmpty.hidden = list.length > 0;
    };
    rSearch.addEventListener('input', rDraw);
    getLinks().then(function(list){ rAll = list; document.getElementById('linksLoading').hidden = true; rDraw(); });
  }

  /* ---------- tools: BMI and due date ---------- */
  var bmiForm = document.getElementById('bmiForm');
  if(bmiForm){
    bmiForm.addEventListener('submit', function(e){
      e.preventDefault();
      var kg = parseFloat(document.getElementById('bmiKg').value), cm = parseFloat(document.getElementById('bmiCm').value), out = document.getElementById('bmiOut');
      clear(out); out.classList.remove('err');
      if(!isFinite(kg) || kg < 2 || kg > 500 || !isFinite(cm) || cm < 50 || cm > 260){ out.classList.add('err'); out.textContent = 'Please enter your weight in kg (2 to 500) and your height in cm (50 to 260).'; return; }
      var m = cm / 100, bmi = kg / (m * m), r = Math.round(bmi * 10) / 10;
      var cat = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal weight' : bmi < 30 ? 'Overweight' : 'Obese';
      var b = el('b', null, 'BMI ' + r.toFixed(1) + ': ' + cat); out.appendChild(b);
      var lo = (18.5 * m * m).toFixed(1), hi = (24.9 * m * m).toFixed(1);
      out.appendChild(el('span', 'small', 'A BMI of 18.5 to 24.9 is the usual healthy range. For your height that is about ' + lo + ' to ' + hi + ' kg.'));
      if(bmi >= 23) out.appendChild(el('span', 'small', 'For South Asian adults, health risks can start from a BMI of about 23. Talk to a health worker about what is right for you.'));
    });
  }
  var eddForm = document.getElementById('eddForm');
  if(eddForm){
    eddForm.addEventListener('submit', function(e){
      e.preventDefault();
      var v = document.getElementById('eddLmp').value, out = document.getElementById('eddOut'); clear(out); out.classList.remove('err');
      var mm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
      if(!mm){ out.classList.add('err'); out.textContent = 'Please choose the first day of the last menstrual period.'; return; }
      var lmp = Date.UTC(+mm[1], +mm[2] - 1, +mm[3]), now = new Date(), today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()), DAY = 86400000;
      if(lmp > today){ out.classList.add('err'); out.textContent = 'That date is in the future. Please check it.'; return; }
      if(today - lmp > 300 * DAY){ out.classList.add('err'); out.textContent = 'That date is more than 300 days ago. Please check it.'; return; }
      var edd = new Date(lmp + 280 * DAY), days = Math.floor((today - lmp) / DAY), w = Math.floor(days / 7), d = days % 7;
      var edText = edd.getUTCDate() + ' ' + MONTHS[edd.getUTCMonth()] + ' ' + edd.getUTCFullYear();
      out.appendChild(el('b', null, 'Estimated due date: ' + edText));
      out.appendChild(el('span', 'small', 'Today she is about ' + w + ' weeks and ' + d + ' days pregnant.'));
      out.appendChild(el('span', 'small', 'This counts 280 days from the first day of the last period and assumes a regular 28-day cycle. A health worker can confirm the date, for example with an ultrasound.'));
    });
  }


  /* ---------- documents library (the "Site Documents" tab): Library page, Loksewa and Licence hubs, Latest updates on Home ---------- */
  function cleanDocs(list){
    var out = [];
    (Array.isArray(list) ? list : []).slice(0, 1000).forEach(function(it){
      if(out.length >= 800 || !it || typeof it !== 'object') return;
      var title = txt(it.title, 160), link = https(it.link); if(!title || !link) return;
      out.push({ title: title, link: link, exam: txt(it.exam, 80), section: txt(it.section, 40) || 'Library', group: txt(it.group, 160), subgroup: txt(it.subgroup, 60), date: isoDate(it.date), note: txt(it.note, 200), access: it.access === 'Premium' ? 'Premium' : 'Free', price: it.extra === 'Yes' ? Math.max(0, Math.min(9999999, parseInt(it.price, 10) || 0)) : 0, offer: it.extra === 'Yes' ? Math.max(0, Math.min(9999999, parseInt(it.offer, 10) || 0)) : 0, offerEnd: it.extra === 'Yes' && /^\d{4}-\d{2}-\d{2}$/.test(String(it.offerEnd || '')) ? String(it.offerEnd) : '', extra: it.extra === 'Yes' ? 'Yes' : 'No', days: Math.max(0, Math.min(3650, parseInt(it.days, 10) || 0)), paper: (it.paper === 'First Paper' || it.paper === 'Second Paper' || it.paper === 'Both Papers') ? it.paper : '', image: /^https:\/\/lh3\.googleusercontent\.com\/d\/[A-Za-z0-9_-]{10,80}$/.test(String(it.image || '')) ? String(it.image) : '' });
    });
    return out;
  }
  var docsP = null;
  /* Library: the remembered list shows at once; when a newer list arrives a line offers to show it (the page is not rebuilt under the reader's fingers) */
  function docsFresh(d){
    try{
      var host = document.getElementById('libLoading'); if(!host) return; host = host.parentNode; if(!host || document.getElementById('libFresh')) return;
      var bar = el('div', 'lib-fresh'); bar.id = 'libFresh'; bar.setAttribute('role', 'status');
      bar.appendChild(document.createTextNode('New documents are available. '));
      var b = el('button', 'btn btn-ghost btn-sm', 'Show them'); b.type = 'button'; b.addEventListener('click', function(){ location.reload(); }); bar.appendChild(b);
      host.insertBefore(bar, host.firstChild);
    }catch(e){}
  }
  /* MY EXAMS (Dec 2026): a student who is signed in sees only the exam(s) of the account: the exam they registered for, or the exams the owner ticked for their Premium. A visitor who is not signed in, and the owner, see everything.
     member.js (website) and the app write the list into hl:myexams. Admin > Features on/off > "Students see only their own exam" switches this off. The server checks every Premium file again. */
  var MYX_MAP = { ha_license: 'hal', bph_license: 'bph' }, MYX_WORDS = [['pho', /\bpho\b|public health officer/i], ['ha', /\bha\b|health assistant/i], ['sn', /staff nurse|\bsn\b|nursing/i], ['ahw', /\bahw\b|auxiliary health worker/i], ['anm', /\banm\b|auxiliary nurse/i]];
  function myExams(){
    try{
      if(!localStorage.getItem('hl:auth') || sessionStorage.getItem('hl:own')) return null;
      var o = JSON.parse(localStorage.getItem('hl:myexams') || 'null'); if(!o || o.o || !o.e || o.e === 'all') return null;
      return String(o.e).split(',').map(function(k){ return MYX_MAP[k] || k; });
    }catch(e){ return null; }
  }
  function docExams(d){
    var one = function(t){ var r = []; if(/health assistant licen[cs]e|\bha[- ]licen[cs]e/i.test(t)) r.push('hal'); if(/bph[- ]licen[cs]e|bachelor.{0,24}public health.{0,24}licen/i.test(t)) r.push('bph'); if(!r.length) MYX_WORDS.forEach(function(x){ if(x[1].test(t)) r.push(x[0]); }); return r; }, out = [];
    if(/^\s*all/i.test(d.exam || '')) return [];
    String(d.exam || '').split(/[,;|]+/).forEach(function(p){ out = out.concat(one(p)); });
    return out.length ? out : one(d.title + ' ' + d.section + ' ' + d.group + ' ' + d.subgroup);
  }
  function getDocs(){
    if(!docsP) docsP = getJSON('siteDocuments', 8000, docsFresh).then(function(d){
      var list = cleanDocs(d && d.docs), mine = myExams(); if(!mine) return list;
      return Promise.race([getPremCfg(), new Promise(function(r){ setTimeout(function(){ r({}); }, 3000); })]).then(function(c){
        if(/(^|[,;\s])only_my_exam([,;\s]|$)/.test(String((c && c.features_off) || ''))) return list;
        docsMine = mine; return list.filter(function(x){ var ks = docExams(x); return !ks.length || ks.some(function(k){ return mine.indexOf(k) !== -1; }); });
      });
    });
    return docsP;
  }
  var docsMine = null;
  /* ---------- Library PDF viewer: a Drive PDF opens IN the page (no download button), and its card shows the first page ---------- */
  var DRIVE_ID_RE = /drive\.google\.com\/(?:file\/(?:u\/\d+\/)?d|open\?[^#]*\bid=|uc\?[^#]*\bid=)\/?([A-Za-z0-9_-]{15,80})/;
  function driveIdOf(link){ var m = String(link || '').match(DRIVE_ID_RE); return m ? m[1] : ''; }
  function rawGet(qs, ms){
    return new Promise(function(resolve){
      try{ var c = new AbortController(), t = setTimeout(function(){ c.abort(); }, ms || 20000);
        fetch(SITE.api + '?' + qs, { signal: c.signal }).then(function(r){ return r.json(); }).then(function(d){ clearTimeout(t); resolve(d); }).catch(function(){ clearTimeout(t); resolve(null); });
      }catch(e){ resolve(null); }
    });
  }
  function rawPost(payload, ms){
    return new Promise(function(resolve){
      try{ var c = new AbortController(), t = setTimeout(function(){ c.abort(); }, ms || 60000);
        fetch(SITE.api, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(payload), signal: c.signal }).then(function(r){ return r.json(); }).then(function(d){ clearTimeout(t); resolve(d); }).catch(function(){ clearTimeout(t); resolve(null); });
      }catch(e){ resolve(null); }
    });
  }
  function authToken(){   // the sign-in program loads only when a Premium document needs it; no token = '' (the backend then asks to sign in)
    var ready = window.HLAuth ? Promise.resolve(window.HLAuth) : new Promise(function(res){ var sc = document.createElement('script'); sc.src = 'auth.js'; sc.onload = function(){ res(window.HLAuth || null); }; sc.onerror = function(){ res(null); }; document.head.appendChild(sc); });
    return ready.then(function(a){ return a && a.token ? Promise.resolve(a.token()).then(function(t){ return t || ''; }, function(){ return ''; }) : ''; }, function(){ return ''; });
  }
  var premCfg = null;
  function getPremCfg(){ if(!premCfg) premCfg = rawGet('action=appSettings', 15000).then(function(d){ return (d && d.settings && typeof d.settings === 'object') ? d.settings : (d || {}); }); return premCfg; }
  var thumbQ = [], thumbBusy = 0, THC = 'hl_thumbcache_v1';
  /* first-page pictures are kept on this device for 7 days (max 40), so the Library and Home fill at once the next time */
  function thcGet(k){ try{ var m = JSON.parse(localStorage.getItem(THC) || '{}'), e = m[k]; if(e && e.u && Date.now() - e.t < 7 * 864e5) return e.u; }catch(x){} return ''; }
  function thcSet(k, u){ try{ if(!u || u.length > 70000) return; var m = JSON.parse(localStorage.getItem(THC) || '{}'); m[k] = { t: Date.now(), u: u }; var ks = Object.keys(m); if(ks.length > 40) ks.sort(function(a, b){ return m[a].t - m[b].t; }).slice(0, ks.length - 40).forEach(function(x){ delete m[x]; }); localStorage.setItem(THC, JSON.stringify(m)); }catch(x){} }
  function thumbNext(){
    while(thumbBusy < 4 && thumbQ.length){
      var job = thumbQ.shift(); thumbBusy++;
      rawGet('action=siteDocThumb&fid=' + encodeURIComponent(job.fid), 25000).then(function(d){
        if(d && d.ok && /^image\/(png|jpeg)$/.test(d.mime || '') && /^[A-Za-z0-9+\/=]+$/.test(d.data || '')) { var du = 'data:' + d.mime + ';base64,' + d.data; job.img.src = du; thcSet(job.fid, du); } else if(!job.box.classList.contains('dthumb')) job.box.classList.add('nothumb');   /* a Library card keeps its cover box (with the shelf name), so all cards stay the same size */
      }).then(function(){ thumbBusy--; thumbNext(); }, function(){ thumbBusy--; thumbNext(); });
    }
  }
  var thumbIO = null;
  function watchThumb(box, img, fid, now){
    var cu = thcGet(fid); if(cu){ img.src = cu; return; }
    var go = function(){ thumbQ.push({ box: box, img: img, fid: fid }); thumbNext(); };
    if(now){ go(); return; }   /* Home slider: start every picture at once, in order, instead of waiting until its card slides into view */
    if(!('IntersectionObserver' in window)){ go(); return; }
    if(!thumbIO) thumbIO = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ thumbIO.unobserve(e.target); e.target.__go(); } }); }, { rootMargin: '700px 0px' });
    box.__go = go; thumbIO.observe(box);
  }
  var viewer = null, VS = { doc: null, page: 1, zoom: 1, token: 0, busy: false };
  function pdfLib(){
    if(window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    return import('./hl-pdfjs.mjs').then(function(m){ m.GlobalWorkerOptions.workerSrc = new URL('hl-pdfjs-worker.mjs', location.href).href; window.pdfjsLib = m; return m; });
  }
  var srcP = null;
  function srcLib(){ if(window.HLDocSrc) return Promise.resolve(window.HLDocSrc); if(!srcP) srcP = new Promise(function(res, rej){ var sc = document.createElement('script'); sc.src = 'docsrc.js'; sc.onload = function(){ res(window.HLDocSrc); }; sc.onerror = function(){ srcP = null; rej(new Error('net')); }; document.head.appendChild(sc); }); return srcP; }   /* a document in pieces: page 1 first (the same file as in the app) */
  function b64Bytes(b64){ var bin = atob(b64), n = bin.length, u = new Uint8Array(n); for(var i = 0; i < n; i++) u[i] = bin.charCodeAt(i); return u; }
  /* ---------- the reader: every page in one scrolling column (drawn only near the screen), one compact toolbar ---------- */
  function buildViewer(){
    if(viewer) return viewer;
    var root = el('div', 'dvw'); root.id = 'hlDocView'; root.hidden = true; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Document viewer');
    var bar = el('div', 'dvw-bar'), title = el('div', 'dvw-title', ''), close = el('button', 'dvw-x', 'Close'); close.type = 'button'; bar.appendChild(title); var vcp = copyBtn(function(){ return docLink(VS.fid); }, 'dvw-x dvw-copy', 'Copy link'); bar.appendChild(vcp); bar.appendChild(close);
    var mk = function(label, cls, aria){ var b = el('button', 'dvw-b' + (cls ? ' ' + cls : ''), label); b.type = 'button'; if(aria) b.setAttribute('aria-label', aria); return b; };
    var tools = el('div', 'dvw-tools'); tools.setAttribute('role', 'toolbar'); tools.setAttribute('aria-label', 'Reader features');
    var bSearch = mk('Search'), bText = mk('Text view'), zo = mk('\u2212', 'dvw-ic', 'Zoom out'), zv = el('span', 'dvw-zv', '100%'), zi = mk('+', 'dvw-ic', 'Zoom in'), bFit = mk('Fit width');
    var pnum = el('input', 'dvw-pn'); pnum.type = 'text'; pnum.setAttribute('inputmode', 'numeric'); pnum.maxLength = 5; pnum.setAttribute('aria-label', 'Page number'); var pof = el('span', 'dvw-of', '');
    var hl = mk('Highlighter'), col = mk('Yellow', 'dvw-col'), un = mk('Undo'), clr = mk('Clear page'), bTheme = mk('Theme: Light'), bFull = mk('Full screen'), dl = mk('Download'); dl.hidden = true; hl.setAttribute('aria-pressed', 'false');
    [pnum, pof, zo, zv, zi, bFit, bSearch, bText, hl, col, un, clr, bTheme, bFull, dl].forEach(function(x){ tools.appendChild(x); });
    var sr = el('div', 'dvw-sr'); sr.hidden = true; var inp = el('input', 'dvw-q'); inp.type = 'search'; inp.maxLength = 80; inp.placeholder = 'Find a word or phrase'; inp.setAttribute('aria-label', 'Find in this document');
    var bGo = mk('Find'), bP = mk('Previous match'), bN = mk('Next match'), bX = mk('Clear'), cnt = el('span', 'dvw-n', ''); cnt.setAttribute('aria-live', 'polite');
    [inp, bGo, bP, bN, bX, cnt].forEach(function(x){ sr.appendChild(x); });
    var stage = el('div', 'dvw-stage'); stage.tabIndex = 0; var msg = el('p', 'dvw-msg', ''); msg.setAttribute('aria-live', 'polite');
    var wall = el('div', 'dvw-wall'); wall.hidden = true; var pages = el('div', 'dvw-pages');
    var tp = el('div', 'dvw-text'); tp.hidden = true; var th = el('div', 'dvw-thead'), tprev = mk('Previous page'), tnext = mk('Next page'), tlab = el('span', 'dvw-n', ''), tbody = el('div', 'dvw-tbody'); [tprev, tlab, tnext].forEach(function(x){ th.appendChild(x); }); tp.appendChild(th); tp.appendChild(tbody);
    var note = el('div', 'dvw-net', ''); note.hidden = true; note.setAttribute('role', 'status');
    stage.appendChild(msg); stage.appendChild(wall); stage.appendChild(pages); stage.appendChild(tp);
    root.appendChild(bar); root.appendChild(tools); root.appendChild(sr); root.appendChild(note); root.appendChild(stage); document.body.appendChild(root);
    viewer = { note: note, root: root, title: title, tools: tools, sr: sr, stage: stage, msg: msg, wall: wall, pages: pages, tpanel: tp, tbody: tbody, tlab: tlab, dl: dl, hl: hl, col: col, un: un, clr: clr, bSearch: bSearch, bText: bText, bTheme: bTheme, bFit: bFit, bFull: bFull, zv: zv, pnum: pnum, pof: pof, srCount: cnt, inp: inp };
    var COLS = [['Yellow', '#FACC15'], ['Green', '#4ADE80'], ['Pink', '#F472B6'], ['Blue', '#38BDF8']]; VS.cols = COLS; VS.ci = 0; VS.stok = 0; col.style.borderColor = COLS[0][1];
    hl.addEventListener('click', function(){ VS.hlOn = !VS.hlOn; hl.setAttribute('aria-pressed', VS.hlOn ? 'true' : 'false'); hl.classList.toggle('on', VS.hlOn); pages.classList.toggle('hl-on', VS.hlOn); });
    col.addEventListener('click', function(){ VS.ci = ((VS.ci || 0) + 1) % COLS.length; col.textContent = COLS[VS.ci][0]; col.style.borderColor = COLS[VS.ci][1]; });
    un.addEventListener('click', function(){ var p = VS.lastInk || VS.page, a = VS.marks && VS.marks[p]; if(a && a.length){ a.pop(); hlSave(); hlDraw(p); } });
    clr.addEventListener('click', function(){ var p = VS.page; if(VS.marks && VS.marks[p] && VS.marks[p].length){ VS.marks[p] = []; hlSave(); hlDraw(p); } });
    var cur = null, curP = 0, ovOf = function(p){ return VS.els && VS.els[p] ? VS.els[p].querySelector('.dvw-ov') : null; };
    var pos = function(e, ov){ var r = ov.getBoundingClientRect(); return [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))]; };
    pages.addEventListener('pointerdown', function(e){
      var ov = e.target; if(!VS.hlOn || !ov || !ov.classList || !ov.classList.contains('dvw-ov')) return; e.preventDefault(); try{ ov.setPointerCapture(e.pointerId); }catch(x){}
      curP = parseInt(ov.parentNode.getAttribute('data-p'), 10); if(!VS.marks) VS.marks = {}; cur = { c: VS.cols[VS.ci][1], p: [pos(e, ov)] }; (VS.marks[curP] || (VS.marks[curP] = [])).push(cur); VS.lastInk = curP; hlDraw(curP);
    });
    pages.addEventListener('pointermove', function(e){ if(!cur) return; var ov = ovOf(curP); if(!ov) return; e.preventDefault(); var q = pos(e, ov), l = cur.p[cur.p.length - 1]; if(Math.abs(q[0] - l[0]) + Math.abs(q[1] - l[1]) > 0.002 && cur.p.length < 3000){ cur.p.push(q); hlDraw(curP); } });
    var endStroke = function(){ if(cur){ cur = null; hlSave(); } }; pages.addEventListener('pointerup', endStroke); pages.addEventListener('pointercancel', endStroke);
    var noMenu = function(e){ e.preventDefault(); }; root.addEventListener('contextmenu', noMenu); root.addEventListener('dragstart', noMenu);
    close.addEventListener('click', closeViewer);
    dl.addEventListener('click', function(){ if(!VS.canDl || dl.disabled) return; var name = String(VS.name || 'document').replace(/[^A-Za-z0-9 _.-]+/g, '').slice(0, 80) + '.pdf'; dl.disabled = true; dl.textContent = 'Preparing\u2026';
      (VS.bytes ? Promise.resolve(VS.bytes) : VS.src.all()).then(function(b){ var u = URL.createObjectURL(new Blob([b], { type: 'application/pdf' })), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(u); }, 4000); }).catch(function(){ vMsg(''); netNote('slow'); }).then(function(){ dl.disabled = false; dl.textContent = 'Download'; }); });
    zo.addEventListener('click', function(){ setZoom(VS.zoom - 0.25); }); zi.addEventListener('click', function(){ setZoom(VS.zoom + 0.25); }); bFit.addEventListener('click', function(){ setZoom(1); try{ stage.scrollLeft = 0; }catch(e){} });
    srcLib().then(function(h){ h.fingers(stage, pages, { on: function(){ return !!VS.doc && !VS.hlOn && !VS.textOn; }, zoom: function(){ return VS.zoom; }, set: function(z, x, y){ setZoom(z, [x, y], true); } }); }).catch(function(){}); window.addEventListener('online', function(){ if(!root.hidden && VS.src) VS.src.wake(); });
    var jump = function(){ var n = parseInt(pnum.value, 10); if(isFinite(n)) goPage(n); else pnum.value = VS.page; }; pnum.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); jump(); pnum.blur(); } }); pnum.addEventListener('change', jump); pnum.addEventListener('focus', function(){ try{ pnum.select(); }catch(e){} });
    bFull.addEventListener('click', function(){ try{ if(document.fullscreenElement) document.exitFullscreen(); else if(root.requestFullscreen) root.requestFullscreen(); }catch(e){} });
    var tick = 0; stage.addEventListener('scroll', function(){ if(tick) return; tick = requestAnimationFrame(function(){ tick = 0; trackPage(); }); }, { passive: true });
    var rz = 0; function refit(){ if(root.hidden || !VS.doc) return; clearTimeout(rz); rz = setTimeout(function(){ var w = stage.clientWidth; if(w && w === VS.lastW) return; VS.lastW = w; layoutPages(true); }, 150); }
    window.addEventListener('resize', refit); window.addEventListener('orientationchange', refit); try{ if(window.ResizeObserver) new ResizeObserver(refit).observe(stage); }catch(e){}   /* screen turned, window resized or browser zoom changed: the pages fit again by themselves */
    tprev.addEventListener('click', function(){ if(VS.page > 1){ VS.page--; showPageNo(); textRender(); } }); tnext.addEventListener('click', function(){ if(VS.doc && VS.page < VS.doc.numPages){ VS.page++; showPageNo(); textRender(); } });
    /* search, text view, theme */
    bSearch.addEventListener('click', function(){ sr.hidden = !sr.hidden; bSearch.setAttribute('aria-pressed', sr.hidden ? 'false' : 'true'); bSearch.classList.toggle('on', !sr.hidden); if(!sr.hidden) inp.focus(); else { VS.stok++; srClear(); } });
    var run = function(){ srRun(inp.value); };
    bGo.addEventListener('click', run); inp.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); if(VS.q === inp.value.trim() && VS.matches && VS.matches.length) srGo(e.shiftKey ? -1 : 1); else run(); } });
    bN.addEventListener('click', function(){ srGo(1); }); bP.addEventListener('click', function(){ srGo(-1); });
    bX.addEventListener('click', function(){ VS.stok++; inp.value = ''; srClear(); inp.focus(); });
    bText.addEventListener('click', function(){ VS.textOn = !VS.textOn; bText.setAttribute('aria-pressed', VS.textOn ? 'true' : 'false'); bText.classList.toggle('on', VS.textOn); tp.hidden = !VS.textOn; pages.hidden = VS.textOn; if(VS.textOn) textRender(); else { var p = VS.page; setTimeout(function(){ goPage(p); }, 0); } });
    bTheme.addEventListener('click', function(){ VS.th = ((VS.th || 0) + 1) % THEMES.length; applyTheme(); });
    try{ VS.th = parseInt(localStorage.getItem('hl:dvw:theme'), 10) || 0; if(VS.th < 0 || VS.th > 2) VS.th = 0; }catch(e){ VS.th = 0; } applyTheme();
    document.addEventListener('keydown', function(e){
      if(root.hidden) return; var inField = e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName);
      if(e.key === 'Escape'){ if(!document.fullscreenElement) closeViewer(); }
      else if((e.ctrlKey || e.metaKey) && /^[fF]$/.test(e.key) && !bSearch.hidden){ e.preventDefault(); if(sr.hidden) bSearch.click(); else inp.focus(); }
      else if((e.ctrlKey || e.metaKey) && /^[spSP]$/.test(e.key)) e.preventDefault();
      else if(!inField && e.key === '/' && !bSearch.hidden){ e.preventDefault(); if(sr.hidden) bSearch.click(); else inp.focus(); }
      else if(!inField && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && VS.doc){ goPage(VS.page + (e.key === 'ArrowRight' ? 1 : -1)); }
    });
    return viewer;
  }
  function viewerReset(d){
    var v = viewer; v.title.textContent = d.title; v.wall.hidden = true; v.pages.hidden = false; v.tools.hidden = false; v.tpanel.hidden = true; clear(v.pages); VS.els = null; VS.ps = null; VS.ratio = 0; v.note.hidden = true; if(VS.src){ VS.src.sleep(); VS.src = null; }
    VS.tx = {}; VS.textOn = false; VS.stok++; VS.matches = []; VS.mi = -1; VS.q = ''; v.srCount.textContent = ''; v.inp.value = ''; v.sr.hidden = true; v.bSearch.classList.remove('on'); v.bSearch.setAttribute('aria-pressed', 'false'); v.bText.classList.remove('on'); v.bText.setAttribute('aria-pressed', 'false');
    v.hl.classList.remove('on'); v.hl.setAttribute('aria-pressed', 'false'); v.pages.classList.remove('hl-on'); v.dl.hidden = true; v.pnum.value = ''; v.pof.textContent = ''; v.zv.textContent = '100%';
    VS.bytes = null; VS.canDl = false; VS.name = d.title; applyFeatureSwitches(); v.root.hidden = false; document.body.classList.add('dvw-open'); vMsg('Opening the document\u2026');
  }
  /* highlighter: strokes are kept per page as positions 0-1 of the page, so they stay in place at any zoom; saved on this device only */
  function hlKey(){ return 'hl:hl:' + VS.fid; }
  function hlSave(){ try{ var o = {}; Object.keys(VS.marks || {}).forEach(function(k){ if(VS.marks[k].length) o[k] = VS.marks[k]; }); var t = JSON.stringify(o); if(t.length < 400000) localStorage.setItem(hlKey(), t); }catch(e){} }
  function hlLoad(){ VS.marks = {}; try{ var o = JSON.parse(localStorage.getItem(hlKey()) || '{}'); Object.keys(o).forEach(function(k){ if(Array.isArray(o[k])) VS.marks[k] = o[k].filter(function(st){ return st && /^#[0-9A-Fa-f]{6}$/.test(st.c) && Array.isArray(st.p); }); }); }catch(e){} }
  function hlDraw(p){
    var div = VS.els && VS.els[p]; if(!div) return; var cv = div.firstChild, ov = div.querySelector('.dvw-ov'); if(!ov) return;
    if(ov.width !== cv.width || ov.height !== cv.height){ ov.width = cv.width; ov.height = cv.height; }
    var c = ov.getContext('2d'); c.clearRect(0, 0, ov.width, ov.height); c.lineCap = 'round'; c.lineJoin = 'round'; c.globalAlpha = 0.38; c.lineWidth = Math.max(8, ov.width * 0.028);
    (VS.marks && VS.marks[p] || []).forEach(function(st){ if(!st.p.length) return; c.strokeStyle = st.c; c.beginPath(); c.moveTo(st.p[0][0] * ov.width, st.p[0][1] * ov.height); if(st.p.length === 1) c.lineTo(st.p[0][0] * ov.width + 0.1, st.p[0][1] * ov.height); for(var i = 1; i < st.p.length; i++) c.lineTo(st.p[i][0] * ov.width, st.p[i][1] * ov.height); c.stroke(); });
  }
  function netNote(c, d, fid){
    var n = viewer.note; n.hidden = !c; n.textContent = c === 'slow' ? 'Internet is slow or off. Trying again\u2026' : c === 'changed' ? 'This document was updated. Please close it and open it again.' : c ? 'The next pages could not be loaded. Please close the document and open it again.' : '';
    if(c && c !== 'slow'){ delete PC['f:' + fid]; try{ caches.open(DOCS_CACHE).then(function(x){ x.delete('/hl-doc/f:' + fid); }); }catch(e){} }
  }
  function vMsg(t){ viewer.msg.textContent = t || ''; viewer.msg.hidden = !t; }
  function closeViewer(){
    if(!viewer) return; VS.token++; if(VS.src){ VS.src.sleep(); VS.src = null; } viewer.note.hidden = true; viewer.root.hidden = true; document.body.classList.remove('dvw-open'); try{ if(document.fullscreenElement) document.exitFullscreen(); }catch(e){}
    try{ if(VS.io) VS.io.disconnect(); }catch(e){} VS.io = null; try{ if(VS.doc) VS.doc.destroy(); }catch(e){} VS.doc = null; clear(viewer.pages); VS.els = null; VS.ps = null;
    if(VS.opener && VS.opener.focus) try{ VS.opener.focus(); }catch(e){}
  }
  function showPageNo(){ var v = viewer; if(document.activeElement !== v.pnum) v.pnum.value = VS.page; v.tlab.textContent = 'Page ' + VS.page + ' of ' + (VS.doc ? VS.doc.numPages : ''); }
  function pageW(){ var sw = viewer.stage.clientWidth, dw = document.documentElement.clientWidth || sw; return Math.max(240, Math.min(Math.min(sw, dw) - 16, 1100)) * VS.zoom; }   /* fit = the real width of the screen, never wider */
  function layoutPages(keep, at){
    var v = viewer, doc = VS.doc; if(!doc) return; var n = doc.numPages, H = window.HLDocSrc, an = null;
    if(keep && VS.els && VS.els.length === n + 1 && !VS.textOn) an = H.anchor(v.stage, VS.els, VS.page, at ? at[0] : v.stage.clientWidth / 2, at ? at[1] : 8);
    if(!VS.els || VS.els.length !== n + 1){
      clear(v.pages); VS.els = [null]; VS.ps = [null];
      for(var i = 1; i <= n; i++){ var d = el('div', 'dvw-pg'); d.setAttribute('data-p', i); var cv = document.createElement('canvas'); cv.className = 'dvw-cv'; var sv = document.createElement('canvas'); sv.className = 'dvw-sv'; var ov = document.createElement('canvas'); ov.className = 'dvw-ov'; d.appendChild(cv); d.appendChild(sv); d.appendChild(ov); if(i === 1 && VS.pre){ var im = document.createElement('img'); im.className = 'dvw-pre'; im.alt = ''; im.src = VS.pre; d.appendChild(im); } v.pages.appendChild(d); VS.els.push(d); VS.ps.push({ rt: 0, done: false, w: 0, ratio: 0 }); }
    }
    var w = Math.floor(pageW());
    for(var j = 1; j <= n; j++){ var p = VS.ps[j]; VS.els[j].style.width = w + 'px'; VS.els[j].style.height = Math.floor(w * (p.ratio || VS.ratio || 1.414)) + 'px'; }
    v.zv.textContent = Math.round(VS.zoom * 100) + '%'; try{ showPageNo(); }catch(e){}
    if(an) H.restore(v.stage, VS.els, an);
    try{ if(VS.io) VS.io.disconnect(); }catch(e){}
    VS.io = new IntersectionObserver(function(es){ es.forEach(function(en){ var i = parseInt(en.target.getAttribute('data-p'), 10), p = VS.ps && VS.ps[i]; if(!p) return; clearTimeout(p.wait); p.near = en.isIntersecting; if(!p.near) releasePage(i); else if(VS.first) p.wait = setTimeout(function(){ renderPage(i); }, 90); else if(i === VS.page) renderPage(i); }); }, { root: v.stage, rootMargin: '900px 0px' });
    for(var k = 1; k <= n; k++) VS.io.observe(VS.els[k]);
  }
  function firstDone(i){ if(VS.first) return; VS.first = true; vMsg(''); VS.ps.forEach(function(q, k){ if(q && q.near && k !== i) renderPage(k); }); ahead(); }   /* page 1 (or the page read last) first, then its neighbours */
  function ahead(){   /* the next pages come quietly while the student reads (not on a "save data" or 2G connection) */
    if(!VS.src || !VS.doc || !VS.first) return; try{ var c = navigator.connection; if(c && (c.saveData || /2g/.test(c.effectiveType || ''))) return; }catch(e){}
    var z = VS.src.size / VS.doc.numPages; VS.src.ahead(z * (VS.page - 2), z * (VS.page + 6) + 262144);
  }
  function renderPage(i){
    var ps = VS.ps && VS.ps[i], div = VS.els && VS.els[i], doc = VS.doc; if(!ps || !div || !doc) return; var w = Math.floor(pageW()); if(ps.done && ps.w === w) return; var rt = ++ps.rt; try{ if(ps.task) ps.task.cancel(); }catch(e){}
    var mine = function(){ return doc === VS.doc && rt === ps.rt; };
    doc.getPage(i).then(function(pg){
      if(!mine()) return;
      var base = pg.getViewport({ scale: 1 }), ratio = base.height / base.width, st = viewer.stage; if(!VS.ratio){ VS.ratio = ratio; for(var k = 1; k < VS.els.length; k++) if(!VS.ps[k].ratio) VS.els[k].style.height = Math.floor(w * ratio) + 'px'; }
      var was = div.offsetHeight, h = Math.floor(w * ratio); ps.ratio = ratio; if(h !== was){ var up = div.getBoundingClientRect().bottom <= st.getBoundingClientRect().top; div.style.height = h + 'px'; if(up) st.scrollTop += h - was; }
      var vp = pg.getViewport({ scale: w / base.width * window.HLDocSrc.sharp(w, h) }), cv = document.createElement('canvas'); cv.className = 'dvw-cv'; cv.width = Math.floor(vp.width); cv.height = Math.floor(vp.height);
      ps.task = pg.render({ canvasContext: cv.getContext('2d'), viewport: vp });
      return ps.task.promise.then(function(){ if(!mine()) return; ps.task = null; ps.done = true; ps.w = w; ps.vp = vp; div.replaceChild(cv, div.firstChild); var pr = div.querySelector('.dvw-pre'); if(pr) div.removeChild(pr); div.classList.add('ok'); firstDone(i); hlDraw(i); if(VS.matches && VS.matches.length) ptxt(i).then(function(){ if(mine()) srDrawPage(i); }); });
    }).catch(function(e){ if(!mine() || (e && e.name === 'RenderingCancelledException')) return; div.setAttribute('data-bad', '1'); firstDone(i); });
  }
  function releasePage(i){
    var ps = VS.ps && VS.ps[i], div = VS.els && VS.els[i]; if(!ps || !div) return; ps.rt++; try{ if(ps.task) ps.task.cancel(); }catch(e){} ps.task = null; if(!ps.done) return; ps.done = false; div.classList.remove('ok');
    Array.prototype.forEach.call(div.querySelectorAll('canvas'), function(c){ c.width = 1; c.height = 1; });
  }
  function trackPage(){
    var v = viewer; if(!VS.els || VS.textOn) return; var s = v.stage.getBoundingClientRect(), mid = s.top + s.height * 0.35, f = VS.els.length - 1;
    for(var i = 1; i < VS.els.length; i++){ if(VS.els[i].getBoundingClientRect().bottom > mid){ f = i; break; } }
    if(f !== VS.page){ VS.page = f; showPageNo(); ahead(); try{ localStorage.setItem('hl:pg:' + VS.fid, String(f)); }catch(e){} }
  }
  function goPage(n){
    if(!VS.doc || !VS.els) return; n = Math.max(1, Math.min(VS.doc.numPages, n)); VS.page = n; showPageNo(); ahead();
    if(VS.textOn){ textRender(); return; }
    var r = VS.els[n].getBoundingClientRect(), s = viewer.stage.getBoundingClientRect(); viewer.stage.scrollTop += r.top - s.top - 6;
  }
  function setZoom(z, at, free){ var nz = Math.max(0.6, Math.min(4, free ? Math.round(z * 20) / 20 : Math.round(z * 4) / 4)); if(nz === VS.zoom || !VS.doc) return; VS.zoom = nz; layoutPages(true, at || [viewer.stage.clientWidth / 2, viewer.stage.clientHeight / 2]); }
  /* ---------- reader features: text search, text view, theme (each can be switched off from App Settings) ---------- */
  function ptxt(n){
    if(!VS.tx) VS.tx = {};
    if(VS.tx[n]) return Promise.resolve(VS.tx[n]);
    var doc = VS.doc; return doc.getPage(n).then(function(pg){ return pg.getTextContent(); }).then(function(tc){
      var items = [], str = '', starts = [];
      (tc.items || []).forEach(function(it){ if(typeof it.str !== 'string') return; starts.push(str.length); items.push(it); str += it.str + (it.hasEOL ? ' ' : ''); });
      return (VS.tx[n] = { items: items, str: str, starts: starts, low: str.toLowerCase() });
    });
  }
  function srDrawPage(i){
    var div = VS.els && VS.els[i], ps = VS.ps && VS.ps[i]; if(!div || !ps || !ps.done || !ps.vp) return; var sv = div.querySelector('.dvw-sv'), cv = div.firstChild;
    if(sv.width !== cv.width || sv.height !== cv.height){ sv.width = cv.width; sv.height = cv.height; } var c = sv.getContext('2d'); c.clearRect(0, 0, sv.width, sv.height);
    var pd = VS.tx && VS.tx[i]; if(!pd || !VS.matches || !VS.matches.length) return; var firstY = null;
    VS.matches.forEach(function(m, mi){
      if(m.p !== i) return; var curM = mi === VS.mi; c.fillStyle = curM ? 'rgba(249,115,22,.55)' : 'rgba(250,204,21,.5)';
      pd.items.forEach(function(it, k){
        var st = pd.starts[k], en = st + it.str.length; if(en <= m.s || st >= m.e || !it.str.length) return;
        var tr = it.transform, h = it.height || Math.hypot(tr[2], tr[3]) || 10, a = Math.max(m.s, st) - st, b = Math.min(m.e, en) - st, w = it.width || 0;
        var r = ps.vp.convertToViewportRectangle([tr[4] + w * a / it.str.length, tr[5] - h * 0.2, tr[4] + w * b / it.str.length, tr[5] + h * 0.85]);
        c.fillRect(Math.min(r[0], r[2]), Math.min(r[1], r[3]), Math.abs(r[2] - r[0]), Math.abs(r[3] - r[1])); if(curM && firstY === null) firstY = Math.min(r[1], r[3]) / ps.vp.height;
      });
    });
    if(VS.scrollTo && VS.scrollTo === i && firstY !== null){ VS.scrollTo = 0; var s = viewer.stage.getBoundingClientRect(), r2 = div.getBoundingClientRect(); viewer.stage.scrollTop += (r2.top - s.top) + firstY * r2.height - s.height * 0.3; }
  }
  function srDrawAll(){ if(!VS.els) return; for(var i = 1; i < VS.els.length; i++) if(VS.ps[i].done) srDrawPage(i); }
  function srClear(){ VS.matches = []; VS.mi = -1; VS.q = ''; if(viewer){ viewer.srCount.textContent = ''; if(VS.els) for(var i = 1; i < VS.els.length; i++){ var sv = VS.els[i].querySelector('.dvw-sv'); sv.getContext('2d').clearRect(0, 0, sv.width, sv.height); } } }
  function srGo(d){
    if(!VS.matches || !VS.matches.length) return; VS.mi = (VS.mi + d + VS.matches.length) % VS.matches.length; viewer.srCount.textContent = (VS.mi + 1) + ' of ' + VS.matches.length;
    var m = VS.matches[VS.mi]; VS.scrollTo = m.p; if(VS.textOn){ VS.page = m.p; showPageNo(); textRender(); return; } goPage(m.p); srDrawAll();
  }
  function srRun(q){
    q = String(q || '').trim().slice(0, 80); var v = viewer; srClear(); if(!q || !VS.doc) return; VS.q = q; var low = q.toLowerCase(), tokn = ++VS.stok, n = VS.doc.numPages, out = [], p = 0, noText = 0;
    var step = function(){
      if(tokn !== VS.stok) return;
      if(p >= n){ VS.matches = out; VS.mi = -1; if(!out.length){ v.srCount.textContent = noText === n ? 'This PDF has no searchable text (it is a scan).' : 'No match'; return; } srGo(1); return; }
      p++; v.srCount.textContent = 'Searching page ' + p + ' of ' + n + '\u2026';
      ptxt(p).then(function(pd){ if(!pd.str.trim()) noText++; var at = 0, i; while(out.length < 500 && (i = pd.low.indexOf(low, at)) !== -1){ out.push({ p: p, s: i, e: i + low.length }); at = i + Math.max(1, low.length); } step(); }, function(){ step(); });
    };
    step();
  }
  function textRender(){
    var v = viewer; if(!VS.textOn || !VS.doc) return; var n = VS.page; v.tlab.textContent = 'Page ' + n + ' of ' + VS.doc.numPages; clear(v.tbody);
    ptxt(n).then(function(pd){
      if(!VS.textOn || VS.page !== n) return; clear(v.tbody);
      if(!pd.str.trim()){ v.tbody.appendChild(el('p', 'dvw-note', 'This page has no text that can be shown (it is a picture or scan). Switch back to the page view.')); return; }
      var paras = [], cur = '';
      pd.items.forEach(function(it){ cur += it.str; if(it.hasEOL){ cur += ' '; if(/[.?!:;\u0964]\s*$/.test(cur) && cur.length > 40){ paras.push(cur.trim()); cur = ''; } } });
      if(cur.trim()) paras.push(cur.trim());
      paras.forEach(function(t){ v.tbody.appendChild(el('p', null, t.replace(/\s+/g, ' '))); }); v.stage.scrollTop = 0;
    });
  }
  var THEMES = [['Light', ''], ['Sepia', 'th-sepia'], ['Dark', 'th-dark']];
  function applyTheme(){ var v = viewer, t = THEMES[VS.th || 0]; v.root.classList.remove('th-sepia', 'th-dark'); if(t[1]) v.root.classList.add(t[1]); v.bTheme.textContent = 'Theme: ' + t[0]; try{ localStorage.setItem('hl:dvw:theme', String(VS.th || 0)); }catch(e){} }
  function applyFeatureSwitches(){   // Admin: App Settings reader_search / reader_textview / reader_highlighter / reader_theme = No hides that feature
    var v = viewer; getPremCfg().then(function(c){
      var off = function(k){ return /^(no|off|false|0)$/i.test(String(c && c[k] || '').trim()); };
      v.bSearch.hidden = off('reader_search'); if(v.bSearch.hidden) v.sr.hidden = true; v.bText.hidden = off('reader_textview'); v.bTheme.hidden = off('reader_theme');
      var h = off('reader_highlighter'); [v.hl, v.col, v.un, v.clr].forEach(function(b){ b.hidden = h; });
    });
  }
  /* THE PREMIUM SHEET (paybox.js, the same file as in the app): why it is locked, the plans, where to pay (online / offline) and "I have paid". Used by every locked document and by premium.html. */
  var PAY_EXAMS = [['pho', 'Public Health Officer'], ['ha', 'Health Assistant'], ['sn', 'Staff Nurse'], ['ahw', 'AHW'], ['anm', 'ANM'], ['ha_license', 'HA Licence'], ['bph_license', 'BPH Licence']];
  function payOpts(x){
    return getPremCfg().then(function(c){
      c = c || {}; var steps = function(t){ return String(t || '').split(/\n+/).map(function(x){ return txt(x, 200); }).filter(Boolean).slice(0, 8); }, f = String(c.premium_features || '').split(/\n+/).map(function(t){ return txt(t, 160); }).filter(Boolean), my = null; try{ my = JSON.parse(localStorage.getItem('hl:myexams') || 'null'); }catch(e){}
      var o = { api: function(b){ return authToken().then(function(tk){ if(!tk) return { error: 'auth' }; return rawPost(Object.assign({ idToken: tk }, b)); }).then(function(d){ if(!d) throw new Error('net'); return d; }); }, exams: PAY_EXAMS, exam: my && my.e && my.e !== 'all' ? String(my.e).split(',')[0] : 'pho', feats: f.length ? f : null, how: { en: steps(c.premium_howto), ne: steps(c.premium_howto_ne) },
        contact: { wa: c.premium_whatsapp, vb: c.premium_viber, em: c.premium_email || c.contact_email || SITE.mail }, email: '', autoPay: function(){ location.href = SITE.appUrl + (SITE.appUrl.indexOf('?') < 0 ? '?' : '&') + 'go=premium'; }, dark: function(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }, signIn: function(){ if(viewer && !viewer.root.hidden) closeViewer(); var b = document.getElementById('siTop') || document.getElementById('siBtn'); if(b) b.click(); } };
      Object.keys(x || {}).forEach(function(k){ o[k] = x[k]; }); return o;
    });
  }
  var payP = null;
  function payLib(){ if(!payP) payP = window.HLPay ? Promise.resolve(window.HLPay) : new Promise(function(res, rej){ var sc = document.createElement('script'); sc.src = 'paybox.js'; sc.onload = function(){ res(window.HLPay); }; sc.onerror = function(){ payP = null; rej(new Error('net')); }; document.head.appendChild(sc); }); return payP; }
  function payMount(host, x){ return Promise.all([payLib(), payOpts(x)]).then(function(r){ return r[0].mount(host, r[1]); }); }
  function showWall(d, info, code){
    var v = viewer, w = v.wall; clear(w); v.pages.hidden = true; v.tools.hidden = true; v.sr.hidden = true; v.tpanel.hidden = true; vMsg(''); w.hidden = false;
    var box = el('div', 'dvw-wallbox'), sep = !!(info && info.extra); w.appendChild(box); box.appendChild(el('p', null, 'Loading\u2026'));
    var ks = docExams(d), key = { hal: 'ha_license', bph: 'bph_license' }, x = { doc: { fid: driveIdOf(d.link), title: (info && info.title) || d.title, extra: sep }, signedIn: code === 'auth' ? false : true,
      why: sep ? { en: 'This document has its own fee and is not part of Premium.', ne: 'यो document को छुट्टै शुल्क छ, Premium भित्र पर्दैन।' } : { en: 'This document opens with Premium for its exam.', ne: 'यो document यसको परीक्षाको Premium बाट खुल्छ।' } };
    if(ks.length && !(myExams() || []).some(function(k){ return ks.indexOf(k) !== -1; })) x.exam = key[ks[0]] || ks[0];
    payMount(box, x).catch(function(){ clear(box); box.appendChild(el('p', null, 'Could not load. Please check your internet and open the document again.')); });
  }
  /* SPEED: the first part of a free document is fetched as soon as a student points at / touches its card, pdf.js is loaded in idle time, and a fetched part is kept in memory, so opening is usually instant. Premium parts are never cached (they need the student's sign-in). */
  var PC = {}, PCK = [], DOCS_CACHE = 'hl-docs-v1', DOC_TTL = 6 * 3600e3, DOC_MAXB = 9e6;
  function docCacheGet_(ck){
    try{
      if(!('caches' in window)) return Promise.resolve(null);
      return caches.open(DOCS_CACHE).then(function(c){ return c.match('/hl-doc/' + ck); }).then(function(r){
        if(!r) return null;
        var at = +r.headers.get('x-hl-at') || 0; if(Date.now() - at > DOC_TTL) return null;
        return r.json();
      }).catch(function(){ return null; });
    }catch(e){ return Promise.resolve(null); }
  }
  function docCachePut_(ck, r){
    try{
      if(!('caches' in window) || !r || !r.ok || !r.data || r.data.length > DOC_MAXB) return;
      caches.open(DOCS_CACHE).then(function(c){
        c.put('/hl-doc/' + ck, new Response(JSON.stringify(r), { headers: { 'content-type': 'application/json', 'x-hl-at': String(Date.now()) } }));
        return c.keys().then(function(ks){ if(ks.length > 8) return Promise.all(ks.slice(0, ks.length - 8).map(function(k){ return c.delete(k); })); });
      }).catch(function(){});
    }catch(e){}
  }
  function askDoc(d, fid, part){   /* rg = 1: the first piece; a number: one part of the whole file (old server) */
    return (d.access === 'Premium' ? authToken() : Promise.resolve('')).then(function(tk){ var b = { action: 'siteDocPdf', fid: fid, idToken: tk || '' }; if(part == null) b.rg = 1; else b.part = part; return rawPost(b, 60000); });
  }
  /* -> { src } (page 1 is here, the rest comes in pieces) or { old, first } (old server: first part of the whole file). Free documents: the first piece is kept on this device for 6 hours. */
  function getSrc(d, fid){
    var free = d.access !== 'Premium', ck = 'f:' + fid;
    if(PC[ck]) return PC[ck];
    var req = Promise.all([srcLib(), free ? docCacheGet_(ck) : null]).then(function(a){
      return a[0].open({ first: function(){ return askDoc(d, fid); }, piece: function(b){ return rawPost(b, 60000); }, hit: a[1] && a[1].tk ? a[1] : null });
    }).then(function(g){ if(g.src && free) docCachePut_(ck, g.first); return g; });
    PC[ck] = req; PCK.push(ck); while(PCK.length > 5) delete PC[PCK.shift()];
    var drop = function(){ if(PC[ck] === req) delete PC[ck]; }; req.then(function(g){ if(!g.src || !free) drop(); }, drop);
    return req;
  }
  /* quietly get the first part of the first few free documents on the page, one after another, once the page is idle */
  var PQ = [], pqOn = false;
  function pqRun(){
    if(pqOn) return; pqOn = true;
    try{ var cn = navigator.connection; if(cn && (cn.saveData || /(^|-)2g$/.test(cn.effectiveType || ''))){ return; } }catch(e){}
    var n = 0, next = function(){
      if(n >= 4 || !PQ.length) return; var it = PQ.shift(); n++;
      var p; try{ p = getSrc(it.d, it.fid); }catch(e){ p = Promise.resolve(); }
      p.then(function(){ setTimeout(next, 600); }, function(){ setTimeout(next, 600); });
    };
    setTimeout(next, 2500);
  }
  var libWarm = false;
  function warmLib(){ if(libWarm) return; libWarm = true; var go = function(){ try{ pdfLib().catch(function(){}); }catch(e){} }; if('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 2500 }); else setTimeout(go, 1200); }
  function openViewer(d, fid, opener){
    var v = buildViewer(); VS.opener = opener; VS.doc = null; VS.page = 1; VS.zoom = 1; VS.fid = fid; VS.hlOn = false; VS.lastInk = 0; hlLoad(); var tok = ++VS.token; viewerReset(d); VS.pre = '';
    try{ var pli = opener && opener.closest ? opener.closest('li') : null, pim = pli && pli.querySelector('.dthumb img'); if(pim && pim.getAttribute('src')){ VS.pre = pim.getAttribute('src'); var pv = el('div', 'dvw-prev'), pi2 = document.createElement('img'); pi2.alt = ''; pi2.src = VS.pre; pv.appendChild(pi2); viewer.pages.appendChild(pv); } }catch(e){}
    var fail = function(code){
      if(tok !== VS.token) return;
      if(code === 'notPdf' || code === 'notFound' || code === 'unreadable'){ closeViewer(); window.open(d.link, '_blank', 'noopener,noreferrer'); return; }
      vMsg(code === 'tooBig' ? 'This document is too large to open here.' : code === 'busy' ? 'Many students are reading right now. Please try again in a little while.' : 'The document could not be opened. Please check your internet and try again.');
    };
    var oldWay = function(r0){   /* a server without pieces: all parts, then open */
      var parts = Math.max(1, r0.parts | 0), out = [b64Bytes(r0.data)], jobs = [], got = 1; VS.canDl = r0.dl === 'Yes'; if(parts > 1) vMsg('Loading the document\u2026 1 of ' + parts + ' parts');
      for(var k = 1; k < parts; k++) (function(k){ jobs.push(askDoc(d, fid, k).then(function(r){ if(!r || !r.ok) throw new Error(r && r.error ? r.error : 'net'); out[k] = b64Bytes(r.data); got++; if(tok === VS.token) vMsg('Loading the document\u2026 ' + got + ' of ' + parts + ' parts'); })); })(k);
      return Promise.all(jobs).then(function(){ var total = 0, at = 0; out.forEach(function(c){ total += c.length; }); var all = new Uint8Array(total); out.forEach(function(c){ all.set(c, at); at += c.length; }); VS.bytes = VS.canDl ? all : null; return all; });
    };
    Promise.all([pdfLib(), getSrc(d, fid)]).then(function(res){
      if(tok !== VS.token) throw new Error('stop'); var g = res[1]; if(!g.src) return oldWay(g.old).then(function(all){ if(tok !== VS.token) throw new Error('stop'); viewer.dl.hidden = !VS.canDl; return res[0].getDocument({ data: all.slice(0) }).promise; });
      var src = VS.src = g.src; VS.canDl = g.first.dl === 'Yes'; viewer.dl.hidden = !VS.canDl; src.onwait = function(c){ if(VS.src === src) netNote(c, d, fid); }; src.wake(); return src.task(res[0]).promise;
    }).then(function(doc){
      if(tok !== VS.token){ try{ doc.destroy(); }catch(e){} return; }
      VS.doc = doc; VS.first = false; VS.lastW = viewer.stage.clientWidth; if(!VS.pre) vMsg('Opening the document\u2026'); var saved = 1; try{ saved = parseInt(localStorage.getItem('hl:pg:' + fid), 10) || 1; }catch(e){} saved = Math.max(1, Math.min(doc.numPages, saved)); viewer.pof.textContent = 'of ' + doc.numPages; VS.page = saved; showPageNo(); layoutPages(false); if(saved > 1) goPage(saved); else viewer.stage.scrollTop = 0; try{ viewer.stage.focus({ preventScroll: true }); }catch(e){}
    }).catch(function(e){ if(e && e.message === 'stop') return; if(e && (e.message === 'auth' || e.message === 'limit') && tok === VS.token){ showWall(d, e.info, e.message); return; } fail(e && e.message); });
  }
  function docRank(d){ return d.access !== 'Premium' ? 0 : d.extra === 'Yes' ? 2 : 1; }
  function docRow(d, showWhere){
    var li = el('li', 'docitem' + (d.access === 'Premium' ? ' isprem' : '')), a = el('a', 'dtitle', d.title); a.href = d.link; a.target = '_blank'; a.rel = 'noopener noreferrer';
    var fid = driveIdOf(d.link);
    if(fid){   // a Drive document: first-page picture on top, and the title opens it in this page (if it is not a PDF, the link opens as before)
      li.classList.add('hasthumb');
      var tb = el('a', 'dthumb'), ti = document.createElement('img'); ti.alt = ''; ti.decoding = 'async'; tb.href = d.link; tb.setAttribute('aria-label', 'Open ' + d.title); tb.appendChild(ti); li.appendChild(tb);
      var openIt = function(e){ if(e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return; e.preventDefault(); openViewer(d, fid, e.currentTarget); };
      a.addEventListener('click', openIt); tb.addEventListener('click', openIt);
      warmLib(); if(d.access !== 'Premium' && PQ.length < 12){ PQ.push({ d: d, fid: fid }); pqRun(); }
      if(d.access !== 'Premium'){ var pt = null, pre = function(){ clearTimeout(pt); pt = setTimeout(function(){ getSrc(d, fid).catch(function(){}); }, 120); }; li.addEventListener('pointerenter', pre); li.addEventListener('touchstart', pre, { passive: true }); li.addEventListener('focusin', pre); li.addEventListener('pointerleave', function(){ clearTimeout(pt); }); }
      tb.setAttribute('data-ph', d.section || 'Document'); ti.addEventListener('load', function(){ tb.classList.add('ready'); });
      if(d.image && DRIVE_IMG_RE.test(d.image)){ ti.addEventListener('error', function(){ ti.removeAttribute('src'); watchThumb(tb, ti, fid); }, { once: true }); ti.src = d.image; } else watchThumb(tb, ti, fid);
    }
    li.appendChild(a);
    if(d.access !== 'Premium' && tb){ li.classList.add('isfree'); tb.setAttribute('data-tag', 'Free'); }
    if(d.access === 'Premium'){
      var xt = d.extra === 'Yes', now = d.offer && d.offer < d.price ? d.offer : d.price;
      if(xt) li.classList.add('sepfee');
      tb && tb.setAttribute('data-tag', xt ? 'Paid separately' : 'Premium');
      if(d.price){ var pl = el('p', 'dprice'); if(d.offer && d.offer < d.price){ pl.appendChild(el('s', null, 'Rs ' + d.price)); pl.appendChild(document.createTextNode(' ')); pl.appendChild(el('strong', null, 'Rs ' + d.offer)); pl.appendChild(el('span', 'dend', ' \u00B7 ' + Math.floor((d.price - d.offer) * 100 / d.price) + '% off' + (d.offerEnd ? ', ends ' + niceDate(d.offerEnd) : ''))); } else pl.appendChild(el('strong', null, 'Rs ' + d.price)); li.appendChild(pl); if(xt && d.days){ li.appendChild(el('p', 'dprice', 'Valid for ' + (d.days % 365 === 0 ? (d.days / 365) + (d.days === 365 ? ' year' : ' years') : (d.days === 30 ? '1 month' : d.days + ' days')))); } }
    }
    if(isRecent(d.date)) li.appendChild(el('span', 'xpill newpill', 'New'));
    var bits = [];
    if(showWhere){ var where = [d.section, d.group, d.subgroup].filter(function(v, i, arr){ return v && arr.map(function(z){ return String(z || '').toLowerCase(); }).indexOf(String(v).toLowerCase()) === i; }).join(' \u203A '); if(where) bits.push(where); }
    var nd = niceDate(d.date); if(nd) bits.push(nd);
    if(bits.length) li.appendChild(el('span', 'dmeta', bits.join(' \u00B7 ')));
    if(d.note) li.appendChild(el('span', 'dnote', d.note));
    if(fid){ var ap = el('a', 'dapp', 'Open in the app'); ap.href = 'app/?go=library&doc=' + encodeURIComponent(fid); ap.setAttribute('aria-label', 'Open ' + d.title + ' in the app'); li.appendChild(ap); }
    if(fid){ var cb = copyBtn(function(){ return docLink(fid); }, 'copylink copylink-sm', 'Copy link'); li.appendChild(cb); }
    return li;
  }
  /* exam pages: the link to this exam's Second Paper notes appears only when the Library has one */
  all('[data-sp2]').forEach(function(p){
    var k = p.getAttribute('data-sp2');
    getDocs().then(function(l){ p.hidden = !l.some(function(d){ var pp = d.paper || (String(d.section || '').toLowerCase() === 'second paper' ? 'Second Paper' : ''), ks = docExams(d); return (pp === 'Second Paper' || pp === 'Both Papers') && (!ks.length || ks.indexOf(k) !== -1); }); }).catch(function(){});
  });
  var libList = document.getElementById('libList');
  if(libList){
    var libState = { q: '', pp: 'All', sec: 'All', exam: 'All', letter: 'All', acc: 'All', shown: 30, sort: 'new', note: '', grp: true }, libAll = [], libDocOpened = false; var libInit = false;
    /* categories: the 7 exams are always there (full names); more (Books, Guidelines ...) come from the Admin: App Settings > library_categories, separated by commas */
    var LIB_EXAMS = [['pho','Public Health Officer (PHO)',/\bpho\b|public health officer/i,'#0F766E'],['ha','Health Assistant (HA)',/\bha\b|health assistant/i,'#1D4ED8'],['sn','Staff Nurse (SN)',/staff nurse|\bsn\b|nursing/i,'#4338CA'],['ahw','Auxiliary Health Worker (AHW)',/\bahw\b|auxiliary health worker/i,'#0369A1'],['anm','Auxiliary Nurse Midwife (ANM)',/\banm\b|auxiliary nurse/i,'#6D28D9'],['hal','Health Assistant Licence (NHPC)',null,'#15803D'],['bph','BPH Licence (NHPC)',null,'#0E7490']];
    var LIB_HAL = /health assistant licen[cs]e|\bha[- ]licen[cs]e/i, LIB_BPH = /bph[- ]licen[cs]e|bachelor.{0,24}public health.{0,24}licen/i;
    var LIB_EXTRA = [], LIB_XC = ['#B45309','#9333EA','#BE123C','#0891B2','#4D7C0F','#C2410C'];
    var examKeys = function(t){
      var r = [], lh = LIB_HAL.test(t), lb = LIB_BPH.test(t);
      if(lh) r.push('hal'); if(lb) r.push('bph');
      if(!lh && !lb) LIB_EXAMS.forEach(function(x){ if(x[2] && x[2].test(t)) r.push(x[0]); });
      return r;
    };
    var libCats = function(d){
      if(d._cs) return d._cs;
      var t = d.title + ' ' + d.section + ' ' + d.group + ' ' + d.subgroup, tl = t.toLowerCase(), r = [];
      /* an Exam typed in the sheet decides the exam (All = every exam); if it names no known exam the older reading of the title, section and group is used */
      if(d.exam && /^(all|every|everyone|all exams)$/i.test(d.exam)) LIB_EXAMS.forEach(function(x){ r.push(x[0]); });
      else if(d.exam) d.exam.split(/[,;|]+/).forEach(function(p){ examKeys(p).forEach(function(k){ if(r.indexOf(k) < 0) r.push(k); }); });
      if(!r.length) r = examKeys(t);
      LIB_EXTRA.forEach(function(n){ if(tl.indexOf(n.toLowerCase()) !== -1) r.push('x:' + n); });
      if(!r.length) r.push('oth');
      return (d._cs = r);
    };
    var libCount = document.getElementById('libCount'), libMore = document.getElementById('libMore'), libEmpty = document.getElementById('libEmpty'), libNone = document.getElementById('libNone'), libLoading = document.getElementById('libLoading'), libTools = document.getElementById('libTools'), libSecs = document.getElementById('libSections'), libAz = document.getElementById('libAz'), libSearch = document.getElementById('libSearch');
    var firstLetter = function(t){ var c = t.charAt(0).toUpperCase(); return /[A-Z]/.test(c) ? c : '#'; };
    var libVocab = null;
    var libHay = function(d){ if(!d._h){ d._h = qNorm(d.title + ' ' + d.section + ' ' + d.group + ' ' + d.subgroup + ' ' + (d.exam || '') + ' ' + d.note); d._t = qNorm(d.title); } return d; };
    var libFiltered = function(){
      libState.note = '';
      var toks = qTokens(libState.q);
      if(!toks.length){
        var base = libAll.map(function(d, i){ return { d: d, i: i }; }).filter(function(x){ var d = x.d; return (libState.sec === 'All' || d.section === libState.sec) && (libState.acc === 'All' || (libState.acc === 'Premium') === (d.access === 'Premium')) && (libState.exam === 'All' || libCats(d).indexOf(libState.exam) !== -1) && (libState.pp === 'All' || paperOf(d) === libState.pp || paperOf(d) === 'Both Papers') && (libState.letter === 'All' || firstLetter(d.title) === libState.letter); });
        var so = libState.sort;
        base.sort(function(x, y){
          if(so === 'az') return String(x.d.title).toLowerCase() < String(y.d.title).toLowerCase() ? -1 : (String(x.d.title).toLowerCase() > String(y.d.title).toLowerCase() ? 1 : x.i - y.i);
          var dx = x.d.date || '', dy = y.d.date || '';
          if(dx === dy) return x.i - y.i;
          if(!dx) return 1; if(!dy) return -1;      /* a document with no date goes last */
          return so === 'old' ? (dx < dy ? -1 : 1) : (dx < dy ? 1 : -1);
        });
        if(libState.grp) base.sort(function(x, y){ return docRank(x.d) - docRank(y.d); });   /* v840: free first, then Premium, then the ones paid separately; the chosen order stays inside each group */
        return base.map(function(x){ return x.d; });
      }
      /* while something is typed in the search box the whole Library is searched (the exam, type and letter buttons are not used), so a document can never be hidden by a button */
      var run = function(tk, any){
        var out = [];
        libAll.forEach(function(d, i){
          libHay(d); var s = 0, hit = 0;
          for(var k = 0; k < tk.length; k++){ var a = d._t.indexOf(tk[k]), b = d._h.indexOf(tk[k]); if(a === -1 && b === -1){ if(!any) return; continue; } hit++; s += (a === 0 ? 6 : (a > 0 ? 4 : 0)) + (b !== -1 ? 1 : 0); }
          if(hit) out.push({ d: d, s: s + hit * 3, i: i });
        });
        out.sort(function(x, y){ return y.s - x.s || x.i - y.i; });
        return out.map(function(x){ return x.d; });
      };
      var r = run(toks, false);
      if(!r.length){
        if(!libVocab){ var seenW = Object.create(null); libVocab = []; libAll.forEach(function(d){ libHay(d)._h.split(' ').forEach(function(w){ if(w && !seenW[w]){ seenW[w] = 1; libVocab.push(w); } }); }); }
        var fz = qFuzzy(toks, libVocab);
        if(fz){ r = run(fz, false); if(r.length) libState.note = 'Showing results for \u201C' + fz.join(' ') + '\u201D.'; }
      }
      if(!r.length && toks.length > 1){ r = run(toks, true); if(r.length) libState.note = 'No document has all your words. Showing documents that have some of them.'; }
      if(!libState.note && r.length) libState.note = 'Searching the whole Library. The exam, type and letter buttons are not used while you search.';
      return r;
    };
    /* v811: First Paper / Second Paper buttons under the exam buttons. A document's paper = its Paper box in Admin, the Past papers shelf = First Paper, the Second Paper shelf = Second Paper. Hidden while no document of the chosen exam has a paper. */
    var paperOf = function(d){ if(d.paper === 'First Paper' || d.paper === 'Second Paper' || d.paper === 'Both Papers') return d.paper; var sc = String(d.section || '').toLowerCase(); return sc === 'second paper' ? 'Second Paper' : (sc === 'past papers' ? 'First Paper' : ''); };
    var libPapers = function(){
      var box = document.getElementById('libPapers'), exBox0 = document.getElementById('libExams'); if(!exBox0) return;
      if(!box){ box = el('div', 'toolbar libexams'); box.id = 'libPapers'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'First Paper or Second Paper'); exBox0.parentNode.insertBefore(box, exBox0.nextSibling); }
      var n = { 'First Paper': 0, 'Second Paper': 0 }, tot = 0;
      libAll.forEach(function(d){ if(libState.exam !== 'All' && libCats(d).indexOf(libState.exam) === -1) return; if(libState.sec !== 'All' && d.section !== libState.sec) return; if(libState.acc !== 'All' && (libState.acc === 'Premium') !== (d.access === 'Premium')) return; if(libState.letter !== 'All' && firstLetter(d.title) !== libState.letter) return; tot++; var k = paperOf(d); if(k === 'Both Papers'){ n['First Paper']++; n['Second Paper']++; } else if(k) n[k]++; });
      clear(box);
      if(!(n['First Paper'] + n['Second Paper'])){ box.hidden = true; libState.pp = 'All'; return; }
      box.hidden = false; if(libState.pp !== 'All' && !n[libState.pp]) libState.pp = 'All';
      [['All', 'All papers', tot], ['First Paper', 'First Paper', n['First Paper']], ['Second Paper', 'Second Paper', n['Second Paper']]].forEach(function(x){
        var b = el('button', 'fchip exchip', x[1] + ' (' + x[2] + ')'); b.type = 'button'; b.style.setProperty('--c', '#0F766E'); b.setAttribute('aria-pressed', libState.pp === x[0] ? 'true' : 'false');
        b.addEventListener('click', function(){ libState.pp = x[0]; libState.shown = 30; all('button', box).forEach(function(y){ y.setAttribute('aria-pressed', y === b ? 'true' : 'false'); }); libDraw(true); });
        box.appendChild(b);
      });
    };
    var libDraw = function(keep){
      if(keep !== true) libPapers();
      var list = libFiltered(); clear(libList);
      var num = [0, 0, 0], last = -1; list.forEach(function(d){ num[docRank(d)]++; }); var heads = libState.grp && !qTokens(libState.q).length && num.filter(Boolean).length > 1;
      list.slice(0, libState.shown).forEach(function(d){ var k = docRank(d); if(heads && k !== last){ last = k; libList.appendChild(el('li', 'docgh', ['Free documents', 'Premium documents', 'Paid separately'][k] + ' (' + num[k] + ')')); } libList.appendChild(docRow(d, true)); });
      libCount.textContent = list.length ? 'Showing ' + Math.min(list.length, libState.shown) + ' of ' + list.length + (list.length === 1 ? ' document' : ' documents') + (libState.note ? '. ' + libState.note : '') + (libState.mine ? '. ' + libState.mine : '') : '';
      libEmpty.hidden = list.length > 0; libMore.hidden = list.length <= libState.shown;
      /* nothing shown while buttons are chosen: say how many documents exist overall and offer one press to clear the buttons */
      try{
        var ex = document.getElementById('libEmptyMsg'); if(ex && ex.parentNode) ex.parentNode.removeChild(ex);
        if(!list.length && libAll.length && (libState.sec !== 'All' || libState.exam !== 'All' || libState.letter !== 'All' || libState.q)){
          var mp = el('p', null, 'Nothing here with the buttons you chose, but the Library has ' + libAll.length + (libAll.length === 1 ? ' document' : ' documents') + ' in total. '); mp.id = 'libEmptyMsg';
          var cb = el('button', 'btn btn-primary btn-sm', 'Show all documents'); cb.type = 'button';
          cb.addEventListener('click', function(){ libState.sec = 'All'; libState.exam = 'All'; libState.letter = 'All'; libState.q = ''; libSearch.value = ''; libState.shown = 30; try{ all('.fchip[aria-pressed]', document.getElementById('libTools')).forEach(function(b){ var t = b.textContent.replace(/\s*\u2713$/, ''); b.setAttribute('aria-pressed', t === 'All' || t === 'Newest first' ? 'true' : 'false'); }); }catch(e){} libDraw(); });
          mp.appendChild(cb); libEmpty.appendChild(mp);
        }
      }catch(e){}
    };
    var chipRow = function(box, values, key){
      clear(box);
      values.forEach(function(v){
        var b = el('button', 'fchip', v); b.type = 'button'; b.setAttribute('aria-pressed', libState[key] === v ? 'true' : 'false');
        if(key === 'letter' && v !== 'All') b.setAttribute('aria-label', v === '#' ? 'Titles that do not start with A to Z' : 'Titles starting with ' + v);
        b.addEventListener('click', function(){ libState[key] = v; libState.shown = 30; all('button', box).forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); libDraw(); });
        box.appendChild(b);
      });
    };
    libSearch.addEventListener('input', function(){ libState.q = txt(libSearch.value, 80); libState.shown = 30; libDraw(); });
    libMore.addEventListener('click', function(){ libState.shown += 30; libDraw(); });
    getDocs().then(function(docs){
      libAll = docs; libLoading.hidden = true;
      if(!docs.length){ showNone(libNone, ['siteDocuments']); return; }
      var secs = [], seen = Object.create(null), letters = [], lseen = Object.create(null);
      docs.forEach(function(d){ if(!(d.section in seen)){ seen[d.section] = 1; secs.push(d.section); } var l = firstLetter(d.title); if(!(l in lseen)){ lseen[l] = 1; letters.push(l); } });
      letters.sort(function(a, b){ return a === '#' ? 1 : b === '#' ? -1 : (a < b ? -1 : 1); });
      var buildExamChips = function(cfg){
        try{
          var ex = String(cfg && cfg.library_categories || 'Books, Guidelines').split(',').map(function(x){ return txt(x, 30); }).filter(function(x){ return x; }).slice(0, 12);
          LIB_EXTRA = ex; libAll.forEach(function(d){ d._cs = null; });
          var have = {}; libAll.forEach(function(d){ libCats(d).forEach(function(k){ have[k] = 1; }); });
          var exBox = document.getElementById('libExams');
          if(!exBox){ exBox = el('div', 'toolbar libexams'); exBox.id = 'libExams'; exBox.setAttribute('role', 'group'); exBox.setAttribute('aria-label', 'Category'); var exL = el('p', 'flabel', 'Exam or category'); libSecs.parentNode.insertBefore(exL, document.getElementById('libSecsL') || libSecs); libSecs.parentNode.insertBefore(exBox, document.getElementById('libSecsL') || libSecs); }
          var SHORT = { pho: 'PHO', ha: 'HA', sn: 'SN', ahw: 'AHW', anm: 'ANM', hal: 'HA Licence', bph: 'BPH Licence' }, mine = '';
          try{ /* the exam the student chose in the app ("Which exam are you preparing for?"): same website address, so the website can read it */
            var MAPK = { pho: 'pho', ha: 'ha', sn: 'sn', ahw: 'ahw', anm: 'anm', ha_license: 'hal', bph_license: 'bph' };
            for(var qi = 0; qi < localStorage.length && !mine; qi++){ var kk = localStorage.key(qi); if(kk && kk.indexOf('hl_selected_posts__u_') === 0 && kk !== 'hl_selected_posts__u_guest'){ var arr = JSON.parse(localStorage.getItem(kk) || '[]'); if(arr && arr[0] && MAPK[String(arr[0]).toLowerCase()]) mine = MAPK[String(arr[0]).toLowerCase()]; } }
          }catch(e){}
          libInit = true;
          /* order: All first, then PHO, HA, SN, AHW, ANM, BPH Licence, HA Licence. The student's own exam only gets a tick; nothing is chosen for the student, so no document is hidden. */
          var ORDER = ['pho', 'ha', 'sn', 'ahw', 'anm', 'bph', 'hal'], exs = [['All', 'All', '#0F766E']], byKey = {};
          LIB_EXAMS.forEach(function(x){ byKey[x[0]] = x; });
          ORDER.concat(LIB_EXAMS.map(function(x){ return x[0]; }).filter(function(k){ return ORDER.indexOf(k) === -1; })).forEach(function(k){ if(docsMine && (docsMine.length < 2 || docsMine.indexOf(k) === -1)) return; var x = byKey[k]; if(x) exs.push([x[0], (SHORT[x[0]] || x[1]) + (mine === x[0] ? ' \u2713' : ''), x[3]]); });
          LIB_EXTRA.forEach(function(n, i){ exs.push(['x:' + n, n, LIB_XC[i % LIB_XC.length]]); }); if(have.oth) exs.push(['oth', 'Others', '#475569']);
          if(docsMine){ exBox.hidden = exs.length < 2; if(exBox.previousElementSibling && exBox.previousElementSibling.className === 'flabel') exBox.previousElementSibling.hidden = exs.length < 2; libState.mine = 'For your exam: ' + docsMine.map(function(k){ return SHORT[k] || k; }).join(', '); }
          clear(exBox);
          exs.forEach(function(x){
            var b = el('button', 'fchip exchip', x[1]); b.type = 'button'; b.style.setProperty('--c', x[2]); b.setAttribute('aria-pressed', libState.exam === x[0] ? 'true' : 'false');
            b.addEventListener('click', function(){ libState.exam = x[0]; libState.sec = 'All'; libState.shown = 30; all('button', exBox).forEach(function(y){ y.setAttribute('aria-pressed', y === b ? 'true' : 'false'); }); if(libSecs) all('button', libSecs).forEach(function(y){ y.setAttribute('aria-pressed', y.textContent === 'All' ? 'true' : 'false'); }); libDraw(); });
            exBox.appendChild(b); x.btn = b;
          });
          var ue = new URLSearchParams(location.search).get('exam'); if(ue){ exs.forEach(function(x){ if(x[0] === ue && x.btn) x.btn.click(); }); }
          if(/[?&]paper=second(&|$)/.test(location.search)) libState.pp = 'Second Paper';   /* a link straight to the Second Paper notes of one exam */
          libDraw();
          /* a link from the app (or a shared link) with ?doc=<Drive file id> opens that document in the reader at once */
          try{ var ud = new URLSearchParams(location.search).get('doc'); if(ud && !libDocOpened && /^[A-Za-z0-9_-]{15,80}$/.test(ud)){ for(var di = 0; di < libAll.length; di++){ if(driveIdOf(libAll[di].link) === ud){ libDocOpened = true; (function(dd){ setTimeout(function(){ openViewer(dd, ud, null); }, 300); })(libAll[di]); break; } } } }catch(e2){}
        }catch(e){}
      };
      buildExamChips({}); getPremCfg().then(buildExamChips, function(){}); getPremCfg().then(function(c){ if(/^(no|off|false|0)$/i.test(String((c && c.library_free_first) || '').trim())){ libState.grp = false; libDraw(true); } }, function(){});
      /* FREE / PREMIUM buttons: only when the Library has both kinds */
      try{
        var accBox = document.getElementById('libAccess'), accL = document.getElementById('libAccL'), nP = 0; docs.forEach(function(d){ if(d.access === 'Premium') nP++; });
        if(accBox && nP > 0 && nP < docs.length){ accBox.hidden = false; if(accL) accL.hidden = false; clear(accBox);
          [['All', 'All documents'], ['Free', 'Free'], ['Premium', '\uD83D\uDD12 Premium']].forEach(function(x){ var b = el('button', 'fchip' + (x[0] === 'Premium' ? ' accprem' : ''), x[1]); b.type = 'button'; b.setAttribute('aria-pressed', libState.acc === x[0] ? 'true' : 'false');
            b.addEventListener('click', function(){ libState.acc = x[0]; libState.shown = 30; all('button', accBox).forEach(function(y){ y.setAttribute('aria-pressed', y === b ? 'true' : 'false'); }); libDraw(); }); accBox.appendChild(b); }); }
      }catch(e){}
      if(secs.length > 1) chipRow(libSecs, ['All'].concat(secs), 'sec'); else { libSecs.hidden = true; var sl = document.getElementById('libSecsL'); if(sl) sl.hidden = true; }
      /* QUICK SEARCH: the most used words in the titles of this Library (not the exam names), one press searches it. ORDER: newest first, oldest first, or A to Z. */
      try{
        var qsBox = document.getElementById('libQs'), stop = { the: 1, and: 1, for: 1, of: 1, in: 1, to: 1, a: 1, an: 1, with: 1, on: 1, by: 1, from: 1, all: 1, new: 1, health: 1, loksewa: 1, pdf: 1, nepal: 1, exam: 1, assistant: 1, public: 1, officer: 1, nurse: 1, staff: 1, auxiliary: 1, worker: 1, midwife: 1, bph: 1, pho: 1, ha: 1, sn: 1, ahw: 1, anm: 1 }, cnt = Object.create(null);
        docs.forEach(function(d){ var seenIn = Object.create(null); libHay(d)._t.split(' ').forEach(function(w){ if(w.length >= 4 && !stop[w] && !/^\d+$/.test(w) && !seenIn[w]){ seenIn[w] = 1; cnt[w] = (cnt[w] || 0) + 1; } }); });
        var qw = Object.keys(cnt).filter(function(w){ return cnt[w] >= 1; }).sort(function(a, b){ return cnt[b] - cnt[a] || (a < b ? -1 : 1); }).slice(0, 8);
        if(qsBox && qw.length){ clear(qsBox); qw.forEach(function(w){ var b = el('button', 'fchip', w); b.type = 'button'; b.addEventListener('click', function(){ libSearch.value = w; libState.q = w; libState.shown = 30; libDraw(); libSearch.focus(); }); qsBox.appendChild(b); }); }
        else{ var ql = document.getElementById('libQsL'); if(ql) ql.hidden = true; if(qsBox) qsBox.hidden = true; }
        /* Quick search words show only while the student is using the search box */
        try{
          var qlab = document.getElementById('libQsL'), hasQs = !!(qsBox && qsBox.children.length);
          if(hasQs){
            var qsShow = function(on){ qsBox.hidden = !on; if(qlab) qlab.hidden = !on; };
            qsShow(false);
            if(!libSearch._qsBound){ libSearch._qsBound = true;
              libSearch.addEventListener('focus', function(){ qsShow(true); });
              libSearch.addEventListener('click', function(){ qsShow(true); });
              document.addEventListener('click', function(ev){ var t = ev.target; if(t === libSearch || (qsBox && qsBox.contains(t))) return; qsShow(false); });
              libSearch.addEventListener('keydown', function(ev){ if(ev.key === 'Escape') qsShow(false); });
            }
          }
        }catch(e){}
        var sBox = document.getElementById('libSort');
        if(sBox){ clear(sBox); [['new', 'Newest first'], ['old', 'Oldest first'], ['az', 'A to Z']].forEach(function(o){ var b = el('button', 'fchip', o[1]); b.type = 'button'; b.setAttribute('aria-pressed', libState.sort === o[0] ? 'true' : 'false'); b.addEventListener('click', function(){ libState.sort = o[0]; libState.shown = 30; all('button', sBox).forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); libDraw(); }); sBox.appendChild(b); }); }
      }catch(e){}
      try{ var lp = new URLSearchParams(location.search), ls = lp.get('section'), lq = lp.get('q'); if(ls && ls !== 'Library' && secs.indexOf(ls) !== -1){ libState.sec = ls; all('button', libSecs).forEach(function(x){ x.setAttribute('aria-pressed', x.textContent === ls ? 'true' : 'false'); }); } if(lq){ libState.q = txt(lq, 80); libSearch.value = libState.q; } }catch(e){}
      libTools.hidden = false; libDraw();
    });
  }
  var hubSec = document.getElementById('docHubSec');
  if(hubSec){
    var wanted = (hubSec.getAttribute('data-hub') || '').toLowerCase().split('|').filter(Boolean);
    getDocs().then(function(docs){
      var list = docs.filter(function(d){ return wanted.indexOf(d.section.toLowerCase()) !== -1; });
      if(!list.length) return;
      var box = document.getElementById('docHub'); clear(box);
      wanted.forEach(function(w){
        var inSec = list.filter(function(d){ return d.section.toLowerCase() === w; }); if(!inSec.length) return;
        var sec = el('div', 'dsection'); sec.appendChild(el('h3', null, inSec[0].section));
        var groups = [], gi = Object.create(null);
        inSec = inSec.map(function(d, i){ return { d: d, i: i }; }).sort(function(x, y){ return docRank(x.d) - docRank(y.d) || x.i - y.i; }).map(function(x){ return x.d; });
        inSec.forEach(function(d){ var gname = d.group || 'General', k = gname.toLowerCase(); if(!(k in gi)){ gi[k] = groups.length; groups.push({ name: gname, items: [] }); } groups[gi[k]].items.push(d); });
        groups.forEach(function(g){
          var det = el('details', 'dgroup'); if(groups.length === 1) det.open = true;
          var sum = el('summary'); sum.appendChild(el('span', 'gname', g.name)); sum.appendChild(el('span', 'gcount', g.items.length + (g.items.length === 1 ? ' document' : ' documents'))); det.appendChild(sum);
          var body = el('div', 'dbody'), subs = [], si = Object.create(null);
          g.items.forEach(function(d){ var k = d.subgroup.toLowerCase(); if(!(k in si)){ si[k] = subs.length; subs.push({ name: d.subgroup, items: [] }); } subs[si[k]].items.push(d); });
          subs.forEach(function(s){ if(s.name) body.appendChild(el('h4', null, s.name)); var ul = el('ul', 'doclist'); s.items.forEach(function(d){ ul.appendChild(docRow(d, false)); }); body.appendChild(ul); });
          det.appendChild(body); sec.appendChild(det);
        });
        box.appendChild(sec);
      });
      hubSec.hidden = false;
    });
  }
  var latestSec = document.getElementById('latest');
  if(latestSec){
    getJSON('siteDocuments&latest=6').then(function(d){
      var list = cleanDocs(d && d.docs).filter(function(x){ return x.date; }).slice(0, 6); if(!list.length) return;
      var ul = document.getElementById('latestList'); clear(ul); list.forEach(function(x){ ul.appendChild(docRow(x, true)); }); latestSec.hidden = false;
    });
  }


  /* ---------- RECOMMENDED TOPICS list on Home (Admin > Recommended topics). If the list cannot be read, the rows already on the page stay. ---------- */
  var recoList = document.getElementById('recoList');
  if(recoList){
    getJSON('recommendedTopics', 8000).then(function(d){
      var src = d && Array.isArray(d.topics) ? d.topics : [], rows = [], appUrl = https(SITE.appUrl);
      src.slice(0, 10).forEach(function(c){
        if(!c || typeof c !== 'object') return;
        var title = txt(c.title, 50), text = txt(c.text, 120), page = String(c.page || ''), app = String(c.app || ''), exam = String(c.exam || '');
        if(!title) return; if(!/^[a-z0-9][a-z0-9-]{0,60}\.html$/.test(page)) page = ''; if(!/^[a-z]{2,12}$/.test(app)) app = ''; if(!/^[a-z][a-z0-9_]{1,19}$/.test(exam) || app !== 'exam') exam = '';
        if(!page && !app) return;
        var href = '';
        if(page) href = page; else if(appUrl) href = appUrl + '?go=' + app + (exam ? '&exam=' + exam : '');
        if(!href) return;
        rows.push({ title: title, text: text, href: href });
      });
      if(!rows.length) return;
      clear(recoList);
      rows.forEach(function(r){
        var li = el('li'), a = el('a', 'reco-row'); a.href = r.href;
        a.appendChild(el('span', 'reco-t', r.title)); if(r.text) a.appendChild(el('span', 'reco-s', r.text));
        a.insertAdjacentHTML('beforeend', '<svg class="reco-ar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>');
        li.appendChild(a); recoList.appendChild(li);
      });
    });
  }

  /* ---------- "START HERE" CARDS on Home, editable in the Admin (Site Start Cards). If the list cannot be loaded, the cards already on the page stay. ---------- */
  var scGrid = document.querySelector('.startgrid');
  if(scGrid){
    var SC_ICON = {
      check: '<path d="M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>',
      timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',
      doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
      bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
      home: '<path d="M3 11l9-8 9 8M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
      book: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h6"/>',
      star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
      chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.2A8 8 0 1 1 21 12z"/>',
      tools: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
      cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/>'
    };
    getJSON('siteStartCards', 8000).then(function(d){
      var src = d && Array.isArray(d.cards) ? d.cards : []; var cards = [];
      src.slice(0, 8).forEach(function(c){
        if(!c || typeof c !== 'object') return; var title = txt(c.title, 60), text = txt(c.text, 140), page = String(c.page || ''), app = String(c.app || ''), icon = String(c.icon || '');
        if(!title) return; if(!/^[a-z0-9][a-z0-9-]{0,60}\.html$/.test(page)) page = ''; if(!/^[a-z]{2,12}$/.test(app)) app = ''; if(!page && !app) return;
        cards.push({ title: title, text: text, page: page, app: app, icon: SC_ICON[icon] ? icon : 'check' });
      });
      if(!cards.length) return;   /* nothing usable: the cards already on the page stay */
      var appUrl = https(SITE.appUrl);
      clear(scGrid);
      cards.forEach(function(c){
        var a = el('a', 'card starttask'), ico = el('div', 'ico tile');
        ico.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SC_ICON[c.icon] + '</svg>';
        a.appendChild(ico); a.appendChild(el('h3', null, c.title)); if(c.text) a.appendChild(el('p', null, c.text));
        if(c.app && appUrl){ a.setAttribute('data-app', ''); a.setAttribute('data-go', c.app); a.href = appUrl + '?go=' + c.app; } else if(c.page){ a.href = c.page; } else { a.href = 'index.html#get'; }
        scGrid.appendChild(a);
      });
      scGrid.setAttribute('data-n', String(cards.length));
    });
  }


  /* ---------- SECTOR layout (like a news portal): a heading, one big lead story with its picture, and a column of smaller stories. Used on the News page when there are many articles or posts. items: { title, href, image, summary, date, external } ---------- */
  var secTone = 0;
  function sectorBlock(label, items){
    var sec = el('section', 'sector ' + TONES[secTone++ % TONES.length]), head = el('div', 'sectorhead'); head.appendChild(el('h3', null, label)); sec.appendChild(head);
    var leads = items.slice(0, 2), rest = items.slice(2, 6);
    var body = el('div', 'sectorbody' + (rest.length ? ' has-side' : '') + (leads.length > 1 ? ' two' : ''));
    var mk = function(it, cls){
      var a = el('a', cls); a.href = it.href; if(it.external){ a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      if(it.image){ var g = el('img'); g.src = it.image; g.alt = ''; g.loading = 'lazy'; g.decoding = 'async'; g.onerror = function(){ if(w.parentNode) w.parentNode.removeChild(w); }; var w = el('span', 'sec-img'); w.appendChild(g); a.appendChild(w); }
      a.appendChild(el('span', 'sec-title', it.title));
      return a;
    };
    var lw = el('div', 'sec-leads');
    leads.forEach(function(it){ var m = mk(it, 'sec-lead'); if(it.summary && leads.length === 1) m.appendChild(el('span', 'sec-sum', it.summary)); if(it.date) m.appendChild(el('span', 'sec-date', it.date)); lw.appendChild(m); });
    body.appendChild(lw);
    if(rest.length){ var side = el('div', 'sec-side'); rest.forEach(function(it){ var a = mk(it, 'sec-item'); if(it.date) a.appendChild(el('span', 'sec-date', it.date)); side.appendChild(a); }); body.appendChild(side); }
    sec.appendChild(body); return sec;
  }
  window.HLSite_ = window.HLSite_ || {}; window.HLSite_.sector = sectorBlock;

  /* ---------- ARTICLES (Admin > Site Articles). News page: a list of cards. article.html: one article. Everything from the Sheet goes on the page as plain text. ---------- */
  var SLUG_RE = /^[a-z0-9-]{1,80}$/, IMG_RE = /^[a-z0-9][a-z0-9_\/-]{0,70}\.(jpg|jpeg|png|webp)$/i;
  var DRIVE_IMG_RE = /^https:\/\/lh3\.googleusercontent\.com\/d\/[A-Za-z0-9_-]{10,80}$/;   // a picture uploaded from the Admin (kept in the owner's Google Drive)
  function okImg(v){ v = String(v || ''); if(DRIVE_IMG_RE.test(v)) return v; return IMG_RE.test(v) && v.indexOf('..') < 0 && v.indexOf('//') < 0 ? v : ''; }
  function cleanArticles(a){
    var out = []; (Array.isArray(a) ? a : []).slice(0, 60).forEach(function(x){
      if(!x || typeof x !== 'object') return; var slug = String(x.slug || ''), title = txt(x.title, 140); if(!SLUG_RE.test(slug) || !title) return;
      out.push({ slug: slug, title: title, summary: txt(x.summary, 300), date: txt(x.date, 10), author: txt(x.author, 60), image: okImg(x.image), category: txt(x.category, 30), language: txt(x.language, 20) });
    }); return out;
  }
  var artBox = document.getElementById('articles');
  if(artBox){
    var artList = document.getElementById('articleList'), artMore = document.getElementById('articleMore'), artShown = 6, artAll = [], artCat = '';
    var drawArt = function(){
      clear(artList);
      if(artAll.length){
        artList.className = 'sectors'; artMore.hidden = true;
        var groups = [], map = {}, mkIt = function(x){ return { title: x.title, href: 'article.html?a=' + x.slug, image: x.image, summary: x.summary, date: x.date ? niceDate(x.date) : '' }; };
        artAll.forEach(function(x){ var k = x.category || 'More articles'; if(!map[k]){ map[k] = []; groups.push(k); } map[k].push(x); });
        if(artCat && map[artCat]){
          for(var i = 0; i < map[artCat].length && i < 36; i += 6){ artList.appendChild(sectorBlock(i ? 'More ' + artCat : artCat, map[artCat].slice(i, i + 6).map(mkIt))); }
          return;
        }
        if(artCat){ artList.appendChild(el('p', 'empty', 'No articles in \u201C' + artCat + '\u201D yet. New ones will appear here.')); return; }
        groups.slice(0, 8).forEach(function(k){ artList.appendChild(sectorBlock(k, map[k].slice(0, 6).map(mkIt))); });
        return;
      }
      artList.className = 'newslist';
      artAll.slice(0, artShown).forEach(function(x){
        var c = el('article', 'artcard'), url = 'https://healthloksewa.com/article.html?a=' + x.slug, href = 'article.html?a=' + x.slug;
        if(x.image){ var ia = el('a', 'artimg'); ia.href = href; ia.tabIndex = -1; ia.setAttribute('aria-hidden', 'true'); var g = el('img'); g.src = x.image; g.alt = ''; g.loading = 'lazy'; g.decoding = 'async'; g.onerror = function(){ if(ia.parentNode) ia.parentNode.removeChild(ia); }; ia.appendChild(g); c.appendChild(ia); }
        var inner = el('div', 'artin');
        if(x.category || x.language){ var m = el('div', 'artmeta'); m.appendChild(el('span', 'artcat', x.category)); m.appendChild(el('span', 'artlang', x.language)); inner.appendChild(m); }
        var h = el('h3'), a = el('a', null, x.title); a.href = href; h.appendChild(a); inner.appendChild(h);
        if(x.summary) inner.appendChild(el('p', 'artsum', x.summary));
        var f = el('div', 'artfoot'), r = el('a', 'read', 'Read the article'); r.href = href; f.appendChild(r);
        if(x.date) f.appendChild(el('time', null, niceDate(x.date)));
        inner.appendChild(f); inner.appendChild(shareToggle(url, x.title)); c.appendChild(inner); artList.appendChild(c);
      });
      artMore.hidden = artAll.length <= artShown;
    };
    artMore.addEventListener('click', function(){ artShown += 6; drawArt(); });
    getJSON('siteArticles', 8000).then(function(d){
      artAll = cleanArticles(d && d.articles); var em = document.getElementById('articleEmpty');
      if(!artAll.length){ if(em) em.hidden = false; return; }
      artBox.hidden = false;
      try{ var qa = new URLSearchParams(location.search).get('acat'); if(qa) artCat = qa; }catch(e){}
      drawArt();
      var lk = document.getElementById('articlesLink'); if(lk) lk.hidden = false;
      var nba = document.getElementById('nbArticles'); if(nba) nba.hidden = false;
      /* Sub-line under the Articles tab: one button for each Category typed in Admin > Site Articles */
      var sub = document.getElementById('nbSub'), subList = document.getElementById('nbSubList'), cats = [];
      artAll.forEach(function(x){ if(x.category && cats.indexOf(x.category) < 0) cats.push(x.category); });
      var setCat = function(c){
        artCat = c; drawArt();
        all('button', subList).forEach(function(b){ b.setAttribute('aria-pressed', (b.getAttribute('data-cat') || '') === c ? 'true' : 'false'); });
        if(artBox.scrollIntoView) artBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
      if(sub && subList && cats.length){
        [''].concat(cats.slice(0, 12)).forEach(function(c){
          var li = el('li'), b = el('button', 'nbsubbtn', c || 'All articles'); b.type = 'button'; b.setAttribute('data-cat', c); b.setAttribute('aria-pressed', c ? 'false' : 'true');
          b.addEventListener('click', function(){ setCat(c); }); li.appendChild(b); subList.appendChild(li);
        });
        if(nba) nba.addEventListener('click', function(ev){
          ev.preventDefault(); sub.hidden = !sub.hidden || false;
          nba.setAttribute('aria-expanded', sub.hidden ? 'false' : 'true');
          if(!sub.hidden){ all('.nbtab[data-nb]').forEach(function(x){ x.removeAttribute('aria-current'); }); nba.setAttribute('aria-current', 'true'); setCat(''); }
        });
      }
    });
  }
  var artPage = document.getElementById('articlePage');
  if(artPage){
    var slug = ''; try{ slug = (new URLSearchParams(location.search).get('a') || '').toLowerCase(); }catch(e){}
    var msg = document.getElementById('articleMsg'), loadEl = document.getElementById('articleLoading');
    var bad = function(){ loadEl.hidden = true; msg.textContent = 'We could not find this article. Please check the link, or see all articles on the News page.'; msg.hidden = false; };
    var shareBox = function(box, label, url, title, author){
      clear(box);
      if(label){ box.appendChild(el('p', 'artpub', label)); }
      var lead = el('p', 'sharelead', 'Share this article'); box.appendChild(lead); box.appendChild(shareRow(url, title, true));
    };
    if(!SLUG_RE.test(slug)){ bad(); } else {
      getJSON('siteArticle&slug=' + slug, 9000).then(function(d){
        var a = d && d.article; if(!a || typeof a !== 'object' || !txt(a.title, 140) || typeof a.body !== 'string'){ if(d) bad(); else { loadEl.hidden = true; msg.textContent = 'Could not load the article now. Please check your internet and try again.'; msg.hidden = false; } return; }
        var title = txt(a.title, 140), url = 'https://healthloksewa.com/article.html?a=' + slug;
        document.title = title + ' | Health Loksewa Hub';
        try{
          var setM = function(sel, attr, val){ var m = document.querySelector(sel); if(m) m.setAttribute(attr, val); };
          var desc = txt(a.summary, 200); setM('meta[name="description"]', 'content', desc); setM('meta[property="og:title"]', 'content', title); setM('meta[property="og:description"]', 'content', desc); setM('meta[property="og:url"]', 'content', url);
          var cn = document.querySelector('link[rel="canonical"]'); if(!cn){ cn = document.createElement('link'); cn.rel = 'canonical'; document.head.appendChild(cn); } cn.href = url;
        }catch(e){}
        document.getElementById('articleTitle').textContent = title; document.getElementById('h1').textContent = title;
        var by = document.getElementById('articleBy'), au = txt(a.author, 60); if(au){ by.textContent = au; by.hidden = false; }
        var heroSrc = okImg(a.image), heroBox = document.getElementById('articleHero');
        clear(heroBox); if(heroSrc){ var hi = el('img'); hi.src = heroSrc; hi.alt = ''; hi.decoding = 'async'; hi.onerror = function(){ heroBox.hidden = true; }; heroBox.appendChild(hi); heroBox.hidden = false; } else { heroBox.hidden = true; }
        var dateTxt = a.date ? niceDate(txt(a.date, 10)) : '';
        shareBox(document.getElementById('articleTop'), dateTxt ? 'Published: ' + dateTxt : '', url, title);
        var body = document.getElementById('articleBody'); clear(body);
        String(a.body).slice(0, 30000).split(/\n{2,}/).forEach(function(p){
          p = p.trim(); if(!p) return;
          if(/^##\s+/.test(p)){ body.appendChild(el('h2', null, p.replace(/^##\s+/, '').slice(0, 140))); return; }
          var para = el('p'); p.split('\n').forEach(function(line, i){ if(i) para.appendChild(document.createElement('br')); para.appendChild(document.createTextNode(line)); }); body.appendChild(para);
        });
        shareBox(document.getElementById('articleBottom'), dateTxt ? 'Published: ' + dateTxt : '', url, title);
        loadEl.hidden = true; document.getElementById('articleWrap').hidden = false;
        getJSON('siteArticles', 8000).then(function(l){
          var more = cleanArticles(l && l.articles).filter(function(x){ return x.slug !== slug; }).slice(0, 5); if(!more.length) return;
          var ul = document.getElementById('articleMoreList'); clear(ul);
          more.forEach(function(x){
            var li = el('li'), lk = el('a', 'moreitem'); lk.href = 'article.html?a=' + x.slug;
            if(x.image){ var th = el('img', 'morethumb'); th.src = x.image; th.alt = ''; th.loading = 'lazy'; th.decoding = 'async'; th.onerror = function(){ if(th.parentNode) th.parentNode.removeChild(th); }; lk.appendChild(th); }
            var mb = el('span', 'morebody'); mb.appendChild(el('span', 'moretitle', x.title)); if(x.summary) mb.appendChild(el('span', 'moresum', x.summary)); if(x.date) mb.appendChild(el('span', 'moredate', niceDate(x.date))); lk.appendChild(mb); li.appendChild(lk); ul.appendChild(li);
          });
          document.getElementById('articleMore').hidden = false;
        });
      });
    }
  }

  /* ---------- NEWS BAR (News page): section tabs that use the filters below, and an "Updates" strip of the latest headlines. ---------- */
  var nbBar = document.getElementById('newsBar');
  if(nbBar){
    var nbTabs = all('.nbtab[data-nb]', nbBar);
    nbTabs.forEach(function(b){ b.addEventListener('click', function(){
      var chip = document.querySelector('#newsPage .fchip[data-cat="' + b.getAttribute('data-nb') + '"]'); if(chip) chip.click();
      nbTabs.forEach(function(x){ x.removeAttribute('aria-current'); }); b.setAttribute('aria-current', 'true');
      var tgt = document.getElementById('newsPage'); if(tgt && tgt.scrollIntoView) tgt.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }); });
    var nbS = document.getElementById('nbSearch'); if(nbS) nbS.addEventListener('click', function(){ var inp = document.getElementById('newsSearch'); var tgt = document.getElementById('newsPage'); if(tgt && tgt.scrollIntoView) tgt.scrollIntoView({ behavior: 'smooth', block: 'start' }); if(inp) setTimeout(function(){ try{ inp.focus(); }catch(e){} }, 350); });
    var tickItems = [], tickTimer = 0;
    var drawTick = function(){
      var box = document.getElementById('nbTick'), track = document.getElementById('nbTrack'); if(!box || !track || !tickItems.length) return;
      clear(track);
      var seen = {}, list = tickItems.filter(function(x){ if(seen[x.title]) return false; seen[x.title] = 1; return true; }).slice(0, 14);
      var addAll = function(hidden){ list.forEach(function(x){ var a = el('a', 'nbitem', x.title); a.href = x.href; if(x.external){ a.target = '_blank'; a.rel = 'noopener noreferrer'; } if(hidden){ a.setAttribute('aria-hidden', 'true'); a.tabIndex = -1; } track.appendChild(a); }); };
      addAll(false); addAll(true);
      track.style.setProperty('--nbdur', Math.max(24, list.length * 7) + 's');
      box.hidden = false;
    };
    var tickAdd = function(items){ items.forEach(function(x){ if(x && x.title && x.href) tickItems.push(x); }); clearTimeout(tickTimer); tickTimer = setTimeout(drawTick, 250); };
    window.HLSite_ = window.HLSite_ || {}; window.HLSite_.tickerAdd = tickAdd;
    getNews().then(function(d){ tickAdd(cleanNews(d && d.items).slice(0, 8).map(function(n){ return { title: n.title, href: n.link || '#newsPage', external: !!n.link }; })); });
    getJSON('siteArticles', 8000).then(function(d){ tickAdd(cleanArticles(d && d.articles).slice(0, 5).map(function(x){ return { title: x.title, href: 'article.html?a=' + x.slug }; })); });
  }

  /* ---------- Side column on the News page: the notices and vacancies you write in the Admin (Site News). ---------- */
  var wpSide = document.getElementById('wpnSide');
  if(wpSide){
    getNews().then(function(d){
      var items = cleanNews(d && d.items).slice(0, 6); if(!items.length) return;
      var ol = document.getElementById('wpnSideList'); clear(ol);
      items.forEach(function(n){
        var li = el('li'), a = el('a', 'wpn-sideitem'); if(n.link){ a.href = n.link; a.target = '_blank'; a.rel = 'noopener noreferrer'; } else { a.href = '#newsPage'; }
        a.appendChild(el('span', 'wpn-sidetitle', n.title)); if(n.date) a.appendChild(el('span', 'wpn-date', n.date)); li.appendChild(a); ol.appendChild(li);
      });
      wpSide.hidden = false; var lay = document.getElementById('wpnLayout'); if(lay) lay.className = 'wpn-layout wpn-has-side';
    });
  }

  /* one card of the Home sliders (used by the newest slider and by the per-exam rows) */
  function fsMakeCard(d, tagFallback, eager){
        var li = el('li', 'fs-item'), a = el('a', 'fs-card'); a.href = d.link; a.target = '_blank'; a.rel = 'noopener noreferrer';
        var tag = [d.group, d.subgroup].filter(Boolean).join(' \u203A ') || tagFallback;
        var fid = driveIdOf(d.link), pic = el('span', 'fs-pic'), im = document.createElement('img'); im.alt = ''; im.decoding = 'async'; pic.appendChild(im); a.appendChild(pic);
        if(d.image && DRIVE_IMG_RE.test(d.image)) im.src = d.image; else if(fid) watchThumb(pic, im, fid, eager); else pic.classList.add('nothumb');
        if(fid){ a.addEventListener('click', function(e){ if(e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return; e.preventDefault(); openViewer(d, fid, e.currentTarget); }); }
        var exs = String(d.exam || '').split(/[,;\/|]+/).map(function(x){ return txt(x, 20); }).filter(function(x){ return x && !/^all$/i.test(x); }).slice(0, 4);
        if(exs.length){ var er = el('span', 'fs-exams'); exs.forEach(function(x){ er.appendChild(el('b', null, x)); }); a.appendChild(er); }
        if(!(exs.length === 1 && exs[0].toLowerCase() === String(tag).toLowerCase())) a.appendChild(el('span', 'fs-tag', tag)); a.appendChild(el('span', 'fs-t', d.title));
        if(d.note) a.appendChild(el('span', 'fs-n', d.note));
        var nd = niceDate(d.date); if(nd) a.appendChild(el('span', 'fs-d', nd));
        a.appendChild(el('span', 'fs-open', 'Open'));
        li.appendChild(a); return li;
  }
  /* previous / next buttons for a slider track */
  function fsBind(track, prev, next, host){
    function step(dir){ var w = track.firstChild ? track.firstChild.getBoundingClientRect().width + 16 : 280; track.scrollBy({ left: dir * w, behavior: (window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches) ? 'auto' : 'smooth' }); }
    function sync(){ var max = track.scrollWidth - track.clientWidth - 2; if(prev) prev.disabled = track.scrollLeft <= 2; if(next) next.disabled = track.scrollLeft >= max; }
    if(prev) prev.addEventListener('click', function(){ step(-1); }); if(next) next.addEventListener('click', function(){ step(1); });
    track.addEventListener('scroll', function(){ clearTimeout(track._t); track._t = setTimeout(sync, 60); }, { passive: true }); window.addEventListener('resize', sync); sync();
  }
  /* ---------- FEATURED STUDY MATERIALS slider on Home. Items come from the same "Site Documents" list: set Section = Featured on a row to feature it (Admin > Website > Documents). With none set, the newest documents are shown instead. ---------- */
  var fsSec = document.getElementById('featured');
  if(fsSec){
    getDocs().then(function(docs){
      var feat = docs.filter(function(d){ return d.section.toLowerCase() === 'featured'; }), isFeat = feat.length > 0, list = isFeat ? feat : docs.slice().sort(function(a, b){ return String(b.date || '').localeCompare(String(a.date || '')); });
      list = list.slice(0, 12); if(!list.length) return;
      var h = document.getElementById('fsTitle'); if(h) h.textContent = isFeat ? 'Featured study materials' : 'Newest study materials';
      var track = document.getElementById('fsTrack'), prev = document.getElementById('fsPrev'), next = document.getElementById('fsNext'); if(!track) return;
      clear(track);
      list.forEach(function(d){ track.appendChild(fsMakeCard(d, isFeat ? 'Featured' : d.section, true)); });
      fsSec.hidden = false;
      function step(dir){ var w = track.firstChild ? track.firstChild.getBoundingClientRect().width + 16 : 280; track.scrollBy({ left: dir * w, behavior: (window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches) ? 'auto' : 'smooth' }); }
      function sync(){ var max = track.scrollWidth - track.clientWidth - 2; if(prev) prev.disabled = track.scrollLeft <= 2; if(next) next.disabled = track.scrollLeft >= max; }
      if(prev) prev.addEventListener('click', function(){ step(-1); }); if(next) next.addEventListener('click', function(){ step(1); });
      track.addEventListener('scroll', function(){ clearTimeout(track._t); track._t = setTimeout(sync, 60); }, { passive: true }); window.addEventListener('resize', sync); sync();
      /* gentle auto-advance; stops when the visitor points at it, touches it, focuses it, or asks for less motion */
      var still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches), tm = null;
      function stop(){ still = true; clearInterval(tm); }
      ['mouseenter', 'touchstart', 'focusin', 'keydown'].forEach(function(ev){ fsSec.addEventListener(ev, stop, { passive: true }); });
      if(!still && list.length > 2) tm = setInterval(function(){ if(document.hidden || still) return; var max = track.scrollWidth - track.clientWidth - 2; if(track.scrollLeft >= max) track.scrollTo({ left: 0, behavior: 'smooth' }); else step(1); }, 4500);
    });
  }

  /* ---------- STUDY MATERIALS BY EXAM on Home: one row per exam (Health Assistant, Public Health Officer ...), newest first. A row with nothing in it stays hidden.
     The exam comes from the "Exam" box of each document (Admin > Library), the same as the Library page. ---------- */
  var esSec = document.getElementById('examShelves'); var all2 = function(q, r){ return Array.prototype.slice.call((r || document).querySelectorAll(q)); };
  if(esSec){
    var ES = [['pho', 'Public Health Officer (PHO)', /\bpho\b|public health officer/i], ['ha', 'Health Assistant (HA)', /\bha\b|health assistant/i], ['sn', 'Staff Nurse (SN)', /staff nurse|\bsn\b|nursing/i], ['ahw', 'Auxiliary Health Worker (AHW)', /\bahw\b|auxiliary health worker/i], ['anm', 'Auxiliary Nurse Midwife (ANM)', /\banm\b|auxiliary nurse/i], ['bph', 'BPH Licence (NHPC)', null], ['hal', 'Health Assistant Licence (NHPC)', null]];
    var ES_HAL = /health assistant licen[cs]e|\bha[- ]licen[cs]e/i, ES_BPH = /bph[- ]licen[cs]e|bachelor.{0,24}public health.{0,24}licen/i;
    var esKeys = function(t){ var r = [], lh = ES_HAL.test(t), lb = ES_BPH.test(t); if(lh) r.push('hal'); if(lb) r.push('bph'); if(!lh && !lb) ES.forEach(function(x){ if(x[2] && x[2].test(t)) r.push(x[0]); }); return r; };
    getDocs().then(function(docs){
      var all = docs.filter(function(d){ return d.link; }).sort(function(a, b){ return String(b.date || '').localeCompare(String(a.date || '')); });
      var host = document.getElementById('esRows'); if(!host || !all.length) return; clear(host);
      var shown = 12, pick = 'all';
      var inExam = function(d, key){
        var ks = []; if(d.exam && /^(all|every|everyone|all exams)$/i.test(d.exam)) ks = ES.map(function(y){ return y[0]; }); else if(d.exam) d.exam.split(/[,;|]+/).forEach(function(p){ ks = ks.concat(esKeys(p)); }); if(!ks.length) ks = esKeys(d.title + ' ' + d.section + ' ' + d.group + ' ' + d.subgroup);
        return key === 'all' || ks.indexOf(key) !== -1;
      };
      /* only the exams that really have materials get a button */
      var chips = [['all', 'All']].concat(ES.filter(function(x){ return (!docsMine || docsMine.indexOf(x[0]) !== -1) && all.some(function(d){ return inExam(d, x[0]); }); }).map(function(x){ return [x[0], x[1]]; }));
      var bar = el('div', 'toolbar es-chips'); bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Choose an exam');
      var grid = el('ul', 'es-grid'), moreWrap = el('div', 'cta'), moreBtn = el('button', 'btn btn-ghost', 'Show more'); moreBtn.type = 'button'; moreWrap.appendChild(moreBtn);
      var draw = function(){
        var list = all.filter(function(d){ return inExam(d, pick); }); clear(grid);
        list.slice(0, shown).forEach(function(d){ grid.appendChild(fsMakeCard(d, d.section, false)); });
        moreWrap.hidden = list.length <= shown;
      };
      chips.forEach(function(x){
        var b = el('button', 'fchip', x[1]); b.type = 'button'; b.setAttribute('aria-pressed', x[0] === 'all' ? 'true' : 'false');
        b.addEventListener('click', function(){ pick = x[0]; shown = 12; all2('button', bar).forEach(function(y){ y.setAttribute('aria-pressed', y === b ? 'true' : 'false'); }); draw(); });
        bar.appendChild(b);
      });
      moreBtn.addEventListener('click', function(){ shown += 12; draw(); });
      if(chips.length > 2) host.appendChild(bar); host.appendChild(grid); host.appendChild(moreWrap); draw();
      esSec.hidden = false;
    });
  }


  /* ---------- study helpers: question of the day, dictionary, health days, public holidays ---------- */
  function stripTags(v, max){ return txt(String(v == null ? '' : v).replace(/<[^>]*>/g, ' ').replace(/[<>]/g, ''), max); }
  var HD_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var hop = Object.prototype.hasOwnProperty;
  /* question of the day: the same public question the app shows (?action=questionOfDay). Only the fields we know are used, as plain text. */
  function cleanQotd(d){
    if(!d || typeof d !== 'object') return null;
    var q = stripTags(d.Question, 500), opts = ['A', 'B', 'C', 'D'].map(function(l){ return stripTags(d['Option' + l], 250); });
    var ans = String(d.CorrectAnswer == null ? '' : d.CorrectAnswer).trim().toUpperCase(), at = 'ABCD'.indexOf(ans);
    if(!q || ans.length !== 1 || at === -1 || !opts[at] || opts.filter(Boolean).length < 2) return null;
    return { q: q, opts: opts, ans: ans, expl: stripTags(d.Explanation, 700), subject: stripTags(d.Subject, 80) };
  }
  var qotdP = null;
  function getQotd(){ if(!qotdP) qotdP = getJSON('questionOfDay', 9000).then(cleanQotd); return qotdP; }
  /* ---------- sharing the question of the day (text links, the phone's share sheet, copy, and a picture card) ----------
     Nothing is sent anywhere until the visitor taps a button; the answer is never included. */
  function qShareUrl(){ try{ return new URL('question-of-the-day.html', location.href).href; }catch(e){ return location.href.split('#')[0]; } }
  function qShareBody(q){
    var L = ['Question of the day | Health Loksewa', '', q.q, ''];
    ['A', 'B', 'C', 'D'].forEach(function(l, i){ if(q.opts[i]) L.push(l + '. ' + q.opts[i]); });
    return L.join('\n');
  }
  function qShareFull(q, url){ return qShareBody(q) + '\n\nDo you know the answer? Try it here: ' + url; }
  function qShortText(q){ var s = 'Question of the day: ' + q.q; return s.length > 200 ? s.slice(0, 197).replace(/\s+\S*$/, '') + '...' : s; }
  /* the picture cards live in qcard.js, which is loaded only when a visitor taps a picture button */
  var cardP = null;
  function qLoadCard(){
    if(window.HLCard) return Promise.resolve(window.HLCard);
    if(!cardP) cardP = new Promise(function(res, rej){
      var sc = document.createElement('script'); sc.src = 'qcard.js';
      sc.onload = function(){ var lg = window.__hlQLogo, wt = (lg && !lg.complete) ? new Promise(function(r){ lg.onload = lg.onerror = r; setTimeout(r, 1500); }) : Promise.resolve(); wt.then(function(){ if(window.HLCard) res(window.HLCard); else { cardP = null; rej(new Error('card')); } }); };
      sc.onerror = function(){ cardP = null; rej(new Error('card')); };
      document.head.appendChild(sc);
    });
    return cardP;
  }
  function qNepalDay(){ return new Date(Date.now() + 20700000).toISOString().slice(0, 10); }
  function qToBlob(cv, cb){
    try{ if(cv.toBlob){ cv.toBlob(function(b){ cb(b); }, 'image/jpeg', 0.92); return; } }catch(e){}
    try{
      var u = cv.toDataURL('image/jpeg', 0.92), bin = atob(u.split(',')[1]), arr = new Uint8Array(bin.length); for(var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      cb(new Blob([arr], { type: 'image/jpeg' }));
    }catch(e){ cb(null); }
  }
  function qSave(blob, name){
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.style.display = 'none'; document.body.appendChild(a); a.click();
    setTimeout(function(){ try{ URL.revokeObjectURL(a.href); }catch(e){} if(a.parentNode) a.parentNode.removeChild(a); }, 1500);
  }
  /* one picture: kind 'question' or 'answer', format 'square' (posts) or 'story' (status, stories) */
  function qPicture(q, opt, say){
    var fail = 'Could not make the picture. Please check your internet connection and try again.';
    say('Making the picture...');
    qLoadCard().then(function(C){
      var cv; try{ cv = C.make(q, opt); }catch(e){ say(fail); return; }
      qToBlob(cv, function(blob){
        if(!blob){ say(fail); return; }
        var name = 'question-of-the-day-' + qNepalDay() + (opt.kind === 'answer' ? '-answer' : (opt.format === 'story' ? '-story' : '')) + '.jpg', file = null;
        try{ file = new File([blob], name, { type: 'image/jpeg' }); }catch(e){}
        if(file && navigator.canShare && navigator.share && navigator.canShare({ files: [file] })){
          navigator.share({ files: [file], title: 'Question of the day', text: 'Question of the day | Health Loksewa' }).then(function(){ say(''); }, function(err){ if(err && err.name === 'AbortError') say(''); else { qSave(blob, name); say('The picture was saved. Now post it anywhere.'); } });
        } else { qSave(blob, name); say('The picture was saved to your device. Now post it anywhere.'); }
      });
    }, function(){ say(fail); });
  }
  function qCopy(text, done){
    var fallback = function(){
      try{ var t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); var ok = document.execCommand && document.execCommand('copy'); document.body.removeChild(t); done(!!ok); }catch(e){ done(false); }
    };
    try{ if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(function(){ done(true); }, fallback); return; } }catch(e){}
    fallback();
  }
  /* the address for mistake reports: the Contact address from App Settings when this page shows it, otherwise the built-in one */
  function qMistakeMail(){ var ml = document.getElementById('mailLink'), m = ml ? email(String(ml.getAttribute('href') || '').replace(/^mailto:/i, '')) : ''; return m || email(SITE.mail); }
  function buildShare(q){
    var url = qShareUrl(), full = qShareFull(q, url), box = el('div', 'sharebox'), row = el('div', 'sharerow'), msg = el('p', 'sharemsg');
    msg.setAttribute('aria-live', 'polite');
    box.appendChild(el('p', 'sharetitle', 'Share this question'));
    var say = function(t){ msg.textContent = t; };
    if(navigator.share){
      var nb = el('button', 'btn btn-primary', 'Share'); nb.type = 'button'; nb.id = 'shNative';
      nb.addEventListener('click', function(){ try{ navigator.share({ title: 'Question of the day', text: qShareBody(q), url: url }).catch(function(){}); }catch(e){} });
      row.appendChild(nb);
    }
    [['WhatsApp', 'https://wa.me/?text=' + encodeURIComponent(full)],
     ['Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url)],
     ['Telegram', 'https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(qShareBody(q))],
     ['X', 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(qShortText(q)) + '&url=' + encodeURIComponent(url)],
     ['Email', 'mailto:?subject=' + encodeURIComponent('Question of the day | Health Loksewa') + '&body=' + encodeURIComponent(full)]
    ].forEach(function(p){
      var a = el('a', 'btn btn-ghost', p[0]); a.href = p[1]; a.setAttribute('data-share', p[0].toLowerCase());
      if(p[0] !== 'Email'){ a.target = '_blank'; a.rel = 'noopener noreferrer'; a.setAttribute('aria-label', 'Share on ' + p[0] + ' (opens in a new tab)'); }
      row.appendChild(a);
    });
    var cp = el('button', 'btn btn-ghost', 'Copy text'); cp.type = 'button'; cp.id = 'shCopy';
    cp.addEventListener('click', function(){ qCopy(full, function(ok){ say(ok ? 'Copied. Now paste it anywhere.' : 'Could not copy on this device. Please use another button.'); }); });
    row.appendChild(cp);
    var pb = el('button', 'btn btn-ghost', 'Share as picture'); pb.type = 'button'; pb.id = 'shPic';
    pb.addEventListener('click', function(){ qPicture(q, { kind: 'question', format: 'square' }, say); });
    var sb = el('button', 'btn btn-ghost', 'Story picture'); sb.type = 'button'; sb.id = 'shStory';
    sb.addEventListener('click', function(){ qPicture(q, { kind: 'question', format: 'story' }, say); });
    var ab = el('button', 'btn btn-ghost', 'Answer picture'); ab.type = 'button'; ab.id = 'shAns'; ab.hidden = true;
    ab.addEventListener('click', function(){ qPicture(q, { kind: 'answer', format: 'square' }, say); });
    row.appendChild(pb); row.appendChild(sb); row.appendChild(ab); box.appendChild(row); box.appendChild(msg);
    box.appendChild(el('p', 'sharenote', 'Picture sizes: "Share as picture" is square (Facebook and Instagram posts). "Story picture" is tall (WhatsApp status, TikTok, Instagram stories). "Answer picture" appears after you answer, to post the next day.'));
    box.appendChild(el('p', 'sharenote', 'Tip: on Facebook, Instagram and TikTok the picture works best.'));
    var mp = el('p', 'sharenote'); mp.appendChild(document.createTextNode('Found a mistake in this question? '));
    var ma = el('a', 'sharemistake', 'Tell us'); ma.href = 'mailto:' + qMistakeMail() + '?subject=' + encodeURIComponent('Mistake in a question | Health Loksewa') + '&body=' + encodeURIComponent(qShareBody(q) + '\n\nWhat is wrong:\n');
    ma.addEventListener('click', function(){ ma.href = 'mailto:' + qMistakeMail() + '?subject=' + encodeURIComponent('Mistake in a question | Health Loksewa') + '&body=' + encodeURIComponent(qShareBody(q) + '\n\nWhat is wrong:\n'); });
    mp.appendChild(ma); box.appendChild(mp);
    return box;
  }

  function drawQotd(box, q){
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
        btns.forEach(function(x){
          x.disabled = true;
          if(x.getAttribute('data-letter') === q.ans){ x.classList.add('right'); x.appendChild(el('span', 'mark', 'Correct answer')); }
        });
        if(l !== q.ans){ b.classList.add('wrong'); b.appendChild(el('span', 'mark', 'Your answer')); }
        clear(res); res.className = 'qresult ' + (l === q.ans ? 'ok' : 'no');
        res.appendChild(el('b', null, l === q.ans ? 'Correct!' : 'Not quite. The correct answer is ' + q.ans + '.'));
        if(q.expl) res.appendChild(el('span', 'qexpl', q.expl));
        res.appendChild(el('span', 'qmore', 'Want more? Practise MCQs by subject in the app.'));
        var sa = box.querySelector('#shAns'); if(sa) sa.hidden = false;
      });
      btns.push(b); list.appendChild(b);
    });
    box.appendChild(list); box.appendChild(res);
    box.appendChild(buildShare(q));
  }
  all('[data-qotd]').forEach(function(box){
    var sec = box.closest ? box.closest('section') : null, started = false;
    var go = function(){
      if(started) return; started = true;
      getQotd().then(function(q){
        if(!q){ var none = box.getAttribute('data-none'); if(none){ clear(box); box.appendChild(el('p', 'empty', none)); } return; }
        drawQotd(box, q); if(sec) sec.hidden = false;
      });
    };
    /* On the Home page the question is fetched only when the visitor scrolls near it (one request fewer for everyone who just glances and leaves; it also appears BELOW the screen, so nothing jumps). On its own page it loads at once. */
    var anchor = document.getElementById(box.getAttribute('data-lazy-after') || '');
    if(!anchor) go();
    else if('IntersectionObserver' in window){ var io = new IntersectionObserver(function(es){ if(es.some(function(e){ return e.isIntersecting; })){ io.disconnect(); go(); } }, { rootMargin: '0px 0px 400px 0px' }); io.observe(anchor); }
    else window.addEventListener('scroll', go, { once: true, passive: true });
  });
  /* dictionary: the app's Dictionary tab, served in small pages (?letter= or ?q=), so the whole dictionary is never downloaded */
  var dictList = document.getElementById('dictList');
  if(dictList){
    var dS = { q: '', letter: 'A', offset: 0, req: 0, built: false, first: true };
    var dLoading = document.getElementById('dictLoading'), dTools = document.getElementById('dictTools'), dCount = document.getElementById('dictCount'), dMore = document.getElementById('dictMore'), dEmpty = document.getElementById('dictEmpty'), dError = document.getElementById('dictError'), dNone = document.getElementById('dictNone'), dAz = document.getElementById('dictAz'), dSearch = document.getElementById('dictSearch');
    var dClean = function(arr){ return (Array.isArray(arr) ? arr : []).slice(0, 100).map(function(t){ return t && typeof t === 'object' ? { term: stripTags(t.term, 80), definition: stripTags(t.definition, 600) } : null; }).filter(function(t){ return t && t.term; }); };
    var dBuildBar = function(counts){
      dS.built = true; clear(dAz);
      ['All'].concat('ABCDEFGHIJKLMNOPQRSTUVWXYZ#'.split('')).forEach(function(l){
        if(l === 'All') return;
        var n = (counts && hop.call(counts, l) && typeof counts[l] === 'number') ? counts[l] : 0;
        var b = el('button', 'fchip', l); b.type = 'button'; b.setAttribute('data-letter', l); b.setAttribute('aria-pressed', l === dS.letter && !dS.q ? 'true' : 'false');
        b.setAttribute('aria-label', (l === '#' ? 'Terms that do not start with A to Z' : 'Terms starting with ' + l) + ', ' + n);
        if(!n){ b.disabled = true; }
        b.addEventListener('click', function(){ dS.letter = l; dS.q = ''; dSearch.value = ''; all('button', dAz).forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); dLoad(false); });
        dAz.appendChild(b);
      });
    };
    var dLoad = function(append){
      var id = ++dS.req, off = append ? dS.offset + 25 : 0;
      var url = 'siteDictionary&offset=' + off + '&limit=25' + (dS.q ? '&q=' + encodeURIComponent(dS.q) : '&letter=' + encodeURIComponent(dS.letter));
      return getJSON(url, 9000).then(function(d){
        if(id !== dS.req) return;                                    /* an older answer that arrived late: ignore it */
        dLoading.hidden = true;
        if(!d || typeof d.total !== 'number' || !isFinite(d.total)){ if(!append) clear(dictList); dCount.textContent = ''; dMore.hidden = true; dEmpty.hidden = true; dError.hidden = false; if(dS.first) dTools.hidden = true; return; }
        dError.hidden = true;
        var counts = (d.letters && typeof d.letters === 'object') ? d.letters : {}, sum = 0;
        'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'.split('').forEach(function(l){ if(hop.call(counts, l) && typeof counts[l] === 'number') sum += counts[l]; });
        if(dS.first && !dS.q){
          dS.first = false;
          if(!sum){ dTools.hidden = true; dNone.hidden = false; clear(dictList); return; }
          if(!d.total){ var firstL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'.split('').filter(function(l){ return hop.call(counts, l) && counts[l] > 0; })[0]; if(firstL && firstL !== dS.letter){ dS.letter = firstL; dBuildBar(counts); return dLoad(false); } }
        }
        dS.first = false;
        if(!dS.built) dBuildBar(counts);
        dTools.hidden = false;
        if(!append) clear(dictList);
        dClean(d.terms).forEach(function(t){ var li = el('li', 'dictitem'); li.appendChild(el('b', 'dterm', t.term)); if(t.definition) li.appendChild(el('span', 'ddef', t.definition)); dictList.appendChild(li); });
        dS.offset = off;
        dEmpty.hidden = d.total > 0; dMore.hidden = off + 25 >= d.total;
        dCount.textContent = d.total ? (d.total + (d.total === 1 ? ' term' : ' terms') + (dS.q ? ' for "' + dS.q + '"' : ' under ' + dS.letter)) : '';
      });
    };
    var dTimer = null;
    dSearch.addEventListener('input', function(){
      clearTimeout(dTimer);
      dTimer = setTimeout(function(){
        var v = txt(dSearch.value, 40);
        if(v.length >= 2){ dS.q = v; all('button', dAz).forEach(function(x){ x.setAttribute('aria-pressed', 'false'); }); dLoad(false); }
        else if(v.length === 0 && dS.q){ dS.q = ''; all('button', dAz).forEach(function(x){ x.setAttribute('aria-pressed', x.getAttribute('data-letter') === dS.letter ? 'true' : 'false'); }); dLoad(false); }
      }, 400);
    });
    dMore.addEventListener('click', function(){ dLoad(true); });
    dLoad(false);
  }
  /* health days: the app's Health Days tab */
  var hdList = document.getElementById('hdList');
  if(hdList){
    var HD_CATS = ['International', 'National', 'Week', 'Month', 'Campaign', 'Other'];
    var hS = { q: '', month: -1, cat: 'All', exam: false, shown: 30 }, hAll = [];
    var hLoading = document.getElementById('hdLoading'), hTools = document.getElementById('hdTools'), hCount = document.getElementById('hdCount'), hMore = document.getElementById('hdMore'), hEmpty = document.getElementById('hdEmpty'), hNone = document.getElementById('hdNone'), hMonths = document.getElementById('hdMonths'), hCats = document.getElementById('hdCats'), hSearch = document.getElementById('hdSearch');
    var cleanDays = function(list){
      var out = [];
      (Array.isArray(list) ? list : []).slice(0, 500).forEach(function(it, i){
        if(out.length >= 400 || !it || typeof it !== 'object') return;
        var title = stripTags(it.title, 120); if(!title) return;
        var m = (typeof it.month === 'number' && isFinite(it.month) && it.month >= 0 && it.month <= 12) ? Math.floor(it.month) : 0;
        out.push({ i: i, date: stripTags(it.date, 60), month: m, title: title, description: stripTags(it.description, 400), theme: stripTags(it.theme, 120), organization: stripTags(it.organization, 120), keyMessage: stripTags(it.keyMessage, 300), examPoint: stripTags(it.examPoint, 300), category: HD_CATS.indexOf(it.category) !== -1 ? it.category : '', examRelevant: it.examRelevant === true });
      });
      out.sort(function(a, b){ var ma = a.month || 13, mb = b.month || 13; return (ma - mb) || (a.i - b.i); });
      return out;
    };
    var hFiltered = function(){
      var q = hS.q.toLowerCase();
      return hAll.filter(function(d){ return (hS.month === -1 || d.month === hS.month) && (hS.cat === 'All' || d.category === hS.cat) && (!hS.exam || d.examRelevant) && (!q || (d.title + ' ' + d.date + ' ' + d.theme + ' ' + d.organization + ' ' + d.description).toLowerCase().indexOf(q) !== -1); });
    };
    var hDraw = function(){
      var list = hFiltered(); clear(hdList);
      list.slice(0, hS.shown).forEach(function(d){
        var li = el('li', 'dayitem'); li.appendChild(el('div', 'dday', d.date || 'Date varies'));
        var body = el('div', 'dcontent'), h = el('h3', 'dtitle', d.title);
        if(d.examRelevant) h.appendChild(el('span', 'xpill', 'Exam'));
        body.appendChild(h);
        var meta = [d.theme, d.organization].filter(Boolean).join(' \u00B7 '); if(meta) body.appendChild(el('p', 'dmeta', meta));
        if(d.description) body.appendChild(el('p', 'dtext', d.description));
        if(d.keyMessage){ var k = el('p', 'dkey'); k.appendChild(el('b', null, 'Key message: ')); k.appendChild(document.createTextNode(d.keyMessage)); body.appendChild(k); }
        if(d.examPoint){ var x = el('p', 'dexam'); x.appendChild(el('b', null, 'Exam point: ')); x.appendChild(document.createTextNode(d.examPoint)); body.appendChild(x); }
        li.appendChild(body); hdList.appendChild(li);
      });
      hCount.textContent = list.length ? 'Showing ' + Math.min(list.length, hS.shown) + ' of ' + list.length + (list.length === 1 ? ' health day' : ' health days') : '';
      hEmpty.hidden = list.length > 0; hMore.hidden = list.length <= hS.shown;
    };
    var hChips = function(box, items, key){
      clear(box);
      items.forEach(function(it){
        var b = el('button', 'fchip', it.label); b.type = 'button'; b.setAttribute('aria-pressed', hS[key] === it.value ? 'true' : 'false');
        b.addEventListener('click', function(){ hS[key] = it.value; hS.shown = 30; all('button', box).forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); hDraw(); });
        box.appendChild(b);
      });
    };
    hSearch.addEventListener('input', function(){ hS.q = txt(hSearch.value, 80); hS.shown = 30; hDraw(); });
    hMore.addEventListener('click', function(){ hS.shown += 30; hDraw(); });
    getJSON('siteHealthDays', 9000).then(function(d){
      hAll = cleanDays(d && d.days); hLoading.hidden = true;
      if(!hAll.length){ showNone(hNone, ['siteHealthDays']); return; }
      var months = [], seen = Object.create(null), cats = [], cseen = Object.create(null), anyExam = false;
      hAll.forEach(function(x){ if(!(x.month in seen)){ seen[x.month] = 1; months.push(x.month); } if(x.category && !(x.category in cseen)){ cseen[x.category] = 1; cats.push(x.category); } if(x.examRelevant) anyExam = true; });
      var mi = [{ label: 'All months', value: -1 }].concat(months.map(function(m){ return { label: m ? HD_MONTHS[m - 1] : 'Date varies', value: m }; }));
      hChips(hMonths, mi, 'month');
      var ci = [{ label: 'All types', value: 'All' }].concat(cats.sort(function(a, b){ return HD_CATS.indexOf(a) - HD_CATS.indexOf(b); }).map(function(c){ return { label: c, value: c }; }));
      if(cats.length) hChips(hCats, ci, 'cat'); else hCats.hidden = true;
      if(anyExam){ var xb = el('button', 'fchip', 'Exam relevant'); xb.type = 'button'; xb.setAttribute('aria-pressed', 'false'); xb.addEventListener('click', function(){ hS.exam = !hS.exam; hS.shown = 30; xb.setAttribute('aria-pressed', hS.exam ? 'true' : 'false'); hDraw(); }); (cats.length ? hCats : hMonths).appendChild(xb); if(!cats.length) hCats.hidden = true; else hCats.hidden = false; }
      hTools.hidden = false; hDraw();
    });
  }
  /* public holidays: the owner's Public Holidays tab */
  var hoList = document.getElementById('hoList');
  if(hoList){
    var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var pad2 = function(n){ return (n < 10 ? '0' : '') + n; };
    var nowD = new Date(), todayS = nowD.getFullYear() + '-' + pad2(nowD.getMonth() + 1) + '-' + pad2(nowD.getDate());
    var oS = { year: 0, upcoming: true }, oAll = [];
    var oLoading = document.getElementById('hoLoading'), oTools = document.getElementById('hoTools'), oCount = document.getElementById('hoCount'), oEmpty = document.getElementById('hoEmpty'), oNone = document.getElementById('hoNone'), oYears = document.getElementById('hoYears'), oUp = document.getElementById('hoUpcoming');
    var cleanHol = function(list){
      var out = [];
      (Array.isArray(list) ? list : []).slice(0, 500).forEach(function(it){
        if(out.length >= 400 || !it || typeof it !== 'object') return;
        var date = isoDate(it.date), title = stripTags(it.title, 120); if(!date || !title) return;
        out.push({ date: date, title: title, nepali: stripTags(it.nepaliDate, 40), note: stripTags(it.note, 200) });
      });
      return out;
    };
    var oDraw = function(){
      var list = oAll.filter(function(h){ return +h.date.slice(0, 4) === oS.year && (!oS.upcoming || h.date >= todayS); });
      clear(hoList); var lastKey = '', ul = null;
      list.forEach(function(h){
        var key = h.date.slice(0, 7);
        if(key !== lastKey){ lastKey = key; hoList.appendChild(el('h3', 'homonth', HD_MONTHS[+h.date.slice(5, 7) - 1] + ' ' + h.date.slice(0, 4))); ul = el('ul', 'holilist'); hoList.appendChild(ul); }
        var li = el('li', 'holitem'), box = el('div', 'hodate'), p = h.date.split('-');
        box.appendChild(el('b', null, String(+p[2]))); box.appendChild(el('span', null, WD[new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay()]));
        var body = el('div', 'holbody'), t = el('b', 'holtitle', h.title);
        if(h.date === todayS) t.appendChild(el('span', 'xpill', 'Today'));
        body.appendChild(t);
        if(h.nepali) body.appendChild(el('span', 'dmeta', h.nepali));
        if(h.note) body.appendChild(el('span', 'dnote', h.note));
        li.appendChild(box); li.appendChild(body); ul.appendChild(li);
      });
      oCount.textContent = list.length ? list.length + (list.length === 1 ? ' holiday' : ' holidays') + ' in ' + oS.year : '';
      oEmpty.hidden = list.length > 0;
    };
    oUp.addEventListener('click', function(){ oS.upcoming = !oS.upcoming; oUp.setAttribute('aria-pressed', oS.upcoming ? 'true' : 'false'); oDraw(); });
    getJSON('sitePublicHolidays', 9000).then(function(d){
      oAll = cleanHol(d && d.holidays); oLoading.hidden = true;
      if(!oAll.length){ showNone(oNone, ['sitePublicHolidays']); return; }
      var years = [], ys = Object.create(null); oAll.forEach(function(h){ var y = +h.date.slice(0, 4); if(!(y in ys)){ ys[y] = 1; years.push(y); } }); years.sort(function(a, b){ return a - b; });
      var cur = nowD.getFullYear(); oS.year = years.indexOf(cur) !== -1 ? cur : (years.filter(function(y){ return y > cur; })[0] || years[years.length - 1]);
      var hasUpcoming = function(){ return oAll.some(function(h){ return +h.date.slice(0, 4) === oS.year && h.date >= todayS; }); };
      oS.upcoming = hasUpcoming(); oUp.setAttribute('aria-pressed', oS.upcoming ? 'true' : 'false');
      clear(oYears);
      years.forEach(function(y){
        var b = el('button', 'fchip', String(y)); b.type = 'button'; b.setAttribute('aria-pressed', y === oS.year ? 'true' : 'false');
        b.addEventListener('click', function(){ oS.year = y; oS.upcoming = hasUpcoming(); oUp.setAttribute('aria-pressed', oS.upcoming ? 'true' : 'false'); all('button', oYears).forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); oDraw(); });
        oYears.appendChild(b);
      });
      oTools.hidden = false; oDraw();
    });
  }


  /* ---------- study packs showcase (the "Site Products" tab): the website only SHOWS packs and sends students to the app: no price, no checkout ---------- */
  var pkList = document.getElementById('pkList');
  if(pkList){
    var PK_TYPES = ['Mock test', 'eBook', 'Course', 'Notes', 'Video', 'Other'];
    var pkS = { q: '', type: 'All', exam: 'All', shown: 24 }, pkAll = [];
    var pkLoading = document.getElementById('pkLoading'), pkTools = document.getElementById('pkTools'), pkCount = document.getElementById('pkCount'), pkMore = document.getElementById('pkMore'), pkEmpty = document.getElementById('pkEmpty'), pkNone = document.getElementById('pkNone'), pkTypesBox = document.getElementById('pkTypes'), pkExamsBox = document.getElementById('pkExams'), pkSearch = document.getElementById('pkSearch');
    var cleanPacks = function(list){
      var out = [];
      (Array.isArray(list) ? list : []).slice(0, 150).forEach(function(it){
        if(out.length >= 100 || !it || typeof it !== 'object') return;
        var name = stripTags(it.name, 100); if(!name) return;
        out.push({ name: name, type: PK_TYPES.indexOf(it.type) !== -1 ? it.type : 'Other', exam: stripTags(it.exam, 80), description: stripTags(it.description, 300), access: (it.access === 'Free' || it.access === 'Premium') ? it.access : '', link: https(it.link) });
      });
      return out;
    };
    var pkEx = function(p){ return String(p.exam || '').split(/[,;|]+/).map(function(x){ return x.trim(); }).filter(Boolean); };   /* one pack can be for several exams */
    var pkFiltered = function(){
      var q = pkS.q.toLowerCase();
      return pkAll.filter(function(p){ return (pkS.type === 'All' || p.type === pkS.type) && (pkS.exam === 'All' || pkEx(p).indexOf(pkS.exam) !== -1) && (!q || (p.name + ' ' + p.exam + ' ' + p.description + ' ' + p.type).toLowerCase().indexOf(q) !== -1); });
    };
    var pkDraw = function(){
      var list = pkFiltered(); clear(pkList);
      list.slice(0, pkS.shown).forEach(function(p){
        var li = el('li', 'pack'), tags = el('div', 'tags');
        tags.appendChild(el('span', 'xpill', p.type)); if(p.exam) tags.appendChild(el('span', 'xpill', p.exam)); li.appendChild(tags);
        li.appendChild(el('h3', null, p.name)); if(p.description) li.appendChild(el('p', null, p.description));
        var foot = el('div', 'foot'); if(p.access) foot.appendChild(el('b', 'access', p.access === 'Free' ? 'Free to start' : 'Premium'));
        var a = el('a', 'btn btn-primary', p.link ? 'Learn more' : 'Open in the app'), url = p.link || https(SITE.appUrl);
        if(url){ a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; } foot.appendChild(a); li.appendChild(foot); pkList.appendChild(li);
      });
      pkCount.textContent = list.length ? 'Showing ' + Math.min(list.length, pkS.shown) + ' of ' + list.length + (list.length === 1 ? ' pack' : ' packs') : '';
      pkEmpty.hidden = list.length > 0; pkMore.hidden = list.length <= pkS.shown;
    };
    var pkChips = function(box, values, key){
      clear(box);
      values.forEach(function(v){
        var b = el('button', 'fchip', v === 'All' ? (key === 'type' ? 'All kinds' : 'All exams') : v); b.type = 'button'; b.setAttribute('aria-pressed', pkS[key] === v ? 'true' : 'false');
        b.addEventListener('click', function(){ pkS[key] = v; pkS.shown = 24; all('button', box).forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); pkDraw(); });
        box.appendChild(b);
      });
    };
    pkSearch.addEventListener('input', function(){ pkS.q = txt(pkSearch.value, 80); pkS.shown = 24; pkDraw(); });
    pkMore.addEventListener('click', function(){ pkS.shown += 24; pkDraw(); });
    getJSON('siteProducts', 9000).then(function(d){
      pkAll = cleanPacks(d && d.products); pkLoading.hidden = true;
      if(!pkAll.length){ showNone(pkNone, ['siteProducts']); return; }
      var types = [], tseen = Object.create(null), exams = [], eseen = Object.create(null);
      pkAll.forEach(function(p){ if(!(p.type in tseen)){ tseen[p.type] = 1; types.push(p.type); } pkEx(p).forEach(function(x){ if(!(x in eseen)){ eseen[x] = 1; exams.push(x); } }); });
      types.sort(function(a, b){ return PK_TYPES.indexOf(a) - PK_TYPES.indexOf(b); });
      if(types.length > 1) pkChips(pkTypesBox, ['All'].concat(types), 'type'); else pkTypesBox.hidden = true;
      if(exams.length > 1) pkChips(pkExamsBox, ['All'].concat(exams), 'exam'); else pkExamsBox.hidden = true;
      pkTools.hidden = false; pkDraw();
    });
  }


  /* ---------- FAQs, testimonials, company details and the enquiry form (Phase 6) ---------- */
  var fqList = document.getElementById('fqList');
  if(fqList){
    var fS = { q: '', cat: 'All', shown: 30 }, fAll = [];
    var fLoading = document.getElementById('fqLoading'), fTools = document.getElementById('fqTools'), fCount = document.getElementById('fqCount'), fMore = document.getElementById('fqMore'), fEmpty = document.getElementById('fqEmpty'), fNone = document.getElementById('fqNone'), fCats = document.getElementById('fqCats'), fSearch = document.getElementById('fqSearch');
    var cleanFaqs = function(list){
      var out = [];
      (Array.isArray(list) ? list : []).slice(0, 150).forEach(function(it){
        if(out.length >= 100 || !it || typeof it !== 'object') return;
        var q = stripTags(it.question, 200), a = stripTags(it.answer, 800); if(!q || !a) return;
        out.push({ q: q, a: a, cat: stripTags(it.category, 40) });
      });
      return out;
    };
    var fFiltered = function(){
      var q = fS.q.toLowerCase();
      return fAll.filter(function(f){ return (fS.cat === 'All' || f.cat === fS.cat) && (!q || (f.q + ' ' + f.a).toLowerCase().indexOf(q) !== -1); });
    };
    var fDraw = function(){
      var list = fFiltered(); clear(fqList);
      list.slice(0, fS.shown).forEach(function(f){ var d = el('details'), s = el('summary', null, f.q); d.appendChild(s); d.appendChild(el('div', 'ans', f.a)); fqList.appendChild(d); });
      fCount.textContent = list.length ? 'Showing ' + Math.min(list.length, fS.shown) + ' of ' + list.length + (list.length === 1 ? ' question' : ' questions') : '';
      fEmpty.hidden = list.length > 0; fMore.hidden = list.length <= fS.shown;
    };
    fSearch.addEventListener('input', function(){ fS.q = txt(fSearch.value, 80); fS.shown = 30; fDraw(); });
    fMore.addEventListener('click', function(){ fS.shown += 30; fDraw(); });
    getJSON('siteFaqs', 9000).then(function(d){
      fAll = cleanFaqs(d && d.faqs); fLoading.hidden = true;
      var fDef = document.getElementById('fqDefaults');
      if(!fAll.length){
        if(fDef){   /* no questions in the Sheet (or it did not answer): the answers written in the page stay, and can be searched */
          var dItems = all('details', fDef); fTools.hidden = false; fCats.hidden = true;
          fSearch.addEventListener('input', function(){ var q = txt(fSearch.value, 80).toLowerCase(), n = 0; dItems.forEach(function(it){ var ok = !q || it.textContent.toLowerCase().indexOf(q) !== -1; it.hidden = !ok; if(ok) n++; }); fEmpty.hidden = n > 0; fCount.textContent = ''; });
          return;
        }
        showNone(fNone, ['siteFaqs']); return;
      }
      if(fDef) fDef.hidden = true;
      var cats = [], seen = Object.create(null); fAll.forEach(function(f){ if(f.cat && !(f.cat in seen) && cats.length < 12){ seen[f.cat] = 1; cats.push(f.cat); } });
      if(cats.length > 1){
        clear(fCats);
        ['All'].concat(cats).forEach(function(c){
          var b = el('button', 'fchip', c === 'All' ? 'All topics' : c); b.type = 'button'; b.setAttribute('aria-pressed', fS.cat === c ? 'true' : 'false');
          b.addEventListener('click', function(){ fS.cat = c; fS.shown = 30; all('button', fCats).forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); fDraw(); });
          fCats.appendChild(b);
        });
      } else { fCats.hidden = true; }
      fTools.hidden = false; fDraw();
    });
  }
  /* testimonials: the backend sends only the ones the student agreed to (Permission = Yes); the page also re-checks every field */
  var testiP = null;
  function getTesti(){
    if(!testiP) testiP = getJSON('siteTestimonials', 9000).then(function(d){
      var out = [];
      (Array.isArray(d && d.testimonials) ? d.testimonials : []).slice(0, 20).forEach(function(it){
        if(out.length >= 12 || !it || typeof it !== 'object') return;
        var name = stripTags(it.name, 60), text = stripTags(it.text, 300); if(!name || !text) return;
        out.push({ name: name, text: text, role: stripTags(it.role, 60) });
      });
      return out;
    });
    return testiP;
  }
  all('[data-testi]').forEach(function(ul){
    var sec = ul.closest ? ul.closest('section') : null, started = false;
    var go = function(){
      if(started) return; started = true;
      getTesti().then(function(list){
        if(!list.length) return; clear(ul);
        list.forEach(function(t){
          var li = el('li', 'quote'), bq = el('blockquote'); bq.appendChild(el('p', null, t.text)); li.appendChild(bq);
          var who = el('p', 'who'); who.appendChild(el('b', null, t.name)); if(t.role) who.appendChild(document.createTextNode(' \u00B7 ' + t.role)); li.appendChild(who); ul.appendChild(li);
        });
        if(sec) sec.hidden = false;
      });
    };
    /* On the Home page the testimonials are fetched only when the visitor scrolls near them (Home keeps its 3 backend calls); on the About page they load at once. */
    var anchor = document.getElementById(ul.getAttribute('data-lazy-after') || '');
    if(!anchor) go();
    else if('IntersectionObserver' in window){ var io = new IntersectionObserver(function(es){ if(es.some(function(e){ return e.isIntersecting; })){ io.disconnect(); go(); } }, { rootMargin: '0px 0px 400px 0px' }); io.observe(anchor); }
    else window.addEventListener('scroll', go, { once: true, passive: true });
  });
  /* company details (Contact page) */
  var coList = document.getElementById('companyList');
  if(coList){
    var CO_LABELS = ['Organisation', 'Registration number', 'PAN number', 'Address', 'Phone', 'Email', 'Support hours', 'About'];
    getJSON('siteCompany', 9000).then(function(d){
      var n = 0; clear(coList);
      (Array.isArray(d && d.company) ? d.company : []).slice(0, 8).forEach(function(it){
        if(!it || typeof it !== 'object' || CO_LABELS.indexOf(it.label) === -1) return;
        var v = stripTags(it.value, 400); if(!v) return;
        coList.appendChild(el('dt', null, it.label)); coList.appendChild(el('dd', null, v)); n++;
      });
      if(n){ var box = document.getElementById('companyBox'); if(box) box.hidden = false; }
    });
  }
  /* enquiry form: it only builds an email in the visitor's own email app; nothing is sent from the website and nothing is stored */
  var enqForm = document.getElementById('enqForm');
  if(enqForm){
    var eName = document.getElementById('enqName'), eTopic = document.getElementById('enqTopic'), eMsg = document.getElementById('enqMsg'), eCount = document.getElementById('enqCount'), eErr = document.getElementById('enqErr'), eNote = document.getElementById('enqNote');
    var TOPICS = ['Question about the app', 'Premium or payment', 'Report a problem', 'Suggest content', 'Other'];
    eMsg.addEventListener('input', function(){ eCount.textContent = eMsg.value.length + ' / 1000'; });
    var showErr = function(t){ eErr.textContent = t; eErr.hidden = false; eNote.hidden = true; };
    enqForm.addEventListener('submit', function(ev){
      ev.preventDefault();
      var clean = function(v, max){ return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/\r\n?/g, '\n').trim().slice(0, max); };
      var name = clean(eName.value, 60).replace(/\s+/g, ' '), topic = TOPICS.indexOf(eTopic.value) !== -1 ? eTopic.value : 'Other', msg = clean(eMsg.value, 1000);
      if(msg.length < 10){ showErr('Please write at least 10 letters so we can help you.'); eMsg.focus(); return; }
      var ml = document.getElementById('mailLink'), to = email(ml ? String(ml.getAttribute('href') || '').replace(/^mailto:/i, '') : '');
      if(!to){ showErr('Our email address is not available right now. Please use one of the links below.'); return; }
      var subject = 'Health Loksewa website: ' + topic, body = (name ? 'Name: ' + name + '\n' : '') + 'Topic: ' + topic + '\n\n' + msg;
      var url = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      if(url.length > 1900){ showErr('Your message is too long for an email link. Please make it a little shorter.'); return; }
      eErr.hidden = true;
      var a = document.createElement('a'); a.href = url; a.style.display = 'none'; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      eNote.textContent = 'Your email app should open with your message ready. If nothing opens, please write to ' + to + '.'; eNote.hidden = false;
    });
  }


  /* ---------- more calculators (Phase 7): sample size, risk and odds, BSA, IV drip rate. The sample size and risk-and-odds formulas are the SAME as the Health Loksewa app. Plain functions, no eval, nothing is sent anywhere. ---------- */
  var CALC = {
    Z: { '90': 1.645, '95': 1.96, '99': 2.576 },
    num: function(v){ if(v === null || v === undefined) return NaN; var s = String(v).trim(); return s === '' ? NaN : Number(s); },
    sampleSize: function(o){
      var z = CALC.Z[String(o.conf)]; if(!z) return { error: 'Please choose a confidence level.' };
      var pct = isNaN(o.pct) ? 50 : o.pct, margin = isNaN(o.margin) ? 5 : o.margin;
      if(!(pct >= 1 && pct <= 99)) return { error: 'The expected proportion must be between 1 and 99 percent (leave it empty if you do not know: 50 is used).' };
      if(!(margin >= 0.1 && margin <= 50)) return { error: 'The margin of error must be between 0.1 and 50 percent (leave it empty to use 5).' };
      var pop = isNaN(o.pop) ? 0 : o.pop; if(pop < 0 || (pop > 0 && pop < 1) || pop > 1e8) return { error: 'The population size must be a whole number from 1 to 100,000,000, or empty.' };
      var non = isNaN(o.non) ? 0 : o.non; if(non < 0 || non > 90) return { error: 'The expected non-response must be between 0 and 90 percent, or empty.' };
      var p = pct / 100, e = margin / 100, n0 = (z * z * p * (1 - p)) / (e * e), n = n0;
      if(pop > 0) n = n / (1 + ((n - 1) / pop));
      var finalN = Math.ceil(n), out = { n: finalN, n0: Math.ceil(n0), z: z, corrected: pop > 0, conf: String(o.conf), pct: pct, margin: margin, pop: pop };
      if(non > 0){ out.non = non; out.withNon = Math.ceil(finalN / (1 - non / 100)); }
      return out;
    },
    riskOdds: function(o){
      var A = o.a, B = o.b, C = o.c, D = o.d;
      if([A, B, C, D].some(function(v){ return isNaN(v) || v < 0 || v !== Math.floor(v) || v > 1e8; }) || (A + B) <= 0 || (C + D) <= 0 || B <= 0 || C <= 0) return { error: 'Please enter whole numbers for all four boxes (B and C must be greater than 0).' };
      var rE = A / (A + B), rU = C / (C + D), rr = rE / rU, or = (A * D) / (B * C), rd = rE - rU, out = { riskE: rE, riskU: rU, rr: rr, or: or, rd: rd, nnt: rd !== 0 ? Math.ceil(Math.abs(1 / rd)) : null, rrCI: null, orCI: null };
      if(A > 0){ var se1 = Math.sqrt(1 / A - 1 / (A + B) + 1 / C - 1 / (C + D)); out.rrCI = [Math.exp(Math.log(rr) - 1.96 * se1), Math.exp(Math.log(rr) + 1.96 * se1)]; }
      if(A > 0 && D > 0){ var se2 = Math.sqrt(1 / A + 1 / B + 1 / C + 1 / D); out.orCI = [Math.exp(Math.log(or) - 1.96 * se2), Math.exp(Math.log(or) + 1.96 * se2)]; }
      return out;
    },
    bsa: function(o){
      if(!(o.kg >= 2 && o.kg <= 500) || !(o.cm >= 50 && o.cm <= 260)) return { error: 'Please enter the weight in kg (2 to 500) and the height in cm (50 to 260).' };
      return { bsa: Math.sqrt((o.cm * o.kg) / 3600) };
    },
    ivDrip: function(o){
      var f = Number(o.factor); if([10, 15, 20, 60].indexOf(f) === -1) return { error: 'Please choose the drop factor printed on the infusion set.' };
      var h = isNaN(o.hours) ? 0 : o.hours, m = isNaN(o.mins) ? 0 : o.mins, vol = o.vol;
      if(!(vol >= 1 && vol <= 5000) || vol !== Math.floor(vol)) return { error: 'The volume must be a whole number of mL from 1 to 5000.' };
      if(h < 0 || h > 72 || h !== Math.floor(h) || m < 0 || m > 59 || m !== Math.floor(m)) return { error: 'Please enter whole hours (0 to 72) and minutes (0 to 59).' };
      var mins = h * 60 + m; if(mins < 1 || mins > 4320) return { error: 'The time must be from 1 minute to 72 hours.' };
      var dpm = (vol * f) / mins;
      return { dpm: dpm, rounded: Math.round(dpm), mlh: vol / (mins / 60), secPerDrop: dpm > 0 ? 60 / dpm : null, mins: mins, factor: f };
    }
  };
  var f2 = function(x){ return (Math.round(x * 100) / 100).toFixed(2); };
  function calcForm(formId, outId, run){
    var form = document.getElementById(formId); if(!form) return;
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var out = document.getElementById(outId); clear(out); out.classList.remove('err');
      var r = run(function(id){ return CALC.num(document.getElementById(id).value); }, function(id){ return document.getElementById(id).value; });
      if(r && r.error){ out.classList.add('err'); out.textContent = r.error; return; }
      if(r && r.lines){ r.lines.forEach(function(l, i){ if(i === 0) out.appendChild(el('b', null, l)); else out.appendChild(el('span', 'small', l)); }); }
    });
  }
  calcForm('ssForm', 'ssOut', function(v, raw){
    var r = CALC.sampleSize({ pct: v('ssProp'), margin: v('ssMargin'), conf: raw('ssConf'), pop: v('ssPop'), non: v('ssNon') }); if(r.error) return r;
    var L = ['Required sample size: ' + r.n, 'At ' + r.conf + '% confidence, with a margin of error of ' + r.margin + '% and an expected proportion of ' + r.pct + '%' + (r.corrected ? ', corrected for a population of ' + r.pop : '') + '.'];
    if(r.corrected) L.push('Without the population correction the number would be ' + r.n0 + '.');
    if(r.withNon) L.push('With ' + r.non + '% expected non-response, invite about ' + r.withNon + ' people.');
    L.push('This is the usual formula for a simple random survey. A study with groups, clusters or comparisons needs a different calculation: ask a statistician.');
    return { lines: L };
  });
  calcForm('roForm', 'roOut', function(v){
    var r = CALC.riskOdds({ a: v('roA'), b: v('roB'), c: v('roC'), d: v('roD') }); if(r.error) return r;
    var L = ['Relative risk (RR): ' + f2(r.rr) + (r.rrCI ? '  (95% CI ' + f2(r.rrCI[0]) + ' to ' + f2(r.rrCI[1]) + ')' : ''), 'Odds ratio (OR): ' + f2(r.or) + (r.orCI ? '  (95% CI ' + f2(r.orCI[0]) + ' to ' + f2(r.orCI[1]) + ')' : ''),
      'Risk in the exposed: ' + f2(r.riskE * 100) + '%. Risk in the unexposed: ' + f2(r.riskU * 100) + '%.', 'Risk difference (attributable risk): ' + f2(r.rd * 100) + '%.', 'Number needed to treat or harm (NNT): ' + (r.nnt === null ? 'not defined (no difference)' : r.nnt)];
    var ci = r.rrCI, ref = r.rr > 1 ? 'The risk is higher in the exposed group.' : r.rr < 1 ? 'The risk is lower in the exposed group.' : 'The risk is the same in both groups.';
    L.push(ref + (ci ? (ci[0] <= 1 && ci[1] >= 1 ? ' The 95% interval includes 1, so this result could be due to chance.' : ' The 95% interval does not include 1.') : ''));
    L.push('The odds ratio is the right measure for a case-control study. The relative risk is the right measure for a cohort study.');
    return { lines: L };
  });
  calcForm('bsaForm', 'bsaOut', function(v){
    var r = CALC.bsa({ kg: v('bsaKg'), cm: v('bsaCm') }); if(r.error) return r;
    return { lines: ['Body surface area: ' + f2(r.bsa) + ' square metres', 'Mosteller formula: the square root of (height in cm times weight in kg, divided by 3600). For adults; it is used to learn how doses are scaled, never to decide a dose.'] };
  });
  calcForm('ivForm', 'ivOut', function(v, raw){
    var r = CALC.ivDrip({ vol: v('ivVol'), hours: v('ivHours'), mins: v('ivMins'), factor: raw('ivDrop') }); if(r.error) return r;
    var L = [r.rounded < 1 ? 'Less than 1 drop per minute' : 'About ' + r.rounded + ' drops per minute'];
    if(r.rounded < 1) L.push('This is too slow to count by drops. In real care an infusion pump or a senior nurse is needed.');
    else { L.push('That is about one drop every ' + (Math.round(r.secPerDrop * 10) / 10) + ' seconds.'); if(r.rounded > 200) L.push('This is a very fast rate. Please check the volume, the time and the drop factor.'); }
    L.push('Flow: about ' + (Math.round(r.mlh * 10) / 10) + ' mL per hour.');
    L.push('Formula: drops per minute = volume in mL times drop factor, divided by the time in minutes. For learning only: follow the doctor\'s order and your hospital protocol.');
    return { lines: L };
  });

  /* press / (a slash) on any page to search: on the search page it jumps into the search box; anywhere else it opens the search page. Never while typing in a field. */
  document.addEventListener('keydown', function(e){
    if(e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    var a = document.activeElement, tag = a && a.tagName ? a.tagName : '';
    if(tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (a && a.isContentEditable)) return;
    e.preventDefault();
    var si = document.getElementById('sInput'); if(si){ si.focus(); } else { location.href = 'search.html'; }
  });

  /* ---------- 'New' badge (a date from today back to 7 days ago), exam pages, text size ---------- */
  function isRecent(iso){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''))) return false;
    var p = iso.split('-'), d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])), t = new Date(); t.setHours(0, 0, 0, 0);
    var diff = Math.round((t.getTime() - d.getTime()) / 86400000); return diff >= 0 && diff <= 7;
  }
  var exPacks = document.getElementById('exPacks');
  if(exPacks){
    var exNames = String(exPacks.getAttribute('data-exam-names') || '').toLowerCase().split('|').filter(Boolean), exSec = document.getElementById('exPacksSec');
    getJSON('siteProducts', 9000).then(function(d){
      var out = [];
      (d && Array.isArray(d.products) ? d.products : []).slice(0, 150).forEach(function(it){
        if(out.length >= 12 || !it || typeof it !== 'object') return;
        var name = stripTags(it.name, 100), exam = stripTags(it.exam, 80).toLowerCase(); if(!name || !(/^all\b/.test(exam) || exam.split(/[,;|]+/).some(function(x){ return exNames.indexOf(x.trim()) !== -1; }))) return;
        out.push({ name: name, type: ['Mock test', 'eBook', 'Course', 'Notes', 'Video'].indexOf(it.type) !== -1 ? it.type : 'Other', description: stripTags(it.description, 300), access: (it.access === 'Free' || it.access === 'Premium') ? it.access : '', link: https(it.link) });
      });
      if(!out.length) return;
      clear(exPacks);
      out.forEach(function(p){
        var li = el('li', 'pack'), tags = el('div', 'tags'); tags.appendChild(el('span', 'xpill', p.type)); li.appendChild(tags);
        li.appendChild(el('h3', null, p.name)); if(p.description) li.appendChild(el('p', null, p.description));
        var foot = el('div', 'foot'); if(p.access) foot.appendChild(el('b', 'access', p.access === 'Free' ? 'Free to start' : 'Premium'));
        var a = el('a', 'btn btn-primary', p.link ? 'Learn more' : 'Open in the app'), url = p.link || https(SITE.appUrl);
        if(url){ a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; } foot.appendChild(a); li.appendChild(foot); exPacks.appendChild(li);
      });
      exSec.hidden = false;
    });
  }
  /* text size: three steps, remembered in this browser only */
  (function(){
    var KEY = 'hl:fs', SIZES = [100, 115, 130], LABELS = ['Normal text', 'Large text', 'Larger text'], SHORT = ['A', 'A+', 'A++'], cur = 100;
    try{ var v = Number(localStorage.getItem(KEY)); if(SIZES.indexOf(v) !== -1) cur = v; }catch(e){}
    document.documentElement.style.fontSize = cur + '%'; document.documentElement.style.setProperty('--fs', String(cur / 100));
    var foot = document.querySelector('footer .wrap'); if(!foot) return;
    var box = el('div', 'textsize'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Text size'); box.appendChild(el('span', null, 'Text size'));
    SIZES.forEach(function(sz, i){
      var b = el('button', 'tsbtn', SHORT[i]); b.type = 'button'; b.setAttribute('aria-label', LABELS[i]); b.setAttribute('aria-pressed', sz === cur ? 'true' : 'false'); b.setAttribute('data-size', String(sz));
      b.addEventListener('click', function(){
        cur = sz; document.documentElement.style.fontSize = cur + '%'; document.documentElement.style.setProperty('--fs', String(cur / 100)); window.dispatchEvent(new Event('hl-fit')); try{ localStorage.setItem(KEY, String(cur)); }catch(e){}
        all('.tsbtn').forEach(function(x){ x.setAttribute('aria-pressed', Number(x.getAttribute('data-size')) === cur ? 'true' : 'false'); });
      });
      box.appendChild(b);
    });
    /* "Time here" lives beside the text size (it used to be a box in the second bar) */
    var tm = el('span', 'ts-time'); tm.appendChild(document.createTextNode('Time here: ')); var tb = el('b', null, ''); tb.id = 'tsSpent3'; tm.appendChild(tb); box.appendChild(tm);
    var disc = foot.querySelector('.disc'); if(disc) foot.insertBefore(box, disc); else foot.appendChild(box);
  })();


  /* ---------- optional website sign-in: the same account as the app. Hidden unless SITE.signIn is true or this browser was switched on with ?signin=1. auth.js loads only when needed. ---------- */
  (function(){
    var on = SITE.signIn === true, kT = 'hl:signin-test', kA = 'hl:auth', stored = '';
    try{
      var q = location.search; if(/[?&]signin=1(&|$)/.test(q)) localStorage.setItem(kT, '1'); if(/[?&]signin=0(&|$)/.test(q)) localStorage.removeItem(kT);
      if(localStorage.getItem(kT) === '1') on = true; stored = (localStorage.getItem(kA) || '').slice(0, 20);
    }catch(e){}
    var ul = on ? document.querySelector('nav.main ul') : null; if(!ul) return;
    document.documentElement.className += ' hl-si';   /* with the extra button the inline menu does not fit: the compact Menu button is used on every screen size */
    var li = document.createElement('li'); li.className = 'signin-li';
    var b = document.createElement('button'); b.type = 'button'; b.id = 'siBtn'; b.className = 'btn btn-ghost btn-sm'; b.setAttribute('aria-haspopup', 'dialog'); b.textContent = stored ? 'Hi, ' + stored : 'Sign in';
    li.appendChild(b); ul.appendChild(li);   /* after the Open the app item */
    var loading = null;
    function siFail(btn){ var old = btn.textContent; btn.textContent = 'Opening the app to sign in…'; btn.disabled = true; setTimeout(function(){ if(https(SITE.appUrl)) location.href = SITE.appUrl; else { btn.disabled = false; btn.textContent = old; } }, 1600); }
    function load(){
      if(window.HLAuth) return Promise.resolve(window.HLAuth);
      if(!loading) loading = new Promise(function(res, rej){ var s = document.createElement('script'); s.src = 'auth.js'; s.onload = function(){ if(window.HLAuth) res(window.HLAuth); else { loading = null; rej(); } }; s.onerror = function(){ loading = null; rej(); }; document.head.appendChild(s); });
      return loading;
    }
    b.addEventListener('click', function(){
      b.disabled = true;
      load().then(function(a){ b.disabled = false; a.open(b); }, function(){ b.disabled = false; siFail(b); });   /* if the sign-in program cannot load, say so, then open the app, where sign-in is always there */
    });
    /* the same two buttons in the HEADER BAR (beside Menu), so nobody has to open the menu to find them */
    var bar = document.querySelector('header.site .bar'), tg = document.getElementById('navToggle');
    if(bar && tg){
      var sb = document.createElement('div'); sb.className = 'si-bar'; var app = ul.querySelector('a[data-app]');
      if(app){ var oa = app.cloneNode(true); oa.className += ' si-open'; sb.appendChild(oa); }
      var dl = document.createElement('a'); dl.className = 'btn btn-ghost btn-sm si-dash'; dl.href = 'dashboard.html'; dl.textContent = 'Dashboard'; dl.hidden = !/^Hi, /.test(b.textContent);
      if(location.pathname.replace(/^.*\//, '') === 'dashboard.html') dl.setAttribute('aria-current', 'page');
      sb.appendChild(dl);
      try{ new MutationObserver(function(){ dl.hidden = !/^Hi, /.test(b.textContent); }).observe(b, { childList: true, characterData: true, subtree: true }); }catch(e){}
      var t2 = document.createElement('button'); t2.type = 'button'; t2.id = 'siTop'; t2.className = 'btn btn-ghost btn-sm si-top'; t2.setAttribute('aria-haspopup', 'dialog'); t2.textContent = b.textContent; sb.appendChild(t2); bar.insertBefore(sb, tg);
      t2.addEventListener('click', function(){ t2.disabled = true; load().then(function(a){ t2.disabled = false; a.open(t2); }, function(){ t2.disabled = false; siFail(t2); }); });
      var root = document.documentElement, ft = null;
      /* WIDE SCREENS show the full menu bar (page links, then Open the app, then Sign in); if it does not fit (very large text, a long name, Nepali) the compact header is used instead */
      function fit(){ root.classList.remove('hl-narrow'); if(!window.matchMedia || !window.matchMedia('(min-width:1340px)').matches) return; if(bar.scrollWidth > bar.clientWidth + 1 || bar.getBoundingClientRect().height > 84) root.classList.add('hl-narrow'); }
      function fitSoon(){ clearTimeout(ft); ft = setTimeout(fit, 60); }
      try{ new MutationObserver(function(){ t2.textContent = b.textContent; fitSoon(); }).observe(b, { childList: true, characterData: true, subtree: true }); }catch(e){}
      window.addEventListener('resize', fitSoon); window.addEventListener('hl-fit', fitSoon);
      try{ if(document.fonts && document.fonts.ready) document.fonts.ready.then(fit); }catch(e){}
      fit();
    }
    /* An "Admin" link appears in the menu ONLY for a signed-in owner account (the server says who is an owner). Everyone else never sees it. The admin page checks the owner again on the server, so this link is only a shortcut. */
    function addAdmin(){
      window.HL_ADMIN_ = true; try{ localStorage.setItem('hl:myexams', JSON.stringify({ e: 'all', o: 1, t: Date.now() })); }catch(e0){} try{ window.dispatchEvent(new Event('hl-admin')); }catch(e){}
      if(document.getElementById('admLi')) return;
      var more = ul.querySelectorAll('li.more'), x = document.createElement('li'); x.className = 'more'; x.id = 'admLi';
      var l = document.createElement('a'); l.href = 'admin.html'; l.textContent = 'Admin'; x.appendChild(l);
      if(more.length) more[more.length - 1].parentNode.insertBefore(x, more[more.length - 1].nextSibling); else ul.appendChild(x);
      try{ if(window.HLQuickAdmin_) window.HLQuickAdmin_(); }catch(e){}
      try{ window.dispatchEvent(new Event('hl-fit')); }catch(e){}
    }
    function ownerCheck(a){
      var tries = 0;
      (function go(){
        var uid = ''; try{ uid = a.uid ? a.uid() : ''; }catch(e){}
        if(!uid){ if(++tries < 10) setTimeout(go, 900); return; }
        try{ if(sessionStorage.getItem('hl:own') === uid){ addAdmin(); return; } }catch(e){}
        Promise.resolve(a.token()).then(function(tk){
          if(!tk) return;
          return fetch('https://script.google.com/macros/s/AKfycbzi3jXFZBOLPef9lA2--JT4ApsbTEG44ekplM8o1axL7K5mY4NPyCeEDX8PWaiyB3Dj2w/exec', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ idToken: tk, action: 'whoAmI' }) })
            .then(function(r){ return r.json(); }).then(function(d){ if(d && d.ok && d.owner === true){ try{ sessionStorage.setItem('hl:own', uid); }catch(e){} addAdmin(); } });
        }).catch(function(){});
      })();
    }
    if(stored){ var idle = window.requestIdleCallback || function(f){ setTimeout(f, 1500); }; idle(function(){ load().then(function(a){ a.init(); ownerCheck(a); }, function(){}); }); }
  })();
  /* SMART SEARCH helpers (used by the Library and the Search page). The same cleaning is applied to the words typed and to the words searched, so
     "Past Questions" finds "past question", "license" finds "licence", "PQ" finds "past question". All words must be present, in any order. */
  function qStem(w){ return (w.length > 3 && /s$/.test(w) && !/(ss|us|is)$/.test(w)) ? w.slice(0, -1) : w; }
  function qNorm(t){
    t = String(t == null ? '' : t).toLowerCase().replace(/licen[cs]e/g, 'licence').replace(/\bpqs?\b/g, 'past question').replace(/\bmcqs\b/g, 'mcq').replace(/[^a-z0-9\u0900-\u097f\s]+/g, ' ');
    return t.split(/\s+/).filter(Boolean).map(qStem).join(' ');
  }
  function qTokens(q){ return qNorm(q).split(' ').filter(function(w){ return w.length >= 2; }).slice(0, 8); }
  function qDist(a, b, max){
    if(Math.abs(a.length - b.length) > max) return max + 1;
    var prev = [], cur = [], i, j; for(j = 0; j <= b.length; j++) prev[j] = j;
    for(i = 1; i <= a.length; i++){ cur[0] = i; var best = i; for(j = 1; j <= b.length; j++){ cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1)); if(cur[j] < best) best = cur[j]; } if(best > max) return max + 1; var t = prev; prev = cur; cur = t; }
    return prev[b.length];
  }
  /* a typing-mistake helper: for a word that is in none of the searched words, the closest searched word (1 letter wrong for 4 to 6 letters, 2 for longer words). vocab = array of normalised words. Returns the new list of words, or null. */
  function qFuzzy(toks, vocab){
    var seen = Object.create(null), list = [], changed = false; (vocab || []).forEach(function(w){ if(w.length >= 3 && !seen[w]){ seen[w] = 1; list.push(w); } });
    var out = toks.map(function(t){
      if(t.length < 4) return t;
      for(var i = 0; i < list.length; i++){ if(list[i].indexOf(t) === 0) return t; }
      var max = t.length >= 7 ? 2 : 1, best = null, bd = max + 1;
      for(var k = 0; k < list.length; k++){ var d = qDist(t, list[k], max); if(d < bd){ bd = d; best = list[k]; } }
      if(best){ changed = true; return best; } return t;
    });
    return changed ? out : null;
  }
  window.HLSite = { payMount: payMount, payLib: payLib, SITE: SITE, https: https, email: email, txt: txt, niceDate: niceDate, DEFAULT_LINKS: DEFAULT_LINKS, cleanNews: cleanNews, cleanLinks: cleanLinks, cleanDocs: cleanDocs, cleanQotd: cleanQotd, calc: CALC, netFail: netFail, u: { qNorm: qNorm, qTokens: qTokens, qFuzzy: qFuzzy, el: el, clear: clear, all: all, txt: txt, stripTags: stripTags, isoDate: isoDate, niceDate: niceDate, https: https, getJSON: getJSON, getNews: getNews, getDocs: getDocs, cleanNews: cleanNews, cleanDocs: cleanDocs } };
})();


/* 3D tilt on cards (mouse only; off for touch screens and for people who ask for less motion). A few degrees, so it feels solid, not playful. */
(function(){
  'use strict';
  try{
    if(!window.matchMedia || !window.matchMedia('(hover:hover) and (pointer:fine)').matches || window.matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    var SEL = 'main>section:not(.hero):not(.pagehero) a.card, .steps li, .plan, .newscard, .wpn-card, .abcard, .docitem';
    var MAX = 4;
    function on(e){
      var t = e.target.closest ? e.target.closest(SEL) : null; if(!t) return;
      if(!t.classList.contains('tilt')) t.classList.add('tilt');
      var r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      t.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px'); t.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
      t.classList.add('is-tilting');
      t.style.transform = 'perspective(900px) translateY(-6px) rotateX(' + (-y * MAX).toFixed(2) + 'deg) rotateY(' + (x * MAX).toFixed(2) + 'deg)';
    }
    function off(e){
      var t = e.target.closest ? e.target.closest(SEL) : null; if(!t) return;
      if(e.relatedTarget && t.contains(e.relatedTarget)) return;
      t.classList.remove('is-tilting'); t.style.transform = '';
    }
    document.addEventListener('mousemove', on, { passive: true });
    document.addEventListener('mouseout', off, { passive: true });
  }catch(e){}
})();


/* QUICK BAR in the header (wide screens, signed-in layout): the main pages as pills with a glow that slides to the page you point at. The Admin pill is added ONLY for a signed-in owner (the server decides). Everything else stays in the Menu. */
(function(){
  'use strict';
  try{
    var root = document.documentElement, bar = document.querySelector('header.site .bar'), tg = document.getElementById('navToggle'), src = document.querySelector('nav.main ul');
    if(!bar || !tg || !src || !/(^|\s)hl-si(\s|$)/.test(root.className)) return;
    var ICON = {
      mock:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',
      past:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
      pdf:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 18v-6M9.5 15.5 12 18l2.5-2.5"/>',
      lib:'<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h6"/>',
      news:'<path d="M5 4h12a2 2 0 0 1 2 2v13a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
      tools:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
      art:'<path d="M4 4h10l6 6v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M14 4v6h6M8 14h8M8 18h5"/>',
      admin:'<path d="M12 3l8 3v6c0 5-3.4 8.2-8 9-4.6-.8-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'
    };
    var WANT = [['mock','mock-tests.html'],['past','past-questions.html'],['lib','library.html'],['pdf','pdf-tools.html'],['art','news.html#articles']];
    var nav = document.createElement('nav'); nav.className = 'quick'; nav.id = 'hlQuick'; nav.setAttribute('aria-label', 'Quick links');
    var ul = document.createElement('ul'), glow = document.createElement('li'); glow.className = 'q-glow'; glow.setAttribute('aria-hidden', 'true'); ul.appendChild(glow);
    function pill(key, a, extra){
      var li = document.createElement('li'); if(extra) li.className = extra;
      var l = document.createElement('a'); l.href = a.getAttribute('href'); if(a.getAttribute('aria-current')) l.setAttribute('aria-current', a.getAttribute('aria-current'));
      l.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[key] + '</svg><span></span>';
      l.lastChild.textContent = a.textContent; li.appendChild(l); ul.appendChild(li); return li;
    }
    var links = src.querySelectorAll('a[href]');
    WANT.forEach(function(w){ if(w[0] === 'art'){ pill('art', { getAttribute: function(n){ return n === 'href' ? 'news.html#articles' : null; }, textContent: 'Articles' }); return; } for(var i = 0; i < links.length; i++){ var h = links[i].getAttribute('href') || ''; if(h.indexOf(w[1]) !== -1 && !links[i].classList.contains('btn')){ pill(w[0], links[i]); break; } } });
    if(ul.children.length < 2) return;
    nav.appendChild(ul); bar.insertBefore(nav, bar.children[1] || tg);
    root.className += ' hl-q';
    var cur = ul.querySelector('a[aria-current]');
    function place(a){
      if(!a){ glow.style.opacity = '0'; return; }
      glow.style.width = a.offsetWidth + 'px'; glow.style.transform = 'translateX(' + a.offsetLeft + 'px)'; glow.style.opacity = '1';
    }
    function rest(){ place(ul.querySelector('a[aria-current]')); }
    ul.addEventListener('mouseover', function(e){ var a = e.target.closest && e.target.closest('a'); if(a && ul.contains(a)) place(a); });
    ul.addEventListener('focusin', function(e){ var a = e.target.closest && e.target.closest('a'); if(a) place(a); });
    ul.addEventListener('mouseleave', rest); ul.addEventListener('focusout', function(){ setTimeout(function(){ if(!ul.contains(document.activeElement)) rest(); }, 0); });
    /* owner only */
    window.HLQuickAdmin_ = function(){
      if(document.getElementById('qAdmin')) return;
      var li = pill('admin', { getAttribute: function(){ return 'admin.html'; }, textContent: 'Admin' }, 'q-admin'); li.id = 'qAdmin';
      var cp = document.title.indexOf('Website admin') === 0 || /admin\.html$/.test(location.pathname); if(cp) li.firstChild.setAttribute('aria-current', 'page');
      fit(); rest();
    };
    /* fit: if the header is too narrow, drop the last pills (they stay in the Menu); never the Admin pill */
    var ft = null;
    function fit(){
      var li = ul.children, i;
      for(i = 1; i < li.length; i++) li[i].hidden = false; nav.hidden = false;
      if(!window.matchMedia || !window.matchMedia('(min-width:1000px)').matches){ rest(); return; }
      function over(){
        var w = 0, k; for(k = 1; k < li.length; k++){ if(!li[k].hidden) w += li[k].getBoundingClientRect().width + 2; }
        var sb = bar.querySelector('.si-bar'), lastR = 0, q; for(q = li.length - 1; q >= 1; q--){ if(!li[q].hidden){ lastR = li[q].getBoundingClientRect().right; break; } }
        return w > nav.clientWidth - 8 || (sb && lastR > sb.getBoundingClientRect().left - 6) || bar.getBoundingClientRect().height > 84;
      }
      var guard = 12; while(over() && guard-- > 0){
        var hid = false; for(i = li.length - 1; i >= 1; i--){ if(!li[i].hidden && !li[i].classList.contains('q-admin')){ li[i].hidden = true; hid = true; break; } }
        if(!hid){ nav.hidden = true; break; }
      }
      rest();
    }
    function fitSoon(){ clearTimeout(ft); ft = setTimeout(fit, 70); }
    window.addEventListener('resize', fitSoon); window.addEventListener('hl-fit', fitSoon);
    try{ var sb = document.getElementById('siBtn'); if(sb) new MutationObserver(fitSoon).observe(sb, { childList: true, characterData: true, subtree: true }); }catch(e){}
    try{ if(document.fonts && document.fonts.ready) document.fonts.ready.then(fit); }catch(e){}
    fit();
    if(document.getElementById('admLi')) window.HLQuickAdmin_();
  }catch(e){}
})();

/* MEGA MENU: every main item of the header opens its own list of sub-topics when you point at it (touch: tap the arrow). One design everywhere. In the phone Menu the same list opens under the item. */
(function(){
  'use strict';
  try{
    var APP = (window.HLSite && window.HLSite.SITE && window.HLSite.SITE.appUrl) || 'https://healthloksewa.com/app/';
    var PAL = ['#0F766E', '#1D4ED8', '#4338CA', '#0369A1', '#6D28D9', '#15803D', '#0E7490'];
    var EX = [['pho', 'PHO', 'Public Health Officer (PHO)'], ['ha', 'HA', 'Health Assistant (HA)'], ['sn', 'SN', 'Staff Nurse (SN)'], ['ahw', 'AHW', 'Auxiliary Health Worker (AHW)'], ['anm', 'ANM', 'Auxiliary Nurse Midwife (ANM)'], ['ha_license', 'HAL', 'Health Assistant Licence (NHPC)'], ['bph_license', 'BPH', 'BPH Licence (NHPC)']];
    function exams(href){ return { kind: 'tiles', items: EX.map(function(x, i){ return { t: x[2], tile: x[1], href: href(x[0]), c: PAL[i % PAL.length] }; }) }; }
    function tool(k, t){ return { t: t, href: 'pdf-tools.html?tool=' + k }; }
    var SPECS = {
      'mock-tests.html': { title: 'Mock tests', all: 'mock-tests.html', load: function(){ return exams(function(){ return APP + '?go=mock'; }); } },
      'past-questions.html': { title: 'Past questions', all: 'past-questions.html', load: function(){ return exams(function(k){ return 'past-questions.html?exam=' + k; }); } },
      'pdf-tools.html': { title: 'PDF tools', all: 'pdf-tools.html', wide: true, load: function(){ return { kind: 'groups', groups: [
        { name: 'Join, split and tidy', items: [tool('merge', 'Merge PDF'), tool('split', 'Split PDF'), tool('remove', 'Remove pages'), tool('extract', 'Extract pages'), tool('organize', 'Organize pages'), tool('rotate', 'Rotate PDF'), tool('crop', 'Crop PDF'), tool('makea4', 'Make A4'), tool('numbers', 'Page numbers'), tool('watermark', 'Watermark'), tool('sign', 'Sign PDF'), tool('addtext', 'Add text'), tool('pdfinfo', 'PDF info')] },
        { name: 'Smaller files and pictures', items: [tool('compress', 'Compress PDF'), tool('grayscale', 'Black and white'), tool('jpg2pdf', 'JPG to PDF'), tool('pdf2jpg', 'PDF to JPG'), tool('imgconv', 'Picture converter'), tool('zipmake', 'Make ZIP'), tool('zipopen', 'Open ZIP')] },
        { name: 'Word, Excel and PowerPoint', items: [tool('pdf2word', 'PDF to Word'), tool('pdf2excel', 'PDF to Excel'), tool('pdf2ppt', 'PDF to PowerPoint'), tool('pdf2text', 'PDF to Text'), tool('word2pdf', 'Word to PDF'), tool('excel2pdf', 'Excel to PDF'), tool('ppt2pdf', 'PowerPoint to PDF')] }
      ] }; } },
      'news.html': { title: 'News', all: 'news.html', load: function(){ return { kind: 'groups', groups: [
        { name: 'Latest updates', items: [{ t: 'All news', href: 'news.html' }, { t: 'Vacancies', href: 'news.html?cat=Vacancy' }, { t: 'Notices', href: 'news.html?cat=Notice' }, { t: 'Exam calendar', href: 'news.html?cat=Exam' }] },
        { name: 'Read', items: [{ t: 'Study articles', href: 'news.html#articles' }, { t: 'Question of the day', href: 'question-of-the-day.html' }] }
      ] }; } },
      'tools.html': { title: 'Tools', all: 'tools.html', wide: true, load: function(){ return { kind: 'groups', groups: [
        { name: 'Every day', items: [{ t: 'Question of the day', href: 'question-of-the-day.html' }, { t: 'Health dictionary', href: 'dictionary.html' }, { t: 'Health days', href: 'health-days.html' }, { t: 'Public holidays', href: 'public-holidays.html' }, { t: 'Study planner', href: 'planner.html' }, { t: 'Search the site', href: 'search.html' }] },
        { name: 'Calculators', items: [{ t: 'BMI calculator', href: 'tools.html' }, { t: 'Due date calculator', href: 'tools.html' }, { t: 'Sample size calculator', href: 'tools.html' }, { t: 'Risk and odds', href: 'tools.html' }, { t: 'Body surface area', href: 'tools.html' }, { t: 'IV drip rate', href: 'tools.html' }] }
      ] }; } },
      'library.html': { title: 'Library', all: 'library.html', wide: true, load: function(){ var g = libGroups(); return g.length ? { kind: 'groups', groups: g } : { kind: 'groups', groups: [{ name: 'Documents', items: [{ t: 'All documents', href: 'library.html' }] }] }; }, fetch: fetchLib }
    };
    var ARTCATS = window.HL_ART_CATS = ['Public Health & Prevention','Maternal, Child & Reproductive Health','Infectious Diseases','Non-Communicable Diseases & Chronic Care','Nutrition & Healthy Lifestyle','Mental Health & Wellbeing','Health, Economy & Society'];
    var ARTSPEC = { title: 'Articles', all: 'news.html#articles', load: function(){ return { kind: 'groups', groups: [{ name: 'Article categories', items: [{ t: 'All articles', href: 'news.html#articles' }].concat(ARTCATS.map(function(n){ return { t: n, href: 'news.html?acat=' + encodeURIComponent(n) + '#articles' }; })) }] }; } };
    function libGroups(){
      var o = null; try{ o = JSON.parse(localStorage.getItem('hl:navlib') || 'null'); }catch(e){} if(!Array.isArray(o)) return [];
      return o.slice(0, 3).map(function(sec){ var items = [{ t: 'All of ' + sec.n, href: 'library.html?section=' + encodeURIComponent(sec.n) }]; (sec.g || []).slice(0, 7).forEach(function(n){ items.push({ t: n, href: 'library.html?section=' + encodeURIComponent(sec.n) + '&q=' + encodeURIComponent(n) }); }); return { name: sec.n, items: items }; });
    }
    function fetchLib(done){
      try{
        var H = window.HLSite; if(!H || !H.u || !H.u.getJSON || !H.cleanDocs) return;
        H.u.getJSON('siteDocuments', 8000).then(function(d){
          var docs = H.cleanDocs(d && d.docs) || [], by = {}, order = [];
          docs.forEach(function(x){ var s = x.section || 'Library'; if(!by[s]){ by[s] = []; order.push(s); } var g = x.group; if(g && by[s].indexOf(g) === -1) by[s].push(g); });
          var out = order.map(function(n){ return { n: n, g: by[n] }; }); if(out.length){ try{ localStorage.setItem('hl:navlib', JSON.stringify(out.slice(0, 6))); }catch(e){} done(); }
        }, function(){});
      }catch(e){}
    }
    function mk(t, c, x){ var e = document.createElement(t); if(c) e.className = c; if(x != null) e.textContent = x; return e; }
    function specOf(a){ var h = (a.getAttribute('href') || ''); if(h.indexOf('news.html#articles') !== -1) return ARTSPEC; if(h.indexOf('#') !== -1) return null; h = h.split('?')[0]; for(var k in SPECS){ if(h === k || h.slice(-k.length - 1) === '/' + k) return SPECS[k]; } return null; }
    function fill(spec, d){
      var data = spec.load(); while(d.lastChild) d.removeChild(d.lastChild);
      var hd = mk('div', 'mdhead'); hd.appendChild(mk('span', null, spec.title)); var all = mk('a', null, 'See all \u203A'); all.href = spec.all; hd.appendChild(all); d.appendChild(hd);
      if(data.kind === 'tiles'){
        var list = mk('div', 'mdlist'); data.items.forEach(function(x){ var a = mk('a', 'mdrow'); a.href = x.href; a.style.setProperty('--c', x.c); var t = mk('span', 'mdtile', x.tile); t.setAttribute('aria-hidden', 'true'); a.appendChild(t); a.appendChild(mk('span', 'mdname', x.t)); list.appendChild(a); }); d.appendChild(list);
      } else {
        var cols = mk('div', 'mdcols'); cols.style.setProperty('--n', Math.min(3, data.groups.length));
        data.groups.forEach(function(g, i){ var box = mk('div', 'mdgrp'); box.style.setProperty('--c', PAL[i % PAL.length]); box.appendChild(mk('div', 'mdgt', g.name)); g.items.forEach(function(x){ var a = mk('a', 'mditem'); a.href = x.href; a.appendChild(mk('span', 'mdname', x.t)); box.appendChild(a); }); cols.appendChild(box); });
        d.appendChild(cols);
      }
    }
    function build(spec){ var d = mk('div', 'mdrop' + (spec.wide ? ' wide' : '')); fill(spec, d); return d; }
    var openLi = null, timer = 0;
    function place(li){ var d = li.querySelector('.mdrop'); if(!d) return; d.classList.remove('right'); var r = d.getBoundingClientRect(); if(r.right > window.innerWidth - 8) d.classList.add('right'); }
    function setOpen(li, on){
      if(!li) return; li.classList.toggle('open', on); var b = li.querySelector('.mdtg'); if(b) b.setAttribute('aria-expanded', on ? 'true' : 'false');
      if(on){ openLi = li; place(li); var sp = li._spec; if(sp && sp.fetch && !li._fetched){ li._fetched = true; sp.fetch(function(){ fill(sp, li.querySelector('.mdrop')); place(li); }); } } else if(openLi === li) openLi = null;
    }
    function attach(li, spec, hover){
      if(li.classList.contains('has-drop')) return; li.classList.add('has-drop'); li._spec = spec; var a = li.querySelector('a'); if(!a) return;
      var tg = mk('button', 'mdtg'); tg.type = 'button'; tg.setAttribute('aria-expanded', 'false'); tg.setAttribute('aria-label', 'Show the sub-topics of ' + spec.title); li.appendChild(tg); li.appendChild(build(spec));
      tg.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); var on = !li.classList.contains('open'); if(hover && openLi && openLi !== li) setOpen(openLi, false); setOpen(li, on); });
      if(hover){
        li.addEventListener('mouseenter', function(){ clearTimeout(timer); if(openLi && openLi !== li) setOpen(openLi, false); timer = setTimeout(function(){ setOpen(li, true); }, 90); });
        li.addEventListener('mouseleave', function(){ clearTimeout(timer); timer = setTimeout(function(){ setOpen(li, false); }, 240); });
        li.addEventListener('focusin', function(){ if(openLi && openLi !== li) setOpen(openLi, false); setOpen(li, true); });
        li.addEventListener('focusout', function(){ setTimeout(function(){ if(!li.contains(document.activeElement)) setOpen(li, false); }, 0); });
      }
    }
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && openLi){ var l = openLi; setOpen(l, false); var a = l.querySelector('a'); if(a) a.focus(); } });
    document.addEventListener('click', function(e){ if(openLi && !openLi.contains(e.target)) setOpen(openLi, false); });
    Array.prototype.forEach.call(document.querySelectorAll('nav.quick ul > li'), function(li){ var a = li.querySelector('a'); var s = a && specOf(a); if(s) attach(li, s, true); });
    Array.prototype.forEach.call(document.querySelectorAll('nav.main ul > li'), function(li){ var a = li.querySelector('a:not(.btn)'); var s = a && specOf(a); if(s) attach(li, s, false); });
    window.HLMega_ = { SPECS: SPECS, attach: attach, PAL: PAL, EX: EX, APP: APP };
  }catch(e){}
})();

/* SUB-BAR under the header: Menu on the left; Health days, Subject-wise MCQs, About and a search box on the right (the search opens the site search with what was typed). */
(function(){
  'use strict';
  try{
    var h = document.querySelector('header.site'), tg = document.getElementById('navToggle'); if(!h || !tg || document.getElementById('subBar')) return;
    var d = document.createElement('div'); d.id = 'subBar'; d.className = 'subbar'; var w = document.createElement('div'); w.className = 'wrap subwrap';
    var left = document.createElement('div'); left.className = 'sub-l'; left.appendChild(tg);
    var right = document.createElement('div'); right.className = 'sub-r';
    var ln = document.createElement('nav'); ln.className = 'sub-links'; ln.setAttribute('aria-label', 'More');
    [['News', 'news.html'], ['Health days', 'health-days.html'], ['Subject-wise MCQs', 'subject-practice.html'], ['About', 'about.html']].forEach(function(x){ var a = document.createElement('a'); a.href = x[1]; a.textContent = x[0]; if(location.pathname.slice(-x[1].length) === x[1]) a.setAttribute('aria-current', 'page'); ln.appendChild(a); });
    var f = document.createElement('form'); f.className = 'sub-search'; f.setAttribute('role', 'search'); f.action = 'search.html'; f.method = 'get';
    var i = document.createElement('input'); i.type = 'search'; i.name = 'q'; i.maxLength = 80; i.placeholder = 'Search\u2026'; i.setAttribute('aria-label', 'Search the site'); i.autocomplete = 'off';
    var b = document.createElement('button'); b.type = 'submit'; b.textContent = 'Search';
    f.appendChild(i); f.appendChild(b); right.appendChild(ln); right.appendChild(f); w.appendChild(left); w.appendChild(right); d.appendChild(w); h.appendChild(d);
  }catch(e){}
})();

/* MENU PANEL (wide screens): the quick bar and the sub-bar already show Mock tests, Past questions, PDF tools, News, Library, Tools, Health days, Subject-wise MCQs, About and Search, so the Menu lists only the OTHER pages. On phones nothing is hidden. */
(function(){
  'use strict';
  try{
    var DUP = ['mock-tests.html','past-questions.html','pdf-tools.html','news.html','library.html','tools.html','about.html','health-days.html','subject-practice.html','search.html'];
    Array.prototype.forEach.call(document.querySelectorAll('nav.main ul > li'), function(li){
      var a = li.querySelector('a'); if(!a) return;
      var h = (a.getAttribute('href') || '').split('#')[0].split('?')[0];
      if(a.classList.contains('btn') || !/\.html$/.test(h)){ if(h !== '' || a.classList.contains('btn') || true){ if(!/^index\.html$/.test(h)) li.classList.add('mn-dup'); } return; }
      if(DUP.indexOf(h) !== -1) li.classList.add('mn-dup');
    });
    
  }catch(e){}
})();
(function(){ try{ Array.prototype.forEach.call(document.querySelectorAll('nav.main #siBtn, nav.main .si-btn'), function(b){ var li = b.closest('li'); if(li) li.classList.add('mn-dup'); }); }catch(e){} })();

/* the Menu only drops a page when its pill really is visible in the top bar (narrow laptops hide some pills, those stay in the Menu) */
(function(){
  'use strict';
  try{
    function sync(){
      var vis = {};
      Array.prototype.forEach.call(document.querySelectorAll('nav.quick ul > li:not(.q-glow)'), function(li){ var a = li.querySelector('a'); if(a && !li.hidden && li.offsetParent !== null) vis[(a.getAttribute('href') || '').split('#')[0]] = true; });
      Array.prototype.forEach.call(document.querySelectorAll('.sub-links a'), function(a){ if(a.offsetParent !== null) vis[(a.getAttribute('href') || '').split('#')[0]] = true; });
      Array.prototype.forEach.call(document.querySelectorAll('nav.main ul > li'), function(li){
        var a = li.querySelector('a'); if(!a) return;
        var h = (a.getAttribute('href') || '').split('#')[0];
        var quick = ['mock-tests.html','past-questions.html','pdf-tools.html','news.html','library.html','tools.html'];
        if(quick.indexOf(h) !== -1){ if(vis[h]) li.classList.add('mn-dup'); else li.classList.remove('mn-dup'); }
      });
    }
    var t = null; function soon(){ clearTimeout(t); t = setTimeout(sync, 150); }
    window.addEventListener('resize', soon); window.addEventListener('hl-fit', soon); setTimeout(sync, 300); setTimeout(sync, 1200);
    var tg = document.getElementById('navToggle'); if(tg) tg.addEventListener('click', sync);
  }catch(e){}
})();


/* IMPORTANT MESSAGE from the Admin (App Settings: notice_text, notice_link, notice_style, notice_show, notice_until). Shown at the very top of every page; a student can close it, and it comes back only when the text changes. */
(function(){
  'use strict';
  try{
    var hdr = document.querySelector('header.site'); if(!hdr || !window.HLSite || !window.HLSite.SITE || !window.HLSite.SITE.api) return;
    var u = window.HLSite.u;
    fetch(window.HLSite.SITE.api + '?action=appSettings').then(function(r){ return r.json(); }).then(function(d){
      var c = d && d.settings; if(!c) return;
      var text = String(c.notice_text || '').replace(/\s+/g, ' ').trim().slice(0, 300); if(!text) return;
      var show = String(c.notice_show || 'Both').trim().toLowerCase(); if(show === 'app' || show === 'off' || show === 'no') return;
      var until = String(c.notice_until || '').trim();
      if(/^\d{4}-\d{2}-\d{2}$/.test(until)){ var n = new Date(Date.now() + 5.75 * 3600e3), today = n.getUTCFullYear() + '-' + ('0' + (n.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + n.getUTCDate()).slice(-2); if(today > until) return; }
      var h = 0, i; for(i = 0; i < text.length; i++){ h = ((h << 5) - h + text.charCodeAt(i)) | 0; } var key = 'hl:ntc:' + h;
      try{ if(localStorage.getItem(key)) return; }catch(e){}
      var info = /^info/i.test(String(c.notice_style || '')), link = /^https:\/\//i.test(String(c.notice_link || '')) ? String(c.notice_link) : '';
      var bar = document.createElement('div'); bar.className = 'hl-notice ' + (info ? 'hl-nt-info' : 'hl-nt-imp'); bar.setAttribute('role', 'status');
      var w = document.createElement('div'); w.className = 'hl-nt-in';
      var b = document.createElement('span'); b.className = 'hl-nt-badge'; b.textContent = info ? 'Notice' : 'Important';
      var t = document.createElement('span'); t.className = 'hl-nt-text'; t.textContent = text;
      w.appendChild(b); w.appendChild(t);
      if(link){ var a = document.createElement('a'); a.className = 'hl-nt-link'; a.href = link; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = 'Read more'; w.appendChild(a); }
      var x = document.createElement('button'); x.type = 'button'; x.className = 'hl-nt-x'; x.setAttribute('aria-label', 'Close message'); x.textContent = '\u00D7';
      x.addEventListener('click', function(){ try{ localStorage.setItem(key, '1'); }catch(e){} if(bar.parentNode) bar.parentNode.removeChild(bar); });
      w.appendChild(x); bar.appendChild(w); hdr.parentNode.insertBefore(bar, hdr);
    }).catch(function(){});
  }catch(e){}
})();

/* MENU on hover (mouse screens): pointing at Menu opens its list, moving away closes it after a short pause; a click still works, and touch screens are unchanged. */
(function(){
  'use strict';
  try{
    var tg = document.getElementById('navToggle'), nav = document.getElementById('menu');
    if(!tg || !nav || !window.matchMedia || !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    var tOpen = null, tClose = null, isOpen = function(){ return nav.classList.contains('open'); };
    function wide(){ return window.matchMedia('(min-width:1000px)').matches; }
    function openIt(){ clearTimeout(tClose); if(!wide() || isOpen()) return; clearTimeout(tOpen); tOpen = setTimeout(function(){ if(!isOpen()) tg.click(); }, 90); }
    function closeIt(){ clearTimeout(tOpen); clearTimeout(tClose); tClose = setTimeout(function(){ if(isOpen() && wide()) tg.click(); }, 260); }
    tg.addEventListener('mouseenter', openIt); nav.addEventListener('mouseenter', function(){ clearTimeout(tClose); });
    tg.addEventListener('mouseleave', closeIt); nav.addEventListener('mouseleave', closeIt);
  }catch(e){}
})();

/* run the header fit again once fonts and the page are fully loaded (pill widths change after the font arrives), so every pill that has room is shown */
(function(){ try{ var go = function(){ try{ window.dispatchEvent(new Event('hl-fit')); }catch(e){} }; window.addEventListener('load', function(){ setTimeout(go, 150); setTimeout(go, 900); }); if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ setTimeout(go, 100); }); }catch(e){} })();


/* PHONE: the Menu list is in one clear order (the top-bar pages, then the second-bar pages, then the rest), and the language button sits in a small row under the search bar */
(function(){
  'use strict';
  try{
    var mq = window.matchMedia && window.matchMedia('(max-width:999px)'); if(!mq || !mq.matches) return;
    function go(){
      var ul = document.querySelector('nav.main ul'), sb = document.getElementById('subBar'); if(!ul || !sb || ul.getAttribute('data-ordered')) return;
      var ORDER = ['mock-tests.html', 'past-questions.html', 'pdf-tools.html', 'library.html', 'news.html#articles', 'news.html', 'health-days.html', 'subject-practice.html', 'about.html'];
      if(!Array.prototype.some.call(ul.children, function(c){ var q = c.querySelector(':scope > a'); return q && q.getAttribute('href') === 'news.html#articles'; })){ var al = document.createElement('li'), aa = document.createElement('a'); aa.href = 'news.html#articles'; aa.textContent = 'Articles'; al.appendChild(aa); ul.appendChild(al); }
      var items = Array.prototype.slice.call(ul.children), used = {}, out = [];
      function key(li){ var a = li.querySelector('a'); return a ? (a.getAttribute('href') || '') : ''; }
      ORDER.forEach(function(k){ items.forEach(function(li){ if(!used[items.indexOf(li)] && key(li) === k){ used[items.indexOf(li)] = 1; out.push(li); } }); });
      var rest = items.filter(function(li, i){ return !used[i] && !li.classList.contains('lang-li'); });
      var home = rest.filter(function(li){ return /^index\.html$/.test(key(li)); }); rest = rest.filter(function(li){ return home.indexOf(li) < 0; });
      var all = home.concat(out, rest); all.forEach(function(li){ li.classList.remove('mn-dup'); ul.appendChild(li); });
      if(out.length){ out[0].classList.add('mn-first'); }
      if(rest.length){ rest[0].classList.add('mn-more-first'); }
      ul.setAttribute('data-ordered', '1');
    }
    function lang(){
      var b = document.getElementById('langBtn'), sb = document.getElementById('subBar'); if(!b || !sb) return false;
      var row = document.getElementById('subM'); if(!row){ row = document.createElement('div'); row.id = 'subM'; row.className = 'sub-m'; sb.querySelector('.subwrap').appendChild(row); }
      if(b.parentNode !== row) row.appendChild(b); var li = document.querySelector('nav.main li.lang-li'); if(li) li.hidden = true; return true;
    }
    [300, 900, 2000].forEach(function(ms){ setTimeout(function(){ go(); lang(); }, ms); });
  }catch(e){}
})();


/* MENU PANEL (wide screens): the same look as the drop-downs: white panel, a colour tile on each row, the whole row fills with its colour when you point at it */
(function(){
  'use strict';
  try{
    var PAL = ['#0F766E', '#1D4ED8', '#4338CA', '#0369A1', '#6D28D9', '#15803D', '#0E7490', '#B45309'];
    function paint(){
      var nav = document.getElementById('menu'); if(!nav) return; var ul = nav.querySelector('ul'); if(!ul) return;
      if(!nav.querySelector('.mp-head')){ var h = document.createElement('div'); h.className = 'mp-head'; var s1 = document.createElement('span'); s1.textContent = 'Menu'; var s2 = document.createElement('small'); s2.textContent = 'All the other pages'; h.appendChild(s1); h.appendChild(s2); nav.insertBefore(h, ul); }
      var i = 0; Array.prototype.forEach.call(ul.children, function(li){
        var a = li.querySelector(':scope > a'); if(!a || li.classList.contains('mn-dup') || li.classList.contains('lang-li')) return;
        a.setAttribute('data-t', (a.textContent.trim().charAt(0) || '•').toUpperCase()); a.style.setProperty('--c', PAL[i % PAL.length]); i++;
      });
    }
    [200, 900, 2000].forEach(function(ms){ setTimeout(paint, ms); }); window.addEventListener('hl-fit', function(){ setTimeout(paint, 200); });
  }catch(e){}
})();


/* SECOND-BAR drop-downs: News, Health days, Subject-wise MCQs and About open their own list when you point at them (same look as the top bar) */
(function(){
  'use strict';
  try{
    var M = window.HLMega_; if(!M || !window.matchMedia || !window.matchMedia('(min-width:761px)').matches) return;
    var KEYS = { pho: 'pho', ha: 'ha', sn: 'sn', ahw: 'ahw', anm: 'anm', hal: 'ha_license', bph: 'bph_license' };
    var S = {
      'news.html': M.SPECS['news.html'],
      'health-days.html': { title: 'Health days', all: 'health-days.html', load: function(){ return { kind: 'groups', groups: [{ name: 'Health days', items: [{ t: 'All health days', href: 'health-days.html' }, { t: 'Public holidays', href: 'public-holidays.html' }, { t: 'Question of the day', href: 'question-of-the-day.html' }, { t: 'Health dictionary', href: 'dictionary.html' }] }] }; } },
      'subject-practice.html': { title: 'Subject-wise MCQs', all: 'subject-practice.html', load: function(){ return { kind: 'tiles', items: M.EX.map(function(x, i){ return { t: x[2], tile: x[1], href: M.APP + '?go=exam&exam=' + (KEYS[x[0]] || x[0]), c: M.PAL[i % M.PAL.length] }; }) }; } },
      'about.html': { title: 'About', all: 'about.html', load: function(){ return { kind: 'groups', groups: [{ name: 'About Health Loksewa', items: [{ t: 'What Health Loksewa is', href: 'about.html' }, { t: 'Features', href: 'about.html#abf-h' }, { t: 'Try 20 sample questions', href: 'about.html#sample' }, { t: 'Study packs', href: 'products.html' }, { t: 'FAQs', href: 'faqs.html' }, { t: 'Contact', href: 'about.html#contact' }] }] }; } }
    };
    function go(){
      Array.prototype.forEach.call(document.querySelectorAll('.sub-links > a'), function(a){
        if(a.parentNode.classList.contains('sl')) return; var h = (a.getAttribute('href') || '').split('#')[0], sp = S[h]; if(!sp) return;
        var w = document.createElement('div'); w.className = 'sl'; a.parentNode.insertBefore(w, a); w.appendChild(a); M.attach(w, sp, true);
      });
    }
    go(); setTimeout(go, 600);
  }catch(e){}
})();

/* Footer details: name, short text, phone, PAN, address (left block) and Gmail (right side of the text-size row). All set in Admin > Contact details. */
(function(){
  try{
    var foot = document.querySelector('footer'); if(!foot || !window.HLSite || !window.HLSite.SITE || !window.HLSite.SITE.api) return;
    var brand = foot.querySelector('.fcols > div:first-child'), box = foot.querySelector('.textsize');
    function mk(t, c, x){ var e = document.createElement(t); if(c) e.className = c; if(x != null) e.textContent = x; return e; }
    function draw(s){
      s = s || {};
      var okMail = function(v){ v = String(v || '').trim(); return /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(v) ? v : ''; };
      if(brand){
        var nm = (typeof s.site_name === 'string') ? s.site_name.trim() : 'Health Loksewa Hub';
        var ab = String(s.site_about || '').trim().slice(0, 300) || "Study smarter for Nepal's health Loksewa exams.";
        while(brand.firstChild) brand.removeChild(brand.firstChild);
        brand.classList.add('fbrand');
        if(nm){ var st = mk('strong', 'fb-name', nm); brand.appendChild(st); }
        brand.appendChild(mk('p', 'fb-about', ab));
        var ul = mk('ul', 'fb-list');
        function row(k, v, href){ v = String(v || '').trim().slice(0, 200); if(!v) return; var li = mk('li'); li.appendChild(mk('span', 'fb-k', k)); if(href){ var a = mk('a', null, v); a.href = href; li.appendChild(a); } else li.appendChild(mk('b', null, v)); ul.appendChild(li); }
        row('Website', 'healthloksewa.com', 'https://healthloksewa.com');
        var ph = String(s.contact_phone || '').trim(); row('Contact', ph, /^[0-9+\-\s()]{5,20}$/.test(ph) ? 'tel:' + ph.replace(/[^0-9+]/g, '') : '');
        var mail0 = okMail(s.contact_email); if(mail0) row('Email', mail0, 'mailto:' + mail0);
        row('PAN', s.pan_number); row('Address', s.site_address);
        brand.appendChild(ul);
      }
      var mail = okMail(s.contact_email);
      var ad = document.getElementById('aboutDetails');
      if(ad){
        while(ad.firstChild) ad.removeChild(ad.firstChild);
        [['Email', mail, mail ? 'mailto:' + mail : ''], ['Contact', String(s.contact_phone || '').trim(), /^[0-9+\-\s()]{5,20}$/.test(String(s.contact_phone || '').trim()) ? 'tel:' + String(s.contact_phone).replace(/[^0-9+]/g, '') : ''], ['PAN', String(s.pan_number || '').trim(), ''], ['Address', String(s.site_address || '').trim(), '']].forEach(function(r){
          if(!r[1]) return; var li = mk('li'); li.appendChild(mk('span', 'fb-k', r[0])); if(r[2]){ var a = mk('a', null, r[1].slice(0, 200)); a.href = r[2]; li.appendChild(a); } else li.appendChild(mk('b', null, r[1].slice(0, 200))); ad.appendChild(li);
        });
      }
      var old = foot.querySelector('.ts-mail'); if(old) old.parentNode.removeChild(old);
      if(box && mail){ var a2 = mk('a', 'ts-mail', mail); a2.href = 'mailto:' + mail; a2.setAttribute('aria-label', 'Email us: ' + mail); box.appendChild(a2); }
    }
    draw(null);
    fetch(window.HLSite.SITE.api + '?action=appSettings').then(function(r){ return r.json(); }).then(function(d){ if(d && d.settings) draw(d.settings); }).catch(function(){});
  }catch(e){}
})();

/* Admin preview: a section that students do not see because it is empty is shown to the signed-in owner, with a tag, so the owner always sees the whole page. Students never see it. */
(function(){
  try{
    var MAP = [['featured', 'Study materials', 'Add a document in Admin > Library.'], ['latest', 'Latest documents', 'Add a document in Admin > Library.'], ['news', 'News', 'Add news in Admin > Website > News.'], ['testimonials', 'Student words', 'Add a row in Admin > Website > Student words (Permission = Yes).'], ['people', 'People cards', 'Add a row in Admin > Website > People cards (Permission = Yes).'], ['abGallery', 'Gallery', 'Add pictures in Admin > Website.']];
    var done = false;
    function run(){
      if(done) return; done = true;
      MAP.forEach(function(m){
        var sec = document.getElementById(m[0]); if(!sec || !sec.hidden || sec.getAttribute('data-pv')) return;
        sec.hidden = false; sec.setAttribute('data-pv', '1'); sec.classList.add('adm-pv');
        var tag = document.createElement('div'); tag.className = 'adm-pv-tag'; tag.setAttribute('role', 'note');
        var b = document.createElement('b'); b.textContent = 'Admin preview: ' + m[1] + ' is empty'; tag.appendChild(b);
        tag.appendChild(document.createTextNode('. Students do not see this section. ' + m[2] + ' '));
        var a = document.createElement('a'); a.href = 'admin.html'; a.textContent = 'Open Admin'; tag.appendChild(a);
        var host = sec.querySelector('.wrap') || sec; host.insertBefore(tag, host.firstChild);
      });
    }
    function start(){ if(window.HL_ADMIN_) setTimeout(run, 4500); }
    window.addEventListener('hl-admin', start); start();
  }catch(e){}
})();

/* COLOUR BUTTON: Standard (navy top, light middle) or Dark (the middle is dark too). Saved on this device only (hl:theme = dark); lang.js applies it before the page is drawn. */
(function(){
  'use strict';
  try{
    var bar = document.querySelector('header.site .bar'); if(!bar || bar.querySelector('.themebtn') || /admin\.html$/.test(location.pathname)) return;
    var NS = 'http://www.w3.org/2000/svg', LABEL = { light: 'Light', dark: 'Dark' };
    function cur(){ var t = ''; try{ t = localStorage.getItem('hl:theme') || ''; }catch(e){} return t === 'dark' ? 'dark' : 'light'; }
    function icon(kind){
      var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '2'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
      function p(tag, a){ var e = document.createElementNS(NS, tag); Object.keys(a).forEach(function(k){ e.setAttribute(k, a[k]); }); s.appendChild(e); return e; }
      if(kind === 'dark') p('path', { d: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z' });
      else { p('circle', { cx: 12, cy: 12, r: 4 }); ['M12 2v2', 'M12 20v2', 'M4.9 4.9l1.4 1.4', 'M17.7 17.7l1.4 1.4', 'M2 12h2', 'M20 12h2', 'M4.9 19.1l1.4-1.4', 'M17.7 6.3l1.4-1.4'].forEach(function(d){ p('path', { d: d }); }); }
      return s;
    }
    var b = document.createElement('button'); b.type = 'button'; b.className = 'themebtn';
    function draw(){ var c = cur(), next = c === 'dark' ? 'light' : 'dark'; while(b.firstChild) b.removeChild(b.firstChild); b.appendChild(icon(next)); var t = document.createElement('span'); t.className = 'tb-t'; t.textContent = next === 'dark' ? 'Dark' : 'Light'; b.appendChild(t); b.setAttribute('aria-label', 'Now: ' + LABEL[c] + ' mode. Press for ' + LABEL[next] + ' mode.'); b.title = 'Switch to ' + LABEL[next] + ' mode'; }
    b.addEventListener('click', function(){
      var n = cur() === 'dark' ? 'light' : 'dark', root = document.documentElement;
      try{ if(n === 'dark') localStorage.setItem('hl:theme', 'dark'); else localStorage.removeItem('hl:theme'); }catch(e){}
      if(n === 'dark') root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
      draw();
    });
    draw(); bar.appendChild(b);
  }catch(e){}
})();
