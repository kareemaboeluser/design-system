/* motion-presets.js — the pointer half of the motion library.
   The CSS half (motion-presets.css) does everything a compositor can do on
   its own: reveal, stagger, press, leave, scroll-linked reveal, page
   transitions. This file only drives the presets that need to know where a
   pointer is — magnetic, drag, tilt — plus the two helpers a page wants:
   motionLibrary.vt() and motionLibrary.mirrorAudit().

   Rules this file keeps:
     - transform only. No width, top, left, margin, or layout read per frame
       beyond one getBoundingClientRect on pointerdown.
     - one rAF per frame, never one per pointermove event.
     - no listener at all when motion is reduced or the page asks for still.
     - nothing here calls preventDefault, so the scroll stays the page's.
     - no dependency, no build step, ~3 KB.

   Usage: <script src="…/system/motion-presets.js" defer></script>          */
(function () {
  'use strict';

  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var root = document.documentElement;
  var still = /(^|[?&])static=1(&|$)/.test(location.search) || root.hasAttribute('data-motion-off');
  function reduced() { return (mq && mq.matches) || still; }

  function num(el, name, fallback) {
    var v = parseFloat(getComputedStyle(el).getPropertyValue(name));
    return isNaN(v) ? fallback : v;
  }

  /* ---------------------------------------------------------------- 1. MAGNETIC
     The control leans toward the pointer, never more than --magnetic-range.
     The pull is proportional to the distance from the centre, so the first
     pixel of movement is the smallest one — a magnet that snaps at full
     offset from the first pixel reads as a glitch. */
  /* @preset magnetic */
  function magnetic(el) {
    var raf = 0, tx = 0, ty = 0;
    function paint() {
      raf = 0;
      el.style.setProperty('--mag-x', tx.toFixed(2) + 'px');
      el.style.setProperty('--mag-y', ty.toFixed(2) + 'px');
    }
    function queue() { if (!raf) raf = requestAnimationFrame(paint); }
    function move(e) {
      var range = num(el, '--magnetic-range', 10);
      if (!range) { tx = ty = 0; queue(); return; }
      var r = el.getBoundingClientRect();
      var cx = r.left + r.width / 2;
      var cy = r.top + r.height / 2;
      var reach = Math.max(r.width, r.height) / 2;
      var dx = e.clientX - cx;
      var dy = e.clientY - cy;
      var k = range / (reach + range);
      tx = Math.max(-range, Math.min(range, dx * k * 2));
      ty = Math.max(-range, Math.min(range, dy * k * 2));
      el.classList.add('is-near');
      queue();
    }
    function leave() {
      el.classList.remove('is-near');
      tx = ty = 0;
      queue();
    }
    el.addEventListener('pointermove', move, { passive: true });
    el.addEventListener('pointerleave', leave, { passive: true });
    el.addEventListener('pointercancel', leave, { passive: true });
  }

  /* @end */
  /* -------------------------------------------------------------------- 2. TILT
     6deg at the edge of the box, both axes, and the sign follows the pointer
     physically — a tilt is a lighting cue, not a reading cue, so it is the one
     preset that does not flip in Arabic. */
  /* @preset tilt */
  function tilt(el) {
    var raf = 0, rx = 0, ry = 0, nx = 0, ny = 0;
    function paint() {
      raf = 0;
      rx += (ny - rx) * 0.35;
      ry += (nx - ry) * 0.35;
      el.style.setProperty('--tilt-x', rx.toFixed(2) + 'deg');
      el.style.setProperty('--tilt-y', ry.toFixed(2) + 'deg');
      if (Math.abs(ny - rx) > 0.05 || Math.abs(nx - ry) > 0.05) queue();
    }
    function queue() { if (!raf) raf = requestAnimationFrame(paint); }
    function move(e) {
      var max = num(el, '--tilt-max', 6);
      var r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      nx = px * 2 * max;
      ny = -py * 2 * max;
      el.classList.add('is-tilting');
      queue();
    }
    function leave() {
      el.classList.remove('is-tilting');
      nx = ny = 0;
      queue();
    }
    el.addEventListener('pointermove', move, { passive: true });
    el.addEventListener('pointerleave', leave, { passive: true });
    el.addEventListener('pointercancel', leave, { passive: true });
  }

  /* @end */
  /* -------------------------------------------------------------------- 3. DRAG
     One axis is the preset's (horizontal), the other stays the page's
     (touch-action: pan-y in the CSS). The drag is rubber-banded at
     --drag-limit, and the release decays its own velocity for a few frames —
     no inertia library, no momentum that outlives the element. */
  /* @preset drag */
  function drag(el) {
    var active = false, id = null;
    var x = 0, y = 0, sx = 0, sy = 0, vx = 0, lx = 0, lt = 0;
    var raf = 0, mvx = 0;

    function paint() {
      raf = 0;
      el.style.setProperty('--drag-x', x.toFixed(2) + 'px');
      el.style.setProperty('--drag-y', y.toFixed(2) + 'px');
    }
    function queue() { if (!raf) raf = requestAnimationFrame(paint); }

    function band(v, limit) {
      var a = Math.abs(v);
      if (a <= limit) return v;
      var over = a - limit;
      var eased = limit + over * 0.35 - over * over / (limit * 8);
      return v < 0 ? -eased : eased;
    }

    function down(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      active = true;
      id = e.pointerId;
      sx = e.clientX - x;
      sy = e.clientY - y;
      lx = e.clientX;
      lt = performance.now();
      vx = 0;
      el.classList.add('is-dragging');
      el.classList.remove('is-settling');
      if (el.setPointerCapture) el.setPointerCapture(id);
    }

    function move(e) {
      if (!active || e.pointerId !== id) return;
      var limit = num(el, '--drag-limit', 96);
      var now = performance.now();
      var dt = now - lt || 16;
      vx = (e.clientX - lx) / dt;
      lx = e.clientX;
      lt = now;
      x = band(e.clientX - sx, limit);
      y = band((e.clientY - sy) * 0.2, 12);
      queue();
    }

    function up(e) {
      if (!active || (e.pointerId !== undefined && e.pointerId !== id)) return;
      active = false;
      el.classList.remove('is-dragging');
      el.classList.add('is-settling');
      if (el.releasePointerCapture && id !== null && el.hasPointerCapture && el.hasPointerCapture(id)) {
        el.releasePointerCapture(id);
      }
      id = null;
      var decay = num(el, '--drag-decay', 0.92) || 0.92;
      mvx = vx * 16;                      /* px per frame at the release speed */
      var limit = num(el, '--drag-limit', 96);
      function settle() {
        mvx *= decay;
        x += mvx;
        if (Math.abs(x) > limit) x = band(x, limit);
        y *= 0.6;
        el.style.setProperty('--drag-x', x.toFixed(2) + 'px');
        el.style.setProperty('--drag-y', y.toFixed(2) + 'px');
        if (Math.abs(mvx) > 0.4) { raf = requestAnimationFrame(settle); return; }
        raf = 0;
        x = 0; y = 0;
        el.style.setProperty('--drag-x', '0px');
        el.style.setProperty('--drag-y', '0px');
      }
      if (Math.abs(mvx) > 0.4) { if (raf) cancelAnimationFrame(raf); raf = requestAnimationFrame(settle); }
      else { x = 0; y = 0; el.style.setProperty('--drag-x', '0px'); el.style.setProperty('--drag-y', '0px'); }
    }

    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move, { passive: true });
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  }

  /* @end */
  /* ------------------------------------------------------------------ 4. HELPERS */

  /* Same-document View Transition, with the fallback in one place: a page
     swaps content by calling motionLibrary.vt(swap) and never checks support
     itself. */
  /* @preset page-transition */
  function vt(swap) {
    if (document.startViewTransition && !reduced()) {
      return document.startViewTransition(swap);
    }
    swap();
    return null;
  }

  /* @end */

  /* Mirror audit. A mirrored glyph is a transform whose determinant is
     negative — scaleX(-1) gives -1, a 180deg rotation gives +1, so a spin is
     not reported as a mirror. Anything mirrored that is not .icon-flip is a
     bug: a clock, a checkmark, a numeral, a logo.
     Run it on any page:  motionLibrary.mirrorAudit()  -> array of elements. */
  function mirrorAudit(scope) {
    var host = scope || document;
    var out = [];
    var all = host.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.classList && el.classList.contains('icon-flip')) continue;
      /* the page's own "this is the bug" demo is not a bug */
      if (el.closest && el.closest('[data-mirror-demo]')) continue;
      var t = getComputedStyle(el).transform;
      if (!t || t === 'none') continue;
      var m = /^matrix\(([^)]+)\)/.exec(t);
      var det = null;
      if (m) {
        var p = m[1].split(',').map(Number);
        det = p[0] * p[3] - p[1] * p[2];
      } else {
        var m3 = /^matrix3d\(([^)]+)\)/.exec(t);
        if (m3) {
          var q = m3[1].split(',').map(Number);
          det = q[0] * q[5] - q[1] * q[4];
        }
      }
      if (det !== null && det < 0) out.push(el);
    }
    return out;
  }

  /* ------------------------------------------------------------- 5. WIRE IT UP */
  function bind() {
    if (reduced()) return;
    var mags = document.querySelectorAll('[data-motion="magnetic"]');
    for (var i = 0; i < mags.length; i++) magnetic(mags[i]);
    var tilts = document.querySelectorAll('[data-motion="tilt"]');
    for (var j = 0; j < tilts.length; j++) tilt(tilts[j]);
    var drags = document.querySelectorAll('[data-motion="drag"]');
    for (var k = 0; k < drags.length; k++) drag(drags[k]);
  }

  window.motionLibrary = {
    vt: vt,
    mirrorAudit: mirrorAudit,
    magnetic: magnetic,
    tilt: tilt,
    drag: drag,
    reduced: reduced
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bind);
  } else {
    bind();
  }
})();
