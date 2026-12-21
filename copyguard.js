/* Health Loksewa Hub: copy guard for the website.
   What it does: stops text selection, copy, cut, drag, right-click / long-press menu, and the keys Ctrl+C, X, A, S, P, U on page text.
   Typing fields and anything marked data-copy-ok still work normally.
   Honest limit: it stops casual copying only. Nothing on a website can stop a screenshot, a photo of the screen, or a determined person. */
(function(){
  'use strict';
  function ok(e){
    try{ var t = e.target && e.target.nodeType === 1 ? e.target : (e.target && e.target.parentElement); return !!(t && t.closest && t.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [data-copy-ok]')); }
    catch(err){ return false; }
  }
  ['copy', 'cut', 'dragstart', 'selectstart', 'contextmenu'].forEach(function(type){
    document.addEventListener(type, function(e){ if(!ok(e)) e.preventDefault(); }, true);
  });
  document.addEventListener('keydown', function(e){
    var k = String(e.key || '').toLowerCase();
    if((e.ctrlKey || e.metaKey) && ['c', 'x', 'a', 's', 'p', 'u'].indexOf(k) !== -1 && !ok(e)) e.preventDefault();
  }, true);
})();
