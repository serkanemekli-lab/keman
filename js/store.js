/* Keman Yolculuğu — ilerleme kaydı (tarayıcı belleği + isteğe bağlı claude.ai veritabanı) */
(function () {
  'use strict';
  var KY = window.KY, U = KY.U;
  var KEY = 'kemanYolculugu.v2';
  /* Önceki sürüm (aynı alan adında yayında kalan sınav sürümü) bu anahtarı kullanır.
     Bu sürüm onu yalnızca okur, kullanıcı isterse ilerlemeyi kopyalar; asla yazmaz. */
  var OLD_KEY = 'kemanYolculugu.v1';

  function defaults() {
    return {
      v: 1,
      createdAt: Date.now(),
      updatedAt: 0,
      profile: {
        // goal: 'hobi' (keyfi için öğrenen) ya da 'sinav' (bir sınava/kursa hazırlanan); ilk açılışta seçilir
        name: '', goal: '', examDate: '', dailyGoal: 30, experience: 'some', naming: 'solfej',
        a4: 440, volume: 0.8, theme: 'system', onboarded: false, startDate: U.today(),
        showNames: true, showFingers: true
      },
      lessons: {},      // id -> {done, at, quiz, checks}
      pieces: {},       // id -> {stars, best, plays, at}
      plan: {},         // gün -> {items, done}
      practice: {},     // 'YYYY-MM-DD' -> dakika
      activity: {},     // 'YYYY-MM-DD' -> 1
      xp: 0,
      xpLog: {},        // tek seferlik ödül anahtarları
      xpDay: {},        // 'YYYY-MM-DD|tür' -> o gün verilen puan
      badges: {},
      tools: {},        // araç -> {correct, total, best, sessions}
      exam: { attempts: [], self: {}, custom: [] },
      timer: { running: false, startedAt: 0, acc: 0 },
      lastLesson: null,
      backupAt: 0
    };
  }

  function merge(base, src) {
    if (!src || typeof src !== 'object' || Array.isArray(src)) return base;
    Object.keys(src).forEach(function (k) {
      var b = base[k], s = src[k];
      if (b && typeof b === 'object' && !Array.isArray(b) && s && typeof s === 'object' && !Array.isArray(s)) base[k] = merge(b, s);
      else base[k] = s;
    });
    return base;
  }

  /** Eski kayıtları yeni sürüme uyarlar. Hedef seçimi gelmeden önce kurulmuş
   *  kayıtlar sınav için hazırlanmıştı: onlar sınav modunda kalır. */
  function migrate(s) {
    var p = s.profile;
    if (p.goal !== 'hobi' && p.goal !== 'sinav') p.goal = p.onboarded ? 'sinav' : '';
    return s;
  }

  function loadLocal() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) return migrate(merge(defaults(), JSON.parse(raw)));
    } catch (e) { /* bellek yok ya da bozuk */ }
    return null;
  }
  var localOk = true;
  function saveLocal() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); localOk = true; }
    catch (e) { localOk = false; }
  }

  var state = loadLocal() || defaults();
  var S = (KY.store = {});
  S.get = function () { return state; };
  /** Sınava hazırlanan biri mi? Değilse uygulama keyif için öğrenen birine göre davranır. */
  S.isExam = function () { return state.profile.goal === 'sinav'; };
  /** Bu kişiye uygun çalışma programı (sınav planı ya da adım adım program) */
  S.plan = function () {
    var C = KY.content;
    return (C && C.plans && C.plans[S.isExam() ? 'sinav' : 'hobi']) || [];
  };
  S.localOk = function () { return localOk; };

  // eski günlük sayaçlarını temizle
  (function prune() {
    var limit = U.addDays(U.today(), -14);
    Object.keys(state.xpDay).forEach(function (k) { if (k.slice(0, 10) < limit) delete state.xpDay[k]; });
    // 4 saatten uzun açık kalmış zamanlayıcıyı sınırla
    var t = state.timer;
    if (t.running && Date.now() - t.startedAt > 4 * 3600 * 1000) { t.running = false; t.acc = Math.min((t.acc || 0) + 3600 * 1000, 3600 * 1000); }
  })();

  S.save = function (silent) {
    state.updatedAt = Date.now();
    saveLocal();
    scheduleRemote();
    if (!silent) U.bus.emit('state');
  };
  S.patch = function (fn, silent) { fn(state); S.save(silent); };

  /* ---------- etkinlik ve seri ---------- */
  S.markActivity = function () {
    var d = U.today();
    if (!state.activity[d]) { state.activity[d] = 1; S.save(true); S.checkBadges(); }
  };
  S.activeOn = function (d) { return !!(state.activity[d] || state.practice[d] > 0); };
  S.streak = function () {
    var d = U.today(), n = 0;
    if (!S.activeOn(d)) d = U.addDays(d, -1);
    while (S.activeOn(d) && n < 1000) { n++; d = U.addDays(d, -1); }
    return n;
  };

  /* ---------- puan (XP) ve seviyeler: tempo terimleriyle ---------- */
  var LEVELS = [
    { name: 'Largo', tr: 'çok ağır', xp: 0 },
    { name: 'Adagio', tr: 'ağır', xp: 120 },
    { name: 'Andante', tr: 'yürür gibi', xp: 300 },
    { name: 'Moderato', tr: 'orta hızda', xp: 550 },
    { name: 'Allegretto', tr: 'biraz hızlı', xp: 850 },
    { name: 'Allegro', tr: 'hızlı ve neşeli', xp: 1250 },
    { name: 'Vivace', tr: 'canlı', xp: 1700 },
    { name: 'Presto', tr: 'çok hızlı', xp: 2300 }
  ];
  S.LEVELS = LEVELS;
  S.level = function (xp) {
    xp = xp == null ? state.xp : xp;
    var i = 0;
    while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].xp) i++;
    var cur = LEVELS[i], nxt = LEVELS[i + 1];
    return {
      i: i, name: cur.name, tr: cur.tr, min: cur.xp,
      next: nxt ? nxt.xp : null, nextName: nxt ? nxt.name : null,
      pct: nxt ? Math.round(((xp - cur.xp) / (nxt.xp - cur.xp)) * 100) : 100
    };
  };
  /** n puan ekler. key: tek seferlik ödül anahtarı; kind+cap: günlük üst sınır */
  S.addXP = function (n, key, kind, cap) {
    if (!n || n < 0) return 0;
    if (key) { if (state.xpLog[key]) return 0; state.xpLog[key] = 1; }
    if (kind) {
      var dk = U.today() + '|' + kind, used = state.xpDay[dk] || 0;
      if (used >= cap) return 0;
      n = Math.min(n, cap - used);
      state.xpDay[dk] = used + n;
    }
    var before = S.level().i;
    state.xp += n;
    var after = S.level();
    S.save();
    if (after.i > before) {
      U.toast('Yeni seviye: ' + after.name + ' (' + after.tr + '). Harika gidiyorsun!', 'good', 5000);
      U.bus.emit('levelup', after);
    }
    return n;
  };

  /* ---------- dersler ---------- */
  S.lesson = function (id) { return state.lessons[id] || {}; };
  S.visitLesson = function (id) { state.lastLesson = id; S.save(true); };
  S.completeLesson = function (id) {
    var l = (state.lessons[id] = state.lessons[id] || {});
    var first = !l.done;
    l.done = true; l.at = l.at || Date.now();
    state.lastLesson = id;
    S.markActivity();
    if (first) S.addXP(30, 'lesson:' + id); else S.save();
    S.checkBadges();
    return first;
  };
  S.setQuiz = function (id, pct) {
    var l = (state.lessons[id] = state.lessons[id] || {});
    if (!(l.quiz >= pct)) l.quiz = pct;
    S.markActivity();
    S.save();
  };
  S.setCheck = function (id, idx, val) {
    var l = (state.lessons[id] = state.lessons[id] || {});
    l.checks = l.checks || {};
    l.checks[idx] = !!val;
    if (val) S.markActivity();
    S.save(true);
  };
  S.lessonsDone = function () { return Object.keys(state.lessons).filter(function (k) { return state.lessons[k].done; }).length; };

  /* ---------- parçalar ---------- */
  S.piece = function (id) { return state.pieces[id] || {}; };
  S.recordPiece = function (id, res) {
    var p = (state.pieces[id] = state.pieces[id] || { stars: 0, plays: 0 });
    p.plays = (p.plays || 0) + 1;
    p.at = Date.now();
    var improved = res.stars > (p.stars || 0);
    if (improved) {
      for (var s = (p.stars || 0) + 1; s <= res.stars; s++) S.addXP(8, 'piece:' + id + ':' + s);
      p.stars = res.stars;
    }
    if (res.mistakes != null && (p.best == null || res.mistakes < p.best)) p.best = res.mistakes;
    S.markActivity();
    S.save();
    S.checkBadges();
    return improved;
  };
  S.notePieceListen = function (id) {
    var p = (state.pieces[id] = state.pieces[id] || { stars: 0, plays: 0 });
    p.listened = (p.listened || 0) + 1;
    S.markActivity();
    S.save(true);
  };

  /* ---------- pratik süresi ---------- */
  S.addPractice = function (min, date) {
    if (!(min > 0)) return;
    var d = date || U.today();
    state.practice[d] = Math.round(((state.practice[d] || 0) + min) * 10) / 10;
    S.markActivity();
    S.addXP(Math.round(min), null, 'practice', 60);
    S.save();
    S.checkBadges();
  };
  S.todayMinutes = function () { return state.practice[U.today()] || 0; };
  S.totalMinutes = function () {
    return Object.keys(state.practice).reduce(function (a, k) { return a + (state.practice[k] || 0); }, 0);
  };
  S.timerElapsed = function () {
    var t = state.timer;
    return (t.acc || 0) + (t.running ? Date.now() - t.startedAt : 0);
  };
  S.timerStart = function () {
    var t = state.timer;
    if (t.running) return;
    t.running = true; t.startedAt = Date.now();
    S.markActivity();
    S.save();
  };
  S.timerPause = function () {
    var t = state.timer;
    if (!t.running) return;
    t.acc = (t.acc || 0) + (Date.now() - t.startedAt);
    t.running = false;
    S.save();
  };
  /** Zamanlayıcıyı durdurup süreyi günlüğe yazar; yazılan dakikayı döndürür */
  S.timerFinish = function () {
    S.timerPause();
    var min = Math.round(state.timer.acc / 60000);
    state.timer.acc = 0;
    S.save(true);
    if (min >= 1) S.addPractice(min); else S.save();
    return min;
  };

  /* ---------- sınav planı ---------- */
  S.planDay = function (n) { return state.plan[n] || { items: {} }; };
  S.setPlanItem = function (n, idx, val) {
    var d = (state.plan[n] = state.plan[n] || { items: {} });
    d.items[idx] = !!val;
    if (val) S.markActivity();
    S.save();
  };
  S.completePlanDay = function (n) {
    var d = (state.plan[n] = state.plan[n] || { items: {} });
    if (!d.done) { d.done = Date.now(); S.addXP(25, 'plan:' + n); }
    S.save();
    S.checkBadges();
  };
  S.reopenPlanDay = function (n) { var d = state.plan[n]; if (d) { d.done = 0; S.save(); } };
  S.currentPlanDay = function (total) {
    for (var i = 1; i <= total; i++) if (!(state.plan[i] && state.plan[i].done)) return i;
    return total;
  };

  /* ---------- araç istatistikleri ---------- */
  function toolRec(tool) { return (state.tools[tool] = state.tools[tool] || { correct: 0, total: 0, best: 0, sessions: 0 }); }
  S.tool = function (tool) { return state.tools[tool] || { correct: 0, total: 0, best: 0, sessions: 0 }; };
  S.toolUse = function (tool) {
    var t = toolRec(tool);
    t.sessions = (t.sessions || 0) + 1;
    S.markActivity();
    S.save(true);
    S.checkBadges();
  };
  S.toolResult = function (tool, correct, total, score) {
    var t = toolRec(tool);
    t.correct += correct; t.total += total;
    if (score != null && score > (t.best || 0)) t.best = score;
    S.markActivity();
    if (correct > 0) S.addXP(correct, null, 'tool:' + tool, 30); else S.save();
    S.checkBadges();
  };

  /* ---------- deneme sınavı ---------- */
  S.addExamAttempt = function (a) {
    state.exam.attempts.push(a);
    if (state.exam.attempts.length > 40) state.exam.attempts.shift();
    S.markActivity();
    S.addXP(Math.round(a.pct / 5), null, 'exam', 40);
    S.save();
    S.checkBadges();
  };
  S.setSelf = function (id, v) { state.exam.self[id] = v; S.save(true); };
  S.addCustom = function (text) {
    state.exam.custom.push({ id: 'c' + Date.now().toString(36), text: text, done: false });
    S.save();
  };
  S.toggleCustom = function (id) {
    var c = state.exam.custom.find(function (x) { return x.id === id; });
    if (c) { c.done = !c.done; S.save(); }
  };
  S.removeCustom = function (id) {
    state.exam.custom = state.exam.custom.filter(function (x) { return x.id !== id; });
    S.save();
  };

  /* ---------- rozetler ---------- */
  var BADGES = [
    { id: 'ilk-adim', name: 'İlk Adım', desc: 'İlk dersini tamamladın.', icon: 'sparkle' },
    { id: 'akort', name: 'Kulak Ayarı', desc: 'Akort aletini ilk kez kullandın.', icon: 'fork' },
    { id: 'bos-teller', name: 'Boş Tellerin Dostu', desc: '“Kemanla İlk Temas” ünitesini bitirdin.', icon: 'violin' },
    { id: 'seri-3', name: 'Üç Gün Üst Üste', desc: '3 gün aralıksız çalıştın.', icon: 'flame' },
    { id: 'seri-7', name: 'Bir Hafta Aralıksız', desc: '7 gün aralıksız çalıştın.', icon: 'flame' },
    { id: 'nota-50', name: 'Nota Avcısı', desc: 'Nota Avı’nda toplam 50 doğru cevap.', icon: 'note' },
    { id: 'kulak-20', name: 'Keskin Kulak', desc: 'Kulak eğitiminde toplam 20 doğru cevap.', icon: 'ear' },
    { id: 'ritim-90', name: 'Ritim Ustası', desc: 'Ritim antrenöründe %90 isabet.', icon: 'metronome' },
    { id: 'ilk-parca', name: 'İlk Parça', desc: 'Bir parçayı Çal-Kontrol ile baştan sona çaldın.', icon: 'music' },
    { id: 'gamlar', name: 'Gam Gezgini', desc: 'Re, La ve Sol majör gamlarını Çal-Kontrol ile çaldın.', icon: 'route' },
    { id: 'saat-5', name: 'Beş Saatlik Emek', desc: 'Toplam 5 saat pratik yaptın.', icon: 'clock' },
    { id: 'teori', name: 'Teori Kurdu', desc: 'Bütün teori derslerini bitirdin.', icon: 'book' },
    { id: 'deneme-80', name: 'Yüksek Not', desc: 'Teori ve kulak denemesinde %80 ve üzeri aldın.', icon: 'exam' },
    { id: 'menuet', name: 'Menuet Zarafeti', desc: 'Menuet’in A bölümünü Çal-Kontrol ile bitirdin.', icon: 'trophy' },
    { id: 'plan-21', name: 'Program Tamam', desc: 'Programının bütün günlerini tamamladın.', icon: 'calendar' }
  ];
  S.BADGES = BADGES;
  S.award = function (id) {
    if (state.badges[id]) return;
    var b = BADGES.find(function (x) { return x.id === id; });
    if (!b) return;
    state.badges[id] = Date.now();
    S.save(true);
    U.toast('Rozet kazandın: ' + b.name, 'good', 4800);
    U.bus.emit('badge', b);
  };
  var checking = false;
  S.checkBadges = function () {
    if (checking) return;
    checking = true;
    try {
      var C = KY.content, L = state.lessons, P = state.pieces, T = state.tools;
      var done = function (id) { return L[id] && L[id].done; };
      if (Object.keys(L).some(done)) S.award('ilk-adim');
      var st = S.streak();
      if (st >= 3) S.award('seri-3');
      if (st >= 7) S.award('seri-7');
      if (T.tuner && T.tuner.sessions) S.award('akort');
      if (T.notes && T.notes.correct >= 50) S.award('nota-50');
      if (T.ear && T.ear.correct >= 20) S.award('kulak-20');
      if (T.rhythm && T.rhythm.best >= 90) S.award('ritim-90');
      if (Object.keys(P).some(function (k) { return k.slice(0, 2) === 'p-' && P[k].stars > 0; })) S.award('ilk-parca');
      if (['s-re', 's-la', 's-sol1'].every(function (k) { return P[k] && P[k].stars > 0; })) S.award('gamlar');
      if (S.totalMinutes() >= 300) S.award('saat-5');
      if (state.exam.attempts.some(function (a) { return a.pct >= 80; })) S.award('deneme-80');
      if (P['p-menuet-a'] && P['p-menuet-a'].stars > 0) S.award('menuet');
      if (C && C.units) {
        var u3 = C.units.find(function (u) { return u.id === 'u3'; });
        if (u3 && u3.lessons.every(done)) S.award('bos-teller');
        var theory = [];
        C.units.forEach(function (u) { if (u.theory) theory = theory.concat(u.lessons); });
        if (theory.length && theory.every(done)) S.award('teori');
      }
      var plan = S.plan();
      if (plan.length && plan.every(function (d) { return state.plan[d.n] && state.plan[d.n].done; })) S.award('plan-21');
    } finally { checking = false; }
  };

  /* ---------- yedekleme ---------- */
  S.exportJSON = function () {
    state.backupAt = Date.now();
    S.save(true);
    return JSON.stringify({ app: 'keman-yolculugu', version: 1, exportedAt: new Date().toISOString(), state: state });
  };
  S.importJSON = function (text) {
    var o;
    try { o = JSON.parse(text); } catch (e) { throw new Error('Bu bir Keman Yolculuğu yedeği değil (metin bozuk ya da eksik).'); }
    var s = o && o.state ? o.state : o;
    if (!s || typeof s !== 'object' || !s.profile || !s.lessons) throw new Error('Bu bir Keman Yolculuğu yedeği değil.');
    state = migrate(merge(defaults(), s));
    S.save(true);
    pushRemoteNow();
    U.bus.emit('reload');
  };
  /** Bu tarayıcıda önceki sürümün ilerlemesi var mı? Varsa kısa özetini döndürür. */
  S.oldVersion = function () {
    try {
      var raw = localStorage.getItem(OLD_KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || !o.profile || !o.lessons || !o.profile.onboarded) return null;
      var done = Object.keys(o.lessons).filter(function (k) { return o.lessons[k] && o.lessons[k].done; }).length;
      return { name: o.profile.name || '', lessons: done, raw: raw };
    } catch (e) { return null; }
  };
  /** Önceki sürümdeki ilerlemeyi bu sürüme kopyalar; önceki sürümün kaydı olduğu gibi kalır. */
  S.importOld = function () {
    var o = S.oldVersion();
    if (!o) throw new Error('Önceki sürümde bir ilerleme bulunamadı.');
    S.importJSON(o.raw);
  };
  S.reset = function () {
    var keep = { name: state.profile.name, goal: state.profile.goal, examDate: state.profile.examDate };
    state = defaults();
    state.profile.name = keep.name;
    state.profile.goal = keep.goal;
    state.profile.examDate = keep.examDate;
    state.profile.onboarded = !!keep.goal;
    S.save(true);
    pushRemoteNow();
    U.bus.emit('reload');
  };

  /** Yedek dosyasını indirir (claude.ai önizlemesinde 'downloads' izni kullanılır) */
  S.caps = { downloads: null };
  S.downloadBackup = function () {
    var json = S.exportJSON();
    var name = 'keman-yolculugu-yedek-' + U.today() + '.json';
    if (S.caps.downloads) {
      return S.caps.downloads.save({ filename: name, data: json })
        .then(function () { return 'saved'; })
        .catch(function (e) { return e && e.code === 'declined' ? 'declined' : 'failed'; });
    }
    try {
      var blob = new Blob([json], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = U.h('a', { href: url, download: name });
      document.body.append(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      return Promise.resolve('saved');
    } catch (e) { return Promise.resolve('failed'); }
  };

  /* ---------- claude.ai önizlemesi: kişiye özel bulut kaydı (varsa) ---------- */
  var remote = null, remoteBusy = false, remoteDirty = false, remoteTimer = 0;
  S.remoteStatus = 'none';
  function scheduleRemote(delay) {
    if (!remote) return;
    remoteDirty = true;
    clearTimeout(remoteTimer);
    remoteTimer = setTimeout(flushRemote, delay == null ? 2500 : delay);
  }
  function pushRemoteNow() { if (remote) { remoteDirty = true; flushRemote(); } }
  function flushRemote() {
    if (!remote || remoteBusy || !remoteDirty) return;
    remoteBusy = true; remoteDirty = false;
    remote.ref.set({ json: JSON.stringify(state), updatedAt: state.updatedAt || Date.now() })
      .then(function () { remoteBusy = false; if (remoteDirty) scheduleRemote(); })
      .catch(function (e) {
        remoteBusy = false;
        var code = e && e.code;
        if (code === 'invalid_argument' || code === 'not_granted' || code === 'revoked' || code === 'quota_exceeded' ||
            code === 'capability_disabled' || code === 'capability_removed') {
          remote = null; S.remoteStatus = 'none'; U.bus.emit('remote');
        } else { remoteDirty = true; scheduleRemote(8000); }
      });
  }
  function applyRemote(d) {
    if (!d || !d.json) return 0;
    var ru = d.updatedAt || 0;
    if (ru > (state.updatedAt || 0)) {
      try {
        state = migrate(merge(defaults(), JSON.parse(d.json)));
        saveLocal();
        U.bus.emit('reload');
      } catch (e) { /* bozuk kayıt */ }
    }
    return ru;
  }
  S.initRemote = function () {
    var c = window.claude;
    if (!c || typeof c.use !== 'function') return;
    c.use('downloads').then(function (d) { S.caps.downloads = d || null; }).catch(function () {});
    S.remoteStatus = 'connecting';
    Promise.all([c.use('db'), c.use('user')]).then(function (r) {
      var db = r[0], user = r[1];
      if (!db || !user) throw new Error('yok');
      return user.id().then(function (id) {
        if (!id) throw new Error('kimlik yok');
        var ref = db.doc('data/users/' + id + '/progress');
        return new Promise(function (resolve) {
          var settled = false, unsub = null;
          var timer = setTimeout(function () { if (!settled) { settled = true; if (unsub) unsub(); resolve(null); } }, 12000);
          unsub = ref.onSnapshot(function (snap) {
            if (settled) return;
            var ru = snap.exists ? applyRemote(snap.data()) : 0;
            if (!snap.metadata || !snap.metadata.fromCache) {
              settled = true; clearTimeout(timer);
              setTimeout(function () { if (unsub) unsub(); }, 0);
              resolve({ ref: ref, ru: ru });
            }
          }, function () { if (!settled) { settled = true; clearTimeout(timer); resolve(null); } });
        });
      });
    }).then(function (res) {
      if (!res) { S.remoteStatus = 'none'; U.bus.emit('remote'); return; }
      remote = { ref: res.ref };
      S.remoteStatus = 'on';
      U.bus.emit('remote');
      if ((state.updatedAt || 0) > res.ru) scheduleRemote(500);
    }).catch(function () { S.remoteStatus = 'none'; U.bus.emit('remote'); });
  };

  /** Tarayıcıdan kalıcı depolama iste (Safari/Chrome destekliyorsa) */
  S.requestPersist = function () {
    try {
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    } catch (e) { /* yok say */ }
  };
})();
