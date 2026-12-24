/* Health Loksewa Hub: PDF tools page. Opens a tool on this page, loads the PDF engine only when a tool is opened, and decides about the "Health Loksewa Hub" mark. */
(function(){
  'use strict';
  var API = 'https://script.google.com/macros/s/AKfycbzi3jXFZBOLPef9lA2--JT4ApsbTEG44ekplM8o1axL7K5mY4NPyCeEDX8PWaiyB3Dj2w/exec';
  var panel = document.getElementById('pdfWork'); if(!panel) return;
  var note = document.getElementById('pdfPlanNote'), lastFocus = null, enginePromise = null, cfg = null, cfgAt = 0, plan = { uid: '', premium: false, at: 0 };

  function loadEngine(){
    if(enginePromise) return enginePromise;
    enginePromise = new Promise(function(ok, bad){
      var s = document.createElement('script'); s.src = 'pdf-engine.js'; s.onload = ok; s.onerror = function(){ enginePromise = null; bad(new Error('engine')); }; document.head.appendChild(s);
    });
    return enginePromise;
  }
  function open(){ if(panel.hidden){ lastFocus = document.activeElement; } panel.hidden = false; document.body.classList.add('pdf-open'); var h = document.getElementById('pdfWorkTitle'); if(h){ h.setAttribute('tabindex', '-1'); h.focus(); } }
  function close(){ panel.hidden = true; document.body.classList.remove('pdf-open'); try{ history.replaceState(null, '', 'pdf-tools.html'); }catch(e){} if(lastFocus && lastFocus.focus) lastFocus.focus(); }
  window.hlPdfPanelOpen_ = open;

  function openTool(id){
    if(!/^[a-z0-9]{2,12}$/.test(id || '')) return;
    var b = document.getElementById('pdfPickBtn'); 
    loadEngine().then(function(){
      if(typeof HL_PDF_TOOLS_ === 'undefined' || !HL_PDF_TOOLS_.some(function(t){ return t.id === id; })) return;
      hlPdfInit_(); hlPdfOpenTool_(id); note.textContent = 'Checking your plan…'; showPlanNote();
      try{ history.replaceState(null, '', 'pdf-tools.html?tool=' + id); }catch(e){}
    }).catch(function(){ open(); var t = document.getElementById('pdfWorkDesc'); if(t) t.textContent = 'The tool could not start. Please check your internet once, then try again.'; });
  }

  /* ---- the mark: on by default for everyone who is not Premium. The owner can switch it off, or change its text, in App Settings (pdf_watermark, pdf_watermark_text). ---- */
  function getCfg(){
    if(cfg && Date.now() - cfgAt < 300000) return Promise.resolve(cfg);
    return fetch(API + '?action=appSettings').then(function(r){ return r.json(); }).then(function(d){
      var s = (d && d.settings) || {}, off = String(s.pdf_watermark || '').toLowerCase() === 'off', t = String(s.pdf_watermark_text || '').replace(/[^\x20-\x7E]/g, '').trim().slice(0, 40);
      cfg = { on: !off, text: t || 'Health Loksewa Hub' }; cfgAt = Date.now(); return cfg;
    }).catch(function(){ return cfg || { on: true, text: 'Health Loksewa Hub' }; });
  }
  function getPlan(){
    var a = window.HLAuth, uid = ''; try{ uid = a && a.uid ? a.uid() : ''; }catch(e){}
    if(!uid) return Promise.resolve({ signedIn: false, premium: false });
    if(plan.uid === uid && Date.now() - plan.at < 60000) return Promise.resolve({ signedIn: true, premium: plan.premium });
    return Promise.resolve(a.token()).then(function(tk){
      if(!tk) return { signedIn: false, premium: false };
      return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ idToken: tk, action: 'pdfPlan' }) }).then(function(r){ return r.json(); }).then(function(d){
        var p = !!(d && d.ok && d.premium === true); plan = { uid: uid, premium: p, at: Date.now() }; return { signedIn: true, premium: p, checked: !!(d && d.ok) };
      });
    }).catch(function(){ return { signedIn: true, premium: false, checked: false }; });
  }
  /* returns null (no mark) or { text } (add the mark). Any doubt = mark. */
  window.hlPdfWmDecide_ = function(){
    return getCfg().then(function(c){
      if(!c.on) return null;
      return getPlan().then(function(p){ return p.premium ? null : { text: c.text }; });
    }).catch(function(){ return { text: 'Health Loksewa Hub' }; });
  };
  function showPlanNote(){
    Promise.all([getCfg(), getPlan()]).then(function(r){
      var c = r[0], p = r[1];
      note.textContent = !c.on ? 'Your PDF files are made without a mark.' : p.premium ? 'Premium: your PDF files are made without a mark.' : p.signedIn ? 'Free plan: a small "' + c.text + '" line is added at the bottom of each PDF page. Premium students get clean files.' : 'A small "' + c.text + '" line is added at the bottom of each PDF page. Premium students get clean files: sign in at the top of the page, if you are Premium.';
    }).catch(function(){ note.textContent = ''; });
  }

  document.addEventListener('click', function(e){
    var a = e.target && e.target.closest ? e.target.closest('a.pdft') : null;
    if(a){ e.preventDefault(); openTool(a.getAttribute('data-tool')); }
  });
  document.getElementById('pdfWorkClose').addEventListener('click', close);
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && !panel.hidden) close(); });
  panel.addEventListener('click', function(e){ if(e.target === panel) close(); });
  var q = null; try{ q = new URLSearchParams(location.search).get('tool'); }catch(e){}
  if(q) openTool(q);
})();
