/* PAYMENT DESK (owner): "Payments to check" and "Where students pay". The same file in the app and in the website Admin.
   o: api(payload), el-free; ticks(input) = the exam tick boxes; upload(file) -> Promise(url); confirm(text) -> Promise(bool); toast(text, bad); owner = may change where students pay */
window.HLPayDesk = function(host, o){
  'use strict';
  var Q = 'QR picture (your own scan code)', SEC = [
    ['Your WhatsApp and Viber', 'Students send the payment screenshot and their username here.', [['wa', 'WhatsApp number', '98XXXXXXXX'], ['vb', 'Viber number', '98XXXXXXXX']]],
    ['eSewa', '', [['esewa_id', 'eSewa ID (mobile number or email)'], ['esewa_name', 'Name on that eSewa account'], ['esewa_qr', Q]]],
    ['Khalti', '', [['khalti_id', 'Khalti ID (mobile number)'], ['khalti_name', 'Name on that Khalti account'], ['khalti_qr', Q]]],
    ['Bank', '', [['bank_name', 'Bank name'], ['bank_branch', 'Branch'], ['bank_account', 'Account number'], ['bank_holder', 'Account name'], ['bank_qr', Q]]],
    ['Another QR (for example Fonepay)', '', [['qr_label', 'Name of the QR'], ['qr', Q]]],
    ['Cash', '', [['cash', 'Where, when and to whom. Empty = no cash']]],
    ['Messages to students', 'Empty = our standard words. You can write {username}, {amount} and {request}; the app fills them in.', [['warn_ne', 'Things to check before paying (Nepali), one point per line', 'warn'], ['warn', 'Things to check before paying (English), one point per line', 'warn'], ['after_ne', 'After paying: what to send (Nepali)', 'after'], ['after', 'After paying: what to send (English)', 'after'], ['note', 'One short note, for example how fast you check']]],
    ['Discounts and other information', '', [['combo2', 'Discount % when a student buys 2 exams (0 to 90)'], ['combo3', 'Discount % for 3 or more exams (0 to 90)'], ['group', 'For groups and colleges'], ['refund', 'Refund rule in your own words'], ['video', 'YouTube link: how to pay']]]
  ], LONG = /^(cash|note|group|refund|warn|warn_ne|after|after_ne)$/, PIC = /^(qr|esewa_qr|khalti_qr|bank_qr)$/;
  function el(t, c, x){ var e = document.createElement(t); if(c) e.className = c; if(x != null) e.textContent = x; return e; }
  if(!document.getElementById('pdkCss')){ var st = el('style'); st.id = 'pdkCss'; st.textContent = '.pdk{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;color:var(--t-ink);font-size:14px;line-height:1.5}.pdk h4{margin:8px 0 0;font-size:16px;color:var(--t-ink)}.pdk p{margin:0}.pdk .px-sub{color:var(--t-sub);font-size:13px}.pdk .px-it{display:grid;gap:8px;padding:14px;border-radius:12px;background:var(--t-plain);border:1px solid rgba(128,140,160,.35);overflow-wrap:anywhere}.pdk .px-r{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.pdk button{font:inherit;font-weight:650;margin:0;width:auto;min-height:42px;padding:8px 16px;border-radius:12px;border:1px solid rgba(128,140,160,.45);background:transparent;color:var(--t-ink);cursor:pointer}.pdk button.px-go{background:#0F766E;border-color:#0F766E;color:#fff}.pdk button:disabled{opacity:.6}.pdk b.px-n{font-size:17px}.pdk label.px-f{display:grid;gap:4px;font-weight:650;font-size:13px}.pdk label.px-f input,.pdk label.px-f textarea{width:100%;box-sizing:border-box;min-height:44px;padding:9px 12px;border-radius:10px;border:1px solid rgba(128,140,160,.45);background:transparent;color:var(--t-ink);font:inherit;font-weight:500;margin:0}.pdk .px-g{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))}.pdk .px-lab{font-weight:650;font-size:13px}.pdk input[type=search]{max-width:460px}.pdk img{width:160px;max-width:100%;border-radius:10px;background:#fff}.pdk summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center;justify-content:space-between;gap:12px;list-style:none}.pdk summary::-webkit-details-marker{display:none}.pdk details:not(.px-it){border:0;padding:0;margin:0;background:none;border-radius:0;box-shadow:none}.pdk details.px-it{margin:0;box-shadow:none}.pdk details>summary{padding:0;background:none;border:0}#pdkWhere{scroll-margin-top:150px}.pdk summary::after{content:"+";font-size:22px;font-weight:500;color:var(--t-sub);flex:none}.pdk details[open]>summary::after{content:"\\2212"}.pdk details.px-it{gap:0;padding:4px 14px}.pdk details.px-it[open]{padding-bottom:14px}.pdk details.px-it>.px-g{margin-top:8px}.pdk .px-ok{font-weight:700}'; document.head.appendChild(st); }
  var box = el('div', 'pdk'); host.textContent = ''; host.appendChild(box);
  var h = el('h4', null, 'Payments to check'); box.appendChild(h);
  box.appendChild(el('p', 'px-sub', 'A student paid and sent the transaction number. 1. Open your own eSewa, Khalti or bank and find the same number and amount. 2. If the money is there, press Approve: it opens for the student at once. 3. If not, press Reject and write why.'));
  var fw = el('label', 'px-f', 'Find a payment: username, name, phone or transaction number'), fq = el('input'); fq.type = 'search'; fq.autocomplete = 'off'; fw.appendChild(fq); fw.style.display = 'none'; box.appendChild(fw);
  var list = el('div'); list.style.cssText = 'display:grid;gap:10px'; box.appendChild(list);
  function find(){ var t = fq.value.toLowerCase().replace(/[^a-z0-9@.\u0900-\u097f]/g, ''); Array.prototype.forEach.call(list.querySelectorAll('article[data-f]'), function(a){ a.style.display = !t || a.dataset.f.indexOf(t) !== -1 ? '' : 'none'; }); var old = list.querySelector('details.px-old'); if(old && t) old.open = true; }
  fq.addEventListener('input', find); var key = function(q){ return [q.username, q.name, q.payer, q.phone, q.txn, q.email, q.id].join(' ').toLowerCase().replace(/[^a-z0-9@.\u0900-\u097f]/g, ''); };
  var err = function(d){ return d && d.message ? d.message : d && d.error === 'invalid' ? 'This needs the newest backend. Please install it first.' : d && d.error === 'notAdmin' ? 'Your account may not do this.' : 'Could not reach the server. Please try again.'; };
  function load(){ list.textContent = ''; list.appendChild(el('p', 'px-sub', 'Loading…')); o.api({ action: 'adminPayRequests', op: 'list' }).then(paint, function(){ paint(null); }); }
  function paint(d){
    list.textContent = ''; var again = el('button', null, 'Refresh the list'); again.type = 'button'; again.addEventListener('click', load);
    if(!d || !d.ok){ list.appendChild(el('p', null, err(d))); list.appendChild(again); return; }
    if(d.note) o.toast(d.note, true);
    h.textContent = 'Payments to check (' + d.pending + ')'; if(o.count) o.count(d.pending);
    var P = d.requests.filter(function(q){ return q.status === 'pending' || q.status === 'saving'; }), D = d.requests.filter(function(q){ return P.indexOf(q) < 0; });
    fw.style.display = d.requests.length > 2 ? '' : 'none';
    if(!P.length) list.appendChild(el('p', 'px-sub', 'No payment is waiting.'));
    P.forEach(function(q){
      var it = el('article', 'px-it'); it.dataset.f = key(q); it.appendChild(el('b', 'px-n', 'Rs ' + q.amount + ' by ' + q.method)); if(q.username) it.appendChild(el('p', null, 'Username: ' + q.username)); it.appendChild(el('p', null, 'Transaction: ' + (q.txn || 'none') + ' \u00B7 Paid by: ' + q.payer));
      it.appendChild(el('p', null, (q.kind === 'document' ? 'Document: ' + q.item : 'Premium: ' + q.item + ' for ' + q.exam))); it.appendChild(el('p', 'px-sub', (q.name ? q.name + ' \u00B7 ' : '') + q.email + ' \u00B7 ' + q.time + ' \u00B7 ' + q.id)); if(q.note) it.appendChild(el('p', 'px-sub', 'Note: ' + q.note)); if(q.phone){ var ph = el('p', 'px-sub', 'Phone: '), pa = el('a', null, q.phone); pa.href = 'https://wa.me/' + (q.phone.length === 10 ? '977' : '') + q.phone; pa.target = '_blank'; pa.rel = 'noopener noreferrer'; pa.style.color = 'inherit'; ph.appendChild(pa); it.appendChild(ph); }
      if(q.status === 'saving') it.appendChild(el('p', 'px-sub', 'This one stopped half way. Look at the student in "Students" before you do anything.'));
      var ex = null; if(q.kind !== 'document'){ var dt = el('details'), sm = el('summary', null, 'Exam: ' + q.exam + ' (change)'), w = el('div'); ex = el('input'); ex.value = q.exam; w.appendChild(ex); dt.appendChild(sm); dt.appendChild(w); it.appendChild(dt); o.ticks(ex); ex.addEventListener('change', function(){ sm.textContent = 'Exam: ' + ex.value + ' (change)'; }); }
      var r = el('div', 'px-r'), a = el('button', 'px-go', 'Approve'), b = el('button', null, 'Reject'); a.type = b.type = 'button'; r.appendChild(a); r.appendChild(b); it.appendChild(r);
      var rj = el('div', 'px-r'), ri = el('input'), rb = el('button', null, 'Send rejection'); rj.hidden = true; rj.style.display = 'none'; ri.type = 'text'; ri.maxLength = 160; ri.placeholder = 'Why? The student reads this.'; ri.setAttribute('aria-label', 'Reason'); ri.style.cssText = 'flex:1 1 200px;min-height:42px;padding:8px 12px;border-radius:10px;border:1px solid rgba(128,140,160,.45);background:transparent;color:inherit;font:inherit'; rb.type = 'button'; rj.appendChild(ri); rj.appendChild(rb); it.appendChild(rj);
      var send = function(p, txt){ [a, b, rb].forEach(function(x){ x.disabled = true; }); o.api(Object.assign({ action: 'adminPayRequests', id: q.id }, p)).then(function(z){ if(z && z.ok){ if(!z.note) o.toast(txt); paint(z); } else { o.toast(err(z), true); [a, b, rb].forEach(function(x){ x.disabled = false; }); } }, function(){ o.toast(err(null), true); [a, b, rb].forEach(function(x){ x.disabled = false; }); }); };
      a.addEventListener('click', function(){ Promise.resolve(o.confirm('Did you see Rs ' + q.amount + ' in your ' + q.method + (q.txn ? ' with number ' + q.txn : '') + '?\n\nPress OK only if the money has arrived.')).then(function(y){ if(y) send(ex ? { op: 'approve', exams: ex.value } : { op: 'approve' }, 'Approved. It is open for the student.'); }); });
      b.addEventListener('click', function(){ rj.style.display = 'flex'; rj.hidden = false; ri.focus(); }); rb.addEventListener('click', function(){ if(ri.value.trim().length < 3){ o.toast('Please type why.', true); ri.focus(); return; } send({ op: 'reject', reason: ri.value.trim() }, 'Rejected. The student sees your reason.'); });
      list.appendChild(it);
    });
    if(D.length){ var dd = el('details', 'px-old'); dd.appendChild(el('summary', null, 'Already checked (' + D.length + ')')); D.forEach(function(q){ var i = el('article', 'px-it'); i.dataset.f = key(q); i.style.marginTop = '8px'; i.appendChild(el('p', 'px-ok', (q.status === 'approved' ? 'Approved' : 'Rejected') + ': Rs ' + q.amount + ' by ' + q.method)); i.appendChild(el('p', 'px-sub', q.item + (q.exam ? ', ' + q.exam : '') + ' \u00B7 ' + q.email + ' \u00B7 ' + (q.txn || 'no number') + ' \u00B7 ' + (q.username || '') + ' \u00B7 ' + q.at + (q.reason ? ' \u00B7 ' + q.reason : ''))); dd.appendChild(i); }); list.appendChild(dd); }
    list.appendChild(again); find();
  }
  load();
  if(!o.owner) return;
  var se = el('details'), sb = el('div'); se.id = 'pdkWhere'; se.appendChild(el('summary', null, 'Where students pay: numbers, QR, WhatsApp, Viber, messages')); se.appendChild(sb); box.appendChild(se); var got = false;
  se.addEventListener('toggle', function(){
    if(!se.open || got) return; got = true; sb.textContent = 'Loading…';
    o.api({ action: 'adminPaySettings', mode: 'read' }).then(function(d){
      sb.textContent = ''; if(!d || !d.ok){ got = false; sb.appendChild(el('p', null, err(d))); return; }
      sb.style.cssText = 'display:grid;gap:12px'; sb.appendChild(el('p', 'px-sub', 'Fill only what you use. An empty box is not shown to students. Only signed-in students who open the Premium page see these. Never type a password, PIN or OTP here. Please check every digit: students send real money to it.'));
      var F = {}; d.values = d.values || {};
      function picture(k, lab){
        var l = el('div'); l.style.cssText = 'display:grid;gap:8px;align-content:start'; l.appendChild(el('span', 'px-lab', lab)); var hid = el('input'); hid.type = 'hidden'; hid.name = k; hid.value = (d.values || {})[k] || ''; var im = el('img'); im.alt = lab;
        var fi = el('input'); fi.type = 'file'; fi.accept = 'image/jpeg,image/png,image/webp'; fi.hidden = true; fi.style.display = 'none'; var r = el('div', 'px-r'), ch = el('button', null, ''), rm = el('button', null, 'Remove'); ch.type = rm.type = 'button';
        var show = function(){ var on = !!hid.value; if(on) im.src = hid.value; im.style.display = on ? '' : 'none'; rm.style.display = on ? '' : 'none'; ch.textContent = on ? 'Change the picture' : 'Choose QR picture'; }; show();
        ch.addEventListener('click', function(){ fi.click(); }); rm.addEventListener('click', function(){ hid.value = ''; show(); }); fi.addEventListener('change', function(){ var f = fi.files && fi.files[0]; fi.value = ''; if(!f) return; ch.disabled = true; ch.textContent = 'Uploading…'; Promise.resolve(o.upload(f)).then(function(u){ hid.value = u; o.toast('Picture ready. Now press Save.'); }).catch(function(e){ o.toast(String(e && e.message || 'Could not upload the picture.').slice(0, 160), true); }).then(function(){ ch.disabled = false; show(); }); });
        r.appendChild(ch); r.appendChild(rm); [im, r, fi, hid].forEach(function(x){ l.appendChild(x); }); F[k] = hid; return l;
      }
      SEC.forEach(function(x, n){
        var c = el('details', 'px-it'), g = el('div', 'px-g'), any = x[2].some(function(y){ return d.values[y[0]]; }); c.open = n < 2 || any; c.appendChild(el('summary', null, x[0])); if(x[1]) c.appendChild(el('p', 'px-sub', x[1]));
        x[2].forEach(function(y){
          var k = y[0]; if(PIC.test(k)){ g.appendChild(picture(k, y[1])); return; }
          var l = el('label', 'px-f', y[1]), i = el(LONG.test(k) ? 'textarea' : 'input'); if(i.tagName === 'INPUT') i.type = 'text'; else i.rows = y[2] ? 8 : 2; i.maxLength = 400; i.autocomplete = 'off'; i.value = d.values[k] || ''; i.name = k; if(y[2] && !LONG.test(k)) i.placeholder = y[2]; if(/^(wa|vb|bank_account|combo2|combo3)$/.test(k)) i.inputMode = 'numeric';
          l.appendChild(i); if(y[2] && LONG.test(k) && window.HLPay && window.HLPay.words){ var sw = window.HLPay.words(y[2], /_ne$/.test(k) ? 'ne' : 'en'); i.placeholder = sw; }
          F[k] = i; g.appendChild(l);
        });
        c.appendChild(g); sb.appendChild(c);
      });
      var br = el('div', 'px-r'), sv = el('button', 'px-go', 'Save'); sv.type = 'button'; br.appendChild(sv); if(o.preview){ var pv = el('button', null, 'See what students see'); pv.type = 'button'; pv.addEventListener('click', o.preview); br.appendChild(pv); } sb.appendChild(br);
      sv.addEventListener('click', function(){
        var v = {}; Object.keys(F).forEach(function(k){ v[k] = F[k].value.trim(); });
        var money = [['esewa_id', 'eSewa', 'esewa_name'], ['khalti_id', 'Khalti', 'khalti_name'], ['bank_account', 'Bank account', 'bank_holder']].filter(function(x){ return v[x[0]] && (v[x[0]] !== (d.values[x[0]] || '') || v[x[2]] !== (d.values[x[2]] || '')); });
        var ask = money.length ? Promise.resolve(o.confirm('Students will send money here. Is every digit correct?\n\n' + money.map(function(x){ return x[1] + ': ' + v[x[0]] + '\n' + v[x[2]]; }).join('\n\n'))) : Promise.resolve(true);
        ask.then(function(y){ if(!y) return; sv.disabled = true; o.api({ action: 'adminPaySettings', mode: 'save', values: v }).then(function(z){ sv.disabled = false; if(z && z.ok && z.values) d.values = z.values; o.toast(z && z.ok ? 'Saved. Students see it now.' : err(z), !(z && z.ok)); }, function(){ sv.disabled = false; o.toast(err(null), true); }); });
      });
    }, function(){ got = false; sb.textContent = err(null); });
  });
  if(o.where){ se.open = true; setTimeout(function(){ try{ se.scrollIntoView({ block: 'start' }); }catch(e){} }, 300); }
};
