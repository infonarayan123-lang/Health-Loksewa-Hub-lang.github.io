/* Coloured vertical list of the exams (PHO, HA, SN ...), one flat colour per exam. Used on the Past questions and Mock tests pages. */
(function(){
  'use strict';
  var EX = [
    ['pho', 'PHO', 'Public Health Officer (PHO)', '#0D7377'],
    ['ha', 'HA', 'Health Assistant (HA)', '#1D4ED8'],
    ['sn', 'SN', 'Staff Nurse (SN)', '#BE185D'],
    ['ahw', 'AHW', 'Auxiliary Health Worker (AHW)', '#B45309'],
    ['anm', 'ANM', 'Auxiliary Nurse Midwife (ANM)', '#7C3AED'],
    ['ha_license', 'HAL', 'Health Assistant Licence (NHPC)', '#15803D'],
    ['bph_license', 'BPH', 'BPH Licence (NHPC)', '#C2410C']
  ];
  function el(t, c, x){ var e = document.createElement(t); if(c) e.className = c; if(x != null) e.textContent = x; return e; }
  function render(box, o){
    o = o || {}; while(box.firstChild) box.removeChild(box.firstChild); box.classList.add('exl');
    EX.forEach(function(x){
      var link = typeof o.href === 'function' ? o.href(x[0]) : '', row = link ? el('a', 'exrow') : el('button', 'exrow'); if(link){ row.href = link; row.rel = 'noopener'; } else row.type = 'button';
      row.style.setProperty('--c', x[3]); row.setAttribute('data-ex', x[0]);
      var tile = el('span', 'extile', x[1]); tile.setAttribute('aria-hidden', 'true'); var tx = el('span', 'extx'); tx.appendChild(el('span', 'exname', x[2]));
      var sub = typeof o.sub === 'function' ? o.sub(x[0]) : ''; if(sub) tx.appendChild(el('span', 'exsub', sub));
      row.appendChild(tile); row.appendChild(tx); row.appendChild(el('span', 'exgo', '\u203A')); row.getElementsByClassName('exgo')[0].setAttribute('aria-hidden', 'true');
      if(o.selected === x[0]){ row.classList.add('on'); row.setAttribute('aria-pressed', 'true'); } else if(!link) row.setAttribute('aria-pressed', 'false');
      if(!link && o.onPick) row.addEventListener('click', function(){ o.onPick(x[0]); });
      box.appendChild(row);
    });
  }
  window.HLExamList = { exams: EX, render: render, color: function(k){ for(var i = 0; i < EX.length; i++) if(EX[i][0] === k) return EX[i][3]; return '#0D7377'; } };
})();
