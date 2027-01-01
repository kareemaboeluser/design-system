/* ui.js — the behaviours the components need. No dependencies.
   <script src=".../system/ui.js" defer></script>

   Included: drawer, tabs, toast, modal, form validation, multi-step form,
   file upload, theme and contrast toggles, view-transition helper.

   The rule this file keeps: every component works without it. A form submits,
   a link navigates, an accordion opens, a table scrolls. JavaScript adds the
   announce, the focus move and the preventDefault — never the only path. */
(function () {
  var UI = (window.InstinctUI = window.InstinctUI || {});
  var reduceMotion = function () {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };

  /* ------------------------------------------------------------- DRAWER */
  document.querySelectorAll('[data-drawer-toggle]').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('data-drawer-toggle'));
    if (!panel) return;
    var lastFocus = null;
    var set = function (open) {
      panel.dataset.open = open ? 'true' : 'false';
      panel.setAttribute('aria-hidden', open ? 'false' : 'true');
      /* inert, not just aria-hidden: aria-hidden on a panel that still holds
         focusable links is an axe violation, and a screen reader that ignores
         aria-hidden would still walk into it. */
      if ('inert' in panel) panel.inert = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.documentElement.style.overflow = open ? 'hidden' : '';
      if (open) {
        lastFocus = document.activeElement;
        var first = panel.querySelector('a, button');
        if (first) first.focus();
      } else if (lastFocus && lastFocus.focus) {
        lastFocus.focus();
      } else {
        btn.focus();
      }
    };
    btn.addEventListener('click', function () { set(panel.dataset.open !== 'true'); });
    panel.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { set(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.dataset.open === 'true') set(false);
    });
    set(false);
  });

  /* --------------------------------------------------------------- TABS
     Roving tabindex, Home/End, and arrows that follow reading direction:
     in RTL the right arrow goes to the previous tab, because that is the
     direction the tab list runs. */
  document.querySelectorAll('[data-tabs]').forEach(function (root) {
    var tabs = [].slice.call(root.querySelectorAll('[role="tab"]'));
    var rtl = getComputedStyle(root).direction === 'rtl';
    var select = function (tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
    };
    var move = function (i, delta) {
      var n = tabs.length, j = i;
      for (var k = 0; k < n; k++) {
        j = (j + delta + n) % n;
        if (!tabs[j].disabled) { tabs[j].focus(); select(tabs[j]); return; }
      }
    };
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab); });
      tab.addEventListener('keydown', function (e) {
        var fwd = rtl ? -1 : 1;
        if (e.key === 'ArrowRight') { e.preventDefault(); move(i, fwd); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); move(i, -fwd); }
        else if (e.key === 'Home') { e.preventDefault(); move(-1, 1); }
        else if (e.key === 'End') { e.preventDefault(); move(tabs.length, -1); }
      });
    });
    if (tabs.length) select(tabs[0]);
  });

  /* -------------------------------------------------------------- TOAST
     UI.toast('تم الحفظ', { tone: 'success', duration: 6000 })
     tone: info | success | error. duration 0 keeps it until dismissed. */
  var ICONS = {
    success: '<svg class="icon icon-noflip toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    error: '<svg class="icon icon-noflip toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.01"/></svg>',
    info: '<svg class="icon icon-noflip toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.01"/></svg>'
  };
  function region() {
    var el = document.querySelector('.toast-region');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast-region';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      el.setAttribute('aria-relevant', 'additions text');
      document.body.appendChild(el);
    }
    return el;
  }
  UI.toast = function (message, opts) {
    opts = opts || {};
    var tone = opts.tone || 'info';
    var duration = opts.duration === undefined ? (tone === 'error' ? 8000 : 5000) : opts.duration;
    var el = document.createElement('div');
    el.className = 'toast toast-' + tone;
    el.setAttribute('role', tone === 'error' ? 'alert' : 'status');
    el.innerHTML =
      (ICONS[tone] || ICONS.info) +
      '<div class="toast-body">' +
        (opts.title ? '<span class="toast-title"></span>' : '') +
        '<span class="toast-text"></span>' +
      '</div>' +
      '<button class="toast-close" type="button" aria-label="إغلاق الإشعار">' +
        '<svg class="icon icon-noflip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
      '</button>' +
      (duration ? '<div class="toast-timer" aria-hidden="true"><span style="animation-duration:' + duration + 'ms"></span></div>' : '');
    if (opts.title) el.querySelector('.toast-title').textContent = opts.title;
    el.querySelector('.toast-text').textContent = message;
    if (opts.action && opts.action.label) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'toast-action';
      b.textContent = opts.action.label;
      b.addEventListener('click', function () { opts.action.onClick && opts.action.onClick(); dismiss(el); });
      el.querySelector('.toast-body').appendChild(b);
    }
    var timer = null, remaining = duration, started = 0;
    function start() { if (!duration) return; started = Date.now(); timer = setTimeout(function () { dismiss(el); }, remaining); }
    function pause() { if (!timer) return; clearTimeout(timer); timer = null; remaining -= Date.now() - started; }
    function resume() { if (!duration || remaining <= 0) return; start(); }
    function dismiss(node) {
      if (!node || node.dataset.leaving) return;
      node.dataset.leaving = 'true';
      clearTimeout(timer);
      var done = function () { node.remove(); };
      if (reduceMotion()) done(); else setTimeout(done, 300);
    }
    el.querySelector('.toast-close').addEventListener('click', function () { dismiss(el); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); dismiss(el); } });
    el.addEventListener('pointerenter', pause);
    el.addEventListener('pointerleave', resume);
    el.addEventListener('focusin', pause);
    el.addEventListener('focusout', resume);
    region().appendChild(el);
    start();
    return el;
  };

  /* -------------------------------------------------------------- MODAL
     <button data-modal-open="booking">احجز</button>
     <dialog class="modal" id="booking" aria-labelledby="booking-title">…</dialog>
     <button data-modal-close>إلغاء</button>                                        */
  document.querySelectorAll('dialog.modal').forEach(function (dlg) {
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg) { // backdrop click, not a click inside the panel
        var r = dlg.getBoundingClientRect();
        var inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        if (!inside) dlg.close();
      }
    });
    dlg.addEventListener('close', function () {
      document.documentElement.style.overflow = '';
      var opener = document.querySelector('[data-modal-open="' + dlg.id + '"]');
      if (opener) opener.focus();
      if (dlg.returnValue === 'confirm' && dlg.dataset.toast) UI.toast(dlg.dataset.toast, { tone: 'success' });
    });
  });
  document.querySelectorAll('[data-modal-open]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var dlg = document.getElementById(btn.getAttribute('data-modal-open'));
      if (!dlg || !dlg.showModal) return;
      dlg.showModal();
      document.documentElement.style.overflow = 'hidden';
      var focusable = dlg.querySelector('[autofocus], input, select, textarea, button');
      if (focusable) focusable.focus();
    });
  });
  document.querySelectorAll('[data-modal-close]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var dlg = btn.closest('dialog');
      if (dlg) { dlg.returnValue = btn.value || 'cancel'; dlg.close(); }
    });
  });

  /* --------------------------------------------------------- VALIDATION
     <form data-validate novalidate>
       <div class="field" data-field>
         <label class="field-label" for="phone">…</label>
         <input class="input" id="phone" required pattern="01[0-9]{9}"
                aria-describedby="phone-hint phone-error">
         <p class="field-hint" id="phone-hint">…</p>
         <p class="field-message field-message-error" id="phone-error" data-error></p>
       </div>
     </form>

     Messages are Arabic by default and overridable per field with
     data-msg-required, data-msg-pattern, data-msg-type, data-msg-minlength.
     A field is not marked invalid until it has been touched (blurred once) or
     the form has been submitted, so a reader is never told off for typing. */
  var MSG = {
    required: 'هذا الحقل مطلوب.',
    email: 'اكتب بريداً إلكترونياً صحيحاً، مثل name@example.com.',
    tel: 'اكتب رقماً صحيحاً، أرقام فقط.',
    url: 'اكتب رابطاً كاملاً يبدأ بـ https://',
    number: 'اكتب رقماً.',
    pattern: 'الصيغة غير صحيحة.',
    minlength: 'النص أقصر من المسموح.',
    maxlength: 'النص أطول من المسموح.',
    min: 'القيمة أصغر من المسموح.',
    max: 'القيمة أكبر من المسموح.',
    match: 'القيمتان غير متطابقتين.',
    file: 'الملف غير مقبول.'
  };
  var VALIDATORS = {
    // Egyptian mobile: 11 digits starting 010/011/012/015
    'phone-eg': function (v) { return /^01[0125][0-9]{8}$/.test(v.replace(/[\s-]/g, '')); }
  };
  function msgFor(input, rule, fallback) {
    var key = 'data-msg-' + rule;
    return input.getAttribute(key) || fallback;
  }
  function errorNode(input) {
    var field = input.closest('[data-field]') || input.parentElement;
    if (!field) return null;
    var byId = input.getAttribute('aria-describedby');
    if (byId) {
      var ids = byId.split(/\s+/);
      for (var i = 0; i < ids.length; i++) {
        var n = document.getElementById(ids[i]);
        if (n && n.hasAttribute('data-error')) return n;
      }
    }
    return field.querySelector('[data-error]');
  }
  function wireDescription(input) {
    var node = errorNode(input);
    if (!node || !node.id) return;
    var ids = (input.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
    if (ids.indexOf(node.id) === -1) {
      ids.push(node.id);
      input.setAttribute('aria-describedby', ids.join(' '));
    }
  }
  function validateField(input) {
    if (input.disabled || input.type === 'hidden') return true;
    var v = (input.value || '').trim();
    var rule = input.getAttribute('data-validate');
    var ok = true, message = '';
    if (input.type === 'checkbox' || input.type === 'radio') {
      if (input.required && !input.checked) { ok = false; message = msgFor(input, 'required', MSG.required); }
    } else if (input.required && !v) {
      ok = false; message = msgFor(input, 'required', MSG.required);
    } else if (v) {
      if (rule && VALIDATORS[rule] && !VALIDATORS[rule](v)) { ok = false; message = msgFor(input, rule, MSG.pattern); }
      else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { ok = false; message = msgFor(input, 'email', MSG.email); }
      else if (input.type === 'tel' && !/^[+()\s\d-]{6,20}$/.test(v)) { ok = false; message = msgFor(input, 'tel', MSG.tel); }
      else if (input.type === 'url' && !/^https?:\/\/[^\s.]+\.[^\s]{2,}/.test(v)) { ok = false; message = msgFor(input, 'url', MSG.url); }
      else if (input.type === 'number' && isNaN(Number(v))) { ok = false; message = msgFor(input, 'number', MSG.number); }
      else if (input.minLength > 0 && v.length < input.minLength) { ok = false; message = msgFor(input, 'minlength', MSG.minlength + ' (' + input.minLength + ')'); }
      else if (input.maxLength > 0 && v.length > input.maxLength) { ok = false; message = msgFor(input, 'maxlength', MSG.maxlength + ' (' + input.maxLength + ')'); }
      else if (input.pattern && !new RegExp('^(?:' + input.pattern + ')$').test(v)) { ok = false; message = msgFor(input, 'pattern', MSG.pattern); }
      else if (input.min && Number(v) < Number(input.min)) { ok = false; message = msgFor(input, 'min', MSG.min); }
      else if (input.max && Number(v) > Number(input.max)) { ok = false; message = msgFor(input, 'max', MSG.max); }
      else if (input.getAttribute('data-match')) {
        var other = document.getElementById(input.getAttribute('data-match'));
        if (other && other.value !== input.value) { ok = false; message = msgFor(input, 'match', MSG.match); }
      }
    }
    applyState(input, ok, message);
    return ok;
  }
  function applyState(input, ok, message) {
    wireDescription(input);
    var node = errorNode(input);
    var field = input.closest('[data-field]');
    if (ok) {
      input.removeAttribute('aria-invalid');
      if (field && field.dataset.state === 'error') field.dataset.state = '';
      if (node) { node.textContent = ''; node.hidden = true; }
    } else {
      input.setAttribute('aria-invalid', 'true');
      if (field) field.dataset.state = 'error';
      if (node) {
        node.hidden = false;
        // Keep the icon, replace the text.
        var icon = node.querySelector('svg');
        node.textContent = '';
        if (icon) node.appendChild(icon);
        node.appendChild(document.createTextNode(' ' + message));
      }
    }
  }
  function summaryFor(form) {
    var el = form.querySelector('[data-form-summary]');
    if (!el) return null;
    if (!el.id) el.id = 'form-summary-' + Math.random().toString(36).slice(2, 8);
    el.tabIndex = -1;
    return el;
  }
  function announce(form, text, tone) {
    var live = form.querySelector('.form-status') || document.getElementById(form.getAttribute('data-status-target') || '');
    if (live) {
      live.dataset.tone = tone || 'info';
      live.textContent = text;
    }
  }
  document.querySelectorAll('form[data-validate]').forEach(function (form) {
    var fields = [].slice.call(form.querySelectorAll('input, select, textarea')).filter(function (i) {
      return i.type !== 'submit' && i.type !== 'button' && i.type !== 'hidden';
    });
    fields.forEach(function (input) {
      wireDescription(input);
      input.addEventListener('blur', function () {
        if (input.dataset.touched) validateField(input);
      });
      input.addEventListener('input', function () {
        input.dataset.touched = 'true';
        if (input.getAttribute('aria-invalid') === 'true') validateField(input);
      });
      input.addEventListener('change', function () {
        input.dataset.touched = 'true';
        if (input.getAttribute('aria-invalid') === 'true') validateField(input);
      });
    });
    form.addEventListener('submit', function (e) {
      var bad = [];
      fields.forEach(function (input) {
        input.dataset.touched = 'true';
        if (!validateField(input)) bad.push(input);
      });
      var summary = summaryFor(form);
      if (bad.length) {
        e.preventDefault();
        if (summary) {
          summary.innerHTML = '';
          var h = document.createElement('p');
          h.className = 'form-summary-title';
          h.textContent = bad.length + ' حقل يحتاج تصحيحاً:';
          var ul = document.createElement('ul');
          bad.forEach(function (input) {
            var li = document.createElement('li');
            var a = document.createElement('a');
            a.href = '#' + (input.id || '');
            a.textContent = labelFor(input);
            a.addEventListener('click', function (ev) { ev.preventDefault(); input.focus(); });
            li.appendChild(a);
            ul.appendChild(li);
          });
          summary.appendChild(h);
          summary.appendChild(ul);
          summary.hidden = false;
          summary.focus();
        } else {
          bad[0].focus();
        }
        announce(form, bad.length + ' حقل يحتاج تصحيحاً.', 'error');
      } else {
        if (summary) { summary.hidden = true; summary.innerHTML = ''; }
        announce(form, 'تم التحقق من البيانات.', 'success');
      }
    });
  });
  function labelFor(input) {
    if (input.getAttribute('aria-label')) return input.getAttribute('aria-label');
    var l = input.id && document.querySelector('label[for="' + input.id + '"]');
    if (l) return l.textContent.replace(/\*/g, '').trim();
    return input.name || input.id || 'حقل';
  }
  UI.validateField = validateField;
  UI.validateForm = function (form) {
    var fields = [].slice.call(form.querySelectorAll('input, select, textarea')).filter(function (i) {
      return i.type !== 'submit' && i.type !== 'button' && i.type !== 'hidden';
    });
    var bad = fields.filter(function (i) { i.dataset.touched = 'true'; return !validateField(i); });
    if (bad.length) { bad[0].focus(); }
    return bad;
  };

  /* --------------------------------------------------------- MULTI-STEP
     <form data-steps data-validate>
       <ol class="stepper" data-stepper>…</ol>
       <div class="form-steps">
         <section class="step-panel" data-step="1">…</section>
       </div>
       <button data-step-prev>السابق</button>
       <button data-step-next>التالي</button>
       <button type="submit" data-step-submit>إرسال</button>
     The panels stay in the DOM (hidden), so every field submits and the
     browser's own back/forward cache keeps the form state. */
  document.querySelectorAll('form[data-steps]').forEach(function (form) {
    var panels = [].slice.call(form.querySelectorAll('[data-step]'));
    if (panels.length < 2) return;
    var stepper = form.querySelector('[data-stepper]');
    var items = stepper ? [].slice.call(stepper.children) : [];
    var prev = form.querySelector('[data-step-prev]');
    var next = form.querySelector('[data-step-next]');
    var submit = form.querySelector('[data-step-submit]');
    var progress = form.querySelector('[data-step-progress]');
    var live = form.querySelector('[data-step-live]');
    var current = 0;

    function show(i, focusIt) {
      current = Math.max(0, Math.min(panels.length - 1, i));
      panels.forEach(function (p, k) { p.hidden = k !== current; });
      items.forEach(function (it, k) {
        it.dataset.state = k < current ? 'done' : k === current ? 'current' : 'todo';
        if (k === current) it.setAttribute('aria-current', 'step'); else it.removeAttribute('aria-current');
        var dot = it.querySelector('.stepper-dot');
        if (dot) dot.textContent = k < current ? '✓' : String(k + 1);
      });
      if (prev) prev.hidden = current === 0;
      if (next) next.hidden = current === panels.length - 1;
      if (submit) submit.hidden = current !== panels.length - 1;
      if (progress) progress.textContent = 'خطوة ' + (current + 1) + ' من ' + panels.length;
      if (live) live.textContent = 'الخطوة ' + (current + 1) + ' من ' + panels.length + ': ' + (panels[current].getAttribute('data-step-title') || '');
      if (focusIt) {
        var t = panels[current].querySelector('h2, h3, [data-step-title]');
        if (t) { t.tabIndex = -1; t.focus(); }
        panels[current].scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
      }
    }
    function stepValid() {
      var panel = panels[current];
      var fields = [].slice.call(panel.querySelectorAll('input, select, textarea')).filter(function (i) {
        return i.type !== 'submit' && i.type !== 'button' && i.type !== 'hidden';
      });
      var bad = fields.filter(function (f) { f.dataset.touched = 'true'; return !validateField(f); });
      if (bad.length) { bad[0].focus(); return false; }
      return true;
    }
    if (next) next.addEventListener('click', function () { if (stepValid()) show(current + 1, true); });
    if (prev) prev.addEventListener('click', function () { show(current - 1, true); });
    // Keyboard: Enter on a text input must not jump steps, only submit the last.
    form.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'submit' && current < panels.length - 1) {
        e.preventDefault();
        if (stepValid()) show(current + 1, true);
      }
    });
    show(0, false);
  });

  /* --------------------------------------------------------- FILE UPLOAD
     <div class="upload" data-upload data-max-size="5242880">
       <input class="visually-hidden" type="file" id="f" multiple accept=".pdf,image/*">
       <label class="upload-drop" for="f">…</label>
       <ul class="upload-list" data-upload-list></ul>
     </div>
     The input stays the source of truth; the list is a rendering of it. */
  function humanSize(b) {
    if (b < 1024) return b + ' بايت';
    if (b < 1024 * 1024) return (b / 1024).toFixed(0) + ' ك.ب';
    return (b / (1024 * 1024)).toFixed(1) + ' م.ب';
  }
  document.querySelectorAll('[data-upload]').forEach(function (root) {
    var input = root.querySelector('input[type="file"]');
    var list = root.querySelector('[data-upload-list]');
    var drop = root.querySelector('.upload-drop');
    if (!input || !list) return;
    var max = Number(root.getAttribute('data-max-size') || 0);
    var store = [];
    function render() {
      list.innerHTML = '';
      store.forEach(function (f, idx) {
        var li = document.createElement('li');
        li.className = 'upload-file';
        if (max && f.size > max) { li.dataset.state = 'error'; }
        li.innerHTML =
          '<svg class="icon icon-noflip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M14 3v5h5"/><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/></svg>' +
          '<span class="upload-file-name"></span>' +
          '<span class="upload-file-size"></span>' +
          '<button class="upload-remove" type="button" aria-label="إزالة الملف">' +
            '<svg class="icon icon-noflip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
          '</button>';
        li.querySelector('.upload-file-name').textContent = f.name;
        li.querySelector('.upload-file-size').textContent = humanSize(f.size);
        li.querySelector('.upload-remove').addEventListener('click', function () {
          store.splice(idx, 1);
          render();
          UI.toast('أُزيل الملف: ' + f.name, { tone: 'info', duration: 4000 });
        });
        list.appendChild(li);
      });
      root.dataset.state = store.some(function (f) { return max && f.size > max; }) ? 'error' : (store.length ? 'done' : '');
    }
    function add(files) {
      for (var i = 0; i < files.length; i++) {
        store.push(files[i]);
        if (max && files[i].size > max) {
          UI.toast('الملف أكبر من الحد: ' + humanSize(max), { tone: 'error' });
        }
      }
      render();
    }
    input.addEventListener('change', function () { add(input.files); });
    if (drop) {
      ['dragenter', 'dragover'].forEach(function (t) {
        drop.addEventListener(t, function (e) { e.preventDefault(); root.dataset.dragover = 'true'; });
      });
      ['dragleave', 'drop'].forEach(function (t) {
        drop.addEventListener(t, function (e) { e.preventDefault(); root.dataset.dragover = 'false'; });
      });
      drop.addEventListener('drop', function (e) {
        if (e.dataTransfer && e.dataTransfer.files.length) add(e.dataTransfer.files);
      });
    }
  });

  /* ---------------------------------------------------------- THEME / HC
     <button data-theme-toggle aria-pressed="false">الوضع الليلي</button>
     <button data-contrast-toggle aria-pressed="false">تباين عالٍ</button>
     The choice is stored; the OS preference is only a default. */
  function store(key, value) {
    try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch (e) {}
  }
  function read(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  var savedTheme = read('theme');
  if (savedTheme === 'dark' || savedTheme === 'light') document.documentElement.setAttribute('data-theme', savedTheme);
  if (read('contrast') === 'high') document.documentElement.setAttribute('data-contrast', 'high');
  document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
    var sync = function () {
      var dark = document.documentElement.getAttribute('data-theme') === 'dark' ||
        (document.documentElement.getAttribute('data-theme') !== 'light' &&
         window.matchMedia('(prefers-color-scheme: dark)').matches);
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    };
    btn.addEventListener('click', function () {
      var dark = btn.getAttribute('aria-pressed') === 'true';
      document.documentElement.setAttribute('data-theme', dark ? 'light' : 'dark');
      store('theme', dark ? 'light' : 'dark');
      sync();
    });
    sync();
  });
  document.querySelectorAll('[data-contrast-toggle]').forEach(function (btn) {
    var sync = function () { btn.setAttribute('aria-pressed', document.documentElement.getAttribute('data-contrast') === 'high' ? 'true' : 'false'); };
    btn.addEventListener('click', function () {
      var on = btn.getAttribute('aria-pressed') === 'true';
      if (on) { document.documentElement.removeAttribute('data-contrast'); store('contrast', null); }
      else { document.documentElement.setAttribute('data-contrast', 'high'); store('contrast', 'high'); }
      sync();
    });
    sync();
  });

  /* ------------------------------------------------- SCROLLABLE TABLES
     A table wider than its container scrolls with a finger but not with a
     keyboard. Rather than ask every page to remember tabindex, this adds it
     only to the wrappers that actually overflow, and removes it when they
     stop. Without JS the table still scrolls by touch and the content is in
     the accessibility tree; this closes the keyboard gap. */
  function markScrollables() {
    document.querySelectorAll('.table-wrap, .table-dense-wrap, .rail').forEach(function (w) {
      var overflows = w.scrollWidth > w.clientWidth + 2;
      if (overflows) {
        if (!w.hasAttribute('tabindex')) { w.tabIndex = 0; w.dataset.scrollable = 'true'; }
        if (!w.hasAttribute('role')) w.setAttribute('role', 'region');
        if (!w.hasAttribute('aria-label')) {
          var cap = w.querySelector('caption');
          w.setAttribute('aria-label', cap ? cap.textContent.trim() : 'جدول قابل للتمرير');
        }
      } else if (w.dataset.scrollable) {
        w.removeAttribute('tabindex'); w.removeAttribute('role'); w.removeAttribute('aria-label'); delete w.dataset.scrollable;
      }
    });
  }
  markScrollables();
  window.addEventListener('resize', function () { clearTimeout(window.__scrollMark); window.__scrollMark = setTimeout(markScrollables, 200); });

  /* ------------------------------------------------- VIEW TRANSITIONS
     UI.swap(fn) runs a DOM change inside a view transition when the browser
     has one, and immediately when it does not. */
  UI.swap = function (fn) {
    if (document.startViewTransition && !reduceMotion()) {
      var t = document.startViewTransition(fn);
      return t.finished || Promise.resolve();
    }
    fn();
    return Promise.resolve();
  };
})();
