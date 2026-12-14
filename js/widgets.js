/* Keman Yolculuğu — derslerdeki etkileşimli çizimler ve küçük araçlar */
(function () {
  'use strict';
  var KY = window.KY, U = KY.U, M = KY.music, A = KY.audio;
  var h = U.h, s = U.s;
  var W = (KY.widgets = {});
  var uid = 0;

  /* ================= Kemanın bölümleri ================= */
  var VIOLIN_PARTS = [
    { id: 'kafa', n: 'Kafa (salyangoz)', x: 150, y: 40, d: 'Kemanın tepesindeki kıvrımlı oyma. Ses üretmez, süstür. Kemanı çantadan çıkarırken buradan değil, sapından ve gövdesinden tut.' },
    { id: 'burgu', n: 'Burgular', x: 112, y: 84, d: 'Teller burguluk denen yuvadaki dört ahşap burguya sarılır. Burgu çevrilince telin gerginliği, dolayısıyla sesi değişir. Büyük akort ayarları burgularla yapılır.' },
    { id: 'ustesik', n: 'Üst eşik', x: 150, y: 152, d: 'Tellerin klavyeye çıktığı, üzerinde küçük oluklar olan çubuk. Telin titreşen boyu burada başlar.' },
    { id: 'sap', n: 'Sap', x: 150, y: 205, d: 'Sol elinin kavradığı bölüm. Birinci pozisyonda elin, üst eşiğe yakın durur. Sapı sıkmadan, başparmak ile işaret parmağının kökü arasında hafifçe tutarsın.' },
    { id: 'klavye', n: 'Klavye (parmaklık)', x: 150, y: 320, d: 'Abanoz ağacından parmaklık. Parmakların teli buraya bastırır. Gitardaki gibi perde (ayırıcı tel) yoktur; doğru yeri kulağınla bulursun.' },
    { id: 'govde', n: 'Gövde', x: 72, y: 330, d: 'Üst kapak genellikle ladin, yanlar ve alt kapak akçaağaçtır. İçi boş gövde, telin titreşimini büyüten bir ses kutusudur.' },
    { id: 'fdelik', n: 'f delikleri', x: 106, y: 470, d: 'Gövdedeki f biçimli iki delik. Sesin gövdeden dışarı çıkmasına yardım eder; ruh da bu delikten görünür.' },
    { id: 'esik', n: 'Eşik (köprü)', x: 150, y: 479, d: 'Telleri taşıyan ince ahşap parça. Titreşimi gövdeye iletir. Yapıştırılmaz, tellerin baskısıyla durur. Kuyruk tarafındaki yüzü kapağa dik olmalı.' },
    { id: 'teller', n: 'Teller', x: 150, y: 532, d: 'Kalından inceye: Sol, Re, La, Mi. Sol en kalın ve en pes; Mi en ince ve en tiz teldir.' },
    { id: 'ruh', n: 'Ruh (ses direği)', x: 176, y: 500, d: 'Gövdenin içinde, eşiğin Mi teli ayağının biraz arkasında duran küçük çubuk. Üst ve alt kapak arasında titreşimi taşır. Yapıştırılmaz. Düşerse kemanı çalma, gerginliği azaltıp bir keman yapımcısına (lütiye) götür.' },
    { id: 'ince', n: 'İnce akort vidaları', x: 150, y: 588, d: 'Kuyruk takozundaki küçük vidalar. Saat yönünde çevirince ses tizleşir, ters yöne çevirince pesleşir. Küçük akort ayarları için.' },
    { id: 'kuyruk', n: 'Kuyruk takozu', x: 150, y: 630, d: 'Tellerin alt uçlarının bağlandığı parça.' },
    { id: 'cene', n: 'Çenelik', x: 92, y: 662, d: 'Çenenin sol yanını koyduğun yer. Kemanı çene ile kenetlemezsin; başının doğal ağırlığını bırakırsın.' },
    { id: 'dugme', n: 'Alt düğme', x: 150, y: 694, d: 'Kuyruk takozunun bağlandığı düğme (saplama).' }
  ];

  W.violinParts = function () {
    var id = 'kyv' + (++uid);
    var svg = s('svg', { viewBox: '0 0 300 720', class: 'diagram violin-svg', role: 'img', 'aria-label': 'Kemanın bölümleri' });
    var defs = s('defs', null,
      s('linearGradient', { id: id + 'w', x1: '0', y1: '0', x2: '1', y2: '1' },
        s('stop', { offset: '0', 'stop-color': '#d58a3c' }),
        s('stop', { offset: '0.55', 'stop-color': '#a9561e' }),
        s('stop', { offset: '1', 'stop-color': '#6e3210' })),
      s('linearGradient', { id: id + 'e', x1: '0', y1: '0', x2: '1', y2: '0' },
        s('stop', { offset: '0', 'stop-color': '#2a2522' }),
        s('stop', { offset: '0.5', 'stop-color': '#3b3430' }),
        s('stop', { offset: '1', 'stop-color': '#211d1a' })));
    svg.append(defs);
    var body = 'M150,245 C200,245 250,275 250,335 C250,375 240,395 222,405 C208,415 200,435 205,460 C208,480 218,492 232,500 C258,515 272,545 270,590 C268,650 215,690 150,690 C85,690 32,650 30,590 C28,545 42,515 68,500 C82,492 92,480 95,460 C100,435 92,415 78,405 C60,395 50,375 50,335 C50,275 100,245 150,245 Z';
    var g = s('g', { class: 'violin-art' });
    g.append(
      s('path', { d: body, fill: 'url(#' + id + 'w)', stroke: '#4a210a', 'stroke-width': '2', 'data-part': 'govde' }),
      s('path', { d: body, fill: 'none', stroke: '#3a1a08', 'stroke-width': '1.2', opacity: '0.6', transform: 'translate(150 467) scale(0.95) translate(-150 -467)' }),
      // f delikleri
      s('path', { d: 'M112,432 C98,452 122,482 104,516', fill: 'none', stroke: '#2b1406', 'stroke-width': '4.5', 'stroke-linecap': 'round', 'data-part': 'fdelik' }),
      s('path', { d: 'M188,432 C202,452 178,482 196,516', fill: 'none', stroke: '#2b1406', 'stroke-width': '4.5', 'stroke-linecap': 'round', 'data-part': 'fdelik' }),
      s('circle', { cx: '112', cy: '431', r: '4', fill: '#2b1406' }), s('circle', { cx: '104', cy: '517', r: '4', fill: '#2b1406' }),
      s('circle', { cx: '188', cy: '431', r: '4', fill: '#2b1406' }), s('circle', { cx: '196', cy: '517', r: '4', fill: '#2b1406' }),
      // ruh (içeride, kesikli)
      s('circle', { cx: '176', cy: '497', r: '5', fill: 'none', stroke: '#f3e2c4', 'stroke-width': '1.6', 'stroke-dasharray': '2.5 2', 'data-part': 'ruh' }),
      // çenelik
      s('ellipse', { cx: '92', cy: '662', rx: '40', ry: '22', fill: '#2a2320', 'data-part': 'cene' }),
      // kuyruk takozu
      s('path', { d: 'M134,562 L166,562 L176,650 Q150,668 124,650 Z', fill: '#241f1c', 'data-part': 'kuyruk' }),
      // sap + klavye
      s('path', { d: 'M140,150 L160,150 L163,250 L137,250 Z', fill: '#9a4d19' }),
      s('path', { d: 'M138,154 L162,154 L173,432 L127,432 Z', fill: 'url(#' + id + 'e)', 'data-part': 'klavye' }),
      // üst eşik
      s('rect', { x: '137', y: '148', width: '26', height: '6', rx: '1.5', fill: '#e9dcc4', 'data-part': 'ustesik' }),
      // burguluk ve burgular
      s('path', { d: 'M137,60 Q150,54 163,60 L161,148 L139,148 Z', fill: '#8e4516', stroke: '#4a210a', 'stroke-width': '1.5' }),
      s('rect', { x: '108', y: '78', width: '32', height: '9', rx: '4', fill: '#2a2320', 'data-part': 'burgu' }),
      s('rect', { x: '160', y: '97', width: '32', height: '9', rx: '4', fill: '#2a2320', 'data-part': 'burgu' }),
      s('rect', { x: '108', y: '114', width: '32', height: '9', rx: '4', fill: '#2a2320', 'data-part': 'burgu' }),
      s('rect', { x: '160', y: '131', width: '32', height: '9', rx: '4', fill: '#2a2320', 'data-part': 'burgu' }),
      s('ellipse', { cx: '106', cy: '82.5', rx: '7', ry: '10', fill: '#2a2320' }), s('ellipse', { cx: '194', cy: '101.5', rx: '7', ry: '10', fill: '#2a2320' }),
      s('ellipse', { cx: '106', cy: '118.5', rx: '7', ry: '10', fill: '#2a2320' }), s('ellipse', { cx: '194', cy: '135.5', rx: '7', ry: '10', fill: '#2a2320' }),
      // salyangoz
      s('ellipse', { cx: '150', cy: '38', rx: '22', ry: '26', fill: '#9a4d19', stroke: '#4a210a', 'stroke-width': '1.5', 'data-part': 'kafa' }),
      s('path', { d: 'M150,38 m-5,0 a5,5 0 1,0 10,0 a9,9 0 1,0 -18,0 a13,13 0 1,0 26,0', fill: 'none', stroke: '#4a210a', 'stroke-width': '2' }),
      // eşik
      s('path', { d: 'M116,487 L184,487 L179,471 Q150,461 121,471 Z', fill: '#efdcb8', stroke: '#8c6a3c', 'stroke-width': '1', 'data-part': 'esik' }),
      // teller
      s('g', { stroke: '#e8e2d8', 'stroke-width': '1.3', 'data-part': 'teller' },
        s('line', { x1: '141.5', y1: '151', x2: '137', y2: '578' }), s('line', { x1: '147.2', y1: '151', x2: '145.6', y2: '578' }),
        s('line', { x1: '152.8', y1: '151', x2: '154.4', y2: '578' }), s('line', { x1: '158.5', y1: '151', x2: '163', y2: '578' })),
      // ince akort vidaları
      s('g', { fill: '#c9c4bb', stroke: '#6d6861', 'stroke-width': '0.8', 'data-part': 'ince' },
        s('circle', { cx: '137', cy: '586', r: '3.6' }), s('circle', { cx: '145.6', cy: '586', r: '3.6' }),
        s('circle', { cx: '154.4', cy: '586', r: '3.6' }), s('circle', { cx: '163', cy: '586', r: '3.6' })),
      s('circle', { cx: '150', cy: '692', r: '5', fill: '#2a2320', 'data-part': 'dugme' })
    );
    svg.append(g);

    var info = h('div', { class: 'parts-info', 'aria-live': 'polite' }, h('p', { class: 'muted' }, 'Numaralara ya da listedeki adlara dokun.'));
    var list = h('ol', { class: 'parts-list' });
    var hot = s('g', { class: 'hotspots' });
    var btns = {};
    function select(p) {
      U.$$('.hs', svg).forEach(function (c) { c.classList.toggle('on', c.dataset.id === p.id); });
      Object.keys(btns).forEach(function (k) { btns[k].classList.toggle('on', k === p.id); });
      U.clear(info).append(h('h4', null, p.n), h('p', null, p.d));
    }
    VIOLIN_PARTS.forEach(function (p, i) {
      var c = s('g', { class: 'hs', 'data-id': p.id, transform: 'translate(' + p.x + ' ' + p.y + ')', tabindex: '0', role: 'button', 'aria-label': p.n });
      c.append(s('circle', { r: '11' }), s('text', { 'text-anchor': 'middle', dy: '4' }, String(i + 1)));
      c.addEventListener('click', function () { select(p); });
      c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(p); } });
      hot.append(c);
      var b = h('button', { type: 'button', class: 'part-btn', onClick: function () { select(p); } }, h('span', { class: 'num' }, String(i + 1)), p.n);
      btns[p.id] = b;
      list.append(h('li', null, b));
    });
    svg.append(hot);
    return h('div', { class: 'widget parts' }, h('div', { class: 'parts-figure' }, svg), h('div', { class: 'parts-side' }, info, list));
  };

  /* ================= Yayın bölümleri ================= */
  var BOW_PARTS = [
    { id: 'uc', n: 'Uç', x: 724, y: 34, d: 'Yayın ince ucu. “Yukarı yay” (V) uçtan topuğa doğru çekilir; aşağı yay uca doğru gider.' },
    { id: 'cubuk', n: 'Yay çubuğu (sap)', x: 420, y: 40, d: 'Pernambuk ağacı ya da karbon elyaftan yapılır. Hafif içe doğru kavislidir; bu kavis yayın esnekliğini sağlar.' },
    { id: 'kil', n: 'Kıl', x: 470, y: 68, d: 'At kılından yapılır (yaklaşık 150–200 tel). Tele sürtünerek titreştirir. Parmakla dokunma: yağlanan kıl ses vermez.' },
    { id: 'sargi', n: 'Sargı', x: 150, y: 46, d: 'Çubuğun topuğa yakın, deri ve tel sarılı bölümü. İşaret parmağın ve başparmağın bu civarda durur.' },
    { id: 'topuk', n: 'Topuk (kurbağa)', x: 74, y: 70, d: 'Kılın gerildiği abanoz parça. Başparmağın topuk ile çubuğun birleştiği yere, orta parmağın karşısına gelir.' },
    { id: 'vida', n: 'Vida', x: 26, y: 42, d: 'Kılı germek için çevrilir. Çalmadan önce saat yönünde gerersin; çubukla kıl arasında yaklaşık bir kalem kalınlığı boşluk kalsın. Çaldıktan sonra mutlaka gevşet.' }
  ];
  W.bowParts = function () {
    var svg = s('svg', { viewBox: '0 0 760 110', class: 'diagram bow-svg', role: 'img', 'aria-label': 'Yayın bölümleri' });
    svg.append(
      s('path', { d: 'M110,84 L716,46', stroke: '#efe6d6', 'stroke-width': '5', 'stroke-linecap': 'round', 'data-part': 'kil' }),
      s('path', { d: 'M38,42 Q400,70 724,28', fill: 'none', stroke: '#8c4517', 'stroke-width': '7', 'stroke-linecap': 'round' }),
      s('path', { d: 'M112,50 Q150,55 192,58', fill: 'none', stroke: '#b9b2a6', 'stroke-width': '11', 'stroke-linecap': 'round' }),
      s('path', { d: 'M712,24 L734,26 L728,50 L712,48 Z', fill: '#ece4d4', stroke: '#6e6150', 'stroke-width': '1' }),
      s('path', { d: 'M44,46 L108,50 L112,90 L58,92 Q46,80 44,60 Z', fill: '#26211e' }),
      s('circle', { cx: '80', cy: '70', r: '6', fill: '#e8e0f0', opacity: '0.85' }),
      s('rect', { x: '14', y: '34', width: '26', height: '16', rx: '4', fill: '#bfb7a8', stroke: '#6e6150', 'stroke-width': '1' })
    );
    var info = h('div', { class: 'parts-info', 'aria-live': 'polite' }, h('p', { class: 'muted' }, 'Numaralara ya da adlara dokun.'));
    var list = h('ol', { class: 'parts-list inline' });
    var btns = {};
    function select(p) {
      U.$$('.hs', svg).forEach(function (c) { c.classList.toggle('on', c.dataset.id === p.id); });
      Object.keys(btns).forEach(function (k) { btns[k].classList.toggle('on', k === p.id); });
      U.clear(info).append(h('h4', null, p.n), h('p', null, p.d));
    }
    BOW_PARTS.forEach(function (p, i) {
      var c = s('g', { class: 'hs', 'data-id': p.id, transform: 'translate(' + p.x + ' ' + p.y + ')', tabindex: '0', role: 'button', 'aria-label': p.n });
      c.append(s('circle', { r: '11' }), s('text', { 'text-anchor': 'middle', dy: '4' }, String(i + 1)));
      c.addEventListener('click', function () { select(p); });
      c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(p); } });
      svg.append(c);
      var b = h('button', { type: 'button', class: 'part-btn', onClick: function () { select(p); } }, h('span', { class: 'num' }, String(i + 1)), p.n);
      btns[p.id] = b;
      list.append(h('li', null, b));
    });
    return h('div', { class: 'widget parts bow' }, h('div', { class: 'scroll-x' }, svg), list, info);
  };

  /* ================= Piyano klavyesi ================= */
  W.keyboard = function (o) {
    o = o || {};
    var from = o.from || 60, to = o.to || 76;
    var whites = [], blacks = [];
    for (var m = from; m <= to; m++) { if ([1, 3, 6, 8, 10].indexOf(m % 12) >= 0) blacks.push(m); else whites.push(m); }
    var ww = 44, hgt = 150, width = whites.length * ww;
    var svg = s('svg', { viewBox: '0 0 ' + (width + 2) + ' ' + (hgt + 4), class: 'diagram keyboard-svg', role: 'img', 'aria-label': 'Piyano klavyesi' });
    var scale = o.scale ? scaleSet(o.scale) : null;
    var keys = {};
    whites.forEach(function (m, i) {
      var g = s('g', { class: 'key white' + (scale && scale[m % 12] ? ' in-scale' : ''), tabindex: '0', role: 'button', 'aria-label': M.name(m, { octave: true }) });
      g.append(s('rect', { x: String(i * ww + 1), y: '1', width: String(ww - 2), height: String(hgt), rx: '4' }));
      g.append(s('text', { x: String(i * ww + ww / 2), y: String(hgt - 12), 'text-anchor': 'middle' }, M.name(m)));
      bind(g, m);
      svg.append(g); keys[m] = g;
    });
    blacks.forEach(function (m) {
      var prevWhite = whites.indexOf(m - 1);
      var x = (prevWhite + 1) * ww - 14;
      var g = s('g', { class: 'key black' + (scale && scale[m % 12] ? ' in-scale' : ''), tabindex: '0', role: 'button', 'aria-label': M.name(m, { octave: true }) });
      g.append(s('rect', { x: String(x), y: '1', width: '28', height: String(hgt * 0.62), rx: '3' }));
      if (o.blackLabels !== false) g.append(s('text', { x: String(x + 14), y: String(hgt * 0.62 - 10), 'text-anchor': 'middle' }, M.name(m)));
      bind(g, m);
      svg.append(g); keys[m] = g;
    });
    var stepLine = null;
    if (o.steps && scale) {
      // gam notaları ve aralarındaki tam (T) / yarım (Y) ses adımları
      var notes = [];
      for (var k = from; k <= to; k++) if (scale[k % 12]) notes.push(k);
      stepLine = h('div', { class: 'step-line', 'aria-label': 'Gamın adımları' });
      notes.forEach(function (m, j) {
        if (j > 0) {
          var half = m - notes[j - 1] === 1;
          stepLine.append(h('span', { class: 'step-chip' + (half ? ' half' : ''), title: half ? 'yarım ses' : 'tam ses' }, half ? 'Y' : 'T'));
        }
        stepLine.append(h('span', { class: 'step-note' }, M.name(m)));
      });
    }
    function bind(g, m) {
      var go = function () { A.playNote(m, 0.9, o.timbre || 'piano'); g.classList.add('down'); setTimeout(function () { g.classList.remove('down'); }, 220); if (o.onKey) o.onKey(m); };
      g.addEventListener('click', go);
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    }
    var wrap = h('div', { class: 'widget keyboard' }, h('div', { class: 'scroll-x' }, svg));
    if (stepLine) wrap.append(stepLine);
    if (o.legend) wrap.append(h('p', { class: 'muted small' }, o.legend));
    if (o.scale) {
      wrap.append(h('div', { class: 'row' }, h('button', {
        class: 'btn btn-ghost btn-sm', type: 'button', onClick: function () {
          var seq = [];
          for (var k = from; k <= to; k++) if (scale[k % 12]) seq.push({ midi: k, beats: 0.8 });
          A.playSeq(seq, 100, 'piano');
        }
      }, U.icon('play'), 'Gamı dinle')));
    }
    return wrap;
  };
  function scaleSet(keyId) {
    var k = M.KEYS[keyId], set = {};
    for (var st = 0; st < 7; st++) set[(M.NAT[st] + (k.acc[st] || 0) + 12) % 12] = true;
    return set;
  }
  W.scaleSet = scaleSet;

  /* ================= Boş teller ve referans sesler ================= */
  W.openStrings = function () {
    var wrap = h('div', { class: 'widget open-strings' });
    var current = null, currentBtn = null;
    function stopCur() { if (current) { current.stop(A.now()); current = null; } if (currentBtn) { currentBtn.setAttribute('aria-pressed', 'false'); currentBtn.lastChild.textContent = 'Sürekli çal'; currentBtn = null; } }
    M.STRINGS.forEach(function (st) {
      var abc = 'X:1\nL:1/1\nK:C\n' + ({ 55: 'G,', 62: 'D', 69: 'A', 76: 'e' })[st.midi] + '|]';
      var sus = h('button', { class: 'btn btn-ghost btn-sm', type: 'button', 'aria-pressed': 'false' }, U.icon('volume'), 'Sürekli çal');
      sus.addEventListener('click', function () {
        var was = currentBtn === sus;
        stopCur();
        if (!was) { current = A.sustain(st.midi); currentBtn = sus; sus.setAttribute('aria-pressed', 'true'); sus.lastChild.textContent = 'Durdur'; }
      });
      wrap.append(h('div', { class: 'string-card' },
        h('div', { class: 'string-head' }, h('strong', null, st.name + ' teli'), h('span', { class: 'muted' }, st.letter + ' · ' + st.hz + ' Hz')),
        KY.miniStaff(abc, { width: 110, scale: 1, click: function () { A.playNote(st.midi, 1.4, 'violin'); } }),
        h('div', { class: 'row' },
          h('button', { class: 'btn btn-primary btn-sm', type: 'button', onClick: function () { stopCur(); A.playNote(st.midi, 1.6, 'violin'); } }, U.icon('play'), 'Dinle'),
          sus)));
    });
    wrap._cleanup = stopCur;
    return wrap;
  };

  /* ================= Parmak haritası (klavye üstü) ================= */
  /** o: { key, strings:[0..3], onPick(midi), quiz } */
  W.fingerboard = function (o) {
    o = o || {};
    var L = 1000, top = 58, xs = [52, 112, 172, 232], maxSemi = 8;
    var hgt = top + L * (1 - Math.pow(2, -(maxSemi + 0.6) / 12));
    var svg = s('svg', { viewBox: '0 0 284 ' + Math.round(hgt + 10), class: 'diagram fingerboard-svg', role: 'group', 'aria-label': 'Birinci pozisyon parmak haritası' });
    function y(n) { return top + L * (1 - Math.pow(2, -n / 12)); }
    svg.append(s('path', { d: 'M28,' + top + ' L256,' + top + ' L262,' + hgt + ' L22,' + hgt + ' Z', class: 'fb-wood' }));
    svg.append(s('rect', { x: '24', y: String(top - 6), width: '236', height: '7', rx: '2', class: 'fb-nut' }));
    // bant çizgileri (yaklaşık parmak yerleri)
    [2, 4, 5, 7].forEach(function (n) { svg.append(s('line', { x1: '26', x2: '258', y1: String(y(n)), y2: String(y(n)), class: 'fb-tape' })); });
    var scale = o.key ? scaleSet(o.key) : null;
    var dots = [];
    var only = o.strings || [0, 1, 2, 3];
    M.STRINGS.forEach(function (st, si) {
      svg.append(s('line', { x1: String(xs[si]), x2: String(xs[si]), y1: String(top - 6), y2: String(hgt), class: 'fb-string', 'stroke-width': String(2.6 - si * 0.45) }));
      svg.append(s('text', { x: String(xs[si]), y: '14', 'text-anchor': 'middle', class: 'fb-label' }, st.name));
      if (only.indexOf(si) < 0) return;
      for (var n = 0; n <= maxSemi; n++) {
        var midi = st.midi + n;
        if (si < 3 && n > 7) continue;
        var cy = n === 0 ? top - 24 : y(n);
        var p = M.pos1(midi);
        var fingerLbl = n === 0 ? '0' : String(n <= 2 ? 1 : n <= 4 ? 2 : n <= 6 ? 3 : 4);
        var inScale = scale ? !!scale[midi % 12] : true;
        var g = s('g', { class: 'fb-dot' + (n === 0 ? ' open' : '') + (inScale ? ' in' : ' out') + ([1, 3, 6, 8].indexOf(n) >= 0 ? ' alt' : ''), transform: 'translate(' + xs[si] + ' ' + cy + ')', tabindex: '0', role: 'button', 'aria-label': M.name(midi, { octave: true }) + ', ' + (p ? p.desc : '') + ', ' + st.name + ' teli' });
        g.append(s('circle', { r: n === 0 ? '10' : '12' }), s('text', { 'text-anchor': 'middle', dy: '4' }, o.showNames ? M.name(midi) : fingerLbl));
        g.dataset.midi = String(midi); g.dataset.string = String(si); g.dataset.semi = String(n);
        (function (gg, mm, ss, nn) {
          var go = function () { if (o.onPick) o.onPick(mm, ss, nn, gg); else A.playNote(mm, 1, 'violin'); };
          gg.addEventListener('click', go);
          gg.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
        })(g, midi, si, n);
        svg.append(g); dots.push(g);
      }
    });
    var el = h('div', { class: 'widget fingerboard' }, svg);
    el._dots = dots;
    el._setLabels = function (names) {
      dots.forEach(function (g) {
        var n = +g.dataset.semi, m = +g.dataset.midi;
        g.querySelector('text').textContent = names ? M.name(m) : (n === 0 ? '0' : String(n <= 2 ? 1 : n <= 4 ? 2 : n <= 6 ? 3 : 4));
      });
    };
    el._setKey = function (keyId) {
      var sc = keyId ? scaleSet(keyId) : null;
      dots.forEach(function (g) {
        var inS = sc ? !!sc[(+g.dataset.midi) % 12] : true;
        g.classList.toggle('in', inS); g.classList.toggle('out', !inS);
      });
    };
    return el;
  };

  /* ================= Nota ve sus değerleri ================= */
  function rhythmPlayer(abcBody, beats, opts) {
    opts = opts || {};
    return function () {
      A.ctx();
      var q = opts.bpm || 72, spb = 60 / q, ev = [], clicks = [];
      var t = 0;
      abcBody.forEach(function (d) {
        if (d.rest) { t += d.b * spb; return; }
        ev.push({ t: t, dur: d.b * spb * 0.9, midi: opts.midi || 69, vel: 0.85, timbre: 'violin' });
        t += d.b * spb;
      });
      for (var i = 0; i < beats; i++) clicks.push({ t: i * spb, level: i === 0 ? 2 : 1 });
      A.schedule(ev, { clicks: clicks, total: beats * spb });
    };
  }
  W.noteValues = function () {
    var rows = [
      { n: 'Birlik', v: '4 vuruş', abc: 'B4', seq: [{ b: 4 }] },
      { n: 'İkilik', v: '2 vuruş', abc: 'B2 B2', seq: [{ b: 2 }, { b: 2 }] },
      { n: 'Dörtlük', v: '1 vuruş', abc: 'B B B B', seq: [{ b: 1 }, { b: 1 }, { b: 1 }, { b: 1 }] },
      { n: 'Sekizlik', v: '½ vuruş', abc: 'B/B/ B/B/ B/B/ B/B/', seq: new Array(8).fill({ b: 0.5 }) },
      { n: 'Onaltılık', v: '¼ vuruş', abc: 'B/4B/4B/4B/4 B/4B/4B/4B/4 B/4B/4B/4B/4 B/4B/4B/4B/4', seq: new Array(16).fill({ b: 0.25 }) }
    ];
    var wrap = h('div', { class: 'widget values' });
    rows.forEach(function (r) {
      wrap.append(h('div', { class: 'value-row' },
        h('div', { class: 'value-name' }, h('strong', null, r.n), h('span', { class: 'muted' }, r.v)),
        KY.miniStaff('X:1\nM:4/4\nL:1/4\nK:C\n' + r.abc + '|]', { width: 260 }),
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onClick: rhythmPlayer(r.seq, 4) }, U.icon('play'), 'Dinle')));
    });
    wrap.append(h('p', { class: 'muted small' }, 'Her satır bir ölçüdür ve 4 vuruş sürer. Tık sesleri vuruşları gösterir.'));
    return wrap;
  };
  W.restValues = function () {
    var rows = [
      { n: 'Birlik sus', v: '4 vuruş sessizlik — 4. çizgiye asılır', abc: 'z4' },
      { n: 'İkilik sus', v: '2 vuruş — 3. çizginin üstüne oturur', abc: 'z2 z2' },
      { n: 'Dörtlük sus', v: '1 vuruş — zikzak biçimli', abc: 'z z z z' },
      { n: 'Sekizlik sus', v: '½ vuruş — 7 rakamına benzer', abc: 'z/z/ z/z/ z/z/ z/z/' }
    ];
    var wrap = h('div', { class: 'widget values' });
    rows.forEach(function (r) {
      wrap.append(h('div', { class: 'value-row' },
        h('div', { class: 'value-name' }, h('strong', null, r.n), h('span', { class: 'muted' }, r.v)),
        KY.miniStaff('X:1\nM:4/4\nL:1/4\nK:C\n' + r.abc + '|]', { width: 240 })));
    });
    return wrap;
  };
  /** Türkçe kelimelerle ritim: Çay, Si-mit, Ka-ra-de-niz */
  W.rhythmWords = function () {
    var rows = [
      { w: 'Çay', d: 'dörtlük — bir vuruşa bir ses', abc: 'A A A A', seq: [{ b: 1 }, { b: 1 }, { b: 1 }, { b: 1 }] },
      { w: 'Si – mit', d: 'iki sekizlik — bir vuruşa iki ses', abc: 'A/A/ A/A/ A/A/ A/A/', seq: new Array(8).fill({ b: 0.5 }) },
      { w: 'Ka – ra – de – niz', d: 'dört onaltılık — bir vuruşa dört ses', abc: 'A/4A/4A/4A/4 A/4A/4A/4A/4 A2', seq: new Array(8).fill({ b: 0.25 }).concat([{ b: 2 }]) },
      { w: 'Çaa – ay', d: 'ikilik — bir ses iki vuruş', abc: 'A2 A2', seq: [{ b: 2 }, { b: 2 }] },
      { w: 'Si-mit Çay | Ka-ra-de-niz Çay', d: 'karışık ritim', abc: 'A/A/ A A/A/ A | A/4A/4A/4A/4 A A2', seq: [{ b: 0.5 }, { b: 0.5 }, { b: 1 }, { b: 0.5 }, { b: 0.5 }, { b: 1 }, { b: 0.25 }, { b: 0.25 }, { b: 0.25 }, { b: 0.25 }, { b: 1 }, { b: 2 }], beats: 8 }
    ];
    var wrap = h('div', { class: 'widget values' });
    rows.forEach(function (r) {
      wrap.append(h('div', { class: 'value-row' },
        h('div', { class: 'value-name' }, h('strong', null, r.w), h('span', { class: 'muted' }, r.d)),
        KY.miniStaff('X:1\nM:4/4\nL:1/4\nK:C\n' + r.abc + '|]', { width: r.beats ? 300 : 230 }),
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onClick: rhythmPlayer(r.seq, r.beats || 4, { midi: 69 }) }, U.icon('play'), 'Dinle')));
    });
    return wrap;
  };

  /* ================= Donanımlar (tonlar) ================= */
  W.keySigs = function () {
    var list = [
      { id: 'C', label: 'Do majör', note: 'işaret yok', abc: 'C D E F G A B c' },
      { id: 'G', label: 'Sol majör', note: '1 diyez: Fa♯', abc: 'G A B c d e f g' },
      { id: 'D', label: 'Re majör', note: '2 diyez: Fa♯, Do♯', abc: 'D E F G A B c d' },
      { id: 'A', label: 'La majör', note: '3 diyez: Fa♯, Do♯, Sol♯', abc: 'A B c d e f g a' },
      { id: 'F', label: 'Fa majör', note: '1 bemol: Si♭', abc: 'F G A B c d e f' }
    ];
    var wrap = h('div', { class: 'widget keysigs' });
    list.forEach(function (k) {
      var abc = 'X:1\nM:none\nL:1/4\nK:' + k.id + '\n' + k.abc + '|]';
      wrap.append(h('div', { class: 'keysig-card' },
        h('div', null, h('strong', null, k.label), h('div', { class: 'muted small' }, k.note)),
        KY.miniStaff(abc, { width: 330 }),
        h('button', {
          class: 'btn btn-ghost btn-sm', type: 'button', onClick: function () {
            var tune = window.ABCJS && window.ABCJS.parseOnly(abc)[0];
            if (!tune) return;
            var seq = tune.setUpAudio({});
            var notes = seq.tracks[0].filter(function (e) { return e.cmd === 'note'; }).map(function (e) { return { midi: e.pitch, beats: 0.7 }; });
            A.playSeq(notes, 110, 'violin');
          }
        }, U.icon('play'), 'Gamı dinle')));
    });
    return wrap;
  };

  /* ================= Tempo terimleri ================= */
  W.tempoTerms = function () {
    var wrap = h('div', { class: 'widget terms' });
    M.TEMPI.forEach(function (t) {
      wrap.append(h('button', {
        class: 'term-row', type: 'button', onClick: function () {
          A.ctx();
          var spb = 60 / t.bpm, clicks = [];
          for (var i = 0; i < 8; i++) clicks.push({ t: i * spb, level: i % 4 === 0 ? 2 : 1 });
          var ev = [69, 71, 73, 74, 76, 74, 73, 71].map(function (m, i) { return { t: i * spb, dur: spb * 0.9, midi: m, vel: 0.7, timbre: 'violin' }; });
          A.schedule(ev, { clicks: clicks });
        }
      }, U.icon('play'), h('strong', null, t.name), h('span', null, t.tr), h('span', { class: 'muted' }, '≈ ' + t.bpm + ' vuruş/dk')));
    });
    return wrap;
  };

  /* ================= Nüanslar ================= */
  W.dynamics = function () {
    var levels = [['pp', 'pianissimo', 0.22], ['p', 'piano', 0.38], ['mp', 'mezzo piano', 0.55], ['mf', 'mezzo forte', 0.72], ['f', 'forte', 0.9], ['ff', 'fortissimo', 1.05]];
    var phrase = [69, 73, 76, 73, 69];
    function playAt(vel) {
      A.ctx();
      var ev = phrase.map(function (m, i) { return { t: i * 0.45, dur: 0.42, midi: m, vel: vel, timbre: 'violin' }; });
      A.schedule(ev);
    }
    var wrap = h('div', { class: 'widget dyn' });
    var row = h('div', { class: 'dyn-row' });
    levels.forEach(function (l) { row.append(h('button', { class: 'dyn-btn', type: 'button', onClick: function () { playAt(l[2]); }, title: l[1] }, h('em', null, l[0]), h('span', null, l[1]))); });
    wrap.append(row, h('div', { class: 'row' },
      h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onClick: function () { A.ctx(); A.schedule([0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return { t: i * 0.4, dur: 0.38, midi: 69, vel: 0.2 + i * 0.11, timbre: 'violin' }; })); } }, 'crescendo  <'),
      h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onClick: function () { A.ctx(); A.schedule([0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return { t: i * 0.4, dur: 0.38, midi: 69, vel: 1 - i * 0.11, timbre: 'violin' }; })); } }, 'decrescendo  >')));
    return wrap;
  };

  /* ================= Aralıklar ================= */
  W.intervals = function () {
    var wrap = h('div', { class: 'widget intervals' });
    var base = 62;
    M.INTERVALS.forEach(function (it) {
      wrap.append(h('div', { class: 'interval-row' },
        h('strong', null, it.name),
        h('span', { class: 'muted' }, 'Re → ' + M.name(base + it.semi)),
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onClick: function () { A.playSeq([{ midi: base, beats: 1 }, { midi: base + it.semi, beats: 1.5 }], 72, 'violin'); } }, U.icon('play'), 'Ardışık'),
        h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onClick: function () { A.playChord([base, base + it.semi], 1.6, 'violin'); } }, 'Birlikte')));
    });
    return wrap;
  };

  /* ================= Yay seviyeleri (tel katları) ================= */
  W.bowLevels = function () {
    var svg = s('svg', { viewBox: '0 0 320 200', class: 'diagram levels-svg', role: 'img', 'aria-label': 'Her tel için yay açısı' });
    var cx = 160, cy = 190, r = 120;
    var angles = [-27, -9, 9, 27];
    svg.append(s('path', { d: 'M' + (cx - 70) + ',' + (cy - 2) + ' Q' + cx + ',' + (cy - r - 20) + ' ' + (cx + 70) + ',' + (cy - 2), class: 'lv-bridge' }));
    var lines = [];
    angles.forEach(function (a, i) {
      var rad = a * Math.PI / 180;
      var px = cx + Math.sin(rad) * 52, py = cy - 2 - Math.cos(rad) * 52 - 46;
      var dx = Math.cos(rad), dy = Math.sin(rad);
      var line = s('line', { x1: String(px - dx * 130), y1: String(py - dy * 130), x2: String(px + dx * 130), y2: String(py + dy * 130), class: 'lv-bow' });
      lines.push(line);
      svg.append(line, s('circle', { cx: String(px), cy: String(py), r: '6', class: 'lv-dot' }),
        s('text', { x: String(px), y: String(py + 24), 'text-anchor': 'middle', class: 'lv-txt' }, M.STRINGS[i].name));
    });
    var info = h('p', { class: 'muted' }, 'Bir tele dokun: yay o telin “katına” gelir.');
    var tips = ['Sol teli: sağ kol en yüksekte, dirsek yukarıda.', 'Re teli: kol Sol telinden biraz aşağıda.', 'La teli: kol Re telinden biraz aşağıda.', 'Mi teli: kol en alçakta, dirsek gövdeye yakın.'];
    var btns = h('div', { class: 'row' });
    M.STRINGS.forEach(function (st, i) {
      btns.append(h('button', {
        class: 'btn btn-ghost btn-sm', type: 'button', onClick: function () {
          lines.forEach(function (l, j) { l.classList.toggle('on', j === i); });
          info.textContent = tips[i];
          A.playNote(st.midi, 1.2, 'violin');
        }
      }, st.name));
    });
    return h('div', { class: 'widget levels' }, svg, btns, info);
  };

  /* ================= Ses noktası ================= */
  W.contactPoint = function () {
    var svg = s('svg', { viewBox: '0 0 360 190', class: 'diagram contact-svg', role: 'img', 'aria-label': 'Yayın tele değdiği nokta' });
    svg.append(
      s('rect', { x: '20', y: '20', width: '70', height: '150', rx: '6', class: 'cp-board' }),
      s('text', { x: '55', y: '186', 'text-anchor': 'middle', class: 'cp-lbl' }, 'klavye'),
      s('rect', { x: '300', y: '20', width: '12', height: '150', rx: '3', class: 'cp-bridge' }),
      s('text', { x: '306', y: '186', 'text-anchor': 'middle', class: 'cp-lbl' }, 'eşik'),
      s('rect', { x: '95', y: '28', width: '70', height: '134', class: 'cp-zone z1' }),
      s('rect', { x: '165', y: '28', width: '75', height: '134', class: 'cp-zone z2' }),
      s('rect', { x: '240', y: '28', width: '56', height: '134', class: 'cp-zone z3' })
    );
    [50, 80, 110, 140].forEach(function (yy) { svg.append(s('line', { x1: '20', x2: '312', y1: String(yy), y2: String(yy), class: 'cp-str' })); });
    svg.append(
      s('text', { x: '130', y: '18', 'text-anchor': 'middle', class: 'cp-zl' }, 'yumuşak (p)'),
      s('text', { x: '202', y: '18', 'text-anchor': 'middle', class: 'cp-zl' }, 'normal'),
      s('text', { x: '268', y: '18', 'text-anchor': 'middle', class: 'cp-zl' }, 'parlak (f)'));
    return h('div', { class: 'widget contact' }, svg,
      h('p', { class: 'muted small' }, 'Başlangıçta yayı klavye ile eşiğin ortasında, eşiğe biraz daha yakın çek. Daha güçlü ses için eşiğe yaklaş ve ağırlık ver; daha yumuşak ses için klavyeye doğru git.'));
  };

  /* ================= Şef el hareketleri (bona için) ================= */
  W.conducting = function () {
    function pattern(title, pts) {
      var svg = s('svg', { viewBox: '0 0 150 150', class: 'diagram conduct-svg', role: 'img', 'aria-label': title });
      var d = 'M' + pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' L');
      svg.append(s('path', { d: d, class: 'cd-path' }));
      pts.forEach(function (p, i) {
        if (i === pts.length - 1) return;
        svg.append(s('circle', { cx: String(p[0]), cy: String(p[1]), r: '11', class: 'cd-dot' }), s('text', { x: String(p[0]), y: String(p[1] + 4), 'text-anchor': 'middle', class: 'cd-num' }, String(i + 1)));
      });
      return h('figure', { class: 'conduct' }, svg, h('figcaption', null, title));
    }
    return h('div', { class: 'widget conducting' },
      pattern('2/4: aşağı – yukarı', [[75, 120], [75, 30], [75, 118]]),
      pattern('3/4: aşağı – sağa – yukarı', [[75, 120], [125, 90], [75, 30], [75, 118]]),
      pattern('4/4: aşağı – sola – sağa – yukarı', [[75, 120], [25, 90], [125, 90], [75, 30], [75, 118]]));
  };

  /* ================= Parmak bandı mesafeleri ================= */
  W.tapeTable = function () {
    var Lmm = 328;
    function d(n) { return (Lmm * (1 - Math.pow(2, -n / 12)) / 10).toFixed(1).replace('.', ','); }
    var rows = [['1. parmak', 2, 'La telinde Si'], ['Alçak 2. parmak', 3, 'La telinde Do'], ['Yüksek 2. parmak', 4, 'La telinde Do♯'], ['3. parmak', 5, 'La telinde Re'], ['4. parmak', 7, 'La telinde Mi']];
    return h('div', { class: 'widget table-wrap' }, h('table', { class: 'table' },
      h('thead', null, h('tr', null, h('th', null, 'Parmak'), h('th', null, 'Üst eşikten uzaklık*'), h('th', null, 'Örnek'))),
      h('tbody', null, rows.map(function (r) { return h('tr', null, h('td', null, r[0]), h('td', null, '≈ ' + d(r[1]) + ' cm'), h('td', null, r[2])); }))),
      h('p', { class: 'muted small' }, '*Tam boy (4/4) keman için yaklaşık değerler. Bandı yapıştırmadan önce yeri Akort Aleti ile kontrol et: o notayı çal, ibre ortadaysa yer doğrudur.'));
  };

  /* ================= Akort aleti / araç bağlantısı ================= */
  W.toolLink = function (id, label, icon) {
    return h('a', { class: 'btn btn-accent', href: '#arac-' + id }, U.icon(icon || 'fork'), label);
  };

  /** Ad ile çizim oluşturur (ders bloklarından çağrılır) */
  W.make = function (name, opts) {
    var f = W[name];
    if (!f) return h('p', { class: 'muted' }, '(' + name + ')');
    return f(opts || {});
  };
})();
