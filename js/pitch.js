/* Keman Yolculuğu — mikrofon, perde (frekans) algılama (McLeod yöntemi) ve ses kaydı */
(function () {
  'use strict';
  var KY = window.KY;
  var P = (KY.pitch = {});
  var stream = null, src = null, analyser = null, buf = null, nsdf = null, raf = 0;
  var subs = new Set(), holds = 0, starting = null;

  P.gate = 0.006; // bunun altındaki ses seviyesi "sessizlik" sayılır

  P.supported = function () {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && KY.audio.supported();
  };
  P.active = function () { return !!stream; };
  P.getStream = function () { return stream; };

  function makeError(name) {
    var inPreview = !!(window.claude && typeof window.claude.use === 'function');
    var msg;
    if (inPreview) msg = 'claude.ai önizlemesinde mikrofon kullanılamıyor. Akort aleti ve Çal-Kontrol için uygulamayı kendi adresinden (GitHub Pages) aç.';
    else if (name === 'NotAllowedError' || name === 'SecurityError' || name === 'PermissionDeniedError') msg = 'Mikrofon izni verilmedi. Adres çubuğundaki mikrofon/kilit simgesinden bu siteye izin verip tekrar dene.';
    else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') msg = 'Mikrofon bulunamadı. Bilgisayarında çalışan bir mikrofon olduğundan emin ol.';
    else if (name === 'unsupported') msg = 'Bu tarayıcı mikrofonu desteklemiyor. Safari veya Chrome’un güncel sürümünü kullan; sayfayı https adresinden aç.';
    else msg = 'Mikrofon açılamadı. Başka bir uygulama mikrofonu kullanıyor olabilir; kapatıp tekrar dene.';
    var e = new Error(msg); e.code = name || 'unknown';
    return e;
  }

  P.start = function () {
    if (stream) return Promise.resolve(true);
    if (starting) return starting;
    if (!P.supported()) return Promise.reject(makeError('unsupported'));
    var ctx = KY.audio.ctx();
    KY.audio.session('play-and-record');
    starting = navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
    }).then(function (s) {
      stream = s;
      src = ctx.createMediaStreamSource(s);
      analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      src.connect(analyser);
      buf = new Float32Array(analyser.fftSize);
      nsdf = new Float32Array(analyser.fftSize);
      starting = null;
      if (!raf) loop();
      return true;
    }).catch(function (e) {
      starting = null;
      KY.audio.session('playback');
      throw makeError(e && e.name);
    });
    return starting;
  };

  P.stop = function () {
    cancelAnimationFrame(raf); raf = 0;
    if (src) { try { src.disconnect(); } catch (e) { /* yok say */ } }
    src = null; analyser = null;
    if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); KY.audio.session('playback'); }
    stream = null;
  };
  function maybeStop() { if (!subs.size && holds <= 0) P.stop(); }

  /** fn({freq, clarity, rms, t}) her karede çağrılır. Dönüş: aboneliği bitiren fonksiyon */
  P.subscribe = function (fn) {
    subs.add(fn);
    return function () { subs.delete(fn); maybeStop(); };
  };
  P.hold = function () { holds++; };
  P.release = function () { holds = Math.max(0, holds - 1); maybeStop(); };

  function loop() {
    raf = requestAnimationFrame(loop);
    if (!analyser) return;
    analyser.getFloatTimeDomainData(buf);
    var rms = 0;
    for (var i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / buf.length);
    var freq = -1, clarity = 0;
    if (rms > P.gate) {
      var r = mpm(buf, KY.audio.ctx().sampleRate);
      freq = r[0]; clarity = r[1];
    }
    var ev = { freq: freq, clarity: clarity, rms: rms, t: performance.now() };
    subs.forEach(function (f) { try { f(ev); } catch (e) { console.error(e); } });
  }

  /* McLeod Pitch Method (NSDF + anahtar tepe noktaları) */
  function mpm(all, sr) {
    var win = sr > 50000 ? 2048 : 1024;
    var x = all.length > win ? all.subarray(all.length - win) : all;
    var W = x.length;
    var maxTau = Math.min(Math.floor(sr / 150), W >> 1);
    var minTau = Math.max(2, Math.floor(sr / 2600));
    for (var tau = 0; tau <= maxTau; tau++) {
      var acf = 0, m = 0, lim = W - tau;
      for (var j = 0; j < lim; j++) { var a = x[j], b = x[j + tau]; acf += a * b; m += a * a + b * b; }
      nsdf[tau] = m > 0 ? (2 * acf) / m : 0;
    }
    var pos = 0;
    while (pos < maxTau && nsdf[pos] > 0) pos++;
    var maxima = [], curPos = -1, curVal = -1, best = 0;
    for (; pos < maxTau; pos++) {
      var v = nsdf[pos];
      if (v > 0) { if (v > curVal) { curVal = v; curPos = pos; } }
      else if (curPos >= 0) {
        if (curPos >= minTau) { maxima.push(curPos); if (curVal > best) best = curVal; }
        curPos = -1; curVal = -1;
      }
    }
    if (curPos >= minTau) { maxima.push(curPos); if (curVal > best) best = curVal; }
    if (!maxima.length || best < 0.5) return [-1, best];
    var thr = 0.9 * best, chosen = maxima[0];
    for (var k = 0; k < maxima.length; k++) { if (nsdf[maxima[k]] >= thr) { chosen = maxima[k]; break; } }
    var a1 = nsdf[chosen - 1], b1 = nsdf[chosen], c1 = nsdf[chosen + 1];
    if (a1 == null) a1 = b1;
    if (c1 == null) c1 = b1;
    var den = a1 - 2 * b1 + c1, shift = den ? (0.5 * (a1 - c1)) / den : 0;
    if (Math.abs(shift) > 1) shift = 0;
    return [sr / (chosen + shift), b1];
  }

  /* ---------- nota yardımcıları ---------- */
  P.midiOf = function (freq) { return 69 + 12 * Math.log2(freq / KY.audio.a4()); };
  P.nearest = function (freq) {
    var m = P.midiOf(freq), n = Math.round(m);
    return { midi: n, cents: (m - n) * 100, exact: m };
  };
  /** Son n değerin ortancası (titremeyi azaltır) */
  P.smoother = function (n) {
    var arr = [];
    return function (v) {
      if (v == null) { arr = []; return null; }
      arr.push(v); if (arr.length > n) arr.shift();
      var s = arr.slice().sort(function (a, b) { return a - b; });
      return s[Math.floor(s.length / 2)];
    };
  };

  /* ---------- ses kaydı ---------- */
  P.recorder = function () {
    var rec = null, chunks = [];
    return {
      start: function () {
        if (!window.MediaRecorder) return Promise.reject(new Error('Bu tarayıcı ses kaydını desteklemiyor.'));
        return P.start().then(function () {
          P.hold();
          chunks = [];
          var mime = '';
          ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg'].some(function (t) {
            if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) { mime = t; return true; }
            return false;
          });
          rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
          rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
          rec.start();
        });
      },
      stop: function () {
        return new Promise(function (res) {
          if (!rec) { res(null); return; }
          var r = rec;
          r.onstop = function () {
            var blob = new Blob(chunks, { type: r.mimeType || 'audio/webm' });
            rec = null;
            P.release();
            res(blob);
          };
          r.stop();
        });
      },
      active: function () { return !!rec; }
    };
  };
})();
