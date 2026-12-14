/* Keman Yolculuğu — ses motoru: keman benzeri sentez, piyano eşliği, metronom, zamanlayıcı */
(function () {
  'use strict';
  var KY = window.KY;
  var A = (KY.audio = {});
  var ctx = null, master = null, verbIn = null;
  var live = new Set();

  A.supported = function () { return !!(window.AudioContext || window.webkitAudioContext); };

  function vol() { var p = KY.store && KY.store.get().profile; return p && p.volume != null ? p.volume : 0.8; }
  A.a4 = function () { var p = KY.store && KY.store.get().profile; return (p && +p.a4) || 440; };
  A.freq = function (midi) { return A.a4() * Math.pow(2, (midi - 69) / 12); };

  function impulse(sec, decay) {
    var rate = ctx.sampleRate, len = Math.floor(rate * sec), buf = ctx.createBuffer(2, len, rate);
    for (var ch = 0; ch < 2; ch++) {
      var d = buf.getChannelData(ch);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  /** iPhone/iPad: Safari, yandaki sessiz düğmesi açıkken web seslerini kısar. Ses oturumu
   *  “playback” olunca uygulamanın sesleri bir müzik çalar gibi her zaman duyulur; mikrofon
   *  açıkken “play-and-record” gerekir. Bu ayarı bilmeyen tarayıcılar onu yok sayar. */
  A.session = function (type) {
    try { if (navigator.audioSession && navigator.audioSession.type !== type) navigator.audioSession.type = type; } catch (e) { /* yok say */ }
  };

  /** Ses bağlamını (gerekirse) kurar ve uyandırır. Bir tıklama içinde çağrılmalı. */
  A.ctx = function () {
    if (!ctx) {
      A.session('playback');
      var AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = vol();
      var comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 3.5;
      comp.attack.value = 0.004; comp.release.value = 0.25;
      master.connect(comp); comp.connect(ctx.destination);
      var verb = ctx.createConvolver();
      verb.buffer = impulse(1.7, 3.2);
      verbIn = ctx.createGain(); verbIn.gain.value = 0.2;
      verbIn.connect(verb); verb.connect(master);
      setInterval(function () {
        var t = ctx.currentTime;
        live.forEach(function (v) { if (v._end && v._end < t - 0.5) live.delete(v); });
      }, 3000);
    }
    if (ctx.state === 'suspended' && ctx.resume) ctx.resume().catch(function () {});
    return ctx;
  };
  A.now = function () { return A.ctx().currentTime; };
  A.setVolume = function (v) { if (master) master.gain.setTargetAtTime(v, ctx.currentTime, 0.05); };

  function track(v, end) { v._end = end; live.add(v); return v; }
  A.stopAll = function () {
    if (!ctx) return;
    var t = ctx.currentTime;
    live.forEach(function (v) { v.stop(t); });
    live.clear();
  };

  /* ---------- sesler ---------- */
  function violin(midi, t, dur, vel, o) {
    o = o || {};
    var c = ctx, f = A.freq(midi);
    var out = c.createGain(); out.gain.value = 0;
    var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(8000, 2400 + f * 2.2); lp.Q.value = 0.5;
    var b1 = c.createBiquadFilter(); b1.type = 'peaking'; b1.frequency.value = 470; b1.Q.value = 1.3; b1.gain.value = 4;
    var b2 = c.createBiquadFilter(); b2.type = 'peaking'; b2.frequency.value = 2800; b2.Q.value = 1; b2.gain.value = 5;
    var hs = c.createBiquadFilter(); hs.type = 'highshelf'; hs.frequency.value = 5200; hs.gain.value = -12;
    var o1 = c.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = f;
    var o2 = c.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = f; o2.detune.value = 7;
    var g2 = c.createGain(); g2.gain.value = 0.45;
    o1.connect(lp); o2.connect(g2); g2.connect(lp);
    lp.connect(b1); b1.connect(b2); b2.connect(hs); hs.connect(out);
    out.connect(master);
    if (o.reverb !== false) out.connect(verbIn);
    var lfo = null;
    if (o.vibrato !== false && dur > 0.45) {
      lfo = c.createOscillator(); lfo.frequency.value = 5.4;
      var lg = c.createGain();
      lg.gain.setValueAtTime(0, t);
      lg.gain.linearRampToValueAtTime(0, t + 0.3);
      lg.gain.linearRampToValueAtTime(o.vibDepth || 9, t + 0.75);
      lfo.connect(lg); lg.connect(o1.detune); lg.connect(o2.detune);
      lfo.start(t);
    }
    var peak = 0.17 * (vel == null ? 0.8 : vel);
    var att = o.attack || (o.legato ? 0.035 : 0.06);
    var end = t + Math.max(dur, att + 0.03);
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(peak, t + att);
    out.gain.setTargetAtTime(peak * 0.8, t + att, 0.15);
    out.gain.setTargetAtTime(0, end, o.release || 0.05);
    var stopAt = end + 0.5;
    o1.start(t); o2.start(t); o1.stop(stopAt); o2.stop(stopAt);
    if (lfo) lfo.stop(stopAt);
    return track({
      stop: function (now) {
        try {
          out.gain.cancelScheduledValues(now);
          out.gain.setTargetAtTime(0, now, 0.015);
          o1.stop(now + 0.12); o2.stop(now + 0.12); if (lfo) lfo.stop(now + 0.12);
        } catch (e) { /* zaten durmuş */ }
      }
    }, stopAt);
  }

  function piano(midi, t, dur, vel, o) {
    o = o || {};
    var c = ctx, f = A.freq(midi);
    var out = c.createGain(); out.gain.value = 0;
    var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(6000, 900 + f * 4); lp.Q.value = 0.3;
    var o1 = c.createOscillator(); o1.type = 'triangle'; o1.frequency.value = f;
    var o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2;
    var g2 = c.createGain(); g2.gain.value = 0.22;
    o1.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(out);
    out.connect(master); out.connect(verbIn);
    var peak = 0.12 * (vel == null ? 0.6 : vel);
    var decay = o.decay || 0.45;
    var end = t + Math.max(0.15, dur);
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(peak, t + 0.006);
    out.gain.setTargetAtTime(peak * 0.25, t + 0.01, decay);
    out.gain.setTargetAtTime(0, end, 0.08);
    var stopAt = end + 0.5;
    o1.start(t); o2.start(t); o1.stop(stopAt); o2.stop(stopAt);
    return track({
      stop: function (now) {
        try { out.gain.cancelScheduledValues(now); out.gain.setTargetAtTime(0, now, 0.015); o1.stop(now + 0.1); o2.stop(now + 0.1); } catch (e) { /* yok say */ }
      }
    }, stopAt);
  }

  function pluck(midi, t, dur, vel) {
    return piano(midi, t, Math.min(dur, 0.6), (vel == null ? 0.8 : vel) * 1.3, { decay: 0.12 });
  }

  function click(t, level) {
    var c = ctx;
    var f = level === 2 ? 1650 : level === 1 ? 1100 : 820;
    var o = c.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.04);
    var g = c.createGain();
    var pk = level === 2 ? 0.55 : level === 1 ? 0.38 : 0.16;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(pk, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + 0.08);
  }
  A.click = function (level) { A.ctx(); click(ctx.currentTime + 0.01, level == null ? 1 : level); };

  function voiceFn(name) { return name === 'piano' ? piano : name === 'pluck' ? pluck : violin; }

  /* ---------- kolay çalma yardımcıları ---------- */
  A.playNote = function (midi, dur, timbre, vel) {
    A.ctx();
    return voiceFn(timbre)(midi, ctx.currentTime + 0.03, dur || 0.9, vel == null ? 0.85 : vel, {});
  };
  /** Uzun süren sabit ses (akort referansı). stop() ile durdurulur. */
  A.sustain = function (midi, timbre) {
    A.ctx();
    if (timbre === 'piano') return piano(midi, ctx.currentTime + 0.03, 6, 0.8, { decay: 3 });
    return violin(midi, ctx.currentTime + 0.03, 60, 0.75, { vibrato: false, attack: 0.12 });
  };
  A.playChord = function (midis, dur, timbre) {
    A.ctx();
    var t = ctx.currentTime + 0.03;
    return midis.map(function (m) { return voiceFn(timbre || 'piano')(m, t, dur || 1.4, 0.7, {}); });
  };
  /** notes: [{midi|null, beats}] ardışık çalar; bpm: dakikadaki vuruş */
  A.playSeq = function (notes, bpm, timbre) {
    var spb = 60 / (bpm || 90), t = 0, ev = [];
    notes.forEach(function (n) {
      var d = (n.beats || 1) * spb;
      if (n.midi != null) ev.push({ t: t, dur: d * 0.92, midi: n.midi, vel: 0.85, timbre: timbre || 'violin' });
      t += d;
    });
    return A.schedule(ev, { total: t });
  };

  /* ---------- ileri bakışlı zamanlayıcı ---------- */
  /**
   * events: [{t, dur, midi, vel, timbre, legato}] (saniye); opts.clicks: [{t, level}]
   * Dönüş: {start, total, elapsed(), stop()}
   */
  A.schedule = function (events, opts) {
    A.ctx();
    opts = opts || {};
    var start = ctx.currentTime + (opts.delay == null ? 0.15 : opts.delay);
    var ev = events.slice().sort(function (a, b) { return a.t - b.t; });
    var cl = (opts.clicks || []).slice().sort(function (a, b) { return a.t - b.t; });
    var total = opts.total != null ? opts.total : 0;
    ev.forEach(function (e) { total = Math.max(total, e.t + e.dur); });
    if (cl.length) total = Math.max(total, cl[cl.length - 1].t + 0.1);
    var i = 0, j = 0, stopped = false, voices = [];
    function tick() {
      if (stopped) return;
      var horizon = ctx.currentTime + 0.35;
      while (i < ev.length && start + ev[i].t < horizon) {
        var e = ev[i++];
        if (e.midi != null) voices.push(voiceFn(e.timbre)(e.midi, start + e.t, e.dur, e.vel, e));
      }
      while (j < cl.length && start + cl[j].t < horizon) { click(start + cl[j].t, cl[j].level); j++; }
      if (i >= ev.length && j >= cl.length && ctx.currentTime > start + total + 0.15) finish();
    }
    var timer = setInterval(tick, 40);
    function finish() {
      if (stopped) return;
      stopped = true; clearInterval(timer);
      if (opts.onEnd) opts.onEnd();
    }
    tick();
    return {
      start: start,
      total: total,
      elapsed: function () { return ctx.currentTime - start; },
      stop: function () {
        if (stopped) return;
        stopped = true; clearInterval(timer);
        var n = ctx.currentTime;
        voices.forEach(function (v) { v.stop(n); });
      },
      isDone: function () { return stopped; }
    };
  };

  /** abcjs setUpAudio() çıktısını saniyeli olaylara çevirir (qpm: dakikadaki dörtlük) */
  A.fromAbc = function (seq, qpm, opts) {
    opts = opts || {};
    var spw = 240 / qpm, out = [];
    (seq && seq.tracks ? seq.tracks : []).forEach(function (tr, ti) {
      if (ti === 0 && opts.melody === false) return;
      if (ti > 0 && opts.acc === false) return;
      tr.forEach(function (e) {
        if (e.cmd !== 'note') return;
        var dur = e.duration * spw, legato = e.gap < 0;
        if (ti === 0) {
          out.push({
            t: e.start * spw, midi: e.pitch, track: 0, legato: legato,
            dur: legato ? dur + 0.02 : Math.max(0.06, dur * 0.93 - 0.01),
            vel: Math.min(1, (e.volume || 90) / 110), timbre: opts.timbre || 'violin'
          });
        } else {
          out.push({ t: e.start * spw, midi: e.pitch, track: ti, dur: dur * 1.6, vel: 0.5 * (e.volume || 60) / 64, timbre: 'piano' });
        }
      });
    });
    return out;
  };

  /* ---------- metronom ---------- */
  A.metronome = (function () {
    var m = { bpm: 80, beats: 4, sub: 1, accent: true, running: false, onTick: null };
    var next = 0, n = 0, timer = 0;
    function sched() {
      var c = ctx;
      while (next < c.currentTime + 0.15) {
        var perBar = Math.max(1, m.beats) * m.sub, pos = n % perBar, isBeat = pos % m.sub === 0;
        var level = m.accent && pos === 0 && m.beats > 1 ? 2 : isBeat ? 1 : 0;
        click(next, level);
        (function (t, beat, sub) {
          var delay = Math.max(0, (t - c.currentTime) * 1000);
          setTimeout(function () { if (m.running && m.onTick) m.onTick(beat, sub); }, delay);
        })(next, Math.floor(pos / m.sub), pos % m.sub);
        next += 60 / m.bpm / m.sub;
        n++;
      }
    }
    m.start = function () {
      A.ctx();
      if (m.running) return;
      m.running = true; next = ctx.currentTime + 0.08; n = 0;
      timer = setInterval(sched, 25); sched();
    };
    m.stop = function () { m.running = false; clearInterval(timer); };
    m.toggle = function () { if (m.running) m.stop(); else m.start(); return m.running; };
    return m;
  })();
})();
