/* Keman Yolculuğu — sayfalar */
(function () {
  'use strict';
  var KY = window.KY, U = KY.U, S = KY.store, M = KY.music, A = KY.audio;
  var h = U.h;
  var V = (KY.views = {});
  var APP_VERSION = '1.1';
  function C() { return KY.content; }

  /* ---------- sayfa değişiminde temizlik ---------- */
  var leaveFns = [];
  V.onLeave = function (fn) { if (typeof fn === 'function') leaveFns.push(fn); };
  V.leave = function () {
    leaveFns.forEach(function (f) { try { f(); } catch (e) { console.error(e); } });
    leaveFns = [];
  };

  /* ---------- küçük yapı taşları ---------- */
  function pageHead(eyebrow, title, sub, extra) {
    return h('header', { class: 'page-head' },
      h('div', { class: 'page-head-text' },
        eyebrow ? h('p', { class: 'eyebrow' }, eyebrow) : null,
        h('h1', null, title),
        sub ? h('p', { class: 'lead' }, sub) : null),
      extra || null);
  }
  function starsEl(n) {
    var e = h('span', { class: 'stars', 'aria-label': (n || 0) + ' yıldız' });
    for (var i = 1; i <= 3; i++) e.append(U.icon('star', i <= n ? 'on' : 'off'));
    return e;
  }
  function levelDots(n) {
    var e = h('span', { class: 'level-dots', title: 'Zorluk ' + n + '/5', 'aria-label': 'Zorluk ' + n + '/5' });
    for (var i = 1; i <= 5; i++) e.append(h('i', { class: i <= n ? 'on' : '' }));
    return e;
  }
  function bar(pct, cls) { return h('span', { class: 'bar ' + (cls || '') }, h('span', { style: { width: U.clamp(pct, 0, 100) + '%' } })); }
  function tag(text) { return h('span', { class: 'tag' }, text); }
  function ring(pct, label, sub) {
    var r = 30, c = 2 * Math.PI * r, off = c * (1 - U.clamp(pct, 0, 100) / 100);
    var svg = U.s('svg', { viewBox: '0 0 72 72', width: '76', height: '76', 'aria-hidden': 'true' },
      U.s('circle', { cx: '36', cy: '36', r: String(r), class: 'ring-bg' }),
      U.s('circle', { cx: '36', cy: '36', r: String(r), class: 'ring-fg', 'stroke-dasharray': c.toFixed(1), 'stroke-dashoffset': off.toFixed(1), transform: 'rotate(-90 36 36)' }));
    return h('div', { class: 'ring' }, svg, h('span', { class: 'ring-label' }, h('strong', null, label), sub ? h('small', null, sub) : null));
  }
  var CAT_NAMES = { nota: 'Nota okuma', ritim: 'Ritim', teori: 'Teori', terim: 'Terimler', keman: 'Keman bilgisi', teknik: 'Teknik', genel: 'Genel', kulak: 'Kulak' };

  V.pieceCard = function (p) {
    if (!p) return h('span');
    var ps = S.piece(p.id);
    return h('a', { class: 'piece-card', href: '#parca-' + p.id },
      h('span', { class: 'pc-icon' }, U.icon(p.group === 'gam' ? 'route' : p.group === 'etut' ? 'target' : 'music')),
      h('span', { class: 'pc-text' }, h('strong', null, p.title), h('span', { class: 'muted small' }, p.sub)),
      h('span', { class: 'pc-meta' }, tag(p.key + ' · ' + p.meter), levelDots(p.level), starsEl(ps.stars || 0)));
  };

  /** Dört alanda ilerleme ölçüsü (0–100): sınav modunda “hazırlık”, keyif modunda “yol” */
  V.readiness = function () {
    var c = C(), st = S.get();
    function lessonPct(units) {
      var ids = [];
      c.units.forEach(function (u) { if (units.indexOf(u.id) >= 0) ids = ids.concat(u.lessons); });
      var d = ids.filter(function (id) { return st.lessons[id] && st.lessons[id].done; }).length;
      return ids.length ? (d / ids.length) * 100 : 0;
    }
    var theory = lessonPct(['u2', 'u5']);
    var technique = lessonPct(['u1', 'u3', 'u4', 'u6', 'u7', 'u8']);
    var rep = (c.corePieces.filter(function (id) { return st.pieces[id] && st.pieces[id].stars > 0; }).length / c.corePieces.length) * 100;
    var T = st.tools;
    var ear = (Math.min(1, ((T.notes && T.notes.correct) || 0) / 60) +
      Math.min(1, ((T.ear && T.ear.correct) || 0) / 30) +
      Math.min(1, ((T.rhythm && T.rhythm.best) || 0) / 85) +
      Math.min(1, ((T.sight && T.sight.total) || 0) / 15)) / 4 * 100;
    return { theory: theory, technique: technique, rep: rep, ear: ear, total: (theory + technique + rep + ear) / 4 };
  };
  function nextLessonId() {
    var c = C(), st = S.get();
    for (var i = 0; i < c.order.length; i++) if (!(st.lessons[c.order[i]] && st.lessons[c.order[i]].done)) return c.order[i];
    return null;
  }

  /* ---------- plan maddeleri ---------- */
  /** Sınav planında “gün”, keyif programında “adım” denir */
  function planWord() {
    return S.isExam() ? { one: 'Gün', acc: 'Günü', all: 'Planın', list: 'Tüm plan' } : { one: 'Adım', acc: 'Adımı', all: 'Programın', list: 'Tüm program' };
  }
  function planItemDone(n, idx, item) {
    var d = S.planDay(n);
    if (d.items[idx]) return true;
    if (item.type === 'lesson') return !!S.lesson(item.id).done;
    return false;
  }
  function planItemRow(n, idx, item, onChange) {
    var c = C(), label, href = null, icon = 'check';
    if (item.type === 'lesson') { var l = c.lessons[item.id]; label = 'Ders: ' + (l ? l.title : item.id); href = '#ders-' + item.id; icon = 'book'; }
    else if (item.type === 'piece') { var p = c.pieceById[item.id]; label = item.text || ('Parça: ' + (p ? p.title : item.id)); href = '#parca-' + item.id; icon = 'music'; }
    else if (item.type === 'tool') { var t = KY.tools.list.find(function (x) { return x.id === item.id; }); label = item.text || (t && t.name); href = '#arac-' + item.id; icon = t ? t.icon : 'fork'; }
    else if (item.type === 'link') { label = item.text; href = '#' + item.to; icon = 'exam'; }
    else { label = item.text; icon = 'hand'; }
    var id = 'pi-' + n + '-' + idx;
    var cb = h('input', { type: 'checkbox', id: id });
    cb.checked = planItemDone(n, idx, item);
    var li = h('li', { class: 'plan-item' + (cb.checked ? ' done' : '') },
      cb,
      h('label', { for: id }, U.icon(icon, 'pi-ico'), h('span', null, label)),
      item.min ? h('span', { class: 'muted small pi-min' }, item.min + ' dk') : null,
      href ? h('a', { class: 'btn btn-ghost btn-xs', href: href }, 'Aç', U.icon('right')) : null);
    cb.addEventListener('change', function () {
      S.setPlanItem(n, idx, cb.checked);
      li.classList.toggle('done', cb.checked);
      if (onChange) onChange();
    });
    return li;
  }
  function planDayBody(day, onDone) {
    var wrap = h('div', { class: 'plan-day-body' });
    var list = h('ul', { class: 'plan-items' });
    var foot = h('div', { class: 'plan-foot' });
    function allDone() { return day.items.every(function (it, i) { return planItemDone(day.n, i, it); }); }
    function renderFoot() {
      U.clear(foot);
      var d = S.planDay(day.n), W = planWord();
      if (d.done) {
        foot.append(h('span', { class: 'chip chip-ok' }, U.icon('check'), W.one + ' tamamlandı'),
          h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onClick: function () { S.reopenPlanDay(day.n); renderFoot(); if (onDone) onDone(); } }, 'Yeniden aç'));
      } else {
        var ready = allDone();
        foot.append(h('button', {
          class: 'btn ' + (ready ? 'btn-primary' : 'btn-ghost') + ' btn-sm', type: 'button',
          onClick: function () { S.completePlanDay(day.n); U.toast(W.one + ' ' + day.n + ' tamamlandı. Harika!', 'good'); renderFoot(); if (onDone) onDone(); }
        }, U.icon('check'), ready ? W.acc + ' tamamla' : W.acc + ' yine de tamamla'));
        if (!ready) foot.append(h('span', { class: 'muted small' }, 'Maddeleri yaptıkça işaretle.'));
      }
    }
    day.items.forEach(function (it, i) { list.append(planItemRow(day.n, i, it, renderFoot)); });
    renderFoot();
    wrap.append(h('p', { class: 'muted' }, day.focus), list, foot);
    return wrap;
  }

  /* =================== ANA SAYFA =================== */
  V.ana = function () {
    var st = S.get(), P = st.profile, c = C();
    var hr = new Date().getHours();
    var greet = hr < 5 ? 'İyi geceler' : hr < 11 ? 'Günaydın' : hr < 18 ? 'Merhaba' : hr < 23 ? 'İyi akşamlar' : 'İyi geceler';
    var lv = S.level();
    var el = h('div', { class: 'page page-home' });
    el.append(pageHead(U.fmtDayLong(U.today()), greet + (P.name ? ', ' + P.name : '') + '!', null,
      h('a', { class: 'level-chip', href: '#ilerleme', title: 'Seviyen ve puanın' },
        h('span', { class: 'level-name' }, lv.name), h('span', { class: 'lc-tr muted small' }, lv.tr), bar(lv.pct, 'thin'), h('span', { class: 'lc-xp small' }, st.xp + ' puan' + (lv.next ? ' · sonraki: ' + lv.nextName : '')))));

    var grid = h('div', { class: 'home-grid' });

    /* sınav modunda geri sayım, keyif modunda yolculuk özeti; ikisinde de dört tel */
    var r = V.readiness();
    var cd = S.isExam() ? countdownCard(P, r) : journeyCard(r);
    grid.append(cd);

    /* bugünün planı (sınav) ya da bugünkü adım (keyif) */
    var planBox = h('section', { class: 'card today' });
    function renderPlan() {
      U.clear(planBox);
      var plan = S.plan(), W = planWord();
      var cur = S.currentPlanDay(plan.length), dd = plan[cur - 1];
      var allDoneDays = plan.every(function (x) { return S.planDay(x.n).done; });
      planBox.append(h('div', { class: 'card-head' },
        h('div', null, h('p', { class: 'eyebrow' }, (S.isExam() ? 'Bugünün planı' : 'Bugünkü adım') + ' · ' + W.one + ' ' + cur + ' / ' + plan.length),
          h('h2', { class: 'card-title' }, allDoneDays ? W.all + ' tamamı bitti!' : dd.title)),
        h('a', { class: 'btn btn-ghost btn-sm', href: '#plan' }, W.list, U.icon('right'))));
      if (allDoneDays) { planBox.append(h('p', null, 'Hepsini tamamladın. Şimdi sevdiğin parçaları çal ve keyfini çıkar!')); return; }
      planBox.append(planDayBody(dd, renderPlan));
    }
    renderPlan();
    grid.append(planBox);

    /* kaldığın yer */
    var nid = nextLessonId();
    var cont = h('section', { class: 'card continue' });
    if (nid) {
      var nl = c.lessons[nid], nu = c.units.find(function (u) { return u.id === nl.unit; });
      cont.append(h('p', { class: 'eyebrow' }, 'Sıradaki ders'), h('h2', { class: 'card-title' }, nl.title),
        h('p', { class: 'muted' }, 'Ünite ' + nu.n + ' · ' + nu.title + ' · ≈ ' + nl.min + ' dk'),
        h('a', { class: 'btn btn-primary', href: '#ders-' + nid }, U.icon('book'), 'Derse başla'));
      if (st.lastLesson && st.lastLesson !== nid && c.lessons[st.lastLesson]) {
        cont.append(h('p', { class: 'muted small' }, 'Son açtığın: ', h('a', { href: '#ders-' + st.lastLesson }, c.lessons[st.lastLesson].title)));
      }
    } else {
      cont.append(h('p', { class: 'eyebrow' }, 'Dersler'), h('h2', { class: 'card-title' }, 'Bütün dersleri bitirdin!'), h('p', null, S.isExam() ? 'Parçalarla ve deneme sınavıyla devam et.' : 'Parçalarla ve yeni hedeflerle devam et.'), h('a', { class: 'btn btn-primary', href: '#parcalar' }, 'Parçalara git'));
    }
    grid.append(cont);

    /* hızlı araçlar */
    var quick = h('section', { class: 'card quick' }, h('p', { class: 'eyebrow' }, 'Hızlı erişim'));
    var qg = h('div', { class: 'quick-grid' });
    ['akort', 'metronom', 'nota', 'kulak'].forEach(function (id) {
      var t = KY.tools.list.find(function (x) { return x.id === id; });
      qg.append(h('a', { class: 'quick-btn', href: '#arac-' + id }, U.icon(t.icon), h('span', null, t.name)));
    });
    quick.append(qg);

    // iki bağımsız sütun (masaüstü); dar ekranda tek sütun ve öncelik sırası CSS ile
    var timer = timerCard();
    cd.classList.add('o1'); planBox.classList.add('o2'); timer.classList.add('o3'); cont.classList.add('o4'); quick.classList.add('o5');
    U.clear(grid).append(h('div', { class: 'home-col' }, cd, cont), h('div', { class: 'home-col' }, planBox, timer, quick));
    el.append(grid);
    return el;
  };

  /* ---------- ana sayfa kartları ---------- */
  function stringsEl(r) {
    function row(name, label, pct) {
      return h('div', { class: 'string-row' },
        h('span', { class: 'sr-name' }, name), h('span', { class: 'sr-label' }, label),
        h('span', { class: 'sr-track' }, h('span', { class: 'sr-fill', style: { width: U.clamp(pct, 0, 100) + '%' } })),
        h('span', { class: 'sr-pct' }, '%' + Math.round(pct)));
    }
    return h('div', { class: 'strings' },
      row('Sol', 'Teori', r.theory), row('Re', 'Teknik', r.technique),
      row('La', 'Parçalar', r.rep), row('Mi', 'Kulak ve okuma', r.ear));
  }
  var STRINGS_NOTE = 'Her tel bir alanı gösterir. Dersleri bitirdikçe, parçaları Çal-Kontrol ile çaldıkça ve araçlarla alıştırma yaptıkça teller dolar.';

  /** Sınava hazırlananlar için geri sayım */
  function countdownCard(P, r) {
    var has = !!P.examDate, days = has ? U.daysUntil(P.examDate) : null;
    var eyebrow = !has ? 'Sınav tarihi' : days > 0 ? 'Sınava kalan' : days === 0 ? 'Sınav günü' : 'Sınav tarihi geçti';
    var big = !has ? '?' : days > 0 ? String(days) : days === 0 ? 'Bugün' : '✓';
    return h('section', { class: 'card countdown' },
      h('div', { class: 'cd-top' },
        h('div', null, h('p', { class: 'eyebrow' }, eyebrow),
          h('div', { class: 'cd-num' }, h('span', { class: 'big' }, big), has && days > 0 ? h('span', null, 'gün') : null),
          has ? h('p', { class: 'muted small' }, U.fmtDayLong(P.examDate)) : h('p', { class: 'small' }, h('a', { href: '#ayarlar' }, 'Sınav tarihini Ayarlar’dan gir'))),
        ring(r.total, '%' + Math.round(r.total), 'hazır')),
      stringsEl(r),
      h('p', { class: 'muted small' }, STRINGS_NOTE));
  }

  /** Keyfi için öğrenenler için yolculuk özeti */
  function journeyCard(r) {
    var c = C(), done = S.lessonsDone(), streak = S.streak(), total = S.totalMinutes();
    var sub = streak > 0 ? streak + ' günlük seri' + (total >= 1 ? ' · toplam ' + U.fmtMin(total) + ' pratik' : '')
      : done > 0 ? 'Bugün kemanı eline almaya ne dersin?' : 'İlk adım bugün: kemanını tanıyarak başla.';
    return h('section', { class: 'card countdown journey' },
      h('div', { class: 'cd-top' },
        h('div', null, h('p', { class: 'eyebrow' }, 'Yolculuğun'),
          h('div', { class: 'cd-num' }, h('span', { class: 'big' }, String(done)), h('span', null, '/ ' + c.order.length + ' ders')),
          h('p', { class: 'muted small' }, sub)),
        ring(r.total, '%' + Math.round(r.total), 'yol')),
      stringsEl(r),
      h('p', { class: 'muted small' }, STRINGS_NOTE));
  }

  function timerCard() {
    var P = S.get().profile;
    var box = h('section', { class: 'card timer' });
    var timeEl = h('div', { class: 'timer-time' });
    var btnRow = h('div', { class: 'row wrap' });
    var goalBox = h('div', { class: 'timer-goal' });
    function render() {
      var running = S.get().timer.running, el = S.timerElapsed();
      timeEl.textContent = U.fmtTime(el / 1000);
      box.classList.toggle('running', running);
      U.clear(btnRow);
      btnRow.append(h('button', {
        class: 'btn ' + (running ? 'btn-ghost' : 'btn-primary'), type: 'button',
        onClick: function () { if (S.get().timer.running) S.timerPause(); else { A.ctx(); S.timerStart(); } render(); }
      }, U.icon(running ? 'pause' : 'play'), running ? 'Duraklat' : (el > 0 ? 'Devam et' : 'Pratiğe başla')));
      if (el > 0) {
        btnRow.append(h('button', {
          class: 'btn btn-ghost', type: 'button', onClick: function () {
            var m = S.timerFinish();
            U.toast(m >= 1 ? m + ' dakika pratik kaydedildi. Eline sağlık!' : 'Bir dakikadan kısa sürdüğü için kaydedilmedi.', m >= 1 ? 'good' : 'info');
            render(); renderGoal();
          }
        }, U.icon('check'), 'Bitir ve kaydet'));
      }
    }
    function renderGoal() {
      var today = S.todayMinutes(), goal = P.dailyGoal || 30, streak = S.streak();
      U.clear(goalBox).append(
        ring(today / goal * 100, Math.round(today) + '/' + goal, 'dk'),
        h('div', null,
          h('p', null, today >= goal ? 'Bugünkü hedefe ulaştın!' : 'Bugünkü hedef: ' + goal + ' dakika'),
          h('p', { class: 'streak' }, U.icon('flame'), h('strong', null, String(streak)), ' günlük seri')));
    }
    box.append(h('p', { class: 'eyebrow' }, 'Pratik zamanlayıcı'), timeEl, btnRow, goalBox,
      h('p', { class: 'muted small' }, 'Kemanı eline aldığında başlat. Sayfalar arasında gezinirken saymaya devam eder.'));
    render(); renderGoal();
    var iv = setInterval(function () { if (S.get().timer.running) timeEl.textContent = U.fmtTime(S.timerElapsed() / 1000); }, 500);
    V.onLeave(function () { clearInterval(iv); });
    return box;
  }

  /* =================== YOLCULUK =================== */
  V.yolculuk = function () {
    var c = C(), st = S.get();
    var el = h('div', { class: 'page page-path' });
    var done = S.lessonsDone();
    el.append(pageHead('Müfredat', 'Yolculuk', c.order.length + ' ders, 8 ünite. Sıra önerilir ama zorunlu değil. Tamamlanan: ' + done + ' / ' + c.order.length + '.'));
    var nid = nextLessonId();
    c.units.forEach(function (u) {
      var ud = u.lessons.filter(function (id) { return st.lessons[id] && st.lessons[id].done; }).length;
      var sec = h('section', { class: 'unit' + (ud === u.lessons.length ? ' complete' : '') });
      sec.append(h('div', { class: 'unit-head' },
        h('span', { class: 'unit-num' }, String(u.n)),
        h('div', { class: 'unit-text' }, h('h2', null, u.title), h('p', { class: 'muted' }, u.sub)),
        h('div', { class: 'unit-prog' }, h('span', { class: 'small' }, ud + ' / ' + u.lessons.length), bar(ud / u.lessons.length * 100))));
      var list = h('ol', { class: 'lesson-list' });
      u.lessons.forEach(function (id) {
        var l = c.lessons[id], ls = st.lessons[id] || {};
        list.append(h('li', { class: (ls.done ? 'done' : '') + (id === nid ? ' next' : '') },
          h('a', { href: '#ders-' + id },
            h('span', { class: 'll-status' }, ls.done ? U.icon('check') : (id === nid ? U.icon('right') : h('span', { class: 'dot' }))),
            h('span', { class: 'll-title' }, l.title),
            h('span', { class: 'll-meta muted small' }, (ls.quiz != null ? 'test %' + ls.quiz + ' · ' : '') + '≈ ' + l.min + ' dk'))));
      });
      sec.append(list);
      el.append(sec);
    });
    return el;
  };

  /* =================== DERS =================== */
  function checklist(items, lid) {
    var checks = S.lesson(lid).checks || {};
    return h('ul', { class: 'checklist' }, items.map(function (txt, i) {
      var id = 'ck-' + lid + '-' + i;
      var cb = h('input', { type: 'checkbox', id: id });
      cb.checked = !!checks[i];
      var li = h('li', { class: checks[i] ? 'done' : '' }, cb, h('label', { for: id, html: txt }));
      cb.addEventListener('change', function () { S.setCheck(lid, i, cb.checked); li.classList.toggle('done', cb.checked); });
      return li;
    }));
  }
  function renderBlock(b, L) {
    switch (b.t) {
      case 'p': return h('p', { html: b.html });
      case 'h': return h('h2', null, b.text);
      case 'list': return h(b.ordered ? 'ol' : 'ul', { class: 'list' }, b.items.map(function (x) { return h('li', { html: x }); }));
      case 'steps':
        return h('ol', { class: 'steps' }, b.items.map(function (x) {
          var t = Array.isArray(x) ? x[0] : null, d = Array.isArray(x) ? x[1] : x;
          return h('li', null, t ? h('strong', null, t) : null, h('span', { html: d }));
        }));
      case 'tip': {
        var ic = b.kind === 'warn' ? 'warn' : b.kind === 'info' ? 'info' : b.kind === 'fun' ? 'sparkle' : 'bulb';
        return h('aside', { class: 'callout callout-' + b.kind }, U.icon(ic), h('div', { html: b.html }));
      }
      case 'abc': return KY.Score({ abc: b.abc, caption: b.cap, compact: !b.full, check: !!b.check, names: b.names, fingers: b.fingers, tempo: b.tempo });
      case 'piece': return V.pieceCard(C().pieceById[b.id]);
      case 'widget': {
        var w = KY.widgets.make(b.name, b.opts);
        if (w._cleanup) V.onLeave(w._cleanup);
        return w;
      }
      case 'tool': {
        var t = KY.tools.list.find(function (x) { return x.id === b.id; });
        return h('p', { class: 'tool-link' }, h('a', { class: 'btn btn-accent', href: '#arac-' + b.id }, U.icon(t ? t.icon : 'fork'), b.label || (t && t.name)));
      }
      case 'table':
        return h('div', { class: 'table-wrap' }, h('table', { class: 'table' },
          h('thead', null, h('tr', null, b.head.map(function (c) { return h('th', null, c); }))),
          h('tbody', null, b.rows.map(function (r) { return h('tr', null, r.map(function (c) { return h('td', { html: c }); })); }))));
      case 'check': return checklist(b.items, L.id);
      case 'link': return h('p', null, h('a', { class: 'btn btn-accent', href: '#' + b.to }, U.icon('right'), b.label));
    }
    return h('div');
  }

  V.ders = function (id) {
    var c = C(), L = c.lessons[id];
    if (!L) return V.notFound();
    S.visitLesson(id);
    var unit = c.units.find(function (u) { return u.id === L.unit; });
    var idx = c.order.indexOf(id), prev = c.order[idx - 1], next = c.order[idx + 1];
    var el = h('article', { class: 'page page-lesson' });
    el.append(h('nav', { class: 'crumbs', 'aria-label': 'Konum' }, h('a', { href: '#yolculuk' }, 'Yolculuk'), h('span', null, ' / Ünite ' + unit.n + ' · ' + unit.title)));
    var metaChips = h('div', { class: 'lesson-meta' }, tag('≈ ' + L.min + ' dk'), tag('Ders ' + (idx + 1) + ' / ' + c.order.length));
    el.append(h('header', { class: 'lesson-head' }, h('h1', null, L.title), metaChips,
      L.goals ? h('div', { class: 'goals' }, h('strong', null, 'Bu derste'), h('ul', null, L.goals.map(function (g) { return h('li', null, g); }))) : null));
    var body = h('div', { class: 'lesson-body prose' });
    L.blocks.forEach(function (b) { body.append(renderBlock(b, L)); });
    el.append(body);

    var doneBox = h('section', { class: 'lesson-done card' });
    function renderDone() {
      U.clear(doneBox);
      var ls = S.lesson(id);
      if (ls.done) {
        doneBox.classList.add('is-done');
        doneBox.append(h('div', { class: 'ld-text' }, U.icon('check', 'ld-icon'), h('div', null, h('strong', null, 'Bu dersi tamamladın.'), ls.quiz != null ? h('span', { class: 'muted small' }, ' En iyi test sonucun: %' + ls.quiz) : null)),
          next ? h('a', { class: 'btn btn-primary', href: '#ders-' + next }, 'Sonraki ders', U.icon('right')) : h('a', { class: 'btn btn-primary', href: '#sinav' }, S.isExam() ? 'Deneme sınavına git' : 'Kendini dene'));
      } else {
        doneBox.classList.remove('is-done');
        var hasQuiz = L.quiz && L.quiz.length;
        doneBox.append(h('div', { class: 'ld-text' }, h('strong', null, hasQuiz ? 'Testi %70 ile geçince ders tamamlanır.' : 'Dersi bitirdin mi?'),
          h('span', { class: 'muted small' }, hasQuiz ? ' İstersen şimdi de tamamlayabilirsin.' : ' Alıştırmaları yaptıysan tamamla.')),
          h('button', { class: 'btn ' + (hasQuiz ? 'btn-ghost' : 'btn-primary'), type: 'button', onClick: function () { if (S.completeLesson(id)) U.toast('Ders tamamlandı! +30 puan', 'good'); renderDone(); } }, U.icon('check'), 'Dersi tamamla'));
      }
    }
    if (L.quiz && L.quiz.length) {
      var count = KY.expandQuestions(L.quiz).length;
      el.append(h('section', { class: 'lesson-quiz card' }, h('h2', { class: 'card-title' }, 'Kısa test'),
        KY.Quiz({
          questions: L.quiz, title: 'Ders testi', intro: count + ' soru · geçmek için %70',
          onFinish: function (r) {
            S.setQuiz(id, r.pct);
            if (r.pass) { if (S.completeLesson(id)) U.toast('Ders tamamlandı! +30 puan', 'good'); S.addXP(10, 'quizpass:' + id); }
            renderDone();
          }
        })));
    }
    renderDone();
    el.append(doneBox);
    el.append(h('nav', { class: 'pager' },
      prev ? h('a', { class: 'pager-prev', href: '#ders-' + prev }, U.icon('left'), h('span', null, h('small', null, 'Önceki'), c.lessons[prev].title)) : h('span'),
      next ? h('a', { class: 'pager-next', href: '#ders-' + next }, h('span', null, h('small', null, 'Sonraki'), c.lessons[next].title), U.icon('right')) : h('span')));
    return el;
  };

  /* =================== PARÇALAR =================== */
  V.parcalar = function () {
    var c = C(), st = S.get();
    var stars = 0, max = c.pieces.length * 3;
    c.pieces.forEach(function (p) { stars += (st.pieces[p.id] && st.pieces[p.id].stars) || 0; });
    var el = h('div', { class: 'page page-pieces' });
    el.append(pageHead('Repertuvar', 'Parçalar', 'Dinle, eşlikle çal, Çal-Kontrol ile yıldız topla. Gruplar kolaydan zora sıralı.',
      h('div', { class: 'stat-chip' }, U.icon('star'), h('strong', null, String(stars)), h('span', { class: 'muted' }, ' / ' + max + ' yıldız'))));
    c.pieceGroups.forEach(function (g) {
      var list = c.pieces.filter(function (p) { return p.group === g.id; });
      el.append(h('section', { class: 'group' },
        h('div', { class: 'group-head' }, h('h2', null, g.title), h('span', { class: 'muted' }, g.sub)),
        h('div', { class: 'piece-grid' }, list.map(V.pieceCard))));
    });
    return el;
  };

  V.parca = function (id) {
    var c = C(), p = c.pieceById[id];
    if (!p) return V.notFound();
    var ps = S.piece(id), L = p.lesson && c.lessons[p.lesson];
    var group = c.pieceGroups.find(function (g) { return g.id === p.group; });
    var el = h('article', { class: 'page page-piece' });
    el.append(h('nav', { class: 'crumbs', 'aria-label': 'Konum' }, h('a', { href: '#parcalar' }, 'Parçalar'), h('span', null, ' / ' + group.title)));
    el.append(h('header', { class: 'piece-head' },
      h('div', null, h('h1', null, p.title), h('p', { class: 'muted' }, p.sub)),
      h('div', { class: 'piece-tags' }, tag(p.key), tag(p.meter), tag('≈ ' + (M.abcTempo(p.abc) || 90) + ' vuruş/dk'), levelDots(p.level), starsEl(ps.stars || 0))));
    el.append(h('p', { class: 'lead' }, p.desc));
    el.append(h('section', { class: 'card score-card' }, KY.Score({ abc: p.abc, check: true, pieceId: id, perLine: p.perLine })));
    var side = h('div', { class: 'piece-info' });
    if (p.tips && p.tips.length) side.append(h('section', { class: 'card' }, h('h3', { class: 'card-title' }, 'İpuçları'), h('ul', { class: 'list' }, p.tips.map(function (t) { return h('li', null, t); }))));
    side.append(h('section', { class: 'card' }, h('h3', { class: 'card-title' }, 'Nasıl çalışılır?'),
      h('ul', { class: 'list' },
        h('li', null, h('strong', null, 'Dinle: '), 'parçayı eşlikle dinlersin. Notalara dokunarak tek tek de dinleyebilirsin.'),
        h('li', null, h('strong', null, 'Çal-Kontrol: '), 'mikrofon seni dinler; doğru notayı çalınca sıradakine geçer. Bitirince yıldız kazanırsın.'),
        h('li', null, h('strong', null, 'Melodi sesi kapalı: '), 'yalnızca eşlik çalar, melodiyi sen çalarsın.'),
        h('li', null, h('strong', null, 'Tempo: '), 'yeni bir parçaya %60–70 ile başla, temiz çaldıkça artır.')),
      L ? h('p', { class: 'muted small' }, 'İlgili ders: ', h('a', { href: '#ders-' + L.id }, L.title)) : null,
      (ps.plays || ps.listened) ? h('p', { class: 'muted small' }, (ps.plays ? ps.plays + ' kez Çal-Kontrol ile çaldın' : '') + (ps.plays && ps.listened ? ' · ' : '') + (ps.listened ? ps.listened + ' kez dinledin' : '') + (ps.best != null ? ' · en az hata: ' + ps.best : '')) : null));
    el.append(side);
    return el;
  };

  /* =================== ARAÇLAR =================== */
  V.araclar = function () {
    var el = h('div', { class: 'page page-tools' });
    el.append(pageHead('Çalışma araçları', 'Araçlar', 'Her biri kısa, günlük alıştırmalar için. Mikrofon kullananlar için tarayıcı izin isteyecek.'));
    var grid = h('div', { class: 'tool-grid' });
    KY.tools.list.forEach(function (t) {
      grid.append(h('a', { class: 'tool-card', href: '#arac-' + t.id }, h('span', { class: 'tc-icon' }, U.icon(t.icon)), h('strong', null, t.name), h('span', { class: 'muted small' }, t.desc)));
    });
    el.append(grid);
    return el;
  };
  V.arac = function (id) {
    var t = KY.tools.list.find(function (x) { return x.id === id; });
    if (!t || !KY.tools[id]) return V.notFound();
    var el = h('div', { class: 'page page-tool' });
    el.append(h('nav', { class: 'crumbs', 'aria-label': 'Konum' }, h('a', { href: '#araclar' }, 'Araçlar'), h('span', null, ' / ' + t.name)));
    el.append(pageHead(null, t.name, t.desc));
    var tool = KY.tools[id]();
    if (tool._cleanup) V.onLeave(tool._cleanup);
    el.append(tool);
    return el;
  };

  /* =================== SINAV PLANI =================== */
  V.plan = function () {
    var plan = S.plan(), P = S.get().profile, exam = S.isExam();
    var cur = S.currentPlanDay(plan.length);
    var remaining = plan.filter(function (d) { return !S.planDay(d.n).done; }).length;
    var el = h('div', { class: 'page page-plan' });
    var note;
    if (exam) {
      el.append(pageHead('Yol haritası', 'Sınav planı', plan.length + ' günlük plan; her gün 30–45 dakika. Bir günü kaçırırsan dert etme, kaldığın yerden devam et.'));
      var daysLeft = P.examDate ? U.daysUntil(P.examDate) : null;
      if (daysLeft == null) note = 'Sınav tarihini Ayarlar’dan girersen planın sınava yetişip yetişmediğini burada görürsün.';
      else if (daysLeft < 0) note = 'Sınav tarihi geçti. Plan yine de bir tekrar rehberi olarak işine yarar; Ayarlar’dan yeni bir hedef tarih girebilirsin.';
      else if (remaining <= daysLeft) note = 'Sınava ' + daysLeft + ' gün var, planda ' + remaining + ' gün kaldı. Tam zamanında gidiyorsun.';
      else note = 'Sınava ' + daysLeft + ' gün var ama planda ' + remaining + ' gün kaldı. Bazı günlerde iki günü birleştir ya da “Esnek gün”ü atla.';
    } else {
      el.append(pageHead('Yol haritası', 'Program', plan.length + ' adımda sıfırdan ilk parçalarına. Her adım 30–45 dakika sürer; bir adımı bir günde bitiremezsen ertesi gün devam et. Acele yok.'));
      note = remaining ? 'Bitirdiğin adımlar: ' + (plan.length - remaining) + ' / ' + plan.length + '. Kendi hızında ilerle; önemli olan kemanı sık sık eline almak.'
        : 'Programın tamamını bitirdin, tebrikler! Şimdi Parçalar’dan kendine yeni hedefler seç.';
    }
    el.append(h('div', { class: 'card plan-status' }, U.icon(exam ? 'calendar' : 'route'), h('p', null, note)));
    var list = h('div', { class: 'plan-list' });
    plan.forEach(function (d) {
      var pd = S.planDay(d.n);
      var date = U.addDays(P.startDate || U.today(), d.n - 1);
      var det = h('details', { class: 'plan-day' + (pd.done ? ' done' : '') + (d.n === cur ? ' current' : '') });
      if (d.n === cur) det.open = true;
      var status = pd.done ? h('span', { class: 'chip chip-ok' }, U.icon('check'), 'Tamam') : d.n === cur ? h('span', { class: 'chip chip-cur' }, 'Sıradaki')
        : exam ? h('span', { class: 'muted small' }, U.fmtDay(date)) : h('span');
      det.append(h('summary', null, h('span', { class: 'pd-num' }, String(d.n)), h('span', { class: 'pd-title' }, d.title), status));
      det.append(planDayBody(d, function () {
        var x = S.planDay(d.n);
        det.classList.toggle('done', !!x.done);
      }));
      list.append(det);
    });
    el.append(list);
    return el;
  };

  /* =================== DENEME SINAVI =================== */
  function examQuestions() {
    var c = C(), pool = {};
    c.order.forEach(function (id) {
      (c.lessons[id].quiz || []).forEach(function (q) {
        if (q.type && q.type !== 'tf') return;
        var cat = q.cat || 'genel';
        (pool[cat] = pool[cat] || []).push(q);
      });
    });
    function pick(arr, n) { return U.shuffle(arr || []).slice(0, n); }
    var out = [{ type: 'note', n: 4, min: 55, max: 83 }, { type: 'pos', n: 2 }];
    out = out.concat(pick(pool.ritim, 4), pick(pool.teori, 4), pick(pool.terim, 3), pick((pool.keman || []).concat(pool.teknik || []), 3));
    out.push({ type: 'string', n: 1 }, { type: 'hl', n: 1 }, { type: 'interval', n: 1 });
    return out;
  }
  V.sinav = function () {
    var st = S.get(), c = C(), exam = S.isExam();
    var el = h('div', { class: 'page page-exam' });
    el.append(exam
      ? pageHead('Kendini dene', 'Deneme sınavı', 'Teori ve kulak sorularıyla kendini sına, uygulama becerilerini değerlendir. Kursun istediklerini de buraya ekleyebilirsin.')
      : pageHead('Kendini sına', 'Kendini dene', 'Teori ve kulak sorularıyla bilgini sına, kemanla neler yapabildiğini işaretle. Puan yok, telaş yok: nerede olduğunu görmek için.'));

    /* teori denemesi */
    var result = h('div', { class: 'exam-result' });
    var quizHost = h('div');
    function newQuiz() {
      U.clear(quizHost).append(KY.Quiz({
        questions: examQuestions(), title: 'Teori ve kulak denemesi', startLabel: 'Denemeye başla',
        intro: 'Yaklaşık 24 soru: nota okuma, ritim, teori, terimler, keman bilgisi ve kulak. Süre sınırı yok.',
        passPct: 70,
        onFinish: function (r) {
          var cats = {};
          r.answers.forEach(function (a) { var k = a.cat || 'genel'; cats[k] = cats[k] || { ok: 0, n: 0 }; cats[k].n++; if (a.ok) cats[k].ok++; });
          S.addExamAttempt({ at: Date.now(), pct: r.pct, correct: r.correct, total: r.total, cats: cats });
          U.clear(result).append(h('h3', null, 'Alanlara göre sonuç'), h('div', { class: 'cat-list' }, Object.keys(cats).map(function (k) {
            var p = U.pct(cats[k].ok, cats[k].n);
            return h('div', { class: 'cat-row' }, h('span', null, CAT_NAMES[k] || k), bar(p, p >= 70 ? 'ok' : p >= 50 ? 'mid' : 'low'), h('span', { class: 'small' }, cats[k].ok + '/' + cats[k].n));
          })), h('p', { class: 'muted small' }, 'Yüzdesi düşük alanların derslerine dönüp testlerini yeniden çözebilirsin.'));
          renderHistory();
        }
      }));
    }
    newQuiz();
    el.append(h('section', { class: 'card' }, h('h2', { class: 'card-title' }, 'Teori ve kulak denemesi'), quizHost, result));

    /* öz değerlendirme */
    var skillsBox = h('section', { class: 'card' });
    var summary = h('div', { class: 'skills-summary' });
    function updSummary() {
      var vals = c.skills.map(function (sk) { return S.get().exam.self[sk.id] || 0; });
      var ready = vals.filter(function (v) { return v === 2; }).length, part = vals.filter(function (v) { return v === 1; }).length;
      U.clear(summary).append(bar((ready + part * 0.5) / vals.length * 100, 'ok'),
        h('span', { class: 'small' }, ready + (exam ? ' hazır' : ' tamam') + ' · ' + part + ' kısmen · ' + (vals.length - ready - part) + ' henüz değil'));
    }
    skillsBox.append(h('h2', { class: 'card-title' }, exam ? 'Uygulama: öz değerlendirme' : 'Becerilerin'),
      h('p', { class: 'muted' }, (exam ? 'Kemanla yapman beklenenler.' : 'Yolculuk boyunca kazanacağın beceriler.') + ' Dürüstçe işaretle; “Henüz değil” olanlar bu haftanın odağı olsun. Bir maddeye dokunursan ilgili derse ya da parçaya gidersin.'), summary);
    var sl = h('div', { class: 'skills' });
    c.skills.forEach(function (sk) {
      var v = st.exam.self[sk.id] || 0;
      var row = h('div', { class: 'skill-row', 'data-level': String(v) });
      var seg = KY.tools.segmented([{ v: 0, l: 'Henüz değil' }, { v: 1, l: 'Kısmen' }, { v: 2, l: exam ? 'Hazırım' : 'Yapabiliyorum' }], v, function (nv) { S.setSelf(sk.id, nv); row.dataset.level = String(nv); updSummary(); }, sk.text);
      row.append(h('a', { class: 'skill-text', href: sk.link }, sk.text), seg);
      sl.append(row);
    });
    skillsBox.append(sl);
    updSummary();
    el.append(skillsBox);

    /* kursun istedikleri */
    var customBox = h('section', { class: 'card' });
    var input = h('input', { type: 'text', id: 'custom-item', placeholder: 'Örn. Sol majör gam 2 oktav, bağlı', maxlength: '140', autocomplete: 'off' });
    var ul = h('ul', { class: 'checklist custom-list' });
    function renderCustom() {
      U.clear(ul);
      var items = S.get().exam.custom;
      if (!items.length) { ul.append(h('li', { class: 'muted' }, 'Henüz madde yok. Kurs bir sınav programı verdiyse buraya ekle.')); return; }
      items.forEach(function (it) {
        var id = 'cu-' + it.id;
        var cb = h('input', { type: 'checkbox', id: id });
        cb.checked = !!it.done;
        cb.addEventListener('change', function () { S.toggleCustom(it.id); renderCustom(); });
        ul.append(h('li', { class: it.done ? 'done' : '' }, cb, h('label', { for: id }, it.text),
          h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Sil', onClick: function () { S.removeCustom(it.id); renderCustom(); } }, U.icon('trash'))));
      });
    }
    var form = h('form', { class: 'add-row' }, input, h('button', { class: 'btn btn-primary', type: 'submit' }, U.icon('plus'), 'Ekle'));
    form.addEventListener('submit', function (e) { e.preventDefault(); var v = input.value.trim(); if (!v) return; S.addCustom(v); input.value = ''; renderCustom(); });
    customBox.append(h('h2', { class: 'card-title' }, 'Kursun istedikleri'), h('p', { class: 'muted' }, 'Kursun verdiği sınav programını madde madde ekle ve hazır oldukça işaretle.'), form, ul);
    renderCustom();
    if (exam) el.append(customBox);

    /* geçmiş */
    var hist = h('section', { class: 'card' });
    function renderHistory() {
      U.clear(hist);
      var at = S.get().exam.attempts.slice().reverse().slice(0, 8);
      hist.append(h('h2', { class: 'card-title' }, 'Önceki denemeler'));
      if (!at.length) { hist.append(h('p', { class: 'muted' }, 'Henüz deneme yok.')); return; }
      hist.append(h('ul', { class: 'history' }, at.map(function (a) {
        return h('li', null, h('span', null, new Date(a.at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) + ' ' + new Date(a.at).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })), bar(a.pct, a.pct >= 70 ? 'ok' : 'mid'), h('strong', null, '%' + a.pct));
      })));
    }
    renderHistory();
    el.append(hist);
    el.append(h('p', null, h('a', { class: 'btn btn-ghost', href: '#ders-u8-sinavgunu' }, U.icon('book'), exam ? 'Sınav günü kontrol listesi' : 'Konser günü kontrol listesi')));
    return el;
  };

  /* =================== İLERLEME =================== */
  V.ilerleme = function () {
    var st = S.get(), c = C(), lv = S.level();
    var el = h('div', { class: 'page page-progress' });
    el.append(pageHead('Gelişimin', 'İlerleme', 'Ne kadar yol aldığını gör. Verilerin yalnızca bu cihazda saklanır; ara sıra yedek al.'));
    var week = 0;
    for (var i = 0; i < 7; i++) week += st.practice[U.addDays(U.today(), -i)] || 0;
    var stars = 0;
    Object.keys(st.pieces).forEach(function (k) { stars += st.pieces[k].stars || 0; });
    var stats = h('div', { class: 'stats' },
      stat('clock', U.fmtMin(S.totalMinutes()), 'toplam pratik'),
      stat('calendar', U.fmtMin(week), 'son 7 gün'),
      stat('flame', S.streak() + ' gün', 'seri'),
      stat('book', S.lessonsDone() + ' / ' + c.order.length, 'ders'),
      stat('star', String(stars), 'yıldız'),
      stat('trophy', lv.name, st.xp + ' puan'));
    el.append(stats);
    function stat(icon, big, label) { return h('div', { class: 'stat' }, U.icon(icon), h('strong', null, big), h('span', { class: 'muted small' }, label)); }

    /* seviye */
    el.append(h('section', { class: 'card level-card' },
      h('div', { class: 'lvl-row' }, h('div', null, h('p', { class: 'eyebrow' }, 'Seviyen (tempo terimleriyle)'), h('h2', { class: 'card-title' }, lv.name + ' · ' + lv.tr)),
        h('span', { class: 'muted small' }, lv.next ? 'Sonraki: ' + lv.nextName + ' (' + lv.next + ' puan)' : 'En yüksek seviye!')),
      bar(lv.pct),
      h('p', { class: 'muted small' }, 'Seviye adları, yavaştan hızlıya tempo terimleri: Largo, Adagio, Andante, Moderato, Allegretto, Allegro, Vivace, Presto. Puanı ders bitirerek, testleri geçerek, parça çalarak ve pratik süresiyle kazanırsın.')));

    /* ısı haritası */
    var hm = h('section', { class: 'card' }, h('h2', { class: 'card-title' }, 'Son 10 hafta'));
    var grid = h('div', { class: 'heatmap', role: 'img', 'aria-label': 'Günlük pratik haritası' });
    var today = U.parseDate(U.today());
    var dow = (today.getDay() + 6) % 7;
    var start = U.addDays(U.today(), -(9 * 7 + dow));
    for (var col = 0; col < 10; col++) {
      var colEl = h('div', { class: 'hm-col' });
      for (var row = 0; row < 7; row++) {
        var d = U.addDays(start, col * 7 + row);
        var future = d > U.today();
        var min = st.practice[d] || 0, act = st.activity[d];
        var lvl = future ? -1 : min >= 30 ? 4 : min >= 15 ? 3 : min > 0 ? 2 : act ? 1 : 0;
        colEl.append(h('span', { class: 'hm-cell l' + lvl, title: U.fmtDay(d) + ': ' + (min ? Math.round(min) + ' dk' : act ? 'etkinlik var' : 'çalışma yok') }));
      }
      grid.append(colEl);
    }
    hm.append(h('div', { class: 'hm-wrap' }, h('div', { class: 'hm-days muted small' }, h('span', null, 'Pzt'), h('span', null, ''), h('span', null, 'Çar'), h('span', null, ''), h('span', null, 'Cum'), h('span', null, ''), h('span', null, 'Paz')), grid),
      h('div', { class: 'hm-legend muted small' }, 'Az', h('span', { class: 'hm-cell l1' }), h('span', { class: 'hm-cell l2' }), h('span', { class: 'hm-cell l3' }), h('span', { class: 'hm-cell l4' }), 'Çok'));
    /* elle süre ekleme */
    var dateIn = h('input', { type: 'date', id: 'man-date', value: U.today(), max: U.today() });
    var minIn = h('input', { type: 'number', id: 'man-min', min: '1', max: '300', value: '20', inputmode: 'numeric' });
    var manForm = h('form', { class: 'add-row' }, h('label', { for: 'man-date', class: 'small muted' }, 'Tarih'), dateIn, h('label', { for: 'man-min', class: 'small muted' }, 'Dakika'), minIn, h('button', { class: 'btn btn-ghost', type: 'submit' }, U.icon('plus'), 'Süre ekle'));
    manForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var m = +minIn.value, d = dateIn.value || U.today();
      if (!(m > 0) || m > 300) { U.toast('1 ile 300 arasında bir dakika gir.', 'warn'); return; }
      S.addPractice(m, d);
      U.toast(m + ' dakika eklendi.', 'good');
      KY.app.render();
    });
    hm.append(h('details', { class: 'manual' }, h('summary', null, 'Uygulama dışında çalıştın mı? Süreyi elle ekle'), manForm));
    el.append(hm);

    /* üniteler */
    var units = h('section', { class: 'card' }, h('h2', { class: 'card-title' }, 'Ünitelere göre'));
    c.units.forEach(function (u) {
      var d = u.lessons.filter(function (id) { return st.lessons[id] && st.lessons[id].done; }).length;
      units.append(h('div', { class: 'cat-row' }, h('a', { href: '#yolculuk' }, u.n + '. ' + u.title), bar(d / u.lessons.length * 100, 'ok'), h('span', { class: 'small' }, d + '/' + u.lessons.length)));
    });
    el.append(units);

    /* rozetler */
    var bd = h('section', { class: 'card' }, h('h2', { class: 'card-title' }, 'Rozetler'));
    var bg = h('div', { class: 'badge-grid' });
    S.BADGES.forEach(function (b) {
      var got = st.badges[b.id];
      bg.append(h('div', { class: 'badge' + (got ? ' got' : '') }, h('span', { class: 'badge-icon' }, U.icon(b.icon)),
        h('strong', null, b.name), h('span', { class: 'muted small' }, b.desc),
        got ? h('span', { class: 'small badge-date' }, new Date(got).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })) : null));
    });
    bd.append(bg);
    el.append(bd);

    el.append(V.backupCard());
    return el;
  };

  /** Ana ekrana / Dock’a eklenmiş uygulama olarak mı açık? */
  function standalone() {
    return !!((window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone);
  }
  /** iPhone ya da iPad mi? (iPad kendini Mac gibi tanıtır; dokunmatik oluşundan anlaşılır) */
  function iosDevice() {
    var ua = navigator.userAgent || '';
    return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  }
  /** Mac’te, Safari sekmesinde mi açık? (Dock’a eklenmiş uygulama ya da telefon değil) */
  function macSafariTab() {
    var ua = navigator.userAgent || '';
    return /Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium|Edg|Firefox/.test(ua) && !('ontouchend' in document) && !iosDevice() && !standalone();
  }
  /** iPhone ya da iPad’de, ana ekrana eklenmemiş bir tarayıcı sekmesinde mi açık? */
  function iosBrowserTab() { return iosDevice() && !standalone(); }

  /** Bu tarayıcıda önceki sürümün ilerlemesi varsa onu buraya kopyalayan düğme */
  function oldCopyButton() {
    var old = S.oldVersion();
    if (!old) return null;
    return h('button', {
      class: 'btn btn-ghost', type: 'button', onClick: function () {
        U.confirm('Önceki sürümden kopyalansın mı?', 'Bu sürümdeki şimdiki ilerlemenin yerine önceki sürümdeki ilerleme (' + old.lessons + ' ders) geçecek. Önceki sürüm olduğu gibi kalır.', 'Kopyala').then(function (ok) {
          if (!ok) return;
          try { S.importOld(); U.toast('Önceki sürümdeki ilerleme kopyalandı.', 'good'); }
          catch (e) { U.toast(e.message || 'Kopyalanamadı.', 'warn', 5000); }
        });
      }
    }, U.icon('up'), 'Önceki sürümden kopyala');
  }

  /** Başka cihazda ya da önceki sürümde “Panoya kopyala” ile alınmış yedeği yapıştırarak yükler */
  function pasteImport(onDone) {
    var ta = h('textarea', { class: 'paste-box', rows: '6', placeholder: 'Yedeği buraya yapıştır', 'aria-label': 'Yedek metni', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off' });
    U.modal({
      title: 'Yapıştırarak yükle',
      body: h('div', null,
        h('p', { class: 'muted small' }, 'Önceki sürümde ya da başka bir cihazda, Ayarlar > Yedekleme’deki “Panoya kopyala” ile aldığın yedeği buraya yapıştır (Mac’te ⌘V; telefonda kutuya basılı tut, “Yapıştır”). Bu cihazdaki şimdiki ilerlemenin yerine yedekteki geçer.'),
        ta),
      actions: [
        { label: 'Vazgeç' },
        {
          label: 'Yükle', kind: 'primary', onClick: function () {
            if (!ta.value.trim()) { U.toast('Önce yedeği kutuya yapıştır.', 'info'); return false; }
            try { S.importJSON(ta.value.trim()); U.toast('Yedek yüklendi.', 'good'); }
            catch (e) { U.toast(e.message || 'Yedek yüklenemedi.', 'warn', 5000); return false; }
            if (typeof onDone === 'function') onDone();
          }
        }
      ]
    });
  }

  /** Yedek dosyası seçme alanı: seçilen dosyayı yükler (ask: önce onay sorar) */
  function backupFileInput(id, ask, onDone) {
    var fileIn = h('input', { type: 'file', accept: 'application/json,.json', id: id, class: 'visually-hidden' });
    fileIn.addEventListener('change', function () {
      var f = fileIn.files && fileIn.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        (ask ? U.confirm('Yedekten yüklensin mi?', 'Bu cihazdaki şimdiki ilerlemenin yerine yedekteki ilerleme geçecek.', 'Yükle') : Promise.resolve(true)).then(function (ok) {
          if (!ok) return;
          try { S.importJSON(String(rd.result)); U.toast('Yedek yüklendi.', 'good'); }
          catch (e) { U.toast(e.message || 'Dosya okunamadı.', 'warn', 5000); return; }
          if (typeof onDone === 'function') onDone();
        });
      };
      rd.readAsText(f);
      fileIn.value = '';
    });
    return fileIn;
  }

  /** Yedekleme kartı (İlerleme ve Ayarlar’da) */
  V.backupCard = function () {
    var st = S.get();
    var box = h('section', { class: 'card backup' });
    var fileIn = backupFileInput('backup-file', true);
    var last = st.backupAt ? new Date(st.backupAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'hiç alınmadı';
    box.append(h('h2', { class: 'card-title' }, 'Yedekleme'),
      h('p', null, 'İlerlemen bu cihazda otomatik kaydedilir. Uygulamanın verileri silinirse kaybolmasın diye haftada bir yedek dosyası indir; başka bir cihaza geçerken de bu dosyayı yüklersin.'),
      h('p', { class: 'muted small' }, 'Son yedek: ' + last + (S.remoteStatus === 'on' ? ' · claude.ai hesabında da kaydediliyor' : '')),
      h('div', { class: 'row wrap' },
        h('button', {
          class: 'btn btn-primary', type: 'button', onClick: function () {
            S.downloadBackup().then(function (r) {
              if (r === 'saved') U.toast('Yedek dosyası indirildi.', 'good');
              else if (r === 'declined') U.toast('İndirme iptal edildi.', 'info');
              else U.toast('İndirilemedi. “Panoya kopyala”yı dene.', 'warn');
            });
          }
        }, U.icon('down'), 'Yedeği indir'),
        h('label', { class: 'btn btn-ghost', for: 'backup-file' }, U.icon('up'), 'Yedekten yükle'), fileIn,
        h('button', {
          class: 'btn btn-ghost', type: 'button', onClick: function () {
            var json = S.exportJSON();
            U.copyText(json).then(function () { U.toast('Yedek panoya kopyalandı. Başka bir cihazda “Yapıştırarak yükle” ile açabilir ya da bir nota yapıştırıp saklayabilirsin.', 'good', 6000); })
              .catch(function () { U.toast('Panoya kopyalanamadı.', 'warn'); });
          }
        }, U.icon('copy'), 'Panoya kopyala'),
        h('button', { class: 'btn btn-ghost', type: 'button', onClick: function () { pasteImport(); } }, U.icon('up'), 'Yapıştırarak yükle'),
        oldCopyButton()),
      iosBrowserTab() ? h('p', { class: 'muted small' }, 'İpucu (iPhone/iPad): Safari’de Paylaş düğmesine dokunup “Ana Ekrana Ekle”yi seç. Uygulama tam ekran açılır, internetsiz çalışır ve kayıtların daha güvende olur. Ana ekrandaki uygulamanın kayıtları Safari’dekinden ayrıdır: yedeğini ana ekrandaki uygulamada yükle. Ses gelmezse telefonun sessiz modunu kapat.') : null,
      macSafariTab() ? h('p', { class: 'muted small' }, 'İpucu (Mac): Safari, uzun süre girilmeyen sitelerin verilerini silebilir. Bunu önlemek için uygulamayı Safari’de açıkken “Dosya > Dock’a Ekle” ile uygulama gibi kur ya da Chrome kullan. Dock’taki uygulama kayıtlarını Safari’den ayrı tutar: önce burada “Panoya kopyala”ya bas, sonra Dock’taki uygulamada “Yapıştırarak yükle”yi kullan.') : null);
    return box;
  };

  /* =================== AYARLAR =================== */
  V.ayarlar = function () {
    var P = S.get().profile;
    var el = h('div', { class: 'page page-settings' });
    el.append(pageHead('Kişiselleştir', 'Ayarlar', null));
    function field(label, control, hint, forId) {
      return h('div', { class: 'field' }, h('label', { class: 'field-label', for: forId || null }, label), control, hint ? h('p', { class: 'muted small' }, hint) : null);
    }
    var nameIn = h('input', { type: 'text', id: 'set-name', value: P.name || '', maxlength: '40', autocomplete: 'given-name' });
    nameIn.addEventListener('change', function () { S.patch(function (s) { s.profile.name = nameIn.value.trim(); }); });
    var purposeSel = KY.tools.segmented([{ v: 'hobi', l: 'Keyfim için' }, { v: 'sinav', l: 'Sınava hazırlanıyorum' }], S.isExam() ? 'sinav' : 'hobi', function (v) {
      S.patch(function (s) { s.profile.goal = v; });
      KY.app.rebuild(); // menü adları ve bu sayfa yeni hedefe göre yeniden çizilir
    }, 'Neden keman çalışıyorsun?');
    var dateIn = h('input', { type: 'date', id: 'set-exam', value: P.examDate || '', min: U.today() });
    dateIn.addEventListener('change', function () { S.patch(function (s) { s.profile.examDate = dateIn.value || ''; }); });
    var startIn = h('input', { type: 'date', id: 'set-start', value: P.startDate || U.today() });
    startIn.addEventListener('change', function () { if (startIn.value) S.patch(function (s) { s.profile.startDate = startIn.value; }); });
    var goalSel = KY.tools.segmented([{ v: 15, l: '15 dk' }, { v: 20, l: '20 dk' }, { v: 30, l: '30 dk' }, { v: 45, l: '45 dk' }, { v: 60, l: '60 dk' }], P.dailyGoal || 30, function (v) { S.patch(function (s) { s.profile.dailyGoal = v; }); }, 'Günlük hedef');
    var namingSel = KY.tools.segmented([{ v: 'solfej', l: 'Do Re Mi' }, { v: 'harf', l: 'C D E' }], P.naming || 'solfej', function (v) { S.patch(function (s) { s.profile.naming = v; }); }, 'Nota adları');
    var themeSel = KY.tools.segmented([{ v: 'system', l: 'Sistem' }, { v: 'light', l: 'Açık' }, { v: 'dark', l: 'Koyu' }], P.theme || 'system', function (v) { S.patch(function (s) { s.profile.theme = v; }); KY.app.applyTheme(); }, 'Görünüm');
    var a4Sel = KY.tools.segmented([{ v: 440, l: '440 Hz' }, { v: 441, l: '441 Hz' }, { v: 442, l: '442 Hz' }], P.a4 || 440, function (v) { S.patch(function (s) { s.profile.a4 = v; }); }, 'La frekansı');
    var vol = h('input', { type: 'range', id: 'set-vol', min: '0', max: '1', step: '0.05', value: String(P.volume != null ? P.volume : 0.8) });
    vol.addEventListener('input', function () { A.setVolume(+vol.value); });
    vol.addEventListener('change', function () { S.patch(function (s) { s.profile.volume = +vol.value; }, true); A.ctx(); A.playNote(69, 0.6, 'violin'); });

    el.append(h('section', { class: 'card form' },
      h('h2', { class: 'card-title' }, 'Sen ve hedefin'),
      field('Adın', nameIn, 'Ana sayfada seni adınla karşılar.', 'set-name'),
      field('Neden keman çalışıyorsun?', purposeSel, S.isExam()
        ? 'Sınav modunda ana sayfada geri sayım, gün gün sınav planı ve deneme sınavı var.'
        : 'Keyif modunda tarih yok: adım adım programla kendi hızında ilerlersin. Bir sınava ya da kursa hazırlanıyorsan “Sınava hazırlanıyorum”u seç.'),
      S.isExam() ? field('Sınav tarihi', dateIn, 'Geri sayım ve plan bu tarihe göre hesaplanır.', 'set-exam') : null,
      S.isExam() ? field('Plana başlama tarihi', startIn, 'Plan günlerinin önerilen tarihleri buradan başlar.', 'set-start') : null,
      field('Günlük pratik hedefi', goalSel, 'Az ama her gün çalışmak, arada bir uzun çalışmaktan daha iyidir.')));
    el.append(h('section', { class: 'card form' },
      h('h2', { class: 'card-title' }, 'Ses ve nota'),
      field('Nota adları', namingSel, 'Dizek altındaki etiketler ve testler için.'),
      field('Ses düzeyi', vol, null, 'set-vol'),
      field('Referans La frekansı', a4Sel, 'Genellikle 440 Hz kullanılır; emin değilsen değiştirme.'),
      field('Görünüm', themeSel)));
    el.append(V.backupCard());
    el.append(h('section', { class: 'card danger' },
      h('h2', { class: 'card-title' }, 'İlerlemeyi sıfırla'),
      h('p', { class: 'muted' }, 'Bütün dersler, puanlar, pratik süreleri ve rozetler silinir (adın ve hedefin kalır). Önce yedek almanı öneririm.'),
      h('button', {
        class: 'btn btn-danger', type: 'button', onClick: function () {
          U.confirm('Her şey sıfırlansın mı?', 'Bu işlem geri alınamaz. Yedek almadıysan önce “Yedeği indir”i kullan.', 'Evet, sıfırla', true).then(function (ok) {
            if (ok) { S.reset(); U.toast('İlerleme sıfırlandı.', 'info'); location.hash = '#ana'; }
          });
        }
      }, U.icon('trash'), 'Sıfırla')));
    el.append(h('section', { class: 'card about' },
      h('h2', { class: 'card-title' }, 'Hakkında'),
      h('p', null, 'Keman Yolculuğu, kemanı sıfırdan ve keyifle öğrenmek isteyenler için hazırlanmış ücretsiz bir çalışma uygulamasıdır. Reklam yok, üyelik yok.'),
      h('p', null, 'Gizlilik: Mikrofon yalnızca akort aleti, Çal-Kontrol, kulak alıştırması ve kayıt sırasında kullanılır; ses cihazının içinde işlenir. İlerlemen ve kayıtların hiçbir yere gönderilmez. ',
        h('a', { href: 'gizlilik.html', target: '_blank', rel: 'noopener' }, 'Gizlilik politikası')),
      h('p', { class: 'muted small' }, 'Notalar abcjs (MIT lisansı) ile çizilir; yazı tipleri Inter ve Bricolage Grotesque (SIL Open Font License). Parçalar kamu malı eserlerdir; etüt ve alıştırmalar bu uygulama için yazıldı.'),
      h('p', { class: 'muted small' }, 'Sürüm ' + APP_VERSION + ' · Kayıtlar: ' + (S.localOk() ? 'bu cihaz' : 'cihaz belleği kullanılamıyor; yedek almayı unutma') + (S.remoteStatus === 'on' ? ' + claude.ai hesabı' : ''))));
    return el;
  };

  /* =================== HOŞ GELDİN (ilk açılış) =================== */
  V.onboarding = function (done) {
    var P = S.get().profile;
    var name = h('input', { type: 'text', id: 'ob-name', maxlength: '40', placeholder: 'Adın', autocomplete: 'given-name', value: P.name || '' });
    var date = h('input', { type: 'date', id: 'ob-date', value: P.examDate || '', min: U.today() });
    var purpose = P.goal === 'sinav' ? 'sinav' : 'hobi', goal = 20, exp = 'none';
    var dateField = h('div', { class: 'field', hidden: purpose !== 'sinav' },
      h('label', { class: 'field-label', for: 'ob-date' }, 'Sınav tarihi'), date,
      h('p', { class: 'muted small' }, 'Ana sayfada geri sayım ve gün gün bir sınav planı görürsün.'));
    var purposeSel = KY.tools.segmented([{ v: 'hobi', l: 'Keyfim için öğreniyorum' }, { v: 'sinav', l: 'Bir sınava hazırlanıyorum' }], purpose, function (v) {
      purpose = v; dateField.hidden = v !== 'sinav';
    }, 'Neden keman?');
    var goalSel = KY.tools.segmented([{ v: 15, l: '15 dk' }, { v: 20, l: '20 dk' }, { v: 30, l: '30 dk' }, { v: 45, l: '45 dk' }], goal, function (v) { goal = v; }, 'Günlük hedef');
    var expSel = KY.tools.segmented([{ v: 'none', l: 'Hiç çalmadım' }, { v: 'some', l: 'Biraz denedim' }, { v: 'past', l: 'Eskiden çalıyordum' }], exp, function (v) { exp = v; }, 'Deneyim');
    var m = null, old = S.oldVersion();
    /* Yedek ya da önceki sürümden ilerleme yüklendiyse karşılamayı kapatıp uygulamayı başlatır */
    function restored() {
      if (!S.get().profile.onboarded) { U.toast('Yedekte profil bilgisi yok. Birkaç kısa soruyu yanıtlayıp başla.', 'info', 5000); return; }
      if (m) m.close();
      if (done) done();
    }
    var oldBox = old ? h('div', { class: 'callout callout-tip' }, U.icon('route'),
      h('div', null,
        h('p', null, h('strong', null, 'Önceki sürümde ilerlemen var. '),
          'Bu tarayıcıda Keman Yolculuğu’nun önceki sürümünde ' + old.lessons + ' ders bitirmişsin. İstersen buraya kopyalayıp kaldığın yerden devam et; önceki sürüm olduğu gibi kalır.'),
        h('button', {
          class: 'btn btn-ghost btn-sm', type: 'button', onClick: function () {
            try { S.importOld(); } catch (e) { U.toast(e.message, 'warn', 5000); return; }
            U.toast('İlerlemen kopyalandı. Kaldığın yerden devam!', 'good');
            restored();
          }
        }, U.icon('up'), 'İlerlememi kopyala'))) : null;
    var restoreBox = h('div', { class: 'ob-restore' },
      h('p', { class: 'muted small' }, 'Önceki sürümden ya da başka bir cihazdan yedeğin varsa yükleyip kaldığın yerden devam edebilirsin:'),
      h('div', { class: 'row wrap' },
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onClick: function () { pasteImport(restored); } }, U.icon('up'), 'Yapıştırarak yükle'),
        h('label', { class: 'btn btn-ghost btn-sm', for: 'ob-backup-file' }, U.icon('up'), 'Dosyadan yükle'),
        backupFileInput('ob-backup-file', false, restored)));
    var body = h('div', { class: 'onboard' },
      oldBox,
      h('p', null, old ? 'Ya da baştan başla. Birkaç kısa soru:' : 'Bu uygulama kemanı sıfırdan, adım adım ve keyifle öğrenmen için var. Birkaç kısa soru:'),
      h('div', { class: 'field' }, h('label', { class: 'field-label', for: 'ob-name' }, 'Sana nasıl hitap edeyim?'), name),
      h('div', { class: 'field' }, h('span', { class: 'field-label' }, 'Neden keman?'), purposeSel),
      dateField,
      h('div', { class: 'field' }, h('span', { class: 'field-label' }, 'Günde ne kadar çalışmak istersin?'), goalSel),
      h('div', { class: 'field' }, h('span', { class: 'field-label' }, 'Kemanla geçmişin'), expSel),
      h('p', { class: 'muted small' }, 'İlerlemen yalnızca bu cihazda kaydedilir; üyelik gerekmez. İstediğin zaman Ayarlar’dan değiştirebilirsin.'),
      restoreBox);
    m = U.modal({
      title: 'Keman Yolculuğu’na hoş geldin!', body: body, dismissable: false,
      actions: [{
        label: 'Yolculuğa başla', kind: 'primary', onClick: function () {
          S.patch(function (s) {
            s.profile.name = name.value.trim();
            s.profile.goal = purpose;
            if (purpose === 'sinav' && date.value) s.profile.examDate = date.value;
            s.profile.dailyGoal = goal;
            s.profile.experience = exp;
            s.profile.startDate = U.today();
            s.profile.onboarded = true;
          });
          A.ctx();
          if (done) done();
        }
      }]
    });
  };

  V.notFound = function () {
    return h('div', { class: 'page' }, pageHead(null, 'Sayfa bulunamadı', 'Aradığın sayfa yok ya da adı değişmiş.'), h('a', { class: 'btn btn-primary', href: '#ana' }, 'Ana sayfaya dön'));
  };
  V.error = function (e) {
    return h('div', { class: 'page' }, pageHead(null, 'Bir şeyler ters gitti', 'Sayfayı yenilemeyi dene. Sorun sürerse bu mesajı paylaş: ' + (e && e.message)), h('a', { class: 'btn btn-primary', href: '#ana' }, 'Ana sayfaya dön'));
  };
})();
