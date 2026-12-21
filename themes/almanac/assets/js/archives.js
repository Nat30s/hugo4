/* Almanac - Archives page: year jump links open their year; Expand all / Collapse all. */
(function () {
  'use strict';
  document.addEventListener('click', function (e) {
    var j = e.target.closest('[data-arch-jump]');
    if (j) {
      var el = document.getElementById('y' + j.getAttribute('data-arch-jump'));
      if (el) el.open = true;
      return;
    }
    var a = e.target.closest('[data-arch-all]');
    if (a) {
      var open = a.getAttribute('data-arch-all') === '1';
      [].forEach.call(document.querySelectorAll('.arch details'), function (d) { d.open = open; });
    }
  });
})();
