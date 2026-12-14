/* Keman Yolculuğu — çalışma programları (keyif için 22 adım, sınav için 23 gün) ve beceri listesi */
(function () {
  'use strict';
  var KY = window.KY;
  var C = (KY.content = KY.content || {});

  function les(id) { return { type: 'lesson', id: id }; }
  function pc(id, text) { return { type: 'piece', id: id, text: text }; }
  function tool(id, text, min) { return { type: 'tool', id: id, text: text, min: min }; }
  function task(text, min) { return { type: 'task', text: text, min: min }; }
  function link(to, text) { return { type: 'link', to: to, text: text }; }

  /* İlk 19 gün iki yolda da aynı: sıfırdan Menuet’e kadar adım adım. */
  var common = [
    { n: 1, title: 'Tanışma', focus: 'Kemanını ve yayını tanı, uygulamayı keşfet.', items: [
      les('u1-hosgeldin'), les('u1-keman'), les('u1-yay'), les('u1-bakim'),
      task('Kemanı çantadan çıkar, yayı ger ve reçine sür', 5)] },
    { n: 2, title: 'Akort ve duruş', focus: 'Telleri akort et, kemanı doğru tut.', items: [
      les('u1-akort'), tool('akort', 'Dört teli akort et', 5), les('u3-durus'), les('u2-sesler')] },
    { n: 3, title: 'Yay tutuşu ve dizek', focus: 'Yayı tutmayı ve dizeği okumayı öğren.', items: [
      les('u3-yaytutus'), task('Kalemle ve yayla tutuş alıştırması', 5), les('u2-dizek'), tool('nota', 'Nota Avı: dizek içi', 5)] },
    { n: 4, title: 'İlk sesler', focus: 'Pizzicato ile boş teller ve ek çizgiler.', items: [
      tool('akort', 'Akort et', 3), les('u3-pizz'), pc('p-pizz'), les('u2-ekcizgi')] },
    { n: 5, title: 'Yayla ilk çekişler', focus: 'Uzun, düz ve temiz yaylar.', items: [
      les('u3-yaycekis'), pc('p-resohbet'), les('u2-degerler'), tool('ritim', 'Ritim Antrenörü, 1. seviye', 5)] },
    { n: 6, title: 'Tel geçişleri', focus: 'Kol seviyeleri, suslar ve ölçüler.', items: [
      les('u3-telgecis'), les('u2-suslar'), les('u2-olcu'), tool('nota', 'Nota Avı: ek çizgilerle', 5)] },
    { n: 7, title: 'Boş tellerle müzik', focus: 'Eşlikle çal, bona okumaya başla.', items: [
      les('u3-bostelmuzik'), pc('p-vals'), pc('p-caysimit'), les('u2-bona'), tool('kulak', 'Kulak: boş teller', 5)] },
    { n: 8, title: 'Sol el ve La teli', focus: 'İlk parmaklar: “1 – 23” kalıbı.', items: [
      les('u4-solel'), les('u4-lateli'), tool('harita', 'Parmak haritasını incele', 5),
      task('İstersen parmak bantlarını yapıştır (akort aletiyle kontrol ederek)', 10)] },
    { n: 9, title: 'Re teli ve ilk şarkılar', focus: 'Re telinde 1 – 2 – 3.', items: [
      les('u4-reteli'), pc('p-corekler'), pc('p-kuzu'), tool('nota', 'Nota Avı: tel ve parmak', 5)] },
    { n: 10, title: 'Re majör gamı', focus: 'İlk gam, ilk arpej, noktalı ritim.', items: [
      les('u4-remajor'), pc('s-re', 'Re majör gamı: Çal-Kontrol ile'), pc('a-re'), les('u5-noktali')] },
    { n: 11, title: 'Şarkı günü', focus: 'Sevdiğin ezgileri çal; diyez ve bemolü öğren.', items: [
      les('u4-ilksarkilar'), pc('p-yildiz'), pc('p-ayisigi'), pc('p-nese'), les('u5-arizalar')] },
    { n: 12, title: 'Mi teli ve La majör', focus: 'En ince tel, yeni gam.', items: [
      les('u6-miteli'), pc('s-la'), pc('p-hans'), les('u5-gam')] },
    { n: 13, title: 'Sol teli ve Sol majör', focus: 'En kalın tel; donanımı okumak.', items: [
      les('u6-solteli'), pc('s-sol1'), les('u5-donanim'), pc('p-jingle')] },
    { n: 14, title: 'Tekrar ve kayıt günü', focus: 'İki haftanın özeti.', items: [
      tool('kayit', 'Bir gamı ve bir şarkıyı kaydet ve dinle', 10), pc('p-ciftlik'),
      tool('desifre', 'Deşifre: kolay seviye', 5), tool('kulak', 'Kulak: tiz mi, pes mi?', 5),
      task('Bu haftanın en zorlandığın dersine geri dön', 10)] },
    { n: 15, title: 'Alçak 2. parmak', focus: 'İkinci parmak kalıbı: “12 – 3”.', items: [
      les('u6-alcak2'), pc('p-jacques'), pc('s-do'), les('u5-terimler')] },
    { n: 16, title: 'İki oktav ve legato', focus: 'Dört tele yayılan gam, bağlı yay.', items: [
      les('u6-solmajor2'), pc('s-sol2'), les('u7-legato'), pc('p-grace')] },
    { n: 17, title: '4. parmak ve staccato', focus: 'Serçe parmak, kesik notalar, etütler.', items: [
      les('u6-dorduncu'), les('u7-staccato'), les('u8-etutler'), pc('e-gecis')] },
    { n: 18, title: 'İfade ve ton', focus: 'Nüanslar, güzel ses, aralıklar.', items: [
      les('u7-nuans'), les('u7-ton'), pc('p-kanon'), les('u5-araliklar')] },
    { n: 19, title: 'Hedef parça: Menuet', focus: 'Parça çalışma yöntemi ve deşifre.', items: [
      les('u8-calismayontemi'), pc('p-menuet-a', 'Menuet: ilk 8 ölçü, yavaş tempoda'), les('u8-desifre'), tool('desifre', 'Deşifre: bir ezgi', 5)] }
  ];

  /* Keyfi için öğrenen: tarih yok, kendi hızında; sonu küçük bir ev konseri. */
  var hobby = [
    { n: 20, title: 'Kulak ve Menuet', focus: 'Kulak eğitimi ve Menuet’in A bölümünün tamamı.', items: [
      les('u8-kulak'), pc('p-menuet-a', 'Menuet A bölümünün tamamı'), pc('p-mozart'), tool('ritim', 'Ritim Antrenörü: bir tur', 5)] },
    { n: 21, title: 'Küçük konser', focus: 'Sevdiklerine çal, kendini dinle.', items: [
      les('u8-sinavgunu'), tool('kayit', 'Sevdiğin iki parçayı baştan sona, durmadan kaydet', 15),
      task('Bir yakınına iki parça çal: küçük bir ev konseri', 10), link('sinav', 'Kendini dene: teori ve kulak denemesi')] },
    { n: 22, title: 'Sırada ne var?', focus: 'Kendine yeni bir hedef seç ve keyifle devam et.', items: [
      pc('p-menuet', 'Menuet’in tamamı: B bölümüne başla'), pc('p-kanon'), tool('desifre', 'Deşifre: yeni bir ezgi', 5),
      task('Parçalar sayfasından kendine yeni bir hedef parça seç', 5)] }
  ];

  /* Sınava hazırlanan: son günler deneme, prova ve sınav arifesi. */
  var exam = [
    { n: 20, title: 'Kulak ve deneme', focus: 'Kulak eğitimi, Menuet A bölümünün tamamı, ilk deneme sınavı.', items: [
      les('u8-kulak'), pc('p-menuet-a', 'Menuet A bölümünün tamamı'), pc('p-mozart'), link('sinav', 'Deneme sınavı (teori ve kulak)')] },
    { n: 21, title: 'Prova günü', focus: 'Sınav gibi bir gün.', items: [
      les('u8-sinavgunu'), link('sinav', 'Deneme sınavı ve öz değerlendirme'),
      tool('kayit', 'Sınav programını baştan sona, durmadan kaydet', 15), task('Zayıf gördüğün iki konuyu tekrar et', 10)] },
    { n: 22, title: 'Esnek gün', focus: 'Geride kalanları tamamla, güçlü yanlarını parlat.', items: [
      task('Plana göre geride kalan günleri tamamla', 15), pc('s-sol2'), pc('p-menuet-a'), tool('nota', 'Nota Avı: 60 saniyelik tur', 5)] },
    { n: 23, title: 'Sınav arifesi', focus: 'Hafif çalış, dinlen.', items: [
      task('Yalnızca 20 dakika: akort, boş teller, gamlar ve parçalar birer kez', 20),
      task('Çantanı hazırla (Sınav Günü listesi)', 5), task('Erken uyu!', 0)] }
  ];

  C.plans = { hobi: common.concat(hobby), sinav: common.concat(exam) };
  C.plan = C.plans.sinav; // eski adı kullanan yerler için

  /** Sınav öz değerlendirme listesi (uygulama becerileri) */
  C.skills = [
    { id: 'akort', text: 'Kemanımı akort aletiyle kendim akort edebiliyorum.', link: '#ders-u1-akort' },
    { id: 'durus', text: 'Keman ve yay tutuşum rahat ve doğru.', link: '#ders-u3-durus' },
    { id: 'bostel', text: 'Dört boş telde düz, temiz, uzun yay çekebiliyorum.', link: '#ders-u3-yaycekis' },
    { id: 'gecis', text: 'Teller arasında temiz geçiş yapabiliyorum.', link: '#ders-u3-telgecis' },
    { id: 're', text: 'Re majör gamı ve arpeji', link: '#parca-s-re' },
    { id: 'la', text: 'La majör gamı ve arpeji', link: '#parca-s-la' },
    { id: 'sol1', text: 'Sol majör gamı (1 oktav)', link: '#parca-s-sol1' },
    { id: 'sol2', text: 'Sol majör gamı (2 oktav) ve arpeji', link: '#parca-s-sol2' },
    { id: 'legato', text: 'Bağlı yay (legato) ile gam çalabiliyorum.', link: '#ders-u7-legato' },
    { id: 'staccato', text: 'Staccato ve nüansları (p, f, crescendo) uygulayabiliyorum.', link: '#ders-u7-staccato' },
    { id: 'etut', text: 'Bir etüdü temiz ve akıcı çalabiliyorum.', link: '#ders-u8-etutler' },
    { id: 'parca', text: 'İki parçayı (ör. Menuet A bölümü ve bir şarkı) baştan sona, durmadan çalabiliyorum.', link: '#parca-p-menuet-a' },
    { id: 'bona', text: 'Nota adlarını ritimde okuyabiliyorum (bona).', link: '#ders-u2-bona' },
    { id: 'desifre', text: 'Kolay bir ezgiyi ilk görüşte çalabiliyorum (deşifre).', link: '#arac-desifre' },
    { id: 'kulak', text: 'Boş telleri ve tiz-pes farkını kulakla tanıyorum.', link: '#arac-kulak' }
  ];
})();
