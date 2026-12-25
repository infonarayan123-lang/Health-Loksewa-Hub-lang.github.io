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
    { tab: 'Site FAQs', page: 'faqs.html', name: 'FAQs', help: 'Questions and answers shown on the website.' },
    { tab: 'Site Testimonials', page: 'index.html', name: 'Student words', help: 'Student words. A row is shown only when the Permission column says Yes.' },
    { tab: 'Site People', page: 'index.html', name: 'People cards', help: 'Photo cards. A row is shown only when the Permission column says Yes.' },
    { tab: 'Site Company', page: 'contact.html', name: 'Company details', help: 'Details shown on the Contact page.' },
    { tab: 'Public Holidays', page: 'public-holidays.html', name: 'Public holidays', help: 'Holidays shown on the Public holidays page.' },
    { tab: 'Health Days', page: 'health-days.html', name: 'Health days', help: 'Health days shown on the Health days page.' }
  ];

  var APP_GROUPS = [
    { group: 'Announcements and home', items: [
      ['Notifications', 'Notifications', 'Messages shown inside the app.'], ['Home Carousel', 'Home slides', 'Slides on the app home screen.'], ['Promotions', 'Promotions', 'Offers and promotions shown in the app.'],
      ['Quotes', 'Quotes', 'Daily quotes.'], ['Exam Dates', 'Exam dates', 'Exam dates and countdowns.'], ['App Updates', 'App updates', 'What is new in each app update.'], ['New Updates', 'New updates', 'Short update notes.'], ['FAQs', 'App FAQs', 'Questions and answers inside the app.'] ] },
    { group: 'Live classes', items: [ ['Live Class', 'Live class', 'The live class details.'], ['Live Schedule', 'Live schedule', 'Times of live classes.'], ['Video Lessons', 'Video lessons', 'Recorded video lessons.'] ] },
    { group: 'Study material', items: [
      ['Syllabus', 'Syllabus', 'Syllabus lines.'], ['Study Notes', 'Study notes', 'Written study notes.'], ['Resources', 'Resources', 'Study resources and links.'], ['Quick References', 'Quick references', 'Short reference cards.'], ['Mnemonics', 'Mnemonics', 'Memory tricks.'],
      ['Formulas', 'Formulas', 'Formulas.'], ['Health Guide', 'Health guide', 'Health guide pages.'], ['Inspiration Hub', 'Inspiration hub', 'Inspiration stories and lines.'], ['Immunization', 'Immunization', 'Immunization schedule.'],
      ['Second Paper Syllabus', 'Second Paper syllabus', 'Second Paper syllabus.'], ['Second Paper Notes', 'Second Paper notes', 'Second Paper notes.'], ['Second Paper Section Notes', 'Second Paper section notes', 'Second Paper section notes.'], ['Second Paper PDFs', 'Second Paper PDFs', 'Second Paper PDF files.'], ['Second Paper Solutions', 'Second Paper solutions', 'Second Paper solutions.'] ] },
    { group: 'Dictionaries (large lists)', items: [ ['Dictionary', 'Dictionary', 'Health dictionary. This list is large and can take time to open.'], ['English Nepali Dictionary', 'English-Nepali dictionary', 'English to Nepali words. This list is large and can take time to open.'], ['Dictionary PDFs', 'Dictionary PDFs', 'Dictionary PDF files.'] ] },
    { group: 'Laws and documents', items: [ ['Constitution Documents', 'Constitution', 'Constitution documents.'], ['Guidelines', 'Guidelines', 'Guidelines.'], ['Health Acts and Regulations', 'Health acts', 'Health acts and regulations.'], ['Other Acts and Regulations', 'Other acts', 'Other acts and regulations.'], ['Samsamayik Documents', 'Samsamayik documents', 'Current-affairs documents.'] ] },
    { group: 'Plans and prices', items: [ ['Premium Features', 'Premium features', 'Features listed for Premium.'], ['Pricing', 'Pricing', 'Plan prices shown in the app.'] ] },
    { group: 'Calculators and portals', items: [ ['WebPortalLinks', 'Portal links', 'Official portal links.'], ['NewsPortalSources', 'News sources', 'News sources used by the app.'], ['TaxSlabs', 'Tax slabs', 'Tax slabs.'], ['TaxDeductionLimits', 'Tax deduction limits', 'Tax deduction limits.'], ['SalaryScale', 'Salary scale', 'Salary scale.'], ['SalaryAllowances', 'Salary allowances', 'Salary allowances.'], ['PayrollRates', 'Payroll rates', 'Payroll rates.'] ] }
  ];
  var SECTIONS = [['overview', 'Overview'], ['website', 'Website'], ['app', 'App'], ['uploads', 'Uploads'], ['log', 'Activity']];
  var TITLE_KEYS = ['Title', 'Name', 'Text', 'Question', 'Label', 'Key', 'Holiday', 'Day'];
  var META_KEYS = ['Date', 'Category', 'Section', 'Group', 'Start', 'End', 'Order', 'Price', 'Source'];
  var LONG_RE = /^(summary|body|note|answer|description|text|explanation|about|details|question|quote|story|content|message)$/i;
  var state = { section: 'overview', tab: null, headers: [], rows: [], q: '', filter: 'all', sort: 'sheet', select: false, picked: {}, limit: 100 };
  var token = '';

  function $(id){ return document.getElementById(id); }
  function el(tag, cls, text){ var e = document.createElement(tag); if(cls) e.className = cls; if(text != null) e.textContent = text; return e; }
  function clear(n){ while(n.firstChild) n.removeChild(n.firstChild); }
  function toast(msg, bad){ var t = $('admToast'); t.textContent = msg; t.className = 'adm-toast' + (bad ? ' bad' : ''); t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function(){ t.hidden = true; }, bad ? 7000 : 3500); }

  function errorText(d){
    var e = d && d.error;
    if(e === 'auth') return 'Your sign-in could not be checked. Please sign in again.';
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
  function api(payload){
    return Promise.resolve(window.HLAuth ? window.HLAuth.token() : '').then(function(tk){
      token = tk || '';
      if(!token) return { error: 'auth' };
      var c = window.AbortController ? new AbortController() : null, to = setTimeout(function(){ if(c) c.abort(); }, 35000);
      return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(Object.assign({ idToken: token }, payload)), signal: c ? c.signal : undefined })
        .then(function(r){ clearTimeout(to); return r.json(); })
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
  function showNotFound(){
    clearTimeout(idleT); clearInterval(polling);
    state.rows = []; state.q = ''; state.picked = {}; ['admList', 'admLogList', 'admStats', 'admRecent'].forEach(function(i){ var l = $(i); if(l) clear(l); });
    if(!$('admModal').hidden) closeModal();
    $('admHero').hidden = true; $('admMain').hidden = true; $('admGate').hidden = false;
    $('admGateTitle').textContent = 'Page not found'; gateMessage(NF_TEXT); document.title = 'Page not found | Health Loksewa';
    var b = $('admSignIn'); b.textContent = 'Staff sign-in'; b.disabled = false;
  }
  /* The page locks itself (nothing from the Sheet stays on screen) when: you press Sign out, you were signed out elsewhere, the sign-in
     stops being accepted, or 15 minutes pass with no use. Unlocking always asks the server again whether this is an owner account. */
  var IDLE_MS = 15 * 60 * 1000, idleT = null;
  function lockPage(why){ showNotFound(); }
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
    loadAuth().then(function(a){ try{ a.init(); }catch(e){} waitForSignIn(); }, function(){});
  }


  /* ---------- owner check, then the editor ---------- */
  function enter(){
    gateMessage('Please wait…'); $('admSignIn').disabled = true;
    api({ action: 'adminContentRead', tab: TABS[0].tab }).then(function(d){
      if(!d || !d.ok){
        if(d && (d.error === 'notAdmin' || d.error === 'auth')){ showNotFound(); return; }   /* a non-owner sees nothing */
        showNotFound(); gateMessage('We could not check this right now. Please try again in a minute.'); return;
      }
      $('admGate').hidden = true; $('admHero').hidden = false; $('admMain').hidden = false; document.title = 'Website admin | Health Loksewa';
      var who = ''; try{ who = (localStorage.getItem('hl:auth') || ''); }catch(e){}
      $('admWho').textContent = who ? 'Signed in as ' + who : 'Signed in as the owner';
      showSection('overview'); bumpIdle();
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
    $('admOverview').hidden = name !== 'overview'; $('admContent').hidden = !(name === 'website' || name === 'app'); $('admLog').hidden = name !== 'log'; $('admUploads').hidden = name !== 'uploads';
    if(name === 'overview') loadOverview();
    else if(name === 'uploads') buildUploads();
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
  function loadOverview(){
    var st = $('admStats'), q = $('admQuick'); clear(st); clear(q); st.appendChild(el('p', 'adm-empty', 'Loading…'));
    TABS.slice(0, 6).forEach(function(t){ var b = el('button', 'btn btn-ghost btn-sm', t.name); b.type = 'button'; b.addEventListener('click', function(){ showSection('website', t.tab); }); q.appendChild(b); });
    var all = el('button', 'btn btn-ghost btn-sm', 'Add a news item'); all.type = 'button'; all.addEventListener('click', function(){ showSection('website', 'Site News'); setTimeout(function(){ if(state.tab && state.tab.tab === 'Site News') openForm(null); }, 900); }); q.insertBefore(all, q.firstChild);
    api({ action: 'adminDashboard' }).then(function(d){
      clear(st);
      if(!d || !d.ok){ if(authLost(d)) return; st.appendChild(el('p', 'adm-empty bad', errorText(d))); return; }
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
  function load(t){
    var list = $('admList'); clear(list); list.appendChild(el('p', 'adm-empty', 'Loading…')); $('admCount').textContent = '';
    return api({ action: 'adminContentRead', tab: t.tab }).then(function(d){
      if(!d || !d.ok){
        if(authLost(d)) return false;
        clear(list); list.appendChild(el('p', 'adm-empty bad', errorText(d)));
        state.tab = t; $('admTitle').textContent = t.name; $('admHelp').textContent = t.help; buildTabs(); return false;
      }
      state.tab = t; state.headers = d.headers || []; state.rows = d.rows || []; state.picked = {};
      $('admTitle').textContent = t.name; $('admHelp').textContent = t.help;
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
  function updateBulk(){ var n = pickedRows().length; $('admBulkCount').textContent = n + (n === 1 ? ' selected' : ' selected'); ['admBulkShow', 'admBulkHide', 'admBulkDel'].forEach(function(i){ $(i).disabled = !n; }); var hasVis = state.headers.indexOf('Visible') !== -1; $('admBulkShow').hidden = $('admBulkHide').hidden = !hasVis; }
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
        else if(f.size > 6 * 1024 * 1024) job = Promise.reject(new Error('The file is bigger than 6 MB. Please choose a smaller file.'));
        else job = readAsDataUrl(f).then(function(du){ return api({ action: 'adminUploadFile', dataUrl: du.replace(/^data:[^;,]*;base64,/, 'data:' + (FILE_MIME[ext.toLowerCase()] || 'application/octet-stream') + ';base64,'), name: String(f.name || '').slice(0, 80), tab: tabName }); });
      }
      job.then(function(d){
        if(d && d.ok && /^https:\/\//.test(d.url || '')){ input.value = d.url; st.textContent = (isPic ? 'Picture' : 'File') + ' ready. Now press Save.'; }
        else st.textContent = uploadErrorText(d);
      }).catch(function(e){ st.textContent = String(e && e.message || 'The file could not be saved.').slice(0, 160); })
        .then(function(){ btn.disabled = false; if(ok) ok.disabled = false; });
    });
  }

  /* ---------- easy uploads page: one place to put any file ---------- */
  var UP_PLACES = [['Study Notes', 'Study notes (PDF or picture for a note)'], ['Second Paper PDFs', 'Second Paper PDFs'], ['Site News', 'News and notices'], ['Site Articles', 'Articles (pictures)'], ['Site Documents', 'Website documents'], ['Pictures', 'Pictures (anything else)'], ['Other', 'Other files']];
  var upBuilt = false;
  function buildUploads(){
    if(upBuilt) return; upBuilt = true;
    var box = $('admUploadsBox'); clear(box);
    var lab = el('label', null, 'Where does this file belong?'); lab.setAttribute('for', 'admUpPlace');
    var sel = el('select'); sel.id = 'admUpPlace'; UP_PLACES.forEach(function(p){ var o = el('option', null, p[1]); o.value = p[0]; sel.appendChild(o); });
    var pick = el('button', 'btn btn-primary', 'Choose a file and upload'); pick.type = 'button'; pick.id = 'admUpPick';
    var fi = el('input'); fi.type = 'file'; fi.hidden = true; fi.multiple = true; fi.accept = '.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.csv,.jpg,.jpeg,.png,.webp';
    var list = el('div', 'adm-list'); list.id = 'admUpList'; list.setAttribute('aria-live', 'polite');
    box.appendChild(lab); box.appendChild(sel); box.appendChild(el('p', 'adm-help', 'Every file is saved in your Google Drive, in the Health Loksewa folder, inside the folder for the place you chose. You can choose several files at once. Files up to 6 MB.')); box.appendChild(pick); box.appendChild(fi); box.appendChild(list);
    pick.addEventListener('click', function(){ fi.click(); });
    fi.addEventListener('change', function(){
      var files = Array.prototype.slice.call(fi.files || [], 0, 10); fi.value = ''; if(!files.length) return;
      var tab = sel.value, chain = Promise.resolve();
      files.forEach(function(f){
        var item = el('article', 'adm-item'), m = el('div', 'adm-main'), st = el('p', 'adm-help', 'Uploading…'); st.style.cssText = 'overflow-wrap:anywhere; word-break:break-all;'; item.style.minWidth = '0'; m.style.minWidth = '0'; m.appendChild(el('h4', null, String(f.name).slice(0, 80))); m.appendChild(st); item.appendChild(m); list.insertBefore(item, list.firstChild);
        chain = chain.then(function(){
          var isImg = /\.(jpe?g|png|webp)$/i.test(f.name || ''), ext = (String(f.name).match(/\.([A-Za-z0-9]+)$/) || [])[1] || '', job;
          if(!FILE_EXT_RE.test(f.name || '')) job = Promise.reject(new Error('Use a PDF, Word, Excel, PowerPoint, text, CSV or picture file.'));
          else if(f.size > 6 * 1024 * 1024) job = Promise.reject(new Error('The file is bigger than 6 MB. Please choose a smaller file.'));
          else if(isImg) job = shrinkPicture(f, 1400, 560000).then(function(du){ return api({ action: 'adminUploadImage', dataUrl: du, name: String(f.name).slice(0, 60), tab: tab }); });
          else job = readAsDataUrl(f).then(function(du){ return api({ action: 'adminUploadFile', dataUrl: du.replace(/^data:[^;,]*;base64,/, 'data:' + (FILE_MIME[ext.toLowerCase()] || 'application/octet-stream') + ';base64,'), name: String(f.name).slice(0, 80), tab: tab }); });
          return job.then(function(d){
            if(d && d.ok && /^https:\/\//.test(d.url || '')){
              st.textContent = 'Saved. Link: ' + d.url + ' ';
              var cp = el('button', 'btn btn-ghost btn-sm', 'Copy link'); cp.type = 'button';
              cp.addEventListener('click', function(){ try{ navigator.clipboard.writeText(d.url).then(function(){ cp.textContent = 'Copied'; }, function(){ cp.textContent = 'Select the link and copy it'; }); }catch(e){ cp.textContent = 'Select the link and copy it'; } });
              m.appendChild(cp);
            } else st.textContent = uploadErrorText(d);
          });
        }).catch(function(e){ st.textContent = String(e && e.message || 'The file could not be saved.').slice(0, 160); });
      });
    });
  }

  function openForm(r, copy){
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
      inp.id = id; inp.maxLength = (h === 'Body') ? 30000 : 4000; fields[h] = inp; wrap.appendChild(lab); wrap.appendChild(inp); if(h !== 'Visible') addUploadControls(wrap, inp, h, state.tab.tab); form.appendChild(wrap);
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
