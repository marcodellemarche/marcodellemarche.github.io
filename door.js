(function () {
  'use strict';

  var DOOR = document.body.getAttribute('data-door');
  var OWNER = 'https://github.com/marcodellemarche/';
  var T = {
    en: {
      status: { online: 'online', building: 'building', off: 'off', published: 'published' },
      open: 'Open', play: 'Play', home: 'only from home'
    },
    it: {
      status: { online: 'online', building: 'in corso', off: 'spento', published: 'pubblicato' },
      open: 'Apri', play: 'Gioca', home: 'solo da casa'
    }
  };
  var LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" role="img" aria-label="private"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  var list = document.getElementById('list');
  var projects = [];

  Lang.store('door', DOOR);

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function label(l, t) {
    return l.label === 'open' ? t.open : l.label === 'play' ? t.play : l.label;
  }

  function links(p, withPrivate) {
    var out = (p.links || []).slice();
    if (p.repo && (withPrivate || !p.private)) {
      var href = OWNER + p.repo;
      if (!out.some(function (l) { return l.href === href; })) out.push({ label: 'Repo', href: href, lock: p.private });
    }
    return out;
  }

  function keys(p, t, withPrivate) {
    if (p.articles) {
      return '<div class="arts">' + p.articles.map(function (a) {
        return '<a class="art" href="' + esc(a.href) + '"><span>' + esc(a.title) + '</span><span aria-hidden="true">→</span></a>';
      }).join('') + '</div>';
    }
    var ls = links(p, withPrivate);
    if (!ls.length) return '';
    return '<div class="links">' + ls.map(function (l) {
      return '<a class="key' + (l.main ? ' main' : '') + '" href="' + esc(l.href) + '">' + (l.lock ? LOCK : '') + esc(label(l, t)) + '</a>';
    }).join('') + '</div>';
  }

  function head(p, t) {
    return '<div class="top"><span class="dot ' + esc(p.status) + '"></span><b>' + esc(p.name) + '</b><span class="st">' + esc(t.status[p.status] || p.status) + '</span></div>';
  }

  function item(p, L, t) {
    var hl = '<p class="hl">' + esc(p.hl[L]) + '</p>';
    if (DOOR === 'lab') {
      return '<li class="item">' + head(p, t) + hl + keys(p, t, true) + '</li>';
    }
    var main = (p.links || []).filter(function (l) { return l.main; })[0] || (p.links || [])[0];
    if (DOOR === 'friends' && !main) {
      return '<li class="item"><div class="row"><span><b>' + esc(p.name) + '</b>' + hl + '<p class="sub">' + esc(t.home) + '</p></span></div></li>';
    }
    if (DOOR === 'friends') {
      return '<li class="item"><a class="row" href="' + esc(main.href) + '"><span><b>' + esc(p.name) + '</b>' + hl + '</span><span aria-hidden="true">→</span></a></li>';
    }
    return '<li class="item">' + head(p, t) + hl + keys(p, t, false) + '</li>';
  }

  function render(L) {
    var t = T[L];
    list.innerHTML = projects
      .filter(function (p) { return DOOR === 'lab' || (p.doors || []).indexOf(DOOR) !== -1; })
      .map(function (p) { return item(p, L, t); })
      .join('');
  }

  fetch('/data/projects.json')
    .then(function (r) { return r.json(); })
    .then(function (d) {
      projects = d.projects.slice().sort(function (a, b) { return a.no.localeCompare(b.no); });
      render(Lang.get());
      Lang.onChange(render);
    })
    .catch(function () {
      list.innerHTML = '<li class="item"><a class="row" href="https://github.com/marcodellemarche">GitHub →</a></li>';
    });
})();
