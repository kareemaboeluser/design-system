/* ui.js — the small behaviours the components need: drawer, tabs.
   Accordion is native <details>. Reveal lives in motion.js.
   <script src=".../system/ui.js" defer></script> */
(function () {
  // Drawer: [data-drawer-toggle="id"] opens #id. Escape closes it.
  document.querySelectorAll('[data-drawer-toggle]').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('data-drawer-toggle'));
    if (!panel) return;
    var set = function (open) {
      panel.dataset.open = open ? 'true' : 'false';
      panel.setAttribute('aria-hidden', open ? 'false' : 'true');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.documentElement.style.overflow = open ? 'hidden' : '';
      if (open) { var first = panel.querySelector('a, button'); if (first) first.focus(); } else { btn.focus(); }
    };
    btn.addEventListener('click', function () { set(panel.dataset.open !== 'true'); });
    panel.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.dataset.open === 'true') set(false); });
    set(false);
  });

  // Tabs: [data-tabs] wraps a [role=tablist] and [role=tabpanel]s; tab aria-controls a panel id.
  document.querySelectorAll('[data-tabs]').forEach(function (root) {
    var tabs = [].slice.call(root.querySelectorAll('[role="tab"]'));
    var panels = [].slice.call(root.querySelectorAll('[role="tabpanel"]'));
    var select = function (tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
    };
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab); });
      tab.addEventListener('keydown', function (e) {
        var next = e.key === 'ArrowRight' ? i - 1 : e.key === 'ArrowLeft' ? i + 1 : null; // RTL: right arrow moves back
        if (next === null) return;
        e.preventDefault();
        var t = tabs[(next + tabs.length) % tabs.length];
        if (t && !t.disabled) { t.focus(); select(t); }
      });
    });
    if (tabs.length) select(tabs[0]);
  });
})();
