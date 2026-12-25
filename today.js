/* Health Loksewa: "Today" strip at the top of the Home page: Nepali date, Nepal time, today's health day, and the time you spent on this website today.
   - The date and time are worked out on your own device (Nepal time, UTC+5:45). Nothing is sent anywhere.
   - The health day comes from the same Health Days list as the Health days page (action=siteHealthDays); if there is none in the next 30 days, the box points to the Health days page.
   - Time on the website is counted only while this page is open and visible, and is kept ONLY in this browser (localStorage). It is never sent to us.
   - Text is drawn with textContent only. Whatever fails, the strip hides the part that failed. */
(function(){
  'use strict';
  var BS_START_YEAR = 2081, BS_ANCHOR_UTC = Date.UTC(2024, 3, 13);   /* 1 Baisakh 2081 = 13 April 2024 */
  var BS_LEN = [[31,32,31,32,31,30,30,30,29,30,29,31],[31,31,32,31,31,31,30,29,30,29,30,30],[31,31,32,31,31,31,30,29,30,29,30,30],[31,31,32,31,31,30,30,30,29,30,30,30],[31,32,31,32,30,31,30,30,29,30,30,30],[30,32,31,32,31,30,30,30,29,30,30,30],[31,31,32,31,31,31,30,30,29,30,30,30],[30,31,32,32,30,31,30,30,29,30,30,30],[30,32,31,32,31,30,30,30,29,30,30,30],[30,32,31,32,31,30,30,30,29,30,30,30]];   /* days in each Nepali month, 2081 to 2090 (from the same calendar data the app uses) */
  var NE_MONTHS = ['बैशाख','जेठ','असार','श्रावण','भदौ','आश्विन','कार्तिक','मंसिर','पौष','माघ','फाल्गुन','चैत्र'];
  var NE_DAYS = ['आइतबार','सोमबार','मंगलबार','बुधबार','बिहीबार','शुक्रबार','शनिबार'];
  var NE_DIG = '०१२३४५६७८९';
  var EN_MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var EN_MON3 = EN_MONTHS.map(function(m){ return m.slice(0, 3); });
  function neNum(n, pad){ var s = String(n); if(pad && s.length < pad) s = new Array(pad - s.length + 1).join('0') + s; return s.replace(/\d/g, function(d){ return NE_DIG.charAt(+d); }); }
  function nepalNow(ms){ return new Date((typeof ms === 'number' ? ms : Date.now()) + 5.75 * 3600e3); }   /* read it with the getUTC... methods */
  function toBs(utcMidnightMs){   /* Nepal calendar date (UTC midnight of that day) -> {y, m (0-11), d} or null outside 2081-2090 */
    var diff = Math.round((utcMidnightMs - BS_ANCHOR_UTC) / 86400000);
    if(!(diff >= 0)) return null;
    for(var yi = 0; yi < BS_LEN.length; yi++){
      for(var mi = 0; mi < 12; mi++){
        var L = BS_LEN[yi][mi];
        if(diff < L) return { y: BS_START_YEAR + yi, m: mi, d: diff + 1 };
        diff -= L;
      }
    }
    return null;
  }
  function pad2(n){ return (n < 10 ? '0' : '') + n; }
  function dayKey(n){ return n.getUTCFullYear() + '-' + pad2(n.getUTCMonth() + 1) + '-' + pad2(n.getUTCDate()); }
  function parseHd(text, year){   /* "7 April" or "April 7" -> UTC midnight of that date in `year`; anything else (e.g. "second Thursday in March") -> null */
    var s = String(text || '').trim().replace(/\s+/g, ' '), m = /^(\d{1,2})\s+([A-Za-z]{3,9})\.?$/.exec(s), mon, day;
    if(m){ day = +m[1]; mon = m[2]; } else { m = /^([A-Za-z]{3,9})\.?\s+(\d{1,2})$/.exec(s); if(!m) return null; mon = m[1]; day = +m[2]; }
    var mi = EN_MON3.indexOf(mon.slice(0, 3).replace(/^./, function(c){ return c.toUpperCase(); }).slice(0, 3));
    if(mi < 0 || EN_MONTHS[mi].toLowerCase().indexOf(mon.toLowerCase()) !== 0 || day < 1 || day > 31) return null;
    var t = Date.UTC(year, mi, day); return new Date(t).getUTCMonth() === mi ? t : null;
  }
  function nextHealthDay(list, todayUtc){   /* nearest health day from today to 30 days ahead: {title, days} or null */
    var best = null, y = new Date(todayUtc).getUTCFullYear();
    (list || []).forEach(function(h){
      if(!h || typeof h.title !== 'string') return;
      [y, y + 1].forEach(function(yr){
        var t = parseHd(h.date, yr); if(t === null || t < todayUtc) return;
        var days = Math.round((t - todayUtc) / 86400000);
        if(days <= 30 && (best === null || days < best.days)) best = { title: h.title, days: days };
      });
    });
    return best;
  }
  if(typeof module !== 'undefined' && module.exports){ module.exports = { toBs: toBs, parseHd: parseHd, nextHealthDay: nextHealthDay, neNum: neNum, nepalNow: nepalNow, BS_LEN: BS_LEN }; return; }

  var sec = document.getElementById('todaystrip');
  var $ = function(id){ return document.getElementById(id); };
  /* each value is written to the Home boxes AND to the chips in the second header bar (wide screens), whichever exist */
  function Multi(ids){ var o = {}; Object.defineProperty(o, 'textContent', { set: function(v){ ids.forEach(function(i){ var e = $(i); if(e) e.textContent = v; }); } }); Object.defineProperty(o, 'title', { set: function(v){ ids.forEach(function(i){ var e = $(i); if(e) e.title = v; }); } }); return o; }
  var elNe = Multi(['tsNe', 'tsNe2']), elAd = { _v: '', set textContent(v){ this._v = v; Multi(['tsAd', 'tsAd2']).textContent = v; }, get textContent(){ return this._v; } }, elClock = Multi(['tsClock', 'tsClock2']), elHdT = Multi(['tsHdTitle', 'tsHdTitle2']), elHdS = Multi(['tsHdSub', 'tsHdSub2']), elSpent = Multi(['tsSpent', 'tsSpent2']), elVisit = Multi(['tsVisit', 'tsVisit2']);
  /* chips in the second header bar */
  (function mount(tries){
    var bar = document.getElementById('subBar');
    if(!bar){ if(tries < 30) setTimeout(function(){ mount(tries + 1); }, 100); return; }
    if(document.getElementById('subMid')) return;
    var ic = { d:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', c:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', h:'<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/>', t:'<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/>' };
    function chip(tag, cls, icon, k, vId, sId, href){
      var e = document.createElement(tag); e.className = 'sm-chip ' + cls; if(href) e.href = href;
      e.innerHTML = '<span class="sm-ic"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ic[icon] + '</svg></span><span class="sm-tx"><span class="sm-k"></span><b class="sm-v" id="' + vId + '"></b></span>';
      e.querySelector('.sm-k').textContent = k;
      if(sId){ var s2 = document.createElement('span'); s2.className = 'sm-s'; s2.id = sId; e.querySelector('.sm-tx').appendChild(s2); }
      return e;
    }
    var mid = document.createElement('div'); mid.id = 'subMid'; mid.className = 'sub-mid'; mid.setAttribute('aria-label', 'Today');
    mid.appendChild(chip('div', 'sm-date', 'd', 'Today', 'tsNe2', 'tsAd2'));
    mid.appendChild(chip('div', 'sm-time', 'c', 'Nepal time', 'tsClock2'));
    mid.appendChild(chip('a', 'sm-hd', 'h', 'Health day', 'tsHdTitle2', 'tsHdSub2', 'health-days.html'));
    mid.appendChild(chip('div', 'sm-here', 't', 'Time here', 'tsSpent2'));
    var wrap = bar.querySelector('.subwrap') || bar, r = wrap.querySelector('.sub-r');
    wrap.insertBefore(mid, r || null);
    document.getElementById('tsNe2').lang = 'ne'; document.getElementById('tsHdTitle2').textContent = 'Calendar'; document.getElementById('tsHdSub2').textContent = 'All health days';
    if(tries > 0){ lastDay = ''; paintDate(nepalNow()); elClock.textContent = clockText(nepalNow()); elSpent.textContent = human(todayBase + visitSecs); elVisit.textContent = 'This visit ' + mmss(visitSecs); if(lastHd) showHd(lastHd); }
  })(0);
  /* ---- date and clock ---- */
  var lastDay = '';
  function paintDate(n){
    var k = dayKey(n); if(k === lastDay) return; lastDay = k;
    var utc = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()), bs = toBs(utc);
    elAd.textContent = n.getUTCDate() + ' ' + EN_MON3[n.getUTCMonth()] + ' ' + n.getUTCFullYear();
    elNe.textContent = bs ? neNum(bs.d, 2) + ' ' + NE_MONTHS[bs.m] + ' ' + neNum(bs.y) : NE_DAYS[n.getUTCDay()];
    try{ elNe.title = (bs ? NE_DAYS[n.getUTCDay()] + ', ' + neNum(bs.d, 2) + ' ' + NE_MONTHS[bs.m] + ' ' + neNum(bs.y) : NE_DAYS[n.getUTCDay()]) + ' (' + elAd.textContent + ')'; }catch(e){}
  }
  function clockText(n){ var h = n.getUTCHours(), ap = h >= 12 ? 'PM' : 'AM'; h = h % 12; if(h === 0) h = 12; return pad2(h) + ':' + pad2(n.getUTCMinutes()) + ':' + pad2(n.getUTCSeconds()) + ' ' + ap; }

  /* ---- time on this website (this browser only) ---- */
  var visitSecs = 0, todayBase = 0, storeKey = '';
  function loadToday(n){ storeKey = 'hl_site_secs_' + dayKey(n); try { todayBase = Math.max(0, Math.min(86400, parseInt(localStorage.getItem(storeKey), 10) || 0)); } catch(e){ todayBase = 0; } }
  function saveToday(){ try { localStorage.setItem(storeKey, String(Math.min(86400, todayBase + visitSecs))); } catch(e){} }
  function human(sec){ var m = Math.floor(sec / 60), h = Math.floor(m / 60); if(h >= 1) return h + ' h ' + pad2(m % 60) + ' min'; if(m >= 1) return m + ' min'; return sec + ' sec'; }
  function mmss(sec){ return pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60); }

  function tick(){
    var n = nepalNow();
    var k = dayKey(n);
    if(storeKey !== 'hl_site_secs_' + k){ saveToday(); todayBase += visitSecs; visitSecs = 0; loadToday(n); }   /* a new day started while the page stayed open */
    paintDate(n);
    elClock.textContent = clockText(n);
    if(!document.hidden){ visitSecs++; if(visitSecs % 10 === 0) saveToday(); }
    elSpent.textContent = human(todayBase + visitSecs);
    elVisit.textContent = 'This visit ' + mmss(visitSecs);
  }
  loadToday(nepalNow());
  tick(); if(sec) sec.hidden = false;
  var timer = setInterval(tick, 1000);
  document.addEventListener('visibilitychange', function(){ if(document.hidden) saveToday(); });
  window.addEventListener('pagehide', saveToday);

  /* ---- health day ---- */
  var KEY = 'hl_today_hd_v1';
  var lastHd = null;
  function showHd(list){
    lastHd = list;
    var n = nepalNow(), today = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()), b = nextHealthDay(list, today);
    if(!b){ elHdT.textContent = 'Health days'; elHdS.textContent = 'See all days and themes'; return; }
    elHdT.textContent = b.title.slice(0, 70);
    elHdS.textContent = b.days === 0 ? 'Today' : (b.days === 1 ? 'Tomorrow' : 'In ' + b.days + ' days');
  }
  function cleanList(j){
    if(!j || !Array.isArray(j.days)) return null;
    var out = []; j.days.slice(0, 500).forEach(function(h){ if(h && typeof h.title === 'string' && typeof h.date === 'string') out.push({ title: h.title.replace(/\s+/g, ' ').trim().slice(0, 120), date: h.date.slice(0, 60) }); });
    return out;
  }
  var S = window.HLSite && window.HLSite.SITE, api = S && typeof S.api === 'string' ? S.api : '';
  var cached = null; try { cached = cleanList({ days: JSON.parse(localStorage.getItem(KEY) || 'null') }); } catch(e){}
  if(cached) showHd(cached);
  if(/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,}\/exec$/.test(api)){
    var go = function(){
      var ctl = ('AbortController' in window) ? new AbortController() : null, to = setTimeout(function(){ try{ if(ctl) ctl.abort(); }catch(e){} }, 8000);
      fetch(api + '?action=siteHealthDays', ctl ? { signal: ctl.signal } : undefined).then(function(r){ return r.json(); }).then(function(j){
        clearTimeout(to); var l = cleanList(j); if(l === null) return;
        try { localStorage.setItem(KEY, JSON.stringify(l)); } catch(e){}
        showHd(l);
      }).catch(function(){ clearTimeout(to); });
    };
    if('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 3000 }); else setTimeout(go, 800);
  }
})();
