/* Health Loksewa: a document that arrives in pieces (the same file in the app and on the website). The first answer has the start and the end of the PDF, so page 1 can be drawn;
   the other pieces are asked for when a page needs them, plus a few pages ahead of the reader. Old server: the whole file, as before. */
(function(w){
  'use strict';
  if(w.HLDocSrc) return;
  var BL = 131072, MAXJ = 3;
  function b64(t){ var s = atob(t), n = s.length, u = new Uint8Array(n); for(var i = 0; i < n; i++) u[i] = s.charCodeAt(i); return u; }
  function err(c){ return new Error(c || 'fail'); }
  /* o.first() -> the first answer (Promise of the server's JSON; null = no internet)   o.piece(body) -> one piece   o.hit = a first answer kept on this device */
  function open(o){
    var fromHit = !!o.hit;
    return Promise.resolve(o.hit || o.first()).then(function(r){
      if(!r) throw err('net');
      if(r.ok !== true || typeof r.data !== 'string'){ var e = err(r.error); e.info = r.info; throw e; }
      if(!r.tk) return { old: r };   /* a server without pieces */
      return { src: make(o, r, fromHit), first: r };
    });
  }
  function make(o, r, stale){
    var size = r.size, mt = r.mt || 0, tk = r.tk, nb = Math.ceil(size / BL), have = new Uint8Array(nb), fly = new Uint8Array(nb), buf = new Uint8Array(size), left = nb;
    var waits = [], jobs = 0, near = [0, 0], fails = 0, timer = 0, open_ = true, renew = null, dead = '';
    var S = { size: size, buf: buf, onwait: null, onprog: null, onfull: null, bad: '' };
    function put(from, u){   /* only whole blocks are marked as here */
      buf.set(u, from); var a = Math.ceil(from / BL), z = from + u.length >= size ? nb : Math.floor((from + u.length) / BL);
      for(var i = a; i < z; i++) if(!have[i]){ have[i] = 1; left--; }
    }
    function has(a, z){ for(var i = Math.floor(a / BL); i < Math.ceil(z / BL); i++) if(!have[i]) return false; return true; }
    function settle(){
      waits = waits.filter(function(x){ if(!has(x.a, x.z)) return true; x.ok(); return false; });
      if(S.onprog) S.onprog(1 - left / nb);
      if(!left && S.onfull){ var f = S.onfull; S.onfull = null; f(buf); }
    }
    function pick(){   /* the newest wish first (the page on the screen now), then the pages ahead, in order */
      var i, x, st = -1, max = 0;
      for(i = waits.length - 1; i >= 0 && st < 0; i--){ x = waits[i]; for(var b = Math.floor(x.a / BL); b < Math.ceil(x.z / BL); b++) if(!have[b] && !fly[b]){ st = b; max = Math.max(3, Math.min(8, Math.ceil(x.z / BL) - b)); break; } }
      if(st < 0 && open_ && jobs < 2) for(i = near[0]; i < near[1]; i++) if(!have[i] && !fly[i]){ st = i; max = 4; break; }
      if(st < 0) return null; var z = st; while(z < nb && z - st < max && !have[z] && !fly[z]) z++; return [st, z];
    }
    function pump(){
      if(dead || timer || renew) return;
      while(jobs < MAXJ){ var j = pick(); if(!j) return; run(j); }
    }
    function kill(code){ dead = S.bad = code; waits.forEach(function(x){ x.no(err(code)); }); waits = []; if(S.onwait) S.onwait(code); }
    function again(j){ for(var i = j[0]; i < j[1]; i++) fly[i] = 0; }
    function run(j){
      jobs++; for(var i = j[0]; i < j[1]; i++) fly[i] = 1; var from = j[0] * BL, to = Math.min(size, j[1] * BL);
      o.piece({ action: 'docPiece', tk: tk, from: from, to: to }).catch(function(){ return null; }).then(function(d){
        jobs--; again(j); if(dead) return;
        if(d && d.ok === true && typeof d.data === 'string'){ var u = b64(d.data); if(u.length === to - from){ fails = 0; if(S.onwait) S.onwait(''); put(from, u); settle(); pump(); return; } }
        if(d && d.error === 'ticket'){ pass(); return; }
        fails++; if(S.onwait) S.onwait('slow'); waits = waits.filter(function(x){ if(!x.once || fails < 3) return true; x.no(err('net')); return false; });
        if(!timer && (open_ || waits.length)) timer = setTimeout(function(){ timer = 0; pump(); }, Math.min(15000, 1500 * fails));
      });
    }
    function pass(){   /* the 30-minute pass is over: ask for a new one (the server checks Premium again) */
      if(renew) return;
      renew = Promise.resolve(o.first()).catch(function(){ return null; }).then(function(r){
        renew = null; if(dead) return;
        if(!r){ fails++; if(S.onwait) S.onwait('slow'); if(!timer) timer = setTimeout(function(){ timer = 0; pump(); }, Math.min(15000, 1500 * fails)); return; }
        if(r.ok !== true || !r.tk){ kill(r.error || 'fail'); return; }
        if(r.size !== size || (mt && r.mt && r.mt !== mt)){ kill('changed'); return; }
        tk = r.tk; if(o.renewed) o.renewed(r); pump();
      });
    }
    function need(a, z, once){ if(has(a, z)) return Promise.resolve(); if(dead) return Promise.reject(err(dead)); return new Promise(function(ok, no){ waits.push({ a: a, z: z, ok: ok, no: no, once: !!once }); pump(); }); }
    put(0, b64(r.data)); if(r.tail) put(r.tailAt, b64(r.tail));   /* both start on a block edge */
    S.need = need;
    S.full = function(){ return !left; };
    S.all = function(){ open_ = true; fails = 0; if(timer){ clearTimeout(timer); timer = 0; } return need(0, size, true).then(function(){ return buf; }); };
    S.ahead = function(a, z){ near = [Math.max(0, Math.floor(a / BL)), Math.min(nb, Math.ceil(z / BL))]; pump(); };   /* the part of the file around the page being read */
    S.wake = function(){ open_ = true; dead = dead === 'net' ? '' : dead; fails = 0; if(timer){ clearTimeout(timer); timer = 0; } pump(); };
    S.sleep = function(){ open_ = false; near = [0, 0]; waits = waits.filter(function(x){ return x.once; }); S.onwait = null; };
    /* what pdf.js needs to read a file that is not here completely */
    S.task = function(lib){
      var t = new lib.PDFDataRangeTransport(size, null), off = false; t.abort = function(){ off = true; };
      t.requestDataRange = function(a, z){ S.need(a, z).then(function(){ if(!off) try{ t.onDataRange(a, buf.slice(a, z)); }catch(e){} }, function(){}); };
      return lib.getDocument({ range: t, rangeChunkSize: 65536, disableAutoFetch: true, disableStream: true });
    };
    if(!left) setTimeout(settle, 0);
    return S;
  }
  /* the point of the page under (cx, cy) stays under it when the pages change size */
  function anchor(stage, els, p, cx, cy){
    var s = stage.getBoundingClientRect(), x = s.left + cx, y = s.top + cy, i = p || 1;
    while(i > 1 && els[i].getBoundingClientRect().top > y) i--; while(i < els.length - 1 && els[i].getBoundingClientRect().bottom < y) i++;
    var r = els[i].getBoundingClientRect(); return { i: i, fx: (x - r.left) / Math.max(1, r.width), fy: (y - r.top) / Math.max(1, r.height), cx: cx, cy: cy };
  }
  function restore(stage, els, a){ var s = stage.getBoundingClientRect(), r = els[a.i].getBoundingClientRect(); stage.scrollTop += r.top + a.fy * r.height - s.top - a.cy; stage.scrollLeft += r.left + a.fx * r.width - s.left - a.cx; }
  /* two fingers = zoom, two quick taps = bigger / fit again   g: { on(), zoom(), set(z, cx, cy) } */
  function fingers(stage, pages, g){
    var d0 = 0, z0 = 1, k = 1, cx = 0, cy = 0, tap = 0, tx = 0, ty = 0, moved = false;
    var dist = function(e){ var a = e.touches[0], b = e.touches[1]; return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); };
    stage.addEventListener('touchstart', function(e){
      if(e.touches.length === 2 && g.on()){ var s = stage.getBoundingClientRect(); d0 = dist(e); z0 = g.zoom(); k = 1; cx = (e.touches[0].clientX + e.touches[1].clientX) / 2 - s.left; cy = (e.touches[0].clientY + e.touches[1].clientY) / 2 - s.top; var p = pages.getBoundingClientRect(); pages.style.transformOrigin = (s.left + cx - p.left) + 'px ' + (s.top + cy - p.top) + 'px'; tap = 0; }
      else if(e.touches.length === 1){ moved = false; tx = e.touches[0].clientX; ty = e.touches[0].clientY; }
    }, { passive: true });
    stage.addEventListener('touchmove', function(e){
      if(e.touches.length === 1 && Math.hypot(e.touches[0].clientX - tx, e.touches[0].clientY - ty) > 12) moved = true;
      if(!d0 || e.touches.length !== 2) return; if(e.cancelable) e.preventDefault(); k = Math.max(0.5 / z0, Math.min(4 / z0, dist(e) / d0)); pages.style.transform = 'scale(' + k + ')';
    }, { passive: false });
    var end = function(e){
      if(d0){ if(e.touches.length < 2){ d0 = 0; pages.style.transform = ''; pages.style.transformOrigin = ''; moved = true; if(Math.abs(k - 1) > 0.03) g.set(z0 * k, cx, cy); } return; }
      if(e.type !== 'touchend' || moved || e.touches.length || !g.on()) return; var n = Date.now(), t = e.changedTouches[0];
      if(n - tap < 320){ tap = 0; var s = stage.getBoundingClientRect(); g.set(g.zoom() > 1.05 ? 1 : 2, t.clientX - s.left, t.clientY - s.top); } else tap = n;
    };
    stage.addEventListener('touchend', end, { passive: true }); stage.addEventListener('touchcancel', end, { passive: true });
  }
  /* sharpness for one page: as sharp as the screen, but never so large that a phone runs out of memory */
  function sharp(wd, ht){ return Math.min(Math.min(w.devicePixelRatio || 1, 2), Math.sqrt(7e6 / Math.max(1, wd * ht))); }
  w.HLDocSrc = { open: open, anchor: anchor, restore: restore, fingers: fingers, sharp: sharp, b64: b64 };
})(window);
