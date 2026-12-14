/* Keman Yolculuğu — araçlar: akort, metronom, nota avı, parmak haritası, kulak, ritim, deşifre, kayıt */
(function () {
  'use strict';
  var KY = window.KY, U = KY.U, M = KY.music, A = KY.audio, S = KY.store;
  var h = U.h, s = U.s;
  var T = (KY.tools = {});

  T.list = [
    { id: 'akort', name: 'Akort Aleti', icon: 'fork', desc: 'Mikrofonla dinler, telin doğru seste olup olmadığını gösterir. Referans sesleri de çalar.' },
    { id: 'metronom', name: 'Metronom', icon: 'metronome', desc: 'Sabit tempo için tık sesi. Ölçü vurgusu, ara vuruşlar ve tıklayarak tempo bulma.' },
    { id: 'nota', name: 'Nota Avı', icon: 'note', desc: 'Dizekteki notaları hızla tanıma oyunu. Adını ya da kemanda nerede çalındığını bul.' },
    { id: 'harita', name: 'Parmak Haritası', icon: 'hand', desc: 'Birinci pozisyonda dört telin bütün notaları. Dokun, dinle, dizekte gör.' },
    { id: 'kulak', name: 'Kulak Eğitimi', icon: 'ear', desc: 'Boş telleri, tiz-pes farkını, aralıkları tanı; duyduğun ezgiyi kemanla çal.' },
    { id: 'ritim', name: 'Ritim Antrenörü', icon: 'metronome', desc: 'Gösterilen ritmi metronomla birlikte tıklayarak çal; isabetini ölç.' },
    { id: 'desifre', name: 'Deşifre', icon: 'music', desc: 'Her seferinde yeni, kısa bir ezgi üretir. İlk görüşte okuma alıştırması.' },
    { id: 'kayit', name: 'Kendini Kaydet', icon: 'rec', desc: 'Çaldığını kaydet ve dinle. Gelişimini duymanın en kısa yolu.' }
  ];

  function card(title, kids) { return h('section', { class: 'card' }, title ? h('h3', { class: 'card-title' }, title) : null, kids); }
  function segmented(options, value, onChange, label) {
    var wrap = h('div', { class: 'segmented', role: 'radiogroup', 'aria-label': label || '' });
    options.forEach(function (o) {
      var b = h('button', { type: 'button', role: 'radio', 'aria-checked': String(o.v === value) }, o.l);
      b.addEventListener('click', function () {
        U.$$('button', wrap).forEach(function (x) { x.setAttribute('aria-checked', 'false'); });
        b.setAttribute('aria-checked', 'true');
        onChange(o.v);
      });
      wrap.append(b);
    });
    return wrap;
  }
  T.segmented = segmented;

  /* ======================= AKORT ALETİ ======================= */
  T.akort = function () {
    var target = 'auto', unsub = null, smooth = KY.pitch.smoother(5), lastSeen = 0, sustain = null, susBtn = null;
    var noteEl = h('div', { class: 'tn-note' }, '—');
    var subEl = h('div', { class: 'tn-sub muted' }, 'Mikrofonu aç ve bir teli çal');
    var hintEl = h('div', { class: 'tn-hint' }, '');
    var gauge = s('svg', { viewBox: '0 0 300 175', class: 'tn-gauge', role: 'img', 'aria-label': 'Akort göstergesi' });
    var cx = 150, cy = 158, R = 128;
    function polar(deg, r) { var a = (deg - 90) * Math.PI / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }
    var p1 = polar(-60, R), p2 = polar(60, R), g1 = polar(-6, R), g2 = polar(6, R);
    gauge.append(
      s('path', { d: 'M' + p1[0] + ',' + p1[1] + ' A' + R + ',' + R + ' 0 0 1 ' + p2[0] + ',' + p2[1], class: 'tn-arc' }),
      s('path', { d: 'M' + g1[0] + ',' + g1[1] + ' A' + R + ',' + R + ' 0 0 1 ' + g2[0] + ',' + g2[1], class: 'tn-arc-ok' }));
    for (var c = -50; c <= 50; c += 10) {
      var deg = c / 50 * 60, a = polar(deg, R - 4), b = polar(deg, R - (c % 50 === 0 || c === 0 ? 20 : 13));
      gauge.append(s('line', { x1: String(a[0]), y1: String(a[1]), x2: String(b[0]), y2: String(b[1]), class: 'tn-tick' }));
    }
    var l1 = polar(-60, R + 12), l2 = polar(60, R + 12);
    gauge.append(s('text', { x: String(l1[0] - 6), y: String(l1[1] + 4), class: 'tn-lbl', 'text-anchor': 'end' }, 'pes'),
      s('text', { x: String(l2[0] + 6), y: String(l2[1] + 4), class: 'tn-lbl' }, 'tiz'));
    var needle = s('line', { x1: String(cx), y1: String(cy), x2: String(cx), y2: String(cy - R + 18), class: 'tn-needle' });
    gauge.append(needle, s('circle', { cx: String(cx), cy: String(cy), r: '7', class: 'tn-hub' }));
    var centsEl = h('div', { class: 'tn-cents' }, '');
    var display = h('div', { class: 'tn-display', 'data-state': 'idle' }, gauge, noteEl, centsEl, subEl);

    var micBtn = h('button', { class: 'btn btn-primary btn-lg', type: 'button' }, U.icon('mic'), 'Mikrofonu aç');
    var err = h('p', { class: 'warn-text', hidden: true });
    micBtn.addEventListener('click', function () { if (unsub) stopMic(); else startMic(); });
    function startMic() {
      err.hidden = true;
      micBtn.disabled = true;
      KY.pitch.start().then(function () {
        micBtn.disabled = false;
        unsub = KY.pitch.subscribe(onPitch);
        U.clear(micBtn).append(U.icon('stop'), 'Mikrofonu kapat');
        subEl.textContent = 'Bir teli çal (pizzicato ya da yayla)';
        S.toolUse('tuner');
      }).catch(function (e) { micBtn.disabled = false; err.textContent = e.message; err.hidden = false; });
    }
    function stopMic() {
      if (unsub) { unsub(); unsub = null; }
      U.clear(micBtn).append(U.icon('mic'), 'Mikrofonu aç');
      setIdle();
    }
    function setIdle() {
      display.dataset.state = 'idle';
      noteEl.textContent = '—'; centsEl.textContent = ''; hintEl.textContent = '';
      needle.setAttribute('transform', 'rotate(0 ' + cx + ' ' + cy + ')');
      smooth(null);
    }
    function onPitch(ev) {
      if (ev.freq < 0 || ev.clarity < 0.85) { if (performance.now() - lastSeen > 900) setIdle(); return; }
      lastSeen = performance.now();
      var m = smooth(KY.pitch.midiOf(ev.freq));
      var ref = target === 'auto' ? Math.round(m) : M.STRINGS[target].midi;
      var cents = (m - ref) * 100;
      var shown = U.clamp(cents, -50, 50);
      needle.setAttribute('transform', 'rotate(' + (shown / 50 * 60).toFixed(1) + ' ' + cx + ' ' + cy + ')');
      var near = Math.round(m);
      noteEl.textContent = M.name(target === 'auto' ? near : ref);
      centsEl.textContent = (cents > 0 ? '+' : '') + Math.round(cents) + ' sent · ' + ev.freq.toFixed(1).replace('.', ',') + ' Hz';
      var ad = Math.abs(cents);
      display.dataset.state = ad <= 5 ? 'ok' : ad <= 15 ? 'near' : 'off';
      // en yakın tel
      var nearest = null;
      M.STRINGS.forEach(function (st, i) { if (Math.abs(m - st.midi) < 1.5) nearest = i; });
      if (target !== 'auto' && Math.abs(m - ref) > 2.5) {
        subEl.textContent = 'Duyduğum ses ' + M.name(near) + '. Seçtiğin ' + M.STRINGS[target].name + ' telinden çok uzak.';
        hintEl.textContent = 'Doğru teli çaldığından emin ol. Fark çok büyükse önce burguyla kaba ayar yap; teli asla aşırı germe.';
        return;
      }
      var sname = target !== 'auto' ? M.STRINGS[target].name : (nearest != null ? M.STRINGS[nearest].name : null);
      subEl.textContent = sname ? sname + ' teli (' + M.letter(target !== 'auto' ? ref : M.STRINGS[nearest].midi, true) + ')' : M.letter(near, true);
      if (ad <= 5) hintEl.textContent = 'Tam akort! Bu teli bırakabilirsin.';
      else if (cents < 0) hintEl.textContent = 'Ses pes (ibre solda): teli biraz ger. İnce akort vidasını saat yönünde çevir.';
      else hintEl.textContent = 'Ses tiz (ibre sağda): teli biraz gevşet. İnce akort vidasını saat yönünün tersine çevir.';
    }

    var targets = segmented([{ v: 'auto', l: 'Otomatik' }, { v: 0, l: 'Sol' }, { v: 1, l: 'Re' }, { v: 2, l: 'La' }, { v: 3, l: 'Mi' }], 'auto', function (v) { target = v; smooth(null); }, 'Hedef tel');

    var refRow = h('div', { class: 'ref-row' });
    M.STRINGS.forEach(function (st) {
      var b = h('button', { class: 'btn btn-ghost', type: 'button', 'aria-pressed': 'false' }, U.icon('volume'), st.name + ' (' + st.letter + ')');
      b.addEventListener('click', function () {
        var same = susBtn === b;
        stopSustain();
        if (!same) { sustain = A.sustain(st.midi); susBtn = b; b.setAttribute('aria-pressed', 'true'); }
      });
      refRow.append(b);
    });
    function stopSustain() { if (sustain) { sustain.stop(A.now()); sustain = null; } if (susBtn) { susBtn.setAttribute('aria-pressed', 'false'); susBtn = null; } }

    var a4 = S.get().profile.a4 || 440;
    var a4Sel = segmented([{ v: 440, l: 'La = 440 Hz' }, { v: 441, l: '441' }, { v: 442, l: '442' }], a4, function (v) { S.patch(function (st) { st.profile.a4 = v; }, true); smooth(null); }, 'Referans La frekansı');

    var el = h('div', { class: 'tool tool-tuner' },
      h('div', { class: 'tuner-main card' }, display, hintEl, h('div', { class: 'row center' }, micBtn), err,
        h('div', { class: 'tn-targets' }, h('span', { class: 'muted small' }, 'Hangi teli akort ediyorsun?'), targets)),
      card('Kulakla akort: referans sesler', [h('p', { class: 'muted' }, 'Bir sese dokun, sürekli çalsın. Kendi telini birlikte çal; iki ses arasındaki “dalgalanma” yavaşlayıp kaybolana kadar ayarla. Tekrar dokununca susar.'), refRow]),
      card('Akort ipuçları', [h('ol', { class: 'steps-list' },
        h('li', null, 'Sırayla akort et: önce La, sonra Re, Sol ve en son Mi.'),
        h('li', null, 'Küçük farklar için kuyruk takozundaki ince akort vidalarını kullan. İnce Mi telinde mümkün olduğunca ince akort vidasıyla çalış; burguyu çok az ve dikkatle çevir.'),
        h('li', null, 'Burguyla ayar yaparken burguyu çevirirken hafifçe içeri bastır. Çok az çevir. Teli hedefin altından yukarı doğru getir.'),
        h('li', null, 'Akort ettikçe eşik klavyeye doğru eğilebilir. Eşiğin kuyruk tarafındaki yüzünün kapağa dik durduğunu kontrol et.'),
        h('li', null, 'Kurs genelde La = 440 Hz kullanır. Öğretmenin 442 derse yukarıdan değiştir.')), h('div', { class: 'row' }, h('span', { class: 'muted small' }, 'Referans La:'), a4Sel)])
    );
    el._cleanup = function () { stopMic(); stopSustain(); };
    return el;
  };

  /* ======================= METRONOM ======================= */
  T.metronom = function () {
    var m = A.metronome;
    m.bpm = m.bpm || 80;
    var bpmEl = h('div', { class: 'mt-bpm' }, String(m.bpm));
    var termEl = h('div', { class: 'mt-term muted' });
    var dots = h('div', { class: 'mt-dots' });
    function drawDots() {
      U.clear(dots);
      for (var i = 0; i < Math.max(1, m.beats); i++) dots.append(h('span', { class: 'mt-dot' + (i === 0 && m.accent && m.beats > 1 ? ' acc' : '') }));
    }
    function upd() {
      bpmEl.textContent = String(m.bpm);
      var t = M.tempoName(m.bpm);
      termEl.textContent = t.name + ' · ' + t.tr;
      slider.value = String(m.bpm);
    }
    var slider = h('input', { type: 'range', min: '30', max: '220', step: '1', value: String(m.bpm), 'aria-label': 'Tempo', class: 'mt-slider' });
    slider.addEventListener('input', function () { m.bpm = +slider.value; upd(); });
    function bump(d) { m.bpm = U.clamp(m.bpm + d, 30, 220); upd(); }
    var taps = [];
    function tap() {
      var now = performance.now();
      taps = taps.filter(function (t) { return now - t < 3000; });
      taps.push(now);
      if (taps.length >= 3) {
        var gaps = [];
        for (var i = 1; i < taps.length; i++) gaps.push(taps[i] - taps[i - 1]);
        var avg = gaps.reduce(function (a, b) { return a + b; }, 0) / gaps.length;
        m.bpm = U.clamp(Math.round(60000 / avg), 30, 220); upd();
      }
    }
    var startBtn = h('button', { class: 'btn btn-primary btn-lg mt-start', type: 'button' }, U.icon('play'), 'Başlat');
    function setBtn() { U.clear(startBtn).append(U.icon(m.running ? 'stop' : 'play'), m.running ? 'Durdur' : 'Başlat'); }
    startBtn.addEventListener('click', function () { m.toggle(); setBtn(); if (m.running) S.toolUse('metronome'); });
    m.onTick = function (beat, sub) {
      if (sub !== 0) return;
      var all = U.$$('.mt-dot', dots);
      all.forEach(function (d, i) { d.classList.toggle('on', i === beat); });
    };
    var beatsSel = segmented([{ v: 1, l: '1' }, { v: 2, l: '2/4' }, { v: 3, l: '3/4' }, { v: 4, l: '4/4' }, { v: 6, l: '6' }], m.beats, function (v) { m.beats = v; drawDots(); }, 'Ölçü');
    var subSel = segmented([{ v: 1, l: 'Yok' }, { v: 2, l: 'Sekizlik' }, { v: 4, l: 'Onaltılık' }], m.sub, function (v) { m.sub = v; }, 'Ara vuruş');
    var accBtn = h('button', { class: 'chip-toggle', type: 'button', 'aria-pressed': String(m.accent) }, 'İlk vuruş vurgulu');
    accBtn.addEventListener('click', function () { m.accent = !m.accent; accBtn.setAttribute('aria-pressed', String(m.accent)); drawDots(); });
    function onKey(e) {
      if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
      if (e.code === 'Space') { e.preventDefault(); m.toggle(); setBtn(); }
      else if (e.key === 'ArrowUp' || e.key === '+') bump(1);
      else if (e.key === 'ArrowDown' || e.key === '-') bump(-1);
    }
    document.addEventListener('keydown', onKey);
    drawDots(); upd(); setBtn();
    var presets = h('div', { class: 'row wrap' });
    [50, 60, 72, 80, 92, 100, 112, 120].forEach(function (b) { presets.append(h('button', { class: 'chip', type: 'button', onClick: function () { m.bpm = b; upd(); } }, String(b))); });
    var el = h('div', { class: 'tool tool-metro' },
      h('div', { class: 'card metro-main' },
        h('div', { class: 'mt-display' }, bpmEl, h('span', { class: 'muted' }, 'vuruş / dakika'), termEl),
        dots,
        h('div', { class: 'row center' },
          h('button', { class: 'btn btn-ghost', type: 'button', onClick: function () { bump(-5); }, 'aria-label': '5 azalt' }, '−5'),
          h('button', { class: 'btn btn-ghost', type: 'button', onClick: function () { bump(-1); }, 'aria-label': '1 azalt' }, '−1'),
          startBtn,
          h('button', { class: 'btn btn-ghost', type: 'button', onClick: function () { bump(1); }, 'aria-label': '1 artır' }, '+1'),
          h('button', { class: 'btn btn-ghost', type: 'button', onClick: function () { bump(5); }, 'aria-label': '5 artır' }, '+5')),
        slider,
        h('div', { class: 'row center' }, h('button', { class: 'btn btn-ghost', type: 'button', onClick: tap }, U.icon('hand'), 'Tıklayarak tempo bul'))),
      card('Ayarlar', [
        h('div', { class: 'field' }, h('span', { class: 'field-label' }, 'Ölçü'), beatsSel),
        h('div', { class: 'field' }, h('span', { class: 'field-label' }, 'Ara vuruşlar'), subSel),
        h('div', { class: 'field' }, accBtn),
        h('div', { class: 'field' }, h('span', { class: 'field-label' }, 'Hazır tempolar'), presets),
        h('p', { class: 'muted small' }, 'Kısayollar: boşluk tuşu başlat/durdur, ok tuşları tempo.')]),
      card('Metronomla çalışma yöntemi', [h('ol', { class: 'steps-list' },
        h('li', null, 'Yeni bir parçayı rahat çalabildiğin en yavaş tempoda başlat (çoğu zaman hedefin %60’ı).'),
        h('li', null, 'Üst üste iki kez temiz çaldığında tempoyu 4–5 vuruş artır.'),
        h('li', null, 'Takıldığın yerde tempoyu düşür; hız değil, düzgünlük önemli.')) ])
    );
    el._cleanup = function () { m.stop(); m.onTick = null; document.removeEventListener('keydown', onKey); };
    return el;
  };

  /* ======================= NOTA AVI ======================= */
  T.nota = function () {
    var mode = 'name', level = 2, timeLimit = 60;
    var running = false, score = 0, total = 0, streak = 0, endAt = 0, timer = 0, current = null;
    var staffBox = h('div', { class: 'nh-staff' });
    var answers = h('div', { class: 'nh-answers' });
    var stat = h('div', { class: 'nh-stat' });
    var msg = h('div', { class: 'nh-msg', 'aria-live': 'polite' });
    var startBtn = h('button', { class: 'btn btn-primary btn-lg', type: 'button' }, U.icon('play'), '60 saniyelik turu başlat');
    var NAT = [0, 2, 4, 5, 7, 9, 11];
    function pool() {
      var lo = level === 1 ? 64 : 55, hi = level === 1 ? 77 : 83, out = [];
      for (var m = lo; m <= hi; m++) {
        var isNat = NAT.indexOf(m % 12) >= 0;
        if (mode === 'name' && isNat) out.push(m);
        if (mode === 'pos' && (isNat || [66, 73, 78, 61, 68, 80].indexOf(m) >= 0)) out.push(m);
      }
      return out;
    }
    function abcFor(midi) {
      var acc = NAT.indexOf(midi % 12) < 0;
      var base = acc ? midi - 1 : midi;
      var step = NAT.indexOf(base % 12), d = (Math.floor(base / 12) - 5) * 7 + step;
      return 'X:1\nL:1/1\nK:C\n' + (acc ? '^' : '') + M.abcNote(d) + '|]';
    }
    function next() {
      var p = pool(), m;
      do { m = U.pick(p); } while (current && m === current.midi && p.length > 1);
      current = { midi: m };
      U.clear(staffBox).append(KY.miniStaff(abcFor(m), { width: 120, scale: 1.7, responsive: false }));
      buildAnswers();
    }
    function buildAnswers() {
      U.clear(answers);
      if (mode === 'name') {
        M.SOLF.forEach(function (n, i) {
          answers.append(h('button', { class: 'nh-btn', type: 'button', onClick: function () { check(i); }, 'data-k': String(i) }, n, h('small', null, M.LET[i])));
        });
      } else {
        M.STRINGS.forEach(function (st, si) {
          var row = h('div', { class: 'nh-row' }, h('span', { class: 'nh-str' }, st.name));
          for (var f = 0; f <= (si === 3 ? 4 : 3); f++) {
            (function (ff) { row.append(h('button', { class: 'nh-btn small', type: 'button', onClick: function () { checkPos(si, ff); } }, ff === 0 ? '0' : String(ff))); })(f);
          }
          answers.append(row);
        });
      }
    }
    function feedback(ok, text) {
      total++;
      if (ok) { score++; streak++; A.playNote(current.midi, 0.6, 'violin', 0.7); }
      else streak = 0;
      msg.textContent = text;
      msg.className = 'nh-msg ' + (ok ? 'ok' : 'no');
      staffBox.classList.remove('flash-ok', 'flash-no'); void staffBox.offsetWidth;
      staffBox.classList.add(ok ? 'flash-ok' : 'flash-no');
      updStat();
      if (running) setTimeout(next, ok ? 250 : 900); else next();
    }
    function check(i) {
      var step = NAT.indexOf(current.midi % 12);
      var ok = i === step;
      feedback(ok, ok ? 'Doğru: ' + M.SOLF[step] : 'Bu nota ' + M.SOLF[step] + ' (' + M.LET[step] + ')');
    }
    function checkPos(si, f) {
      var p = M.pos1(current.midi);
      var ok = p && p.string === si && p.finger === f;
      feedback(ok, (ok ? 'Doğru: ' : 'Doğrusu: ') + M.name(current.midi) + ' — ' + M.fingerText(current.midi));
    }
    function updStat() {
      var left = running ? Math.max(0, Math.ceil((endAt - Date.now()) / 1000)) : null;
      var best = S.tool('notes').best || 0;
      U.clear(stat).append(
        h('span', null, h('strong', null, String(score)), ' doğru'),
        h('span', null, h('strong', null, String(streak)), ' seri'),
        running ? h('span', { class: 'nh-time' }, h('strong', null, String(left)), ' sn') : h('span', { class: 'muted' }, 'En iyi: ' + best));
    }
    function start() {
      running = true; score = 0; total = 0; streak = 0; endAt = Date.now() + timeLimit * 1000;
      startBtn.hidden = true;
      A.ctx();
      next(); updStat();
      timer = setInterval(function () { updStat(); if (Date.now() >= endAt) finish(); }, 250);
    }
    function finish() {
      clearInterval(timer); running = false; startBtn.hidden = false;
      S.toolResult('notes', score, total, score);
      msg.className = 'nh-msg';
      msg.textContent = 'Süre bitti! ' + score + ' doğru, ' + (total - score) + ' yanlış. ' + (score >= (S.tool('notes').best || 0) ? 'Yeni rekor!' : '');
      updStat();
    }
    startBtn.addEventListener('click', start);
    function onKey(e) {
      if (mode !== 'name' || !current) return;
      var map = { c: 0, d: 1, e: 2, f: 3, g: 4, a: 5, b: 6, '1': 0, '2': 1, '3': 2, '4': 3, '5': 4, '6': 5, '7': 6 };
      var k = map[(e.key || '').toLowerCase()];
      if (k != null && !/input|textarea/i.test(e.target.tagName)) { e.preventDefault(); check(k); }
    }
    document.addEventListener('keydown', onKey);
    var modeSel = segmented([{ v: 'name', l: 'Adını bul' }, { v: 'pos', l: 'Tel ve parmak' }], mode, function (v) { mode = v; current = null; next(); }, 'Oyun türü');
    var levelSel = segmented([{ v: 1, l: 'Dizek içi' }, { v: 2, l: 'Ek çizgilerle' }], level, function (v) { level = v; current = null; next(); }, 'Aralık');
    next(); updStat();
    var el = h('div', { class: 'tool tool-notes' },
      h('div', { class: 'card nh-main' },
        h('div', { class: 'row wrap between' }, modeSel, levelSel),
        stat, staffBox, answers, msg, h('div', { class: 'row center' }, startBtn),
        h('p', { class: 'muted small center' }, 'İstersen klavyeyle de cevaplayabilirsin: 1–7 ya da C D E F G A B.')),
      card('Nasıl oynanır?', [h('p', null, '“Adını bul” modunda dizekteki notanın adını seç. “Tel ve parmak” modunda notayı birinci pozisyonda hangi telde ve hangi parmakla çalacağını seç (0 = boş tel). Önce süresiz alıştır, sonra 60 saniyelik turla rekorunu kır.')])
    );
    el._cleanup = function () { clearInterval(timer); document.removeEventListener('keydown', onKey); };
    return el;
  };

  /* ======================= PARMAK HARİTASI ======================= */
  T.harita = function () {
    var keyId = '', names = false, quiz = false, target = null, qScore = 0, qTotal = 0;
    var info = h('div', { class: 'fb-info', 'aria-live': 'polite' }, h('p', { class: 'muted' }, 'Bir noktaya dokun: sesi duy, adını ve dizekteki yerini gör.'));
    var fb = KY.widgets.fingerboard({ onPick: pick });
    var quizBox = h('div', { class: 'fb-quiz', hidden: true });
    function pick(midi, si, n, g) {
      A.playNote(midi, 1, 'violin');
      if (quiz) {
        if (!target) return;
        qTotal++;
        var ok = midi === target;
        if (ok) qScore++;
        g.classList.add(ok ? 'hit' : 'miss');
        setTimeout(function () { g.classList.remove('hit', 'miss'); }, 700);
        U.$('.fb-q-msg', quizBox).textContent = ok ? 'Doğru! ' + M.fingerText(midi) : 'Bu ' + M.name(midi) + '. Aradığımız ' + M.name(target) + ': ' + M.fingerText(target);
        U.$('.fb-q-score', quizBox).textContent = qScore + ' / ' + qTotal;
        if (ok) { S.toolResult('map', 1, 1); setTimeout(newTarget, 700); } else S.toolResult('map', 0, 1);
        return;
      }
      var pos = M.pos1(midi);
      var abc = noteAbc(midi);
      U.clear(info).append(
        h('h4', null, M.both(midi, true)),
        h('p', null, M.STRINGS[si].name + ' teli · ' + (pos && pos.string === si ? pos.desc : ['boş tel', '1. parmak (alçak)', '1. parmak', '2. parmak (alçak)', '2. parmak (yüksek)', '3. parmak', '3. parmak (yüksek)', '4. parmak', '4. parmak (uzatarak)'][n])),
        KY.miniStaff(abc, { width: 110, scale: 1.3, responsive: false }));
    }
    function noteAbc(midi) {
      var NAT = [0, 2, 4, 5, 7, 9, 11], acc = NAT.indexOf(midi % 12) < 0;
      var base = acc ? midi - 1 : midi, step = NAT.indexOf(base % 12), d = (Math.floor(base / 12) - 5) * 7 + step;
      return 'X:1\nL:1/1\nK:C\n' + (acc ? '^' : '') + M.abcNote(d) + '|]';
    }
    function newTarget() {
      var pool = [];
      fb._dots.forEach(function (g) { if (!g.classList.contains('out')) pool.push(+g.dataset.midi); });
      target = U.pick(pool);
      var box = U.$('.fb-q-staff', quizBox);
      U.clear(box).append(KY.miniStaff(noteAbc(target), { width: 110, scale: 1.4, responsive: false }));
      U.$('.fb-q-msg', quizBox).textContent = 'Bu notayı parmak haritasında bul.';
    }
    quizBox.append(h('div', { class: 'fb-q-staff' }), h('div', { class: 'fb-q-msg' }), h('div', { class: 'fb-q-score muted' }, '0 / 0'));
    var keySel = segmented([{ v: '', l: 'Hepsi' }, { v: 'D', l: 'Re majör' }, { v: 'A', l: 'La majör' }, { v: 'G', l: 'Sol majör' }, { v: 'C', l: 'Do majör' }, { v: 'F', l: 'Fa majör' }], keyId, function (v) { keyId = v; fb._setKey(v); if (quiz) newTarget(); }, 'Ton');
    var namesBtn = h('button', { class: 'chip-toggle', type: 'button', 'aria-pressed': 'false' }, 'Nota adlarını göster');
    namesBtn.addEventListener('click', function () { names = !names; namesBtn.setAttribute('aria-pressed', String(names)); fb._setLabels(names); });
    var quizBtn = h('button', { class: 'chip-toggle', type: 'button', 'aria-pressed': 'false' }, 'Bul oyunu');
    quizBtn.addEventListener('click', function () {
      quiz = !quiz; quizBtn.setAttribute('aria-pressed', String(quiz));
      quizBox.hidden = !quiz; info.hidden = quiz;
      if (quiz) { qScore = 0; qTotal = 0; newTarget(); A.ctx(); }
    });
    return h('div', { class: 'tool tool-map' },
      h('div', { class: 'card' }, h('div', { class: 'row wrap' }, keySel), h('div', { class: 'row wrap' }, namesBtn, quizBtn)),
      h('div', { class: 'map-grid' }, h('div', { class: 'card map-board' }, fb), h('div', { class: 'card map-side' }, info, quizBox,
        h('div', { class: 'legend' },
          h('p', null, h('strong', null, 'Nasıl okunur? '), 'Yukarısı üst eşik (burgular tarafı). Soldan sağa Sol, Re, La, Mi telleri. Noktalardaki sayılar parmak numarasıdır; 0 boş teldir.'),
          h('p', { class: 'muted small' }, 'Soluk noktalar seçili tona ait olmayan sesler. Yatay çizgiler, parmak bantlarının yaklaşık yeri.')))));
  };

  /* ======================= KULAK EĞİTİMİ ======================= */
  T.kulak = function () {
    var area = h('div', { class: 'ear-area' });
    var kinds = [
      { v: 'string', l: 'Boş teller' },
      { v: 'hl', l: 'Tiz mi, pes mi?' },
      { v: 'interval', l: 'Aralıklar' },
      { v: 'mode', l: 'Majör / minör' },
      { v: 'echo', l: 'Duyduğunu çal' }
    ];
    var cleanup = null;
    function show(kind) {
      if (cleanup) { cleanup(); cleanup = null; }
      U.clear(area);
      if (kind === 'echo') { var e = echo(); area.append(e); cleanup = e._cleanup; return; }
      area.append(KY.Quiz({
        title: kinds.find(function (k) { return k.v === kind; }).l,
        questions: [{ type: kind, n: 10 }],
        intro: '10 soru. Her soruda ses kendiliğinden çalar; istersen “Dinle” ile tekrar dinle.',
        onFinish: function (r) { S.toolResult('ear', r.correct, r.total, r.pct); }
      }));
    }
    var sel = segmented(kinds, 'string', show, 'Alıştırma');
    show('string');
    var el = h('div', { class: 'tool tool-ear' }, h('div', { class: 'card' }, sel), h('div', { class: 'card' }, area),
      card('İpuçları', [h('ul', { class: 'steps-list' },
        h('li', null, 'Boş teller: Sol en kalın ve “karanlık”, Mi en ince ve parlak. Önce Sol ile Mi’yi ayırt et, sonra Re ile La’yı.'),
        h('li', null, 'Aralıklar için tanıdık şarkılar kullan: tam beşli, boş tellerin arasındaki aralık. Oktav, “aynı ses ama daha ince” gibi duyulur.'),
        h('li', null, 'Duyduğunu çal: önce sesleri içinden ya da yüksek sesle söyle, sonra kemanda bul.'))]));
    el._cleanup = function () { if (cleanup) cleanup(); };
    return el;
  };

  /** Duyduğunu çal: kısa motif çalınır, kullanıcı kemanla tekrarlar (mikrofon) */
  function echo() {
    var keyId = 'D', len = 3, motif = [], idx = 0, unsub = null, stable = 0, gap = true, lastAcc = 0, smooth = KY.pitch.smoother(3), round = 0, okRounds = 0;
    var dots = h('div', { class: 'echo-dots' });
    var msg = h('p', { class: 'echo-msg', 'aria-live': 'polite' }, 'Önce dinle, sonra kemanla aynı sesleri sırayla çal.');
    var liveEl = h('div', { class: 'echo-live muted' }, '');
    var playBtn = h('button', { class: 'btn btn-primary', type: 'button' }, U.icon('play'), 'Yeni ezgi');
    var againBtn = h('button', { class: 'btn btn-ghost', type: 'button', disabled: true }, U.icon('volume'), 'Tekrar dinle');
    var showBtn = h('button', { class: 'btn btn-ghost', type: 'button', disabled: true }, U.icon('eye'), 'Notaları göster');
    var reveal = h('div', { class: 'echo-reveal' });
    function makeMotif() {
      var startD = keyId === 'A' ? 5 : keyId === 'G' ? 4 : 1;
      var lo = startD, hi = startD + 5, d = startD + U.rand(3);
      var out = [];
      for (var i = 0; i < len; i++) {
        out.push(M.midiOfDia(d, keyId));
        var step = U.pick([-2, -1, -1, 1, 1, 2]);
        d = U.clamp(d + step, lo, hi);
      }
      return out;
    }
    function playMotif() { A.playSeq(motif.map(function (m) { return { midi: m, beats: 1 }; }), 76, 'violin'); }
    function drawDots() {
      U.clear(dots);
      motif.forEach(function (m, i) { dots.append(h('span', { class: 'echo-dot' + (i < idx ? ' ok' : i === idx ? ' cur' : '') }, i < idx ? M.name(m) : '?')); });
    }
    function newRound() {
      round++;
      motif = makeMotif(); idx = 0; stable = 0; gap = true; smooth(null);
      U.clear(reveal);
      drawDots(); playMotif();
      againBtn.disabled = false; showBtn.disabled = false;
      msg.textContent = 'Dinle, sonra çal. Mikrofon seni dinliyor.';
      if (!unsub) {
        KY.pitch.start().then(function () { unsub = KY.pitch.subscribe(onPitch); })
          .catch(function (e) { msg.textContent = e.message + ' (Mikrofon olmadan da dinleyip kemanla deneyebilir, “Notaları göster” ile kontrol edebilirsin.)'; });
      }
    }
    function onPitch(ev) {
      if (idx >= motif.length) return;
      if (ev.freq < 0 || ev.clarity < 0.8) { stable = 0; gap = true; return; }
      var m = smooth(KY.pitch.midiOf(ev.freq)), t = motif[idx];
      liveEl.textContent = 'Duyulan: ' + M.name(Math.round(m));
      if (Math.abs(m - t) < 0.45) {
        stable++;
        var needGap = idx > 0 && motif[idx - 1] === t;
        if (stable >= 4 && (!needGap || gap || performance.now() - lastAcc > 900)) {
          idx++; stable = 0; gap = false; lastAcc = performance.now(); smooth(null);
          drawDots();
          if (idx >= motif.length) { okRounds++; msg.textContent = 'Harika! Hepsini doğru çaldın. Yeni ezgi için düğmeye bas.'; S.toolResult('ear', 1, 1); }
        }
      } else stable = 0;
    }
    playBtn.addEventListener('click', newRound);
    againBtn.addEventListener('click', playMotif);
    showBtn.addEventListener('click', function () {
      U.clear(reveal).append(h('p', null, motif.map(function (m) { return M.name(m) + ' (' + M.fingerText(m) + ')'; }).join(' → ')));
    });
    var keySel = segmented([{ v: 'D', l: 'Re majör' }, { v: 'A', l: 'La majör' }, { v: 'G', l: 'Sol majör' }], keyId, function (v) { keyId = v; }, 'Ton');
    var lenSel = segmented([{ v: 2, l: '2 ses' }, { v: 3, l: '3 ses' }, { v: 4, l: '4 ses' }], len, function (v) { len = v; }, 'Uzunluk');
    var el = h('div', { class: 'echo' }, h('div', { class: 'row wrap' }, keySel, lenSel), h('div', { class: 'row wrap' }, playBtn, againBtn, showBtn), dots, msg, liveEl, reveal);
    el._cleanup = function () { if (unsub) { unsub(); unsub = null; } };
    return el;
  }

  /* ======================= RİTİM ANTRENÖRÜ ======================= */
  var RHYTHMS = {
    1: ['B B B B', 'B2 B2', 'B B B2', 'B2 B B', 'B4', 'B B2 B', 'B3 B', 'B B B B'],
    2: ['B/B/ B B/B/ B', 'B B/B/ B2', 'B/B/ B/B/ B2', 'B2 B/B/ B', 'B/B/ B B B/B/', 'B B B/B/ B/B/', 'B/B/ B/B/ B/B/ B'],
    3: ['B z B z', 'B3/2 B/ B2', 'B2 z B', 'z B B B', 'B3/2 B/ B3/2 B/', 'B z B/B/ B', 'B2 B3/2 B/'],
    4: ['B/4B/4B/4B/4 B B/B/ B', 'B/B/ B/4B/4B/4B/4 B2', 'B/4B/4B/4B/4 B/4B/4B/4B/4 B2', 'B3/2 B/ B/4B/4B/4B/4 B', 'B/B/4B/4 B/B/4B/4 B2']
  };
  function parseRhythm(str) {
    var out = [];
    str.split(/\s+/).forEach(function (tok) {
      var re = /([Bz])(\d*)(?:\/(\d*))?/g, m;
      while ((m = re.exec(tok))) {
        var num = m[2] ? +m[2] : 1, den = m[3] === undefined ? 1 : (m[3] === '' ? 2 : +m[3]);
        out.push({ rest: m[1] === 'z', b: num / den });
      }
    });
    return out;
  }
  T.ritim = function () {
    var level = 1, bpm = 72, pattern = null, notes = [], phase = 'idle', taps = [], perfStart = 0, results = [], handle = null, sessionScores = [];
    var staff = h('div', { class: 'rt-staff' });
    var timeline = h('div', { class: 'rt-timeline' });
    var msg = h('p', { class: 'rt-msg', 'aria-live': 'polite' }, 'Ritmi önce dinle. Sonra “Başla”ya bas, 4 tıktan sonra her notada boşluk tuşuna ya da büyük düğmeye vur.');
    var tapBtn = h('button', { class: 'rt-tap', type: 'button', 'aria-label': 'Vur' }, 'VUR');
    var listenBtn = h('button', { class: 'btn btn-ghost', type: 'button' }, U.icon('volume'), 'Dinle');
    var goBtn = h('button', { class: 'btn btn-primary', type: 'button' }, U.icon('play'), 'Başla');
    var nextBtn = h('button', { class: 'btn btn-ghost', type: 'button' }, U.icon('right'), 'Yeni ritim');
    var sessionEl = h('div', { class: 'muted small' });
    function newPattern() {
      var list = RHYTHMS[level];
      var p;
      do { p = U.pick(list); } while (p === pattern && list.length > 1);
      pattern = p; notes = parseRhythm(p);
      U.clear(staff).append(KY.miniStaff('X:1\nM:4/4\nL:1/4\nK:C\n' + p + '|]', { width: 300, scale: 1.4 }));
      U.clear(timeline);
      phase = 'idle';
    }
    function onsets() { var t = 0, out = []; notes.forEach(function (n) { if (!n.rest) out.push(t); t += n.b; }); return out; }
    function listen() {
      A.ctx();
      var spb = 60 / bpm, ev = [], t = 0, clicks = [];
      notes.forEach(function (n) { if (!n.rest) ev.push({ t: t * spb, dur: n.b * spb * 0.85, midi: 69, vel: 0.8, timbre: 'violin' }); t += n.b; });
      for (var i = 0; i < 4; i++) clicks.push({ t: i * spb, level: i === 0 ? 2 : 1 });
      A.schedule(ev, { clicks: clicks, total: 4 * spb });
    }
    function go() {
      if (phase === 'run') return;
      var ctx = A.ctx();
      var spb = 60 / bpm, clicks = [];
      for (var i = 0; i < 8; i++) clicks.push({ t: i * spb, level: i % 4 === 0 ? 2 : 1 });
      handle = A.schedule([], { clicks: clicks, total: 8 * spb + 0.3 });
      var lat = (ctx.outputLatency || ctx.baseLatency || 0) * 1000;
      perfStart = performance.now() + (handle.start - ctx.currentTime) * 1000 + lat + 4 * spb * 1000;
      taps = []; phase = 'run';
      msg.textContent = '4 tık say… sonra ritmi vur!';
      tapBtn.focus();
      setTimeout(evaluate, (8 * spb + 0.45) * 1000 + (handle.start - ctx.currentTime) * 1000);
    }
    function tap() {
      if (phase !== 'run') return;
      taps.push((performance.now() - perfStart) / 1000);
      tapBtn.classList.remove('hit'); void tapBtn.offsetWidth; tapBtn.classList.add('hit');
    }
    function evaluate() {
      if (phase !== 'run') return;
      phase = 'done';
      var spb = 60 / bpm;
      var exp = onsets().map(function (b) { return b * spb; });
      var used = {}, great = 0, ok = 0, errs = [];
      results = exp.map(function (e) {
        var best = -1, bd = 1e9;
        taps.forEach(function (t, i) { if (used[i]) return; var d = Math.abs(t - e); if (d < bd) { bd = d; best = i; } });
        if (best >= 0 && bd <= 0.18) { used[best] = 1; errs.push(taps[best] - e); if (bd <= 0.1) { great++; return 'great'; } ok++; return 'ok'; }
        return 'miss';
      });
      var extra = taps.filter(function (t, i) { return !used[i] && t > -0.25 && t < 4 * spb + 0.25; }).length;
      var pct = Math.max(0, Math.round(((great + ok * 0.6) / exp.length - extra * 0.15) * 100));
      sessionScores.push(pct);
      drawTimeline(exp, spb);
      var avgErr = errs.length ? errs.reduce(function (a, b) { return a + b; }, 0) / errs.length : 0;
      var tend = Math.abs(avgErr) > 0.045 ? (avgErr < 0 ? ' Genelde biraz erken vuruyorsun.' : ' Genelde biraz geç vuruyorsun.') : '';
      msg.textContent = 'İsabet: %' + pct + ' · ' + great + ' tam, ' + ok + ' yakın, ' + results.filter(function (r) { return r === 'miss'; }).length + ' kaçan' + (extra ? ', ' + extra + ' fazla vuruş' : '') + '.' + tend;
      S.toolResult('rhythm', great + ok, exp.length, pct);
      var avg = Math.round(sessionScores.reduce(function (a, b) { return a + b; }, 0) / sessionScores.length);
      sessionEl.textContent = 'Bu oturum: ' + sessionScores.length + ' ritim, ortalama %' + avg + ' · En iyi: %' + (S.tool('rhythm').best || 0);
    }
    function drawTimeline(exp, spb) {
      var total = 4 * spb;
      U.clear(timeline);
      for (var b = 0; b <= 4; b++) timeline.append(h('span', { class: 'rt-beat', style: { left: (b / 4 * 100) + '%' } }));
      exp.forEach(function (e, i) { timeline.append(h('span', { class: 'rt-exp ' + results[i], style: { left: (e / total * 100) + '%' }, title: 'beklenen' })); });
      taps.forEach(function (t) { if (t > -0.3 && t < total + 0.3) timeline.append(h('span', { class: 'rt-tapmark', style: { left: U.clamp(t / total * 100, 0, 100) + '%' } })); });
    }
    tapBtn.addEventListener('pointerdown', function (e) { e.preventDefault(); tap(); });
    function onKey(e) {
      if (e.code === 'Space' && !/input|textarea/i.test(e.target.tagName)) { e.preventDefault(); if (!e.repeat) { if (phase === 'run') tap(); else go(); } }
    }
    document.addEventListener('keydown', onKey);
    listenBtn.addEventListener('click', listen);
    goBtn.addEventListener('click', go);
    nextBtn.addEventListener('click', newPattern);
    var levelSel = segmented([{ v: 1, l: '1 · Dörtlük, ikilik' }, { v: 2, l: '2 · Sekizlikler' }, { v: 3, l: '3 · Sus, noktalı' }, { v: 4, l: '4 · Onaltılıklar' }], level, function (v) { level = v; newPattern(); }, 'Seviye');
    var bpmSel = segmented([{ v: 60, l: '60' }, { v: 72, l: '72' }, { v: 88, l: '88' }], bpm, function (v) { bpm = v; }, 'Tempo');
    newPattern();
    var el = h('div', { class: 'tool tool-rhythm' },
      h('div', { class: 'card' }, h('div', { class: 'row wrap between' }, levelSel, h('span', { class: 'row' }, h('span', { class: 'muted small' }, 'Tempo'), bpmSel))),
      h('div', { class: 'card rt-main' }, staff, timeline, h('div', { class: 'row center wrap' }, listenBtn, goBtn, nextBtn), tapBtn, msg, sessionEl),
      card('İpucu', [h('p', null, 'Vurmadan önce ritmi “Çay, Si-mit, Ka-ra-de-niz” diye söyle. Sus işaretlerinde vurma; içinden say. Kulaklıkla çalışıyorsan ve hep geç görünüyorsan bu kulaklığın gecikmesidir; hoparlörle dene.')]));
    el._cleanup = function () { document.removeEventListener('keydown', onKey); if (handle) handle.stop(); };
    return el;
  };

  /* ======================= DEŞİFRE ======================= */
  T.desifre = function () {
    var opt = { key: 'D', meter: 4, level: 1, bars: 4 };
    var holder = h('div', { class: 'sr-holder' });
    var info = h('div', { class: 'sr-info' });
    function gen() {
      var ranges = { D: [1, 8, 1], A: [5, 12, 5], G: [-3, 8, 4], C: [0, 7, 0] };
      var r = ranges[opt.key], lo = r[0], hi = r[1], tonic = r[2];
      if (opt.key === 'G' && opt.level === 1) { lo = 1; hi = 8; }
      var tonics = [];
      for (var t = lo; t <= hi; t++) if (((t - tonic) % 7 + 7) % 7 === 0) tonics.push(t);
      var steps = opt.level === 1 ? [-1, -1, 1, 1, 0, 2, -2] : opt.level === 2 ? [-1, -1, 1, 1, 2, -2, 3, -3, 0, 4] : [-1, 1, -1, 1, 2, -2, 3, -3, 4, -4, 5, -5, 0];
      var durs = opt.level === 1 ? [[2], [4], [2, 2]] : opt.level === 2 ? [[2], [4], [1, 1], [2], [1, 1]] : [[2], [4], [1, 1], [3, 1], [2], [1, 1]];
      var beatUnits = opt.meter * 2; // L:1/8
      var d = U.pick(tonics.filter(function (x) { return x <= hi - 2; }).concat([tonic]).filter(function (x) { return x >= lo; })) || lo;
      var body = '', firstNote = true;
      for (var bar = 0; bar < opt.bars; bar++) {
        var left = beatUnits, toks = [];
        var last = bar === opt.bars - 1;
        if (last) {
          // son ölçü: tonik ile bitir
          var endT = tonics.reduce(function (a, b) { return Math.abs(b - d) < Math.abs(a - d) ? b : a; }, tonics[0]);
          if (left > 4) { var pre = endT + (d > endT ? 1 : -1); if (pre < lo || pre > hi) pre = endT + 1; toks.push(M.abcNote(pre) + String(left - 4)); left = 4; }
          toks.push(M.abcNote(endT) + left);
          body += toks.join(' ') + ' |]';
          break;
        }
        while (left > 0) {
          var cand = U.pick(durs).slice();
          var sum = cand.reduce(function (a, b) { return a + b; }, 0);
          if (sum > left) cand = [Math.min(2, left)];
          var group = '';
          cand.forEach(function (len) {
            if (firstNote) firstNote = false; // ezgi tonik sesle başlar
            else {
              var st = U.pick(steps), nd = d + st;
              if (nd < lo || nd > hi) nd = d - st;
              if (nd < lo || nd > hi) nd = d;
              d = nd;
            }
            group += M.abcNote(d) + (len === 1 ? '' : String(len));
          });
          toks.push(group);
          left -= cand.reduce(function (a, b) { return a + b; }, 0);
        }
        body += toks.join(' ') + ' | ';
      }
      var abc = 'X:1\nM:' + opt.meter + '/4\nL:1/8\nQ:1/4=' + (opt.level === 1 ? 72 : 80) + '\nK:' + opt.key + '\n' + body;
      U.clear(holder).append(KY.Score({ abc: abc, check: true, names: false, fingers: false, acc: false, perLine: 4, onDone: function (res) { S.toolResult('sight', res.stars, 3, Math.round(res.stars / 3 * 100)); } }));
      U.clear(info).append(h('ol', { class: 'steps-list' },
        h('li', null, 'Çalmadan önce 30 saniye incele: ton ' + M.KEYS[opt.key].name + ' (donanıma bak), ölçü ' + opt.meter + '/4.'),
        h('li', null, 'En yüksek ve en alçak notayı bul; hangi tellerde çalacağını düşün.'),
        h('li', null, 'Ritmi içinden ya da “ta, ti-ti” diye söyle.'),
        h('li', null, 'Sonra “Çal-Kontrol” ile çal. Takılırsan durma, devam et. En son “Dinle” ile karşılaştır.')));
      S.toolUse('sight');
    }
    var keySel = segmented([{ v: 'D', l: 'Re majör' }, { v: 'A', l: 'La majör' }, { v: 'G', l: 'Sol majör' }, { v: 'C', l: 'Do majör' }], opt.key, function (v) { opt.key = v; gen(); }, 'Ton');
    var meterSel = segmented([{ v: 4, l: '4/4' }, { v: 3, l: '3/4' }, { v: 2, l: '2/4' }], opt.meter, function (v) { opt.meter = v; gen(); }, 'Ölçü');
    var levelSel = segmented([{ v: 1, l: 'Kolay' }, { v: 2, l: 'Orta' }, { v: 3, l: 'Zor' }], opt.level, function (v) { opt.level = v; gen(); }, 'Zorluk');
    var barsSel = segmented([{ v: 4, l: '4 ölçü' }, { v: 8, l: '8 ölçü' }], opt.bars, function (v) { opt.bars = v; gen(); }, 'Uzunluk');
    gen();
    var el = h('div', { class: 'tool tool-sight' },
      h('div', { class: 'card' }, h('div', { class: 'row wrap' }, keySel, meterSel), h('div', { class: 'row wrap' }, levelSel, barsSel,
        h('button', { class: 'btn btn-primary', type: 'button', onClick: gen }, U.icon('refresh'), 'Yeni ezgi'))),
      h('div', { class: 'card' }, holder),
      card('Deşifre adımları', [info]));
    el._cleanup = function () { KY.Score.stopAll(); };
    return el;
  };

  /* ======================= KAYIT ======================= */
  T.kayit = function () {
    var rec = KY.pitch.recorder(), started = 0, timer = 0, items = [];
    var timeEl = h('div', { class: 'rec-time' }, '0:00');
    var btn = h('button', { class: 'btn btn-danger btn-lg', type: 'button' }, U.icon('rec'), 'Kaydı başlat');
    var err = h('p', { class: 'warn-text', hidden: true });
    var list = h('div', { class: 'rec-list' }, h('p', { class: 'muted' }, 'Henüz kayıt yok. Kayıtlar yalnızca bu oturumda durur; saklamak istediğini indir.'));
    var metroBtn = h('button', { class: 'chip-toggle', type: 'button', 'aria-pressed': 'false' }, 'Metronomla kaydet');
    var useMetro = false;
    metroBtn.addEventListener('click', function () { useMetro = !useMetro; metroBtn.setAttribute('aria-pressed', String(useMetro)); });
    btn.addEventListener('click', function () {
      if (rec.active()) {
        clearInterval(timer);
        if (useMetro) A.metronome.stop();
        rec.stop().then(function (blob) {
          U.clear(btn).append(U.icon('rec'), 'Kaydı başlat');
          btn.classList.remove('recording');
          if (blob) addItem(blob, (Date.now() - started) / 1000);
        });
        return;
      }
      err.hidden = true;
      rec.start().then(function () {
        started = Date.now();
        U.clear(btn).append(U.icon('stop'), 'Kaydı bitir');
        btn.classList.add('recording');
        timer = setInterval(function () { timeEl.textContent = U.fmtTime((Date.now() - started) / 1000); }, 250);
        if (useMetro) A.metronome.start();
        S.toolUse('record');
      }).catch(function (e) { err.textContent = e.message; err.hidden = false; });
    });
    function addItem(blob, secs) {
      if (!items.length) U.clear(list);
      var url = URL.createObjectURL(blob);
      var n = items.length + 1;
      var ext = /mp4/.test(blob.type) ? 'm4a' : /ogg/.test(blob.type) ? 'ogg' : 'webm';
      var row = h('div', { class: 'rec-item' },
        h('div', null, h('strong', null, 'Kayıt ' + n), h('span', { class: 'muted' }, ' · ' + U.fmtTime(secs) + ' · ' + new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }))),
        h('audio', { controls: true, src: url, preload: 'metadata' }),
        h('div', { class: 'row' },
          h('a', { class: 'btn btn-ghost btn-sm', href: url, download: 'keman-kayit-' + U.today() + '-' + n + '.' + ext }, U.icon('down'), 'İndir'),
          h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onClick: function () { row.remove(); URL.revokeObjectURL(url); } }, U.icon('trash'), 'Sil')));
      items.push(url);
      list.prepend(row);
    }
    var el = h('div', { class: 'tool tool-rec' },
      h('div', { class: 'card rec-main' }, timeEl, h('div', { class: 'row center' }, btn), h('div', { class: 'row center' }, metroBtn), err),
      h('div', { class: 'card' }, h('h3', { class: 'card-title' }, 'Kayıtların'), list),
      card('Kendini dinlerken nelere bak?', [h('ul', { class: 'steps-list' },
        h('li', null, 'Ses temiz mi, yoksa cızırtı ya da hışırtı var mı?'),
        h('li', null, 'Notalar doğru yükseklikte mi (detone var mı)?'),
        h('li', null, 'Ritim düzgün mü, hızlanıp yavaşlıyor musun?'),
        h('li', null, 'Haftada bir aynı parçayı kaydet: farkı duymak çok motive eder.'))]));
    el._cleanup = function () {
      clearInterval(timer);
      if (rec.active()) rec.stop();
      if (useMetro) A.metronome.stop();
      items.forEach(function (u) { setTimeout(function () { URL.revokeObjectURL(u); }, 1000); });
    };
    return el;
  };
})();
