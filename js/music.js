/* Keman Yolculuğu — müzik bilgisi: nota adları, keman telleri ve parmaklar, ABC yardımcıları */
(function () {
  'use strict';
  var KY = window.KY;
  var M = (KY.music = {});

  M.SOLF = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
  M.LET = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  M.NAT = [0, 2, 4, 5, 7, 9, 11];
  // perde sınıfı -> [basamak, işaret] (kemanda en sık kullanılan yazılışlar)
  var PC = [[0, ''], [0, '♯'], [1, ''], [2, '♭'], [2, ''], [3, ''], [3, '♯'], [4, ''], [4, '♯'], [5, ''], [6, '♭'], [6, '']];

  function namingMode() { var p = KY.store && KY.store.get().profile; return (p && p.naming) || 'solfej'; }
  M.mode = namingMode;

  /** midi -> "Fa♯" (opt.octave: "Fa♯4", opt.mode: 'solfej' | 'harf') */
  M.name = function (midi, opt) {
    opt = opt || {};
    var pc = ((midi % 12) + 12) % 12, e = PC[pc];
    var nm = (opt.mode || namingMode()) === 'harf' ? M.LET[e[0]] : M.SOLF[e[0]];
    return nm + e[1] + (opt.octave ? Math.floor(midi / 12) - 1 : '');
  };
  /** midi -> harf adı: "F♯" ya da "F♯4" */
  M.letter = function (midi, octave) {
    var pc = ((midi % 12) + 12) % 12, e = PC[pc];
    return M.LET[e[0]] + e[1] + (octave ? Math.floor(midi / 12) - 1 : '');
  };
  M.both = function (midi, octave) {
    var pc = ((midi % 12) + 12) % 12, e = PC[pc], o = octave ? Math.floor(midi / 12) - 1 : '';
    return M.SOLF[e[0]] + e[1] + o + ' · ' + M.LET[e[0]] + e[1] + o;
  };
  /** abcjs dizek konumu (Do4 = 0) ve midi'den yazılışa uygun ad */
  M.spell = function (pos, midi, mode) {
    var step = ((pos % 7) + 7) % 7, oct = Math.floor(pos / 7) + 4;
    var nat = 12 * (oct + 1) + M.NAT[step], diff = midi - nat;
    var acc = diff === 1 ? '♯' : diff === -1 ? '♭' : diff === 2 ? 'x' : diff === -2 ? '♭♭' : '';
    return ((mode || namingMode()) === 'harf' ? M.LET[step] : M.SOLF[step]) + acc;
  };

  /* ---------- keman telleri ve 1. pozisyon ---------- */
  M.STRINGS = [
    { name: 'Sol', letter: 'G', midi: 55, hz: 196.0 },
    { name: 'Re', letter: 'D', midi: 62, hz: 293.7 },
    { name: 'La', letter: 'A', midi: 69, hz: 440.0 },
    { name: 'Mi', letter: 'E', midi: 76, hz: 659.3 }
  ];
  var FINGER_DESC = ['boş tel', '1. parmak (alçak)', '1. parmak', '2. parmak (alçak)', '2. parmak (yüksek)', '3. parmak', '3. parmak (yüksek)', '4. parmak', '4. parmak (uzatarak)'];
  /** Birinci pozisyonda tel ve parmak. prefer4: boş tel yerine alttaki telde 4. parmak */
  M.pos1 = function (midi, prefer4) {
    if (midi < 55 || midi > 84) return null;
    var s = 3;
    while (s > 0 && midi < M.STRINGS[s].midi) s--;
    var semis = midi - M.STRINGS[s].midi;
    if (prefer4 && semis === 0 && s > 0) { s--; semis = midi - M.STRINGS[s].midi; }
    if (semis > 8) return null;
    var finger = semis === 0 ? 0 : semis <= 2 ? 1 : semis <= 4 ? 2 : semis <= 6 ? 3 : 4;
    return { string: s, stringName: M.STRINGS[s].name, finger: finger, semis: semis, desc: FINGER_DESC[semis] };
  };
  M.fingerText = function (midi) {
    var p = M.pos1(midi);
    if (!p) return 'birinci pozisyonun dışında';
    return p.stringName + ' teli · ' + p.desc;
  };

  /* ---------- ABC yardımcıları ---------- */
  M.abcTempo = function (abc) {
    var m = /Q:\s*(?:"[^"]*"\s*)?1\/4\s*=\s*(\d+)/.exec(abc || '');
    return m ? +m[1] : null;
  };
  M.abcMeter = function (abc) {
    var m = /M:\s*(\d+)\/(\d+)/.exec(abc || '');
    if (m) return { num: +m[1], den: +m[2] };
    if (/M:\s*C\|/.test(abc || '')) return { num: 2, den: 2 };
    return { num: 4, den: 4 };
  };

  // notanın başlangıcında (boşluk, bağ parantezi, akor/açıklama, süsleme) sonrasına yerleştirme noktası
  function insertPos(abc, start, end) {
    var i = start;
    while (i < end) {
      var ch = abc[i];
      if (ch === ' ' || ch === '\t' || ch === '(' || ch === '.' || ch === '~') { i++; continue; }
      if (ch === '"') { var q = abc.indexOf('"', i + 1); if (q < 0 || q >= end) return -1; i = q + 1; continue; }
      if (ch === '!') { var q2 = abc.indexOf('!', i + 1); if (q2 < 0 || q2 >= end) return -1; i = q2 + 1; continue; }
      break;
    }
    return i < end ? i : -1;
  }

  /** ABC metnine nota adları (altta) ve parmak numaraları (üstte) ekler */
  M.decorate = function (abc, opt) {
    opt = opt || {};
    if ((!opt.names && !opt.fingers) || !window.ABCJS) return abc;
    var tune;
    try { tune = window.ABCJS.parseOnly(abc)[0]; tune.setUpAudio({}); } catch (e) { return abc; }
    var ins = [];
    (tune.lines || []).forEach(function (line) {
      (line.staff || []).forEach(function (st) {
        (st.voices || []).forEach(function (v) {
          v.forEach(function (el) {
            if (el.el_type !== 'note' || el.rest || !el.pitches || !el.pitches.length) return;
            if (!el.midiPitches || !el.midiPitches.length) return; // bağla uzatılan ikinci nota
            var midi = el.midiPitches[0].pitch, pos = el.pitches[0].pitch;
            var at = insertPos(abc, el.startChar, el.endChar);
            if (at < 0) return;
            var s = '';
            if (opt.names) s += '"_' + M.spell(pos, midi, opt.mode) + '"';
            var explicitFinger = /![0-5]!/.test(abc.slice(el.startChar, at));
            if (opt.fingers && !explicitFinger) { var f = M.pos1(midi); if (f) s += '!' + f.finger + '!'; }
            if (s) ins.push({ at: at, s: s });
          });
        });
      });
    });
    ins.sort(function (a, b) { return b.at - a.at; });
    ins.forEach(function (x) { abc = abc.slice(0, x.at) + x.s + abc.slice(x.at); });
    return abc;
  };

  /* ---------- tonlar ve üretilen ezgiler ---------- */
  M.KEYS = {
    C: { id: 'C', name: 'Do majör', abc: 'C', acc: {}, tonic: 0 },
    G: { id: 'G', name: 'Sol majör', abc: 'G', acc: { 3: 1 }, tonic: 4 },
    D: { id: 'D', name: 'Re majör', abc: 'D', acc: { 3: 1, 0: 1 }, tonic: 1 },
    A: { id: 'A', name: 'La majör', abc: 'A', acc: { 3: 1, 0: 1, 4: 1 }, tonic: 5 },
    F: { id: 'F', name: 'Fa majör', abc: 'F', acc: { 6: -1 }, tonic: 3 }
  };
  /** diatonik indeks (Do4 = 0) -> ABC harfi */
  M.abcNote = function (d) {
    var step = ((d % 7) + 7) % 7, oct = Math.floor(d / 7) + 4, L = M.LET[step];
    if (oct <= 4) return L + new Array(4 - oct + 1).join(',');
    return L.toLowerCase() + new Array(oct - 5 + 1).join("'");
  };
  M.midiOfDia = function (d, keyId) {
    var step = ((d % 7) + 7) % 7, oct = Math.floor(d / 7) + 4;
    var acc = (M.KEYS[keyId] && M.KEYS[keyId].acc[step]) || 0;
    return 12 * (oct + 1) + M.NAT[step] + acc;
  };

  /* ---------- tempo terimleri ---------- */
  M.TEMPI = [
    { name: 'Largo', tr: 'çok ağır, geniş', min: 40, bpm: 50 },
    { name: 'Adagio', tr: 'ağır', min: 60, bpm: 66 },
    { name: 'Andante', tr: 'yürür gibi', min: 76, bpm: 88 },
    { name: 'Moderato', tr: 'orta hızda', min: 100, bpm: 108 },
    { name: 'Allegretto', tr: 'biraz hızlı', min: 116, bpm: 120 },
    { name: 'Allegro', tr: 'hızlı ve neşeli', min: 130, bpm: 144 },
    { name: 'Presto', tr: 'çok hızlı', min: 168, bpm: 184 }
  ];
  M.tempoName = function (bpm) {
    for (var i = M.TEMPI.length - 1; i >= 0; i--) if (bpm >= M.TEMPI[i].min) return M.TEMPI[i];
    return M.TEMPI[0];
  };

  M.INTERVALS = [
    { semi: 2, name: 'Büyük ikili (2’li)' },
    { semi: 4, name: 'Büyük üçlü (3’lü)' },
    { semi: 5, name: 'Tam dörtlü (4’lü)' },
    { semi: 7, name: 'Tam beşli (5’li)' },
    { semi: 9, name: 'Büyük altılı (6’lı)' },
    { semi: 11, name: 'Büyük yedili (7’li)' },
    { semi: 12, name: 'Tam sekizli (oktav)' }
  ];
})();
