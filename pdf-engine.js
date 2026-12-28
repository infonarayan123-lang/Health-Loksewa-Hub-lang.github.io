/* Health Loksewa Hub: PDF tools for the website. This is the same engine the app uses (everything runs inside the visitor's browser; files are never uploaded).
   Libraries (pdf-lib, pdf.js) are kept in this folder, nothing is loaded from other websites. */
function hlEsc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c])); }
const pdfWorkScreen = {};
function showScreen(){ if(window.hlPdfPanelOpen_) window.hlPdfPanelOpen_(); }
// ---------- v654: PDF Tools (Smart Tools > PDF Tools). Everything runs on the phone: files are never uploaded. Uses pdf-lib (loaded the first time a tool is used) and the pdf.js the app already has. ----------
const HL_PDF_MAX_BYTES_ = 80 * 1024 * 1024;
const HL_PDF_TOOLS_ = [
  { id:'merge',  icon:'bi-files',               label:'Merge PDF',      desc:'Join two or more PDF files into one. Choose the files, put them in the order you want, then tap Merge.', multi:true, accept:'application/pdf,.pdf', kind:'pdf' },
  { id:'split',  icon:'bi-scissors',            label:'Split PDF',      desc:'Cut one PDF into smaller PDF files. Write the page groups you want, for example 1-3, 4-6, 9. Each group becomes its own file.', accept:'application/pdf,.pdf', kind:'pdf' },
  { id:'remove', icon:'bi-file-earmark-minus',  label:'Remove pages',   desc:'Delete pages you do not need. Write the pages to delete, for example 2, 5-7.', accept:'application/pdf,.pdf', kind:'pdf' },
  { id:'extract',icon:'bi-file-earmark-check',  label:'Extract pages',  desc:'Keep only the pages you need in a new PDF. Write the pages to keep, for example 1-3, 8.', accept:'application/pdf,.pdf', kind:'pdf' },
  { id:'organize',icon:'bi-grid-3x3-gap',       label:'Organize pages', desc:'See every page. Move pages up or down, turn them, or delete them. Then save the new PDF.', accept:'application/pdf,.pdf', kind:'pdf' },
  { id:'rotate', icon:'bi-arrow-clockwise',     label:'Rotate PDF',     desc:'Turn pages to the right direction. Choose how much to turn and which pages.', accept:'application/pdf,.pdf', kind:'pdf' },
  { id:'crop',   icon:'bi-crop',                label:'Crop PDF',       desc:'Cut away empty margins from every page. Enter how much to cut from each side in percent.', accept:'application/pdf,.pdf', kind:'pdf' },
  { id:'numbers',icon:'bi-123',                 label:'Page numbers',   desc:'Write page numbers on every page. Choose the place, the style and the first number.', accept:'application/pdf,.pdf', kind:'pdf' },
  { id:'watermark',icon:'bi-droplet-half',      label:'Watermark',      desc:'Write a faint text (for example your name) across every page. Use English letters and numbers.', accept:'application/pdf,.pdf', kind:'pdf' },
  { id:'compress',icon:'bi-file-zip',           label:'Compress PDF',   desc:'Make a big PDF smaller so it is easy to send. Pages are saved as pictures, so the text can no longer be selected.', accept:'application/pdf,.pdf', kind:'pdf' },
  { id:'pdf2jpg',icon:'bi-file-earmark-image',  label:'PDF to JPG',     desc:'Turn PDF pages into JPG pictures. Choose all pages or only some.', accept:'application/pdf,.pdf', kind:'pdf' },
  { id:'jpg2pdf',icon:'bi-images',              label:'JPG to PDF',     desc:'Put pictures (JPG, PNG, WEBP) into one PDF. Put them in order and choose the page size.', multi:true, accept:'image/*', kind:'img' },
  { id:'pdf2text',icon:'bi-file-earmark-text',  label:'PDF to Text',    desc:'Copy the typed words out of a PDF. A scanned PDF (only pictures) has no words to copy; use Scan Note for that.', accept:'application/pdf,.pdf', kind:'pdf' },
];
const hlPdfSt_ = { tool:null, files:[], pages:null, busy:false, outputs:[] };
let hlPdfLibP_ = null;
function hlPdfLib_(){
  if(window.PDFLib) return Promise.resolve(window.PDFLib);
  if(hlPdfLibP_) return hlPdfLibP_;
  const urls = ['hl-pdf-lib.js'];
  hlPdfLibP_ = new Promise((resolve, reject) => {
    let i = 0; const next = () => { if(i >= urls.length){ hlPdfLibP_ = null; reject(new Error('lib')); return; }
      const s = document.createElement('script'); s.src = urls[i++]; s.onload = () => window.PDFLib ? resolve(window.PDFLib) : next(); s.onerror = next; document.head.appendChild(s); };
    next();
  });
  return hlPdfLibP_;
}
async function hlPdfJs_(){
  if(window.pdfjsLib) return window.pdfjsLib;
  let m; try{ m = await import('./hl-pdfjs.mjs'); }catch(e){ throw new Error('pdfjs'); }
  m.GlobalWorkerOptions.workerSrc = new URL('hl-pdfjs-worker.mjs', location.href).href; window.pdfjsLib = m; return m;
}
function hlPdfKB_(n){ return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
function hlPdfParseRange_(txt, n, allowOrderRepeat){
  // "1-3, 5, 8-" -> [1,2,3,5,8..n]; empty or "all" -> every page. Returns null when something is wrong.
  const t = String(txt || '').replace(/\s+/g, '').toLowerCase();
  if(!t || t === 'all') return Array.from({ length:n }, (_, i) => i + 1);
  const out = []; 
  for(const part of t.split(',')){
    if(!part) continue; let m;
    if((m = part.match(/^(\d+)$/))){ const a = +m[1]; if(a < 1 || a > n) return null; out.push(a); }
    else if((m = part.match(/^(\d*)-(\d*)$/)) && (m[1] || m[2])){ const a = m[1] ? +m[1] : 1, b = m[2] ? +m[2] : n; if(a < 1 || b > n || a > b) return null; for(let k = a; k <= b; k++) out.push(k); }
    else return null;
  }
  if(!out.length) return null;
  return allowOrderRepeat ? out : Array.from(new Set(out)).sort((a, b) => a - b);
}
async function hlPdfRead_(file){
  if(file.size > HL_PDF_MAX_BYTES_) throw new Error('big');
  return new Uint8Array(await file.arrayBuffer());
}
async function hlPdfOpen_(L, bytes){
  try{ return await L.PDFDocument.load(bytes); }
  catch(e){ if(/encrypt/i.test(String(e && e.message))) throw new Error('locked'); throw new Error('bad'); }
}
function hlPdfErr_(e){
  const m = String(e && e.message || e);
  if(m === 'big') return 'This file is too big for the phone (more than 80 MB). Please use a smaller file.';
  if(m === 'locked') return 'This PDF has a password. Please remove the password first, then try again.';
  if(m === 'bad') return 'This file could not be read. It may be damaged or not a real PDF.';
  if(m === 'lib' || m === 'pdfjs') return 'The tool could not start. Please check your internet once, then try again.';
  if(m === 'scan') return 'This PDF has no typed words to copy. It is probably a scan (pictures only).';
  if(m === 'badoffice') return 'This file could not be read. It may be damaged, or saved in an old format.';
  if(m === 'empty') return 'This file has no words to put in the PDF.';
  if(m === 'badzip') return 'This ZIP file could not be read. It may be damaged.';
  if(m === 'zippw') return 'This ZIP file has a password. It cannot be opened here.';
  if(m === 'zipbig') return 'This ZIP file is too big to open on the phone.';
  if(m === 'zipmeth' || m === 'nodecomp') return 'This ZIP file uses a type of squeezing that this phone cannot open.';
  if(m === 'chars') return 'Please use English letters and numbers only. Other letters cannot be written on the PDF.';
  return 'Something went wrong. Please try again with a smaller file.';
}
function hlPdfBaseName_(f){ return String((f && f.name) || 'file').replace(/\.[^.]+$/, '').replace(/[^\w\- ]+/g, '').trim().slice(0, 40) || 'file'; }
function hlPdfSetStatus_(t, bad){ const s = document.getElementById('pdfStatus'); if(s){ s.textContent = t || ''; s.style.color = bad ? '#c53030' : 'var(--ink-soft)'; } }
function hlPdfEsc_(s){ return window.hlEsc ? hlEsc(s) : String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c])); }

