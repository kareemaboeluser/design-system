/* motion.js — reveal on scroll, no dependency.
   Usage: <script src=".../system/motion.js" defer></script>
   Elements with [data-reveal] or [data-reveal-stagger] fade up once.
   If IntersectionObserver is missing, or motion is reduced, everything is
   shown immediately: the page never depends on JS to be readable. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nodes = document.querySelectorAll('[data-reveal], [data-reveal-stagger]');
  if (!nodes.length) return;
  if (reduce || !('IntersectionObserver' in window)) {
    for (var i = 0; i < nodes.length; i++) nodes[i].classList.add('is-in');
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    for (var j = 0; j < entries.length; j++) {
      var e = entries[j];
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  for (var k = 0; k < nodes.length; k++) io.observe(nodes[k]);
})();
