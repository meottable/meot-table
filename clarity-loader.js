/* Microsoft Clarity (heatmaps + anonymous session replays).
   Does nothing until CLARITY_ID is filled in with the project ID from clarity.microsoft.com. */
(function () {
  'use strict';
  var CLARITY_ID = '';
  if (!CLARITY_ID || /admin|preview/.test(location.pathname)) return;
  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
    t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
    y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
  })(window, document, 'clarity', 'script', CLARITY_ID);
})();
