/* Keman Yolculuğu — genel yardımcılar (DOM, tarih, rastgele, ikonlar, bildirim, pencere) */
(function () {
  'use strict';
  var KY = (window.KY = window.KY || {});
  var U = (KY.U = {});

  U.$ = function (sel, root) { return (root || document).querySelector(sel); };
  U.$$ = function (sel, root) { return Array.from((root || document).querySelectorAll(sel)); };

  U.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  function append(el, kids) {
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (k == null || k === false || k === true) continue;
      if (Array.isArray(k)) { append(el, k); continue; }
      el.append(k instanceof Node ? k : document.createTextNode(String(k)));
    }
    return el;
  }
  function setAttrs(el, attrs, isSvg) {
    if (!attrs) return;
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'class') { if (isSvg) el.setAttribute('class', v); else el.className = v; }
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    });
  }
  /** HTML öğesi oluşturur: U.h('div', {class:'x', onClick: fn}, 'metin', çocuk) */
  U.h = function (tag, attrs) {
    var el = document.createElement(tag);
    setAttrs(el, attrs, false);
    return append(el, Array.prototype.slice.call(arguments, 2));
  };
  /** SVG öğesi oluşturur */
  U.s = function (tag, attrs) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    setAttrs(el, attrs, true);
    return append(el, Array.prototype.slice.call(arguments, 2));
  };
  U.clear = function (el) { while (el && el.firstChild) el.removeChild(el.firstChild); return el; };

  /* ---------- olay yolu ---------- */
  U.bus = (function () {
    var map = {};
    return {
      on: function (ev, fn) { (map[ev] = map[ev] || []).push(fn); return function () { U.bus.off(ev, fn); }; },
      off: function (ev, fn) { map[ev] = (map[ev] || []).filter(function (f) { return f !== fn; }); },
      emit: function (ev, data) {
        (map[ev] || []).slice().forEach(function (f) { try { f(data); } catch (e) { console.error(e); } });
      }
    };
  })();

  /* ---------- tarih ---------- */
  function pad(n) { return String(n).padStart(2, '0'); }
  U.dateStr = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  U.today = function () { return U.dateStr(new Date()); };
  U.parseDate = function (s) { var p = String(s).split('-').map(Number); return new Date(p[0], (p[1] || 1) - 1, p[2] || 1); };
  U.addDays = function (s, n) { var d = U.parseDate(s); d.setDate(d.getDate() + n); return U.dateStr(d); };
  U.daysBetween = function (a, b) { return Math.round((U.parseDate(b) - U.parseDate(a)) / 86400000); };
  U.daysUntil = function (s) { return U.daysBetween(U.today(), s); };
  U.fmtDay = function (s) { return U.parseDate(s).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }); };
  U.fmtDayLong = function (s) { return U.parseDate(s).toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' }); };
  U.fmtTime = function (sec) {
    sec = Math.max(0, Math.round(sec));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return (h ? h + ':' + pad(m) : m) + ':' + pad(s);
  };
  U.fmtMin = function (min) {
    min = Math.round(min);
    if (min < 60) return min + ' dk';
    var h = Math.floor(min / 60), m = min % 60;
    return h + ' sa' + (m ? ' ' + m + ' dk' : '');
  };

  /* ---------- rastgele ---------- */
  U.rand = function (n) { return Math.floor(Math.random() * n); };
  U.pick = function (arr) { return arr[U.rand(arr.length)]; };
  U.shuffle = function (arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = U.rand(i + 1); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  U.clamp = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };

  /* ---------- ikonlar (24x24, çizgi) ---------- */
  var ICONS = {
    home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h4.5v-6h4v6h4.5V10"/>',
    route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7.5a3.5 3.5 0 0 0 0-7h-7a3.5 3.5 0 0 1 0-7H16"/>',
    music: '<path d="M9 18V5.5l11-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    fork: '<path d="M8.5 3v7.5a3.5 3.5 0 0 0 7 0V3"/><path d="M12 14v7"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    exam: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5V3h6v1.5"/><path d="m9 13 2 2 4-4.5"/>',
    chart: '<path d="M4 20V11M10 20V5M16 20v-6M2.5 20.5h19"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8"/>',
    play: '<path d="M7.5 5.2v13.6L19 12z" fill="currentColor" stroke="none"/>',
    pause: '<rect x="6.5" y="5" width="3.8" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="13.7" y="5" width="3.8" height="14" rx="1" fill="currentColor" stroke="none"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor" stroke="none"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    star: '<path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/>',
    flame: '<path d="M12 3c.8 3.2 5 5.2 5 10.2a5 5 0 0 1-10 0c0-2.3 1-3.8 2.2-4.8.1 2 1 3.1 2.1 3.1-.3-3.1-.6-5.6.7-8.5z"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    ear: '<path d="M7 9.5a5 5 0 1 1 10 0c0 3.2-3 4-3 6.5a3 3 0 0 1-5.4 1.8"/><path d="M10 9.5a2 2 0 1 1 4 0"/>',
    metronome: '<path d="M7 21h10L14.3 4h-4.6z"/><path d="m12 15 5.5-8"/><path d="M8.2 16.5h7.6"/>',
    note: '<path d="M10 17.5V4.5l7 2.5"/><circle cx="7.5" cy="17.5" r="2.5"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    hand: '<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V12M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v7.5a6.5 6.5 0 0 1-6.5 6.5H10a5 5 0 0 1-4-2l-2.6-3.6a1.5 1.5 0 0 1 2.3-1.9L8 15"/>',
    refresh: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.5v4.5H15"/>',
    left: '<path d="m14.5 6-6 6 6 6"/>',
    right: '<path d="m9.5 6 6 6-6 6"/>',
    down: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
    up: '<path d="M12 16V5M7 9.5l5-5 5 5M5 20h14"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    volume: '<path d="M4 9.5v5h4l5 4v-13l-5 4z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5V5.5M20 18v3H6.5"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    trophy: '<path d="M8 4h8v5.5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13.5V17M8.5 20.5h7M10 17h4v3.5h-4z"/>',
    keys: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M7.5 5v14M12 5v14M16.5 5v14"/><path d="M6 5v7h3V5M15 5v7h3V5" fill="currentColor"/>',
    rec: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>',
    sparkle: '<path d="M12 3.5 13.8 10 20.5 12l-6.7 2L12 20.5 10.2 14 3.5 12l6.7-2z"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.1"/>',
    warn: '<path d="M12 3.5 21.5 20h-19z"/><path d="M12 10v4.5M12 17.3v.1"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    violin: '<path d="M12 6.8C13.8 6.8 15.8 7.4 15.8 9.4C15.8 10.52 15.04 10.88 14.72 11.44C14.16 12.08 14.16 13.12 14.72 13.76C15.2 14.36 16.88 14.96 16.88 17.44C16.88 20.08 14.64 22 12 22C9.36 22 7.12 20.08 7.12 17.44C7.12 14.96 8.8 14.36 9.28 13.76C9.84 13.12 9.84 12.08 9.28 11.44C8.96 10.88 8.2 10.52 8.2 9.4C8.2 7.4 10.2 6.8 12 6.8Z"/><path d="M12 4.2V13.2"/><circle cx="12" cy="3.04" r="1.04"/><path d="M10.64 18h2.72"/>',
    trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="1.5"/><path d="M15.5 8.5V5a1.5 1.5 0 0 0-1.5-1.5H5A1.5 1.5 0 0 0 3.5 5v9A1.5 1.5 0 0 0 5 15.5h3.5"/>'
  };
  U.icon = function (name, cls) {
    var span = document.createElement('span');
    span.className = 'ico' + (cls ? ' ' + cls : '');
    span.setAttribute('aria-hidden', 'true');
    span.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || '') + '</svg>';
    return span;
  };

  /* ---------- bildirim ---------- */
  U.toast = function (msg, kind, ms) {
    var wrap = U.$('.toasts');
    if (!wrap) { wrap = U.h('div', { class: 'toasts', 'aria-live': 'polite' }); document.body.append(wrap); }
    var t = U.h('div', { class: 'toast toast-' + (kind || 'info') }, msg);
    wrap.append(t);
    setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 320); }, ms || 3200);
  };

  /* ---------- pencere (modal) ---------- */
  U.modal = function (o) {
    var prevFocus = document.activeElement;
    var back = U.h('div', { class: 'modal-back' });
    var box = U.h('div', { class: 'modal' + (o.wide ? ' wide' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': o.title || 'Pencere' });
    var closed = false;
    function close(viaAction) {
      if (closed) return; closed = true;
      document.removeEventListener('keydown', onKey);
      back.remove();
      if (!viaAction && o.onClose) o.onClose();
      if (prevFocus && prevFocus.focus) try { prevFocus.focus(); } catch (e) { /* yok say */ }
    }
    function onKey(e) { if (e.key === 'Escape' && o.dismissable !== false) close(false); }
    if (o.title) box.append(U.h('h2', { class: 'modal-title' }, o.title));
    var body = U.h('div', { class: 'modal-body' });
    if (typeof o.body === 'string') body.append(U.h('p', null, o.body)); else if (o.body) body.append(o.body);
    box.append(body);
    if (o.actions && o.actions.length) {
      var row = U.h('div', { class: 'modal-actions' });
      o.actions.forEach(function (a) {
        row.append(U.h('button', {
          class: 'btn ' + (a.kind === 'primary' ? 'btn-primary' : a.kind === 'danger' ? 'btn-danger' : 'btn-ghost'),
          type: 'button',
          onClick: function () { var keep = a.onClick && a.onClick() === false; if (!keep) close(true); }
        }, a.label));
      });
      box.append(row);
    }
    back.addEventListener('mousedown', function (e) { if (e.target === back && o.dismissable !== false) close(false); });
    back.append(box);
    document.body.append(back);
    document.addEventListener('keydown', onKey);
    setTimeout(function () { var f = box.querySelector('input, button.btn-primary, button'); if (f) f.focus(); }, 30);
    return { close: function () { close(true); }, el: box };
  };
  U.confirm = function (title, text, okLabel, danger) {
    return new Promise(function (res) {
      U.modal({
        title: title, body: text,
        actions: [
          { label: 'Vazgeç', onClick: function () { res(false); } },
          { label: okLabel || 'Tamam', kind: danger ? 'danger' : 'primary', onClick: function () { res(true); } }
        ],
        onClose: function () { res(false); }
      });
    });
  };

  /* ---------- diğer ---------- */
  U.debounce = function (fn, ms) {
    var t = 0;
    return function () { var args = arguments, self = this; clearTimeout(t); t = setTimeout(function () { fn.apply(self, args); }, ms); };
  };
  U.copyText = function (text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return Promise.reject(new Error('pano yok'));
  };
  U.pct = function (a, b) { return b ? Math.round((a / b) * 100) : 0; };
})();
