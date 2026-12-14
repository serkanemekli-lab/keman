/* Keman Yolculuğu — test motoru (çoktan seçmeli, doğru/yanlış, nota okuma, dinleme soruları) */
(function () {
  'use strict';
  var KY = window.KY, U = KY.U, M = KY.music, A = KY.audio;
  var h = U.h;
  var NAT_PC = [0, 2, 4, 5, 7, 9, 11];

  function diaOf(midi) {
    var step = NAT_PC.indexOf(((midi % 12) + 12) % 12);
    return (Math.floor(midi / 12) - 1 - 4) * 7 + step;
  }
  function noteAbc(midi, acc) {
    var d = diaOf(midi - (acc || 0));
    var pre = acc === 1 ? '^' : acc === -1 ? '_' : '';
    return 'X:1\nL:1/1\nK:C\n' + pre + M.abcNote(d) + '|]';
  }
  function finalize(q, correct, wrongs) {
    var opts = U.shuffle([correct].concat(U.shuffle(wrongs).slice(0, 3)));
    q.opts = opts; q.a = opts.indexOf(correct);
    return q;
  }

  /* ---------- soru üreticiler ---------- */
  var GEN = {
    /** Dizekteki notanın adı. q.min/q.max: midi aralığı */
    note: function (g) {
      var pool = [];
      for (var m = g.min || 64; m <= (g.max || 77); m++) if (NAT_PC.indexOf(m % 12) >= 0) pool.push(m);
      var midi = U.pick(pool), step = NAT_PC.indexOf(midi % 12);
      var correct = M.SOLF[step];
      return finalize({ q: g.q || 'Bu notanın adı ne?', abc: noteAbc(midi), cat: 'nota', ex: correct + ' — ' + M.fingerText(midi) + '.', play: midi },
        correct, M.SOLF.filter(function (n) { return n !== correct; }));
    },
    /** Notayı birinci pozisyonda nerede çalarsın? */
    pos: function (g) {
      var pool = (g.pool || [55, 57, 59, 60, 62, 64, 66, 67, 69, 71, 73, 74, 76, 78, 80, 81, 83]);
      var midi = U.pick(pool), p = M.pos1(midi);
      var label = function (s, f) { return M.STRINGS[s].name + ' teli · ' + (f === 0 ? 'boş tel' : f + '. parmak'); };
      var correct = label(p.string, p.finger);
      var sameString = [0, 1, 2, 3].filter(function (f) { return f !== p.finger; }).map(function (f) { return label(p.string, f); });
      var sameFinger = [0, 1, 2, 3].filter(function (s) { return s !== p.string; }).map(function (s) { return label(s, p.finger); });
      var wrongs = U.shuffle(sameString).slice(0, 2).concat(U.shuffle(sameFinger).slice(0, 1));
      var acc = [61, 66, 68, 73, 78, 80].indexOf(midi) >= 0 ? 1 : 0;
      var q = { q: g.q || 'Bu notayı birinci pozisyonda nerede çalarsın?', abc: noteAbc(midi, acc), cat: 'keman', ex: M.name(midi) + ': ' + M.fingerText(midi) + '.', play: midi };
      var opts = U.shuffle([correct].concat(wrongs));
      q.opts = opts; q.a = opts.indexOf(correct);
      return q;
    },
    /** Hangi boş tel çalıyor? */
    string: function () {
      var s = U.rand(4), st = M.STRINGS[s];
      return { q: 'Dinle: hangi boş tel çalıyor?', sound: { notes: [st.midi], dur: 1.6 }, opts: ['Sol', 'Re', 'La', 'Mi'], a: s, cat: 'kulak', ex: st.name + ' teli (' + st.letter + ').' };
    },
    /** İkinci ses daha tiz mi, daha pes mi? */
    hl: function () {
      var a = 62 + U.rand(15), diff = U.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 0]);
      var b = a + diff;
      var ans = diff > 0 ? 0 : diff < 0 ? 1 : 2;
      return { q: 'Dinle: ikinci ses birinciye göre nasıl?', sound: { seq: [a, b], beats: 1, bpm: 70 }, opts: ['Daha tiz (ince)', 'Daha pes (kalın)', 'Aynı ses'], a: ans, cat: 'kulak', ex: diff === 0 ? 'İki ses aynıydı.' : 'İkinci ses ' + (diff > 0 ? 'daha tiz' : 'daha pes') + 'ydi.' };
    },
    /** Aralığı tanı */
    interval: function () {
      var choices = [M.INTERVALS[1], M.INTERVALS[2], M.INTERVALS[3], M.INTERVALS[6], M.INTERVALS[0]];
      var it = U.pick(choices), base = U.pick([62, 64, 67, 69]);
      var correct = it.name;
      return finalize({ q: 'Dinle: bu iki ses arasındaki aralık hangisi?', sound: { seq: [base, base + it.semi], beats: 1, bpm: 66 }, cat: 'kulak', ex: correct + '.' + (it.semi === 7 ? ' Komşu boş teller arasındaki aralık budur.' : '') },
        correct, choices.map(function (c) { return c.name; }).filter(function (n) { return n !== correct; }));
    },
    /** Majör mü minör mü (neşeli/hüzünlü) */
    mode: function () {
      var root = U.pick([60, 62, 64, 65, 67]), minor = Math.random() < 0.5;
      var notes = [root, root + (minor ? 3 : 4), root + 7];
      return { q: 'Dinle: bu akor nasıl bir renkte?', sound: { chord: notes, arp: true }, opts: ['Majör (aydınlık, neşeli)', 'Minör (hüzünlü, karanlık)'], a: minor ? 1 : 0, cat: 'kulak', ex: minor ? 'Minör akordu: ortadaki ses yarım ses daha pes.' : 'Majör akordu.' };
    }
  };

  /** Soru listesini somut sorulara açar (üretilen soruları oluşturur) */
  KY.expandQuestions = function (list) {
    var out = [];
    (list || []).forEach(function (q) {
      var n = q.n || 1;
      for (var i = 0; i < n; i++) {
        if (q.type && GEN[q.type]) out.push(GEN[q.type](q));
        else if (q.type === 'tf') out.push({ q: q.q, opts: ['Doğru', 'Yanlış'], a: q.a ? 0 : 1, ex: q.ex, cat: q.cat, abc: q.abc });
        else {
          // şıkları karıştır (veride doğru cevap hep ilk sırada yazılı)
          var copy = Object.assign({}, q);
          if (copy.opts && copy.opts.length > 1 && !copy.keepOrder) {
            var right = copy.opts[copy.a];
            copy.opts = U.shuffle(copy.opts);
            copy.a = copy.opts.indexOf(right);
          }
          out.push(copy);
        }
      }
    });
    return out;
  };

  function playSound(snd) {
    A.ctx();
    if (snd.notes) { snd.notes.forEach(function (m) { A.playNote(m, snd.dur || 1.2, 'violin'); }); return; }
    if (snd.seq) { A.playSeq(snd.seq.map(function (m) { return { midi: m, beats: snd.beats || 1 }; }), snd.bpm || 72, 'violin'); return; }
    if (snd.chord) {
      if (snd.arp) A.playSeq(snd.chord.map(function (m) { return { midi: m, beats: 0.6 }; }), 90, 'piano');
      setTimeout(function () { A.playChord(snd.chord, 1.6, 'piano'); }, snd.arp ? 1300 : 0);
    }
  }

  /**
   * Test bileşeni.
   * o: { questions, title, count, passPct, onFinish(res), intro, startLabel, autoStart }
   * res: { correct, total, pct, answers: [{cat, ok}] }
   */
  KY.Quiz = function (o) {
    var root = h('div', { class: 'quiz' });
    var qs = [], i = 0, correct = 0, answers = [];

    function build() {
      var list = KY.expandQuestions(o.questions);
      if (o.shuffle !== false) list = U.shuffle(list);
      if (o.count) list = list.slice(0, o.count);
      return list;
    }
    function start() {
      qs = build(); i = 0; correct = 0; answers = [];
      A.ctx();
      show();
    }
    function intro() {
      U.clear(root).append(h('div', { class: 'quiz-intro' },
        h('div', { class: 'quiz-intro-text' },
          h('strong', null, o.title || 'Kısa test'),
          h('span', { class: 'muted' }, o.intro || (KY.expandQuestions(o.questions).length + ' soru · geçme notu %' + (o.passPct || 70)))),
        h('button', { class: 'btn btn-primary', type: 'button', onClick: start }, U.icon('play'), o.startLabel || 'Teste başla')));
    }
    function show() {
      var q = qs[i];
      U.clear(root);
      var head = h('div', { class: 'quiz-head' },
        h('span', { class: 'quiz-count' }, 'Soru ' + (i + 1) + ' / ' + qs.length),
        h('span', { class: 'quiz-bar' }, h('span', { style: { width: Math.round((i / qs.length) * 100) + '%' } })));
      var card = h('div', { class: 'quiz-card' });
      card.append(h('div', { class: 'quiz-q', html: q.q }));
      if (q.abc) card.append(KY.miniStaff(q.abc, { width: 150, scale: 1.25, cls: 'quiz-staff' }));
      if (q.sound) {
        card.append(h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onClick: function () { playSound(q.sound); } }, U.icon('volume'), 'Dinle'));
      }
      var optsWrap = h('div', { class: 'quiz-opts' + (q.opts.length > 4 ? ' many' : '') });
      var feedback = h('div', { class: 'quiz-feedback', 'aria-live': 'polite' });
      var buttons = q.opts.map(function (txt, k) {
        var b = h('button', { class: 'quiz-opt', type: 'button' }, txt);
        b.addEventListener('click', function () { answer(k, buttons, feedback, q); });
        optsWrap.append(b);
        return b;
      });
      card.append(optsWrap, feedback);
      root.append(head, card);
      if (q.sound && o.autoPlay !== false) setTimeout(function () { playSound(q.sound); }, 250);
    }
    function answer(k, buttons, feedback, q) {
      if (buttons[0].disabled) return;
      var ok = k === q.a;
      if (ok) correct++;
      answers.push({ cat: q.cat || 'genel', ok: ok });
      buttons.forEach(function (b, j) {
        b.disabled = true;
        if (j === q.a) b.classList.add('right');
        else if (j === k) b.classList.add('wrong');
      });
      U.clear(feedback);
      feedback.append(h('div', { class: 'quiz-verdict ' + (ok ? 'ok' : 'no') }, U.icon(ok ? 'check' : 'x'), ok ? U.pick(['Doğru!', 'Aferin!', 'Evet, doğru.', 'Süper!']) : 'Doğrusu: ' + q.opts[q.a]));
      if (q.ex) feedback.append(h('p', { class: 'quiz-ex', html: q.ex }));
      var row = h('div', { class: 'quiz-next' });
      if (q.play) row.append(h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onClick: function () { A.playNote(q.play, 1, 'violin'); } }, U.icon('volume'), 'Notayı dinle'));
      row.append(h('button', { class: 'btn btn-primary btn-sm', type: 'button', onClick: next }, i + 1 < qs.length ? 'Sonraki' : 'Sonucu gör', U.icon('right')));
      feedback.append(row);
      var nb = row.lastChild; setTimeout(function () { nb.focus(); }, 30);
    }
    function next() { i++; if (i < qs.length) show(); else finish(); }
    function finish() {
      var pct = U.pct(correct, qs.length), pass = pct >= (o.passPct || 70);
      U.clear(root).append(h('div', { class: 'quiz-done ' + (pass ? 'pass' : 'fail') },
        h('div', { class: 'quiz-score' }, h('span', { class: 'big' }, '%' + pct), h('span', null, correct + ' / ' + qs.length + ' doğru')),
        h('p', null, pass ? U.pick(['Çok güzel! Bu konuyu kavradın.', 'Harika iş! Devam.', 'Bravo, konu tamam.']) : 'Biraz daha tekrar iyi olur. Dersi bir daha gözden geçirip yeniden dene.'),
        h('div', { class: 'row' }, h('button', { class: 'btn btn-ghost', type: 'button', onClick: start }, U.icon('refresh'), 'Yeniden dene'))));
      if (o.onFinish) o.onFinish({ correct: correct, total: qs.length, pct: pct, pass: pass, answers: answers });
    }
    if (o.autoStart) start(); else intro();
    return root;
  };
})();
