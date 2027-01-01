/* motion.js — reveal on scroll, no dependency.
   Usage: <script src=".../system/motion.js" defer></script>
   One IntersectionObserver for every preset that arrives once: reveal,
   stagger (line and card), the inline-axis reveal, and the inline panel. The
   scroll-linked preset is left alone here when the browser has
   animation-timeline — the CSS drives it on the compositor — and is observed
   only as the fallback.

   If IntersectionObserver is missing, or motion is reduced, everything is
   shown immediately: the page never depends on JS to be readable. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ?static=1 (or data-motion-off on <html>) shows everything at once.
     Use it for full-page screenshots and print: reveal elements are opacity:0
     until they are observed, so a screenshot taken without scrolling catches
     them invisible and the page looks broken. */
  var still = /(^|[?&])static=1(&|$)/.test(location.search) ||
              document.documentElement.hasAttribute('data-motion-off');

  var ARRIVE = '[data-reveal],[data-reveal-stagger],' +
               '[data-motion="reveal"],[data-motion="stagger-line"],' +
               '[data-motion="stagger-card"],[data-motion="reveal-inline"],' +
               '[data-motion="slide-inline-end"]';

  var nativeScroll =
    window.CSS && CSS.supports && CSS.supports('animation-timeline: view()') && !reduce;
  var nodes = document.querySelectorAll(nativeScroll ? ARRIVE : ARRIVE + ',[data-reveal-scroll],[data-motion="scroll-reveal"]');
  if (!nodes.length) return;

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
