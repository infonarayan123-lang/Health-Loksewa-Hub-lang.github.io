/* Website admin (owner only). It talks to the same backend as the app's Admin Center, using the same owner check:
   the server looks at the Google sign-in token and only accepts the owner accounts. This page cannot do anything the owner could not already do in the app.
   Everything shown from the Sheet is put on the page as plain text (never as HTML). */
(function(){
  'use strict';
  var API = 'https://script.google.com/macros/s/AKfycbzi3jXFZBOLPef9lA2--JT4ApsbTEG44ekplM8o1axL7K5mY4NPyCeEDX8PWaiyB3Dj2w/exec';
  var TABS = [
    { tab: 'Site News', page: 'news.html', name: 'News and notices', help: 'News, notices and vacancies shown on the Home page and the News page.' },
    { tab: 'Site Highlights', page: 'index.html', name: 'Top highlights', help: 'Short lines in the strip at the top of the Home page. Use Start and End dates to show them only for some days.' },
    { tab: 'Site Links', page: 'loksewa.html', name: 'Important links', help: 'Official websites shown on the Important links page.' },
    { tab: 'Site Documents', page: 'library.html', name: 'Library documents', help: 'Syllabus, rules, notices and other documents shown in the Library.' },
    { tab: 'Site Products', page: 'products.html', name: 'Study packs', help: 'Study packs shown on the Study packs page.' },
    { tab: 'Site Articles', page: 'news.html', name: 'Articles', help: 'Articles written by you. Title, Summary (shown on the News page), Body (plain text: a blank line starts a new paragraph, a line starting with ## is a heading), Date (like 2026-12-24), Author, Slug (the short web name, letters and hyphens, like how-to-prepare-pho; fill it in and never change it later, because shared links use it). Image (the picture file name, like article-images/how-to-prepare-pho.jpg), Category (choose one of the 7 from the list; the article then appears under it), Language (Nepali or English). Set Visible to No to hide.' },
    { tab: 'Recommended Topics', page: 'index.html', name: 'Recommended topics', help: 'The Recommended topics list under the top of the Home page, and at the top of the app. Page = a website page (for example news.html). App = an app screen (mock, past, exams, news, rapid, premium, pdftools, ai) - the app opens this one. Exam = only when App is exam (pho, ha, sn, ahw, anm, ha_license, bph_license). Up to 10 rows.' },
    { tab: 'Site Start Cards', page: 'index.html', name: 'Start here cards', help: 'The "What do you want to do today?" cards on the Home page. Page = a website page (for example news.html). App = an app screen (exams, mock, past, news, rapid, premium). Icon: check, timer, doc, bell, home, book, star, chat, tools or cap. Up to 8 cards.' },
    { tab: 'Site FAQs', page: 'faqs.html', name: 'FAQs', help: 'Questions and answers shown on the website. The FAQs of the app also show there, after these (switch off: App settings > website_faqs_from_app = No).' },
    { tab: 'Site Testimonials', page: 'index.html', name: 'Student words', help: 'Student words. A row is shown only when the Permission column says Yes.' },
    { tab: 'Site People', page: 'index.html', name: 'People cards', help: 'Photo cards. A row is shown only when the Permission column says Yes.' },
    { tab: 'Site Company', page: 'contact.html', name: 'Company details', help: 'Details shown on the Contact page.' },
    { tab: 'Public Holidays', page: 'public-holidays.html', name: 'Public holidays', help: 'Holidays shown on the Public holidays page.' },
    { tab: 'Health Days', page: 'health-days.html', name: 'Health days', help: 'Health days shown on the Health days page and in the app (the same list).' }
  ];

  var APP_GROUPS = [
    { group: 'Announcements and home', items: [
      ['App Settings', 'App settings', 'Links, contact email, the important message (rows starting notice_), Premium contact (premium_), reader_ rows and library_categories. Key = the name, Value = what you type.'], ['Notifications', 'Notifications', 'Messages shown inside the app.'], ['Home Carousel', 'Home slides', 'Slides on the app home screen.'], ['Promotions', 'Promotions', 'Offers and promotions shown in the app.'],
      ['Quotes', 'Quotes', 'Daily quotes.'], ['Exam Dates', 'Exam dates', 'Exam dates and countdowns.'], ['App Updates', 'App updates', 'What is new in each app update.'], ['New Updates', 'New updates', 'Short update notes.'], ['FAQs', 'App FAQs', 'Questions and answers inside the app.'] ] },
    { group: 'Live classes', items: [ ['Live Class', 'Live class', 'The live class details.'], ['Live Schedule', 'Live schedule', 'Times of live classes.'], ['Video Lessons', 'Video lessons', 'Recorded video lessons.'] ] },
    { group: 'Study material', items: [
      ['Syllabus', 'Syllabus', 'Syllabus lines.'], ['Study Notes', 'Study notes', 'Written study notes.'], ['Resources', 'Resources', 'Study resources and links.'], ['Quick References', 'Quick references', 'Short reference cards.'], ['Mnemonics', 'Mnemonics', 'Memory tricks.'],
      ['Formulas', 'Formulas', 'Formulas.'], ['Inspiration Hub', 'Inspiration hub', 'Inspiration stories and lines.'], ['Immunization', 'Immunization', 'Immunization schedule.'],
      ['Second Paper Syllabus', 'Second Paper syllabus', 'Second Paper syllabus.'], ['Second Paper Notes', 'Second Paper notes', 'Second Paper notes.'], ['Second Paper Section Notes', 'Second Paper section notes', 'Second Paper section notes.'], ['Second Paper PDFs', 'Second Paper PDFs', 'Second Paper PDF files.'], ['Second Paper Solutions', 'Second Paper solutions', 'Second Paper solutions.'] ] },
    { group: 'Dictionaries (large lists)', items: [ ['Dictionary', 'Dictionary', 'Health dictionary. This list is large and can take time to open.'], ['English Nepali Dictionary', 'English-Nepali dictionary', 'English to Nepali words. This list is large and can take time to open.'], ['Dictionary PDFs', 'Dictionary PDFs', 'Dictionary PDF files.'] ] },
    { group: 'Laws and documents', items: [ ['Constitution Documents', 'Constitution', 'Constitution documents.'], ['Guidelines', 'Guidelines', 'Guidelines.'], ['Health Acts and Regulations', 'Health acts', 'Health acts and regulations.'], ['Other Acts and Regulations', 'Other acts', 'Other acts and regulations.'], ['Samsamayik Documents', 'Samsamayik documents', 'Current-affairs documents.'] ] },
    { group: 'Plans and prices', items: [ ['Premium Features', 'Premium features', 'Features listed for Premium.'], ['Pricing', 'Pricing', 'Plan prices shown in the app.'] ] },
    { group: 'Calculators and portals', items: [ ['WebPortalLinks', 'Portal links', 'Official portal links.'], ['NewsPortalSources', 'News sources', 'News sources used by the app.'], ['TaxSlabs', 'Tax slabs', 'Tax slabs.'], ['TaxDeductionLimits', 'Tax deduction limits', 'Tax deduction limits.'], ['SalaryScale', 'Salary scale', 'Salary scale.'], ['SalaryAllowances', 'Salary allowances', 'Salary allowances.'], ['PayrollRates', 'Payroll rates', 'Payroll rates.'] ] }
  ];
  var SECTIONS = [['start', 'Start here'], ['overview', 'Control Center'], ['library', 'Library'], ['details', 'Contact details'], ['website', 'Website'], ['app', 'App'], ['uploads', 'Uploads'], ['premium', 'Premium control'], ['students', 'Students and Premium'], ['log', 'Activity']];
  var TITLE_KEYS = ['Title', 'Name', 'Text', 'Question', 'Label', 'Key', 'Holiday', 'Day'];
  var META_KEYS = ['Date', 'Category', 'Section', 'Group', 'Start', 'End', 'Order', 'Price', 'Source'];
  var LONG_RE = /^(summary|body|note|answer|description|text|explanation|about|details|question|quote|story|content|message)$/i;
  var state = { section: 'overview', tab: null, headers: [], rows: [], q: '', filter: 'all', sort: 'sheet', select: false, picked: {}, limit: 100 };
  var token = '';
  /* ROLE: "owner" sees everything. A helper with the role "editor" (added in the Sheet tab Admins) sees only the content tools below. The server checks this again on every action. */
  var ROLE = 'owner';
  var EDITOR_SECTIONS = ['start', 'library', 'website', 'app', 'uploads'];
  var EDITOR_OK = ['study notes', 'dictionary', 'dictionary pdfs', 'english nepali dictionary', 'syllabus', 'resources', 'video lessons', 'health guide', 'mnemonics', 'quick references', 'formulas', 'health days', 'faqs', 'inspiration hub', 'quotes', 'exam dates', 'immunization', 'new updates',
    'constitution documents', 'guidelines', 'health acts and regulations', 'other acts and regulations', 'samsamayik documents', 'second paper syllabus', 'second paper notes', 'second paper pdfs', 'second paper questions', 'second paper section notes', 'second paper solutions',
    'site news', 'site links', 'site documents', 'public holidays', 'site highlights', 'site faqs', 'site testimonials', 'site people', 'site start cards', 'site articles', 'recommended topics', 'past questions list'];
  function tabOk(t){ return ROLE !== 'editor' || EDITOR_OK.indexOf(String(t || '').trim().toLowerCase()) !== -1; }
  function applyRole(){
    if(ROLE !== 'editor') return;
    TABS = TABS.filter(function(t){ return tabOk(t.tab); });
    APP_GROUPS = APP_GROUPS.map(function(g){ return { group: g.group, items: g.items.filter(function(i){ return tabOk(i[0]); }) }; }).filter(function(g){ return g.items.length; });
    SECTIONS = SECTIONS.filter(function(x){ return EDITOR_SECTIONS.indexOf(x[0]) !== -1; });
  }

  function $(id){ return document.getElementById(id); }
  function el(tag, cls, text){ var e = document.createElement(tag); if(cls) e.className = cls; if(text != null) e.textContent = text; return e; }
  function clear(n){ while(n.firstChild) n.removeChild(n.firstChild); }
  function toast(msg, bad){ var t = $('admToast'); t.textContent = msg; t.className = 'adm-toast' + (bad ? ' bad' : ''); t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function(){ t.hidden = true; }, bad ? 7000 : 3500); }

  function errorText(d){
    var e = d && d.error;
    if(e === 'auth') return 'Your sign-in could not be checked. Please sign in again.';
    if(e === 'notAdmin' && d.reason === 'ownerOnly') return 'This is only for the owner. Your role cannot do it.';
    if(e === 'notAdmin') return 'This Google account is not an owner account' + (d.email ? ' (' + d.email + ')' : '') + '.';
    if(e === 'unavailable') return 'The sign-in check is not available right now. Please try again in a minute.';
    if(e === 'changed') return 'This was changed in the Sheet meanwhile, so nothing was saved. The list has been reloaded. Please try again.';
    if(e === 'busy') return 'The Sheet is busy. Please try again in a few seconds.';
    if(e === 'notFound') return 'This tab was not found in the Sheet.';
    if(e === 'network') return 'No answer from the server. Check your internet and try again.';
    if(e === 'invalid') return (d.message ? String(d.message) : 'Please check the fields and try again.');
    if(e === 'locked' || e === 'adminLock') return 'Admin changes are locked. Unlock them in the app first (Security center).';
    if(e === 'notUndoable') return 'This change cannot be undone from here.';
    if(e === 'alreadyUndone') return 'This change was already undone.';
    if(e === 'exists') return 'The same item is already in the Sheet, so nothing was put back.';
    if(e === 'gone') return 'The added item is no longer in the Sheet.';
    if(e === 'ambiguous') return 'More than one identical item exists, so nothing was removed.';
    if(e === 'unreadable' || e === 'noColumns') return 'The old values could not be read, so this cannot be undone.';
    if(e === 'notAllowed') return 'This tab cannot be changed from here.';
    if(e) return 'Something went wrong (' + String(e).slice(0, 40) + '). Please try again.';
    return 'Something went wrong. Please try again.';
  }
  function api(payload, fresh){   /* fresh = ask Google for a brand-new sign-in pass instead of the remembered one */
    var tokP = Promise.resolve(window.HLAuth ? window.HLAuth.token(fresh === true) : ''), slow = new Promise(function(r){ setTimeout(function(){ r('__slow'); }, 20000); });   /* never wait for the sign-in forever */
    return Promise.race([tokP, slow]).then(function(tk){
      if(tk === '__slow') return { error: 'network' };
      token = tk || '';
      if(!token) return { error: 'auth' };
      var c = window.AbortController ? new AbortController() : null, to = setTimeout(function(){ if(c) c.abort(); }, 35000);
      return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(Object.assign({ idToken: token }, payload)), signal: c ? c.signal : undefined })
        .then(function(r){ clearTimeout(to); return r.json(); })
        .then(function(d){ if(d && d.fileProtect === 'failed') setTimeout(function(){ toast('Saved, but Google Drive would not make this Premium file private. Open the file in Drive, press Share, and set General access to Restricted. Until then anyone with the link can open it.', true); }, 600); return d; })
        .catch(function(){ clearTimeout(to); return { error: 'network' }; });
    });
  }

  /* ---------- sign-in ---------- */
  var authLoading = null;
  function loadAuth(){
    if(window.HLAuth) return Promise.resolve(window.HLAuth);
    if(authLoading) return authLoading;
    authLoading = new Promise(function(res, rej){
      var s = document.querySelector('script[src$="auth.js"]');
      var done = function(){ if(window.HLAuth) res(window.HLAuth); else { authLoading = null; rej(); } };
      if(!s){ s = document.createElement('script'); s.src = 'auth.js'; document.head.appendChild(s); }
      s.addEventListener('load', done); s.addEventListener('error', function(){ authLoading = null; rej(); });
      var n = 0, iv = setInterval(function(){ if(window.HLAuth){ clearInterval(iv); res(window.HLAuth); } else if(++n > 60){ clearInterval(iv); } }, 250);
    });
    return authLoading;
  }
  var polling = null;
  function waitForSignIn(){
    clearInterval(polling);
    polling = setInterval(function(){
      var uid = window.HLAuth && window.HLAuth.uid ? window.HLAuth.uid() : '';
      if(uid){ clearInterval(polling); enter(); }
    }, 1200);
  }
  var NF_TEXT = 'We could not find this page. It may have moved, or the address may be wrong.';
  function gateMessage(t){ $('admGateText').textContent = t; }
  /* Until the server confirms an owner account, this page looks like an ordinary "page not found". Nothing says it is an admin page, and a non-owner account learns nothing. */
  /* An account that the server already confirmed as owner in this tab may see the true reason in plain words. Everyone else still sees only "Page not found". */
  function knownOwner(){
    try{ var o = sessionStorage.getItem('hl:own'); if(!o) return false; var u = window.HLAuth && window.HLAuth.uid ? window.HLAuth.uid() : ''; return u ? u === o : !!localStorage.getItem('hl:auth'); }catch(e){ return false; }
  }
  function ownerNote(title, text, btn, busy){ $('admGateTitle').textContent = title; gateMessage(text); document.title = title + ' | Health Loksewa'; var b = $('admSignIn'); b.textContent = btn; b.disabled = !!busy; b.className = 'btn btn-primary'; $('admHome').className = 'btn btn-ghost'; }
  function showNotFound(){
    clearTimeout(idleT); clearInterval(polling);
    state.rows = []; state.q = ''; state.picked = {}; ['admList', 'admLogList', 'admStats', 'admRecent'].forEach(function(i){ var l = $(i); if(l) clear(l); });
    if(!$('admModal').hidden) closeModal();
    $('admHero').hidden = true; $('admMain').hidden = true; $('admGate').hidden = false;
    $('admGateTitle').textContent = 'Page not found'; gateMessage(NF_TEXT); document.title = 'Page not found | Health Loksewa';
    $('admHome').className = 'btn btn-primary'; var b = $('admSignIn'); b.textContent = 'Staff sign-in'; b.className = 'adm-quiet'; b.disabled = false;
  }
  /* The page locks itself (nothing from the Sheet stays on screen) when: you press Sign out, you were signed out elsewhere, the sign-in
     stops being accepted, or 15 minutes pass with no use. Unlocking always asks the server again whether this is an owner account. */
  var IDLE_MS = 15 * 60 * 1000, idleT = null;
  function lockPage(why){ var own = knownOwner(); showNotFound(); if(own && why) ownerNote('Admin is locked', why, 'Open Admin'); }
  function bumpIdle(){ clearTimeout(idleT); if(!$('admMain').hidden) idleT = setTimeout(function(){ lockPage('Locked after 15 minutes of no use, to keep the website safe. Press the button to continue.'); }, IDLE_MS); }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function(ev){ document.addEventListener(ev, bumpIdle, { passive: true }); });
  setInterval(function(){ if(!$('admMain').hidden && window.HLAuth && window.HLAuth.uid && !window.HLAuth.uid()) lockPage('You were signed out. Please sign in again.'); }, 20000);
  function startGate(){
    var b = $('admSignIn');
    b.addEventListener('click', function(){
      b.disabled = true;
      loadAuth().then(function(a){
        b.disabled = false;
        if(a.uid && a.uid()){ enter(); return; }   /* already signed in on this browser: just check the owner again */
        try{ a.open(b); }catch(e){} waitForSignIn();
      }, function(){ b.disabled = false; gateMessage('The sign-in program could not load. Check your internet and try again.'); });
    });
    $('admOut').addEventListener('click', function(){
      var a = window.HLAuth; Promise.resolve(a && a.signOut ? a.signOut() : null).then(function(){ try{ localStorage.removeItem('hl:auth'); }catch(e){} lockPage('Signed out. Press the button to sign in again.'); }, function(){ lockPage('Signed out.'); });
    });
    if(knownOwner()) ownerNote('Opening Admin', 'Please wait. We are checking your sign-in.', 'Try again', true);
    loadAuth().then(function(a){ try{ a.init(); }catch(e){} waitForSignIn(); setTimeout(function(){ if($('admMain').hidden && $('admSignIn').disabled && !(a.uid && a.uid()) && knownOwner()) ownerNote('Please sign in', 'Your sign-in on this browser has ended. Sign in again to open Admin.', 'Sign in'); }, 9000); },
      function(){ if(knownOwner()) ownerNote('Admin could not open', 'The sign-in program did not load. Check your internet and try again.', 'Try again'); });
  }


  /* ---------- owner check, then the editor ---------- */
  function enter(again){
    if(knownOwner()) ownerNote('Opening Admin', 'Please wait. We are checking your sign-in.', 'Try again', true); else { gateMessage('Please wait…'); $('admSignIn').disabled = true; }
    api({ action: 'adminContentRead', tab: TABS[0].tab }, again === true).then(function(d){
      if(!d || !d.ok){
        if(again !== true && (!d || d.error !== 'notAdmin')){ setTimeout(function(){ enter(true); }, 1200); return; }   /* one quiet second try with a brand-new sign-in pass: an old pass or a slow server must not look like "Page not found" */
        if(knownOwner()){ showNotFound(); ownerNote('Admin could not open', errorText(d), 'Try again'); return; }
        if(d && (d.error === 'notAdmin' || d.error === 'auth')){ showNotFound(); return; }   /* a non-owner sees nothing */
        showNotFound(); gateMessage('We could not check this right now. Please try again in a minute.'); return;
      }
      $('admGate').hidden = true; $('admHero').hidden = false; $('admMain').hidden = false; document.title = 'Website admin | Health Loksewa';
      var who = ''; try{ who = (localStorage.getItem('hl:auth') || ''); }catch(e){}
      ROLE = (d.role === 'editor') ? 'editor' : 'owner'; applyRole();
      $('admWho').textContent = (who ? 'Signed in as ' + who : (ROLE === 'editor' ? 'Signed in as a helper' : 'Signed in as the owner')) + (ROLE === 'editor' ? ' (Editor: content tools only)' : '');
      showSection('start'); bumpIdle();
    });
  }
  function authLost(d){ if(d && d.error === 'auth'){ lockPage('Your sign-in is no longer accepted. Please sign in again.'); return true; } return false; }

  /* ---------- sections ---------- */
  function buildSections(){
    var box = $('admSections'); clear(box);
    SECTIONS.forEach(function(s){
      var on = state.section === s[0], b = el('button', 'adm-tab' + (on ? ' on' : ''), s[1]); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.addEventListener('click', function(){ showSection(s[0]); }); box.appendChild(b);
    });
  }
  function showSection(name, tabKey){
    state.section = name; buildSections(); bumpIdle();
    $('admStart').hidden = name !== 'start'; $('admOverview').hidden = name !== 'overview'; $('admContent').hidden = !(name === 'website' || name === 'app' || name === 'library'); $('admLog').hidden = name !== 'log'; $('admUploads').hidden = name !== 'uploads'; $('admLibrary').hidden = name !== 'library'; $('admDetails').hidden = name !== 'details';
    var sdp = $('admStudents'); if(sdp) sdp.hidden = name !== 'students'; var pcp = $('admPremium'); if(pcp) pcp.hidden = name !== 'premium';
    if(name === 'start') buildStart();
    else if(name === 'students') buildStudents();
    else if(name === 'premium') buildPremium();
    else if(name === 'overview') loadOverview();
    else if(name === 'uploads') buildUploads();
    else if(name === 'details') buildDetails();
    else if(name === 'library'){ buildLibrary(); $('admTabs').hidden = true; $('admAppWrap').hidden = true; resetView(); var dt = null; for(var q = 0; q < TABS.length; q++){ if(TABS[q].tab === 'Site Documents') dt = TABS[q]; } if(dt) load(dt).then(function(){ $('admTabs').hidden = true; var tt = $('admTitle'); if(tt) tt.textContent = 'All documents: edit, hide, copy or delete'; var hh = $('admHelp'); if(hh) hh.textContent = 'Press a document to change its title, file, Free or Premium, price or Download. Use Hide to keep it from students without deleting it.'; }); }
    else if(name === 'log') loadLog();
    else {
      var web = name === 'website'; $('admTabs').hidden = !web; $('admAppWrap').hidden = web;
      var list = web ? TABS : appFlat(), t = null;
      for(var i = 0; i < list.length; i++){ if(list[i].tab === tabKey) t = list[i]; }
      if(!t && state.tab){ for(var k = 0; k < list.length; k++){ if(list[k].tab === state.tab.tab) t = list[k]; } }
      load(t || list[0]);
    }
  }
  function appFlat(){ var out = []; APP_GROUPS.forEach(function(g){ g.items.forEach(function(i){ out.push({ tab: i[0], name: i[1], help: i[2], app: true }); }); }); return out; }
  function buildAppSelect(){
    var sel = $('admAppSel'); if(sel.options.length) return;
    APP_GROUPS.forEach(function(g){ var og = el('optgroup'); og.label = g.group; g.items.forEach(function(i){ var o = el('option', null, i[1]); o.value = i[0]; og.appendChild(o); }); sel.appendChild(og); });
    sel.addEventListener('change', function(){ var f = appFlat(); for(var i = 0; i < f.length; i++){ if(f[i].tab === sel.value){ resetView(); load(f[i]); break; } } });
  }
  function resetView(){ $('admSearch').value = ''; state.q = ''; state.filter = 'all'; state.sort = 'sheet'; $('admFilter').value = 'all'; $('admSort').value = 'sheet'; state.limit = 100; setSelect(false); }

  /* ---------- overview ---------- */
  function statCard(label, value, note){ var c = el('div', 'adm-stat'); c.appendChild(el('span', 'adm-stat-k', label)); c.appendChild(el('b', 'adm-stat-v' + (String(value).length > 8 ? ' sm' : ''), value)); if(note) c.appendChild(el('span', 'adm-stat-n', note)); return c; }
  function num(n){ return (typeof n === 'number' && isFinite(n)) ? n.toLocaleString('en-US') : '–'; }

  /* ---------- Students and Premium (owner): same backend calls as the app (adminFindUsers, adminSetPremium, adminPremiumEnding) ---------- */
  var premBuilt = false, payWhere = false;
  function buildPremium(){   /* the same panel as in the app (premctl.js) */
    var box = $('admPremBox'); if(premBuilt) return; premBuilt = true; clear(box);
    var bar = function(){ var n = document.querySelector('.appbar'), h = n && getComputedStyle(n).display !== 'none' ? n.offsetHeight : 0; box.style.setProperty('--pc-bottom', (h ? h + 6 : 0) + 'px'); }; bar(); window.addEventListener('resize', bar);   /* Save stays above the phone menu */
    var pj = document.createElement('script'); pj.src = 'premctl.js'; pj.onerror = function(){ premBuilt = false; box.textContent = 'Premium control could not load. Please check your internet and open it again.'; };
    pj.onload = function(){ var c = window.HLPremCtl(box, { api: api, confirm: function(t){ return window.confirm(t); }, toast: function(t, bad){ toast(t, bad); }, go: function(w){ if(w === 'pay'){ payWhere = true; showSection('students'); var de = document.getElementById('pdkWhere'); if(de){ payWhere = false; de.open = true; de.scrollIntoView({ block: 'start' }); } else window.scrollTo(0, 0); } else { showSection('library'); window.scrollTo(0, 0); } } }); window.addEventListener('beforeunload', function(e){ if(c.dirty()){ e.preventDefault(); e.returnValue = ''; } }); };
    document.head.appendChild(pj);
  }
  var stuBuilt = false;
  function buildStudents(){
    var box = $('admStuBox'); if(stuBuilt) return; stuBuilt = true; clear(box);
    var pd = el('div'); pd.id = 'admPayDesk'; pd.style.marginBottom = '26px'; box.appendChild(pd);
    var pj = document.createElement('script'); pj.src = 'paydesk.js'; pj.onerror = function(){ pd.textContent = 'Payments could not load. Please open Admin again.'; }; pj.onload = function(){ var w0 = payWhere; payWhere = false; (window.HLSite && window.HLSite.payLib ? window.HLSite.payLib().catch(function(){}) : Promise.resolve()).then(function(){ window.HLPayDesk(pd, { where: w0, preview: function(){ window.open('premium.html#pmPaySec', '_blank', 'noopener'); }, api: api, ticks: function(i){ examTicks(i, true); }, upload: function(f){ return shrinkPicture(f, 1400, 560000).then(function(u){ return api({ action: 'adminUploadImage', dataUrl: u, name: String(f.name || 'qr').slice(0, 60), tab: 'Pricing' }); }).then(function(d){ if(!d || !d.ok) throw new Error(errorText(d)); return d.url; }); }, confirm: function(t){ return window.confirm(t); }, toast: toast, owner: ROLE === 'owner' }); }); }; document.head.appendChild(pj);
    var how = el('ol', 'adm-help'); ['Type at least 3 letters of the student\'s email, name or phone, then press Find.', 'Tick the exam(s) the student paid for. The student sees only these.', 'Choose how many months and type a short reason (for example "paid by eSewa, proof seen").', 'Press Give Premium, Add months, Save exams only or Remove Premium. The student sees it the next time the app opens.'].forEach(function(t){ how.appendChild(el('li', null, t)); }); box.appendChild(how);
    var form = el('form', 'adm-form'), w = el('div', 'adm-field'), l = el('label', null, 'Student email, name or phone'), q = el('input'); q.type = 'text'; q.maxLength = 80; q.placeholder = 'for example: ram@gmail.com'; q.autocomplete = 'off'; l.setAttribute('for', 'stuQ'); q.id = 'stuQ'; w.appendChild(l); w.appendChild(q); form.appendChild(w);
    var go = el('button', 'btn btn-primary', 'Find'); go.type = 'submit'; form.appendChild(go); box.appendChild(form);
    var msg = el('p', 'adm-help'); msg.setAttribute('aria-live', 'polite'); box.appendChild(msg);
    var list = el('div', 'adm-list'); box.appendChild(list);
    function status(u){
      var end = u.premiumExpiresAt ? Date.parse(String(u.premiumExpiresAt).replace(' ', 'T') + ':00+05:45') : NaN, now = Date.now();
      if(u.premium){ if(isFinite(end)){ var d = Math.max(0, Math.ceil((end - now) / 86400000)); return 'Premium: ' + d + ' day' + (d === 1 ? '' : 's') + ' left (until ' + u.premiumExpiresAt + ')'; } return 'Premium (no end date)'; }
      if(u.premiumExpiresAt && isFinite(end) && end < now) return 'Premium ended on ' + u.premiumExpiresAt;
      return 'Free plan' + (u.createdAt ? ', joined ' + u.createdAt : '');
    }
    function card(u){
      var c = el('div', 'adm-row'); c.style.cssText = 'display:block;padding:14px;border:1px solid var(--line,#d7e0ea);border-radius:14px;margin:10px 0;';
      c.appendChild(el('b', null, u.name || u.email || 'Student')); c.appendChild(el('div', 'adm-help', [u.email, u.phone].filter(Boolean).join('  |  ')));
      var st = el('div', 'adm-help', status(u)); st.style.fontWeight = '700'; c.appendChild(st);
      var L = u.exams || []; c.appendChild(el('div', 'adm-help', L.length ? 'Premium for: ' + L.map(function(x){ return x.name + ' (until ' + (x.until ? x.until.slice(0, 10) : 'no end date') + ')'; }).join(', ') : 'Exam: ' + (u.chosen ? u.chosen + ' (chosen by the student)' : 'not chosen yet')));
      var exW = el('div', 'adm-field'), exI = el('input'); exW.style.margin = '10px 0'; exW.appendChild(el('label', null, 'Which exams did the student pay for? Tick one or more')); exI.value = L.length ? L.map(function(x){ return x.name; }).join(', ') : (u.chosen || ''); exW.appendChild(exI); c.appendChild(exW); examTicks(exI, true);
      var row = el('div', 'adm-tools'); var ms = el('select'); ms.setAttribute('aria-label', 'Months'); [1, 3, 6, 12].forEach(function(m){ var o = el('option', null, m + (m === 1 ? ' month' : ' months')); o.value = String(m); ms.appendChild(o); });
      var rs = el('input'); rs.type = 'text'; rs.maxLength = 120; rs.placeholder = 'Reason (required)'; rs.setAttribute('aria-label', 'Reason'); rs.style.flex = '1 1 200px';
      row.appendChild(ms); row.appendChild(rs); c.appendChild(row);
      var bar = el('div', 'adm-tools');
      function act(mode, label, cls){
        var b = el('button', 'btn ' + cls, label); b.type = 'button';
        b.addEventListener('click', function(){
          var reason = rs.value.trim(); if(reason.length < 3){ toast('Please type a reason first (3 to 120 letters).', true); rs.focus(); return; }
          if(mode !== 'revoke' && !exI.value.trim()){ toast('Please tick at least one exam.', true); return; }
          if(mode === 'revoke' && !window.confirm('Remove Premium from ' + (u.email || u.name) + '?')) return;
          var all = bar.querySelectorAll('button'); Array.prototype.forEach.call(all, function(x){ x.disabled = true; });
          api(mode === 'revoke' ? { action: 'adminSetPremium', uid: u.uid, mode: mode, reason: reason } : { action: 'adminSetPremium', uid: u.uid, mode: mode, months: parseInt(ms.value, 10), reason: reason, exams: exI.value }).then(function(d){
            Array.prototype.forEach.call(all, function(x){ x.disabled = false; });
            if(!d || !d.ok){ toast(d && d.message ? d.message : errorText(d), true); return; }
            toast(mode === 'revoke' ? 'Premium removed.' : mode === 'exams' ? 'Exams saved.' : 'Premium is on.'); var n = card(d.user || u); c.parentNode.replaceChild(n, c);
          });
        });
        bar.appendChild(b);
      }
      if(u.premium){ act('extend', 'Add months', 'btn-primary'); act('exams', 'Save exams only', 'btn-ghost'); act('revoke', 'Remove Premium', 'btn-ghost'); } else { act('grant', 'Give Premium', 'btn-primary'); }
      c.appendChild(bar); return c;
    }
    function find(text){
      clear(list); msg.textContent = 'Searching…';
      api({ action: 'adminFindUsers', query: text }).then(function(d){
        if(!d || !d.ok){ msg.textContent = d && d.message ? d.message : errorText(d); return; }
        var us = d.users || []; msg.textContent = us.length ? us.length + ' found.' : 'No student found. Check the spelling, or try the first letters of the email.';
        us.forEach(function(u){ list.appendChild(card(u)); });
      });
    }
    form.addEventListener('submit', function(e){ e.preventDefault(); var t = q.value.trim(); if(t.length < 3){ msg.textContent = 'Type at least 3 letters.'; return; } find(t); });
    var sub = el('h4', 'adm-sub', 'Premium ending soon'); box.appendChild(sub);
    var eh = el('p', 'adm-help', 'See who loses Premium in the next 30 days, and who lost it in the last 14 days. Press Manage to open that student above.'); box.appendChild(eh);
    var eb = el('button', 'btn btn-ghost', 'Show the list'); eb.type = 'button'; box.appendChild(eb);
    var em = el('p', 'adm-help'); em.setAttribute('aria-live', 'polite'); box.appendChild(em);
    var el2 = el('div', 'adm-list'); box.appendChild(el2);
    eb.addEventListener('click', function(){
      clear(el2); em.textContent = 'Loading…'; eb.disabled = true;
      api({ action: 'adminPremiumEnding', days: 30 }).then(function(d){
        eb.disabled = false;
        if(!d || !d.ok){ em.textContent = d && d.message ? d.message : errorText(d); return; }
        function sec(title, arr){
          if(!arr || !arr.length) return; el2.appendChild(el('b', null, title + ' (' + arr.length + ')'));
          arr.slice(0, 60).forEach(function(u){ var r = el('div', 'adm-help', (u.email || u.name) + ' | ends ' + (u.premiumExpiresAt || '-') + ' '); var m = el('button', 'btn btn-ghost', 'Manage'); m.type = 'button'; m.addEventListener('click', function(){ q.value = u.email || u.name; find(q.value); q.scrollIntoView({ behavior: 'smooth', block: 'center' }); }); r.appendChild(m); el2.appendChild(r); });
        }
        em.textContent = (d.ending && d.ending.length) || (d.lapsed && d.lapsed.length) ? '' : 'Nobody is ending soon.';
        sec('Ending in the next 30 days', d.ending); sec('Ended in the last 14 days', d.lapsed);
        if(d.more) el2.appendChild(el('p', 'adm-help', 'There are more. Showing the first ones.'));
      });
    });
  }
  /* ---------- Control Center extras: find box, "do it now" tiles, "needs your attention" list ---------- */
  var CC_TILES = [
    ['Upload a document', 'PDF, Word, PowerPoint or Excel. It goes to Drive and the Library.', 'uploads', null],
    ['Add to the Library', 'Past paper, notes, syllabus or guideline.', 'library', null],
    ['Add news or a notice', 'News, vacancy or exam notice.', 'website', 'Site News'],
    ['Write an article', 'Study or career article.', 'website', 'Site Articles'],
    ['Change contact details', 'Phone, email, address, PAN.', 'details', null],
    ['Edit FAQs', 'Questions students ask.', 'website', 'Site FAQs'],
    ['Study packs and prices', 'Premium packs on the website.', 'website', 'Site Products'],
    ['Premium control', 'Payments on or off, free or payable, plans and prices.', 'premium', null],
    ['See recent activity', 'Who changed what, and when.', 'log', null]
  ];
  function ccAllowed(sec, tab){ return ROLE !== 'editor' || (EDITOR_SECTIONS.indexOf(sec) !== -1 && (!tab || tabOk(tab))); }
  function ccGo(sec, tab){ showSection(sec, tab || undefined); window.scrollTo(0, 0); }
  function ccTiles(){
    var box = $('admTiles'); if(!box) return; clear(box);
    CC_TILES.forEach(function(t){
      if(!ccAllowed(t[2], t[3])) return;
      var b = el('button', 'adm-tile'); b.type = 'button'; b.appendChild(el('strong', null, t[0])); b.appendChild(el('span', null, t[1]));
      b.addEventListener('click', function(){ ccGo(t[2], t[3]); }); box.appendChild(b);
    });
  }
  function ccFindList(){
    var out = [];
    SECTIONS.forEach(function(s){ if(ccAllowed(s[0])) out.push([s[1], 'Section', s[0], null, s[1].toLowerCase()]); });
    TABS.forEach(function(t){ if(ccAllowed('website', t.tab)) out.push([t.name, 'Website list', 'website', t.tab, (t.name + ' ' + (t.help || '') + ' ' + t.tab).toLowerCase()]); });
    APP_GROUPS.forEach(function(g){ g.items.forEach(function(i){ if(ccAllowed('app', i[0])) out.push([i[1], 'App: ' + g.group, 'app', i[0], (i[1] + ' ' + (i[2] || '') + ' ' + g.group).toLowerCase()]); }); });
    CC_TILES.forEach(function(t){ if(ccAllowed(t[2], t[3])) out.push([t[0], 'Task', t[2], t[3], (t[0] + ' ' + t[1]).toLowerCase()]); });
    return out;
  }
  function ccFind(){
    var inp = $('admFind'), out = $('admFindOut'); if(!inp || !out || inp._cc) return; inp._cc = true;
    var list = null;
    inp.addEventListener('input', function(){
      if(!list) list = ccFindList();
      clear(out); var q = inp.value.trim().toLowerCase(); if(q.length < 2) return;
      var ws = q.split(/\s+/), hit = list.filter(function(r){ return ws.every(function(w){ return r[4].indexOf(w) !== -1; }); }).slice(0, 8);
      if(!hit.length){ out.appendChild(el('p', 'adm-help', 'Nothing found. Try another word, for example news, library, premium, upload.')); return; }
      hit.forEach(function(r){ var b = el('button', 'adm-hit'); b.type = 'button'; b.appendChild(el('strong', null, r[0])); b.appendChild(el('span', null, r[1])); b.addEventListener('click', function(){ inp.value = ''; clear(out); ccGo(r[2], r[3]); }); out.appendChild(b); });
    });
  }
  /* what needs the manager: built from the numbers the server already gives, plus what students see in the Library */
  function ccTodo(d){
    var box = $('admTodo'); if(!box) return; clear(box);
    var items = [];
    if(d && d.openReports > 0) items.push(['bad', d.openReports + ' student report' + (d.openReports === 1 ? '' : 's') + ' waiting', 'Open the Admin Center inside the app to read and close them.']);
    if(d && d.featuresOff > 0) items.push(['warn', d.featuresOff + ' feature' + (d.featuresOff === 1 ? ' is' : 's are') + ' switched off for students', 'Fine if you did it on purpose. Check in the app: Admin Center > Features.']);
    api({ action: 'adminPayRequests', op: 'list' }).then(function(q){ if(!q || !q.ok || !q.pending) return; var it = el('article', 'adm-item adm-todo adm-todo-bad'), m = el('div', 'adm-main'), b = el('button', 'btn btn-primary btn-sm', 'Check payments'); m.appendChild(el('h4', null, q.pending + (q.pending === 1 ? ' payment is waiting' : ' payments are waiting'))); m.appendChild(el('p', 'adm-help', 'A student paid and sent the transaction number. Check your wallet or bank, then press Approve.')); b.type = 'button'; b.addEventListener('click', function(){ showSection('students'); buildStudents(); }); m.appendChild(b); it.appendChild(m); box.insertBefore(it, box.firstChild); var none = box.querySelector('.adm-empty'); if(none) none.remove(); });
    var pay = (d && d.payments) || {};
    if(pay.esewa && pay.esewa !== 'live' || pay.khalti && pay.khalti !== 'live') items.push(['info', 'Automatic payments are not live', 'Manual payment still works. This is as you decided.']);
    function draw(){
      if(!items.length) box.appendChild(el('p', 'adm-empty', 'Nothing needs your attention right now. 👍'));
      items.forEach(function(x){ var it = el('article', 'adm-item adm-todo adm-todo-' + x[0]), m = el('div', 'adm-main'); m.appendChild(el('h4', null, x[1])); m.appendChild(el('p', 'adm-help', x[2])); if(x[3]){ var b = el('button', 'btn btn-ghost btn-sm', x[3][0]); b.type = 'button'; b.addEventListener('click', x[3][1]); m.appendChild(b); } it.appendChild(m); box.appendChild(it); });
    }
    try{
      fetch(API + '?action=siteDocuments').then(function(r){ return r.json(); }).then(function(pd){
        var L = (pd && pd.docs) || [];
        if(!L.length) items.push(['warn', 'The Library is empty for students', 'Add a document: Uploads or Library.', ['Add to the Library', function(){ ccGo('library'); }]]);
        var np = L.filter(function(x){ return x.access === 'Premium'; }).length, ns = L.filter(function(x){ return x.extra === 'Yes'; }).length;
        if(np) items.push(['info', np + ' Premium document' + (np === 1 ? '' : 's') + ' in the Library' + (ns ? ' (' + ns + ' paid separately)' : ''), 'A price shows only on documents that are paid separately. Every document opens in our own reader.']);
      }).catch(function(){}).then(function(){
        if(ROLE === 'editor') return;
        var t0 = today10();
        return api({ action: 'adminContentRead', tab: 'Site Documents' }).then(function(dd){
          if(!dd || !dd.ok) return; var bad = 0;
          (dd.rows || []).forEach(function(r){ var v = r.values || {}; if(/^(no|false|0|hide|hidden)$/i.test(String(v.Visible || '').trim())) return;
            var pr = parseFloat(String(v.Price || '').replace(/[^\d.]/g, '')), of = parseFloat(String(v.OfferPrice || '').replace(/[^\d.]/g, '')), prem = /^(premium|paid)$/i.test(String(v.Access || '').trim()), sep = /^(yes|y|true|1)$/i.test(String(v.Extra || '').trim());
            if(!/^https:\/\//i.test(String(v.Link || '').trim()) || (sep && !(pr > 0)) || (sep && of > 0 && !(of < pr))) bad++; });
          if(bad) items.push(['warn', bad + ' Library document' + (bad === 1 ? ' needs' : 's need') + ' fixing', 'A missing link or price, or an offer that is not smaller than the price.', ['Open the Library check', function(){ ccGo('library'); }]]);
        }).then(function(){ return api({ action: 'adminContentRead', tab: 'Doc Unlocks' }); }).then(function(du){
          if(!du || !du.ok) return; var soon = 0;
          (du.rows || []).forEach(function(r){ var ex = String((r.values || {}).Expires || '').slice(0, 10); if(ex && ex >= t0 && (Date.parse(ex + 'T00:00:00Z') - Date.parse(t0 + 'T00:00:00Z')) / 864e5 <= 7) soon++; });
          if(soon) items.push(['warn', soon + ' student access' + (soon === 1 ? ' ends' : 'es end') + ' within 7 days', 'If the student paid again, press Renew.', ['Open the Library', function(){ ccGo('library'); }]]);
        });
      }).then(function(){ return api({ action: 'adminWatchdog' }); }).then(function(wd){
        if(!wd || !wd.ok) return;
        if(!wd.on){ items.push(['info', 'The daily watchdog is not on yet', 'It guards your Premium files every night by itself. In Apps Script choose the function setupWatchdog and press Run once. Then press "Check now" below.']); return; }
        var l = wd.last; if(l && l.broken > 0) items.push(['warn', l.broken + ' Library file' + (l.broken === 1 ? '' : 's') + ' cannot be found in Drive', (l.brokenTitles || []).join(', ').slice(0, 200) + '. Choose the file again, or hide the document.', ['Open the Library', function(){ ccGo('library'); }]]);
        if(l && l.protectedNow > 0) items.push(['info', 'The watchdog made ' + l.protectedNow + ' Premium file' + (l.protectedNow === 1 ? '' : 's') + ' private last night', 'They were open to anyone with the link. Now only paying students can open them.']);
      }).catch(function(){}).then(draw);
    }catch(e){ draw(); }
  }
  /* Helpers' Premium limit (owner): how many times one helper may give, extend or remove Premium in one day. Protects you if a helper's account is ever stolen. */
  function helperBox(){
    if(ROLE === 'editor' || ROLE === 'support' || $('admHelperLim')) return;
    var anchor = $('admSysCheck') || $('admTodo'); if(!anchor || !anchor.parentNode) return;
    var wrap = el('div'); wrap.id = 'admHelperLim';
    wrap.appendChild(el('h4', 'adm-sub', 'Helpers and Premium'));
    wrap.appendChild(el('p', 'adm-help', 'A helper with the student role can give, extend or remove Premium. This number is how many times one helper may do that in one day. You are never limited. Type 0 if helpers should not change Premium at all.'));
    var f = el('div', 'adm-form'), lab = el('label', null, 'Premium changes per helper, per day'), inp = el('input'); inp.type = 'number'; inp.min = '0'; inp.step = '1'; inp.inputMode = 'numeric'; lab.appendChild(inp); f.appendChild(lab); wrap.appendChild(f);
    var sv = el('button', 'btn btn-primary', 'Save'); sv.type = 'button'; wrap.appendChild(sv);
    var msg = el('p', 'adm-msg'); msg.hidden = true; wrap.appendChild(msg);
    var say = function(t, bad){ msg.textContent = t; msg.className = 'adm-msg' + (bad ? ' bad' : ''); msg.hidden = false; };
    var show = function(d){ if(d && d.ok){ inp.value = d.premiumPerDay; inp.max = d.max; } };
    api({ action: 'adminHelperLimits', mode: 'read' }).then(show);
    sv.addEventListener('click', function(){ sv.disabled = true; api({ action: 'adminHelperLimits', mode: 'save', premiumPerDay: inp.value }).then(function(d){ sv.disabled = false; if(d && d.ok){ show(d); say('Saved.'); } else say(errorText(d), true); }); });
    anchor.parentNode.insertBefore(wrap, anchor.nextSibling);
  }
  /* System check (owner): asks the server to test the real setup (Drive, tabs, Premium files, payments) and shows OK / Look / Fix. Changes nothing. */
  function sysCheckBox(){
    if(ROLE === 'editor' || $('admSysCheck')) return;
    var todo = $('admTodo'); if(!todo || !todo.parentNode) return;
    var wrap = el('div'); wrap.id = 'admSysCheck';
    var h = el('h4', 'adm-sub', 'Check the whole system'); wrap.appendChild(h);
    wrap.appendChild(el('p', 'adm-help', 'One press tests your real setup: the server, the Sheet tabs, Google Drive, your Premium files and payments. It changes nothing. Do it after every update.'));
    var b = el('button', 'btn btn-primary', 'Check now'); b.type = 'button'; wrap.appendChild(b);
    var out = el('div', 'adm-list'); wrap.appendChild(out);
    b.addEventListener('click', function(){
      clear(out); out.appendChild(el('p', 'adm-empty', 'Checking… this can take up to half a minute.')); b.disabled = true;
      api({ action: 'adminSystemCheck' }).then(function(d){
        clear(out); b.disabled = false;
        if(!d || !d.ok){ out.appendChild(el('p', 'adm-empty bad', errorText(d))); return; }
        var c = d.counts || {}, sum = el('article', 'adm-item'), sm = el('div', 'adm-main');
        sm.appendChild(el('h4', null, (c.fix ? c.fix + ' to fix. ' : '') + (c.look ? c.look + ' to look at. ' : '') + (c.ok || 0) + ' fine.' + (!c.fix && !c.look ? ' Everything is good.' : '')));
        sum.appendChild(sm); out.appendChild(sum);
        var tag = { ok: 'OK', look: 'Look', fix: 'Fix' };
        (d.checks || []).sort(function(x, y){ var o = { fix: 0, look: 1, ok: 2 }; return o[x.status] - o[y.status]; }).forEach(function(x){
          var it = el('article', 'adm-item adm-todo adm-todo-' + (x.status === 'fix' ? 'bad' : x.status === 'look' ? 'warn' : 'info')), m = el('div', 'adm-main');
          m.appendChild(el('h4', null, (tag[x.status] || '') + ': ' + String(x.name || '').slice(0, 60))); m.appendChild(el('p', 'adm-help', String(x.message || '').slice(0, 300))); it.appendChild(m); out.appendChild(it);
        });
      });
    });
    todo.parentNode.insertBefore(wrap, todo.nextSibling);
  }
  function loadOverview(){
    var st = $('admStats'), q = $('admQuick'); clear(st); clear(q); st.appendChild(el('p', 'adm-empty', 'Loading…')); ccTiles(); ccFind(); sysCheckBox(); helperBox();
    TABS.slice(0, 6).forEach(function(t){ var b = el('button', 'btn btn-ghost btn-sm', t.name); b.type = 'button'; b.addEventListener('click', function(){ showSection('website', t.tab); }); q.appendChild(b); });
    var all = el('button', 'btn btn-ghost btn-sm', 'Add a news item'); all.type = 'button'; all.addEventListener('click', function(){ showSection('website', 'Site News'); setTimeout(function(){ if(state.tab && state.tab.tab === 'Site News') openForm(null); }, 900); }); q.insertBefore(all, q.firstChild);
    api({ action: 'adminDashboard' }).then(function(d){
      clear(st);
      if(!d || !d.ok){ if(authLost(d)) return; st.appendChild(el('p', 'adm-empty bad', errorText(d))); ccTodo(null); return; }
      ccTodo(d);
      st.appendChild(statCard('Students', num(d.students), 'Signed-up accounts'));
      st.appendChild(statCard('Premium', num(d.premium), 'Premium students'));
      st.appendChild(statCard('Open reports', num(d.openReports), d.openReports ? 'Need a look in the app' : 'Nothing waiting'));
      st.appendChild(statCard('Text changes', num(d.textChanges), 'Wording edited in the app'));
      st.appendChild(statCard('Features off', num(d.featuresOff), 'Switched off for students'));
      var pay = d.payments || {}; st.appendChild(statCard('Payments', [pay.esewa ? 'eSewa ' + pay.esewa : '', pay.khalti ? 'Khalti ' + pay.khalti : ''].filter(Boolean).join(' · ') || '–', 'Server ' + String(d.version || '').slice(0, 12)));
      var rc = $('admRecent'); clear(rc);
      var rec = d.recent || []; if(!rec.length) rc.appendChild(el('p', 'adm-empty', 'No changes yet.'));
      rec.forEach(function(x){ var it = el('article', 'adm-item adm-log'), m = el('div', 'adm-main'); m.appendChild(el('h4', null, String(x.action || '').slice(0, 60) + (x.tab ? ' · ' + x.tab : ''))); m.appendChild(el('p', 'adm-meta', fmtTime(x.time) + (x.who ? '  ·  ' + x.who : ''))); it.appendChild(m); rc.appendChild(it); });
    });
  }

  /* ---------- content list ---------- */
  function buildTabs(){
    var box = $('admTabs'); clear(box);
    TABS.forEach(function(t){
      var on = state.tab && state.tab.tab === t.tab, b = el('button', 'adm-tab' + (on ? ' on' : ''), t.name); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.addEventListener('click', function(){ resetView(); load(t); });
      box.appendChild(b);
    });
    buildAppSelect(); if(state.tab && state.tab.app) $('admAppSel').value = state.tab.tab;
  }

  /* a short "How to" box under every list heading: the same 4 actions everywhere, plus where this list shows */
  function setHow(t){
    var head = $('admTitle') && $('admTitle').parentNode && $('admTitle').parentNode.parentNode; if(!head) return;
    var box = $('admHow'); if(!box){ box = el('details', 'adm-how'); box.id = 'admHow'; box.style.cssText = 'margin:8px 0 12px; padding:10px 14px; border:1px solid var(--line, #d7e0ea); border-radius:12px; background:rgba(15,118,110,.06);'; head.parentNode.insertBefore(box, head.nextSibling); }
    clear(box); var sm = el('summary', null, 'How to use this page (4 easy steps)'); sm.style.cssText = 'cursor:pointer; font-weight:700;'; box.appendChild(sm);
    var ul = el('ul'); ul.style.cssText = 'margin:8px 0 0; padding-left:18px; line-height:1.7;';
    ['Add: press "Add new" (top right), fill the boxes, press Save.', 'Change: press Edit on the item, change it, press Save.', 'Hide or show: press the Shown / Hidden button. Hidden items stay in the list but students do not see them.', 'Delete: press Delete and confirm. Use Copy to make a new item from an old one.']
      .forEach(function(x){ ul.appendChild(el('li', null, x)); });
    var where = t && t.app ? 'Students see this inside the app.' : (t && t.page ? 'Students see this on the website page: ' + t.page + (t.tab === 'Site Documents' ? ' and in the app Library.' : '.') : '');
    if(where) ul.appendChild(el('li', null, where));
    ul.appendChild(el('li', null, 'Changes show to students within a few minutes. If a list is empty, students do not see that section; you still see it here.'));
    box.appendChild(ul);
  }

  function load(t){
    var list = $('admList'); clear(list); list.appendChild(el('p', 'adm-empty', 'Loading…')); $('admCount').textContent = '';
    return api({ action: 'adminContentRead', tab: t.tab }).then(function(d){
      if(!d || !d.ok){
        if(authLost(d)) return false;
        clear(list); list.appendChild(el('p', 'adm-empty bad', errorText(d)));
        state.tab = t; $('admTitle').textContent = t.name; $('admHelp').textContent = t.help; buildTabs(); return false;
      }
      state.tab = t; state.headers = d.headers || []; state.rows = d.rows || []; state.picked = {};
      $('admTitle').textContent = t.name; $('admHelp').textContent = t.help; setHow(t);
      var v = $('admView'); if(t.page){ v.href = t.page; v.hidden = false; } else v.hidden = true;
      var hasVis = state.headers.indexOf('Visible') !== -1; $('admFilter').parentNode && ($('admFilter').hidden = !hasVis);
      buildTabs(); render(); return true;
    });
  }
  function reload(){ return state.tab ? load(state.tab) : Promise.resolve(); }
  function pick(keys, headers){ for(var i = 0; i < keys.length; i++){ if(headers.indexOf(keys[i]) !== -1) return keys[i]; } return headers[0] || ''; }
  function visibleState(r){ var h = state.headers; if(h.indexOf('Visible') === -1) return null; var v = String(r.values.Visible || '').trim().toLowerCase(); return !/^(no|false|0|hide|hidden)$/.test(v); }
  function titleOf(r){ var tk = pick(TITLE_KEYS, state.headers), t = String(r.values[tk] || '').trim(); return t || '(no ' + tk.toLowerCase() + ')'; }
  function filtered(){
    var q = state.q.toLowerCase(), h = state.headers;
    var rows = state.rows.filter(function(r){
      if(state.filter !== 'all'){ var vs = visibleState(r); if(vs === null) return true; if((state.filter === 'shown') !== vs) return false; }
      if(!q) return true; return h.some(function(k){ return String(r.values[k] || '').toLowerCase().indexOf(q) !== -1; });
    });
    if(state.sort === 'newest') rows = rows.slice().sort(function(a, b){ return b.row - a.row; });
    else if(state.sort === 'az') rows = rows.slice().sort(function(a, b){ return titleOf(a).toLowerCase() < titleOf(b).toLowerCase() ? -1 : 1; });
    return rows;
  }
  function pickedRows(){ return state.rows.filter(function(r){ return state.picked[r.row]; }); }
  function updateBulk(){ var n = pickedRows().length; $('admBulkCount').textContent = n + (n === 1 ? ' selected' : ' selected'); ['admBulkShow', 'admBulkHide', 'admBulkDel'].forEach(function(i){ $(i).disabled = !n; }); var hasVis = state.headers.indexOf('Visible') !== -1; $('admBulkShow').hidden = $('admBulkHide').hidden = !hasVis; var isLib = !!(state.tab && state.tab.tab === 'Site Documents' && ROLE !== 'editor'); ['admBulkAcc', 'admBulkMove'].forEach(function(i){ var e = $(i); if(e){ e.hidden = !isLib; e.disabled = !n; } }); }
  function setSelect(on){ state.select = on; state.picked = on ? state.picked : {}; $('admBulk').hidden = !on; $('admSelect').textContent = on ? 'Stop selecting' : 'Select several'; if(on) updateBulk(); }
  function render(){
    var list = $('admList'); clear(list);
    var h = state.headers, tk = pick(TITLE_KEYS, h);
    var metas = META_KEYS.filter(function(k){ return h.indexOf(k) !== -1 && k !== tk; }).slice(0, 2);
    var rows = filtered(), q = state.q || state.filter !== 'all';
    $('admCount').textContent = rows.length + (rows.length === 1 ? ' item' : ' items') + (q ? ' found' : '') + (state.rows.length !== rows.length ? ' of ' + state.rows.length : '');
    $('admMore').hidden = true;
    if(!rows.length){ list.appendChild(el('p', 'adm-empty', q ? 'Nothing matches. Try another word or choose "All items".' : 'Nothing here yet. Press "Add new" to add the first one.')); return; }
    rows.slice(0, state.limit).forEach(function(r){
      var card = el('article', 'adm-item'), title = titleOf(r);
      if(state.select){
        var cb = el('input', 'adm-cb'); cb.type = 'checkbox'; cb.checked = !!state.picked[r.row]; cb.setAttribute('aria-label', 'Select: ' + title.slice(0, 60));
        cb.addEventListener('change', function(){ if(cb.checked) state.picked[r.row] = true; else delete state.picked[r.row]; updateBulk(); }); card.appendChild(cb);
      }
      var main = el('div', 'adm-main');
      main.appendChild(el('h4', null, title.length > 140 ? title.slice(0, 140) + '…' : title));
      var meta = metas.map(function(k){ var v = String(r.values[k] || '').trim(); return v ? k + ': ' + (v.length > 60 ? v.slice(0, 60) + '…' : v) : ''; }).filter(Boolean).join('  ·  ');
      if(meta) main.appendChild(el('p', 'adm-meta', meta));
      card.appendChild(main);
      var side = el('div', 'adm-side'), vs = visibleState(r);
      if(vs !== null){
        var sw = el('button', 'adm-vis ' + (vs ? 'on' : 'off'), vs ? 'Shown' : 'Hidden'); sw.type = 'button'; sw.setAttribute('aria-label', (vs ? 'Shown. Press to hide: ' : 'Hidden. Press to show: ') + title.slice(0, 60));
        sw.addEventListener('click', function(){ toggleVisible(r, vs, sw); }); side.appendChild(sw);
      }
      var ed = el('button', 'btn btn-ghost btn-sm', 'Edit'); ed.type = 'button'; ed.addEventListener('click', function(){ openForm(r); }); side.appendChild(ed);
      var cp = el('button', 'btn btn-ghost btn-sm', 'Copy'); cp.type = 'button'; cp.title = 'Make a new item from this one'; cp.addEventListener('click', function(){ openForm(r, true); }); side.appendChild(cp);
      var del = el('button', 'btn btn-ghost btn-sm adm-del', 'Delete'); del.type = 'button'; del.addEventListener('click', function(){ askDelete(r, title); }); side.appendChild(del);
      card.appendChild(side); list.appendChild(card);
    });
    if(rows.length > state.limit){ $('admMore').hidden = false; $('admMore').textContent = 'Show more (' + (rows.length - state.limit) + ' left)'; }
  }

  /* ---------- single actions ---------- */
  function toggleVisible(r, now, btn){
    btn.disabled = true;
    api({ action: 'adminContentSave', tab: state.tab.tab, row: r.row, original: r.values, values: { Visible: now ? 'No' : 'Yes' } }).then(function(d){
      if(d && d.ok){ toast(now ? 'Hidden. Visitors will no longer see it.' : 'Shown. Visitors will see it.'); } else if(authLost(d)){ return false; } else { toast(errorText(d), true); }
      return reload();
    });
  }
  var modalReturn = null;
  function showModal(title, bodyNode, okText, onOk, danger){
    $('admModalTitle').textContent = title; var b = $('admModalBody'); clear(b); b.appendChild(bodyNode);
    var ok = $('admOk'); ok.textContent = okText; ok.disabled = false; ok.className = 'btn ' + (danger ? 'btn-danger' : 'btn-primary');
    ok.onclick = function(){ ok.disabled = true; Promise.resolve(onOk()).then(function(keep){ if(keep){ ok.disabled = false; } else closeModal(); }); };
    $('admCancel').onclick = closeModal;
    modalReturn = document.activeElement; $('admModal').hidden = false; document.documentElement.style.overflow = 'hidden';
    var f = b.querySelector('input,textarea,select'); (f || $('admCancel')).focus();
  }
  function closeModal(){ $('admModal').hidden = true; document.documentElement.style.overflow = ''; if(modalReturn && modalReturn.focus){ try{ modalReturn.focus(); }catch(e){} } }
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && !$('admModal').hidden) closeModal(); });
  $('admModal').addEventListener('click', function(e){ if(e.target === $('admModal')) closeModal(); });



  /* ---------- UPLOAD buttons (same backend as the app): a column named link / url / pdf / file / document ... gets "Upload file", a column named image / photo / picture ... gets "Choose picture".
     The file goes to the owner's Google Drive (master folder "Health Loksewa", subfolder by tab) and its web address is written into the box. ---------- */
  var FILE_COL_RE = /(link|url|pdf|file|document|attachment|download|ebook|handout|brochure)/i, PIC_COL_RE = /image|photo|picture|thumbnail|banner|cover|poster|logo/i;
  var NO_FILE_TABS = /^(WebPortalLinks|NewsPortalSources|Video Lessons|Live Class|Live Schedule|Site Links|Site News|Site Highlights|Site Start Cards|Recommended Topics|Site Company|Site Products|Site People|Site Testimonials)$/i;
  var NO_PIC_TABS = /^(Site People|Site Testimonials)$/i;   // their photos are fixed file names kept in the website folder, so an upload here would not show
  var FILE_EXT_RE = /\.(pdf|docx?|pptx?|xlsx?|txt|csv|jpe?g|png|webp)$/i, FILE_MIME = { pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', txt: 'text/plain', csv: 'text/csv', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
  function readAsDataUrl(file){ return new Promise(function(ok, no){ var r = new FileReader(); r.onload = function(){ ok(String(r.result || '')); }; r.onerror = function(){ no(new Error('The file could not be read.')); }; r.readAsDataURL(file); }); }
  /* ---------- big files: parts of 2 MB, sent one after another (the server passes them to Google Drive) ---------- */
  var PART_BYTES = 2097152, SINGLE_MAX = 5 * 1024 * 1024, BIG_MAX = 40 * 1024 * 1024;
  function randId(){ var a = new Uint8Array(12); try{ crypto.getRandomValues(a); }catch(e){ for(var i = 0; i < 12; i++) a[i] = Math.floor(Math.random() * 256); } return Array.prototype.map.call(a, function(x){ return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function uploadBig(f, mime, tab, paper, say){
    var id = randId(), total = Math.ceil(f.size / PART_BYTES), i = 0;
    function one(tries){
      var s = i * PART_BYTES;
      say('Uploading part ' + (i + 1) + ' of ' + total + '. Please keep this page open.');
      return readAsDataUrl(f.slice(s, Math.min(f.size, s + PART_BYTES))).then(function(du){
        return api({ action: 'adminUploadFilePart', uploadId: id, index: i, total: total, size: f.size, mime: mime, name: String(f.name || '').slice(0, 80), tab: tab, paper: paper || '', data: du.replace(/^data:[^,]*,/, '') });
      }).then(function(d){
        if(d && d.error === 'network' && tries < 2) return one(tries + 1);
        if(!d || !d.ok) return d || { error: 'network' };
        if(d.done) return d;
        i++; return one(0);
      });
    }
    return one(0);
  }
  function shrinkPicture(file, maxSide, limitChars){
    return new Promise(function(ok, no){
      var img = new Image(), url = '';   // read as a data: address (the page's security rules allow data: pictures but not blob:)
      img.onerror = function(){ no(new Error('This picture could not be read.')); };
      img.onload = function(){
        var side = maxSide, q = 0.84, out = '';
        for(var i = 0; i < 6; i++){
          var k = Math.min(1, side / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); out = c.toDataURL('image/jpeg', q);
          if(out.length <= limitChars){ ok(out); return; }
          q = Math.max(0.5, q - 0.08); side = Math.round(side * 0.82);
        }
        no(new Error('This picture is too big. Please choose a smaller one.'));
      };
      readAsDataUrl(file).then(function(du){ img.src = du; }, no);
    });
  }
  function uploadErrorText(d){
    if(d && d.message) return String(d.message).slice(0, 160);
    if(authLost(d)) return 'Please sign in again.';
    if(d && d.error === 'network') return 'Could not reach the server. Please try again.';
    return 'The file could not be saved.';
  }
  function addUploadControls(wrap, input, header, tabName){
    var isPic = PIC_COL_RE.test(header) && !NO_PIC_TABS.test(tabName), isFile = !PIC_COL_RE.test(header) && FILE_COL_RE.test(header) && !NO_FILE_TABS.test(tabName);
    if(!isPic && !isFile) return;
    var row = el('div', 'adm-up'), btn = el('button', 'btn btn-soft btn-sm', isPic ? 'Choose picture' : 'Upload file (PDF, Word, Excel, PowerPoint, picture)'), st = el('span', 'adm-upst', ''), fi = el('input');
    btn.type = 'button'; fi.type = 'file'; fi.hidden = true; fi.accept = isPic ? 'image/jpeg,image/png,image/webp' : '.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.csv,.jpg,.jpeg,.png,.webp';
    row.style.cssText = 'display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-top:6px;';
    row.appendChild(btn); row.appendChild(st); row.appendChild(fi); wrap.appendChild(row);
    btn.addEventListener('click', function(){ fi.click(); });
    fi.addEventListener('change', function(){
      var f = fi.files && fi.files[0]; fi.value = ''; if(!f) return;
      var ok = $('admOk'); btn.disabled = true; if(ok) ok.disabled = true; st.textContent = 'Uploading…';
      var job;
      if(isPic){
        if(!/^image\/(jpeg|png|webp)$/i.test(f.type || '')) job = Promise.reject(new Error('Use a JPG, PNG or WEBP picture.'));
        else job = shrinkPicture(f, 1400, 560000).then(function(dataUrl){ return api({ action: 'adminUploadImage', dataUrl: dataUrl, name: String(f.name || '').slice(0, 60), tab: tabName }); });
      } else {
        var ext = (String(f.name).match(/\.([A-Za-z0-9]+)$/) || [])[1] || '';
        if(!FILE_EXT_RE.test(f.name || '')) job = Promise.reject(new Error('Use a PDF, Word, Excel, PowerPoint, text, CSV or picture file.'));
        else if(f.size > BIG_MAX) job = Promise.reject(new Error('The file is bigger than 40 MB. Please make it smaller (for example, compress the PDF) and try again.'));
        else if(f.size > SINGLE_MAX) job = uploadBig(f, FILE_MIME[ext.toLowerCase()] || 'application/octet-stream', tabName, '', function(t){ st.textContent = t; });
        else job = readAsDataUrl(f).then(function(du){ return api({ action: 'adminUploadFile', dataUrl: du.replace(/^data:[^;,]*;base64,/, 'data:' + (FILE_MIME[ext.toLowerCase()] || 'application/octet-stream') + ';base64,'), name: String(f.name || '').slice(0, 80), tab: tabName }); });
      }
      job.then(function(d){
        if(d && d.ok && /^https:\/\//.test(d.url || '')){ input.value = d.url; st.textContent = (isPic ? 'Picture' : 'File') + ' ready. Now press Save.'; }
        else st.textContent = uploadErrorText(d);
      }).catch(function(e){ st.textContent = String(e && e.message || 'The file could not be saved.').slice(0, 160); })
        .then(function(){ btn.disabled = false; if(ok) ok.disabled = false; });
    });
  }


  /* ---------- LIBRARY: one guided form. Choose the exam, choose the shelf, add the file, press Save. It shows in the website Library and the app Library by itself. ---------- */
  var LIB_EXAMS = ['Public Health Officer (PHO)', 'Health Assistant (HA)', 'Staff Nurse (SN)', 'Auxiliary Health Worker (AHW)', 'Auxiliary Nurse Midwife (ANM)', 'Health Assistant Licence (NHPC)', 'BPH Licence (NHPC)'];
  /* shelf: [label, tab to save in, shelf name] - everything goes to the shared Site Documents list (website + app) except the two Second Paper shelves, which the app's Second Paper screen reads */
  var LIB_SHELVES = [
    ['Syllabus', 'Site Documents', 'Syllabus'], ['Notes (PDF)', 'Site Documents', 'Notes'], ['Past papers', 'Site Documents', 'Past papers'],
    ['Second Paper: notes by section (PDF)', 'Second Paper Section Notes', 'Second Paper'], ['Second Paper: past question solutions (PDF)', 'Second Paper Solutions', 'Second Paper'],
    ['General Knowledge', 'Site Documents', 'General Knowledge'], ['Guidelines and policies', 'Site Documents', 'Guidelines'], ['E-books and books', 'Site Documents', 'Books'],
    ['Reports and data', 'Site Documents', 'Reports'], ['Handbook and tools', 'Site Documents', 'Handbook'], ['Other', 'Site Documents', 'Other']
  ];

  /* a new category name is added to App Settings > library_categories, so a button for it appears in the website Library and the app Library */
  function addLibCategory(name){
    return api({ action: 'adminContentRead', tab: 'App Settings' }).then(function(d){
      if(!d || !d.ok) return;
      var row = null; (d.rows || []).forEach(function(r){ if(r.values && r.values.Key === 'library_categories') row = r; });
      if(row){
        var list = String(row.values.Value || '').split(',').map(function(x){ return x.trim(); }).filter(Boolean);
        if(list.some(function(x){ return x.toLowerCase() === name.toLowerCase(); })) return;
        list.push(name); var nv = {}; Object.keys(row.values).forEach(function(k){ nv[k] = row.values[k]; }); nv.Value = list.join(', ');
        return api({ action: 'adminContentSave', tab: 'App Settings', row: row.row, original: row.values, values: nv });
      }
      return api({ action: 'adminContentSave', tab: 'App Settings', row: null, values: { Key: 'library_categories', Value: name, Note: 'Extra Library category buttons, separated by commas.' } });
    });
  }

  /* the extra Library categories (after the 7 exams): add a name or remove one; the website and the app buttons follow by themselves */
  function setLibCats(list){
    return api({ action: 'adminContentRead', tab: 'App Settings' }).then(function(d){
      if(!d || !d.ok) throw new Error(errorText(d));
      var row = null; (d.rows || []).forEach(function(r){ if(r.values && r.values.Key === 'library_categories') row = r; });
      if(row){ var nv = {}; Object.keys(row.values).forEach(function(k){ nv[k] = row.values[k]; }); nv.Value = list.join(', '); return api({ action: 'adminContentSave', tab: 'App Settings', row: row.row, original: row.values, values: nv }); }
      return api({ action: 'adminContentSave', tab: 'App Settings', row: null, values: { Key: 'library_categories', Value: list.join(', '), Note: 'Extra Library category buttons, separated by commas.' } });
    });
  }
  function drawCatManager(box){
    clear(box); box.appendChild(el('p', 'adm-empty', 'Loading…'));
    api({ action: 'adminContentRead', tab: 'App Settings' }).then(function(d){
      clear(box); if(!d || !d.ok){ box.appendChild(el('p', 'adm-empty bad', errorText(d))); return; }
      var list = []; (d.rows || []).forEach(function(r){ if(r.values && r.values.Key === 'library_categories') list = String(r.values.Value || '').split(',').map(function(x){ return x.trim(); }).filter(Boolean); });
      var wrap = el('div'); wrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin:8px 0;';
      LIB_EXAMS.forEach(function(n){ var c = el('span', null, n); c.style.cssText = 'padding:6px 12px;border-radius:99px;background:#e6f4f1;font-weight:700;font-size:.9rem;'; wrap.appendChild(c); });
      list.forEach(function(n){ var c = el('span', null, n + '  '); c.style.cssText = 'padding:6px 6px 6px 12px;border-radius:99px;background:#fff3e0;font-weight:700;font-size:.9rem;'; var x = el('button', null, '\u00d7'); x.type = 'button'; x.setAttribute('aria-label', 'Remove ' + n); x.style.cssText = 'border:0;background:#f5c99a;border-radius:50%;width:24px;height:24px;cursor:pointer;font-weight:900;';
        x.addEventListener('click', function(){ if(!window.confirm('Remove the category "' + n + '" from the Library buttons? Documents are not deleted.')) return; setLibCats(list.filter(function(y){ return y !== n; })).then(function(){ toast('Removed.'); drawCatManager(box); }, function(e){ toast(String(e && e.message || 'Could not save.'), true); }); });
        c.appendChild(x); wrap.appendChild(c); });
      box.appendChild(wrap);
      var row = el('div'); row.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;'; var inp = el('input'); inp.type = 'text'; inp.maxLength = 40; inp.placeholder = 'New category name'; inp.style.flex = '1 1 200px';
      var add = el('button', 'btn btn-primary btn-sm', 'Add category'); add.type = 'button';
      add.addEventListener('click', function(){ var n = inp.value.trim().replace(/[,;]/g, ' '); if(n.length < 3){ toast('Type a name with at least 3 letters.', true); return; } if(list.some(function(y){ return y.toLowerCase() === n.toLowerCase(); }) || LIB_EXAMS.indexOf(n) >= 0){ toast('That category already exists.', true); return; }
        add.disabled = true; setLibCats(list.concat([n])).then(function(){ toast('Category added.'); drawCatManager(box); }, function(e){ add.disabled = false; toast(String(e && e.message || 'Could not save.'), true); }); });
      row.appendChild(inp); row.appendChild(add); box.appendChild(row);
    });
  }

  /* Contact details: name, short text, phone, PAN, address, email. Saved in App Settings; the website footer reads them. */
  var DET = [
    ['site_name', 'Website name', 'Health Loksewa Hub', 'The name shown first in the footer.'],
    ['site_about', 'Short text about the app', 'Daily mock tests, past questions and notes for Nepal health Loksewa exams.', 'One or two lines. Empty = the standard text.'],
    ['contact_phone', 'Contact phone number', '98XXXXXXXX', 'Empty = hidden.'],
    ['contact_email', 'Gmail / email', 'yourname@gmail.com', 'Shown on the right side of the footer. Empty = hidden.'],
    ['pan_number', 'PAN number', '123456789', 'We do not have one yet. Type it here when you get it. Empty = hidden.'],
    ['site_address', 'Address', 'Kathmandu, Nepal', 'Empty = hidden.']
  ];
  var detBuilt = false;
  function buildDetails(){
    var box = $('admDetBox'); if(detBuilt) return; detBuilt = true; clear(box);
    var how = el('ol', 'adm-help'); ['Type or change what you want in the boxes below.', 'Press Save.', 'Open the website footer and refresh the page: the new details are there.'].forEach(function(t){ how.appendChild(el('li', null, t)); }); box.appendChild(how);
    var form = el('form', 'adm-form'), inputs = {}, msg = el('p', 'adm-help');
    DET.forEach(function(d){ var w = el('div', 'adm-field'), l = el('label', null, d[1]); var i = el('input'); i.type = 'text'; i.maxLength = 300; i.placeholder = d[2]; i.id = 'det_' + d[0]; l.setAttribute('for', i.id); w.appendChild(l); w.appendChild(i); w.appendChild(el('small', 'adm-help', d[3])); form.appendChild(w); inputs[d[0]] = i; });
    var btn = el('button', 'btn btn-primary', 'Save'); btn.type = 'submit'; form.appendChild(btn); form.appendChild(msg); box.appendChild(form);
    var rows = {};
    msg.textContent = 'Loading…';
    api({ action: 'adminContentRead', tab: 'App Settings' }).then(function(d){
      if(!d || !d.ok){ msg.textContent = errorText(d); return; }
      (d.rows || []).forEach(function(r){ if(r.values && inputs[r.values.Key]){ rows[r.values.Key] = r; inputs[r.values.Key].value = r.values.Value || ''; } });
      msg.textContent = '';
    }, function(){ msg.textContent = 'Could not load. Check your internet and try again.'; });
    form.addEventListener('submit', function(ev){
      ev.preventDefault(); btn.disabled = true; msg.textContent = 'Saving…';
      var chain = Promise.resolve();
      DET.forEach(function(d){ chain = chain.then(function(){
        var v = inputs[d[0]].value.trim(), r = rows[d[0]];
        if(r){ if(String(r.values.Value || '') === v) return; var nv = {}; Object.keys(r.values).forEach(function(k){ nv[k] = r.values[k]; }); nv.Value = v; return api({ action: 'adminContentSave', tab: 'App Settings', row: r.row, original: r.values, values: nv }).then(function(x){ if(!x || !x.ok) throw new Error(errorText(x)); r.values = nv; }); }
        if(!v) return;
        return api({ action: 'adminContentSave', tab: 'App Settings', row: null, values: { Key: d[0], Value: v, Note: d[1] + ' (website footer).' } }).then(function(x){ if(!x || !x.ok) throw new Error(errorText(x)); rows[d[0]] = { row: x.row, values: { Key: d[0], Value: v, Note: d[1] + ' (website footer).' } }; });
      }); });
      chain.then(function(){ msg.textContent = 'Saved. Refresh the website to see it.'; }, function(e){ msg.textContent = 'Not saved: ' + (e && e.message || 'try again'); }).then(function(){ btn.disabled = false; });
    });
  }

  /* Start here: one list that says where each kind of content is added and where it shows (website / app). Honest: "Not linked" means the two places keep separate lists. */
  var START = [
    ['Book, notes, PDF or guideline for students', 'Library', 'library', '', 'Website Library and Home "Newest study materials"', 'App Library tab'],
    ['Second Paper notes or past-paper solutions', 'Library', 'library', '', 'Website Library, section "Second Paper"', 'App Second Paper screen and the App Library (section "Second Paper")'],
    ['Extra Library category (for example "Nursing Council Rules")', 'Library', 'library', '', 'A new button in the Library', 'A new button in the Library'],
    ['Article you wrote', 'Website > Articles', 'website', 'Site Articles', 'Articles page, under its category in the Articles menu', 'Not in the app'],
    ['News item', 'Website > News', 'website', 'Site News', 'News page', 'Not linked (the app has its own news list)'],
    ['Health day', 'Website > Health days', 'website', 'Health Days', 'Health days page', 'Health days screen (the same list)'],
    ['Question and answer (FAQ)', 'Website > FAQs', 'website', 'Site FAQs', 'FAQs page', 'App FAQs also show on the website; website FAQs stay on the website'],
    ['Public holiday', 'Website > Public holidays', 'website', 'Public Holidays', 'Public holidays page', 'Not linked'],
    ['Free and Premium list, prices', 'App > Plans and prices', 'app', 'Premium Features', 'Dashboard, after "Premium"', 'App Premium screen'],
    ['Your name, phone, Gmail, PAN, address', 'Contact details', 'details', '', 'Footer and About page', 'Gmail only (Contact Us)'],
    ['Important message for everyone', 'App > App settings (notice_ rows)', 'app', 'App Settings', 'Message bar at the top', 'Message bar in the app'],
    ['Social links, Play Store link', 'App > App settings', 'app', 'App Settings', 'Contact area and buttons', 'Contact Us']
  ];
  function buildStart(){
    var box = $('admStartBox'); if(box.firstChild) return;
    START.forEach(function(r){
      if(ROLE === 'editor' && (EDITOR_SECTIONS.indexOf(r[2]) === -1 || (r[3] && !tabOk(r[3])) || r[2] === 'app' && !r[3])) return;
      var c = el('div', 'adm-start-item');
      c.appendChild(el('strong', null, r[0]));
      var a = el('div', 'adm-help'), b = el('div', 'adm-help'); a.textContent = 'On the website: ' + r[4]; b.textContent = 'In the app: ' + r[5];
      c.appendChild(a); c.appendChild(b);
      var btn = el('button', 'btn btn-primary btn-sm', 'Add it: ' + r[1]); btn.type = 'button'; btn.style.justifySelf = 'start';
      btn.addEventListener('click', function(){ showSection(r[2], r[3] || undefined); window.scrollTo(0, 0); });
      c.appendChild(btn); box.appendChild(c);
    });
  }
  var libBuilt = false;
  function buildLibrary(){
    var box = $('admLibBox'); if(libBuilt){ libCounts(); return; } libBuilt = true; clear(box);
    var steps = el('ol', 'adm-help'); ['Choose the exam (or "All exams" for a book or guideline for everybody).', 'Choose the shelf where it belongs.', 'Type the title and choose the file. It is saved in your Google Drive.', 'Choose Free or Premium. For Premium, choose "Included in Premium" (nothing more to type) or "Paid separately" (type the price).', 'Press Save. It appears in the website Library and the app Library by itself.'].forEach(function(t){ steps.appendChild(el('li', null, t)); }); box.appendChild(steps);
    var form = el('form', 'adm-form'), f = {};
    function field(id, label, node){ var w = el('div', 'adm-field'), l = el('label', null, label); l.setAttribute('for', id); node.id = id; w.appendChild(l); w.appendChild(node); form.appendChild(w); f[id] = node; return node; }
    function sel(opts){ var s = el('select'); opts.forEach(function(o){ var op = el('option', null, Array.isArray(o) ? o[0] : o); op.value = Array.isArray(o) ? o[0] : o; s.appendChild(op); }); return s; }
    var exSel = field('lbExam', '1. Category (exam). Tick one or more', sel(LIB_EXAMS.concat(['All exams (general)', '+ Create a new category'])));
    var nc = el('input'); nc.type = 'text'; nc.maxLength = 60; nc.placeholder = 'Type the new category name, for example: Nursing Council Rules'; var ncw = field('lbNewCat', 'New category name', nc).parentNode; ncw.hidden = true;
    exSel.addEventListener('change', function(){ ncw.hidden = exSel.value !== '+ Create a new category'; }); examTicks(exSel, true);
    api({ action: 'adminContentRead', tab: 'App Settings' }).then(function(d){ if(!d || !d.ok) return; (d.rows || []).forEach(function(r){ if(r.values && r.values.Key === 'library_categories'){ String(r.values.Value || '').split(',').forEach(function(n){ n = n.trim(); if(n && LIB_EXAMS.indexOf(n) < 0){ var op = el('option', null, n); op.value = n; exSel.insertBefore(op, exSel.lastChild); } }); } }); });
    field('lbShelf', '2. Shelf', sel(LIB_SHELVES.map(function(x){ return x[0]; })));
    var ti = el('input'); ti.type = 'text'; ti.maxLength = 200; ti.placeholder = 'For example: PHO Model Question Bank 2083'; field('lbTitle', '3. Title', ti);
    var sc = el('input'); sc.type = 'text'; sc.maxLength = 120; sc.placeholder = 'Only for Second Paper notes: the section or topic'; var scw = field('lbSec', 'Section or topic (Second Paper only)', sc).parentNode; scw.hidden = true;
    var li = el('input'); li.type = 'text'; li.maxLength = 1000; li.placeholder = 'The file link appears here after you choose a file (or paste a link)'; var liw = field('lbLink', 'File link', li).parentNode;
    addUploadControls(liw, li, 'Link', 'Site Documents');
    field('lbPaper', 'Which paper is it for? Tick one or both', sel(['No particular paper', 'First Paper', 'Second Paper', 'Both Papers'])); var ppw = f.lbPaper.parentNode; ppw.hidden = false; paperTicks(f.lbPaper);
    field('lbAccess', '4. Free or Premium', sel(['Free', 'Premium']));
    field('lbType', 'Is it included in Premium, or paid separately?', sel(['Included in Premium', 'Paid separately (extra payment, even for Premium students)'])); var tyw = f.lbType.parentNode; tyw.hidden = true;
    var pr = el('input'); pr.type = 'text'; pr.maxLength = 12; pr.placeholder = 'Price in Rs, for example 199'; var prw = field('lbPrice', 'Price (Rs). Required for a document that is paid separately', pr).parentNode; prw.hidden = true;
    var of = el('input'); of.type = 'text'; of.maxLength = 12; of.placeholder = 'Optional. Discount price, for example 150'; var ofw = field('lbOffer', 'Discount price (Rs, optional)', of).parentNode; ofw.hidden = true;
    var oe = el('input'); oe.type = 'date'; var oew = field('lbOfferEnd', 'Discount ends on (optional)', oe).parentNode; oew.hidden = true;
    field('lbDays', 'How long can a student use it after paying?', sel(['For life', '30 days', '3 months (90 days)', '6 months (180 days)', '1 year (365 days)'])); var daw = f.lbDays.parentNode; daw.hidden = true;
    var tyHelp = el('p', 'adm-help', 'Included in Premium: students with Premium open it. Paid separately: it shows in orange, and even Premium students pay for this one. After a student pays you, open the Google Sheet tab "Doc Unlocks" and add a row: the student\u2019s email and the exact document title (or ALL). The tab is created the first time a student taps an extra-fee document.'); tyHelp.hidden = true; tyw.appendChild(tyHelp);
    field('lbDl', 'Can students download it?', sel(['No', 'Yes']));
    var nt = el('input'); nt.type = 'text'; nt.maxLength = 300; nt.placeholder = 'One short line (optional)'; field('lbNote', 'Short note (optional)', nt);
    var msg = el('p', 'adm-msg bad'); msg.hidden = true; form.appendChild(msg);
    var go = el('button', 'btn btn-primary', 'Save to the Library'); go.type = 'submit'; form.appendChild(go);
    f.lbShelf.addEventListener('change', function(){ scw.hidden = f.lbShelf.value.indexOf('Second Paper: notes') !== 0; ppw.hidden = f.lbShelf.value.indexOf('Second Paper: ') === 0; });
    /* What our Premium plan costs: read from the Pricing tab (the owner's plans and discounts), shown when a document is "Included in Premium". */
    var planBox = el('div', 'adm-help'); planBox.style.cssText = 'border-left:3px solid #0F766E;padding:8px 12px;margin:6px 0 10px;background:rgba(15,118,110,.08);border-radius:8px'; planBox.hidden = true; tyw.appendChild(planBox);
    var planLoaded = false, planText = function(rows){
      var out = [];
      (rows || []).forEach(function(r){
        var base = parseFloat(String(r.BasePrice || '').replace(/[^0-9.]/g, '')), dis = parseFloat(String(r.DiscountPercent || '').replace(/[^0-9.]/g, '')) || 0, mo = String(r.Months || '').trim();
        if(!(base > 0)) return;
        var fin = Math.floor(base * (100 - Math.min(dis, 100)) / 100), lab = String(r.Label || '').trim() || (mo ? mo + ' month' + (mo === '1' ? '' : 's') : String(r.PlanKey || ''));
        out.push(lab + ': Rs ' + (dis > 0 ? fin + ' (was Rs ' + Math.floor(base) + ', ' + Math.floor(dis) + '% off)' : Math.floor(base)));
      });
      return out;
    };
    var loadPlan = function(){
      if(planLoaded) return; planLoaded = true; planBox.textContent = 'Reading our Premium plan…';
      api({ action: 'adminContentRead', tab: 'Pricing' }).then(function(d){
        var lines = (d && d.ok) ? planText(d.rows) : [];
        clear(planBox);
        if(!lines.length){ planBox.appendChild(el('strong', null, 'Our Premium plan: no prices are set yet. ')); planBox.appendChild(document.createTextNode('A document that is included in Premium needs nothing more here. To set plan prices and discounts, open the Google Sheet tab "Pricing".')); return; }
        planBox.appendChild(el('strong', null, 'Our Premium plan (students with Premium open this document at no extra cost)'));
        lines.forEach(function(t){ planBox.appendChild(el('div', null, t)); });
        planBox.appendChild(el('div', null, 'You change plans and discounts in one place: the Pricing tab. Students see the same plans on the website page premium.html and in the app.'));
      });
    };
    var syncType = function(){ var pp = f.lbAccess.value !== 'Premium', sep = !pp && f.lbType.value.indexOf('Paid') === 0; tyw.hidden = pp; tyHelp.hidden = pp; planBox.hidden = pp || sep; if(!pp && !sep) loadPlan(); prw.hidden = !sep; ofw.hidden = !sep; oew.hidden = !sep; daw.hidden = !sep; };   /* Included in Premium = nothing more to fill. Paid separately = price (needed), discount, end date, how long. */
    f.lbAccess.addEventListener('change', syncType); f.lbType.addEventListener('change', syncType);
    if(ROLE === 'editor'){ f.lbAccess.value = 'Free'; f.lbDl.value = 'No'; f.lbAccess.parentNode.hidden = true; f.lbDl.parentNode.hidden = true; var edNote = el('p', 'adm-help', 'Documents you add are Free. Only the owner sets Premium, price and download.'); f.lbAccess.parentNode.parentNode.insertBefore(edNote, f.lbAccess.parentNode); }
    form.addEventListener('submit', function(e){
      e.preventDefault(); msg.hidden = true;
      var shelf = LIB_SHELVES.filter(function(x){ return x[0] === f.lbShelf.value; })[0], exam = f.lbExam.value === '+ Create a new category' ? f.lbNewCat.value.trim().replace(/[,;]/g, ' ') : f.lbExam.value, isNewCat = f.lbExam.value === '+ Create a new category', title = f.lbTitle.value.trim(), link = f.lbLink.value.trim();
      if(isNewCat && exam.length < 3){ msg.textContent = 'Please type the name of the new category (at least 3 letters).'; msg.hidden = false; return; }
      if(!title || !/^https:\/\//.test(link)){ msg.textContent = 'Please type a title and choose a file (or paste a link that starts with https://).'; msg.hidden = false; return; }
      var isPaid = f.lbAccess.value === 'Premium' && f.lbType.value.indexOf('Paid') === 0;
      if(isPaid && !/^\d{1,6}$/.test(f.lbPrice.value.trim())){ msg.textContent = 'For a document that is paid separately, type the price as a number, for example 199.'; msg.hidden = false; return; }
      var offV = isPaid ? f.lbOffer.value.trim() : ''; if(isPaid && offV && (!/^\d{1,6}$/.test(offV) || parseInt(offV, 10) >= parseInt(f.lbPrice.value, 10))){ msg.textContent = 'The discount price must be a number smaller than the price.'; msg.hidden = false; return; }
      go.disabled = true; go.textContent = 'Saving…';
      var vals = { AccessDays: (f.lbAccess.value === 'Premium' && f.lbType.value.indexOf('Paid') === 0 ? (String(f.lbDays.value).match(/\((\d+) days\)/) || String(f.lbDays.value).match(/^(\d+) days/) || [0, ''])[1] : ''), Extra: (f.lbAccess.value === 'Premium' && f.lbType.value.indexOf('Paid') === 0 ? 'Yes' : 'No'), OfferPrice: (isPaid ? offV : ''), OfferEnd: (isPaid ? f.lbOfferEnd.value : ''), Title: title, Link: link, Section: shelf[2], Group: exam, Subgroup: shelf[2], Date: new Date().toISOString().slice(0, 10), Note: f.lbNote.value.trim(), Order: '1', Visible: 'Yes', Access: f.lbAccess.value, Price: isPaid ? f.lbPrice.value.trim() : '', Paper: (f.lbPaper.value === 'No particular paper' ? (f.lbShelf.value === 'Past papers' ? 'First Paper' : '') : f.lbPaper.value), Download: f.lbDl.value, Exam: extCell(exam), Post: exam, Topic: f.lbSec.value.trim() };
      if(shelf[1] !== 'Site Documents'){ vals.Section = f.lbSec.value.trim() || 'Second Paper'; vals.Group = ''; }
      api({ action: 'adminContentRead', tab: shelf[1] }).then(function(d){
        if(!d || !d.ok){ throw new Error(errorText(d)); }
        var values = {}; (d.headers || []).forEach(function(h){ var k = Object.keys(vals).filter(function(x){ return x.toLowerCase() === String(h).toLowerCase(); })[0]; values[h] = k ? vals[k] : ''; });
        if(shelf[1] !== 'Site Documents'){ (d.headers || []).forEach(function(h){ if(/^(pdf|file|url)$/i.test(h)) values[h] = link; }); }
        return api({ action: 'adminContentSave', tab: shelf[1], row: null, values: values });
      }).then(function(d){
        if(d && d.ok && isNewCat){ return addLibCategory(exam).then(function(){ return d; }); } return d;
      }).then(function(d){
        if(d && d.ok){ toast('Saved to the Library.'); try{ if(shelf[1] === 'Site Documents'){ for(var q2 = 0; q2 < TABS.length; q2++){ if(TABS[q2].tab === 'Site Documents') load(TABS[q2]); } } }catch(e2){} f.lbTitle.value = ''; f.lbLink.value = ''; f.lbNote.value = ''; f.lbPrice.value = ''; libCounts(); var cmx = $('admCatMgr'); if(cmx) drawCatManager(cmx); }
        else { msg.textContent = errorText(d); msg.hidden = false; }
      }).catch(function(e){ msg.textContent = String(e && e.message || 'Could not save. Please try again.').slice(0, 200); msg.hidden = false; })
        .then(function(){ go.disabled = false; go.textContent = 'Save to the Library'; });
    });
    box.appendChild(form);
    if(ROLE !== 'editor') buildGrant(box);
    var ch = el('h4', null, 'Library categories (the buttons students see)'); ch.style.marginTop = '22px'; box.appendChild(ch);
    box.appendChild(el('p', 'adm-help', 'Green = the 7 exams (always there). Orange = your own categories: add a name or press the cross to remove it. Students see the change in a few seconds, on the website and in the app.'));
    var cm = el('div'); cm.id = 'admCatMgr'; box.appendChild(cm); if(ROLE !== 'editor') drawCatManager(cm);
    var ck = el('h4', null, 'Check the Library'); ck.style.marginTop = '22px'; box.appendChild(ck);
    box.appendChild(el('p', 'adm-help', 'One press looks at every document and tells you what needs fixing: a missing link, a paid-separately document with no price, the same file added twice, a document with no exam. Nothing is changed by the check.'));
    var ckBtn = el('button', 'btn btn-ghost', 'Check the Library now'); ckBtn.type = 'button'; box.appendChild(ckBtn);
    var ckOut = el('div', 'adm-list'); ckOut.id = 'admLibCheck'; box.appendChild(ckOut);
    ckBtn.addEventListener('click', function(){ libCheck(ckOut, ckBtn); });
    if(ROLE !== 'editor'){
      var pk = el('h4', null, 'Protect Premium files'); pk.style.marginTop = '22px'; box.appendChild(pk);
      box.appendChild(el('p', 'adm-help', 'A Premium or "paid separately" file must not be open to anyone who has its Drive link. One press makes every Premium file private in Google Drive. Students who paid still open them in the app and on the website, because the server reads the file for them. This also happens by itself each time you save a Premium document. Free documents are not touched.'));
      var pkBtn = el('button', 'btn btn-primary', 'Protect Premium files now'); pkBtn.type = 'button'; box.appendChild(pkBtn);
      var pkOut = el('div', 'adm-list'); box.appendChild(pkOut);
      pkBtn.addEventListener('click', function(){
        clear(pkOut); pkOut.appendChild(el('p', 'adm-empty', 'Working…')); pkBtn.disabled = true;
        api({ action: 'adminLockPremium' }).then(function(d){
          clear(pkOut); pkBtn.disabled = false;
          if(!d || !d.ok){ pkOut.appendChild(el('p', 'adm-empty bad', errorText(d))); return; }
          var it = el('article', 'adm-item'), m = el('div', 'adm-main');
          m.appendChild(el('h4', null, d.premium + ' Premium files looked at: ' + d.locked + ' made private, ' + d.already + ' were already private' + (d.failed.length ? ', ' + d.failed.length + ' to fix by hand.' : '.')));
          if(!d.failed.length && !d.more) m.appendChild(el('p', 'adm-help', 'Good. Nobody can open your Premium files without paying.'));
          if(d.more) m.appendChild(el('p', 'adm-help', 'There are more files. Press the button again.'));
          it.appendChild(m); pkOut.appendChild(it);
          d.failed.slice(0, 40).forEach(function(x){ var i2 = el('article', 'adm-item'), m2 = el('div', 'adm-main'); m2.appendChild(el('h4', null, 'Fix: ' + x.title)); m2.appendChild(el('p', 'adm-help', x.message)); i2.appendChild(m2); pkOut.appendChild(i2); });
        });
      });
    }
    if(ROLE !== 'editor'){
      var lh = el('h4', null, 'Library limits (fair use)'); lh.style.marginTop = '22px'; box.appendChild(lh);
      box.appendChild(el('p', 'adm-help', 'These numbers stop one person from using up the Library for everyone. Each time a student opens a part of a document it counts once (a big file is a few parts). The usual numbers are fine. Change them only if students see "Library is busy".'));
      var lf = el('div', 'adm-form'), li = {}, lmsg = el('p', 'adm-msg'); lmsg.hidden = true;
      [['user', 'One signed-in student, in 6 hours'], ['daily', 'All signed-in students together, in one day'], ['anon', 'People who are not signed in (all together, in one day)']].forEach(function(x){
        var w = el('label', null, x[1]), i = el('input'); i.type = 'number'; i.min = '1'; i.step = '1'; i.inputMode = 'numeric'; w.appendChild(i); lf.appendChild(w); li[x[0]] = i; });
      var lsv = el('button', 'btn btn-primary', 'Save'), lrs = el('button', 'btn btn-ghost', 'Go back to the usual numbers'); lsv.type = lrs.type = 'button';
      var lbtn = el('div', 'adm-btns'); lbtn.appendChild(lsv); lbtn.appendChild(document.createTextNode(' ')); lbtn.appendChild(lrs);
      box.appendChild(lf); box.appendChild(lmsg); box.appendChild(lbtn);
      var lShow = function(d){ if(d && d.ok && d.limits){ Object.keys(li).forEach(function(k){ li[k].value = d.limits[k]; li[k].max = (d.max || {})[k] || ''; }); } };
      var lSay = function(t, bad){ lmsg.textContent = t; lmsg.className = 'adm-msg' + (bad ? ' bad' : ''); lmsg.hidden = false; };
      api({ action: 'adminLibraryLimits', mode: 'read' }).then(lShow);
      lsv.addEventListener('click', function(){ lsv.disabled = true; var lim = {}; Object.keys(li).forEach(function(k){ lim[k] = li[k].value; });
        api({ action: 'adminLibraryLimits', mode: 'save', limits: lim }).then(function(d){ lsv.disabled = false; if(d && d.ok){ lShow(d); lSay('Saved.'); } else lSay(errorText(d), true); }); });
      lrs.addEventListener('click', function(){ lrs.disabled = true; api({ action: 'adminLibraryLimits', mode: 'reset' }).then(function(d){ lrs.disabled = false; if(d && d.ok){ lShow(d); lSay('The usual numbers are back.'); } else lSay(errorText(d), true); }); });
    }
    if(ROLE !== 'editor'){
      var oh = el('h4', null, 'Most opened documents'); oh.style.marginTop = '22px'; box.appendChild(oh);
      box.appendChild(el('p', 'adm-help', 'How many times students opened each document (the first page of a document counts once). Use it to see what students want, and which documents nobody opens. Counting starts the day you install the newest backend.'));
      var oBtn = el('button', 'btn btn-ghost', 'Show the numbers'); oBtn.type = 'button'; box.appendChild(oBtn);
      var oOut = el('div', 'adm-list'); box.appendChild(oOut);
      oBtn.addEventListener('click', function(){
        clear(oOut); oOut.appendChild(el('p', 'adm-empty', 'Reading…')); oBtn.disabled = true;
        api({ action: 'adminDocOpens' }).then(function(d){
          oBtn.disabled = false; clear(oOut);
          if(!d || !d.ok){ oOut.appendChild(el('p', 'adm-empty bad', errorText(d))); return; }
          var it = el('article', 'adm-item'), mm = el('div', 'adm-main');
          mm.appendChild(el('h4', null, d.total + ' opens in all. ' + d.docs + ' documents, ' + d.never + ' never opened yet.')); it.appendChild(mm); oOut.appendChild(it);
          d.top.filter(function(x){ return x.opens > 0; }).forEach(function(x, i){
            var i2 = el('article', 'adm-item'), m2 = el('div', 'adm-main');
            m2.appendChild(el('h4', null, (i + 1) + '. ' + x.title));
            m2.appendChild(el('p', 'adm-help', x.opens + (x.opens === 1 ? ' open' : ' opens') + ' · ' + (x.access === 'Premium' ? (x.extra ? 'Paid separately' : 'Premium') : 'Free') + (x.last ? ' · last opened ' + x.last : '')));
            i2.appendChild(m2); oOut.appendChild(i2);
          });
          if(d.never && d.unopened.length){ var i3 = el('article', 'adm-item'), m3 = el('div', 'adm-main'); m3.appendChild(el('h4', null, 'Not opened yet')); m3.appendChild(el('p', 'adm-help', d.unopened.join(', ').slice(0, 400) + (d.never > d.unopened.length ? ' and more' : ''))); i3.appendChild(m3); oOut.appendChild(i3); }
        });
      });
    }
    var dk = el('h4', null, 'Check Drive sharing'); dk.style.marginTop = '22px'; box.appendChild(dk);
    box.appendChild(el('p', 'adm-help', 'A Free document stored in Google Drive opens for students when its sharing is "Anyone with the link". A Premium document must be private (the server opens it for paying students). One press opens every Drive link and tells you which files students cannot open yet. Nothing is changed by the check. It takes about 10 seconds for every 25 documents.'));
    var dkBtn = el('button', 'btn btn-ghost', 'Check Drive sharing now'); dkBtn.type = 'button'; box.appendChild(dkBtn);
    var dkOut = el('div', 'adm-list'); dkOut.id = 'admDriveCheck'; box.appendChild(dkOut);
    dkBtn.addEventListener('click', function(){ driveCheck(dkOut, dkBtn); });
    var h = el('h4', null, 'What is in the Library now'); h.style.marginTop = '22px'; box.appendChild(h);
    box.appendChild(el('p', 'adm-help', 'Students see only the exams that have documents. You see all of them, so you know what is still empty.'));
    var cnt = el('div', 'adm-list'); cnt.id = 'admLibCounts'; box.appendChild(cnt);
    box.appendChild(el('p', 'adm-help', 'Below the numbers is the list of every document. Press a document to edit it, hide it, copy it or delete it.'));
    libCounts();
  }
  /* Library check: reads the Site Documents tab (the same read as the list below) and reports problems in plain words. It never changes anything. */
  function libCheck(out, btn){
    clear(out); out.appendChild(el('p', 'adm-empty', 'Checking…')); btn.disabled = true;
    api({ action: 'adminContentRead', tab: 'Site Documents' }).then(function(d){
      clear(out); btn.disabled = false;
      if(!d || !d.ok){ out.appendChild(el('p', 'adm-empty bad', errorText(d))); return; }
      var rows = d.rows || [], issues = [], hidden = 0, shown = 0, byLink = {}, byTitle = {}, sepTitles = {};
      var idOf = function(u){ var m = String(u || '').match(/(?:\/d\/|[?&]id=)([A-Za-z0-9_-]{15,80})/); return m ? m[1] : String(u || '').trim().toLowerCase(); };
      rows.forEach(function(r){
        var v = r.values || {}, n = r.row, t = String(v.Title || '').trim() || '(no title)', link = String(v.Link || '').trim();
        var off = /^(no|false|0|hide|hidden)$/i.test(String(v.Visible || '').trim());
        if(off){ hidden++; return; }
        var add = function(level, text, fix){ issues.push({ level: level, row: n, title: t, text: text, fix: fix }); };
        if(!String(v.Title || '').trim()) add('bad', 'No title.', 'Type a title in the list below.');
        if(!/^https:\/\/[^\s"'<>\\]{4,300}$/i.test(link)) add('bad', 'The link is missing or does not start with https://. Students cannot see this document.', 'Choose the file again, or paste a full link.');
        else { var k = idOf(link); if(byLink[k]) add('warn', 'The same file is already in row ' + byLink[k] + '.', 'Delete or hide one of them.'); else byLink[k] = n; }
        var tk = (t + '|' + String(v.Group || '') + '|' + String(v.Section || '')).toLowerCase(); if(byTitle[tk] && byTitle[tk] !== n) add('warn', 'Same title, exam and shelf as row ' + byTitle[tk] + '.', 'Change one title, or delete the repeat.'); else byTitle[tk] = n;
        if(!String(v.Section || '').trim()) add('warn', 'No shelf (Section). It will be listed under "Library".', 'Choose a shelf such as Syllabus, Notes or Past papers.');
        if(!String(v.Group || '').trim() && !String(v.Exam || '').trim()) add('warn', 'No exam or category. It shows only under "Others".', 'Choose the exam, or "All exams (general)".');
        var isPrem = /^(premium|paid)$/i.test(String(v.Access || '').trim()), isSep = /^(yes|y|true|1)$/i.test(String(v.Extra || '').trim());
        var pn = parseFloat(String(v.Price || '').replace(/[^\d.]/g, '')), on = parseFloat(String(v.OfferPrice || '').replace(/[^\d.]/g, ''));
        if(isSep && !isPrem) add('bad', 'Marked "Paid separately" but the access is not Premium.', 'Open it and choose Premium, or set it to "Included in Premium".');
        if(isSep && !(pn > 0)) add('bad', 'Paid separately but no price. Nobody can be asked to pay.', 'Type the price in Rs.');
        if(isSep && on > 0 && !(on < pn)) add('bad', 'The offer price is not smaller than the price.', 'Make the offer price smaller, or clear it.');
        if(isSep && on > 0 && /^\d{4}-\d{2}-\d{2}$/.test(String(v.OfferEnd || '').trim()) && String(v.OfferEnd).trim() < new Date(Date.now() + 5.75 * 3600e3).toISOString().slice(0, 10)) add('info', 'The offer has ended (' + String(v.OfferEnd).trim() + '). Students see the full price.', 'Clear the offer, or set a new end date.');
        if(isSep && on > 0 && !String(v.OfferEnd || '').trim()) add('info', 'The offer has no end date, so it never stops.', 'Add an end date if the offer is only for some days.');
        if(isSep) sepTitles[t.toLowerCase()] = 1;
        if(!String(v.Date || '').trim()) add('info', 'No date. It will not appear in "Newest study materials".', 'Add the date (year-month-day).');
        shown++;
      });
      var bad = issues.filter(function(x){ return x.level === 'bad'; }).length, warn = issues.filter(function(x){ return x.level === 'warn'; }).length, info = issues.filter(function(x){ return x.level === 'info'; }).length;
      var sum = el('article', 'adm-item'), sm = el('div', 'adm-main');
      sm.appendChild(el('h4', null, shown + ' visible documents, ' + hidden + ' hidden. ' + (issues.length ? bad + ' to fix, ' + warn + ' to improve, ' + info + ' notes.' : 'No problems found.')));
      sum.appendChild(sm); out.appendChild(sum);
      var order = { bad: 0, warn: 1, info: 2 }, label = { bad: 'Fix', warn: 'Improve', info: 'Note' };
      issues.sort(function(a, b){ return order[a.level] - order[b.level] || (a.row || 0) - (b.row || 0); }).slice(0, 80).forEach(function(x){
        var it = el('article', 'adm-item'), m = el('div', 'adm-main'); m.appendChild(el('h4', null, label[x.level] + ': ' + x.title.slice(0, 90) + (x.row ? '  (row ' + x.row + ')' : '')));
        m.appendChild(el('p', 'adm-help', x.text + ' ' + x.fix)); it.appendChild(m); out.appendChild(it);
      });
      if(issues.length > 80) out.appendChild(el('p', 'adm-help', 'Showing the first 80. Fix these and check again.'));
      if(ROLE !== 'editor') unlockCheck(out, rows);
    }).catch(function(){ clear(out); btn.disabled = false; out.appendChild(el('p', 'adm-empty bad', 'Could not check. Please try again.')); });
  }
  /* Student access check (owner only): looks at "Give a student access" and tells you which entries point to a document that is gone, or have ended. Read only. */
  function unlockCheck(out, docRows){
    api({ action: 'adminContentRead', tab: 'Doc Unlocks' }).then(function(d){
      if(!d || !d.ok) return;
      var today = new Date(Date.now() + 5.75 * 3600e3).toISOString().slice(0, 10), list = d.rows || [], titles = {}, fids = {};
      docRows.forEach(function(r){ var v = r.values || {}; titles[String(v.Title || '').trim().toLowerCase()] = 1; var m = String(v.Link || '').match(/(?:\/d\/|[?&]id=)([A-Za-z0-9_-]{15,80})/); if(m) fids[m[1]] = 1; });
      var gone = [], ended = 0, active = 0;
      list.forEach(function(r){
        var v = r.values || {}, doc = String(v.Document || '').trim(), ex = String(v.Expires || '').trim();
        if(ex && ex < today){ ended++; return; }
        active++;
        if(doc && doc.toUpperCase() !== 'ALL' && !titles[doc.toLowerCase()] && !(v.FileId && fids[String(v.FileId).trim()])) gone.push({ row: r.row, email: String(v.Email || ''), doc: doc });
      });
      var it = el('article', 'adm-item'), m = el('div', 'adm-main');
      m.appendChild(el('h4', null, 'Student access: ' + active + ' active, ' + ended + ' ended' + (gone.length ? ', ' + gone.length + ' to fix' : '') + '.'));
      if(!gone.length) m.appendChild(el('p', 'adm-help', 'Good. Every active access points to a document that is in the Library.'));
      gone.slice(0, 40).forEach(function(g){ m.appendChild(el('p', 'adm-help', 'Fix: ' + g.email + ' has access to \u201c' + g.doc.slice(0, 70) + '\u201d, but no document has this title now. Remove it and give access again.')); });
      it.appendChild(m); out.appendChild(it);
    }, function(){});
  }
  /* Drive sharing check: asks the server (25 documents at a time) whether each Google Drive link can be opened by students. Read only. */
  function driveCheck(out, btn){
    clear(out); var prog = el('p', 'adm-empty', 'Checking…'); out.appendChild(prog); btn.disabled = true;
    var all = [], pages = 0;
    function done(){ btn.disabled = false; }
    function step(offset){
      api({ action: 'adminDriveCheck', tab: 'Site Documents', offset: offset }).then(function(d){
        if(!d || !d.ok){ clear(out); out.appendChild(el('p', 'adm-empty bad', errorText(d))); done(); return; }
        all = all.concat(d.items || []); pages++;
        if(d.nextOffset != null && pages < 8){ prog.textContent = 'Checked ' + all.length + ' documents…'; step(d.nextOffset); return; }
        clear(out);
        var c = { ok: 0, private: 0, missing: 0, trashed: 0, other: 0, exposed: 0 }; all.forEach(function(x){ c[x.status] = (c[x.status] || 0) + 1; });
        var bad = c.private + c.missing + c.trashed + c.exposed, sum = el('article', 'adm-item'), sm = el('div', 'adm-main');
        sm.appendChild(el('h4', null, all.length + ' documents checked. ' + c.ok + ' open for students' + (bad ? ', ' + bad + ' to fix' : '') + (c.other ? ', ' + c.other + ' not on Drive' : '') + '.'));
        if(!bad) sm.appendChild(el('p', 'adm-help', 'Good. Every Drive document can be opened.'));
        if(d.nextOffset != null) sm.appendChild(el('p', 'adm-help', 'Only the first ' + all.length + ' were checked. Press the button again after fixing these.'));
        sum.appendChild(sm); out.appendChild(sum);
        var lab = { exposed: 'Not protected', private: 'Private', missing: 'Missing', trashed: 'In the bin' };
        all.filter(function(x){ return lab[x.status]; }).slice(0, 80).forEach(function(x){
          var it = el('article', 'adm-item'), m = el('div', 'adm-main'); m.appendChild(el('h4', null, lab[x.status] + ': ' + (x.title || '(no title)') + '  (row ' + x.row + ')' + (x.hidden ? ' (hidden)' : '')));
          m.appendChild(el('p', 'adm-help', x.message)); it.appendChild(m); out.appendChild(it);
        });
        done();
      }, function(){ clear(out); out.appendChild(el('p', 'adm-empty bad', 'Could not check. Please try again.')); done(); });
    }
    step(0);
  }
  function libCounts(){
    var c = $('admLibCounts'); if(!c) return; clear(c); c.appendChild(el('p', 'adm-empty', 'Loading…'));
    api({ action: 'adminContentRead', tab: 'Site Documents' }).then(function(d){
      clear(c); if(!d || !d.ok){ c.appendChild(el('p', 'adm-empty bad', errorText(d))); return; }
      var H = d.headers || [], gi = H.indexOf('Group'), vi = H.indexOf('Visible'), cnt = {};
      (d.rows || []).forEach(function(r){ var v = r.values || {}; if(vi !== -1 && /^(no|false|0|hide|hidden)$/i.test(String(v.Visible || '').trim())) return; var g = String(v.Group || '').trim() || 'All exams (general)'; g.split(',').forEach(function(t){ t = t.trim(); if(!t) return; var i = extOne(t), k = i >= 0 ? EXT_FULL[i] : t; cnt[k] = (cnt[k] || 0) + 1; }); });
      var names = LIB_EXAMS.concat(['All exams (general)']); Object.keys(cnt).forEach(function(k){ if(names.indexOf(k) < 0) names.push(k); });
      /* v801: what students really see (the website Library list, which also holds the Second Paper documents) */
      var glance = el('article', 'adm-item'), gm = el('div', 'adm-main'); gm.appendChild(el('h4', null, 'What students see now')); var gp = el('p', 'adm-help', 'Counting…'); gm.appendChild(gp); glance.appendChild(gm); c.appendChild(glance);
      try{
        fetch(API + (API.indexOf('?') < 0 ? '?' : '&') + 'action=siteDocuments').then(function(r){ return r.json(); }).then(function(pd){
          var L = (pd && pd.docs) || [], fr = 0, pr = 0, sp = 0, shelf = {};
          L.forEach(function(x){ if(x.access === 'Premium') pr++; else fr++; if(x.section === 'Second Paper') sp++; shelf[x.section || 'Library'] = (shelf[x.section || 'Library'] || 0) + 1; });
          var parts = Object.keys(shelf).map(function(k){ return k + ' ' + shelf[k]; }).join(', ');
          gp.textContent = L.length + ' documents in all: ' + fr + ' Free, ' + pr + ' Premium. ' + (sp ? 'Second Paper documents included: ' + sp + '. ' : 'No Second Paper documents are in the Library yet (they need a link in the Second Paper tabs). ') + (parts ? 'By type: ' + parts + '.' : '');
        }).catch(function(){ gp.textContent = 'Could not count right now. Try again in a minute.'; });
      }catch(e){ gp.textContent = ''; }
      names.forEach(function(n){
        var it = el('article', 'adm-item'), m = el('div', 'adm-main'); m.appendChild(el('h4', null, n + ': ' + (cnt[n] || 0) + (cnt[n] === 1 ? ' document' : ' documents')));
        if(!cnt[n]) m.appendChild(el('p', 'adm-help', 'Empty. Hidden from students (you can see it here).')); it.appendChild(m); c.appendChild(it);
      });
    });
  }

  /* ---------- easy uploads page: one place to put any file ---------- */
  var UP_PLACES = [['Study Notes', 'Study notes (PDF or picture for a note)'], ['Second Paper PDFs', 'Second Paper PDFs'], ['Site News', 'News and notices'], ['Site Articles', 'Articles (pictures)'], ['Site Documents', 'Website documents'], ['Past Questions List', 'Past questions'], ['Syllabus', 'Syllabus'], ['Dictionary PDFs', 'Dictionary'], ['Guidelines', 'Acts and guidelines'], ['Resources', 'Resources and videos'], ['Home Carousel', 'Home and promotions'], ['Pricing', 'Premium and pricing'], ['Pictures', 'Pictures (anything else)'], ['Other', 'Other files']];
  var upBuilt = false;
  function buildUploads(){
    if(upBuilt) return; upBuilt = true;
    var box = $('admUploadsBox'); clear(box);
    var lab = el('label', null, 'Where does this file belong?'); lab.setAttribute('for', 'admUpPlace');
    var sel = el('select'); sel.id = 'admUpPlace'; UP_PLACES.forEach(function(p){ var o = el('option', null, p[1]); o.value = p[0]; sel.appendChild(o); });
    var pick = el('button', 'btn btn-primary', 'Choose a file and upload'); pick.type = 'button'; pick.id = 'admUpPick';
    var fi = el('input'); fi.type = 'file'; fi.hidden = true; fi.multiple = true; fi.accept = '.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.csv,.jpg,.jpeg,.png,.webp';
    var list = el('div', 'adm-list'); list.id = 'admUpList'; list.setAttribute('aria-live', 'polite');
    /* AUTO-ADD: a document uploaded here gets its Library row at once, so it shows on the website and in the app without a second step */
    var AUTO_SHELF = { 'Past Questions List': 'Past papers', 'Syllabus': 'Syllabus', 'Guidelines': 'Guidelines and policies', 'Study Notes': 'Notes (PDF)', 'Site Documents': 'Other' };
    var exLab = el('label', null, 'Which exam is it for?'); exLab.setAttribute('for', 'admUpExam');
    var exSel = el('select'); exSel.id = 'admUpExam'; LIB_EXAMS.concat(['All exams (general)']).forEach(function(o){ var op = el('option', null, o); op.value = o; exSel.appendChild(op); }); exSel.value = 'All exams (general)';
    var autoWrap = el('label', 'adm-check'); var autoBox = el('input'); autoBox.type = 'checkbox'; autoBox.checked = true; autoBox.id = 'admUpAuto'; autoWrap.appendChild(autoBox); autoWrap.appendChild(document.createTextNode(' Also add it to the Library now, so students see it at once (recommended)'));
    var ppLab = el('label', null, 'Which paper is it? Tick one or both'); var ppSel = el('select'); ppSel.id = 'admUpPaper'; ['First Paper', 'Second Paper', 'Both Papers'].forEach(function(o){ var op = el('option', null, o); op.value = o; ppSel.appendChild(op); });
    var accLab = el('label', null, 'Free or Premium?'); var accSel = el('select'); accSel.id = 'admUpAcc'; ['Free', 'Premium'].forEach(function(o){ var op = el('option', null, o); op.value = o; accSel.appendChild(op); });
    var prLab = el('label', null, 'Price (Rs). Required for a document that is paid separately, for example 199'); var prIn = el('input'); prIn.type = 'text'; prIn.inputMode = 'numeric'; prIn.id = 'admUpPrice'; prIn.placeholder = '199'; prLab.hidden = true; prIn.hidden = true;
    var tyLab = el('label', null, 'Included in Premium, or paid separately?'); var tySel = el('select'); tySel.id = 'admUpType'; ['Included in Premium', 'Paid separately (extra payment, even for Premium students)'].forEach(function(o){ var op = el('option', null, o); op.value = o; tySel.appendChild(op); }); tyLab.hidden = true; tySel.hidden = true;
    function upSep(){ return accSel.value === 'Premium' && tySel.value.indexOf('Paid') === 0; }
    function upSync(){ var p = accSel.value === 'Premium', x = upSep(); tyLab.hidden = !p; tySel.hidden = !p; prLab.hidden = !x; prIn.hidden = !x; } accSel.addEventListener('change', upSync); tySel.addEventListener('change', upSync);
    var autoBlock = el('div'); autoBlock.appendChild(exLab); autoBlock.appendChild(exSel); autoBlock.appendChild(ppLab); autoBlock.appendChild(ppSel); autoBlock.appendChild(accLab); autoBlock.appendChild(accSel); autoBlock.appendChild(tyLab); autoBlock.appendChild(tySel); autoBlock.appendChild(prLab); autoBlock.appendChild(prIn); autoBlock.appendChild(autoWrap);
    examTicks(exSel, true); exLab.textContent = 'Which exams is it for? Tick one or more';
    function autoShow(){ autoBlock.hidden = !AUTO_SHELF[sel.value]; var isPq = sel.value === 'Past Questions List'; ppLab.hidden = !isPq; ppBox.hidden = !isPq; } paperTicks(ppSel, true); var ppBox = ppSel.previousSibling; sel.addEventListener('change', autoShow);
    box.appendChild(lab); box.appendChild(sel); box.appendChild(autoBlock); autoShow(); box.appendChild(el('p', 'adm-help', 'Every file is saved in your Google Drive, in the Health Loksewa folder, inside the folder for the place you chose. A file shows to students only after you press "Add this to the Library now" and Save. You can choose several files at once. Files up to 40 MB (pictures up to 6 MB).')); box.appendChild(pick); box.appendChild(fi); box.appendChild(list);
    pick.addEventListener('click', function(){ fi.click(); });
    fi.addEventListener('change', function(){
      var files = Array.prototype.slice.call(fi.files || [], 0, 10); fi.value = ''; if(!files.length) return;
      var tab = sel.value, chain = Promise.resolve();
      files.forEach(function(f){
        var item = el('article', 'adm-item'), m = el('div', 'adm-main'), st = el('p', 'adm-help', 'Uploading…'); st.style.cssText = 'overflow-wrap:anywhere; word-break:break-all;'; item.style.minWidth = '0'; m.style.minWidth = '0'; m.appendChild(el('h4', null, String(f.name).slice(0, 80))); m.appendChild(st); item.appendChild(m); list.insertBefore(item, list.firstChild);
        chain = chain.then(function(){
          var isImg = /\.(jpe?g|png|webp)$/i.test(f.name || ''), ext = (String(f.name).match(/\.([A-Za-z0-9]+)$/) || [])[1] || '', job;
          if(!FILE_EXT_RE.test(f.name || '')) job = Promise.reject(new Error('Use a PDF, Word, Excel, PowerPoint, text, CSV or picture file.'));
          else if(f.size > BIG_MAX) job = Promise.reject(new Error('The file is bigger than 40 MB. Please make it smaller (for example, compress the PDF) and try again.'));
          else if(isImg && f.size > 6 * 1024 * 1024) job = Promise.reject(new Error('The picture is bigger than 6 MB. Please choose a smaller picture.'));
          else if(!isImg && f.size > SINGLE_MAX) job = uploadBig(f, FILE_MIME[ext.toLowerCase()] || 'application/octet-stream', tab, (tab === 'Past Questions List' ? ppSel.value : ''), function(t){ st.textContent = t; });
          else if(isImg) job = shrinkPicture(f, 1400, 560000).then(function(du){ return api({ action: 'adminUploadImage', dataUrl: du, name: String(f.name).slice(0, 60), tab: tab }); });
          else job = readAsDataUrl(f).then(function(du){ return api({ action: 'adminUploadFile', dataUrl: du.replace(/^data:[^;,]*;base64,/, 'data:' + (FILE_MIME[ext.toLowerCase()] || 'application/octet-stream') + ';base64,'), name: String(f.name).slice(0, 80), tab: tab, paper: (tab === 'Past Questions List' ? ppSel.value : '') }); });
          return job.then(function(d){
            if(d && d.ok && /^https:\/\//.test(d.url || '')){
              st.textContent = 'Saved. Link: ' + d.url + ' ';
              var cp = el('button', 'btn btn-ghost btn-sm', 'Copy link'); cp.type = 'button';
              cp.addEventListener('click', function(){ try{ navigator.clipboard.writeText(d.url).then(function(){ cp.textContent = 'Copied'; }, function(){ cp.textContent = 'Select the link and copy it'; }); }catch(e){ cp.textContent = 'Select the link and copy it'; } });
              m.appendChild(cp);
              var needPrice = upSep() && !/^[1-9]\d{0,5}$/.test(prIn.value.trim()); if(!isImg && autoBlock.hidden === false && autoBox.checked && needPrice){ m.appendChild(el('p', 'adm-help', 'The file is saved in Drive, but it was NOT added to the Library, because a document that is paid separately needs a price. Type the price above and upload again, or choose "Included in Premium".')); }
              var auto = !needPrice && !isImg && autoBlock.hidden === false && autoBox.checked && AUTO_SHELF[tab];
              if(auto){
                var ast = el('p', 'adm-help', 'Adding it to the Library…'); m.appendChild(ast);
                var shelfA = LIB_SHELVES.filter(function(x){ return x[0] === AUTO_SHELF[tab]; })[0], examA = exSel.value, titleA = String(f.name || '').replace(/\.[A-Za-z0-9]{1,5}$/, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120) || 'Document';
                var valsA = { Title: titleA, Link: d.url, Section: shelfA[2], Group: examA, Subgroup: shelfA[2], Date: new Date().toISOString().slice(0, 10), Note: '', Order: '1', Visible: 'Yes', Extra: (accSel.value === 'Premium' && tySel.value.indexOf('Paid') === 0 ? 'Yes' : 'No'), Paper: (tab === 'Past Questions List' ? ppSel.value : ''), Access: accSel.value, Price: (upSep() ? prIn.value.trim() : ''), Download: 'No', Exam: extCell(examA), Post: examA, Topic: '' };
                api({ action: 'adminContentRead', tab: 'Site Documents' }).then(function(rd){
                  if(!rd || !rd.ok) throw new Error(errorText(rd));
                  var vv = {}; (rd.headers || []).forEach(function(h){ var k = Object.keys(valsA).filter(function(x){ return x.toLowerCase() === String(h).toLowerCase(); })[0]; vv[h] = k ? valsA[k] : ''; });
                  return api({ action: 'adminContentSave', tab: 'Site Documents', row: null, values: vv });
                }).then(function(sv){
                  if(sv && sv.ok){ ast.textContent = 'Added to the Library as "' + titleA + '" (' + shelfA[2] + (tab === 'Past Questions List' ? ', ' + ppSel.value : '') + ', ' + examA + '). Students see it in a few seconds. To change the title, exam or price, open Library, then "What is in the Library now".'; try{ for(var q3 = 0; q3 < TABS.length; q3++){ if(TABS[q3].tab === 'Site Documents') load(TABS[q3]); } libCounts(); }catch(e7){} }
                  else { ast.textContent = 'The file is saved in Drive, but it could not be added to the Library: ' + errorText(sv) + ' Use the button below.'; auto = false; showAddBtn(); }
                }).catch(function(er){ ast.textContent = 'The file is saved in Drive, but it could not be added to the Library (' + String(er && er.message || 'try again').slice(0, 100) + '). Use the button below.'; auto = false; showAddBtn(); });
              }
              function showAddBtn(){ if(isImg) return; var al = el('button', 'btn btn-primary btn-sm', 'Add this to the Library now'); al.type = 'button'; al.style.marginLeft = '8px';
                al.addEventListener('click', function(){
                  showSection('library'); buildLibrary();
                  var ln = $('lbLink'), tt = $('lbTitle'), sh = $('lbShelf'); if(ln) ln.value = d.url;
                  if(tt && !tt.value) tt.value = String(f.name || '').replace(/\.[A-Za-z0-9]{1,5}$/, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
                  if(sh){ var want = /past/i.test(tab) ? 'Past papers' : (/syllabus/i.test(tab) ? 'Syllabus' : (/guideline/i.test(tab) ? 'Guidelines and policies' : (/study notes/i.test(tab) ? 'Notes (PDF)' : ''))); if(want){ for(var oi = 0; oi < sh.options.length; oi++){ if(sh.options[oi].value === want){ sh.value = want; try{ sh.dispatchEvent(new Event('change')); }catch(e5){} } } } }
                  if(tt){ try{ tt.scrollIntoView({ block: 'center' }); tt.focus(); }catch(e6){} }
                });
                m.appendChild(al); }
              if(!auto) showAddBtn();
              if(d.place){ var fl = el('p', 'adm-help', 'Stored in your Google Drive: Health Loksewa > ' + d.place + (d.sub ? ' > ' + d.sub : '') + '. '); if(/^https:\/\//.test(d.folderUrl || '')){ var fa = el('a', null, 'Open the folder'); fa.href = d.folderUrl; fa.target = '_blank'; fa.rel = 'noopener'; fl.appendChild(fa); } m.appendChild(fl); }
            } else st.textContent = uploadErrorText(d);
          });
        }).catch(function(e){ st.textContent = String(e && e.message || 'The file could not be saved.').slice(0, 160); });
      });
    });
    /* MY DRIVE FOLDERS (owner only): the folders, how many files each holds, and who they are shared with */
    if(ROLE !== 'editor'){
      var fh = el('h4', null, 'My Drive folders'); fh.style.marginTop = '22px'; box.appendChild(fh);
      box.appendChild(el('p', 'adm-help', 'Shows where your uploaded files are kept in Google Drive, how many files each folder holds, and which Gmail addresses can also see the folders (your backup copy).'));
      var fb = el('button', 'btn btn-ghost', 'Show my Drive folders'); fb.type = 'button'; box.appendChild(fb);
      var fo = el('div', 'adm-list'); fo.id = 'admDriveFolders'; box.appendChild(fo);
      fb.addEventListener('click', function(){
        clear(fo); fo.appendChild(el('p', 'adm-empty', 'Loading…')); fb.disabled = true;
        api({ action: 'adminDriveFolders' }).then(function(d){
          clear(fo); fb.disabled = false;
          if(!d || !d.ok){ fo.appendChild(el('p', 'adm-empty bad', errorText(d))); return; }
          var top = el('article', 'adm-item'), tm = el('div', 'adm-main'); tm.appendChild(el('h4', null, d.master.name));
          var ta = el('a', null, 'Open the main folder'); ta.href = d.master.url; ta.target = '_blank'; ta.rel = 'noopener'; tm.appendChild(ta);
          var sh = d.sharedWith || [], want = d.wantShared || [], miss = want.filter(function(x){ return sh.map(function(y){ return String(y).toLowerCase(); }).indexOf(String(x).toLowerCase()) === -1; });
          tm.appendChild(el('p', 'adm-help', sh.length ? 'Also visible to: ' + sh.join(', ') + '.' : 'Not shared with another Gmail yet.'));
          if(miss.length) tm.appendChild(el('p', 'adm-help bad', 'Not shared yet with: ' + miss.join(', ') + '. It is shared automatically with the next upload, or run setupMasterFolders once.'));
          top.appendChild(tm); fo.appendChild(top);
          (d.places || []).forEach(function(p){
            var it = el('article', 'adm-item'), m = el('div', 'adm-main'); m.appendChild(el('h4', null, p.name + ': ' + p.files + (p.more ? '+' : '') + (p.files === 1 ? ' file' : ' files')));
            var a = el('a', null, 'Open the folder'); a.href = p.url; a.target = '_blank'; a.rel = 'noopener'; m.appendChild(a); it.appendChild(m); fo.appendChild(it);
          });
        }, function(){ clear(fo); fb.disabled = false; fo.appendChild(el('p', 'adm-empty bad', 'Could not load. Please try again.')); });
      });
    }
  }

  /* PAPER TICKS (Dec 2026): tick First Paper, Second Paper or both. What is ticked shows above. The hidden list keeps the value for saving. */
  /* EXAM TICK BOXES: several exams for one item. The choice box (or text box) underneath stays the holder of the value: one exam = its full name, several = "PHO, HA, SN", every exam = "All". */
  var EXT_FULL = ['Public Health Officer (PHO)', 'Health Assistant (HA)', 'Staff Nurse (SN)', 'Auxiliary Health Worker (AHW)', 'Auxiliary Nurse Midwife (ANM)', 'Health Assistant Licence (NHPC)', 'BPH Licence (NHPC)'], EXT_SHORT = ['PHO', 'HA', 'SN', 'AHW', 'ANM', 'HA Licence', 'BPH Licence'];
  function extOne(t){   /* one name in any usual spelling -> its number, or -1 */
    t = String(t || '').trim().toLowerCase().replace(/license/g, 'licence').replace(/\s*\(nhpc\)$/, '').replace(/\s*\([a-z]+\)$/, '');
    if(t === 'health assistant licence') t = 'ha licence';
    for(var i = 0; i < 7; i++) if(t === EXT_SHORT[i].toLowerCase() || t === EXT_FULL[i].toLowerCase().replace(/\s*\([a-z]+\)$/, '')) return i;
    return -1;
  }
  function extCell(v){ return /^all exams/i.test(v) ? 'All' : String(v || '').split(',').map(extOne).filter(function(i){ return i >= 0; }).map(function(i, k, a){ return a.length > 1 ? EXT_SHORT[i] : EXT_FULL[i]; }).join(', '); }   /* what goes in the Exam column */
  function examTicks(node, must){
    var isSel = node.tagName === 'SELECT', box = document.createElement('div'), top = document.createElement('div'), row = document.createElement('div');
    box.className = 'pp-tick ex-tick'; top.className = 'pp-top'; row.className = 'pp-row'; top.setAttribute('role', 'status'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Which exams is it for?');
    var alone = function(v){ return /^all( exams.*)?$/i.test(v) || v === '__new' || v.charAt(0) === '+'; };
    function items(){
      if(!isSel) return EXT_FULL.map(function(n){ return [n, n]; }).concat([['All', 'All exams (general)']]);
      return Array.prototype.filter.call(node.options, function(o){ return o.value && o.value !== '__keep' && !o.hasAttribute('data-many'); }).map(function(o){ return [o.value, o.textContent]; });
    }
    function chosen(its){   /* null = an older text we do not know: it is shown as it is and kept until a tick is changed */
      var v = node.value; if(isSel && v === '__keep'){ v = node.options[node.selectedIndex].textContent; if(v === 'Not chosen yet') return []; }
      v = String(v || '').trim(); if(!v) return [];
      if(its.some(function(x){ return x[0] === v; })) return [v];
      var out = [], bad = false;
      v.split(/[,;\/|]+/).forEach(function(t){ t = t.trim(); if(!t) return; var i = extOne(t), hit = i >= 0 ? EXT_FULL[i] : /^(all|every|everyone|all exams)$/i.test(t) ? (isSel ? 'All exams (general)' : 'All') : (its.filter(function(x){ return x[0].toLowerCase() === t.toLowerCase(); })[0] || [])[0]; if(hit){ if(out.indexOf(hit) < 0) out.push(hit); } else bad = true; });
      return bad ? null : out;
    }
    function draw(){
      var its = items(), c = chosen(its); row.textContent = ''; top.textContent = '';
      var l = document.createElement('span'); l.textContent = 'Chosen:'; top.appendChild(l);
      var pill = function(t, no){ var b = document.createElement('b'); b.textContent = t; if(no) b.className = 'none'; top.appendChild(b); };
      if(c === null) pill(isSel ? node.options[node.selectedIndex].textContent : node.value); else if(!c.length) pill(node.getAttribute('data-none') || 'Nothing yet', true); else its.forEach(function(x){ if(c.indexOf(x[0]) >= 0) pill(x[1]); });
      its.forEach(function(x){
        var lab = document.createElement('label'), t = document.createElement('input'); t.type = 'checkbox'; t.value = x[0]; t.checked = !!c && c.indexOf(x[0]) >= 0; lab.classList.toggle('on', t.checked);
        lab.appendChild(t); lab.appendChild(document.createTextNode(x[1])); row.appendChild(lab);
        t.addEventListener('change', function(){
          var now = (c || []).filter(function(v){ return v !== x[0]; });
          if(t.checked) now = alone(x[0]) ? [x[0]] : now.filter(function(v){ return !alone(v); }).concat([x[0]]);   /* "All exams" and "new category" stand alone */
          if(!now.length && must){ t.checked = true; return; }
          now = its.map(function(y){ return y[0]; }).filter(function(v){ return now.indexOf(v) >= 0; });
          var val = now.length > 1 ? now.map(function(v){ var i = extOne(v); return i >= 0 ? EXT_SHORT[i] : v; }).join(', ') : (now[0] || '');
          if(isSel){ Array.prototype.slice.call(node.querySelectorAll('[data-many]')).forEach(function(o){ o.remove(); }); if(now.length > 1){ var o = document.createElement('option'); o.value = val; o.textContent = val; o.setAttribute('data-many', '1'); node.insertBefore(o, node.firstChild); } }
          node.value = val; draw(); node.dispatchEvent(new Event('change'));
          var again = Array.prototype.filter.call(row.querySelectorAll('input'), function(z){ return z.value === x[0]; })[0]; if(again) again.focus({ preventScroll: true });
        });
      });
    }
    box.appendChild(top); box.appendChild(row); node.style.display = 'none'; node.setAttribute('aria-hidden', 'true'); node.tabIndex = -1; node.parentNode.insertBefore(box, node); draw();
    var sig = function(){ return items().map(function(x){ return x[0]; }).join('|'); }, last = sig();
    if(isSel && window.MutationObserver) new MutationObserver(function(){ var s = sig(); if(s !== last){ last = s; draw(); } }).observe(node, { childList: true });   /* your own categories arrive a moment later */
  }
  function paperTicks(sel, must){
    var NONE = Array.prototype.filter.call(sel.options, function(o){ return !o.value || /^no particular/i.test(o.value); })[0], NAMES = ['First Paper', 'Second Paper'];
    var box = document.createElement('div'), top = document.createElement('div'), row = document.createElement('div'), ticks = [];
    box.className = 'pp-tick'; top.className = 'pp-top'; row.className = 'pp-row'; top.setAttribute('role', 'status'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Which paper is it for?');
    function chosen(){ return sel.value === 'Both Papers' ? NAMES.slice() : NAMES.indexOf(sel.value) !== -1 ? [sel.value] : []; }
    function draw(){
      var c = chosen(); ticks.forEach(function(t){ t.checked = c.indexOf(t.value) !== -1; t.parentNode.classList.toggle('on', t.checked); });
      top.textContent = ''; var l = document.createElement('span'); l.textContent = 'Chosen:'; top.appendChild(l);
      (c.length ? c : ['No particular paper']).forEach(function(n){ var b = document.createElement('b'); b.textContent = n; if(!c.length) b.className = 'none'; top.appendChild(b); });
    }
    NAMES.forEach(function(n){
      var lab = document.createElement('label'), t = document.createElement('input'); t.type = 'checkbox'; t.value = n; lab.appendChild(t); lab.appendChild(document.createTextNode(n)); row.appendChild(lab); ticks.push(t);
      t.addEventListener('change', function(){
        var on = ticks.filter(function(x){ return x.checked; }).map(function(x){ return x.value; });
        if(!on.length && must){ t.checked = true; return; }   /* here one paper is needed, so the last tick stays */
        sel.value = on.length === 2 ? 'Both Papers' : on.length ? on[0] : (NONE ? NONE.value : ''); draw(); sel.dispatchEvent(new Event('change'));
      });
    });
    box.appendChild(top); box.appendChild(row); sel.style.display = 'none'; sel.setAttribute('aria-hidden', 'true'); sel.tabIndex = -1; sel.parentNode.insertBefore(box, sel); draw();
  }
  /* EDIT A LIBRARY DOCUMENT (Dec 2026): the same questions, words and choices as "Save to the Library". Boxes the form does not know are left exactly as they are. */
  function openDocForm(r, copy){
    var isNew = !r || copy, v0 = r ? r.values : {}, form = el('form', 'adm-form'), H = {};
    state.headers.forEach(function(h){ H[String(h).toLowerCase()] = h; });
    var get = function(k){ var h = H[k.toLowerCase()]; return h === undefined || v0[h] == null ? '' : String(v0[h]).trim(); };
    var yes = function(x){ return /^(yes|y|true|1)$/i.test(x); };
    function field(id, label, node, help){ var w = el('div', 'adm-field'), l = el('label', null, label); l.setAttribute('for', id); node.id = id; w.appendChild(l); w.appendChild(node); if(help) w.appendChild(el('p', 'adm-help', help)); form.appendChild(w); return node; }
    function sel(opts, val){ var s = el('select'); opts.forEach(function(o){ var a = Array.isArray(o) ? o : [o, o], op = el('option', null, a[1]); op.value = a[0]; s.appendChild(op); }); s.value = val; return s; }
    function txt(val, ph, max){ var i = el('input'); i.type = 'text'; i.value = val; i.maxLength = max || 200; if(ph) i.placeholder = ph; return i; }
    var KEEP = '__keep', ALLX = 'All exams (general)', NEWC = '+ Create a new category';
    var ex0 = get('Group') || get('Post') || get('Exam'); if(/^all$/i.test(ex0)) ex0 = ALLX;
    var exOpts = LIB_EXAMS.concat([ALLX]), exKnown = exOpts.indexOf(ex0) !== -1;
    var ex = field('dfExam', '1. Category (exam). Tick one or more', sel((exKnown || isNew && !ex0 ? [] : [[KEEP, ex0 ? ex0 : 'Not chosen yet']]).concat(exOpts, [NEWC]), exKnown ? ex0 : (isNew && !ex0 ? LIB_EXAMS[0] : KEEP)));
    var nc = field('dfNewCat', 'New category name', txt('', 'Type the new category name, for example: Nursing Council Rules', 60)), ncw = nc.parentNode; ncw.hidden = true;
    ex.addEventListener('change', function(){ ncw.hidden = ex.value !== NEWC; }); examTicks(ex, true);
    api({ action: 'adminContentRead', tab: 'App Settings' }).then(function(d){ if(!d || !d.ok) return; (d.rows || []).forEach(function(x){ if(x.values && x.values.Key === 'library_categories') String(x.values.Value || '').split(',').forEach(function(n){ n = n.trim(); if(n && exOpts.indexOf(n) < 0 && n !== ex0){ var op = el('option', null, n); op.value = n; ex.insertBefore(op, ex.lastChild); } }); }); });
    var shelves = LIB_SHELVES.filter(function(x){ return x[1] === 'Site Documents'; }), sh0 = get('Section'), shM = shelves.filter(function(x){ return x[2].toLowerCase() === sh0.toLowerCase(); })[0];
    var sh = field('dfShelf', '2. Shelf', sel((shM || isNew && !sh0 ? [] : [[KEEP, sh0 || 'Not chosen yet']]).concat(shelves.map(function(x){ return [x[2], x[0]]; })), shM ? shM[2] : (isNew && !sh0 ? shelves[0][2] : KEEP)));
    var ti = field('dfTitle', '3. Title', txt(get('Title'), 'For example: PHO Model Question Bank 2083', 200));
    var li = field('dfLink', 'File link', txt(copy ? '' : get('Link'), 'The file link appears here after you choose a file (or paste a link)', 1000)); addUploadControls(li.parentNode, li, 'Link', 'Site Documents');
    var pp0 = get('Paper'), ppOpts = [['', 'No particular paper'], 'First Paper', 'Second Paper', ['Both Papers', 'Both Papers (First and Second)']]; if(/^both/i.test(pp0)) pp0 = 'Both Papers'; if(pp0 && ['First Paper', 'Second Paper', 'Both Papers'].indexOf(pp0) < 0) ppOpts.push(pp0);
    var pp = field('dfPaper', 'Which paper is it for? Tick one or both', sel(ppOpts, pp0)); paperTicks(pp);
    var prem0 = /^(premium|paid)$/i.test(get('Access')), sep0 = prem0 && yes(get('Extra'));
    var ac = field('dfAccess', '4. Free or Premium', sel(['Free', 'Premium'], prem0 ? 'Premium' : 'Free'));
    var ty = field('dfType', 'Is it included in Premium, or paid separately?', sel([['inc', 'Included in Premium'], ['sep', 'Paid separately (extra payment, even for Premium students)']], sep0 ? 'sep' : 'inc'), 'Included in Premium: students with Premium open it, and no price is shown. Paid separately: even Premium students pay for this one, so the price and discount show on the card.');
    var pr = field('dfPrice', 'Price (Rs). Required for a document that is paid separately', txt(get('Price'), 'Price in Rs, for example 199', 12));
    var of = field('dfOffer', 'Discount price (Rs, optional)', txt(get('OfferPrice'), 'Optional. Discount price, for example 150', 12));
    var oeI = el('input'); oeI.type = 'date'; oeI.value = /^\d{4}-\d{2}-\d{2}/.test(get('OfferEnd')) ? get('OfferEnd').slice(0, 10) : ''; var oe = field('dfOfferEnd', 'Discount ends on (optional)', oeI);
    var dy0 = String(parseInt(get('AccessDays'), 10) || ''), dyOpts = [['', 'For life'], ['30', '30 days'], ['90', '3 months (90 days)'], ['180', '6 months (180 days)'], ['365', '1 year (365 days)']]; if(dy0 && !dyOpts.some(function(o){ return o[0] === dy0; })) dyOpts.push([dy0, dy0 + ' days']);
    var dy = field('dfDays', 'How long can a student use it after paying?', sel(dyOpts, dy0));
    var dl = field('dfDl', 'Can students download it?', sel(['No', 'Yes'], yes(get('Download')) ? 'Yes' : 'No'));
    var nt = field('dfNote', 'Short note (optional)', txt(get('Note'), 'One short line (optional)', 300));
    var vis = field('dfVisible', 'Show it to students?', sel([['Yes', 'Yes, show it'], ['No', 'No, hide it']], r && /^(no|false|0|hide|hidden)$/i.test(get('Visible')) ? 'No' : 'Yes'));
    var more = el('details', 'adm-more'), sm = el('summary', null, 'More settings (date, order, cover picture)'); more.appendChild(sm); form.appendChild(more);
    var dtI = el('input'); dtI.type = 'date'; dtI.value = /^\d{4}-\d{2}-\d{2}/.test(get('Date')) ? get('Date').slice(0, 10) : (isNew ? today10() : ''); var dt = field('dfDate', 'Date (newest first in the Library)', dtI); more.appendChild(dt.parentNode);
    var or = field('dfOrder', 'Order in the list (1 = first)', txt(get('Order') || (isNew ? '1' : ''), '1', 6)); more.appendChild(or.parentNode);
    var im = null; if(H.image !== undefined){ im = field('dfImage', 'Cover picture (optional)', txt(get('Image'), 'https://… or press Choose picture', 1000)); addUploadControls(im.parentNode, im, 'Image', 'Site Documents'); more.appendChild(im.parentNode); }
    var owner = ROLE !== 'editor';
    var sync = function(){ var p = owner && ac.value === 'Premium', s = p && ty.value === 'sep'; ty.parentNode.hidden = !p; [pr, of, oe, dy].forEach(function(n){ n.parentNode.hidden = !s; }); };
    if(!owner){ ac.parentNode.hidden = true; dl.parentNode.hidden = true; form.insertBefore(el('p', 'adm-help', 'Only the owner can change Premium, price and download.'), ac.parentNode); }
    ac.addEventListener('change', sync); ty.addEventListener('change', sync); sync();
    var msg = el('p', 'adm-msg bad'); msg.hidden = true; form.appendChild(msg);
    form.addEventListener('submit', function(e){ e.preventDefault(); $('admOk').click(); });
    var stop = function(t, node){ msg.textContent = t; msg.hidden = false; if(node) try{ node.focus(); }catch(e){} return true; };
    showModal(copy ? 'New document (a copy)' : isNew ? 'Add a document' : 'Edit document', form, 'Save', function(){
      msg.hidden = true;
      var newCat = ex.value === NEWC, exam = newCat ? nc.value.trim().replace(/[,;]/g, ' ') : ex.value, prem = ac.value === 'Premium', s = prem && ty.value === 'sep', P = pr.value.trim(), O = of.value.trim();
      if(newCat && exam.length < 3) return stop('Please type the name of the new category (at least 3 letters).', nc);
      if(!ti.value.trim()) return stop('Please type a title.', ti);
      if(!/^https?:\/\//.test(li.value.trim())) return stop('Please choose a file, or paste a link that starts with https://.', li);
      if(owner && s && !(/^\d{1,6}(\.\d+)?$/.test(P) && parseFloat(P) > 0)) return stop('For a document that is paid separately, type the price as a number, for example 199.', pr);
      if(owner && s && O && (!/^\d{1,6}(\.\d+)?$/.test(O) || parseFloat(O) >= parseFloat(P))) return stop('The discount price must be a number smaller than the price.', of);
      var values = {}; if(isNew || !r) state.headers.forEach(function(h){ values[h] = v0[h] == null ? '' : String(v0[h]); });
      var put = function(k, x){ var h = H[k.toLowerCase()]; if(h !== undefined) values[h] = x; };
      if(exam !== KEEP && (isNew || exam !== ex0)){ put('Group', exam); put('Post', exam); put('Exam', extCell(exam)); }
      if(sh.value !== KEEP && (isNew || !shM || sh.value !== shM[2])){ put('Section', sh.value); put('Subgroup', sh.value); }
      put('Title', ti.value.trim()); put('Link', li.value.trim()); put('Paper', pp.value); put('Note', nt.value.trim()); put('Visible', vis.value); put('Date', dt.value); put('Order', or.value.trim()); if(im) put('Image', im.value.trim());
      if(owner){
        put('Access', ac.value); put('Extra', s ? 'Yes' : 'No'); put('Download', dl.value);
        if(s){ put('Price', P); put('OfferPrice', O); put('OfferEnd', O ? oe.value : ''); put('AccessDays', dy.value); }
        else { put('Price', ''); put('OfferPrice', ''); put('OfferEnd', ''); put('AccessDays', ''); }
      }
      return api({ action: 'adminContentSave', tab: state.tab.tab, row: isNew ? null : r.row, original: isNew ? undefined : r.values, values: values }).then(function(d){
        if(d && d.ok){ var fin = function(){ if(!isNew && d.changed && !d.changed.length) toast('Nothing was changed.'); else toast(isNew ? 'Added.' : 'Saved.'); reload(); libCounts(); return false; }; return newCat ? addLibCategory(exam).then(fin, fin) : fin(); }
        if(authLost(d)) return false;
        if(d && d.error === 'changed') reload();
        return stop(errorText(d));
      });
    });
  }
  function openForm(r, copy){
    if(state.tab && state.tab.tab === 'Site Documents'){ openDocForm(r, copy); return; }
    var isNew = !r || copy, vals = r ? r.values : {}, form = el('form', 'adm-form'), fields = {};
    form.addEventListener('submit', function(e){ e.preventDefault(); $('admOk').click(); });
    state.headers.forEach(function(h, i){
      var wrap = el('div', 'adm-field'), id = 'admF' + i, lab = el('label', null, h); lab.setAttribute('for', id);
      var cur = String(vals[h] == null ? '' : vals[h]), inp;
      if(h === 'Visible'){
        inp = el('select'); ['Yes', 'No'].forEach(function(o){ var op = el('option', null, o); op.value = o; inp.appendChild(op); });
        inp.value = (!r) ? 'Yes' : (/^(no|false|0|hide|hidden)$/i.test(cur.trim()) ? 'No' : 'Yes');
      } else if(h === 'Category' && state.tab && state.tab.tab === 'Site Articles'){
        inp = el('select'); var AC = ['Public Health & Prevention', 'Maternal, Child & Reproductive Health', 'Infectious Diseases', 'Non-Communicable Diseases & Chronic Care', 'Nutrition & Healthy Lifestyle', 'Mental Health & Wellbeing', 'Health, Economy & Society'];
        if(cur && AC.indexOf(cur) < 0) AC.push(cur); AC.unshift('');
        AC.forEach(function(o){ var op = el('option', null, o || 'Choose a category'); op.value = o; inp.appendChild(op); }); inp.value = cur;
      } else if(LONG_RE.test(h) || cur.length > 90){
        inp = el('textarea'); inp.rows = (h === 'Body') ? 14 : 4; inp.value = cur;
      } else { inp = el('input'); inp.type = 'text'; inp.value = cur; if(/date|start|end/i.test(h)) inp.placeholder = 'YYYY-MM-DD'; }
      inp.id = id; inp.maxLength = (h === 'Body') ? 30000 : 4000; fields[h] = inp; wrap.appendChild(lab); wrap.appendChild(inp); if(h !== 'Visible') addUploadControls(wrap, inp, h, state.tab.tab); form.appendChild(wrap); if(h === 'Exam' && state.tab.tab === 'Site Products'){ inp.setAttribute('data-none', 'No exam chosen'); examTicks(inp); }
    });
    var msg = el('p', 'adm-msg bad'); msg.hidden = true; form.appendChild(msg);
    showModal(copy ? 'New item (a copy)' : isNew ? 'Add new: ' + state.tab.name : 'Edit', form, 'Save', function(){
      var values = {}; state.headers.forEach(function(h){ values[h] = fields[h].value; });
      return api({ action: 'adminContentSave', tab: state.tab.tab, row: isNew ? null : r.row, original: isNew ? undefined : r.values, values: values }).then(function(d){
        if(d && d.ok){
          if(!isNew && d.changed && !d.changed.length) toast('Nothing was changed.'); else toast(isNew ? 'Added.' : 'Saved.');
          reload(); return false;
        }
        if(authLost(d)) return false;
        msg.textContent = errorText(d); msg.hidden = false;
        if(d && d.error === 'changed') reload();
        return true;
      });
    });
  }
  /* v138: "Give a student access" (paid separately) with a time limit, and the list of who has access, with Remove */
  function today10(){ return new Date(Date.now() + 5.75 * 3600e3).toISOString().slice(0, 10); }   /* Nepal date, the same day the server uses */
  function addDays10(n){ return new Date(Date.now() + 5.75 * 3600e3 + n * 864e5).toISOString().slice(0, 10); }
  function buildGrant(box){
    var g = el('div', 'adm-grant'); g.style.marginTop = '22px'; g.appendChild(el('h4', null, 'Give a student access (paid separately)'));
    g.appendChild(el('p', 'adm-help', 'When a student paid you for a "Paid separately" document, type the email the student uses in the app, choose the document and for how long. Access stops by itself on the last day. To take it back, press Remove in the list below.'));
    var form = el('div', 'adm-form'), mk = function(label, node){ var w = el('label', null, label); w.appendChild(node); form.appendChild(w); return node; };
    var em = el('input'); em.type = 'email'; em.maxLength = 120; em.placeholder = 'student@gmail.com'; mk('Student email', em);
    var picked = ['ALL'], docsAll = [], ds = el('div', 'pp-tick'); ds.setAttribute('role', 'group'); ds.setAttribute('aria-label', 'Which documents?'); (function(){ var w = el('div'); w.appendChild(el('strong', null, 'Which documents? Tick one or more')); w.appendChild(ds); form.appendChild(w); })();
    function drawDocs(){
      clear(ds); var top = el('div', 'pp-top'), row = el('div', 'pp-row'), opts = [['ALL', 'All paid-separately documents']].concat(docsAll.map(function(t){ return [t, t]; })); top.setAttribute('role', 'status'); top.appendChild(el('span', null, 'Chosen:'));
      if(!picked.length) top.appendChild(el('b', 'none', 'Nothing yet')); opts.forEach(function(o){ if(picked.indexOf(o[0]) >= 0) top.appendChild(el('b', null, o[1].slice(0, 60))); });
      opts.forEach(function(o){ var lab = el('label'), t = el('input'); t.type = 'checkbox'; t.checked = picked.indexOf(o[0]) >= 0; lab.classList.toggle('on', t.checked); lab.appendChild(t); lab.appendChild(document.createTextNode(o[1].slice(0, 90))); row.appendChild(lab);
        t.addEventListener('change', function(){ picked = t.checked ? (o[0] === 'ALL' ? ['ALL'] : picked.filter(function(x){ return x !== 'ALL'; }).concat([o[0]])) : picked.filter(function(x){ return x !== o[0]; }); drawDocs(); }); });
      ds.appendChild(top); ds.appendChild(row);
    }
    var pd = el('select'); [['doc', 'The time set for that document'], ['30', '30 days'], ['90', '3 months (90 days)'], ['180', '6 months (180 days)'], ['365', '1 year (365 days)'], ['0', 'For life']].forEach(function(o){ var op = el('option', null, o[1]); op.value = o[0]; pd.appendChild(op); }); mk('For how long?', pd);
    var nt = el('input'); nt.type = 'text'; nt.maxLength = 120; nt.placeholder = 'Optional, for example: paid by eSewa on 26 Dec'; mk('Note (optional)', nt);
    var msg = el('p', 'adm-msg bad'); msg.hidden = true; var go = el('button', 'btn btn-primary', 'Give access'); go.type = 'button';
    g.appendChild(form); g.appendChild(msg); g.appendChild(go);
    var listBox = el('div'); listBox.style.marginTop = '12px'; g.appendChild(listBox); box.appendChild(g);
    var days = {}, fids = {}, docCache = null, unlCache = null, sumBox = el('div'); sumBox.style.marginTop = '12px'; g.insertBefore(sumBox, listBox);
    function drawSummary(){
      if(!docCache || !unlCache) return; clear(sumBox);
      var t = today10(), seps = [];
      docCache.forEach(function(r){ var v = r.values || {}; if(/^(yes|y|true|1)$/i.test(String(v.Extra || '')) && /premium/i.test(String(v.Access || ''))){ var m = String(v.Link || '').match(/(?:\/d\/|[?&]id=)([A-Za-z0-9_-]{15,80})/); seps.push({ title: String(v.Title || '').trim(), fid: m ? m[1] : '', price: parseFloat(String(v.Price || '').replace(/[^\d.]/g, '')) || 0, active: 0, ended: 0 }); } });
      if(!seps.length) return;
      var all = 0;
      unlCache.forEach(function(r){ var v = r.values || {}, ex = String(v.Expires || '').slice(0, 10), ok = !ex || ex >= t, doc = String(v.Document || '').trim();
        if(doc.toUpperCase() === 'ALL'){ if(ok) all++; return; }
        seps.forEach(function(d){ if((doc && doc.toLowerCase() === d.title.toLowerCase()) || (v.FileId && d.fid && String(v.FileId).trim() === d.fid)){ if(ok) d.active++; else d.ended++; } }); });
      sumBox.appendChild(el('h4', null, 'Paid separately: who has access now'));
      seps.sort(function(a, b){ return (b.active + b.ended) - (a.active + a.ended); }).slice(0, 40).forEach(function(d){
        var it = el('article', 'adm-item'), m = el('div', 'adm-main'); m.appendChild(el('h4', null, d.title.slice(0, 90) || '(no title)'));
        m.appendChild(el('p', 'adm-help', (d.price ? 'Rs ' + d.price + ' \u00B7 ' : 'No price \u00B7 ') + d.active + ' with access now' + (all ? ' (+ ' + all + ' with ALL)' : '') + (d.ended ? ' \u00B7 ' + d.ended + ' ended' : ''))); it.appendChild(m); sumBox.appendChild(it); });
    }
    function fillDocs(){
      api({ action: 'adminContentRead', tab: 'Site Documents' }).then(function(d){
        docCache = (d && d.rows) || []; drawSummary();
        docsAll = [];
        ((d && d.rows) || []).forEach(function(r){ var v = r.values || {}; if(/^(yes|true|1)$/i.test(String(v.Extra || '')) && /premium/i.test(String(v.Access || ''))){ if(docsAll.indexOf(String(v.Title || '')) < 0) docsAll.push(String(v.Title || '')); days[String(v.Title || '')] = parseInt(v.AccessDays, 10) || 0; var fm = String(v.Link || '').match(/\/d\/([A-Za-z0-9_-]{15,80})|[?&]id=([A-Za-z0-9_-]{15,80})/); fids[String(v.Title || '')] = fm ? (fm[1] || fm[2]) : ''; } }); drawDocs();
      });
    }
    function drawList(){
      api({ action: 'adminContentRead', tab: 'Doc Unlocks' }).then(function(d){
        var rows0 = (d && d.rows) || []; unlCache = rows0; drawSummary();
        clear(listBox); var rows = rows0; listBox.appendChild(el('h4', null, 'Students who have access (' + rows.length + ')'));
        if(!rows.length){ listBox.appendChild(el('p', 'adm-help', 'No one yet.')); return; }
        var t = today10(), soon = 0, sumP = el('p', 'adm-help'); listBox.appendChild(sumP);
        rows.slice().reverse().slice(0, 60).forEach(function(r){
          var v = r.values || {}, ex = String(v.Expires || '').slice(0, 10), done = ex && ex < t, it = el('article', 'adm-item'), m = el('div', 'adm-main');
          m.appendChild(el('h4', null, String(v.Email || '')));
          m.appendChild(el('p', 'adm-help', (String(v.Document || '') === 'ALL' ? 'All paid-separately documents' : String(v.Document || '')) + ' \u00B7 ' + (ex ? (done ? 'ended ' + ex : 'until ' + ex) : 'for life') + (v.Note ? ' \u00B7 ' + v.Note : '')));
          it.appendChild(m); var side = el('div', 'adm-side'), rm = el('button', 'btn btn-ghost btn-sm adm-del', 'Remove'); rm.type = 'button';
          rm.addEventListener('click', function(){ if(!window.confirm('Remove this access? The student can no longer open the document.')) return; rm.disabled = true; api({ action: 'adminContentDelete', tab: 'Doc Unlocks', row: r.row, original: r.values }).then(function(x){ if(x && x.ok){ toast('Removed.'); drawList(); } else { toast(errorText(x), true); rm.disabled = false; } }); });
          var left = ex ? Math.round((Date.parse(ex + 'T00:00:00Z') - Date.parse(t + 'T00:00:00Z')) / 864e5) : -1;
          if(ex && !done && left <= 7){ var wn = el('p', 'adm-help', left === 0 ? 'Ends today.' : 'Ends in ' + left + (left === 1 ? ' day.' : ' days.')); wn.style.color = '#b45309'; wn.style.fontWeight = '700'; m.appendChild(wn); soon++; }
          if(ex){ var rn = el('button', 'btn btn-ghost btn-sm', 'Renew'); rn.type = 'button'; rn.addEventListener('click', function(){ renewAccess(r, ex, done); }); side.appendChild(rn); }
          side.appendChild(rm); it.appendChild(side); listBox.appendChild(it);
        });
        sumP.textContent = soon ? soon + (soon === 1 ? ' access ends' : ' accesses end') + ' within 7 days. Press Renew if the student paid again.' : 'No access ends within 7 days.';
      });
    }
    function renewAccess(r, ex, done){
      var body = el('div'), sel = el('select'); [['30', '30 days'], ['90', '3 months (90 days)'], ['180', '6 months (180 days)'], ['365', '1 year (365 days)']].forEach(function(o){ var op = el('option', null, o[1]); op.value = o[0]; sel.appendChild(op); });
      body.appendChild(el('p', null, 'Add more time for ' + String((r.values || {}).Email || '') + ':')); body.appendChild(sel);
      body.appendChild(el('p', 'adm-help', done ? 'The access had ended, so the new time starts today.' : 'The new time is added after the current last day (' + ex + ').'));
      var msg = el('p', 'adm-msg bad'); msg.hidden = true; body.appendChild(msg);
      showModal('Renew access', body, 'Renew', function(){
        var base = (!done && ex > today10()) ? ex : today10(), n = parseInt(sel.value, 10) || 30, dt = new Date(Date.parse(base + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
        var vals = { Expires: dt }; if(done) vals.Starts = today10();
        return api({ action: 'adminContentSave', tab: 'Doc Unlocks', row: r.row, original: r.values, values: vals }).then(function(d){
          if(d && d.ok){ toast('Renewed until ' + dt + '.'); drawList(); return false; }
          if(authLost(d)) return false;
          msg.textContent = errorText(d); msg.hidden = false; if(d && d.error === 'changed') drawList(); return true;
        });
      });
    }
    go.addEventListener('click', function(){
      msg.hidden = true; var email = em.value.trim().toLowerCase();
      if(!/^[a-z0-9._%+\-]{1,64}@[a-z0-9.\-]{1,190}\.[a-z]{2,}$/.test(email)){ msg.textContent = 'Please type the student\u2019s email correctly.'; msg.hidden = false; return; }
      if(!picked.length){ msg.textContent = 'Please tick at least one document.'; msg.hidden = false; return; }
      var todo = picked.slice(), given = 0;
      go.disabled = true; go.textContent = 'Saving…';
      api({ action: 'adminContentRead', tab: 'Doc Unlocks' }).then(function(d){
        if(!d || !d.ok) throw new Error(errorText(d));
        var next = function(last){ if(!todo.length) return last; var doc = todo.shift(), n = pd.value === 'doc' ? (days[doc] || 0) : parseInt(pd.value, 10) || 0;
        var vals = { Email: email, Document: doc, Starts: today10(), Expires: n ? addDays10(n) : '', Note: nt.value.trim(), FileId: (doc === 'ALL' ? '' : (fids[doc] || '')) }, values = {};
        (d.headers || []).forEach(function(h){ var k = Object.keys(vals).filter(function(x){ return x.toLowerCase() === String(h).toLowerCase(); })[0]; values[h] = k ? vals[k] : ''; });
        return api({ action: 'adminContentSave', tab: 'Doc Unlocks', row: null, values: values }).then(function(x){ if(x && x.ok){ given++; picked = picked.filter(function(p){ return p !== doc; }); return next(x); } return x; }); };
        return next(null);
      }).then(function(d){ drawDocs(); if(d && d.ok){ toast(given > 1 ? 'Access given to ' + given + ' documents.' : 'Access given.'); em.value = ''; nt.value = ''; drawList(); } else { msg.textContent = (given ? given + ' given. The documents still ticked were not: ' : '') + errorText(d); msg.hidden = false; if(given) drawList(); } })
        .catch(function(e){ msg.textContent = String(e && e.message || 'Could not save. Please try again.').slice(0, 200); msg.hidden = false; })
        .then(function(){ go.disabled = false; go.textContent = 'Give access'; });
    });
    fillDocs(); drawList();
  }
  function askDelete(r, title){
    var body = el('div'); body.appendChild(el('p', null, 'Delete this item? It is removed from the Sheet and from the website.'));
    body.appendChild(el('p', 'adm-quote', title.length > 120 ? title.slice(0, 120) + '…' : title));
    body.appendChild(el('p', 'adm-help', 'The old values stay in the Admin log, and you can put it back with Undo in "Activity and undo". To hide it for a while instead, use Shown / Hidden.'));
    var msg = el('p', 'adm-msg bad'); msg.hidden = true; body.appendChild(msg);
    showModal('Delete', body, 'Delete', function(){
      return api({ action: 'adminContentDelete', tab: state.tab.tab, row: r.row, original: r.values }).then(function(d){
        if(d && d.ok){ toast('Deleted.'); reload(); return false; }
        if(authLost(d)) return false;
        msg.textContent = errorText(d); msg.hidden = false; if(d && d.error === 'changed') reload(); return true;
      });
    }, true);
  }

  /* ---------- several at once ---------- */
  function runBulk(kind){
    var rows = pickedRows(); if(!rows.length) return;
    if(rows.length > 50){ toast('Please select 50 or fewer at a time.', true); return; }
    var go = function(){
      var todo = rows.slice(), done = 0, fail = '';
      if(kind === 'delete') todo.sort(function(a, b){ return b.row - a.row; });   /* highest row first, so the row numbers of the others do not move */
      if(kind !== 'delete') todo = todo.filter(function(r){ var vs = visibleState(r); return vs === null ? false : (kind === 'show') !== vs; });
      var total = todo.length;
      if(!total){ toast('Nothing to change: they are already ' + (kind === 'show' ? 'shown.' : 'hidden.')); return Promise.resolve(false); }
      function step(){
        if(!todo.length) return Promise.resolve();
        var r = todo.shift(), p = kind === 'delete'
          ? { action: 'adminContentDelete', tab: state.tab.tab, row: r.row, original: r.values }
          : { action: 'adminContentSave', tab: state.tab.tab, row: r.row, original: r.values, values: { Visible: kind === 'show' ? 'Yes' : 'No' } };
        return api(p).then(function(d){
          if(d && d.ok){ done++; toast('Working… ' + done + ' of ' + total); return step(); }
          if(authLost(d)){ fail = 'auth'; return; }
          fail = errorText(d);
        });
      }
      return step().then(function(){
        if(fail === 'auth') return false;
        toast(fail ? done + ' done, then it stopped: ' + fail : 'Done: ' + done + (kind === 'delete' ? ' deleted.' : kind === 'show' ? ' shown.' : ' hidden.'), !!fail);
        setSelect(false); reload(); return false;
      });
    };
    if(kind !== 'delete'){ go(); return; }
    var body = el('div'); body.appendChild(el('p', null, 'Delete ' + rows.length + ' selected ' + (rows.length === 1 ? 'item' : 'items') + '? They are removed from the Sheet and from the website.'));
    body.appendChild(el('p', 'adm-help', 'Each one is saved in the Admin log, so you can put it back with Undo.'));
    showModal('Delete selected', body, 'Delete ' + rows.length, go, true);
  }

  /* ---------- Library only: change the access, or move to another exam, for several documents at once ---------- */
  function runBulkSet(kind){
    var rows = pickedRows(); if(!rows.length) return;
    if(rows.length > 50){ toast('Please select 50 or fewer at a time.', true); return; }
    var body = el('div'), sel = el('select'), isAcc = kind === 'access';
    var opts = isAcc ? [['Free for everyone', { Access: 'Free', Extra: 'No', Price: '', OfferPrice: '', OfferEnd: '', AccessDays: '' }], ['Premium (included in Premium)', { Access: 'Premium', Extra: 'No', Price: '', OfferPrice: '', OfferEnd: '', AccessDays: '' }]]
      : LIB_EXAMS.map(function(n){ return [n, { Group: n, Post: n, Exam: n }]; }).concat([['All exams (general)', { Group: 'All exams (general)', Post: 'All exams (general)', Exam: 'All' }]]);
    opts.forEach(function(o, i){ var op = el('option', null, o[0]); op.value = isAcc ? String(i) : o[0]; sel.appendChild(op); });
    body.appendChild(el('p', null, (isAcc ? 'Change the access of ' : 'Move ') + rows.length + ' selected ' + (rows.length === 1 ? 'document' : 'documents') + (isAcc ? ' to:' : ' to these exams (tick one or more):')));
    body.appendChild(sel); if(!isAcc) examTicks(sel, true);
    body.appendChild(el('p', 'adm-help', isAcc ? 'No price shows on these documents after this change. To make documents "paid separately", open each one, because each needs its own price.' : 'The shelf (Notes, Past papers and so on) stays the same. Only the exam changes. Students see the change in a few seconds.'));
    showModal(isAcc ? 'Change access' : 'Move to exam', body, 'Apply to ' + rows.length, function(){
      var vals = isAcc ? opts[+sel.value][1] : { Group: sel.value, Post: sel.value, Exam: extCell(sel.value) }, todo = rows.slice(), done = 0, fail = '', total = todo.length;
      function step(){
        if(!todo.length) return Promise.resolve();
        var r = todo.shift(), v = {}; Object.keys(vals).forEach(function(k){ if(state.headers.indexOf(k) !== -1) v[k] = vals[k]; });
        return api({ action: 'adminContentSave', tab: state.tab.tab, row: r.row, original: r.values, values: v }).then(function(d){
          if(d && d.ok){ done++; toast('Working… ' + done + ' of ' + total); return step(); }
          if(authLost(d)){ fail = 'auth'; return; }
          fail = errorText(d);
        });
      }
      return step().then(function(){
        if(fail === 'auth') return false;
        toast(fail ? done + ' done, then it stopped: ' + fail : 'Done: ' + done + ' changed.', !!fail);
        setSelect(false); reload(); return false;
      });
    });
  }
  (function(){
    var bar = $('admBulkDel') && $('admBulkDel').parentNode; if(!bar) return;
    [['admBulkAcc', 'Change access', 'access'], ['admBulkMove', 'Move to exam', 'move']].forEach(function(x){
      var b = el('button', 'btn btn-ghost btn-sm', x[1]); b.type = 'button'; b.id = x[0]; b.hidden = true; bar.insertBefore(b, $('admBulkDel')); bar.insertBefore(document.createTextNode(' '), $('admBulkDel'));
      b.addEventListener('click', function(){ runBulkSet(x[2]); });
    });
  })();

  /* ---------- CSV download (of the list as shown) ---------- */
  function csvCell(v){ v = String(v == null ? '' : v); if(/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
  function exportCsv(){
    if(!state.tab) return; var h = state.headers, rows = filtered();
    var lines = [h.map(csvCell).join(',')].concat(rows.map(function(r){ return h.map(function(k){ return csvCell(r.values[k]); }).join(','); }));
    var blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = state.tab.tab.replace(/[^A-Za-z0-9]+/g, '-').toLowerCase() + '.csv'; document.body.appendChild(a); a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500); toast('Downloaded ' + rows.length + ' rows.');
  }

  /* ---------- activity and undo ---------- */
  var logRows = [];
  function fmtTime(t){ return String(t || '').replace('T', ' ').replace(/\.\d+Z?$|Z$/, '').slice(0, 19); }
  var SITE_TABS = TABS.map(function(t){ return t.tab; });
  function loadLog(){
    var box = $('admLogList'); clear(box); box.appendChild(el('p', 'adm-empty', 'Loading…'));
    return api({ action: 'adminViewLog', limit: 200 }).then(function(d){
      if(!d || !d.ok){ if(authLost(d)) return; clear(box); box.appendChild(el('p', 'adm-empty bad', errorText(d))); return; }
      logRows = d.rows || []; renderLog();
    });
  }
  function kindText(a){ a = String(a || ''); if(/ADDED/.test(a)) return 'Added'; if(/DELETED|REMOVED/.test(a)) return 'Deleted'; if(/RESTORED/.test(a)) return 'Put back'; if(/^CONTENT EDIT: /.test(a)) return 'Changed ' + a.replace(/^CONTENT EDIT: /, ''); return a.slice(0, 50); }
  function renderLog(){
    var box = $('admLogList'); clear(box); var only = $('admLogSite').checked;
    var rows = logRows.filter(function(x){ return !only || SITE_TABS.indexOf(x.tab) !== -1; });
    $('admLogCount').textContent = rows.length + (rows.length === 1 ? ' change' : ' changes');
    if(!rows.length){ box.appendChild(el('p', 'adm-empty', 'No changes to show.')); return; }
    rows.forEach(function(x){
      var it = el('article', 'adm-item adm-log'), m = el('div', 'adm-main');
      m.appendChild(el('h4', null, kindText(x.action) + (x.tab ? ' · ' + x.tab : '')));
      m.appendChild(el('p', 'adm-meta', fmtTime(x.time) + (x.who ? '  ·  ' + x.who : '')));
      var det = (x.before ? 'Before: ' + String(x.before).slice(0, 140) : '') + (x.before && x.after ? '\n' : '') + (x.after ? 'After: ' + String(x.after).slice(0, 140) : '');
      if(det){ var p = el('p', 'adm-diff', det); m.appendChild(p); }
      if(x.undone) m.appendChild(el('p', 'adm-meta', String(x.undone)));
      it.appendChild(m);
      var side = el('div', 'adm-side');
      if(x.undoable){ var u = el('button', 'btn btn-ghost btn-sm', 'Undo'); u.type = 'button'; u.addEventListener('click', function(){ askUndo(x); }); side.appendChild(u); }
      else side.appendChild(el('span', 'adm-tag', x.undone ? 'Undone' : 'No undo'));
      it.appendChild(side); box.appendChild(it);
    });
  }
  function askUndo(x){
    var a = String(x.action || ''), body = el('div');
    var what = /ADDED|RESTORED/.test(a) ? 'The item that was added will be taken out again.' : /DELETED|REMOVED/.test(a) ? 'The deleted item will be put back.' : 'The old value will be put back.';
    body.appendChild(el('p', null, what)); body.appendChild(el('p', 'adm-quote', kindText(a) + (x.tab ? ' · ' + x.tab : '') + '  ·  ' + fmtTime(x.time)));
    body.appendChild(el('p', 'adm-help', 'If the Sheet has changed since then, nothing is overwritten and you will see a message.'));
    var msg = el('p', 'adm-msg bad'); msg.hidden = true; body.appendChild(msg);
    showModal('Undo this change', body, 'Undo', function(){
      return api({ action: 'adminUndoLog', logRow: x.id, logTime: x.time, logAction: x.action }).then(function(d){
        if(d && d.ok){ toast('Undone.'); loadLog(); return false; }
        if(authLost(d)) return false;
        msg.textContent = errorText(d); msg.hidden = false; if(d && (d.error === 'changed' || d.error === 'alreadyUndone')) loadLog(); return true;
      });
    });
  }

  /* ---------- wiring ---------- */
  $('admAdd').addEventListener('click', function(){ if(state.tab) openForm(null); });
  var st; $('admSearch').addEventListener('input', function(e){ clearTimeout(st); st = setTimeout(function(){ state.q = e.target.value || ''; state.limit = 100; render(); }, 120); });
  $('admFilter').addEventListener('change', function(e){ state.filter = e.target.value; state.limit = 100; render(); });
  $('admSort').addEventListener('change', function(e){ state.sort = e.target.value; render(); });
  $('admMore').addEventListener('click', function(){ state.limit += 100; render(); });
  $('admSelect').addEventListener('click', function(){ setSelect(!state.select); render(); });
  $('admBulkAll').addEventListener('click', function(){ filtered().slice(0, 50).forEach(function(r){ state.picked[r.row] = true; }); updateBulk(); render(); });
  $('admBulkShow').addEventListener('click', function(){ runBulk('show'); });
  $('admBulkHide').addEventListener('click', function(){ runBulk('hide'); });
  $('admBulkDel').addEventListener('click', function(){ runBulk('delete'); });
  $('admExport').addEventListener('click', exportCsv);
  $('admReload').addEventListener('click', function(){ reload(); });
  $('admOvRefresh').addEventListener('click', loadOverview);
  $('admLogReload').addEventListener('click', loadLog);
  $('admLogSite').addEventListener('change', renderLog);
  startGate();
})();
