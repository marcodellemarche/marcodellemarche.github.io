(function () {
  'use strict';

  var panel = document.getElementById('panel');
  var bells = document.querySelectorAll('.bell');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var busy = false;

  function reset() {
    var last = Lang.store('door');
    busy = false;
    panel.classList.remove('buzz');
    bells.forEach(function (b) {
      b.classList.remove('on');
      b.classList.toggle('last', b.getAttribute('data-door') === last);
    });
  }

  bells.forEach(function (bell) {
    bell.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      if (busy) return;
      busy = true;
      Lang.store('door', bell.getAttribute('data-door'));
      bell.classList.add('on');
      panel.classList.add('buzz');
      setTimeout(function () { location.href = bell.href; }, reduce ? 0 : 600);
    });
  });

  // Coming back with the back button restores the page from cache with the bell still pressed.
  window.addEventListener('pageshow', reset);
  reset();
})();