function hlPdfOpenTool_(id){
  const T = HL_PDF_TOOLS_.find(t => t.id === id); if(!T) return;
  hlPdfSt_.tool = T; hlPdfSt_.files = []; hlPdfSt_.pages = null; hlPdfSt_.outputs = []; hlPdfSt_.busy = false;
  showScreen(pdfWorkScreen);
  document.getElementById('pdfWorkTitle').textContent = T.label;
  document.getElementById('pdfWorkDesc').textContent = T.desc;
  document.getElementById('pdfPickBtn').textContent = T.pick || (T.multi ? (T.kind === 'img' ? 'Choose pictures' : 'Choose PDF files') : 'Choose a PDF file');
  const inp = document.getElementById('hlPdfFileInput'); inp.value = ''; inp.accept = T.accept; inp.multiple = !!T.multi;
  hlPdfRender_();
}
function hlPdfOptionsHtml_(){
  const T = hlPdfSt_.tool, n = hlPdfSt_.pages || 0, inp = 'style="width:100%; box-sizing:border-box; padding:9px; font-size:13px; border:1.5px solid var(--line); border-radius:8px; background:var(--panel); color:var(--ink); margin:4px 0 8px;"';
  const lab = t => '<label style="font-size:12.5px; font-weight:700; color:var(--ink);">' + t + '</label>';
  switch(T.id){
    case 'split': return lab('Page groups (each group = one new PDF)') + '<input type="text" id="pdfOptRange" ' + inp + ' placeholder="Example: 1-3, 4-6, 9"><div style="font-size:12px; color:var(--ink-soft);">Or leave empty to make one PDF for every page.</div>';
    case 'remove': return lab('Pages to delete') + '<input type="text" id="pdfOptRange" ' + inp + ' placeholder="Example: 2, 5-7">';
    case 'extract': return lab('Pages to keep') + '<input type="text" id="pdfOptRange" ' + inp + ' placeholder="Example: 1-3, 8">';
    case 'rotate': return lab('Turn by') + '<select id="pdfOptAngle" ' + inp + '><option value="90">90° to the right</option><option value="180">180° (upside down)</option><option value="270">90° to the left</option></select>' + lab('Which pages') + '<input type="text" id="pdfOptRange" ' + inp + ' placeholder="Leave empty for all pages. Example: 2, 4-6">';
    case 'crop': return ['Top','Bottom','Left','Right'].map(s => lab('Cut from ' + s.toLowerCase() + ' (%)') + '<input type="number" id="pdfCrop' + s + '" ' + inp + ' min="0" max="40" value="5">').join('');
    case 'numbers': return lab('Place') + '<select id="pdfOptPos" ' + inp + '><option value="bc">Bottom, middle</option><option value="br">Bottom, right</option><option value="bl">Bottom, left</option><option value="tc">Top, middle</option><option value="tr">Top, right</option><option value="tl">Top, left</option></select>' + lab('Style') + '<select id="pdfOptFmt" ' + inp + '><option value="n">1, 2, 3</option><option value="p">Page 1, Page 2</option><option value="of">1 of 10, 2 of 10</option></select>' + lab('First number') + '<input type="number" id="pdfOptStart" ' + inp + ' min="0" max="9999" value="1">' + '<label style="display:flex; gap:6px; align-items:center; font-size:12.5px; margin-bottom:6px;"><input type="checkbox" id="pdfOptSkip1"> Do not number the first page</label>';
    case 'watermark': return lab('Text') + '<input type="text" id="pdfOptText" ' + inp + ' maxlength="40" placeholder="Example: Health Loksewa">' + lab('Look') + '<select id="pdfOptWm" ' + inp + '><option value="diag">Diagonal, big, in the middle</option><option value="mid">Straight, in the middle</option></select>' + lab('Colour') + '<select id="pdfOptCol" ' + inp + '><option value="gray">Grey</option><option value="red">Red</option><option value="blue">Blue</option></select>' + lab('Strength') + '<select id="pdfOptOp" ' + inp + '><option value="0.18">Faint</option><option value="0.3" selected>Medium</option><option value="0.5">Strong</option></select>';
    case 'compress': return lab('How small?') + '<select id="pdfOptLevel" ' + inp + '><option value="rec">Recommended (good picture, much smaller)</option><option value="low">Light (best picture)</option><option value="max">Extreme (smallest, softer picture)</option></select>';
    case 'pdf2jpg': return lab('Pages') + '<input type="text" id="pdfOptRange" ' + inp + ' placeholder="Leave empty for all pages. Example: 1-3, 7">' + lab('Picture type') + '<select id="pdfOptPicType" ' + inp + '><option value="jpeg">JPG (small file)</option><option value="png">PNG (sharp, bigger file)</option></select>' + lab('Picture size') + '<select id="pdfOptPicSize" ' + inp + '><option value="2">Sharp (recommended)</option><option value="1.3">Smaller file</option><option value="3">Very sharp (big file)</option></select>';
    case 'jpg2pdf': return lab('Page size') + '<select id="pdfOptPage" ' + inp + '><option value="a4p">A4 upright</option><option value="a4l">A4 wide</option><option value="fit">Same as the picture</option></select>' + lab('Space around the picture') + '<select id="pdfOptMargin" ' + inp + '><option value="0">None</option><option value="24" selected>Small</option><option value="48">Big</option></select>';
    default: return hlConvOptions_(T, lab, inp);
  }
}
function hlPdfRender_(){
  const T = hlPdfSt_.tool, box = document.getElementById('pdfWorkBody'); if(!T || !box) return;
  const files = hlPdfSt_.files; let h = '';
  if(files.length){
    h += '<div style="margin:10px 0 6px; font-weight:800; font-size:13px; color:var(--ink);">' + (T.multi ? 'Your files (' + files.length + ')' : 'Your file') + '</div>';
    h += files.map((f, i) => '<div class="hl-lc-item" style="display:flex; align-items:center; gap:8px; padding:8px 10px;"><div style="flex:1; min-width:0;"><div class="hl-lc-t" style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' + hlPdfEsc_(f.name) + '</div><div class="hl-lc-s">' + hlPdfKB_(f.size) + (hlPdfSt_.pages && !T.multi ? ' · ' + hlPdfSt_.pages + ' pages' : '') + '</div></div>'
      + (T.multi && files.length > 1 ? '<button type="button" class="hl-lc-btn" style="margin:0;" data-pdfmv="' + i + ':-1" aria-label="Move up">↑</button><button type="button" class="hl-lc-btn" style="margin:0;" data-pdfmv="' + i + ':1" aria-label="Move down">↓</button>' : '')
      + '<button type="button" class="hl-lc-btn" style="margin:0;" data-pdfrm="' + i + '" aria-label="Remove">✕</button></div>').join('');
  }
  if(files.length && T.id === 'organize') h += '<div id="pdfOrgGrid" style="margin-top:10px;"></div>';
  else if(files.length) h += '<div style="margin-top:10px;">' + hlPdfOptionsHtml_() + '</div>';
  const need = T.multi ? (T.id === 'merge' ? 2 : 1) : 1;
  h += '<button type="button" class="hl-lc-btn go" id="pdfRunBtn" style="width:100%; padding:12px; font-size:14px; margin:6px 0 0;" ' + (files.length >= need ? '' : 'disabled') + '>' + ({ merge:'Merge PDF', split:'Split PDF', remove:'Remove pages', extract:'Extract pages', organize:'Save new PDF', rotate:'Rotate PDF', crop:'Crop PDF', numbers:'Add page numbers', watermark:'Add watermark', compress:'Compress PDF', pdf2jpg:'Make JPG pictures', jpg2pdf:'Make PDF', pdf2text:'Get the text' }[T.id] || T.btn || 'Start') + '</button>';
  if(T.id === 'merge' && files.length === 1) h += '<div style="font-size:12px; color:var(--ink-soft); margin-top:6px;">Add at least one more PDF file.</div>';
  h += '<div id="pdfStatus" style="font-size:12.5px; margin:10px 0 0; min-height:18px;"></div><div id="pdfOut"></div>';
  box.innerHTML = h;
  box.querySelectorAll('[data-pdfrm]').forEach(b => b.onclick = () => { hlPdfSt_.files.splice(+b.dataset.pdfrm, 1); hlPdfSt_.pages = null; hlPdfSt_.outputs = []; hlPdfAfterFiles_(); });
  box.querySelectorAll('[data-pdfmv]').forEach(b => b.onclick = () => { const [i, d] = b.dataset.pdfmv.split(':').map(Number), j = i + d, a = hlPdfSt_.files; if(j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; hlPdfRender_(); });
  const run = document.getElementById('pdfRunBtn'); if(run) run.onclick = hlPdfRun_;
  if(files.length && T.id === 'organize') hlPdfOrganizeBuild_();
  hlPdfShowOutputs_(); hlPdfWire_();
}
async function hlPdfAfterFiles_(){
  const T = hlPdfSt_.tool;
  if(T.kind === 'pdf' && !T.multi && hlPdfSt_.files[0] && hlPdfSt_.pages == null){
    try{ hlPdfSetStatus_('Reading the file…'); const L = await hlPdfLib_(); const d = await hlPdfOpen_(L, await hlPdfRead_(hlPdfSt_.files[0])); hlPdfSt_.pages = d.getPageCount(); }
    catch(e){ hlPdfSt_.files = []; hlPdfSt_.pages = null; hlPdfRender_(); hlPdfSetStatus_(hlPdfErr_(e), true); return; }
  }
  hlPdfRender_();
}
function hlPdfShowOutputs_(){
  const out = document.getElementById('pdfOut'); if(!out) return; const L = hlPdfSt_.outputs;
  if(!L.length){ out.innerHTML = ''; return; }
  const canShare = !!(navigator.canShare && navigator.share);
  out.innerHTML = '<div style="margin:14px 0 6px; font-weight:800; font-size:13px; color:var(--ink);">Ready (' + L.length + ')</div>' + (L.length > 1 ? '<button type="button" class="hl-lc-btn go" id="pdfDlAll" style="margin:0 0 8px; width:100%; padding:10px;">Download all ' + L.length + ' files in one ZIP</button>' : '') + L.map((o, i) =>
    '<div class="hl-lc-item"><div class="hl-lc-t" style="word-break:break-all;">' + hlPdfEsc_(o.name) + '</div><div class="hl-lc-s">' + hlPdfKB_(o.blob.size) + (o.note ? ' · ' + hlPdfEsc_(o.note) : '') + '</div>'
    + (o.text ? '<textarea readonly style="width:100%; box-sizing:border-box; height:130px; margin-top:8px; font-size:12px; background:var(--panel); color:var(--ink); border:1.5px solid var(--line); border-radius:8px; padding:8px;">' + hlPdfEsc_(o.text.slice(0, 20000)) + '</textarea><button type="button" class="hl-lc-btn" data-pdfcopy="' + i + '">Copy text</button>' : '')
    + '<button type="button" class="hl-lc-btn go" data-pdfdl="' + i + '">Download</button>' + (canShare ? '<button type="button" class="hl-lc-btn" data-pdfsh="' + i + '">Share</button>' : '') + '</div>').join('');
  out.querySelectorAll('[data-pdfdl]').forEach(b => b.onclick = () => hlPdfDownload_(L[+b.dataset.pdfdl]));
  out.querySelectorAll('[data-pdfsh]').forEach(b => b.onclick = async () => { const o = L[+b.dataset.pdfsh]; try{ const f = new File([o.blob], o.name, { type:o.blob.type }); if(navigator.canShare({ files:[f] })) await navigator.share({ files:[f], title:o.name }); else hlPdfSetStatus_('Sharing is not possible on this phone. Please use Download.', true); }catch(e){} });
  out.querySelectorAll('[data-pdfcopy]').forEach(b => b.onclick = async () => { try{ await navigator.clipboard.writeText(L[+b.dataset.pdfcopy].text); b.textContent = 'Copied ✓'; }catch(e){ b.textContent = 'Press and hold the text to copy'; } });
  const all = document.getElementById('pdfDlAll'); if(all) all.onclick = async () => { try{ all.disabled = true; const z = await hlPdfZip_(L); hlPdfDownload_({ blob: z, name: 'Health-Loksewa-files.zip' }); }catch(e){ for(const o of L){ hlPdfDownload_(o); await new Promise(r => setTimeout(r, 450)); } } all.disabled = false; };
}
// v820: "Download all" puts every file into ONE zip, so the browser asks only once (many separate downloads make it ask again and again)
let hlCrcT_ = null;
function hlCrc32_(u8){
  if(!hlCrcT_){ hlCrcT_ = new Uint32Array(256); for(let n = 0; n < 256; n++){ let c = n; for(let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; hlCrcT_[n] = c >>> 0; } }
  let c = 0xFFFFFFFF; for(let i = 0; i < u8.length; i++) c = hlCrcT_[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0;
}
async function hlPdfZip_(list){
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0; const used = {};
  const now = new Date(), dt = ((now.getFullYear() - 1980) << 9 | (now.getMonth() + 1) << 5 | now.getDate()) & 0xFFFF, tm = (now.getHours() << 11 | now.getMinutes() << 5 | (now.getSeconds() >> 1)) & 0xFFFF;
  for(const o of list){
    let nm = String(o.name || 'file').replace(/[\\/:*?"<>|]+/g, '_'); if(used[nm]){ const i = nm.lastIndexOf('.'); let k = 2, t; do{ t = i > 0 ? nm.slice(0, i) + '-' + k + nm.slice(i) : nm + '-' + k; k++; }while(used[t]); nm = t; } used[nm] = 1;
    const data = new Uint8Array(await o.blob.arrayBuffer()), nb = enc.encode(nm), crc = hlCrc32_(data);
    const lh = new DataView(new ArrayBuffer(30)); lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true); lh.setUint16(10, tm, true); lh.setUint16(12, dt, true); lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, nb.length, true); lh.setUint16(28, 0, true);
    parts.push(lh.buffer, nb, data);
    const ch = new DataView(new ArrayBuffer(46)); ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true); ch.setUint16(12, tm, true); ch.setUint16(14, dt, true); ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, nb.length, true); ch.setUint32(42, off, true);
    cen.push(ch.buffer, nb); off += 30 + nb.length + data.length;
  }
  let cs = 0; for(let i = 0; i < cen.length; i++) cs += cen[i].byteLength;
  const en = new DataView(new ArrayBuffer(22)); en.setUint32(0, 0x06054b50, true); en.setUint16(8, list.length, true); en.setUint16(10, list.length, true); en.setUint32(12, cs, true); en.setUint32(16, off, true);
  return new Blob(parts.concat(cen, [en.buffer]), { type: 'application/zip' });
}
function hlPdfDownload_(o){
  const a = document.createElement('a'); a.href = URL.createObjectURL(o.blob); a.download = o.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}
async function hlPdfRender1_(pdfjs, doc, num, scale, mime, q){
  const page = await doc.getPage(num), vp = page.getViewport({ scale }), c = document.createElement('canvas'); c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
  const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  await page.render({ canvasContext: ctx, viewport: vp }).promise;
  const blob = await new Promise(r => c.toBlob(r, mime, q)); c.width = c.height = 0; return blob;
}
let hlPdfOrg_ = null;
async function hlPdfOrganizeBuild_(){
  const grid = document.getElementById('pdfOrgGrid'); if(!grid) return;
  grid.innerHTML = '<div class="hl-lc-s">Loading the pages…</div>';
  try{
    const pdfjs = await hlPdfJs_(), bytes = await hlPdfRead_(hlPdfSt_.files[0]), doc = await pdfjs.getDocument({ data: bytes.slice() }).promise;
    const n = Math.min(doc.numPages, 200); hlPdfOrg_ = { items: [], doc };
    for(let i = 1; i <= n; i++){
      const b = await hlPdfRender1_(pdfjs, doc, i, 0.3, 'image/jpeg', 0.6); hlPdfOrg_.items.push({ page:i, rot:0, del:false, url:URL.createObjectURL(b) });
      if(i % 5 === 0 || i === n){ hlPdfOrgPaint_(); await new Promise(r => setTimeout(r, 0)); }
    }
    if(doc.numPages > n) hlPdfSetStatus_('Only the first 200 pages are shown.');
  }catch(e){ grid.innerHTML = ''; hlPdfSetStatus_(hlPdfErr_(e), true); }
}
function hlPdfOrgPaint_(){
  const grid = document.getElementById('pdfOrgGrid'); if(!grid || !hlPdfOrg_) return;
  grid.innerHTML = '<div style="display:grid; grid-template-columns:repeat(2,1fr); gap:10px;">' + hlPdfOrg_.items.map((it, i) =>
    '<div class="hl-lc-item" style="margin:0; padding:6px; text-align:center; ' + (it.del ? 'opacity:.35;' : '') + '"><div style="height:130px; display:flex; align-items:center; justify-content:center; overflow:hidden;"><img alt="Page ' + it.page + '" src="' + it.url + '" style="max-width:100%; max-height:130px; transform:rotate(' + it.rot + 'deg); transition:transform .2s;"></div><div class="hl-lc-s" style="margin:4px 0;">Page ' + it.page + (it.del ? ' (will be deleted)' : '') + '</div>'
    + '<button type="button" class="hl-lc-btn" style="margin:2px;" data-og="up:' + i + '" aria-label="Move up">←</button><button type="button" class="hl-lc-btn" style="margin:2px;" data-og="dn:' + i + '" aria-label="Move down">→</button><button type="button" class="hl-lc-btn" style="margin:2px;" data-og="rot:' + i + '" aria-label="Turn">⟳</button><button type="button" class="hl-lc-btn" style="margin:2px;" data-og="del:' + i + '" aria-label="Delete">' + (it.del ? '↩' : '🗑') + '</button></div>').join('') + '</div>';
  grid.querySelectorAll('[data-og]').forEach(b => b.onclick = () => { const [k, s] = b.dataset.og.split(':'), i = +s, a = hlPdfOrg_.items;
    if(k === 'up' && i > 0) [a[i - 1], a[i]] = [a[i], a[i - 1]]; else if(k === 'dn' && i < a.length - 1) [a[i + 1], a[i]] = [a[i], a[i + 1]]; else if(k === 'rot') a[i].rot = (a[i].rot + 90) % 360; else if(k === 'del') a[i].del = !a[i].del; hlPdfOrgPaint_(); });
}
async function hlPdfRun_(){
  const T = hlPdfSt_.tool; if(hlPdfSt_.busy || !T) return;
  hlPdfSt_.busy = true; hlPdfSt_.outputs = []; const btn = document.getElementById('pdfRunBtn'); if(btn) btn.disabled = true; hlPdfShowOutputs_();
  try{
    hlPdfSetStatus_('Working… please wait.');
    let outs = await hlPdfJob_(T.id); outs = await hlPdfStamp_(outs); hlPdfSt_.outputs = outs; hlPdfSetStatus_(outs.length ? 'Done ✓' : '');
  }catch(e){ hlPdfSetStatus_(String(e && e.message) === 'msg' ? hlPdfSt_.msg : hlPdfErr_(e), true); }
  hlPdfSt_.busy = false; const b2 = document.getElementById('pdfRunBtn'); if(b2) b2.disabled = false; hlPdfShowOutputs_();
}
function hlPdfFail_(m){ hlPdfSt_.msg = m; return new Error('msg'); }
function hlPdfBlob_(bytes, name, note){ return { name, blob:new Blob([bytes], { type:'application/pdf' }), note }; }
async function hlPdfJob_(id){
  if(HL_CONV_JOBS_[id]) return HL_CONV_JOBS_[id]();
  const files = hlPdfSt_.files, F = files[0], base = hlPdfBaseName_(F), val = i => { const e = document.getElementById(i); return e ? e.value : ''; };
  if(id === 'jpg2pdf'){
    const L = await hlPdfLib_(), doc = await L.PDFDocument.create(), mode = val('pdfOptPage'), mg = +val('pdfOptMargin') || 0, PW = mode === 'a4l' ? 841.89 : 595.28, PH = mode === 'a4l' ? 595.28 : 841.89;
    for(let i = 0; i < files.length; i++){
      hlPdfSetStatus_('Picture ' + (i + 1) + ' of ' + files.length + '…');
      let bmp; try{ bmp = await createImageBitmap(files[i]); }catch(e){ throw hlPdfFail_('The picture "' + files[i].name + '" could not be opened.'); }
      const k = Math.min(1, 3000 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height);
      const jb = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.92)), img = await doc.embedJpg(new Uint8Array(await jb.arrayBuffer()));
      let pw = PW, ph = PH; if(mode === 'fit'){ pw = img.width; ph = img.height; }
      const m = mode === 'fit' ? 0 : mg, s = Math.min((pw - 2 * m) / img.width, (ph - 2 * m) / img.height), w = img.width * s, h = img.height * s;
      doc.addPage([pw, ph]).drawImage(img, { x:(pw - w) / 2, y:(ph - h) / 2, width:w, height:h }); c.width = c.height = 0;
    }
    return [hlPdfBlob_(await doc.save(), 'pictures.pdf', files.length + ' pages')];
  }
  if(id === 'merge'){
    const L = await hlPdfLib_(), out = await L.PDFDocument.create();
    for(let i = 0; i < files.length; i++){ hlPdfSetStatus_('Joining file ' + (i + 1) + ' of ' + files.length + '…'); const d = await hlPdfOpen_(L, await hlPdfRead_(files[i])); (await out.copyPages(d, d.getPageIndices())).forEach(p => out.addPage(p)); }
    return [hlPdfBlob_(await out.save(), 'merged.pdf', out.getPageCount() + ' pages')];
  }
  const bytes = await hlPdfRead_(F);
  if(id === 'pdf2text'){
    const pdfjs = await hlPdfJs_(), doc = await pdfjs.getDocument({ data: bytes.slice() }).promise; let txt = '';
    for(let i = 1; i <= doc.numPages; i++){ hlPdfSetStatus_('Page ' + i + ' of ' + doc.numPages + '…'); const c = await (await doc.getPage(i)).getTextContent(); txt += '--- Page ' + i + ' ---\n' + c.items.map(t => t.str + (t.hasEOL ? '\n' : '')).join(' ').replace(/ +\n/g, '\n') + '\n\n'; }
    if(!txt.replace(/--- Page \d+ ---|\s/g, '')) throw hlPdfFail_('This PDF has no words that can be copied. It is probably a scan (pictures only).');
    return [{ name: base + '.txt', blob:new Blob([txt], { type:'text/plain' }), text:txt, note:doc.numPages + ' pages' }];
  }
  if(id === 'pdf2jpg' || id === 'compress'){
    const pdfjs = await hlPdfJs_(), doc = await pdfjs.getDocument({ data: bytes.slice() }).promise, n = doc.numPages;
    if(id === 'pdf2jpg'){
      const pages = hlPdfParseRange_(val('pdfOptRange'), n, false); if(!pages) throw hlPdfFail_('The page numbers are not correct. This PDF has ' + n + ' pages. Example: 1-3, 7');
      const outs = []; for(let k = 0; k < pages.length; k++){ hlPdfSetStatus_('Page ' + (k + 1) + ' of ' + pages.length + '…'); const png = val('pdfOptPicType') === 'png', b = await hlPdfRender1_(pdfjs, doc, pages[k], +val('pdfOptPicSize') || 2, png ? 'image/png' : 'image/jpeg', 0.92); outs.push({ name: base + '-page-' + pages[k] + (png ? '.png' : '.jpg'), blob:b }); }
      return outs;
    }
    const lv = { low:[1.6, 0.8], rec:[1.3, 0.6], max:[1.0, 0.4] }[val('pdfOptLevel')] || [1.3, 0.6], L = await hlPdfLib_(), out = await L.PDFDocument.create();
    for(let i = 1; i <= n; i++){
      hlPdfSetStatus_('Page ' + i + ' of ' + n + '…'); const pg = await doc.getPage(i), vp1 = pg.getViewport({ scale:1 });
      const b = await hlPdfRender1_(pdfjs, doc, i, lv[0], 'image/jpeg', lv[1]), img = await out.embedJpg(new Uint8Array(await b.arrayBuffer()));
      out.addPage([vp1.width, vp1.height]).drawImage(img, { x:0, y:0, width:vp1.width, height:vp1.height });
    }
    const res = await out.save();
    if(res.length >= bytes.length) throw hlPdfFail_('This PDF is already small (' + hlPdfKB_(bytes.length) + '). Compressing would not make it smaller.');
    return [hlPdfBlob_(res, base + '-small.pdf', hlPdfKB_(bytes.length) + ' → ' + hlPdfKB_(res.length) + ' (' + Math.round(100 - res.length * 100 / bytes.length) + '% smaller)')];
  }
  const L = await hlPdfLib_(), src = await hlPdfOpen_(L, bytes), n = src.getPageCount();
  if(id === 'split'){
    const t = val('pdfOptRange').trim(); let groups = [];
    if(!t) groups = Array.from({ length:n }, (_, i) => [i + 1]);
    else for(const g of t.split(',')){ const r = hlPdfParseRange_(g, n, false); if(!r) throw hlPdfFail_('The page groups are not correct. This PDF has ' + n + ' pages. Example: 1-3, 4-6, 9'); groups.push(r); }
    if(groups.length > 60) throw hlPdfFail_('That would make more than 60 files. Please use bigger groups.');
    const outs = []; for(let g = 0; g < groups.length; g++){ const d = await L.PDFDocument.create(); (await d.copyPages(src, groups[g].map(p => p - 1))).forEach(p => d.addPage(p)); outs.push(hlPdfBlob_(await d.save(), base + '-part-' + (g + 1) + '.pdf', groups[g].length + (groups[g].length === 1 ? ' page' : ' pages'))); }
    return outs;
  }
  if(id === 'remove' || id === 'extract'){
    const r = hlPdfParseRange_(val('pdfOptRange'), n, id === 'extract'); if(!r || !val('pdfOptRange').trim()) throw hlPdfFail_('Write the page numbers first. This PDF has ' + n + ' pages. Example: 2, 5-7');
    const keep = id === 'extract' ? r : Array.from({ length:n }, (_, i) => i + 1).filter(p => r.indexOf(p) < 0);
    if(!keep.length) throw hlPdfFail_('You cannot delete every page.');
    const d = await L.PDFDocument.create(); (await d.copyPages(src, keep.map(p => p - 1))).forEach(p => d.addPage(p));
    return [hlPdfBlob_(await d.save(), base + (id === 'extract' ? '-extract.pdf' : '-edited.pdf'), keep.length + ' pages')];
  }
  if(id === 'organize'){
    const items = (hlPdfOrg_ && hlPdfOrg_.items || []).filter(i => !i.del); if(!items.length) throw hlPdfFail_('You cannot delete every page.');
    const d = await L.PDFDocument.create(), cp = await d.copyPages(src, items.map(i => i.page - 1));
    cp.forEach((p, k) => { if(items[k].rot) p.setRotation(L.degrees((p.getRotation().angle + items[k].rot) % 360)); d.addPage(p); });
    if(hlPdfOrg_.items.length < n){ for(let p = hlPdfOrg_.items.length; p < n; p++){ const [pp] = await d.copyPages(src, [p]); d.addPage(pp); } }
    return [hlPdfBlob_(await d.save(), base + '-organized.pdf', d.getPageCount() + ' pages')];
  }
  const pages = src.getPages();
  if(id === 'rotate'){
    const r = hlPdfParseRange_(val('pdfOptRange'), n, false); if(!r) throw hlPdfFail_('The page numbers are not correct. This PDF has ' + n + ' pages.');
    const a = +val('pdfOptAngle'); r.forEach(p => { const pg = pages[p - 1]; pg.setRotation(L.degrees((pg.getRotation().angle + a) % 360)); });
    return [hlPdfBlob_(await src.save(), base + '-rotated.pdf', r.length + ' pages turned')];
  }
  if(id === 'crop'){
    const m = ['Top','Bottom','Left','Right'].map(s => Math.min(40, Math.max(0, +val('pdfCrop' + s) || 0)) / 100);
    if(m[0] + m[1] >= 0.9 || m[2] + m[3] >= 0.9) throw hlPdfFail_('That cuts away too much. Use smaller numbers.');
    pages.forEach(p => { const b = p.getMediaBox(), x = b.x + b.width * m[2], y = b.y + b.height * m[1], w = b.width * (1 - m[2] - m[3]), h = b.height * (1 - m[0] - m[1]); p.setCropBox(x, y, w, h); p.setMediaBox(x, y, w, h); });
    return [hlPdfBlob_(await src.save(), base + '-cropped.pdf', n + ' pages')];
  }
  if(id === 'numbers'){
    const font = await src.embedFont(L.StandardFonts.Helvetica), pos = val('pdfOptPos'), fmt = val('pdfOptFmt'), start = parseInt(val('pdfOptStart'), 10) || 1, skip = !!(document.getElementById('pdfOptSkip1') || {}).checked, size = 11;
    pages.forEach((p, i) => { if(skip && i === 0) return; const num = start + i - (skip ? 1 : 0), total = start + n - 1 - (skip ? 1 : 0), t = fmt === 'p' ? 'Page ' + num : fmt === 'of' ? num + ' of ' + total : String(num), w = font.widthOfTextAtSize(t, size), s = p.getSize(), mg = 28;
      const x = pos[1] === 'l' ? mg : pos[1] === 'r' ? s.width - mg - w : (s.width - w) / 2, y = pos[0] === 'b' ? mg - 6 : s.height - mg - 4; p.drawText(t, { x, y, size, font, color:L.rgb(0.2, 0.2, 0.2) }); });
    return [hlPdfBlob_(await src.save(), base + '-numbered.pdf', n + ' pages')];
  }
  if(id === 'watermark'){
    const text = val('pdfOptText').trim(); if(!text) throw hlPdfFail_('Write the watermark text first.');
    if(/[^\x20-\x7E]/.test(text)) throw new Error('chars');
    const font = await src.embedFont(L.StandardFonts.HelveticaBold), col = { gray:[0.45, 0.45, 0.45], red:[0.85, 0.1, 0.1], blue:[0.1, 0.25, 0.85] }[val('pdfOptCol')] || [0.45, 0.45, 0.45], op = +val('pdfOptOp') || 0.3, diag = val('pdfOptWm') === 'diag';
    pages.forEach(p => { const s = p.getSize(), ang = diag ? Math.atan2(s.height, s.width) : 0; let size = 60; const target = Math.hypot(s.width, s.height) * (diag ? 0.7 : 0.8) * (diag ? 1 : s.width / Math.hypot(s.width, s.height));
      size = Math.max(14, Math.min(120, size * target / font.widthOfTextAtSize(text, size))); const w = font.widthOfTextAtSize(text, size), h = font.heightAtSize(size) * 0.7;
      const cx = s.width / 2, cy = s.height / 2, x = cx - (w / 2) * Math.cos(ang) + (h / 2) * Math.sin(ang), y = cy - (w / 2) * Math.sin(ang) - (h / 2) * Math.cos(ang);
      p.drawText(text, { x, y, size, font, color:L.rgb(col[0], col[1], col[2]), opacity:op, rotate:L.degrees(ang * 180 / Math.PI) }); });
    return [hlPdfBlob_(await src.save(), base + '-watermarked.pdf', n + ' pages')];
  }
  throw new Error('x');
}
// ---------- v666: Convert tools (Word / Excel / PowerPoint / ZIP / pictures). Everything is made on the phone with small code of our own; nothing is uploaded.
const HL_CRC_ = (() => { const t = new Uint32Array(256); for(let n = 0; n < 256; n++){ let c = n; for(let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function hlCrc_(u8){ let c = 0xFFFFFFFF; for(let i = 0; i < u8.length; i++) c = HL_CRC_[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function hlZipBuild_(files, mime){   // files: [{name, data:Uint8Array}] -> Blob (stored, not squeezed: always valid)
  const enc = new TextEncoder(), parts = [], central = []; let off = 0;
  files.forEach(f => {
    const nm = enc.encode(f.name), crc = hlCrc_(f.data), sz = f.data.length, cd = f.comp || f.data, cs = cd.length, mt = f.comp ? 8 : 0;
    const lh = new DataView(new ArrayBuffer(30)); lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, mt, true); lh.setUint16(12, 0x21, true); lh.setUint32(14, crc, true); lh.setUint32(18, cs, true); lh.setUint32(22, sz, true); lh.setUint16(26, nm.length, true);
    parts.push(new Uint8Array(lh.buffer), nm, cd);
    const ch = new DataView(new ArrayBuffer(46)); ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, mt, true); ch.setUint16(14, 0x21, true); ch.setUint32(16, crc, true); ch.setUint32(20, cs, true); ch.setUint32(24, sz, true); ch.setUint16(28, nm.length, true); ch.setUint32(42, off, true);
    central.push(new Uint8Array(ch.buffer), nm); off += 30 + nm.length + cs;
  });
  let csz = 0; central.forEach(c => csz += c.length);
  const end = new DataView(new ArrayBuffer(22)); end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, csz, true); end.setUint32(16, off, true);
  return new Blob(parts.concat(central, [new Uint8Array(end.buffer)]), { type: mime || 'application/zip' });
}
async function hlZipRead_(buf){   // -> [{name, size, read()}]
  const u = new Uint8Array(buf), dv = new DataView(buf); let e = -1;
  for(let i = u.length - 22; i >= Math.max(0, u.length - 65557); i--){ if(dv.getUint32(i, true) === 0x06054b50){ e = i; break; } }
  if(e < 0) throw new Error('badzip');
  const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true); const out = [], dec = new TextDecoder(); let total = 0;
  if(n > 2000) throw new Error('zipbig');
  for(let k = 0; k < n; k++){
    if(p + 46 > u.length || dv.getUint32(p, true) !== 0x02014b50) throw new Error('badzip');
    const flag = dv.getUint16(p + 8, true), meth = dv.getUint16(p + 10, true), csz = dv.getUint32(p + 20, true), usz = dv.getUint32(p + 24, true), nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
    const name = dec.decode(u.subarray(p + 46, p + 46 + nl)); p += 46 + nl + el + cl;
    if(name.endsWith('/')) continue;
    if(flag & 1) throw new Error('zippw');
    total += usz; if(total > 400 * 1024 * 1024) throw new Error('zipbig');
    out.push({ name, size: usz, read: async () => {
      const lnl = dv.getUint16(lo + 26, true), lel = dv.getUint16(lo + 28, true), s = lo + 30 + lnl + lel, raw = u.subarray(s, s + csz);
      if(meth === 0) return raw.slice();
      if(meth !== 8) throw new Error('zipmeth');
      if(typeof DecompressionStream === 'undefined') throw new Error('nodecomp');
      const ds = new DecompressionStream('deflate-raw'), w = ds.writable.getWriter(); w.write(raw); w.close();
      return new Uint8Array(await new Response(ds.readable).arrayBuffer());
    } });
  }
  return out;
}
async function hlZipText_(entries, name){ const e = entries.find(x => x.name === name); return e ? new TextDecoder().decode(await e.read()) : null; }
function hlXml_(s){ return String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function hlParseXml_(s){ const d = new DOMParser().parseFromString(s, 'application/xml'); if(d.getElementsByTagName('parsererror').length) throw new Error('badoffice'); return d; }
const hlU8_ = s => new TextEncoder().encode(s);
const HL_XMLH_ = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';

// ----- reading the words of a PDF with their places (used for Word and Excel)
async function hlPdfLines_(doc, pageNo){
  const pg = await doc.getPage(pageNo), vp = pg.getViewport({ scale: 1 }), tc = await pg.getTextContent();
  const items = tc.items.filter(t => t.str && t.str.trim() !== '').map(t => ({ s: t.str, x: t.transform[4], y: t.transform[5], w: t.width, h: Math.abs(t.transform[3]) || t.height || 10 }));
  items.sort((a, b) => b.y - a.y || a.x - b.x);
  const lines = [];
  items.forEach(it => { let L = lines.find(l => Math.abs(l.y - it.y) <= Math.max(2, it.h * 0.45)); if(!L){ L = { y: it.y, h: it.h, items: [] }; lines.push(L); } L.items.push(it); L.h = Math.max(L.h, it.h); });
  lines.sort((a, b) => b.y - a.y);
  lines.forEach(l => { l.items.sort((a, b) => a.x - b.x); l.left = l.items[0].x; const last = l.items[l.items.length - 1]; l.right = last.x + last.w; });
  return { lines, width: vp.width, height: vp.height };
}
function hlLineText_(l){ let s = '', prev = null; l.items.forEach(it => { if(prev && it.x - (prev.x + prev.w) > Math.max(1.2, l.h * 0.15) && !/\s$/.test(s) && !/^\s/.test(it.s)) s += ' '; s += it.s; prev = it; }); return s.trim(); }
function hlLineCells_(l){   // split a line into cells where there is a wide gap
  const cells = []; let cur = null, prev = null;
  l.items.forEach(it => { if(!cur || it.x - (prev.x + prev.w) > Math.max(6, l.h * 0.8)){ cur = { x: it.x, x2: it.x + it.w, s: it.s }; cells.push(cur); } else { cur.s += (it.x - (prev.x + prev.w) > Math.max(1.2, l.h * 0.15) ? ' ' : '') + it.s; cur.x2 = it.x + it.w; } prev = it; });
  cells.forEach(c => c.s = c.s.trim()); return cells.filter(c => c.s);
}
function hlMedian_(a){ if(!a.length) return 0; const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; }

// ----- PDF -> Word (.docx)
function hlDocxBuild_(paras){   // paras: [{t, size?, bold?, pb?}]
  let body = '';
  paras.forEach(p => {
    if(p.pb){ body += '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'; return; }
    body += '<w:p><w:pPr><w:spacing w:after="' + (p.gap || 120) + '"/></w:pPr><w:r><w:rPr>' + (p.bold ? '<w:b/><w:bCs/>' : '') + (p.size ? '<w:sz w:val="' + p.size + '"/><w:szCs w:val="' + p.size + '"/>' : '') + '</w:rPr><w:t xml:space="preserve">' + hlXml_(p.t) + '</w:t></w:r></w:p>';
  });
  const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
  return hlZipBuild_([
    { name: '[Content_Types].xml', data: hlU8_(HL_XMLH_ + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>') },
    { name: '_rels/.rels', data: hlU8_(HL_XMLH_ + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>') },
    { name: 'word/_rels/document.xml.rels', data: hlU8_(HL_XMLH_ + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>') },
    { name: 'word/styles.xml', data: hlU8_(HL_XMLH_ + '<w:styles ' + W + '><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Mangal"/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>') },
    { name: 'word/document.xml', data: hlU8_(HL_XMLH_ + '<w:document ' + W + '><w:body>' + body + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>') }
  ], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
}
async function hlPdf2Word_(doc, st){
  const paras = []; let any = false;
  for(let n = 1; n <= doc.numPages; n++){
    st('Page ' + n + ' of ' + doc.numPages + '…');
    const { lines, width } = await hlPdfLines_(doc, n); if(n > 1) paras.push({ pb: true });
    if(!lines.length) continue; any = true;
    const medH = hlMedian_(lines.map(l => l.h)), maxR = Math.max.apply(null, lines.map(l => l.right)), gaps = [];
    for(let i = 1; i < lines.length; i++) gaps.push(lines[i - 1].y - lines[i].y);
    const medGap = hlMedian_(gaps) || medH * 1.2; let cur = null;
    lines.forEach((l, i) => {
      const t = hlLineText_(l); if(!t) return;
      const head = l.h > medH * 1.25, gap = i ? lines[i - 1].y - l.y : 0;
      const prevFull = i && lines[i - 1].right >= maxR - width * 0.06 && !/[.:;?!।]$/.test(cur ? cur.t : '');
      if(cur && !head && !cur.head && gap < medGap * 1.45 && prevFull && Math.abs(l.left - lines[i - 1].left) < width * 0.04){ cur.t += ' ' + t; return; }
      cur = { t, head, bold: head, size: head ? Math.min(40, Math.max(26, Math.round(l.h * 2))) : 0, gap: head ? 160 : (gap > medGap * 1.6 ? 200 : 100) }; paras.push(cur);
    });
  }
  if(!any) throw new Error('scan');
  return hlDocxBuild_(paras);
}

// ----- PDF -> Excel (.xlsx)
function hlColName_(i){ let s = ''; i++; while(i > 0){ const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
function hlXlsxBuild_(sheets){   // sheets: [{name, rows:[[cell...]]}]; cell = string | number
  const used = {}, names = sheets.map((s, i) => { let n = String(s.name || 'Sheet' + (i + 1)).replace(/[\\\/\?\*\[\]:]/g, ' ').trim().slice(0, 28) || 'Sheet' + (i + 1); let k = n, c = 2; while(used[k.toLowerCase()]) k = n.slice(0, 25) + ' ' + (c++); used[k.toLowerCase()] = 1; return k; });
  const files = [
    { name: '[Content_Types].xml', data: hlU8_(HL_XMLH_ + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' + sheets.map((s, i) => '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('') + '</Types>') },
    { name: '_rels/.rels', data: hlU8_(HL_XMLH_ + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>') },
    { name: 'xl/workbook.xml', data: hlU8_(HL_XMLH_ + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + names.map((n, i) => '<sheet name="' + hlXml_(n) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>').join('') + '</sheets></workbook>') },
    { name: 'xl/_rels/workbook.xml.rels', data: hlU8_(HL_XMLH_ + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + sheets.map((s, i) => '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>').join('') + '</Relationships>') }
  ];
  sheets.forEach((s, si) => {
    let x = HL_XMLH_ + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>';
    s.rows.forEach((r, ri) => { x += '<row r="' + (ri + 1) + '">'; r.forEach((c, ci) => { if(c === '' || c == null) return; const ref = hlColName_(ci) + (ri + 1); x += typeof c === 'number' ? '<c r="' + ref + '"><v>' + c + '</v></c>' : '<c r="' + ref + '" t="inlineStr"><is><t xml:space="preserve">' + hlXml_(c) + '</t></is></c>'; }); x += '</row>'; });
    files.push({ name: 'xl/worksheets/sheet' + (si + 1) + '.xml', data: hlU8_(x + '</sheetData></worksheet>') });
  });
  return hlZipBuild_(files, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}
async function hlPdf2Excel_(doc, st, oneSheet){
  const sheets = []; let any = false, all = [];
  for(let n = 1; n <= doc.numPages; n++){
    st('Page ' + n + ' of ' + doc.numPages + '…');
    const { lines } = await hlPdfLines_(doc, n); if(!lines.length) continue; any = true;
    const lc = lines.map(l => hlLineCells_(l)).filter(c => c.length);
    const iv = []; lc.forEach(cs => cs.forEach(c => iv.push([c.x, c.x2]))); iv.sort((p, q) => p[0] - q[0]);
    const cols = []; iv.forEach(v => { const L = cols[cols.length - 1]; if(L && v[0] <= L[1] + 0.5){ L[1] = Math.max(L[1], v[1]); } else cols.push([v[0], v[1]]); });
    const colOf = c => { let b = 0; cols.forEach((q, i) => { if(c.x >= q[0] - 0.5 && c.x <= q[1] + 0.5) b = i; }); return Math.min(b, 39); };
    const asg = lc.map(cs => cs.map(c => ({ c, k: colOf(c) })));
    let map = cols.map((_, i) => i), changed = true;   // join neighbouring columns that are never used in the same row (for example a heading over right-aligned numbers)
    while(changed){ changed = false; const used = {}; asg.forEach((r, ri) => r.forEach(a => { const m = map[a.k]; (used[m] = used[m] || {})[ri] = 1; }));
      const ks = Object.keys(used).map(Number).sort((p, q) => p - q);
      for(let t = 0; t + 1 < ks.length; t++){ const A = used[ks[t]], B = used[ks[t + 1]]; if(!Object.keys(A).some(r => B[r])){ map = map.map(m => m === ks[t + 1] ? ks[t] : m); changed = true; break; } } }
    const rows = asg.map(r => { const out = []; r.forEach(a => { const c = a.c; let ci = map[a.k]; while(out[ci] != null && out[ci] !== '') ci++; const v = /^-?\d{1,15}(\.\d+)?$/.test(c.s.replace(/,/g, '')) && !/^0\d/.test(c.s) ? parseFloat(c.s.replace(/,/g, '')) : c.s; out[ci] = v; }); return Array.from(out, v => v == null ? '' : v); });
    const keep = []; rows.forEach(r => r.forEach((v, ci) => { if(v !== '') keep[ci] = 1; })); const remap = []; let q = 0; keep.forEach((v, ci) => { if(v) remap[ci] = q++; });
    rows.forEach((r, ri) => { const o = []; r.forEach((v, ci) => { if(v !== '') o[remap[ci]] = v; }); rows[ri] = Array.from(o, v => v == null ? '' : v); });
    if(oneSheet) all = all.concat(rows); else sheets.push({ name: 'Page ' + n, rows });
    if(sheets.length > 60) break;
  }
  if(!any) throw new Error('scan');
  if(oneSheet) sheets.push({ name: 'All pages', rows: all.slice(0, 60000) });
  return hlXlsxBuild_(sheets);
}

// ----- PDF -> PowerPoint (.pptx): every page becomes one slide (a picture of the page)
function hlPptxBuild_(slides, aspect){   // slides: [Uint8Array jpg]; aspect = height / width
  const cx = 9144000, cy = Math.round(cx * aspect), NS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
  const REL = t => 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/' + t, RH = HL_XMLH_ + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">';
  const files = [];
  files.push({ name: '[Content_Types].xml', data: hlU8_(HL_XMLH_ + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>' + slides.map((s, i) => '<Override PartName="/ppt/slides/slide' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>').join('') + '</Types>') });
  files.push({ name: '_rels/.rels', data: hlU8_(RH + '<Relationship Id="rId1" Type="' + REL('officeDocument') + '" Target="ppt/presentation.xml"/></Relationships>') });
  files.push({ name: 'ppt/presentation.xml', data: hlU8_(HL_XMLH_ + '<p:presentation ' + NS + '><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>' + slides.map((s, i) => '<p:sldId id="' + (256 + i) + '" r:id="rId' + (i + 3) + '"/>').join('') + '</p:sldIdLst><p:sldSz cx="' + cx + '" cy="' + cy + '"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>') });
  files.push({ name: 'ppt/_rels/presentation.xml.rels', data: hlU8_(RH + '<Relationship Id="rId1" Type="' + REL('slideMaster') + '" Target="slideMasters/slideMaster1.xml"/><Relationship Id="rId2" Type="' + REL('theme') + '" Target="theme/theme1.xml"/>' + slides.map((s, i) => '<Relationship Id="rId' + (i + 3) + '" Type="' + REL('slide') + '" Target="slides/slide' + (i + 1) + '.xml"/>').join('') + '</Relationships>') });
  const emptyTree = '<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree>';
  files.push({ name: 'ppt/slideMasters/slideMaster1.xml', data: hlU8_(HL_XMLH_ + '<p:sldMaster ' + NS + '><p:cSld><p:bg><p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef></p:bg>' + emptyTree + '</p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>') });
  files.push({ name: 'ppt/slideMasters/_rels/slideMaster1.xml.rels', data: hlU8_(RH + '<Relationship Id="rId1" Type="' + REL('slideLayout') + '" Target="../slideLayouts/slideLayout1.xml"/><Relationship Id="rId2" Type="' + REL('theme') + '" Target="../theme/theme1.xml"/></Relationships>') });
  files.push({ name: 'ppt/slideLayouts/slideLayout1.xml', data: hlU8_(HL_XMLH_ + '<p:sldLayout ' + NS + ' type="blank" preserve="1"><p:cSld name="Blank">' + emptyTree + '</p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>') });
  files.push({ name: 'ppt/slideLayouts/_rels/slideLayout1.xml.rels', data: hlU8_(RH + '<Relationship Id="rId1" Type="' + REL('slideMaster') + '" Target="../slideMasters/slideMaster1.xml"/></Relationships>') });
  const clr = (n, v) => '<a:' + n + '><a:srgbClr val="' + v + '"/></a:' + n + '>', ln = '<a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln>', fill = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>';
  files.push({ name: 'ppt/theme/theme1.xml', data: hlU8_(HL_XMLH_ + '<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Office Theme"><a:themeElements><a:clrScheme name="Office"><a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1><a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1>' + clr('dk2', '1F2937') + clr('lt2', 'F3F4F6') + clr('accent1', '4472C4') + clr('accent2', 'ED7D31') + clr('accent3', 'A5A5A5') + clr('accent4', 'FFC000') + clr('accent5', '5B9BD5') + clr('accent6', '70AD47') + clr('hlink', '0563C1') + clr('folHlink', '954F72') + '</a:clrScheme><a:fontScheme name="Office"><a:majorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="Office"><a:fillStyleLst>' + fill + fill + fill + '</a:fillStyleLst><a:lnStyleLst>' + ln + ln + ln + '</a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst>' + fill + fill + fill + '</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>') });
  slides.forEach((jpg, i) => {
    files.push({ name: 'ppt/slides/slide' + (i + 1) + '.xml', data: hlU8_(HL_XMLH_ + '<p:sld ' + NS + '><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr><p:pic><p:nvPicPr><p:cNvPr id="2" name="Page ' + (i + 1) + '"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>') });
    files.push({ name: 'ppt/slides/_rels/slide' + (i + 1) + '.xml.rels', data: hlU8_(RH + '<Relationship Id="rId1" Type="' + REL('slideLayout') + '" Target="../slideLayouts/slideLayout1.xml"/><Relationship Id="rId2" Type="' + REL('image') + '" Target="../media/image' + (i + 1) + '.jpeg"/></Relationships>') });
    files.push({ name: 'ppt/media/image' + (i + 1) + '.jpeg', data: jpg });
  });
  return hlZipBuild_(files, 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
}

// ----- Word / Excel / PowerPoint -> PDF (reads the words of the file; pictures, colours and layout are not kept)
const HL_WIN1252_ = (() => { const m = {}; '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ'.split('').forEach((c, i) => { if(c !== ' ') m[c] = 1; }); return m; })();
function hlLatin_(s){ for(let i = 0; i < s.length; i++){ const c = s.charCodeAt(i); if(!(c === 9 || c === 10 || (c >= 32 && c < 127) || (c >= 160 && c <= 255) || HL_WIN1252_[s[i]])) return false; } return true; }
async function hlXmlOf_(entries, name){ const t = await hlZipText_(entries, name); if(t == null) throw new Error('badoffice'); return hlParseXml_(t); }
const hlKids_ = (el, ln) => Array.from(el.childNodes).filter(n => n.nodeType === 1 && n.localName === ln);
function hlWordParas_(doc){
  const out = [];
  const textOf = p => { let s = ''; (function walk(n){ Array.from(n.childNodes).forEach(c => { if(c.nodeType !== 1) return; const l = c.localName; if(l === 't') s += c.textContent; else if(l === 'tab') s += '    '; else if(l === 'br' || l === 'cr') s += '\n'; else if(l === 'pPr' || l === 'rPrChange') return; else walk(c); }); })(p); return s; };
  const body = doc.getElementsByTagNameNS('*', 'body')[0]; if(!body) throw new Error('badoffice');
  Array.from(body.childNodes).forEach(n => {
    if(n.nodeType !== 1) return;
    if(n.localName === 'p'){
      const ppr = hlKids_(n, 'pPr')[0], st = ppr && hlKids_(ppr, 'pStyle')[0], sid = st ? (st.getAttribute('w:val') || st.getAttributeNS('*', 'val') || '') : '';
      const head = /^(Heading|Title|शीर्षक)/i.test(sid), size = /Title/i.test(sid) ? 20 : /Heading1/i.test(sid) ? 16 : head ? 13.5 : 0;
      out.push({ t: textOf(n), head, size });
    } else if(n.localName === 'tbl'){
      hlKids_(n, 'tr').forEach(tr => out.push({ t: hlKids_(tr, 'tc').map(tc => hlKids_(tc, 'p').map(textOf).join(' ').trim()).join('   |   '), table: true }));
      out.push({ t: '' });
    }
  });
  return out;
}
async function hlReadDocx_(buf){
  const en = await hlZipRead_(buf), doc = await hlXmlOf_(en, 'word/document.xml'); return hlWordParas_(doc);
}
async function hlReadXlsx_(buf){
  const en = await hlZipRead_(buf), wb = await hlXmlOf_(en, 'xl/workbook.xml'), rels = await hlXmlOf_(en, 'xl/_rels/workbook.xml.rels'), relMap = {};
  Array.from(rels.getElementsByTagNameNS('*', 'Relationship')).forEach(r => relMap[r.getAttribute('Id')] = r.getAttribute('Target'));
  const sstXml = await hlZipText_(en, 'xl/sharedStrings.xml'), sst = [];
  if(sstXml) Array.from(hlParseXml_(sstXml).getElementsByTagNameNS('*', 'si')).forEach(si => sst.push(Array.from(si.getElementsByTagNameNS('*', 't')).filter(t => !(t.parentNode.localName === 'rPh')).map(t => t.textContent).join('')));
  const sheets = [];
  for(const sh of Array.from(wb.getElementsByTagNameNS('*', 'sheet'))){
    const rid = sh.getAttribute('r:id') || sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id'); let tg = relMap[rid]; if(!tg) continue;
    tg = tg.replace(/^\//, ''); const path = tg.indexOf('xl/') === 0 ? tg : 'xl/' + tg, x = await hlZipText_(en, path); if(!x) continue;
    const d = hlParseXml_(x), rows = [];
    Array.from(d.getElementsByTagNameNS('*', 'row')).slice(0, 5000).forEach(r => {
      const cells = []; Array.from(r.getElementsByTagNameNS('*', 'c')).forEach(c => {
        const ref = c.getAttribute('r') || '', m = ref.match(/^([A-Z]+)/); if(!m) return; let ci = 0; for(const ch of m[1]) ci = ci * 26 + ch.charCodeAt(0) - 64; ci--; if(ci > 60) return;
        const t = c.getAttribute('t'), vEl = c.getElementsByTagNameNS('*', 'v')[0]; let v = '';
        if(t === 'inlineStr') v = Array.from(c.getElementsByTagNameNS('*', 't')).map(q => q.textContent).join('');
        else if(vEl){ v = vEl.textContent; if(t === 's') v = sst[+v] || ''; else if(t === 'b') v = v === '1' ? 'TRUE' : 'FALSE'; else if(!t || t === 'n'){ const f = parseFloat(v); if(isFinite(f)) v = String(Math.round(f * 1e9) / 1e9); } }
        cells[ci] = v;
      }); rows.push(Array.from(cells, v => v == null ? '' : v));
    });
    sheets.push({ name: sh.getAttribute('name') || 'Sheet', rows });
  }
  return sheets;
}
async function hlReadPptx_(buf){
  const en = await hlZipRead_(buf), pres = await hlXmlOf_(en, 'ppt/presentation.xml'), rels = await hlXmlOf_(en, 'ppt/_rels/presentation.xml.rels'), relMap = {};
  Array.from(rels.getElementsByTagNameNS('*', 'Relationship')).forEach(r => relMap[r.getAttribute('Id')] = r.getAttribute('Target'));
  const slides = [];
  for(const s of Array.from(pres.getElementsByTagNameNS('*', 'sldId'))){
    const rid = s.getAttribute('r:id') || s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id'); let tg = relMap[rid]; if(!tg) continue;
    tg = tg.replace(/^\//, ''); const path = tg.indexOf('ppt/') === 0 ? tg : 'ppt/' + tg.replace(/^\.\.\//, ''), x = await hlZipText_(en, path); if(!x) continue;
    const d = hlParseXml_(x), paras = [];
    Array.from(d.getElementsByTagNameNS('*', 'sp')).forEach(sp => {
      const ph = sp.getElementsByTagNameNS('*', 'ph')[0], isTitle = !!(ph && /title|ctrTitle/i.test(ph.getAttribute('type') || ''));
      Array.from(sp.getElementsByTagNameNS('*', 'p')).forEach(p => { const t = Array.from(p.getElementsByTagNameNS('*', 't')).map(q => q.textContent).join('') ; if(t.trim()) paras.push({ t: t.trim(), title: isTitle }); });
    });
    slides.push(paras);
  }
  return slides;
}
// text -> PDF writer. Latin text uses a normal PDF font; other writing (for example Nepali) is drawn as a picture of the text so it shows correctly.
async function hlTextPdf_(L, items, opt){   // items: [{t, size, bold, indent, gapAfter, brk}]; opt {w,h,m}
  const doc = await L.PDFDocument.create(), fR = await doc.embedFont(L.StandardFonts.Helvetica), fB = await doc.embedFont(L.StandardFonts.HelveticaBold), W = opt.w, H = opt.h, M = opt.m || 50;
  let page = null, y = 0; const np = () => { page = doc.addPage([W, H]); y = H - M; };
  const cv = document.createElement('canvas'), cx = cv.getContext('2d'), FONT = '"Noto Sans Devanagari","Mangal","Nirmala UI",system-ui,sans-serif';
  const measure = (s, size, bold, latin) => { if(latin) return (bold ? fB : fR).widthOfTextAtSize(s, size); cx.font = (bold ? 'bold ' : '') + size + 'px ' + FONT; return cx.measureText(s).width; };
  for(const it of items){
    if(it.brk){ page = null; continue; }
    const size = it.size || 11, lh = size * 1.35, bold = !!it.bold, maxW = W - 2 * M - (it.indent || 0);
    const raw = String(it.t || '').replace(/\r/g, '').split('\n');
    for(const seg of raw){
      const latin = hlLatin_(seg), words = seg.split(/(\s+)/).filter(x => x !== ''), lines = []; let cur = '';
      words.forEach(w => { const tr = cur + w; if(measure(tr, size, bold, latin) <= maxW || !cur.trim()){ cur = tr; } else { lines.push(cur.trimEnd()); cur = w.replace(/^\s+/, ''); } });
      lines.push(cur.trimEnd());
      for(const ln of lines){
        if(!page || y - lh < M) np();
        if(ln.trim()){
          if(latin) page.drawText(ln.replace(/\t/g, '    ').replace(/[\u0080-\u009F]/g, ' '), { x: M + (it.indent || 0), y: y - size, size, font: bold ? fB : fR, color: L.rgb(0.1, 0.1, 0.1) });
          else { const sc = 2, w = Math.ceil(measure(ln, size, bold, false)) + 4; cv.width = w * sc; cv.height = Math.ceil(lh * sc); cx.setTransform(sc, 0, 0, sc, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); cx.font = (bold ? 'bold ' : '') + size + 'px ' + FONT; cx.fillStyle = '#1a1a1a'; cx.textBaseline = 'alphabetic'; cx.fillText(ln, 2, size * 1.05);
            const png = await new Promise(r => cv.toBlob(r, 'image/png')), im = await doc.embedPng(new Uint8Array(await png.arrayBuffer())); page.drawImage(im, { x: M + (it.indent || 0) - 2, y: y - lh + (lh - size * 1.35) / 2 - 1, width: w, height: lh }); }
        }
        y -= lh;
      }
    }
    y -= it.gapAfter == null ? size * 0.5 : it.gapAfter;
  }
  if(!doc.getPageCount()) np();
  cv.width = cv.height = 0; return doc;
}
async function hlWord2Pdf_(file, st){
  st('Reading the Word file…'); const paras = await hlReadDocx_(await file.arrayBuffer()), items = [];
  paras.forEach(p => items.push({ t: p.t, size: p.size || (p.table ? 9.5 : 11), bold: !!p.head, gapAfter: p.head ? 8 : p.table ? 1 : 6 }));
  if(!paras.some(p => p.t.trim())) throw new Error('empty');
  st('Making the PDF…'); return await hlTextPdf_(await hlPdfLib_(), items, { w: 595.28, h: 841.89, m: 56 });
}
async function hlExcel2Pdf_(file, st){
  st('Reading the Excel file…'); const sheets = await hlReadXlsx_(await file.arrayBuffer()), L = await hlPdfLib_(), doc = await L.PDFDocument.create(), fR = await doc.embedFont(L.StandardFonts.Helvetica), fB = await doc.embedFont(L.StandardFonts.HelveticaBold);
  const W = 841.89, H = 595.28, M = 36; let any = false; const cvc = document.createElement('canvas'), cvx = cvc.getContext('2d');
  for(const sh of sheets){
    if(!sh.rows.some(r => r.some(c => String(c).trim()))) continue; any = true; st('Sheet "' + sh.name + '"…');
    const cols = Math.min(30, Math.max.apply(null, sh.rows.map(r => r.length))), asc = s => hlLatin_(String(s)) ? String(s).replace(/\t/g, ' ').replace(/[\u0080-\u009F]/g, ' ') : String(s).replace(/[^\x20-\x7E -ÿ]/g, '?');
    let size = 9; const widths = () => { const w = []; for(let c = 0; c < cols; c++){ let m = 20; sh.rows.slice(0, 400).forEach(r => { if(r[c] != null && r[c] !== '') m = Math.max(m, Math.min(160, fR.widthOfTextAtSize(asc(r[c]), size) + 8)); }); w.push(m); } return w; };
    let cw = widths(); while(cw.reduce((a, b) => a + b, 0) > W - 2 * M && size > 5.5){ size -= 0.5; cw = widths(); }
    const total = cw.reduce((a, b) => a + b, 0), over = total > W - 2 * M; if(over){ const k = (W - 2 * M) / total; cw = cw.map(w => w * k); }
    const lh = size * 1.6; let page = null, y = 0, pn = 0; const np = () => { page = doc.addPage([W, H]); y = H - M; pn++; page.drawText(asc(sh.name) + (pn > 1 ? ' (page ' + pn + ')' : ''), { x: M, y: y - 11, size: 11, font: fB, color: L.rgb(0.1, 0.1, 0.1) }); y -= 24; };
    np();
    for(let ri = 0; ri < sh.rows.length; ri++){ const r = sh.rows[ri];
      if(y - lh < M) np(); let x = M;
      for(let c = 0; c < cols; c++){ const raw = r[c] == null ? '' : String(r[c]);
        if(raw && !hlLatin_(raw)){ cvx.font = (ri === 0 ? 'bold ' : '') + (size * 2) + 'px "Noto Sans Devanagari","Mangal","Nirmala UI",system-ui,sans-serif'; let tt = raw; const mw2 = (cw[c] - 4) * 2; while(tt.length > 1 && cvx.measureText(tt).width > mw2) tt = tt.slice(0, -1);
          cvc.width = Math.ceil(cvx.measureText(tt).width) + 4; cvc.height = Math.ceil(lh * 2); cvx.font = (ri === 0 ? 'bold ' : '') + (size * 2) + 'px "Noto Sans Devanagari","Mangal","Nirmala UI",system-ui,sans-serif'; cvx.fillStyle = '#1a1a1a'; cvx.fillText(tt, 2, size * 2.1);
          const im = await doc.embedPng(new Uint8Array(await (await new Promise(q => cvc.toBlob(q, 'image/png'))).arrayBuffer())); page.drawImage(im, { x: x + 2, y: y - lh + 1, width: cvc.width / 2, height: lh }); x += cw[c]; continue; }
        let t = asc(raw); if(t){ const mw = cw[c] - 4; if(fR.widthOfTextAtSize(t, size) > mw){ while(t.length > 1 && fR.widthOfTextAtSize(t + '…', size) > mw) t = t.slice(0, -1); t += over || t.length ? '' : ''; } page.drawText(t, { x: x + 2, y: y - size, size, font: ri === 0 ? fB : fR, color: L.rgb(0.1, 0.1, 0.1) }); } x += cw[c]; }
      page.drawLine({ start: { x: M, y: y - lh + 2 }, end: { x: M + cw.reduce((a, b) => a + b, 0), y: y - lh + 2 }, thickness: 0.3, color: L.rgb(0.8, 0.8, 0.8) }); y -= lh;
    }
  }
  if(!any) throw new Error('empty'); return doc;
}
async function hlPpt2Pdf_(file, st){
  st('Reading the PowerPoint file…'); const slides = await hlReadPptx_(await file.arrayBuffer()); if(!slides.some(s => s.length)) throw new Error('empty');
  const items = [];
  slides.forEach((s, i) => {
    if(i) items.push({ brk: true });
    items.push({ t: 'Slide ' + (i + 1), size: 9, bold: true, gapAfter: 10 });
    s.forEach(p => items.push(p.title ? { t: p.t, size: 24, bold: true, gapAfter: 14 } : { t: '•  ' + p.t, size: 15, indent: 10, gapAfter: 8 }));
  });
  st('Making the PDF…'); return await hlTextPdf_(await hlPdfLib_(), items, { w: 841.89, h: 473.56, m: 48 });
}

// ----- the new jobs
const HL_CONV_JOBS_ = {
  pdf2word: async () => { const pdfjs = await hlPdfJs_(), doc = await pdfjs.getDocument({ data: (await hlPdfRead_(hlPdfSt_.files[0])).slice() }).promise, b = await hlPdf2Word_(doc, hlPdfSetStatus_); return [{ name: hlPdfBaseName_(hlPdfSt_.files[0]) + '.docx', blob: b, note: doc.numPages + ' pages' }]; },
  pdf2excel: async () => { const pdfjs = await hlPdfJs_(), doc = await pdfjs.getDocument({ data: (await hlPdfRead_(hlPdfSt_.files[0])).slice() }).promise, one = (document.getElementById('pdfOptSheets') || {}).value === 'one', b = await hlPdf2Excel_(doc, hlPdfSetStatus_, one); return [{ name: hlPdfBaseName_(hlPdfSt_.files[0]) + '.xlsx', blob: b, note: doc.numPages + ' pages' }]; },
  pdf2ppt: async () => {
    const pdfjs = await hlPdfJs_(), doc = await pdfjs.getDocument({ data: (await hlPdfRead_(hlPdfSt_.files[0])).slice() }).promise, n = Math.min(doc.numPages, 100), jp = [];
    const p1 = await doc.getPage(1), v = p1.getViewport({ scale: 1 });
    for(let i = 1; i <= n; i++){ hlPdfSetStatus_('Page ' + i + ' of ' + n + '…'); jp.push(new Uint8Array(await (await hlPdfRender1_(pdfjs, doc, i, 1.6, 'image/jpeg', 0.8)).arrayBuffer())); }
    return [{ name: hlPdfBaseName_(hlPdfSt_.files[0]) + '.pptx', blob: hlPptxBuild_(jp, v.height / v.width), note: n + ' slides' + (doc.numPages > n ? ' (first 100 pages)' : '') }];
  },
  word2pdf: async () => { const d = await hlWord2Pdf_(hlPdfSt_.files[0], hlPdfSetStatus_); return [hlPdfBlob_(await d.save(), hlPdfBaseName_(hlPdfSt_.files[0]) + '.pdf', d.getPageCount() + ' pages')]; },
  excel2pdf: async () => { const d = await hlExcel2Pdf_(hlPdfSt_.files[0], hlPdfSetStatus_); return [hlPdfBlob_(await d.save(), hlPdfBaseName_(hlPdfSt_.files[0]) + '.pdf', d.getPageCount() + ' pages')]; },
  ppt2pdf: async () => { const d = await hlPpt2Pdf_(hlPdfSt_.files[0], hlPdfSetStatus_); return [hlPdfBlob_(await d.save(), hlPdfBaseName_(hlPdfSt_.files[0]) + '.pdf', d.getPageCount() + ' pages')]; },
  imgconv: async () => {
    const files = hlPdfSt_.files, val = i => (document.getElementById(i) || {}).value, fmt = val('pdfOptImgTo') || 'jpeg', q = +val('pdfOptImgQ') || 0.85, mx = +val('pdfOptImgMax') || 0, outs = [], ext = { jpeg: 'jpg', png: 'png', webp: 'webp' }[fmt];
    for(let i = 0; i < files.length; i++){
      hlPdfSetStatus_('Picture ' + (i + 1) + ' of ' + files.length + '…'); let bmp; try{ bmp = await createImageBitmap(files[i]); }catch(e){ throw hlPdfFail_('The picture "' + files[i].name + '" could not be opened.'); }
      const k = mx ? Math.min(1, mx / Math.max(bmp.width, bmp.height)) : 1, c = document.createElement('canvas'); c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
      const x = c.getContext('2d'); if(fmt === 'jpeg'){ x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); } x.drawImage(bmp, 0, 0, c.width, c.height);
      const b = await new Promise(r => c.toBlob(r, 'image/' + fmt, fmt === 'png' ? undefined : q)); c.width = c.height = 0;
      if(!b) throw hlPdfFail_('This phone cannot make ' + ext.toUpperCase() + ' pictures. Please choose another type.');
      if(b.type !== 'image/' + fmt) throw hlPdfFail_('This phone cannot make ' + ext.toUpperCase() + ' pictures. Please choose JPG or PNG.');
      outs.push({ name: hlPdfBaseName_(files[i]) + '.' + ext, blob: b, note: bmp.width + '×' + bmp.height + (k < 1 ? ' → ' + c.width + '×' + c.height : '') });
    }
    return outs;
  },
  zipmake: async () => {
    const files = hlPdfSt_.files, used = {}, ents = []; let total = 0;
    for(let i = 0; i < files.length; i++){
      hlPdfSetStatus_('File ' + (i + 1) + ' of ' + files.length + '…'); const data = new Uint8Array(await files[i].arrayBuffer()); total += data.length; if(total > 300 * 1024 * 1024) throw new Error('big');
      let nm = String(files[i].name || 'file').replace(/[\\\/:*?"<>|\u0000-\u001f]/g, '_'), k = nm, c = 2; while(used[k.toLowerCase()]){ const d = nm.lastIndexOf('.'); k = d > 0 ? nm.slice(0, d) + ' (' + c + ')' + nm.slice(d) : nm + ' (' + c + ')'; c++; } used[k.toLowerCase()] = 1;
      const e = { name: k, data }; if(typeof CompressionStream !== 'undefined' && data.length > 200 && !/\.(zip|jpe?g|png|webp|mp4|mp3|docx|xlsx|pptx|pdf|rar|7z|gz)$/i.test(k)){ try{ const cs = new CompressionStream('deflate-raw'), w = cs.writable.getWriter(); w.write(data); w.close(); const z = new Uint8Array(await new Response(cs.readable).arrayBuffer()); if(z.length < data.length) e.comp = z; }catch(er){} }
      ents.push(e);
    }
    const nm = ((document.getElementById('pdfOptZipName') || {}).value || '').replace(/\.zip$/i, '').replace(/[^\w\- ]+/g, '').trim().slice(0, 40) || 'files', b = hlZipBuild_(ents);
    return [{ name: nm + '.zip', blob: b, note: files.length + ' files · ' + hlPdfKB_(total) + ' → ' + hlPdfKB_(b.size) }];
  },
  zipopen: async () => {
    const buf = await hlPdfSt_.files[0].arrayBuffer(), en = await hlZipRead_(buf), outs = [], used = {}; if(!en.length) throw hlPdfFail_('This ZIP file is empty.');
    if(en.length > 150) throw hlPdfFail_('This ZIP has more than 150 files. It is too big to open on the phone.');
    const MIME = { pdf:'application/pdf', jpg:'image/jpeg', jpeg:'image/jpeg', png:'image/png', webp:'image/webp', gif:'image/gif', txt:'text/plain', csv:'text/csv', mp3:'audio/mpeg', mp4:'video/mp4', docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation' };
    for(let i = 0; i < en.length; i++){
      hlPdfSetStatus_('File ' + (i + 1) + ' of ' + en.length + '…'); const data = await en[i].read(); let nm = en[i].name.split('/').pop().replace(/[\\:*?"<>|\u0000-\u001f]/g, '_') || 'file', k = nm, c = 2;
      while(used[k.toLowerCase()]){ const d = nm.lastIndexOf('.'); k = d > 0 ? nm.slice(0, d) + ' (' + c + ')' + nm.slice(d) : nm + ' (' + c + ')'; c++; } used[k.toLowerCase()] = 1;
      outs.push({ name: k, blob: new Blob([data], { type: MIME[(k.split('.').pop() || '').toLowerCase()] || 'application/octet-stream' }), note: en[i].name.indexOf('/') > 0 ? 'from ' + en[i].name.split('/').slice(0, -1).join('/') : '' });
    }
    return outs;
  }
};

// ----- the new tools in the grid
[
  { id:'pdf2word',  icon:'bi-file-earmark-word',  label:'PDF to Word',   desc:'Turn a PDF into a Word file you can edit. The typed words and paragraphs are kept. Pictures and tables are not. A scanned PDF has no words to copy.', accept:'application/pdf,.pdf', kind:'pdf', btn:'Make Word file', grp:'From PDF' },
  { id:'pdf2excel', icon:'bi-file-earmark-excel', label:'PDF to Excel',  desc:'Put the words and numbers of a PDF into an Excel sheet. It works best for PDFs made of tables. Check the result before you use it.', accept:'application/pdf,.pdf', kind:'pdf', btn:'Make Excel file', grp:'From PDF' },
  { id:'pdf2ppt',   icon:'bi-file-earmark-slides',label:'PDF to PowerPoint', desc:'Turn every PDF page into one PowerPoint slide. Each slide is a picture of the page, so the words cannot be edited.', accept:'application/pdf,.pdf', kind:'pdf', btn:'Make PowerPoint file', grp:'From PDF' },
  { id:'word2pdf',  icon:'bi-file-earmark-word',  label:'Word to PDF',   desc:'Turn a Word file (.docx) into a PDF. The words, headings and table rows are kept. Pictures, colours and the exact look are not.', accept:'.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document', kind:'docx', btn:'Make PDF', grp:'To PDF', pick:'Choose a Word file (.docx)' },
  { id:'excel2pdf', icon:'bi-file-earmark-excel', label:'Excel to PDF',  desc:'Turn an Excel file (.xlsx) into a PDF. Every sheet is written as a table. Colours, charts and formulas are not kept; dates may show as numbers.', accept:'.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', kind:'xlsx', btn:'Make PDF', grp:'To PDF', pick:'Choose an Excel file (.xlsx)' },
  { id:'ppt2pdf',   icon:'bi-file-earmark-slides',label:'PowerPoint to PDF', desc:'Turn a PowerPoint file (.pptx) into a PDF. The words of every slide are written on one page. Pictures, colours and the design are not kept.', accept:'.pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation', kind:'pptx', btn:'Make PDF', grp:'To PDF', pick:'Choose a PowerPoint file (.pptx)' },
  { id:'imgconv',   icon:'bi-card-image',         label:'Picture converter', desc:'Change pictures to JPG, PNG or WEBP. You can also make them smaller. You can choose many pictures at once.', multi:true, accept:'image/*', kind:'img', btn:'Convert pictures', grp:'Other' },
  { id:'zipmake',   icon:'bi-file-earmark-zip',   label:'Make ZIP',      desc:'Put many files into one ZIP file, so they are easy to send. You can choose any kind of file.', multi:true, accept:'*/*', kind:'any', btn:'Make ZIP file', grp:'Other', pick:'Choose files' },
  { id:'zipopen',   icon:'bi-folder2-open',       label:'Open ZIP',      desc:'Take the files out of a ZIP file. Then download the files you need. A ZIP with a password cannot be opened.', accept:'.zip,application/zip,application/x-zip-compressed', kind:'zip', btn:'Open ZIP file', grp:'Other', pick:'Choose a ZIP file' }
].forEach(t => HL_PDF_TOOLS_.push(t));
const HL_PDF_GRP_ = { merge:'Organize', split:'Organize', remove:'Organize', extract:'Organize', organize:'Organize', rotate:'Edit', crop:'Edit', numbers:'Edit', watermark:'Edit', compress:'Edit', pdf2jpg:'From PDF', pdf2text:'From PDF', jpg2pdf:'To PDF' };
function hlPdfGridHtml_(){
  const order = ['Organize', 'Edit', 'From PDF', 'To PDF', 'Other']; let h = '';
  order.forEach(g => { const L = HL_PDF_TOOLS_.filter(t => (t.grp || HL_PDF_GRP_[t.id]) === g); if(!L.length) return;
    h += '<div class="hl-pdf-grp" style="grid-column:1/-1; font-size:12px; font-weight:800; color:var(--ink-soft); margin:8px 2px 0;">' + g + '</div>' + L.map(t => '<a class="tool-tile" href="#" data-pdftool="' + t.id + '"><div class="tt-icon"><i class="bi ' + t.icon + '"></i></div><div class="tt-label">' + t.label + '</div></a>').join(''); });
  return h;
}
function hlPdfAccepts_(T, f){
  const n = String(f.name || '').toLowerCase(), t = String(f.type || '');
  switch(T.kind){
    case 'img': return /^image\//.test(t) || /\.(jpe?g|png|webp|gif|bmp)$/.test(n);
    case 'docx': return /\.docx$/.test(n); case 'xlsx': return /\.xlsx$/.test(n); case 'pptx': return /\.pptx$/.test(n);
    case 'zip': return /\.zip$/.test(n) || /zip/.test(t); case 'any': return true;
    default: return /pdf/i.test(t) || /\.pdf$/.test(n);
  }
}
function hlPdfWrongMsg_(T){ return { img:'Please choose picture files (JPG, PNG, WEBP).', docx:'Please choose a Word file that ends with .docx. (An old .doc file must first be saved as .docx.)', xlsx:'Please choose an Excel file that ends with .xlsx. (An old .xls file must first be saved as .xlsx.)', pptx:'Please choose a PowerPoint file that ends with .pptx. (An old .ppt file must first be saved as .pptx.)', zip:'Please choose a ZIP file.' }[T.kind] || 'Please choose a PDF file.'; }
function hlConvOptions_(T, lab, inp){
  switch(T.id){
    case 'pdf2excel': return lab('How to put the pages') + '<select id="pdfOptSheets" ' + inp + '><option value="each">One sheet for each page</option><option value="one">All pages in one sheet</option></select>';
    case 'pdf2ppt': return '<div style="font-size:12px; color:var(--ink-soft);">Up to 100 pages. The slides keep the shape of the PDF pages.</div>';
    case 'imgconv': return lab('Change to') + '<select id="pdfOptImgTo" ' + inp + '><option value="jpeg">JPG (small file)</option><option value="png">PNG (sharp, bigger file)</option><option value="webp">WEBP (smallest)</option></select>' + lab('Quality (JPG and WEBP)') + '<select id="pdfOptImgQ" ' + inp + '><option value="0.92">High</option><option value="0.85" selected>Good</option><option value="0.7">Medium</option><option value="0.5">Low (smallest)</option></select>' + lab('Size') + '<select id="pdfOptImgMax" ' + inp + '><option value="0">Keep the same size</option><option value="2000">Long side 2000 pixels</option><option value="1280">Long side 1280 pixels</option><option value="800">Long side 800 pixels</option></select>';
    case 'zipmake': return lab('Name of the ZIP file') + '<input type="text" id="pdfOptZipName" ' + inp + ' maxlength="40" placeholder="Example: my-files">';
    default: return hlConv2Options_(T, lab, inp);
  }
}


// ---------- v668: more PDF tools (Sign, Add text, Make A4, Black and white, PDF info) ----------
[
  { id:'sign',    icon:'bi-pen',                 label:'Sign PDF',      desc:'Draw your signature with your finger, then put it on the pages you choose. Choose the place and the size.', accept:'application/pdf,.pdf', kind:'pdf', btn:'Sign PDF', grp:'Edit' },
  { id:'addtext', icon:'bi-fonts',               label:'Add text',      desc:'Write a line of text on the pages you choose, for example a name, a date or "Approved". Nepali letters also work.', accept:'application/pdf,.pdf', kind:'pdf', btn:'Add text', grp:'Edit' },
  { id:'makea4',  icon:'bi-file-earmark',        label:'Make A4',       desc:'Change every page to A4 size. Pages are made smaller or bigger to fit, and are not cut.', accept:'application/pdf,.pdf', kind:'pdf', btn:'Make A4 PDF', grp:'Edit' },
  { id:'grayscale',icon:'bi-circle-half',        label:'Black and white', desc:'Make a PDF black and white. This saves ink when you print. Pages are saved as pictures, so the text can no longer be selected.', accept:'application/pdf,.pdf', kind:'pdf', btn:'Make black and white', grp:'Edit' },
  { id:'pdfinfo', icon:'bi-info-circle',         label:'PDF info',      desc:'Change the title and the writer name that are saved inside a PDF. The pages are not changed.', accept:'application/pdf,.pdf', kind:'pdf', btn:'Save PDF info', grp:'Edit' }
].forEach(t => HL_PDF_TOOLS_.push(t));
const HL_POS_OPTS_ = '<option value="br">Bottom, right</option><option value="bl">Bottom, left</option><option value="bc">Bottom, middle</option><option value="mc">Middle</option><option value="tr">Top, right</option><option value="tl">Top, left</option><option value="tc">Top, middle</option>';
function hlConv2Options_(T, lab, inp){
  switch(T.id){
    case 'sign': return lab('Draw your signature here') + '<canvas id="pdfSignPad" width="600" height="220" style="width:100%; height:110px; box-sizing:border-box; border:1.5px dashed var(--line); border-radius:8px; background:#fff; touch-action:none; margin:4px 0;"></canvas><button type="button" class="hl-lc-btn" id="pdfSignClear" style="margin:0 0 8px;">Clear signature</button>'
      + lab('Pages') + '<input type="text" id="pdfOptRange" ' + inp + ' placeholder="Leave empty for all pages. Example: 3 or 1-2">'
      + lab('Place') + '<select id="pdfOptSignPos" ' + inp + '>' + HL_POS_OPTS_ + '</select>' + lab('Size') + '<select id="pdfOptSignSize" ' + inp + '><option value="90">Small</option><option value="140" selected>Medium</option><option value="200">Big</option></select>' + lab('Ink colour') + '<select id="pdfOptSignCol" ' + inp + '><option value="#111111">Black</option><option value="#1b3fb5">Blue</option></select>';
    case 'addtext': return lab('Text') + '<input type="text" id="pdfOptAddText" ' + inp + ' maxlength="80" placeholder="Example: Approved, or your name">'
      + lab('Pages') + '<input type="text" id="pdfOptRange" ' + inp + ' placeholder="Leave empty for all pages. Example: 1, 3-4">'
      + lab('Place') + '<select id="pdfOptTxtPos" ' + inp + '>' + HL_POS_OPTS_ + '</select>' + lab('Letter size') + '<select id="pdfOptTxtSize" ' + inp + '><option value="12">Small</option><option value="18" selected>Medium</option><option value="28">Big</option></select>' + lab('Colour') + '<select id="pdfOptTxtCol" ' + inp + '><option value="#111111">Black</option><option value="#c53030">Red</option><option value="#1b3fb5">Blue</option><option value="#16794c">Green</option></select>';
    case 'grayscale': return lab('Picture quality') + '<select id="pdfOptGrayQ" ' + inp + '><option value="1.6">Good for reading</option><option value="2.2">Sharp (bigger file)</option><option value="1.2">Smaller file</option></select>';
    case 'pdfinfo': return lab('Title') + '<input type="text" id="pdfOptTitle" ' + inp + ' maxlength="120" placeholder="Leave empty to keep as it is">' + lab('Writer name') + '<input type="text" id="pdfOptAuthor" ' + inp + ' maxlength="80" placeholder="Leave empty to keep as it is">' + '<label style="display:flex; gap:8px; align-items:center; font-size:12.5px; margin:4px 0 8px;"><input type="checkbox" id="pdfOptClearInfo"><span>Remove the old writer, subject and words (keywords)</span></label>';
    default: return '';
  }
}
function hlPlace_(pos, pw, ph, w, h, m){
  const x = pos[1] === 'l' ? m : pos[1] === 'r' ? pw - m - w : (pw - w) / 2, y = pos[0] === 'b' ? m : pos[0] === 't' ? ph - m - h : (ph - h) / 2;
  return { x: Math.max(0, x), y: Math.max(0, y) };
}
let hlSignInk_ = false;
function hlPdfWire_(){
  const pad = document.getElementById('pdfSignPad'); if(!pad || pad.dataset.on) return; pad.dataset.on = '1'; hlSignInk_ = false;
  const cx = pad.getContext('2d'); cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.lineWidth = 5; let down = false, lx = 0, ly = 0;
  const pt = e => { const r = pad.getBoundingClientRect(); return [(e.clientX - r.left) * pad.width / r.width, (e.clientY - r.top) * pad.height / r.height]; };
  pad.addEventListener('pointerdown', e => { e.preventDefault(); down = true; try{ pad.setPointerCapture(e.pointerId); }catch(er){} [lx, ly] = pt(e); cx.strokeStyle = (document.getElementById('pdfOptSignCol') || {}).value || '#111'; cx.beginPath(); cx.arc(lx, ly, 2.5, 0, 7); cx.fillStyle = cx.strokeStyle; cx.fill(); hlSignInk_ = true; });
  pad.addEventListener('pointermove', e => { if(!down) return; e.preventDefault(); const [x, y] = pt(e); cx.beginPath(); cx.moveTo(lx, ly); cx.lineTo(x, y); cx.stroke(); lx = x; ly = y; });
  const up = () => { down = false; }; pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
  const clr = document.getElementById('pdfSignClear'); if(clr) clr.onclick = () => { cx.clearRect(0, 0, pad.width, pad.height); hlSignInk_ = false; };
}
async function hlTextPng_(text, px, color){
  const c = document.createElement('canvas'), x = c.getContext('2d'), F = (px * 2) + 'px "Noto Sans Devanagari","Mangal","Nirmala UI",system-ui,sans-serif';
  x.font = F; const w = Math.ceil(x.measureText(text).width) + 8, h = Math.ceil(px * 2 * 1.5); c.width = w; c.height = h; x.font = F; x.fillStyle = color; x.textBaseline = 'alphabetic'; x.fillText(text, 4, px * 2 * 1.1);
  const b = await new Promise(r => c.toBlob(r, 'image/png')); c.width = c.height = 0; return { bytes: new Uint8Array(await b.arrayBuffer()), w: w / 2, h: h / 2 };
}
const hlHexRgb_ = (L, hx) => L.rgb(parseInt(hx.slice(1, 3), 16) / 255, parseInt(hx.slice(3, 5), 16) / 255, parseInt(hx.slice(5, 7), 16) / 255);
Object.assign(HL_CONV_JOBS_, {
  sign: async () => {
    const val = i => (document.getElementById(i) || {}).value, pad = document.getElementById('pdfSignPad');
    if(!hlSignInk_ || !pad) throw hlPdfFail_('Please draw your signature first.');
    const L = await hlPdfLib_(), src = await hlPdfOpen_(L, await hlPdfRead_(hlPdfSt_.files[0])), n = src.getPageCount(), pages = hlPdfParseRange_(val('pdfOptRange'), n, false);
    if(!pages) throw hlPdfFail_('The page numbers are not correct. This PDF has ' + n + ' pages. Example: 3 or 1-2');
    // cut the empty space round the signature
    const cx = pad.getContext('2d'), d = cx.getImageData(0, 0, pad.width, pad.height).data; let x0 = pad.width, y0 = pad.height, x1 = 0, y1 = 0;
    for(let y = 0; y < pad.height; y++) for(let x = 0; x < pad.width; x++) if(d[(y * pad.width + x) * 4 + 3] > 20){ if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; if(y > y1) y1 = y; }
    const pw = Math.min(pad.width, x1 - x0 + 12), ph = Math.min(pad.height, y1 - y0 + 12), cc = document.createElement('canvas'); cc.width = pw; cc.height = ph; cc.getContext('2d').drawImage(pad, Math.max(0, x0 - 6), Math.max(0, y0 - 6), pw, ph, 0, 0, pw, ph);
    const png = await new Promise(r => cc.toBlob(r, 'image/png')), img = await src.embedPng(new Uint8Array(await png.arrayBuffer())), w = +val('pdfOptSignSize') || 140, h = w * ph / pw;
    pages.forEach(p => { const pg = src.getPage(p - 1), s = pg.getSize(), ww = Math.min(w, s.width * 0.6), hh = ww * ph / pw, pos = hlPlace_(val('pdfOptSignPos') || 'br', s.width, s.height, ww, hh, 36); pg.drawImage(img, { x: pos.x, y: pos.y, width: ww, height: hh }); });
    return [hlPdfBlob_(await src.save(), hlPdfBaseName_(hlPdfSt_.files[0]) + '-signed.pdf', pages.length + (pages.length === 1 ? ' page signed' : ' pages signed'))];
  },
  addtext: async () => {
    const val = i => (document.getElementById(i) || {}).value, text = String(val('pdfOptAddText') || '').trim(); if(!text) throw hlPdfFail_('Write the text first.');
    const L = await hlPdfLib_(), src = await hlPdfOpen_(L, await hlPdfRead_(hlPdfSt_.files[0])), n = src.getPageCount(), pages = hlPdfParseRange_(val('pdfOptRange'), n, false);
    if(!pages) throw hlPdfFail_('The page numbers are not correct. This PDF has ' + n + ' pages. Example: 1, 3-4');
    const size = +val('pdfOptTxtSize') || 18, col = val('pdfOptTxtCol') || '#111111', latin = hlLatin_(text), font = latin ? await src.embedFont(L.StandardFonts.Helvetica) : null;
    const png = latin ? null : await hlTextPng_(text, size, col), img = png ? await src.embedPng(png.bytes) : null;
    pages.forEach(p => { const pg = src.getPage(p - 1), s = pg.getSize(); let w, h;
      if(latin){ w = font.widthOfTextAtSize(text.replace(/[\u0080-\u009F]/g, ' '), size); h = size; const pos = hlPlace_(val('pdfOptTxtPos') || 'br', s.width, s.height, w, h, 36); pg.drawText(text.replace(/[\u0080-\u009F]/g, ' '), { x: pos.x, y: pos.y, size, font, color: hlHexRgb_(L, col) }); }
      else { const sc = Math.min(1, (s.width - 72) / png.w); w = png.w * sc; h = png.h * sc; const pos = hlPlace_(val('pdfOptTxtPos') || 'br', s.width, s.height, w, h, 36); pg.drawImage(img, { x: pos.x, y: pos.y, width: w, height: h }); } });
    return [hlPdfBlob_(await src.save(), hlPdfBaseName_(hlPdfSt_.files[0]) + '-text.pdf', pages.length + (pages.length === 1 ? ' page' : ' pages'))];
  },
  makea4: async () => {
    const L = await hlPdfLib_(), src = await hlPdfOpen_(L, await hlPdfRead_(hlPdfSt_.files[0])), out = await L.PDFDocument.create(), n = src.getPageCount();
    for(let i = 0; i < n; i++){
      hlPdfSetStatus_('Page ' + (i + 1) + ' of ' + n + '…'); const sp = src.getPage(i), s = sp.getSize(), rot = ((sp.getRotation().angle % 360) + 360) % 360, sw = rot % 180 ? s.height : s.width, sh = rot % 180 ? s.width : s.height;
      const land = sw > sh * 1.05, PW = land ? 841.89 : 595.28, PH = land ? 595.28 : 841.89, emb = await out.embedPage(sp), k = Math.min(PW / sw, PH / sh), pg = out.addPage([PW, PH]);
      if(rot === 0){ const w = s.width * k, h = s.height * k; pg.drawPage(emb, { x: (PW - w) / 2, y: (PH - h) / 2, width: w, height: h }); }
      else { const w = s.width * k, h = s.height * k, W2 = sw * k, H2 = sh * k, ox = (PW - W2) / 2, oy = (PH - H2) / 2, o = rot === 90 ? { x: ox + W2, y: oy } : rot === 180 ? { x: ox + W2, y: oy + H2 } : { x: ox, y: oy + H2 }; pg.drawPage(emb, { x: o.x, y: o.y, width: w, height: h, rotate: L.degrees(rot) }); }
    }
    return [hlPdfBlob_(await out.save(), hlPdfBaseName_(hlPdfSt_.files[0]) + '-A4.pdf', n + (n === 1 ? ' page' : ' pages'))];
  },
  grayscale: async () => {
    const pdfjs = await hlPdfJs_(), bytes = await hlPdfRead_(hlPdfSt_.files[0]), doc = await pdfjs.getDocument({ data: bytes.slice() }).promise, n = doc.numPages, sc = +(document.getElementById('pdfOptGrayQ') || {}).value || 1.6, L = await hlPdfLib_(), out = await L.PDFDocument.create();
    for(let i = 1; i <= n; i++){
      hlPdfSetStatus_('Page ' + i + ' of ' + n + '…'); const pg = await doc.getPage(i), v1 = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: sc }), c = document.createElement('canvas'); c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); await pg.render({ canvasContext: x, viewport: vp }).promise;
      const im = x.getImageData(0, 0, c.width, c.height), d = im.data; for(let k = 0; k < d.length; k += 4){ const g = d[k] * 0.299 + d[k + 1] * 0.587 + d[k + 2] * 0.114; d[k] = d[k + 1] = d[k + 2] = g; } x.putImageData(im, 0, 0);
      const jb = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.75)); c.width = c.height = 0; const img = await out.embedJpg(new Uint8Array(await jb.arrayBuffer())); out.addPage([v1.width, v1.height]).drawImage(img, { x: 0, y: 0, width: v1.width, height: v1.height });
    }
    return [hlPdfBlob_(await out.save(), hlPdfBaseName_(hlPdfSt_.files[0]) + '-bw.pdf', n + (n === 1 ? ' page' : ' pages'))];
  },
  pdfinfo: async () => {
    const val = i => (document.getElementById(i) || {}).value, L = await hlPdfLib_(), src = await hlPdfOpen_(L, await hlPdfRead_(hlPdfSt_.files[0])), t = String(val('pdfOptTitle') || '').trim(), a = String(val('pdfOptAuthor') || '').trim(), clr = !!(document.getElementById('pdfOptClearInfo') || {}).checked;
    if(!t && !a && !clr) throw hlPdfFail_('Write a title or a writer name first.');
    if(clr){ src.setAuthor(''); src.setSubject(''); src.setKeywords([]); src.setCreator(''); src.setProducer(''); }
    if(t) src.setTitle(t); if(a) src.setAuthor(a);
    return [hlPdfBlob_(await src.save(), hlPdfBaseName_(hlPdfSt_.files[0]) + '-info.pdf', 'saved')];
  }
});

function hlPdfInit_(){
  const grid = document.getElementById('pdfToolsGrid'); if(!grid || grid.dataset.done) return; grid.dataset.done = '1';
  grid.innerHTML = hlPdfGridHtml_();
  grid.querySelectorAll('[data-pdftool]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); hlPdfOpenTool_(a.dataset.pdftool); }));
  document.getElementById('pdfPickBtn').addEventListener('click', () => document.getElementById('hlPdfFileInput').click());
  document.getElementById('hlPdfFileInput').addEventListener('change', async (e) => {
    const T = hlPdfSt_.tool, list = Array.from(e.target.files || []); e.target.value = ''; if(!list.length) return;
    const ok = list.filter(f => hlPdfAccepts_(T, f));
    if(!ok.length){ hlPdfRender_(); hlPdfSetStatus_(hlPdfWrongMsg_(T), true); return; }
    if(ok.some(f => f.size > HL_PDF_MAX_BYTES_)){ hlPdfRender_(); hlPdfSetStatus_(hlPdfErr_(new Error('big')), true); return; }
    hlPdfSt_.files = T.multi ? hlPdfSt_.files.concat(ok).slice(0, 40) : [ok[0]]; hlPdfSt_.pages = null; hlPdfSt_.outputs = []; hlPdfOrg_ = null;
    await hlPdfAfterFiles_();
  });
}

/* ---- the website mark: "Health Loksewa Hub" at the bottom of every page of a PDF made here. Premium students and an owner switch-off (App Settings: pdf_watermark = off) get clean files. ---- */
async function hlPdfStamp_(outs){
  let wm = null; try{ wm = window.hlPdfWmDecide_ ? await window.hlPdfWmDecide_() : null; }catch(e){ wm = null; }   // the mark is OFF unless the owner switches it on in App Settings (pdf_watermark = on)
  if(!wm) return outs;
  const L = await hlPdfLib_(), res = [];
  for(const o of outs){
    if(!o || !o.blob || o.blob.type !== 'application/pdf'){ res.push(o); continue; }
    try{
      hlPdfSetStatus_('Adding the mark…');
      const doc = await L.PDFDocument.load(await o.blob.arrayBuffer(), { ignoreEncryption: true }), font = await doc.embedFont(L.StandardFonts.HelveticaBold), size = 9, text = String(wm.text || 'Health Loksewa Hub'), tw = font.widthOfTextAtSize(text, size);
      doc.getPages().forEach(pg => {
        const W = pg.getWidth(), H = pg.getHeight(), r = ((pg.getRotation().angle % 360) + 360) % 360, col = L.rgb(0.45, 0.45, 0.45), o2 = { size, font, color: col };
        if(r === 90) pg.drawText(text, Object.assign({ x: W - 12, y: (H - tw) / 2, rotate: L.degrees(90) }, o2));
        else if(r === 180) pg.drawText(text, Object.assign({ x: (W + tw) / 2, y: H - 12, rotate: L.degrees(180) }, o2));
        else if(r === 270) pg.drawText(text, Object.assign({ x: 12, y: (H + tw) / 2, rotate: L.degrees(270) }, o2));
        else pg.drawText(text, Object.assign({ x: (W - tw) / 2, y: 12 }, o2));
      });
      res.push(Object.assign({}, o, { blob: new Blob([await doc.save()], { type: 'application/pdf' }) }));
    }catch(e){ res.push(o); }
  }
  return res;
}
