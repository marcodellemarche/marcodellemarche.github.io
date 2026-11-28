(function () {
  'use strict';

  var T = {
    en: {
      online: 'online', building: 'building', offs: 'off', meter: 'meter', light: 'light', lang: 'lang',
      selector: 'Article selector', sheet: 'sheet', for: 'for', stack: 'stack', status: 'status', year: 'year', where: 'where',
      open: 'Open', read: 'Read', play: 'Play',
      who: { me: 'me', family: 'family', friends: 'friends', grandma: 'grandma', gym: 'the gym', visitors: 'visitors', readers: 'readers' }
    },
    it: {
      online: 'online', building: 'in corso', offs: 'spenti', meter: 'contatore', light: 'luce', lang: 'lingua',
      selector: 'Selettore articoli', sheet: 'tavola', for: 'per', stack: 'tecnologie', status: 'stato', year: 'anno', where: 'dove',
      open: 'Apri', read: 'Leggi', play: 'Gioca',
      who: { me: 'io', family: 'famiglia', friends: 'amici', grandma: 'nonna', gym: 'palestra', visitors: 'visitatori', readers: 'lettori' }
    }
  };
  var STATUS = {
    en: { online: 'online', building: 'building', off: 'off', published: 'published' },
    it: { online: 'online', building: 'in corso', off: 'spento', published: 'pubblicato' }
  };
  var RAILS = [
    { id: 'home', label: { en: 'home', it: 'casa' }, sub: { en: 'self-hosted', it: 'self-hosted' } },
    { id: 'workshop', label: { en: 'workshop', it: 'bottega' }, sub: { en: 'hardware and games', it: 'hardware e giochi' } },
    { id: 'web', label: { en: 'web', it: 'web' }, sub: { en: 'sites for people', it: 'siti per le persone' } },
    { id: 'work', label: { en: 'work', it: 'lavoro' }, sub: { en: 'storage @ Cubbit', it: 'storage @ Cubbit' } }
  ];
  var SVG_IT = { 'transcribe': 'trascrive', 'model': 'modello', 'voice': 'voce', 'read only': 'sola lettura' };
  var ANGLES = [-60, -20, 20, 60];

  var root = document.documentElement;
  var cover = document.getElementById('cover');
  var state = { open: null, last: {}, lang: detectLang(), dark: root.classList.contains('dark'), manualTheme: false, art: 0, drag: false, flick: 0 };
  var projects = [];
  var svgCache = {};

  function detectLang() {
    try {
      var l = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
      return l.toLowerCase().indexOf('it') === 0 ? 'it' : 'en';
    } catch (e) { return 'en'; }
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function t() { return T[state.lang]; }
  function whoText(p) { return t().who[p.who] || p.who; }
  function byId(id) { return projects.filter(function (p) { return p.id === id; })[0]; }

  function moduleHtml(p, rail) {
    var top = '<span class="mtop"><span>' + esc(p.code) + '</span><span class="led ' + (p.status === 'published' ? 'online' : esc(p.status)) + '"></span></span>';
    var foot = '<span class="mname">' + esc(p.name) + '</span><span class="dymo d-' + rail + '">' + esc(whoText(p)) + '</span>';
    if (p.type === 'knob') {
      var pos = (p.articles || []).map(function (a, i) {
        var r = ANGLES[i] * Math.PI / 180;
        var x = Math.round(70 + 54 * Math.sin(r));
        var y = Math.round(70 - 54 * Math.cos(r));
        return '<button class="pos" data-art="' + i + '" style="left:' + x + 'px;top:' + y + 'px" aria-label="' + esc(a.title) + '">' + esc(a.label) + '</button>';
      }).join('');
      return '<div class="mod w2" data-mod="' + p.id + '">' + top + '<div class="knob">' + pos +
        '<button class="cap" id="cap" aria-label="' + esc(t().selector) + '"></button></div>' + foot + '</div>';
    }
    var body = p.type === 'sock'
      ? '<span class="sock"><span class="hole h1"></span><span class="hole h2"></span><span class="hole h3"></span><span class="plug"></span></span>'
      : '<span class="flag"></span><span class="slot"><span class="lever"></span></span>';
    return '<button class="mod" data-mod="' + p.id + '" data-type="' + p.type + '" data-pick="' + p.id + '" data-rail="' + rail + '" aria-pressed="false" aria-label="' + esc(p.name) + '">' + top + body + foot + '</button>';
  }

  function cardHtml(p) {
    var L = state.lang;
    var tt = t();
    var list = '';
    if (p.type === 'knob') {
      list = '<div class="notes">' + p.articles.map(function (a, i) {
        return '<a class="nlink" data-art="' + i + '" href="' + esc(a.href) + '" target="_blank" rel="noopener"><span class="nn">' + (i + 1) + '</span><span>' + esc(a.title) + '</span></a>';
      }).join('') + '</div>';
    } else if (p.notes.length) {
      list = '<ol class="notes">' + p.notes.map(function (n, i) {
        return '<li><span class="nn">' + (i + 1) + '</span><span>' + esc(L === 'it' ? n[1] : n[0]) + '</span></li>';
      }).join('') + '</ol>';
    }
    var cells = [[tt.sheet, p.no], [tt.for, whoText(p)], [tt.stack, p.stack], [tt.status, STATUS[L][p.status]]];
    cells.push(p.type === 'knob' ? [tt.where, 'Medium'] : [tt.year, p.year]);
    var tb = '<div class="tb">' + cells.map(function (c) { return '<div><span>' + esc(c[0]) + '</span><b>' + esc(c[1]) + '</b></div>'; }).join('') + '</div>';
    var links = p.type === 'knob'
      ? [{ label: tt.read, href: p.articles[state.art].href, main: true, id: 'read' }]
      : p.links;
    var keys = links.length ? '<div class="keys">' + links.map(function (l) {
      var label = l.label === 'open' ? tt.open : l.label === 'play' ? tt.play : l.label;
      return '<a class="key' + (l.main ? ' cv' : '') + '"' + (l.id ? ' id="' + l.id + '"' : '') + ' href="' + esc(l.href) + '" target="_blank" rel="noopener">' + esc(label) + '</a>';
    }).join('') + '</div>' : '';
    return '<div class="pocket"><div class="card"><div class="draw" data-sheet="' + p.sheet + '"></div><div class="info">' +
      '<h3>' + esc(p.name) + '</h3><p class="hl">' + esc(p.hl[L]) + '</p><p class="desc">' + esc(p.line[L]) + '</p>' +
      list + tb + keys + '</div></div></div>';
  }

  function loadSheet(name) {
    if (!svgCache[name]) {
      svgCache[name] = fetch('sheets/' + name + '.svg').then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; });
    }
    return svgCache[name];
  }

  function fillCard(railId, animate) {
    var p = byId(state.last[railId]);
    var dinner = document.querySelector('#drawer-' + railId + ' .dinner');
    if (!p || !dinner) return;
    dinner.innerHTML = cardHtml(p);
    var card = dinner.querySelector('.card');
    if (animate) card.classList.add('swap');
    var draw = dinner.querySelector('.draw');
    loadSheet(p.sheet).then(function (svg) {
      if (draw.getAttribute('data-sheet') !== p.sheet || !draw.isConnected) return;
      draw.innerHTML = svg;
      if (state.lang === 'it') {
        Array.prototype.forEach.call(draw.querySelectorAll('text'), function (el) {
          var k = el.textContent.trim();
          if (SVG_IT[k]) el.textContent = SVG_IT[k];
        });
      }
      if (p.type === 'knob') updateKnob();
    });
  }

  function build() {
    var tt = t();
    root.lang = state.lang;
    Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (el) { el.textContent = tt[el.getAttribute('data-t')]; });
    var counts = { online: 0, building: 0, off: 0 };
    projects.forEach(function (p) { if (p.type !== 'knob' && counts[p.status] !== undefined) counts[p.status] += 1; });
    document.getElementById('c-online').textContent = counts.online;
    document.getElementById('c-building').textContent = counts.building;
    document.getElementById('c-off').textContent = counts.off;

    cover.innerHTML = RAILS.map(function (r) {
      var mods = projects.filter(function (p) { return p.rail === r.id; }).map(function (p) {
        return '<span class="cell">' + moduleHtml(p, r.id) + '</span>';
      }).join('');
      return '<section><div class="rhead"><span class="dymo d-' + r.id + '">' + esc(r.label[state.lang]) + '</span><span class="rsub">' + esc(r.sub[state.lang]) + '</span></div>' +
        '<div class="win"><div class="din">' + mods + '</div></div>' +
        '<div class="drawer" id="drawer-' + r.id + '"><div class="dinner"></div></div></section>';
    }).join('');

    bindKnob();
    RAILS.forEach(function (r) { if (state.last[r.id]) fillCard(r.id, false); });
    update();
  }

  function update() {
    Array.prototype.forEach.call(cover.querySelectorAll('[data-mod]'), function (el) {
      var id = el.getAttribute('data-mod');
      var pressed = state.open === id;
      var isBrk = el.getAttribute('data-type') === 'brk';
      el.classList.toggle('on', isBrk && pressed);
      el.classList.toggle('sunk', !isBrk && pressed);
      if (el.tagName === 'BUTTON') el.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    });
    RAILS.forEach(function (r) {
      var d = document.getElementById('drawer-' + r.id);
      if (d) d.classList.toggle('open', !!state.last[r.id] && state.open === state.last[r.id]);
    });
    var light = document.getElementById('light');
    light.classList.toggle('on', !state.dark);
    light.setAttribute('aria-pressed', state.dark ? 'false' : 'true');
    ['it', 'en'].forEach(function (l) {
      var b = document.getElementById('lang-' + l);
      b.classList.toggle('sel', state.lang === l);
      b.setAttribute('aria-pressed', state.lang === l ? 'true' : 'false');
    });
    updateKnob();
  }

  function updateKnob() {
    var cap = document.getElementById('cap');
    if (cap && !state.drag) cap.style.transform = 'rotate(' + ANGLES[state.art] + 'deg)';
    Array.prototype.forEach.call(cover.querySelectorAll('.pos'), function (b) {
      b.classList.toggle('sel', +b.getAttribute('data-art') === state.art);
    });
    Array.prototype.forEach.call(cover.querySelectorAll('.nlink'), function (a) {
      a.classList.toggle('sel', +a.getAttribute('data-art') === state.art);
    });
    var writing = byId('writing');
    var read = document.getElementById('read');
    if (read && writing) read.href = writing.articles[state.art].href;
    var draw = cover.querySelector('.draw[data-sheet="postgres"]');
    if (draw) {
      Array.prototype.forEach.call(draw.querySelectorAll('circle.cl'), function (c, i) { c.classList.toggle('sel', i === state.art); });
      Array.prototype.forEach.call(draw.querySelectorAll('text.cn'), function (c, i) { c.classList.toggle('w', i === state.art); });
    }
  }

  function openProject(id, railId) {
    if (state.open === id) return;
    state.open = id;
    if (state.last[railId] !== id) {
      var wasOpen = !!state.last[railId];
      state.last[railId] = id;
      fillCard(railId, wasOpen);
    }
    update();
  }

  function setArt(i) {
    state.art = Math.max(0, Math.min(3, i));
    openProject('writing', 'work');
    updateKnob();
  }

  function bindKnob() {
    var cap = document.getElementById('cap');
    if (!cap) return;
    var center = null;
    var deg = 0;
    function angleOf(e) {
      var d = Math.atan2(e.clientX - center.x, center.y - e.clientY) * 180 / Math.PI;
      return Math.max(-80, Math.min(80, d));
    }
    cap.addEventListener('pointerdown', function (e) {
      var b = cap.getBoundingClientRect();
      center = { x: b.left + b.width / 2, y: b.top + b.height / 2 };
      try { cap.setPointerCapture(e.pointerId); } catch (err) {}
      state.drag = true;
      deg = ANGLES[state.art];
      cap.classList.add('drag');
      openProject('writing', 'work');
    });
    cap.addEventListener('pointermove', function (e) {
      if (!state.drag) return;
      deg = angleOf(e);
      cap.style.transform = 'rotate(' + deg + 'deg)';
    });
    function release() {
      if (!state.drag) return;
      state.drag = false;
      cap.classList.remove('drag');
      var best = 0;
      ANGLES.forEach(function (a, i) { if (Math.abs(a - deg) < Math.abs(ANGLES[best] - deg)) best = i; });
      setArt(best);
    }
    cap.addEventListener('pointerup', release);
    cap.addEventListener('pointercancel', release);
    cap.addEventListener('keydown', function (e) {
      var d = (e.key === 'ArrowRight' || e.key === 'ArrowUp') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowDown') ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      setArt(state.art + d);
    });
  }

  cover.addEventListener('click', function (e) {
    var pick = e.target.closest('[data-pick]');
    if (pick) {
      var id = pick.getAttribute('data-pick');
      if (state.open === id) { state.open = null; update(); } else { openProject(id, pick.getAttribute('data-rail')); }
      return;
    }
    var pos = e.target.closest('.pos');
    if (pos) setArt(+pos.getAttribute('data-art'));
  });
  cover.addEventListener('mouseover', function (e) {
    var a = e.target.closest('.nlink');
    if (a && +a.getAttribute('data-art') !== state.art) { state.art = +a.getAttribute('data-art'); updateKnob(); }
  });
  cover.addEventListener('focusin', function (e) {
    var a = e.target.closest('.nlink');
    if (a && +a.getAttribute('data-art') !== state.art) { state.art = +a.getAttribute('data-art'); updateKnob(); }
  });

  document.getElementById('light').addEventListener('click', function () {
    state.dark = !state.dark;
    state.manualTheme = true;
    root.classList.toggle('dark', state.dark);
    if (!state.dark) {
      var shade = document.getElementById('shade');
      state.flick = state.flick === 1 ? 2 : 1;
      shade.className = 'shade ' + (state.flick === 1 ? 'fA' : 'fB');
    }
    update();
  });

  ['it', 'en'].forEach(function (l) {
    document.getElementById('lang-' + l).addEventListener('click', function () {
      if (state.lang === l) return;
      state.lang = l;
      if (projects.length) build(); else update();
    });
  });

  try {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
      if (state.manualTheme) return;
      state.dark = e.matches;
      root.classList.toggle('dark', state.dark);
      update();
    });
  } catch (e) {}

  update();
  fetch('data/projects.json')
    .then(function (r) { return r.json(); })
    .then(function (d) { projects = d.projects; build(); })
    .catch(function () { cover.textContent = ''; });
})();
