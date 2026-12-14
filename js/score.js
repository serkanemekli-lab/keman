/* Keman Yolculuğu — nota görüntüleyici/çalar (abcjs) ve mikrofonla "Çal-Kontrol" modu */
(function () {
  'use strict';
  var KY = window.KY, U = KY.U, A = KY.audio, M = KY.music;
  var h = U.h;
  var instances = new Set();

  function cssVar(name, fallback) {
    try { return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback; }
    catch (e) { return fallback; }
  }

  /**
   * Nota bileşeni.
   * opts: { abc, tempo, compact, check, names, fingers, acc, perLine, pieceId, onDone(res), caption }
   */
  KY.Score = function (opts) {
    var prof = KY.store.get().profile;
    var stripped = opts.abc.replace(/"[_^<>@][^"]*"/g, '');
    var hasChords = /"[A-G][#b]?[^"]*"/.test(stripped);
    var st = {
      names: opts.names != null ? opts.names : (opts.compact ? false : prof.showNames !== false),
      fingers: opts.fingers != null ? opts.fingers : (opts.compact ? false : prof.showFingers !== false),
      acc: hasChords && opts.acc !== false,
      melody: true, metro: false, loop: false, countIn: !opts.compact, pct: 100
    };
    var baseQpm = opts.tempo || M.abcTempo(opts.abc) || 90;
    var meter = M.abcMeter(opts.abc);
    var vo = null, seq = null, timings = [], playing = null, raf = 0, hl = [], lastW = 0, wait = null;

    var root = h('div', { class: 'score' + (opts.compact ? ' score-compact' : '') });
    var bar = h('div', { class: 'score-bar' });
    var paper = h('div', { class: 'score-paper' });
    var status = h('div', { class: 'score-status', 'aria-live': 'polite' });
    var result = h('div', { class: 'score-result', hidden: true });

    /* ----- denetimler ----- */
    var playBtn = h('button', { class: 'btn btn-primary btn-sm', type: 'button', onClick: function () { if (playing) stopPlay(); else play(); } });
    function setPlayUI(on) {
      U.clear(playBtn).append(U.icon(on ? 'stop' : 'play'), on ? 'Durdur' : 'Dinle');
      root.classList.toggle('is-playing', !!on);
    }
    setPlayUI(false);
    bar.append(playBtn);

    var checkBtn = null;
    if (opts.check) {
      checkBtn = h('button', { class: 'btn btn-accent btn-sm', type: 'button', title: 'Mikrofonla dinler: doğru notayı çaldığında bir sonrakine geçer', onClick: function () { if (wait) stopWait(false); else startWait(); } });
      bar.append(checkBtn);
    }
    function setCheckUI(on) {
      if (!checkBtn) return;
      U.clear(checkBtn).append(U.icon(on ? 'stop' : 'mic'), on ? 'Dinlemeyi bitir' : 'Çal-Kontrol');
    }
    setCheckUI(false);

    var tempoLabel = h('span', { class: 'tempo-label' });
    var tempoInput = h('input', { type: 'range', min: '40', max: '130', step: '5', value: '100', 'aria-label': 'Tempo yüzdesi' });
    function updTempoLabel() {
      var q = qpm(), t = M.tempoName(q);
      tempoLabel.textContent = q + ' vuruş/dk · ' + t.name + (st.pct !== 100 ? ' (%' + st.pct + ')' : '');
    }
    tempoInput.addEventListener('input', function () {
      st.pct = +tempoInput.value; updTempoLabel(); computeTimings();
      if (playing) { stopPlay(); play(); }
    });
    if (!opts.compact) bar.append(h('label', { class: 'tempo' }, U.icon('metronome'), tempoInput, tempoLabel));

    var chips = h('div', { class: 'chips' });
    function chip(label, key, onChange, title) {
      var b = h('button', { class: 'chip-toggle', type: 'button', 'aria-pressed': String(!!st[key]), title: title || '' }, label);
      b.addEventListener('click', function () {
        st[key] = !st[key];
        b.setAttribute('aria-pressed', String(st[key]));
        if (onChange) onChange();
      });
      chips.append(b);
      return b;
    }
    function rerender() {
      if (!opts.compact) KY.store.patch(function (s) { s.profile.showNames = st.names; s.profile.showFingers = st.fingers; }, true);
      render();
    }
    function restartIfPlaying() { if (playing) { stopPlay(); play(); } }
    chip('Nota adları', 'names', rerender, 'Notaların altına adlarını yazar');
    chip('Parmak no.', 'fingers', rerender, 'Birinci pozisyon parmak numaraları (0 = boş tel)');
    if (!opts.compact) {
      if (hasChords) {
        chip('Eşlik', 'acc', restartIfPlaying, 'Piyano eşliği');
        chip('Melodi sesi', 'melody', restartIfPlaying, 'Kapatırsan melodiyi sen çalarsın, eşlik çalmaya devam eder');
      }
      chip('Metronom', 'metro', restartIfPlaying);
      chip('Tekrarla', 'loop', null, 'Bitince baştan başlar');
      chip('Geri sayım', 'countIn', null, 'Başlamadan önce bir ölçü tık sesi');
    }
    bar.append(chips);
    updTempoLabel();

    /* ----- Çal-Kontrol canlı göstergesi ----- */
    var liveName = h('strong', { class: 'live-name' }, '—');
    var needle = h('span', { class: 'live-needle' });
    var liveHint = h('span', { class: 'live-hint' }, '');
    var nextLbl = h('span', { class: 'live-next' }, '');
    var progress = h('progress', { max: '1', value: '0', class: 'live-progress' });
    var live = h('div', { class: 'score-live', hidden: true },
      h('div', { class: 'live-row' }, h('span', { class: 'muted' }, 'Duyulan'), liveName, liveHint),
      h('div', { class: 'live-meter', title: 'Ortadaki çizgi = tam doğru ses' }, h('span', { class: 'live-zone' }), needle),
      h('div', { class: 'live-row' }, nextLbl, progress)
    );

    if (opts.caption) root.append(h('p', { class: 'score-caption' }, opts.caption));
    root.append(bar, live, paper, status, result);

    /* ----- çizim ----- */
    function qpm() { return Math.max(20, Math.round(baseQpm * st.pct / 100)); }
    function render() {
      stopPlay(); stopWait(false);
      result.hidden = true;
      if (!window.ABCJS) {
        U.clear(paper).append(h('p', { class: 'muted' }, 'Notalar yüklenemedi. İnternet bağlantını kontrol edip sayfayı yenile.'));
        return;
      }
      // akor harfleri yalnızca eşlik içindir: görüntüden çıkar, sesi tam notadan üret
      var display = hasChords ? opts.abc.replace(/"[A-G][#b]?[^"]*"/g, '') : opts.abc;
      var abc = M.decorate(display, { names: st.names, fingers: st.fingers });
      var w = paper.clientWidth || root.clientWidth || 680;
      lastW = w;
      var sw = Math.max(250, Math.min(w, 940) - 20);
      try {
        vo = window.ABCJS.renderAbc(paper, abc, {
          add_classes: true,
          responsive: 'resize',
          staffwidth: sw,
          wrap: { minSpacing: 1.6, maxSpacing: 2.8, preferredMeasuresPerLine: opts.perLine || (w < 520 ? 2 : 4) },
          paddingtop: 0, paddingbottom: 4, paddingleft: 2, paddingright: 2,
          format: { annotationfont: 'Inter 11', gchordfont: 'Inter 10', tempofont: 'Inter 11', vocalfont: 'Inter 11', titlefont: 'Inter 14' },
          selectionColor: cssVar('--accent', '#a4501a'),
          clickListener: onNoteClick
        })[0];
        seq = vo.setUpAudio({});
        if (hasChords) {
          try {
            var full = window.ABCJS.parseOnly(opts.abc)[0].setUpAudio({});
            if (full && full.tracks && full.tracks.length > 1) seq = full;
          } catch (e) { /* eşliksiz devam */ }
        }
        computeTimings();
      } catch (e) {
        console.error(e);
        vo = null; seq = null;
        U.clear(paper).append(h('p', { class: 'muted' }, 'Bu nota görüntülenemedi.'));
      }
    }
    function computeTimings() {
      timings = [];
      if (!vo) return;
      try {
        var tc = new window.ABCJS.TimingCallbacks(vo, { qpm: qpm() });
        timings = tc.noteTimings.filter(function (e) { return e.type === 'event'; });
      } catch (e) { timings = []; }
    }

    function onNoteClick(el) {
      if (!el || el.el_type !== 'note' || el.rest) return;
      var mp = el.midiPitches && el.midiPitches[0];
      if (!mp) return;
      A.playNote(mp.pitch, 0.9, 'violin');
      var pos = el.pitches && el.pitches[0] ? el.pitches[0].pitch : null;
      var nm = pos != null ? M.spell(pos, mp.pitch) : M.name(mp.pitch);
      status.textContent = nm + ' — ' + M.fingerText(mp.pitch);
    }

    /* ----- çalma ----- */
    function measureClicks(q) {
      var spb = 60 / q, total = (seq.totalDuration || 0) * 240 / q;
      var starts = timings.filter(function (e) { return e.measureStart; }).map(function (e) { return e.milliseconds / 1000; });
      var out = [];
      for (var t = 0; t < total - 0.001; t += spb) {
        var acc = starts.some(function (s) { return Math.abs(s - t) < 0.004; });
        out.push({ t: t, level: acc ? 2 : 1 });
      }
      return out;
    }
    function play() {
      if (!vo || !seq) return;
      stopWait(false);
      A.ctx();
      result.hidden = true;
      var q = qpm(), spb = 60 / q;
      var events = A.fromAbc(seq, q, { acc: st.acc, melody: st.melody });
      var total = (seq.totalDuration || 0) * 240 / q;
      var countBeats = st.countIn ? meter.num : 0;
      var offset = countBeats * spb;
      events.forEach(function (e) { e.t += offset; });
      var clicks = [];
      for (var i = 0; i < countBeats; i++) clicks.push({ t: i * spb, level: i === 0 ? 2 : 1 });
      if (st.metro) measureClicks(q).forEach(function (c) { clicks.push({ t: c.t + offset, level: c.level }); });
      if (!events.length && !clicks.length) { status.textContent = 'Hiç ses açık değil: “Melodi sesi”, “Eşlik” ya da “Metronom”dan birini aç.'; return; }
      playing = A.schedule(events, { clicks: clicks, total: offset + total, onEnd: onEnd });
      playing.offset = offset;
      setPlayUI(true);
      if (countBeats) status.textContent = 'Geri sayım: ' + countBeats + ' tık…';
      startHighlight();
      if (opts.pieceId) KY.store.notePieceListen(opts.pieceId);
    }
    function onEnd() {
      stopHighlight();
      var wasLoop = st.loop && playing;
      playing = null;
      if (wasLoop) { setTimeout(function () { if (!playing && root.isConnected) play(); }, 200); return; }
      setPlayUI(false);
      status.textContent = '';
    }
    function stopPlay() {
      if (playing) { playing.stop(); playing = null; }
      stopHighlight();
      setPlayUI(false);
    }
    function startHighlight() {
      var idx = 0, shownGo = false;
      function frame() {
        if (!playing) return;
        var t = (playing.elapsed() - playing.offset) * 1000;
        if (t >= 0) {
          if (!shownGo) { shownGo = true; status.textContent = ''; }
          var cur = -1;
          while (idx < timings.length && timings[idx].milliseconds <= t + 15) { cur = idx; idx++; }
          if (cur >= 0) setHL(timings[cur].elements);
        }
        raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);
    }
    function setHL(elements) {
      clearHL();
      (elements || []).forEach(function (set) { (set || []).forEach(function (el) { el.classList.add('ky-hl'); hl.push(el); }); });
    }
    function clearHL() { hl.forEach(function (el) { el.classList.remove('ky-hl'); }); hl = []; }
    function stopHighlight() { cancelAnimationFrame(raf); raf = 0; clearHL(); }

    /* ----- Çal-Kontrol (bekleyen mod) ----- */
    function startWait() {
      if (!vo) return;
      stopPlay();
      result.hidden = true;
      if (!KY.pitch.supported()) { status.textContent = 'Bu tarayıcıda mikrofon kullanılamıyor.'; return; }
      checkBtn.disabled = true;
      status.textContent = 'Mikrofon açılıyor…';
      KY.pitch.start().then(function () {
        checkBtn.disabled = false;
        var targets = timings.filter(function (e) { return e.midiPitches && e.midiPitches.length; }).map(function (e) {
          var els = [];
          (e.elements || []).forEach(function (s) { (s || []).forEach(function (el) { els.push(el); }); });
          return { midi: e.midiPitches[0].pitch, els: els };
        });
        if (!targets.length) { status.textContent = ''; return; }
        U.$$('.ky-ok', paper).forEach(function (el) { el.classList.remove('ky-ok'); });
        wait = {
          targets: targets, i: 0, stable: 0, silent: 0, gap: true, peak: 0, lastAccept: 0,
          wrongMidi: null, wrongFrames: 0, mistakes: 0, started: performance.now(),
          smooth: KY.pitch.smoother(3), unsub: null
        };
        root.classList.add('is-waiting');
        live.hidden = false;
        progress.value = 0;
        status.textContent = 'Seni dinliyorum. Turuncu işaretli notayı çal; doğru olunca sıradakine geçerim.';
        markTarget();
        wait.unsub = KY.pitch.subscribe(onPitch);
        setCheckUI(true);
      }).catch(function (e) {
        checkBtn.disabled = false;
        status.textContent = e.message;
      });
    }
    function markTarget() {
      U.$$('.ky-target', paper).forEach(function (el) { el.classList.remove('ky-target'); });
      var t = wait.targets[wait.i];
      if (!t) return;
      t.els.forEach(function (el) { el.classList.add('ky-target'); });
      nextLbl.textContent = 'Sıradaki: ' + M.name(t.midi) + ' · ' + M.fingerText(t.midi);
      var first = t.els[0];
      if (first && first.getBoundingClientRect) {
        var r = first.getBoundingClientRect();
        if (r.bottom > window.innerHeight - 40 || r.top < 60) {
          try { first.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { /* eski tarayıcı */ }
        }
      }
    }
    function showLive(m, target) {
      if (m == null) { liveName.textContent = '…'; liveHint.textContent = ''; live.dataset.state = ''; return; }
      var near = Math.round(m), diff = (m - target) * 100;
      liveName.textContent = M.name(near);
      needle.style.left = (50 + U.clamp(diff, -100, 100) / 2) + '%';
      var ad = Math.abs(diff);
      live.dataset.state = ad <= 15 ? 'ok' : ad <= 45 ? 'near' : 'off';
      if (ad <= 15) liveHint.textContent = 'tam yerinde';
      else if (ad <= 45) liveHint.textContent = diff > 0 ? 'biraz tiz: parmağı hafifçe geri (burgulara doğru) çek' : 'biraz pes: parmağı hafifçe ileri (köprüye doğru) kaydır';
      else liveHint.textContent = 'beklenen: ' + M.name(target);
    }
    function onPitch(ev) {
      if (!wait) return;
      var t = wait.targets[wait.i];
      if (!t) return;
      if (ev.freq < 0 || ev.clarity < 0.8) {
        wait.silent++;
        if (wait.silent >= 3) { wait.gap = true; wait.peak = 0; }
        wait.stable = 0;
        if (wait.silent > 6) showLive(null);
        return;
      }
      wait.silent = 0;
      if (ev.rms > wait.peak) wait.peak = ev.rms;
      else if (ev.rms < wait.peak * 0.55) { wait.gap = true; wait.peak = ev.rms; }
      var ms = wait.smooth(KY.pitch.midiOf(ev.freq));
      var cents = (ms - t.midi) * 100;
      showLive(ms, t.midi);
      if (Math.abs(cents) <= 45) {
        wait.stable++; wait.wrongFrames = 0; wait.wrongMidi = null;
        var prev = wait.targets[wait.i - 1];
        var needGap = prev && prev.midi === t.midi;
        if (wait.stable >= 4 && (!needGap || wait.gap || performance.now() - wait.lastAccept > 900)) accept();
      } else {
        wait.stable = 0;
        var near = Math.round(ms);
        var prevMidi = wait.i > 0 ? wait.targets[wait.i - 1].midi : null;
        var ignorable = near === prevMidi || Math.abs(near - t.midi) === 12 || Math.abs(ms - near) > 0.4;
        if (!ignorable) {
          if (wait.wrongMidi === near) {
            wait.wrongFrames++;
            if (wait.wrongFrames === 12) { wait.mistakes++; flashWrong(near, t); }
          } else { wait.wrongMidi = near; wait.wrongFrames = 1; }
        }
      }
    }
    function flashWrong(near, t) {
      t.els.forEach(function (el) { el.classList.add('ky-wrong'); });
      setTimeout(function () { t.els.forEach(function (el) { el.classList.remove('ky-wrong'); }); }, 600);
      status.textContent = 'Duyduğum: ' + M.name(near) + '. Beklenen: ' + M.name(t.midi) + ' (' + M.fingerText(t.midi) + ').';
    }
    function accept() {
      var t = wait.targets[wait.i];
      t.els.forEach(function (el) { el.classList.remove('ky-target'); el.classList.add('ky-ok'); });
      wait.i++;
      wait.stable = 0; wait.gap = false; wait.peak = 0; wait.lastAccept = performance.now();
      wait.wrongMidi = null; wait.wrongFrames = 0; wait.smooth(null);
      progress.value = wait.i / wait.targets.length;
      if (wait.i >= wait.targets.length) finishWait(); else markTarget();
    }
    function finishWait() {
      var secs = (performance.now() - wait.started) / 1000, mistakes = wait.mistakes, n = wait.targets.length;
      var stars = mistakes <= Math.max(1, Math.round(n * 0.04)) ? 3 : mistakes <= Math.max(3, Math.round(n * 0.12)) ? 2 : 1;
      stopWait(true);
      var res = { stars: stars, mistakes: mistakes, seconds: secs, notes: n };
      showResult(res);
      if (opts.onDone) opts.onDone(res);
      else if (opts.pieceId) KY.store.recordPiece(opts.pieceId, res);
    }
    function showResult(res) {
      U.clear(result);
      var starsEl = h('span', { class: 'stars', 'aria-label': res.stars + ' yıldız' });
      for (var i = 1; i <= 3; i++) starsEl.append(U.icon('star', i <= res.stars ? 'on' : 'off'));
      var msg = res.stars === 3 ? 'Harika! Neredeyse kusursuz.' : res.stars === 2 ? 'Çok iyi! Birkaç yeri yavaşça tekrar et.' : 'Bitirdin, bu önemli. Zor yerleri yavaş tempoda tekrar dene.';
      result.append(starsEl, h('div', null, h('strong', null, msg), h('div', { class: 'muted' }, res.notes + ' nota · ' + res.mistakes + ' hatalı deneme · ' + U.fmtTime(res.seconds))),
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onClick: function () { startWait(); } }, U.icon('refresh'), 'Tekrar'));
      result.hidden = false;
      status.textContent = '';
    }
    function stopWait(keepMarks) {
      if (!wait) return;
      if (wait.unsub) wait.unsub();
      wait = null;
      root.classList.remove('is-waiting');
      live.hidden = true;
      U.$$('.ky-target', paper).forEach(function (el) { el.classList.remove('ky-target'); });
      if (!keepMarks) U.$$('.ky-ok', paper).forEach(function (el) { el.classList.remove('ky-ok'); });
      setCheckUI(false);
      if (!keepMarks) status.textContent = '';
    }

    /* ----- yaşam döngüsü ----- */
    var ro = null;
    if (window.ResizeObserver) {
      ro = new ResizeObserver(U.debounce(function () {
        var w = paper.clientWidth;
        if (Math.abs(w - lastW) > 70 && !playing && !wait) render();
      }, 250));
      ro.observe(paper);
    }
    var inst = {
      el: root,
      destroy: function () { stopPlay(); stopWait(false); if (ro) ro.disconnect(); instances.delete(inst); },
      stop: function () { stopPlay(); stopWait(false); }
    };
    instances.add(inst);
    root._score = inst;
    requestAnimationFrame(render);
    return root;
  };

  /** Sayfa değişirken bütün notaları sustur */
  KY.Score.stopAll = function () { instances.forEach(function (i) { i.stop(); }); };
  KY.Score.destroyAll = function () { Array.from(instances).forEach(function (i) { i.destroy(); }); };

  /** Küçük, tıklanabilir nota görüntüsü (çalar yok): tek nota veya kısa dizi */
  KY.miniStaff = function (abc, o) {
    o = o || {};
    var el = h('div', { class: 'mini-staff' + (o.cls ? ' ' + o.cls : '') });
    requestAnimationFrame(function () {
      if (!window.ABCJS) { el.textContent = '♪'; return; }
      try {
        var res = window.ABCJS.renderAbc(el, abc, {
          add_classes: true, responsive: o.responsive === false ? undefined : 'resize',
          staffwidth: o.width || 160, scale: o.scale || 1,
          paddingtop: 0, paddingbottom: 0, paddingleft: 0, paddingright: 0,
          format: { annotationfont: 'Inter 11' },
          selectionColor: cssVar('--accent', '#a4501a'),
          clickListener: o.click ? function (abcEl) {
            var mp = abcEl && abcEl.midiPitches && abcEl.midiPitches[0];
            if (mp) o.click(mp.pitch, abcEl);
          } : undefined
        });
        if (o.click && res[0]) res[0].setUpAudio({});
      } catch (e) { el.textContent = '♪'; }
    });
    return el;
  };
})();
