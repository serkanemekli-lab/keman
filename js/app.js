/* Keman Yolculuğu — uygulama kabuğu: gezinme, yönlendirme, açılış */
(function () {
  'use strict';
  var KY = window.KY, U = KY.U, S = KY.store, V = KY.views, A = KY.audio;
  var h = U.h;
  var APP = (KY.app = {});

  var NAV = [
    { id: 'ana', label: 'Ana sayfa', short: 'Ana', icon: 'home' },
    { id: 'yolculuk', label: 'Yolculuk', short: 'Dersler', icon: 'route' },
    { id: 'parcalar', label: 'Parçalar', short: 'Parçalar', icon: 'music' },
    { id: 'araclar', label: 'Araçlar', short: 'Araçlar', icon: 'fork' },
    { id: 'plan', label: 'Sınav planı', short: 'Plan', icon: 'calendar' },
    { id: 'sinav', label: 'Deneme sınavı', short: 'Sınav', icon: 'exam' },
    { id: 'ilerleme', label: 'İlerleme', short: 'İlerleme', icon: 'chart' },
    { id: 'ayarlar', label: 'Ayarlar', short: 'Ayarlar', icon: 'gear' }
  ];
  /* Keyif modunda “Sınav planı” yerine “Program”, “Deneme sınavı” yerine “Kendini dene” */
  var HOBBY_NAV = {
    plan: { label: 'Program', short: 'Program', icon: 'route' },
    sinav: { label: 'Kendini dene', short: 'Dene', icon: 'exam' }
  };
  function navItems() {
    if (S.isExam()) return NAV;
    return NAV.map(function (n) { var o = HOBBY_NAV[n.id]; return o ? { id: n.id, label: o.label, short: o.short, icon: o.icon } : n; });
  }
  var TABS = ['ana', 'yolculuk', 'parcalar', 'araclar'];
  var SECTION_OF = { ders: 'yolculuk', parca: 'parcalar', arac: 'araclar' };
  function titleOf(sec) {
    var n = navItems().find(function (x) { return x.id === sec; });
    return n ? n.label : '';
  }

  function parse() {
    var hash = (location.hash || '').replace(/^#/, '');
    try { hash = decodeURIComponent(hash); } catch (e) { /* olduğu gibi */ }
    if (!hash) return { page: 'ana', arg: null };
    var i = hash.indexOf('-');
    return { page: i < 0 ? hash : hash.slice(0, i), arg: i < 0 ? null : hash.slice(i + 1) };
  }

  APP.applyTheme = function () {
    var t = S.get().profile.theme;
    if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
    else document.documentElement.removeAttribute('data-theme');
  };

  /* ---------- kabuk ---------- */
  var navLinks = {}, tabLinks = {}, timerPill, xpBox, viewEl, moreSheet;
  function buildShell() {
    var root = U.$('#app');
    var NAV = navItems();
    navLinks = {}; tabLinks = {};
    U.clear(root);
    var brand = h('a', { class: 'brand', href: '#ana', 'aria-label': 'Keman Yolculuğu ana sayfa' },
      h('span', { class: 'brand-mark' }, U.icon('violin')),
      h('span', { class: 'brand-text' }, h('strong', null, 'Keman'), h('span', null, 'Yolculuğu')));
    var nav = h('nav', { class: 'side-nav', 'aria-label': 'Ana menü' });
    NAV.forEach(function (n) {
      var a = h('a', { href: '#' + n.id, class: 'nav-link' }, U.icon(n.icon), h('span', null, n.label));
      navLinks[n.id] = a;
      nav.append(a);
    });
    timerPill = h('a', { class: 'timer-pill', href: '#ana', hidden: true, title: 'Pratik zamanlayıcı çalışıyor' });
    xpBox = h('a', { class: 'side-xp', href: '#ilerleme' });
    var sidebar = h('aside', { class: 'sidebar' }, brand, nav, h('div', { class: 'side-foot' }, timerPill, xpBox));

    viewEl = h('main', { id: 'view', class: 'view', tabindex: '-1' });
    var topbar = h('header', { class: 'topbar' },
      h('a', { class: 'brand brand-sm', href: '#ana' }, h('span', { class: 'brand-mark' }, U.icon('violin')), h('strong', null, 'Keman Yolculuğu')),
      timerPill.cloneNode(true));
    topbar.lastChild.classList.add('timer-pill-top');

    var tabbar = h('nav', { class: 'tabbar', 'aria-label': 'Alt menü' });
    TABS.forEach(function (id) {
      var n = NAV.find(function (x) { return x.id === id; });
      var a = h('a', { href: '#' + id, class: 'tab' }, U.icon(n.icon), h('span', null, n.short));
      tabLinks[id] = a;
      tabbar.append(a);
    });
    var moreBtn = h('button', { class: 'tab', type: 'button', 'aria-haspopup': 'true', 'aria-expanded': 'false' }, U.icon('menu'), h('span', null, 'Diğer'));
    moreSheet = h('div', { class: 'more-sheet', hidden: true });
    NAV.filter(function (n) { return TABS.indexOf(n.id) < 0; }).forEach(function (n) {
      moreSheet.append(h('a', { href: '#' + n.id, class: 'nav-link' }, U.icon(n.icon), h('span', null, n.label)));
    });
    moreBtn.addEventListener('click', function () {
      var open = moreSheet.hidden;
      moreSheet.hidden = !open;
      moreBtn.setAttribute('aria-expanded', String(open));
    });
    moreSheet.addEventListener('click', function () { moreSheet.hidden = true; moreBtn.setAttribute('aria-expanded', 'false'); });
    tabLinks.__more = moreBtn;
    tabbar.append(moreBtn);

    var skip = h('a', { class: 'skip-link', href: '#view', onClick: function (e) { e.preventDefault(); viewEl.focus(); } }, 'İçeriğe geç');
    root.append(skip, sidebar, h('div', { class: 'main-col' }, topbar, viewEl), tabbar, moreSheet);
    updateSide();
  }

  function updateSide() {
    var st = S.get(), lv = S.level();
    U.clear(xpBox).append(
      h('span', { class: 'sx-row' }, h('span', { class: 'sx-level' }, lv.name), h('span', { class: 'sx-streak' }, U.icon('flame'), String(S.streak()))),
      h('span', { class: 'bar thin' }, h('span', { style: { width: lv.pct + '%' } })),
      h('span', { class: 'muted small' }, st.xp + ' puan' + (lv.next ? ' · sonraki ' + lv.nextName : '')));
    updateTimer();
  }
  function updateTimer() {
    var running = S.get().timer.running, el = S.timerElapsed();
    var txt = U.fmtTime(el / 1000);
    U.$$('.timer-pill').forEach(function (p) {
      p.hidden = !(running || el > 0);
      p.classList.toggle('paused', !running);
      U.clear(p).append(U.icon(running ? 'clock' : 'pause'), h('span', null, txt));
    });
  }

  /* ---------- yönlendirme ---------- */
  function render() {
    V.leave();
    if (KY.Score) KY.Score.destroyAll();
    A.metronome.stop();
    A.stopAll();
    var r = parse();
    var fn = V[r.page];
    if (r.page === 'onboarding' || r.page === 'leave' || typeof fn !== 'function' || /^(pieceCard|readiness|backupCard|notFound|error|onLeave)$/.test(r.page)) fn = null;
    var el;
    try { el = fn ? fn(r.arg) : V.notFound(); }
    catch (e) { console.error(e); el = V.error(e); }
    U.clear(viewEl).append(el);
    var sec = SECTION_OF[r.page] || r.page;
    Object.keys(navLinks).forEach(function (k) { if (navLinks[k].setAttribute) { if (k === sec) navLinks[k].setAttribute('aria-current', 'page'); else navLinks[k].removeAttribute('aria-current'); } });
    Object.keys(tabLinks).forEach(function (k) { if (k !== '__more') { if (k === sec) tabLinks[k].setAttribute('aria-current', 'page'); else tabLinks[k].removeAttribute('aria-current'); } });
    if (tabLinks.__more) tabLinks.__more.classList.toggle('active', TABS.indexOf(sec) < 0);
    var t = titleOf(sec);
    if (r.page === 'ders' && KY.content.lessons[r.arg]) t = KY.content.lessons[r.arg].title;
    if (r.page === 'parca' && KY.content.pieceById[r.arg]) t = KY.content.pieceById[r.arg].title;
    if (r.page === 'arac') { var tl = KY.tools.list.find(function (x) { return x.id === r.arg; }); if (tl) t = tl.name; }
    document.title = (t ? t + ' · ' : '') + 'Keman Yolculuğu';
    window.scrollTo(0, 0);
  }
  APP.render = render;
  /** Hedef değişince menü adları da değişir: kabuğu baştan kurup sayfayı yeniden çizer */
  APP.rebuild = function () { buildShell(); render(); };

  /* ---------- çevrimdışı çalışma ---------- */
  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    var secure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    // claude.ai önizlemesinde ya da bir çerçevenin içinde çalışırken kurma
    if (!secure || window.top !== window.self || window.claude) return;
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').catch(function (e) { console.warn('Çevrimdışı mod kurulamadı:', e); });
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (hadController) U.toast('Uygulamanın yeni sürümü indirildi. Bir sonraki açılışta kullanılacak.', 'info', 5000);
      hadController = true;
    });
  }

  /* ---------- açılış ---------- */
  function boot() {
    APP.applyTheme();
    buildShell();
    S.requestPersist();
    S.initRemote();
    S.checkBadges();
    window.addEventListener('hashchange', render);
    U.bus.on('state', U.debounce(updateSide, 120));
    // yedek ya da başka cihazdan gelen kayıt hedefi değiştirmiş olabilir: menüyü de yeniden kur
    U.bus.on('reload', function () { APP.applyTheme(); buildShell(); updateSide(); render(); });
    U.bus.on('remote', updateSide);
    setInterval(updateTimer, 1000);
    // ilk dokunuşta ses motorunu hazırla (tarayıcılar sesi kullanıcı etkileşimiyle açar)
    var unlock = function () { try { A.ctx(); } catch (e) { /* ses yok */ } window.removeEventListener('pointerdown', unlock); window.removeEventListener('keydown', unlock); };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    // zamanlayıcı açıkken sayfa kapanırsa süre kaybolmasın
    window.addEventListener('pagehide', function () { S.save(true); });
    render();
    if (!S.get().profile.onboarded) V.onboarding(function () { APP.rebuild(); });
    registerSW();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
