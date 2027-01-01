/* motion.js — reveal on scroll, no dependency.
   Usage: <script src=".../system/motion.js" defer></script>
   Elements with [data-reveal] or [data-reveal-stagger] fade up once.
   If IntersectionObserver is missing, or motion is reduced, everything is
   shown immediately: the page never depends on JS to be readable. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nodes = document.querySelectorAll('[data-reveal], [data-reveal-stagger]');
  if (!nodes.length) return;
  /* ?static=1 (or data-motion-off on <html>) shows everything at once.
     Use it for full-page screenshots and print: reveal elements are opacity:0
     until they are observed, so a screenshot taken without scrolling catches
     them invisible and the page looks broken. */
  var still = /(^|[?&])static=1(&|$)/.test(location.search) ||
              document.documentElement.hasAttribute('data-motion-off');
  if (reduce || still || !('IntersectionObserver' in window)) {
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
