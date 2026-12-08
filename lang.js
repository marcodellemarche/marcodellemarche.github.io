var Lang = (function () {
  'use strict';

  function store(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      localStorage.setItem(k, v);
    } catch (e) { return null; }
  }

  function detect() {
    var saved = store('lang');
    if (saved === 'en' || saved === 'it') return saved;
    try {
      var l = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
      return l.toLowerCase().indexOf('it') === 0 ? 'it' : 'en';
    } catch (e) { return 'en'; }
  }

  var current = detect();
  var listeners = [];

  function apply() {
    document.documentElement.lang = current;
    document.querySelectorAll('[data-' + current + ']').forEach(function (el) {
      el.textContent = el.getAttribute('data-' + current);
    });
    document.querySelectorAll('.lang').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === current));
    });
    listeners.forEach(function (fn) { fn(current); });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('.lang');
    if (!b) return;
    current = b.getAttribute('data-lang');
    store('lang', current);
    apply();
  });

  return {
    get: function () { return current; },
    onChange: function (fn) { listeners.push(fn); },
    apply: apply,
    store: store
  };
})();
Lang.apply();
