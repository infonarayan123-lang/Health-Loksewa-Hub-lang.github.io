/* PREMIUM CONTROL (owner): payment switches, what is free and what is payable, plans and prices, free trial and free days. The same file in the app and in the website Admin.
   o: api(payload) -> Promise; confirm(text) -> Promise(bool); toast(text, bad); go(where) optional: 'docs' (Library documents), 'pay' (where students pay) */
window.HLPremCtl = function(host, o){
  'use strict';
  function el(t, c, x){ var e = document.createElement(t); if(c) e.className = c; if(x != null) e.textContent = x; return e; }
  if(!document.getElementById('pctCss')){ var st = el('style'); st.id = 'pctCss'; st.textContent = '.pct{--pc-line:rgba(128,140,160,.35);display:grid;grid-template-columns:minmax(0,1fr);gap:14px;color:var(--t-ink);font-size:14px;line-height:1.5;text-align:left}.pct p,.pct h4{margin:0}.pct h4{font-size:16px;color:var(--t-ink)}.pct .pc-sub{color:var(--t-sub);font-size:13px}.pct .pc-card{display:grid;grid-template-columns:minmax(0,1fr);gap:4px;padding:16px;border-radius:14px;background:var(--t-plain);border:1px solid var(--pc-line)}.pct .pc-row{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:12px 0;border-top:1px solid var(--pc-line)}.pct .pc-row>div:first-child{min-width:0;flex:1 1 auto}.pct .pc-row b{display:block;font-weight:650}.pct .pc-in{padding-left:16px}.pct .pc-dim{opacity:.55}.pct button{font:inherit;font-weight:650;margin:0;width:auto;min-height:42px;padding:8px 16px;border-radius:12px;border:1px solid rgba(128,140,160,.45);background:transparent;color:var(--t-ink);cursor:pointer}.pct button.pc-go{background:#0F766E;border-color:#0F766E;color:#fff}.pct button:disabled{opacity:.55;cursor:default}.pct button.pc-sw{flex:none;position:relative;width:52px;min-height:30px;height:30px;padding:0;border-radius:15px;background:rgba(128,140,160,.45);border:0;transition:background .15s}.pct button.pc-sw::after{content:"";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:transform .15s}.pct button.pc-sw[aria-checked=true]{background:#0F766E}.pct button.pc-sw[aria-checked=true]::after{transform:translateX(22px)}.pct .pc-seg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px}.pct .pc-seg button{min-height:40px;padding:6px 8px;font-size:13px}.pct .pc-seg button[aria-pressed=true]{background:#0F766E;border-color:#0F766E;color:#fff}.pct .pc-f{display:grid;gap:8px;padding:12px 0;border-top:1px solid var(--pc-line)}.pct .pc-n{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:13.5px}.pct input,.pct textarea{box-sizing:border-box;min-height:42px;margin:0;padding:8px 10px;border-radius:10px;border:1px solid rgba(128,140,160,.5);background:transparent;color:var(--t-ink);font:inherit;font-weight:500;width:100%}.pct input.pc-num{width:84px;text-align:center}.pct input[type=date]{width:auto;max-width:100%}body:not(.light-mode) .hlov-box .pct input{color-scheme:dark}.pct input[type=number]{-moz-appearance:textfield;appearance:textfield}.pct input::-webkit-inner-spin-button,.pct input::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}.pct label.pc-l{display:grid;gap:4px;font-weight:650;font-size:13px;min-width:0}.pct .pc-g{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,120px),1fr))}.pct .pc-r{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.pct .pc-warn{padding:10px 12px;border-radius:10px;border:1px solid #D97706;color:var(--t-ink);font-size:13.5px}.pct .pc-ln{display:flex;justify-content:space-between;gap:14px;padding:7px 0;border-top:1px solid var(--pc-line)}.pct .pc-ln span{color:var(--t-sub);flex:none;max-width:45%}.pct .pc-ln b{font-weight:650;text-align:right;min-width:0;overflow-wrap:anywhere}.pct .pc-save{position:sticky;bottom:var(--pc-bottom,0px);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px;padding:10px 12px;box-shadow:0 -4px 14px rgba(0,0,0,.18);border-radius:14px;background:var(--t-plain);border:1px solid var(--pc-line);z-index:2}.pct button:focus-visible,.pct input:focus-visible,.pct textarea:focus-visible{outline:3px solid rgba(20,184,166,.55);outline-offset:2px}@media (max-width:420px){.pct .pc-card{padding:14px 12px}.pct .pc-seg button{font-size:12.5px;padding:6px 4px}}@media (prefers-reduced-motion:reduce){.pct *{transition:none!important}}'; document.head.appendChild(st); }
  var box = el('div', 'pct'), S = null, W = null; host.textContent = ''; host.appendChild(box);
  var copy = function(x){ return JSON.parse(JSON.stringify(x)); };
  var err = function(d){ return d && d.message ? d.message : d && d.error === 'notAdmin' ? 'Only the owner can use this page.' : d && d.error === 'auth' ? 'Please sign in again.' : d && d.error === 'locked' ? 'The Admin lock is on. Turn it off in Security center first.' : d && d.error === 'invalid' ? 'This needs the newest backend (v165). Please install it first.' : 'Could not reach the server. Please try again.'; };
  function pick(d){ return { control: copy(d.control), access: copy(d.access), trialHours: d.trialHours, free: copy(d.free), practice: copy(d.practice), plans: copy(d.plans) }; }
  function load(){ box.textContent = ''; box.appendChild(el('p', 'pc-sub', 'Loading…')); o.api({ action: 'adminPremiumControl', mode: 'read' }).then(got, function(){ got(null); }); }
  function got(d){
    if(!d || !d.ok || !d.control){ box.textContent = ''; box.appendChild(el('p', null, err(d))); var b = el('button', null, 'Try again'); b.type = 'button'; b.addEventListener('click', load); box.appendChild(b); return; }
    S = d; W = pick(d); draw();
  }
  function eff(p){ var f = W.control.offer; return f && f.on && f.pct > Number(p.off || 0) ? Math.round(Number(p.base || 0) * (1 - f.pct / 100)) : fin(p); }   /* the price while the offer runs */
  function offerEnds(f){ return [f.until ? 'until ' + nice(f.until) : '', f.max ? 'for the first ' + f.max + (Number(f.max) === 1 ? ' student' : ' students') : ''].filter(Boolean).join(', '); }
  function dirty(){ return JSON.stringify(W) !== JSON.stringify(pick(S)); }
  function sw(on, name, f, off){ var b = el('button', 'pc-sw'); b.type = 'button'; b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', on ? 'true' : 'false'); b.setAttribute('aria-label', name); b.disabled = !!off; b.addEventListener('click', function(){ f(!on); draw(name); }); return b; }
  function row(p, name, note, on, f, cls, off){ var r = el('div', 'pc-row' + (cls ? ' ' + cls : '') + (off ? ' pc-dim' : '')), d = el('div'); d.appendChild(el('b', null, name)); if(note) d.appendChild(el('span', 'pc-sub', note)); r.appendChild(d); r.appendChild(sw(on, name, f, off)); p.appendChild(r); }
  function card(t, note){ var c = el('section', 'pc-card'); c.appendChild(el('h4', null, t)); if(note){ var n = el('p', 'pc-sub', note); n.style.marginBottom = '8px'; c.appendChild(n); } box.appendChild(c); return c; }
  function num(v, name, lo, hi, f){ var i = el('input', 'pc-num'); i.type = 'number'; i.inputMode = 'numeric'; i.min = lo; i.max = hi; i.step = 1; i.value = v; i.setAttribute('aria-label', name); i.addEventListener('input', function(){ f(i.value.trim() === '' ? '' : Number(i.value)); foot(); }); return i; }
  function say(p, parts){ var n = el('div', 'pc-n'); parts.forEach(function(x){ n.appendChild(typeof x === 'string' ? el('span', null, x) : x); }); p.appendChild(n); }
  function feature(p, name, note, now, opts, f, detail){
    var r = el('div', 'pc-f'), d = el('div'); d.appendChild(el('b', null, name)); if(note){ var s = el('div', 'pc-sub', note); d.appendChild(s); } r.appendChild(d);
    var g = el('div', 'pc-seg'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', name);
    opts.forEach(function(x){ var b = el('button', null, x[1]); b.type = 'button'; b.setAttribute('aria-pressed', now === x[0] ? 'true' : 'false'); b.addEventListener('click', function(){ f(x[0]); draw(name + x[0]); }); b.dataset.k = name + x[0]; g.appendChild(b); }); r.appendChild(g);
    if(detail) detail(r); p.appendChild(r);
  }
  var fin = function(p){ return Math.round(Number(p.base || 0) * (1 - Number(p.off || 0) / 100)); }, rs = function(n){ return 'Rs ' + Number(n || 0).toLocaleString('en-IN'); };
  var today = function(n){ return new Date(Date.now() + 20700000 + (n || 0) * 86400000).toISOString().slice(0, 10); };
  var nice = function(d){ return new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); };
  var THREE = [['free', 'Free'], ['limit', 'Free, with a limit'], ['premium', 'Premium only']], TWO = [['free', 'Free'], ['premium', 'Premium only']];
  function hoursText(h){ var d = Math.floor(h / 24), r = h % 24; return (d ? d + (d === 1 ? ' day' : ' days') : '') + (d && r ? ' ' : '') + (r || !d ? r + (r === 1 ? ' hour' : ' hours') : ''); }
  function warnings(){
    var c = W.control, t = S.typed, out = [], NM = { esewa: 'eSewa', khalti: 'Khalti', qr: 'QR', bank: 'Bank', cash: 'Cash' }, can = function(k){ return c[k] && t[k] && (k === 'cash' ? c.offline : k === 'bank' ? c.online || c.offline : c.online); };
    var man = Object.keys(NM).some(can), au = c.auto && c.online && (S.auto.esewa || S.auto.khalti);
    if(c.pay && !man && !au) out.push('Students cannot pay in any way now. Type your eSewa ID, bank or cash place in "Where students pay", or turn one way on.');
    if(!W.plans.some(function(p){ return p.show; })) out.push('No plan is shown. Students cannot buy Premium until you show one.');
    if(c.freeUntil && c.freeUntil >= today()) out.push('Premium is free for everybody until ' + nice(c.freeUntil) + '. Nobody needs to buy a plan before that.');
    if(c.pay && c.sets === 'free' && c.rapid === 'free' && c.mock === 'free' && c.past === 'free') out.push('Sets, Rapid Fire, Mock Tests and past papers are all free. Students will have little reason to buy Premium.');
    var of = c.offer; if(of && of.on && !of.until && !of.max) out.push('Choose when the offer ends: a last day, a number of students, or both.');
    if(of && of.on && S.control.offer && S.control.offer.on && !S.offerRuns && !dirty()) out.push('The offer is finished now. Students see the normal price. Turn it off, or give it a new end.');
    var pr = W.practice.sets; if(c.sets === 'limit' && W.access.freeSets > 0 && pr.premium && (!pr.free || pr.free.n / pr.free.hours > pr.premium.n / pr.premium.hours)) out.push('A free student can open more sets than a Premium student.');
    return out;
  }
  function summary(){
    var c = W.control, a = W.access, f = W.free, p = W.practice, lim = function(r, w){ return r ? r.n + ' ' + w + ' every ' + r.hours + (r.hours === 1 ? ' hour' : ' hours') : 'no limit'; }, m = function(k, t){ return c[k] === 'free' ? 'Free, no limit' : c[k] === 'premium' ? 'Premium only' : t; };
    return [['Sets', m('sets', 'Sets 1 to ' + a.freeSets + ' of each subject, ' + lim(p.sets.free, p.sets.free && p.sets.free.n === 1 ? 'set' : 'sets'))], ['Rapid Fire', m('rapid', lim(p.rapid.free, p.rapid.free && p.rapid.free.n === 1 ? 'round' : 'rounds'))], ['Mock Tests', m('mock', f.mockFree + ' at the start, then ' + f.mockWeekly + ' every week')], ['Past papers', m('past', f.pastFree + ' papers')], ['Revision Mode', m('revision', 'free for ' + a.revisionDays + ' days')], ['Live Class', a.liveClassPremium ? 'Premium only' : 'Free'], ['Recorded classes', a.recordedPremium ? 'Premium only' : 'Free'], ['Question sets as a PDF file', !c.setPdf ? 'Off' : a.setPdfPremium ? 'Premium only' : 'Free'], ['Plans on sale', !c.pay ? 'closed' : W.plans.filter(function(x){ return x.show; }).map(function(x){ return x.label + ' ' + rs(eff(x)); }).join(', ') || 'none']].concat(c.offer && c.offer.on ? [['Limited offer', (c.offer.pct || 0) + '% off ' + offerEnds(c.offer)]] : []);
  }
  function changes(){
    var a = pick(S), out = [], N = { pay: 'Take payments', online: 'Online payment', offline: 'Offline payment', auto: 'Automatic payment', docs: 'Sell separate documents', esewa: 'eSewa', khalti: 'Khalti', qr: 'QR', bank: 'Bank', cash: 'Cash', sets: 'Sets', rapid: 'Rapid Fire', mock: 'Mock Tests', past: 'Past papers', revision: 'Revision Mode', closedMsg: 'Message when closed', setPdf: 'Question sets as a PDF file', freeUntil: 'Free for everybody until', freeFirst: 'Free documents first in the Library', offlineDays: 'Days without internet' }, w = { free: 'Free', limit: 'Free, with a limit', premium: 'Premium only' };
    Object.keys(N).forEach(function(k){ var x = W.control[k]; if(x !== a.control[k]) out.push(N[k] + ': ' + (x === true ? 'On' : x === false ? 'Off' : w[x] || x || 'none')); });
    [['liveClassPremium', 'Live Class'], ['recordedPremium', 'Recorded classes'], ['setPdfPremium', 'Set PDF']].forEach(function(x){ if(W.access[x[0]] !== a.access[x[0]]) out.push(x[1] + ': ' + (W.access[x[0]] ? 'Premium only' : 'Free')); });
    if(JSON.stringify(W.control.offer) !== JSON.stringify(a.control.offer)) out.push(W.control.offer.on ? 'Limited offer: ' + (W.control.offer.pct || 0) + '% off ' + (offerEnds(W.control.offer) || '(no end chosen)') : 'Limited offer: Off');
    if(W.trialHours !== a.trialHours) out.push('Free trial: ' + hoursText(W.trialHours));
    if([W.access.freeSets, W.access.revisionDays, W.free, W.practice].map(function(x){ return JSON.stringify(x); }).join() !== [a.access.freeSets, a.access.revisionDays, a.free, a.practice].map(function(x){ return JSON.stringify(x); }).join()) out.push('The numbers of the free limits');
    if(JSON.stringify(W.plans) !== JSON.stringify(a.plans)) out.push('Plans: ' + (W.plans.map(function(p){ return p.label + ' ' + rs(fin(p)) + (p.show ? '' : ' (hidden)'); }).join(', ') || 'none'));
    return out;
  }
  var ft = null;
  function foot(){
    if(!ft) return; ft.textContent = ''; var d = dirty(), r = el('div', 'pc-r'), s = el('button', 'pc-go', 'Save'), u = el('button', null, 'Undo'); s.type = u.type = 'button'; s.disabled = u.disabled = !d;
    ft.appendChild(el('span', 'pc-sub', d ? 'Not saved yet' : 'All saved')); r.appendChild(s); r.appendChild(u); ft.appendChild(r);
    u.addEventListener('click', function(){ W = pick(S); draw(); });
    s.addEventListener('click', function(){
      Promise.resolve(o.confirm('Save these changes?\n\n' + changes().map(function(x){ return '- ' + x; }).join('\n'))).then(function(y){
        if(!y) return; s.disabled = u.disabled = true; s.textContent = 'Saving…';
        var back = function(z){ s.disabled = u.disabled = false; s.textContent = 'Save'; o.toast(err(z), true); };
        o.api({ action: 'adminPremiumControl', mode: 'save', control: W.control, access: W.access, plans: W.plans, plansWas: S.plans, numbers: { freeSets: W.access.freeSets, revisionDays: W.access.revisionDays, trialHours: W.trialHours, mockFree: W.free.mockFree, mockWeekly: W.free.mockWeekly, pastFree: W.free.pastFree, practice: W.practice } }).then(function(z){ if(z && z.ok && z.control){ S = z; W = pick(z); draw(); o.toast('Saved. The server uses it within a minute.'); if(o.saved) o.saved(z); } else back(z); }, function(){ back(null); });
      });
    });
    var wb = box.querySelector('.pc-out'); if(wb) out(wb);
  }
  function out(p){ p.textContent = ''; warnings().forEach(function(x){ var w = el('p', 'pc-warn', x); w.style.marginBottom = '6px'; p.appendChild(w); }); summary().forEach(function(x){ var l = el('div', 'pc-ln'); l.appendChild(el('span', null, x[0])); l.appendChild(el('b', null, x[1])); p.appendChild(l); }); }
  function draw(focus){
    var c = W.control, A = W.access, P = W.practice, F = W.free, t = S.typed; box.textContent = '';
    /* 1 */
    var c1 = card('1. Payments: on or off', 'Off hides it from students at once. Your saved details are kept.');
    row(c1, 'Take payments', c.pay ? 'Students can buy.' : 'Closed. Students see your message.', c.pay, function(v){ c.pay = v; });
    if(!c.pay){ var ml = el('label', 'pc-l', 'Message for students while it is closed'), mt = el('textarea'); mt.rows = 2; mt.maxLength = 300; mt.value = c.closedMsg; mt.placeholder = 'For example: Payments open again on Sunday.'; mt.addEventListener('input', function(){ c.closedMsg = mt.value; foot(); }); ml.appendChild(mt); ml.style.paddingBottom = '10px'; c1.appendChild(ml); }
    var no = !c.pay, ty = function(k){ return t[k] ? '' : 'Not shown yet: no details typed.'; };
    row(c1, 'Online', 'The student pays from the phone.', c.online, function(v){ c.online = v; }, '', no);
    row(c1, 'eSewa', ty('esewa'), c.esewa, function(v){ c.esewa = v; }, 'pc-in', no || !c.online);
    row(c1, 'Khalti', ty('khalti'), c.khalti, function(v){ c.khalti = v; }, 'pc-in', no || !c.online);
    row(c1, 'QR code', ty('qr'), c.qr, function(v){ c.qr = v; }, 'pc-in', no || !c.online);
    row(c1, 'Automatic', S.auto.esewa || S.auto.khalti ? 'Opens Premium by itself after the payment.' : 'Works after eSewa or Khalti approves you as a merchant.', c.auto, function(v){ c.auto = v; }, 'pc-in', no || !c.online);
    row(c1, 'Offline', 'The student pays by hand.', c.offline, function(v){ c.offline = v; }, '', no);
    row(c1, 'Cash', ty('cash'), c.cash, function(v){ c.cash = v; }, 'pc-in', no || !c.offline);
    row(c1, 'Bank transfer or deposit', ty('bank') || 'Shown in Online and in Offline.', c.bank, function(v){ c.bank = v; }, '', no || (!c.online && !c.offline));
    row(c1, 'Sell "Paid separately" documents', 'Off: nobody can buy them now. Students who already paid keep them.', c.docs, function(v){ c.docs = v; }, '', no);
    if(o.go){ var g1 = el('button', null, 'Type where students pay'); g1.type = 'button'; g1.style.marginTop = '8px'; g1.style.justifySelf = 'start'; g1.addEventListener('click', function(){ o.go('pay'); }); c1.appendChild(g1); }
    /* 2 */
    var c2 = card('2. What is free, what is payable', 'This is for students without Premium. "Premium only" makes it payable.');
    var lim = function(kind, w){ return function(r){ if(c[kind] !== 'limit') return; var q = P[kind].free; if(kind === 'sets') say(r, ['Free sets in each subject:', num(A.freeSets, 'Free sets in each subject', 0, 20, function(v){ A.freeSets = v; })]); if(!q){ var aw = el('button', null, 'Add a waiting time'); aw.type = 'button'; aw.addEventListener('click', function(){ P[kind].free = { n: kind === 'sets' ? 1 : 2, hours: 24 }; draw(); }); say(r, ['No waiting time now.', aw]); return; } say(r, [w.charAt(0).toUpperCase() + w.slice(1) + ':', num(q.n, 'How many ' + w, 1, 50, function(v){ q.n = v; }), 'then wait', num(q.hours, 'Hours to wait', 1, 48, function(v){ q.hours = v; }), 'hours']); }; };
    var mode = function(k){ return function(v){ c[k] = v; }; };
    feature(c2, 'Subject-wise sets', '', c.sets, THREE, mode('sets'), lim('sets', 'sets'));
    feature(c2, 'Rapid Fire', 'A student\'s own mistakes are always free.', c.rapid, THREE, mode('rapid'), lim('rapid', 'rounds'));
    feature(c2, 'Mock Tests', '', c.mock, THREE, mode('mock'), function(r){ if(c.mock === 'limit') say(r, [num(F.mockFree, 'Free Mock Tests at the start', 0, 50, function(v){ F.mockFree = v; }), 'at the start, then', num(F.mockWeekly, 'Free Mock Tests every week', 0, 20, function(v){ F.mockWeekly = v; }), 'every week']); });
    feature(c2, 'Past question papers', '', c.past, THREE, mode('past'), function(r){ if(c.past === 'limit') say(r, [num(F.pastFree, 'Free past papers', 0, 50, function(v){ F.pastFree = v; }), 'papers in all']); });
    feature(c2, 'Revision Mode', '', c.revision, THREE, mode('revision'), function(r){ if(c.revision === 'limit') say(r, ['First', num(A.revisionDays, 'Revision Mode free days', 0, 365, function(v){ A.revisionDays = v; }), 'days after sign-up']); });
    [['liveClassPremium', 'Live Class'], ['recordedPremium', 'Recorded classes']].forEach(function(x){ feature(c2, x[1], '', A[x[0]] ? 'premium' : 'free', TWO, function(v){ A[x[0]] = v === 'premium'; }); });
    feature(c2, 'Question sets as a PDF file', 'Off: students practise only inside the app.', !c.setPdf ? 'off' : A.setPdfPremium ? 'premium' : 'free', [['off', 'Off'], ['free', 'Free'], ['premium', 'Premium only']], function(v){ c.setPdf = v !== 'off'; if(c.setPdf) A.setPdfPremium = v === 'premium'; });
    if(typeof c.freeFirst === 'boolean') row(c2, 'Free documents first in the Library', c.freeFirst ? 'Order: free, then Premium, then paid separately. Newest first inside each.' : 'Off: all documents together, newest first.', c.freeFirst, function(v){ c.freeFirst = v; });
    if(c.offlineDays !== undefined){ var od1 = el('div', 'pc-f'); od1.appendChild(el('b', null, 'Saved material without internet')); say(od1, ['A Premium student must connect once in', num(c.offlineDays, 'Days without internet', 1, 30, function(v){ c.offlineDays = v; }), 'days']); od1.appendChild(el('span', 'pc-sub', 'If the student does not connect, the saved Premium material closes. It opens again after connecting.')); c2.appendChild(od1); }
    var it = el('div', 'pc-f'); it.appendChild(el('b', null, 'One document, note or special set')); it.appendChild(el('span', 'pc-sub', 'Choose Free, Included in Premium or Paid separately when you add or edit that item.')); if(o.go){ var g2 = el('button', null, 'Open the documents'); g2.type = 'button'; g2.style.justifySelf = 'start'; g2.addEventListener('click', function(){ o.go('docs'); }); it.appendChild(g2); } c2.appendChild(it);
    /* 3 */
    var c3 = card('3. Plans and prices', 'The price is for one exam. A change is for new buyers only.');
    W.plans.forEach(function(p, i){
      var r = el('div', 'pc-f' + (p.show ? '' : ' pc-dim')), h = el('div', 'pc-r'), nm = el('b', null, (p.label || 'New plan') + ': ' + rs(fin(p))); h.style.justifyContent = 'space-between'; h.appendChild(nm); var hs = el('div', 'pc-r'); hs.appendChild(el('span', 'pc-sub', p.show ? 'On sale' : 'Hidden')); hs.appendChild(sw(p.show, 'Sell plan ' + (i + 1), function(v){ p.show = v; })); h.appendChild(hs); r.appendChild(h);
      var g = el('div', 'pc-g'), f = function(l, k, type, max){ var L = el('label', 'pc-l', l), x = el('input'); x.type = type; x.value = p[k]; if(type === 'number'){ x.inputMode = 'numeric'; x.min = k === 'off' ? 0 : 1; x.max = max; x.step = 1; } else x.maxLength = max; x.addEventListener('input', function(){ p[k] = type === 'number' ? (x.value.trim() === '' ? '' : Number(x.value)) : x.value; nm.textContent = (p.label || 'New plan') + ': ' + rs(fin(p)); foot(); }); L.appendChild(x); g.appendChild(L); };
      f('Name', 'label', 'text', 60); f('Months', 'months', 'number', 24); f('Price (Rs)', 'base', 'number', 200000); f('Discount %', 'off', 'number', 90); r.appendChild(g);
      var d = el('button', null, 'Delete this plan'); d.type = 'button'; d.style.justifySelf = 'start'; d.addEventListener('click', function(){ W.plans.splice(i, 1); draw(); }); r.appendChild(d); c3.appendChild(r);
    });
    var ad = el('button', null, 'Add a plan'); ad.type = 'button'; ad.style.justifySelf = 'start'; ad.style.marginTop = '8px'; ad.disabled = W.plans.length >= 12; ad.addEventListener('click', function(){ W.plans.push({ row: 0, label: '', months: 1, base: '', off: 0, show: true }); draw(); var q = box.querySelectorAll('.pc-g'); if(q.length) q[q.length - 1].querySelector('input').focus(); }); c3.appendChild(ad);
    /* limited offer */
    if(c.offer){
      var f0 = c.offer, was = S.control.offer || {}, c6 = card('4. Limited offer', 'A discount on every plan for a short time, or for the first students. It ends by itself.');
      row(c6, 'Offer', !f0.on ? 'Off. Students see the normal price.' : was.on ? (S.offerRuns ? 'Running now. ' : 'Finished. ') + S.offerUsed + (S.offerUsed === 1 ? ' student has' : ' students have') + ' bought in this offer.' : 'Starts when you press Save.', f0.on, function(v){ f0.on = v; if(v && !f0.pct){ f0.pct = 60; } if(v && !f0.until && !f0.max) f0.max = 100; });
      if(f0.on){
        var b1 = el('div', 'pc-f'); b1.appendChild(el('b', null, 'Discount')); say(b1, [num(f0.pct || '', 'Offer discount in percent', 1, 90, function(v){ f0.pct = v; prices(); }), '% off the full price']); c6.appendChild(b1);
        var b2 = el('div', 'pc-f'); b2.appendChild(el('b', null, 'When does it end?')); b2.appendChild(el('span', 'pc-sub', 'Use one or both. With both, it ends at whichever comes first.'));
        var od = el('input'); od.type = 'date'; od.min = today(); od.max = today(365); od.value = f0.until; od.setAttribute('aria-label', 'Last day of the offer'); od.addEventListener('change', function(){ f0.until = od.value; foot(); }); var cx = el('button', null, 'No date'); cx.type = 'button'; cx.addEventListener('click', function(){ f0.until = ''; draw(); }); say(b2, f0.until ? ['Last day', od, cx] : ['Last day', od]);
        say(b2, ['First', num(f0.max || '', 'How many students get the offer', 1, 100000, function(v){ f0.max = v === '' ? 0 : v; }), 'students (empty = no number)']); c6.appendChild(b2);
        var b3 = el('div', 'pc-f'); b3.appendChild(el('b', null, 'Name of the offer (you may leave it empty)')); var g3 = el('div', 'pc-g'); [['ne', 'In Nepali', 'नयाँ वर्षको छुट'], ['en', 'In English', 'New Year offer']].forEach(function(x){ var L = el('label', 'pc-l', x[1]), i = el('input'); i.type = 'text'; i.maxLength = 80; i.value = f0[x[0]] || ''; i.placeholder = x[2]; i.addEventListener('input', function(){ f0[x[0]] = i.value; foot(); }); L.appendChild(i); g3.appendChild(L); }); b3.appendChild(g3); c6.appendChild(b3);
        var b4 = el('div', 'pc-f'); b4.appendChild(el('b', null, 'What students pay')); var pl = el('div'); b4.appendChild(pl); b4.appendChild(el('span', 'pc-sub', 'The bigger discount is used: this offer or the plan\'s own discount. The discount for several exams waits while the offer runs. A student who saw the offer price can still pay it for 2 hours, so 1 or 2 more students than your number may get it.')); c6.appendChild(b4);
        var prices = function(){ pl.textContent = ''; W.plans.filter(function(x){ return x.show; }).forEach(function(x){ var l = el('div', 'pc-ln'); l.appendChild(el('span', null, x.label || 'New plan')); var v = el('b'); if(eff(x) < Number(x.base)){ var o1 = el('s', 'pc-sub', rs(x.base)); v.appendChild(o1); v.appendChild(document.createTextNode('  ')); } v.appendChild(document.createTextNode(rs(eff(x)))); l.appendChild(v); pl.appendChild(l); }); }; prices();
      }
    }
    /* 4 */
    var c4 = card('5. Free trial and free days');
    var tr = el('div', 'pc-f'); tr.appendChild(el('b', null, 'Free trial for a new student')); var D = Math.floor(W.trialHours / 24), H = W.trialHours % 24, tset = function(){ W.trialHours = (Number(D) || 0) * 24 + (Number(H) || 0); }; say(tr, [num(D, 'Trial days', 0, 30, function(v){ D = v; tset(); }), 'days', num(H, 'Trial hours', 0, 23, function(v){ H = v; tset(); }), 'hours']); c4.appendChild(tr);
    var fr = el('div', 'pc-f'), on = !!c.freeUntil, fh = el('div', 'pc-row'); fh.style.cssText = 'border:0;padding:0'; var fd = el('div'); fd.appendChild(el('b', null, 'Open Premium free for everybody')); fd.appendChild(el('span', 'pc-sub', 'For a festival or an exam week. It closes by itself at midnight. "Paid separately" documents and AI limits do not change.')); fh.appendChild(fd); fh.appendChild(sw(on, 'Open Premium free for everybody', function(v){ c.freeUntil = v ? today(2) : ''; })); fr.appendChild(fh);
    if(on){ var di = el('input'); di.type = 'date'; di.min = today(); di.max = today(90); di.value = c.freeUntil; di.setAttribute('aria-label', 'Last free day'); di.addEventListener('change', function(){ c.freeUntil = di.value; foot(); }); say(fr, ['Last free day', di]); } c4.appendChild(fr);
    /* 5 */
    var c5 = card('6. Check: what a student without Premium gets'), ob = el('div', 'pc-out'); c5.appendChild(ob); out(ob);
    ft = el('div', 'pc-save'); box.appendChild(ft); foot();
    if(focus){ var fb = Array.prototype.filter.call(box.querySelectorAll('button'), function(b){ return b.getAttribute('aria-label') === focus && b.getAttribute('role') === 'switch' || b.dataset.k === focus; })[0]; if(fb) try{ fb.focus({ preventScroll: true }); }catch(e){} }
  }
  load(); return { reload: load, dirty: function(){ return !!S && dirty(); } };
};
