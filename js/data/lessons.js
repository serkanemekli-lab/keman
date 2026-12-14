/* Keman Yolculuğu — müfredat: 8 ünite, 43 ders (sıfırdan başlangıç seviyesinin sonuna) */
(function () {
  'use strict';
  var KY = window.KY;
  var C = (KY.content = KY.content || {});

  /* ---------- kısaltmalar ---------- */
  function P(html) { return { t: 'p', html: html }; }
  function H(text) { return { t: 'h', text: text }; }
  function LI(items, ordered) { return { t: 'list', items: items, ordered: !!ordered }; }
  function TIP(html, kind) { return { t: 'tip', html: html, kind: kind || 'tip' }; }
  function ABC(abc, cap, o) { var b = { t: 'abc', abc: abc, cap: cap }; if (o) Object.keys(o).forEach(function (k) { b[k] = o[k]; }); return b; }
  function PIECE(id) { return { t: 'piece', id: id }; }
  function WID(name, opts) { return { t: 'widget', name: name, opts: opts }; }
  function TOOL(id, label) { return { t: 'tool', id: id, label: label }; }
  function STEPS(items) { return { t: 'steps', items: items }; }
  function TABLE(head, rows) { return { t: 'table', head: head, rows: rows }; }
  function CHECK(items) { return { t: 'check', items: items }; }
  function LINK(to, label) { return { t: 'link', to: to, label: label }; }
  function mc(q, opts, a, ex, abc) { var o = { q: q, opts: opts, a: a, ex: ex }; if (abc) o.abc = abc; return o; }
  function tf(q, a, ex) { return { type: 'tf', q: q, a: a, ex: ex }; }
  function gen(type, n, extra) { var o = { type: type, n: n || 1 }; if (extra) Object.keys(extra).forEach(function (k) { o[k] = extra[k]; }); return o; }
  function note1(n) { return 'X:1\nL:1/1\nK:C\n' + n + '|]'; }

  C.units = [
    { id: 'u1', n: 1, title: 'Başlarken', sub: 'Keman, yay, bakım ve akort' },
    { id: 'u2', n: 2, title: 'Müziğin Dili I', sub: 'Notalar, dizek, ritim ve ölçü', theory: true },
    { id: 'u3', n: 3, title: 'Kemanla İlk Temas', sub: 'Duruş, yay tutuşu ve boş teller' },
    { id: 'u4', n: 4, title: 'Birinci Pozisyon', sub: 'La ve Re tellerinde ilk notalar' },
    { id: 'u5', n: 5, title: 'Müziğin Dili II', sub: 'Değiştiriciler, gam, donanım ve terimler', theory: true },
    { id: 'u6', n: 6, title: 'Dört Tel, İki Kalıp', sub: 'Mi ve Sol telleri, alçak 2, dördüncü parmak' },
    { id: 'u7', n: 7, title: 'Yay ve İfade', sub: 'Legato, staccato, nüans ve güzel ton' },
    { id: 'u8', n: 8, title: 'Bir Adım Öteye', sub: 'Etüt, parça çalışma, deşifre, kulak ve sahne' }
  ];

  var L = [];

  /* ================= ÜNİTE 1 · BAŞLARKEN ================= */
  L.push({
    id: 'u1-hosgeldin', unit: 'u1', title: 'Hoş geldin! Nasıl çalışacağız?', min: 10, cat: 'genel',
    goals: ['Uygulamanın bölümlerini tanımak', 'Yolculuğun sonunda neler yapabileceğini görmek', 'Günlük çalışma rutinini kurmak'],
    blocks: [
      P('Merhaba! Bu uygulama, kemanı sıfırdan ya da uzun bir aradan sonra yeniden öğrenmek isteyenler için yazıldı. Hiç nota bilmesen de olur; her şeyi adım adım birlikte öğreneceğiz. Amaç konser vermek değil: kemanı keyifle çalmak ve her gün biraz ilerlediğini hissetmek.'),
      H('Yolculuğun sonunda'),
      P('Bu yolculuk, kursların başlangıç seviyesinde beklediği becerilere göre kuruldu. Sonunda şunları yapabiliyor olacaksın:'),
      LI([
        'Kemanı ve yayı doğru tutmak, rahat bir duruş',
        'Boş tellerde temiz, cızırtısız ses',
        'Birinci pozisyonda dört telin notalarını bilmek',
        'Re, La ve Sol majör gamları ve arpejleri',
        'Kolay bir etüt ve bir iki kısa parça',
        'Nota ve ritim okuma (bona), kısa bir deşifre',
        'Temel teori: nota değerleri, ölçü, diyez-bemol, donanım, terimler',
        'Basit kulak soruları: hangi ses daha tiz, hangi boş tel çalıyor'
      ]),
      TIP('Bir kursun ya da okulun seviye sınavına hazırlanıyorsan <b>Ayarlar</b>’da “Sınava hazırlanıyorum”u seç: geri sayım, gün gün sınav planı ve deneme sınavı açılır. Kursa sınavda tam olarak ne istendiğini de sor; bir liste verirlerse “Kursun istedikleri” bölümüne ekle.', 'info'),
      H('Uygulamada neler var?'),
      LI([
        '<b>Yolculuk:</b> 8 ünitede 43 ders. Sırayla gitmen önerilir ama istediğin derse girebilirsin.',
        '<b>Parçalar:</b> boş tel parçalarından Menuet’e kadar ezgiler. Dinle, eşlikle çal ya da “Çal-Kontrol” ile mikrofon seni dinlesin.',
        '<b>Araçlar:</b> akort aleti, metronom, Nota Avı, parmak haritası, kulak eğitimi, ritim antrenörü, deşifre ve kayıt.',
        '<b>Program:</b> her gün ne çalışacağın, adım adım. Sınava hazırlanıyorsan sınav tarihine göre gün gün bir plan.',
        '<b>İlerleme:</b> pratik süren, serin ve rozetlerin. Her şey bu cihazda otomatik kaydedilir.'
      ]),
      H('Günlük rutin (30–45 dakika)'),
      STEPS([
        ['Isınma · 5 dk', 'Akort et. Boş tellerde uzun, yavaş yaylar çek.'],
        ['Yeni konu · 10–15 dk', 'Günün dersini oku, örnekleri dinle, testini çöz.'],
        ['Çalma · 15 dk', 'Gam ve parçalar: önce yavaş, sonra Çal-Kontrol ile.'],
        ['Oyun · 5 dk', 'Nota Avı ya da kulak eğitimi.']
      ]),
      TIP('İlk günlerde parmak uçlarının biraz acıması normaldir, birkaç günde alışır. Ama bilekte, omuzda ya da boyunda ağrı olursa dur ve dinlen. Her 20–25 dakikada kısa bir mola ver.', 'warn'),
      TIP('Her gün kısa çalışmak, haftada bir uzun çalışmaktan çok daha etkilidir. Beyin öğrendiklerini uykuda pekiştirir.', 'fun')
    ],
    quiz: [
      mc('Hangi çalışma düzeni daha etkilidir?', ['Her gün 25 dakika', 'Haftada bir gün 3 saat', 'Ayda bir kez bütün gün'], 0, 'Kısa ama her gün yapılan pratik, kas hafızasını en iyi geliştirir.'),
      tf('İlk günlerde parmak uçlarının biraz acıması normaldir.', true, 'Evet, birkaç günde alışır. Bilek ya da omuz ağrısı ise normal değildir; mola ver.'),
      mc('Çalarken bileğinde ya da omzunda ağrı olursa ne yapmalısın?', ['Durup dinlenmek', 'Daha sıkı tutup devam etmek', 'Daha hızlı çalmak'], 0, 'Ağrı, bir yerde gereksiz gerginlik olduğunu gösterir. Dinlen, sonra duruşunu gözden geçir.')
    ]
  });

  L.push({
    id: 'u1-keman', unit: 'u1', title: 'Kemanı tanıyalım', min: 12, cat: 'keman',
    goals: ['Kemanın bölümlerinin adlarını ve görevlerini öğrenmek', 'Dört telin adlarını bilmek'],
    blocks: [
      P('Kemanın her parçasının bir görevi var. Bunları bilmek hem derslerde işine yarar hem de kemanına iyi bakmanı sağlar. Numaralara dokunarak her parçayı incele.'),
      WID('violinParts'),
      TIP('Kemanın içindeki küçük çubuğa Türkçede <b>ruh</b> denir (İtalyancada da <i>anima</i>, yani ruh). Kemanın sesini çok etkiler; yeri milimetrik ayarlanır.', 'fun'),
      H('Dört tel'),
      P('Kemanın dört teli kalından inceye <b>Sol, Re, La, Mi</b>’dir; harflerle G, D, A, E. Kemanı çalma pozisyonunda tuttuğunda en kalın Sol teli solda, en ince Mi teli sağda kalır.'),
      P('Kemanı taşırken sapından ve gövdesinden tut; eşiğe ve tellere bastırma. Kemanı hiçbir zaman sıcak bir kaloriferin yanında ya da güneşte bırakma.')
    ],
    quiz: [
      mc('Telleri taşıyan ve titreşimi gövdeye ileten parça hangisi?', ['Eşik (köprü)', 'Çenelik', 'Üst eşik', 'Kuyruk takozu'], 0),
      mc('Küçük akort ayarları için ne kullanılır?', ['İnce akort vidaları', 'Burgular', 'Çenelik', 'Alt düğme'], 0, 'Burgular büyük ayarlar, ince akort vidaları küçük ayarlar içindir.'),
      mc('Kemanın en kalın (en pes) teli hangisi?', ['Sol', 'Re', 'La', 'Mi'], 0),
      mc('Klavye (parmaklık) genellikle hangi ağaçtan yapılır?', ['Abanoz', 'Ladin', 'Çam', 'Meşe'], 0),
      tf('Eşik gövdeye yapıştırılmıştır.', false, 'Hayır; eşik yalnızca tellerin baskısıyla durur. Bu yüzden tel değiştirirken dikkatli olmak gerekir.'),
      mc('Ruh (ses direği) nerededir?', ['Gövdenin içinde, eşiğin Mi teli ayağına yakın', 'Burguluğun içinde', 'Çeneliğin altında', 'Klavyenin ucunda'], 0)
    ]
  });

  L.push({
    id: 'u1-yay', unit: 'u1', title: 'Yay ve reçine', min: 10, cat: 'keman',
    goals: ['Yayın bölümlerini tanımak', 'Yayı germeyi ve gevşetmeyi öğrenmek', 'Reçineyi doğru kullanmak'],
    blocks: [
      WID('bowParts'),
      H('Yayı germek ve gevşetmek'),
      STEPS([
        ['Ger', 'Vidayı saat yönünde çevirerek kılı ger. Çubuk ile kıl arasında, ortada yaklaşık bir kalem kalınlığı (≈1 cm) boşluk kalsın.'],
        ['Fazla germe', 'Çubuğun içe doğru hafif kavisi kaybolmamalı. Çubuk dümdüz olana kadar germe.'],
        ['Gevşet', 'Çalışma bitince vidayı ters çevirip kılı gevşet. Gergin bırakılan yay zamanla kavisini kaybeder.']
      ]),
      H('Reçine'),
      P('Reçine (kolofan), kılın tele “tutunmasını” sağlar. Reçinesiz yay neredeyse hiç ses çıkarmaz. Kılı reçinenin üzerinde topuktan uca birkaç kez sürt.'),
      TIP('Yıllardır kullanılmamış ya da yeni değiştirilmiş kıl çok reçine ister: ilk seferde 15–20 kez sürtmen gerekebilir. Yeni reçinenin yüzeyi çok pürüzsüzse hafifçe çizmek işe yarar.', 'warn'),
      LI([
        'Kıllara parmağınla dokunma; deri yağı kılın tutmasını bozar.',
        'Her çalışmada 3–4 sürtme genelde yeter; fazlası tozlu, cızırtılı ses yapar.',
        'Çalıştıktan sonra tellerdeki ve kapaktaki reçine tozunu yumuşak, kuru bir bezle sil.'
      ])
    ],
    quiz: [
      mc('Çalmadan önce yayın kılı ne kadar gerilmeli?', ['Çubukla kıl arasında yaklaşık bir kalem kalınlığı kalacak kadar', 'Çubuk tamamen düzleşene kadar', 'Hiç gerilmemeli', 'Kıl çubuğa değecek kadar'], 0),
      tf('Çalışma bitince yayı gevşetmek gerekir.', true),
      mc('Reçinenin görevi nedir?', ['Kılın tele tutunup onu titreştirmesini sağlamak', 'Teli parlatmak', 'Ahşabı korumak', 'Kemanı akort etmek'], 0),
      mc('Yayın kılı geleneksel olarak neyden yapılır?', ['At kılından', 'Naylondan', 'Çelikten', 'Pamuktan'], 0, 'Geleneksel olarak at kılı kullanılır; ucuz yaylarda sentetik kıl da olabilir.'),
      mc('Başparmak yayın neresine gelir?', ['Topuk ile çubuğun birleştiği yere', 'Yayın ucuna', 'Kılın üzerine', 'Vidanın üzerine'], 0)
    ]
  });

  L.push({
    id: 'u1-bakim', unit: 'u1', title: 'Bekleyen kemanı hazırlamak', min: 15, cat: 'keman',
    goals: ['Uzun süre kullanılmamış kemanı kontrol etmek', 'Ne zaman bir lütiyeye gitmek gerektiğini bilmek'],
    blocks: [
      P('Kemanın uzun süre kullanılmadıysa önce küçük bir sağlık kontrolü yapalım. Bunların çoğunu kendin görebilirsin; emin olmadığında bir keman yapımcısına (<b>lütiye</b>) danış. Her maddeyi kontrol ettikçe işaretle.'),
      CHECK([
        '<b>Eşik:</b> Yandan bak. Kuyruk tarafındaki yüzü kapağa dik mi, öne ya da arkaya yatmış mı?',
        '<b>Teller:</b> Paslı, açılmış ya da sarımı bozuk tel var mı? Yıllanmış teller akort tutmaz, sesi boğuk yapar; yeni bir tel takımı iyi bir yatırımdır.',
        '<b>Burgular:</b> Çevirince kayıyor ya da çok sıkışıyor mu? Kayan burgu için burgu macunu kullanılır.',
        '<b>İnce akort vidaları:</b> Ortalarda mı? Sonuna kadar sıkılmış vida kapağı çizebilir.',
        '<b>Yay kılı:</b> Çok kopmuş, kararmış ya da seyrelmiş mi? Kıl değişimi lütiyede yapılır.',
        '<b>Gövde:</b> Çatlak ya da açılmış kenar var mı? Hafifçe tıklatınca vızıltı geliyor mu?',
        '<b>Ruh:</b> Mi teli tarafındaki f deliğinden bak: içeride dik duran çubuğu görüyor musun?',
        '<b>Omuzluk ve reçine:</b> Omuzluk rahat tutuş sağlar; eski reçine kurumuşsa yenisini al.'
      ]),
      TIP('Tel değiştirirken telleri birer birer değiştir. Hepsini birden çıkarırsan eşik düşer, ruh yerinden oynayabilir.', 'warn'),
      TIP('Ruh düşmüşse kemanı çalma; telleri biraz gevşetip bir lütiyeye götür. Eşik ayarı, tel değişimi ve yay kılı bir lütiye için genellikle hızlı işlerdir, telaşlanma.')
    ],
    quiz: [
      mc('Telleri değiştirirken doğru yöntem hangisi?', ['Teker teker değiştirmek', 'Hepsini birden çıkarmak', 'Önce eşiği çıkarmak'], 0),
      mc('Ruh (ses direği) düşmüşse ne yapmalısın?', ['Kemanı çalmayıp telleri gevşetmek ve lütiyeye götürmek', 'Çalmaya devam etmek', 'f deliğinden kendin yerleştirmeye çalışmak'], 0),
      tf('Eşiğin kuyruk tarafındaki yüzü kapağa dik durmalıdır.', true)
    ]
  });

  L.push({
    id: 'u1-akort', unit: 'u1', title: 'Akort: telleri doğru sese getirmek', min: 15, cat: 'keman',
    goals: ['Boş tellerin seslerini tanımak', 'Akort aletiyle ve ince akort vidalarıyla akort etmek', 'Burguyu güvenle kullanmak'],
    blocks: [
      P('Akort, her telin doğru yükseklikte ses vermesidir. Keman her gün akort edilir; sıcaklık ve nem değiştikçe teller hafifçe gevşer ya da gerilir.'),
      WID('openStrings'),
      P('Komşu teller arasındaki aralık <b>tam beşli</b>dir (5’li): Sol’den Re’ye, Re’den La’ya, La’dan Mi’ye hep beşli. Referans olarak genelde <b>La = 440 Hz</b> kullanılır.'),
      H('Akort aletiyle akort'),
      STEPS([
        ['Aleti aç', 'Araçlar menüsünden <b>Akort Aleti</b>’ni aç, “Mikrofonu aç”a bas ve izin ver.'],
        ['Teli çal', 'La telini pizzicato (parmakla çekerek) ya da yayla çal.'],
        ['Ayarla', 'İbre soldaysa ses pestir: ince akort vidasını saat yönünde çevir. Sağdaysa tizdir: ters yöne çevir.'],
        ['Sıradaki tel', 'İbre ortada ve yeşil olunca sıradaki tele geç: Re, Sol ve en son Mi.']
      ]),
      TOOL('akort', 'Akort Aletini aç'),
      H('Burgu ile kaba ayar'),
      P('Ses çok uzaksa (yarım sesten fazla) burgu kullanılır. Kemanı dizine dik koy, burguyu tutarken hafifçe içeri bastırarak çok az çevir. Teli hedefin biraz altından yukarı doğru getir; böylece burgu yerine oturur.'),
      TIP('Mi teli çok incedir ve kolay kopar. Mi telini mümkün olduğunca ince akort vidasıyla ayarla; ses çok uzaksa burguyu çok az ve dikkatle çevir. Hiçbir teli hedefin çok üstüne germe.', 'warn')
    ],
    quiz: [
      mc('Kemanın telleri kalından inceye nasıl sıralanır?', ['Sol – Re – La – Mi', 'Mi – La – Re – Sol', 'Do – Re – Mi – Fa', 'La – Re – Sol – Mi'], 0),
      mc('Akort aletinde ibre soldaysa ses nasıldır?', ['Pes (alçak): teli biraz germek gerekir', 'Tiz: teli gevşetmek gerekir', 'Tam doğru'], 0),
      mc('İnce akort vidasını saat yönünde çevirirsen ne olur?', ['Ses tizleşir', 'Ses pesleşir', 'Hiçbir şey değişmez'], 0),
      mc('Komşu iki boş tel arasındaki aralık nedir?', ['Tam beşli (5’li)', 'Üçlü', 'Oktav', 'İkili'], 0),
      gen('string', 2),
      mc('Referans La sesi genelde kaç Hz’dir?', ['440 Hz', '220 Hz', '1000 Hz', '100 Hz'], 0)
    ]
  });

  /* ================= ÜNİTE 2 · MÜZİĞİN DİLİ I ================= */
  L.push({
    id: 'u2-sesler', unit: 'u2', title: 'Sesler ve nota adları', min: 10, cat: 'nota',
    goals: ['Yedi nota adını sırayla bilmek', 'Oktav kavramını anlamak', 'Harf sistemini tanımak'],
    blocks: [
      P('Müzikte her sesin bir yüksekliği vardır: bazıları kalın (<b>pes</b>), bazıları ince (<b>tiz</b>). Bu sesleri adlandırmak için yedi temel ad kullanırız:'),
      P('<span class="big-line">Do · Re · Mi · Fa · Sol · La · Si</span>'),
      P('Si’den sonra yine Do gelir ama bir öncekinden daha incedir. İki Do arasındaki uzaklığa <b>oktav</b> denir. Yani adlar yedi tane; sesler ise kalından inceye tekrar ederek devam eder.'),
      WID('keyboard', { from: 60, to: 72, legend: 'Tuşlara dokun ve dinle: soldan sağa sesler inceliyor.' }),
      H('Harf sistemi'),
      P('Birçok ülkede aynı sesler harflerle yazılır. Keman tellerinin G-D-A-E diye anılması buradan gelir. Ayarlardan nota adlarını harfle göstermeyi seçebilirsin.'),
      TABLE(['Solfej', 'Harf'], [['Do', 'C'], ['Re', 'D'], ['Mi', 'E'], ['Fa', 'F'], ['Sol', 'G'], ['La', 'A'], ['Si', 'B']])
    ],
    quiz: [
      mc('Re’den sonra hangi nota gelir?', ['Mi', 'Fa', 'Do', 'Sol'], 0),
      mc('Si’den sonra hangi nota gelir?', ['Do (bir oktav yukarıdaki)', 'La', 'Re', 'Sol'], 0),
      mc('Harf sisteminde La hangi harftir?', ['A', 'L', 'C', 'E'], 0),
      mc('G harfi hangi notadır?', ['Sol', 'Re', 'La', 'Do'], 0),
      gen('hl', 2),
      mc('Oktav nedir?', ['Aynı adlı iki ses arasındaki uzaklık (ör. Do’dan sonraki Do’ya)', 'İki komşu nota arası', 'Bir tür keman', 'Bir nüans işareti'], 0)
    ]
  });

  L.push({
    id: 'u2-dizek', unit: 'u2', title: 'Dizek ve Sol anahtarı', min: 15, cat: 'nota',
    goals: ['Dizekteki çizgi ve aralık notalarını okumak', 'Sol anahtarının anlamını bilmek'],
    blocks: [
      P('Notalar <b>dizek</b> (porte) denen beş çizginin üzerine yazılır. Çizgiler ve aralıklar aşağıdan yukarıya sayılır: 1. çizgi en alttadır. Nota ne kadar yukarıdaysa ses o kadar incedir.'),
      P('Dizeğin başındaki <b>Sol anahtarı</b> ikinci çizgiden başlar ve o çizgideki notanın Sol olduğunu söyler. Keman müziği hep Sol anahtarıyla yazılır.'),
      ABC('X:1\nL:1/4\nK:C\nE G B d f |]', 'Çizgilerdeki notalar (aşağıdan yukarı): Mi – Sol – Si – Re – Fa. Notalara dokunarak da dinleyebilirsin.', { names: true }),
      ABC('X:1\nL:1/4\nK:C\nF A c e |]', 'Aralıklardaki notalar: Fa – La – Do – Mi. Yan yana okuyunca “FA-LA-DO-Mİ”.', { names: true }),
      ABC('X:1\nL:1/4\nK:C\nE F G A B c d e f |]', 'Dizeğin tamamı: çizgi, aralık, çizgi, aralık… Her adım bir sonraki nota.', { names: true }),
      TIP('Akılda tutma: çizgiler için “<b>Mi</b>nik <b>Sol</b>ucan <b>Si</b>nemaya <b>Re</b>çelle <b>Fa</b>rkında olmadan girdi”; aralıklar zaten bir kelime gibi: <b>FA-LA-DO-Mİ</b>.', 'fun'),
      TOOL('nota', 'Nota Avı’nda dene')
    ],
    quiz: [
      gen('note', 5, { min: 64, max: 77 }),
      mc('Sol anahtarı hangi çizgideki notanın Sol olduğunu gösterir?', ['2. çizgi', '1. çizgi', '3. çizgi', '5. çizgi'], 0),
      mc('Dizekte kaç çizgi vardır?', ['5', '4', '6', '7'], 0)
    ]
  });

  L.push({
    id: 'u2-ekcizgi', unit: 'u2', title: 'Ek çizgiler ve kemanın sesleri', min: 12, cat: 'nota',
    goals: ['Dizeğin altındaki ve üstündeki notaları okumak', 'Boş tellerin dizekteki yerini bilmek'],
    blocks: [
      P('Dizeğe sığmayan sesler için kısa <b>ek çizgiler</b> kullanılır. Kemanın en kalın sesi olan boş Sol teli bile dizeğin altına iner!'),
      ABC('X:1\nL:1/4\nK:C\nD C B, A, G, |]', 'Dizeğin altı: Re (dizeğin hemen altında), Do (1. ek çizgi), Si, La (2. ek çizgi), Sol (2. ek çizginin altında).', { names: true }),
      ABC('X:1\nL:1/4\nK:C\ng a b c\' |]', 'Dizeğin üstü: Sol, La (1. ek çizgi), Si, Do (2. ek çizgi).', { names: true }),
      H('Boş teller dizekte'),
      ABC('X:1\nL:1/2\nK:C\nG, D A e |]', 'Sol teli: iki ek çizginin altı · Re teli: dizeğin hemen altı · La teli: 2. aralık · Mi teli: 4. aralık.', { names: true }),
      TIP('Ek çizgileri saymaya dizeğe en yakın olandan başla. Do4 (orta Do) dizeğin altındaki ilk ek çizgidedir.'),
      TOOL('nota', 'Nota Avı: “Ek çizgilerle” seviyesi')
    ],
    quiz: [
      gen('note', 5, { min: 55, max: 83 }),
      mc('Boş La teli dizekte nerede yazılır?', ['2. aralıkta', '1. çizgide', '2. ek çizgide', '4. aralıkta'], 0),
      mc('Kemanın en pes sesi hangisidir?', ['Sol (boş Sol teli)', 'Do', 'Re', 'Mi'], 0),
      mc('Boş Mi teli dizekte nerededir?', ['4. aralıkta (en üst aralık)', 'Dizeğin altında', '1. çizgide', '3. çizgide'], 0)
    ]
  });

  L.push({
    id: 'u2-degerler', unit: 'u2', title: 'Nota değerleri', min: 15, cat: 'ritim',
    goals: ['Birlik, ikilik, dörtlük, sekizlik ve onaltılığı tanımak', 'Vuruş saymak', 'Ritmi kelimelerle söylemek'],
    blocks: [
      P('Notanın biçimi ne kadar uzun çalınacağını gösterir. Uzunluğu <b>vuruş</b> ile sayarız; vuruş, ayağınla tempo tutarken attığın her adım gibidir.'),
      WID('noteValues'),
      LI([
        '<b>Birlik</b> (içi boş, sapsız): 4 vuruş',
        '<b>İkilik</b> (içi boş, saplı): 2 vuruş',
        '<b>Dörtlük</b> (içi dolu, saplı): 1 vuruş',
        '<b>Sekizlik</b> (bir çengelli): ½ vuruş. Yan yana gelince çengeller <b>kiriş</b>e dönüşür.',
        '<b>Onaltılık</b> (iki çengelli ya da çift kirişli): ¼ vuruş'
      ]),
      P('Bir birlik = iki ikilik = dört dörtlük = sekiz sekizlik. Her değer bir öncekinin yarısıdır.'),
      H('Türkçe kelimelerle ritim'),
      P('Ritmi söyleyerek öğrenmek her şeyi kolaylaştırır. Bir vuruşa sığan kelimeleri düşün:'),
      WID('rhythmWords'),
      TIP('Ritmi önce el çırparak ya da kelimelerle söyle, sonra kemanda çal. Ritim Antrenörü tam bunun için.'),
      TOOL('ritim', 'Ritim Antrenörü')
    ],
    quiz: [
      mc('Bir birlik kaç dörtlüğe eşittir?', ['4', '2', '8', '1'], 0),
      mc('Bir dörtlük kaç sekizliğe eşittir?', ['2', '4', '1', '8'], 0),
      mc('Bu nota hangisi?', ['İkilik', 'Dörtlük', 'Birlik', 'Sekizlik'], 0, null, 'X:1\nL:1/4\nK:C\nB2|]'),
      mc('Bu notalar hangisi?', ['İki sekizlik', 'İki dörtlük', 'Bir ikilik', 'Dört onaltılık'], 0, null, 'X:1\nL:1/8\nK:C\nBB|]'),
      mc('“Ka-ra-de-niz” bir vuruşa hangi notaları sığdırır?', ['Dört onaltılık', 'İki sekizlik', 'Bir dörtlük', 'Bir ikilik'], 0),
      mc('İkilik nota kaç vuruş sürer?', ['2', '1', '4', '½'], 0)
    ]
  });

  L.push({
    id: 'u2-suslar', unit: 'u2', title: 'Suslar', min: 10, cat: 'ritim',
    goals: ['Sus işaretlerini tanımak', 'Susları sayarak ritmi korumak'],
    blocks: [
      P('Müzikte sessizlik de yazılır. Sessizlik işaretlerine <b>sus</b> denir. Her nota değerinin bir susu vardır; o süre kadar susarsın.'),
      WID('restValues'),
      TIP('Birlik sus ile ikilik susu karıştırmamak için: <b>birlik sus çizgiye asılır</b>, <b>ikilik sus çizginin üstüne oturur</b>.'),
      P('Sus sırasında kemanı indirmezsin; yayı telde ya da hazır tutar, içinden saymaya devam edersin.'),
      ABC('X:1\nM:4/4\nL:1/4\nQ:1/4=80\nK:D\nA A z A | A z A2 | A2 z2 | A z z A | A4 |]', 'Dinle ve say: “1 2 3 4”. Sus olan vuruşlarda ses yok.')
    ],
    quiz: [
      mc('Bu işaret hangisi?', ['Birlik sus', 'İkilik sus', 'Dörtlük sus', 'Sekizlik sus'], 0, null, 'X:1\nM:4/4\nL:1/4\nK:C\nz4|]'),
      mc('Bu işaretler hangisi?', ['Dörtlük sus', 'Sekizlik sus', 'İkilik sus', 'Birlik sus'], 0, null, 'X:1\nM:4/4\nL:1/4\nK:C\nz z z z|]'),
      mc('İkilik sus kaç vuruş sürer?', ['2', '1', '4', '½'], 0),
      tf('Birlik sus çizgiye asılır, ikilik sus çizginin üstüne oturur.', true)
    ]
  });

  L.push({
    id: 'u2-olcu', unit: 'u2', title: 'Ölçü ve ölçü sayısı', min: 15, cat: 'ritim',
    goals: ['Ölçü ve ölçü çizgisini tanımak', '2/4, 3/4 ve 4/4 ölçülerini saymak'],
    blocks: [
      P('Müzik eşit uzunlukta küçük bölümlere ayrılır: bunlara <b>ölçü</b> denir. Ölçüleri dikey <b>ölçü çizgileri</b> ayırır; parçanın sonunda çift <b>bitiş çizgisi</b> vardır.'),
      P('Dizeğin başındaki iki rakam <b>ölçü sayısı</b>dır. Üstteki rakam bir ölçüde kaç vuruş olduğunu, alttaki rakam vuruşun hangi nota olduğunu söyler (4 = dörtlük).'),
      LI(['<b>2/4:</b> her ölçüde iki dörtlük. Marş gibi: <b>BİR</b>-iki', '<b>3/4:</b> üç dörtlük. Vals gibi: <b>BİR</b>-iki-üç', '<b>4/4:</b> dört dörtlük, en yaygın ölçü: <b>BİR</b>-iki-üç-dört. Bazen “C” harfiyle yazılır.']),
      ABC('X:1\nM:2/4\nL:1/4\nQ:1/4=100\nK:D\n"D"D D | "A"A A | "D"D A | "D"D2 |]', '2/4: marş gibi'),
      ABC('X:1\nM:3/4\nL:1/4\nQ:1/4=108\nK:D\n"D"D A A | "A"A A A | "G"D D D | "D"D3 |]', '3/4: vals gibi'),
      ABC('X:1\nM:4/4\nL:1/4\nQ:1/4=92\nK:D\n"D"D A D A | "G"D2 "A"A2 | "D"D4 |]', '4/4'),
      P('Her ölçünün ilk vuruşu biraz daha <b>kuvvetli</b>dir. Saymayı her ölçünün başında “bir”den yeniden başlatırız.'),
      TOOL('metronom', 'Metronomu aç')
    ],
    quiz: [
      mc('3/4 ölçüsünde bir ölçüde kaç dörtlük vardır?', ['3', '4', '2', '6'], 0),
      mc('4/4 ölçüsü başka hangi işaretle yazılabilir?', ['C', '2/2', '3/4', 'Fine'], 0),
      mc('Bu ölçü hangi ölçü sayısına uyar?', ['3/4', '2/4', '4/4'], 0, null, 'X:1\nM:none\nL:1/4\nK:C\nB B B|]'),
      mc('Ölçü sayısındaki alttaki 4 ne anlama gelir?', ['Vuruş birimi dörtlük notadır', 'Dört ölçü vardır', 'Dört kez tekrar et'], 0),
      mc('Bir ölçünün en kuvvetli vuruşu hangisidir?', ['İlk vuruş', 'Son vuruş', 'Ortadaki vuruş'], 0),
      mc('Hangisi vals ölçüsüdür?', ['3/4', '2/4', '4/4'], 0)
    ]
  });

  L.push({
    id: 'u2-bona', unit: 'u2', title: 'Ritim okuma ve bona', min: 20, cat: 'ritim',
    goals: ['Elle ölçü vurmayı öğrenmek', 'Nota adlarını ritimde okumak (bona)'],
    blocks: [
      P('<b>Bona</b>, notaların adlarını ritmine uygun okumaktır: bir yandan elinle ölçü vurur, bir yandan nota adlarını doğru sürelerde söylersin. Türkiye’deki müzik sınavlarında sık istenir.'),
      H('El hareketleri'),
      WID('conducting'),
      P('Elini sıkmadan, her vuruşta bir hareket yap. Birinci vuruş hep aşağı doğrudur.'),
      H('Bona adımları'),
      STEPS([
        ['Tempo', 'Ölçü sayısına bak; tempo tutarak elini çalıştır.'],
        ['Ritim', 'Önce ritmi “Çay, Si-mit” ya da “ta, ti-ti” diye söyle.'],
        ['Adlar', 'Sonra aynı ritimde nota adlarını söyle. Uzun notalarda sesi uzat: “Reee-e”.'],
        ['Devam', 'Hata yapınca durma; ritmi bozmadan devam et.']
      ]),
      ABC('X:1\nM:4/4\nL:1/4\nQ:1/4=76\nK:D\nD E F G | A2 A2 | B A G F | E2 D2 |]', 'Bona 1 (4/4): elinle vur, adları ritimde söyle; sonra dinleyip kendini kontrol et.', { names: true }),
      ABC('X:1\nM:3/4\nL:1/4\nQ:1/4=80\nK:G\nG A B | c2 B | A B/A/ G | D3 | G B d | c A F | G2 z |]', 'Bona 2 (3/4): sekizlikler ve bir sus.', { names: true }),
      ABC('X:1\nM:2/4\nL:1/8\nQ:1/4=72\nK:D\nD2 F2 | A2 A2 | BA GF | E4 | FG AB | A2 F2 | ED EF | D4 |]', 'Bona 3 (2/4): sekizlikler.', { names: true }),
      TOOL('ritim', 'Ritim Antrenörü')
    ],
    quiz: [
      mc('Bona nedir?', ['Nota adlarını ritmine uygun okumak', 'Kemanın bir parçası', 'Bir yay tekniği', 'Bir gam türü'], 0),
      mc('4/4 ölçüsünde el hareketinin sırası nedir?', ['Aşağı – sola – sağa – yukarı', 'Yukarı – aşağı – sola – sağa', 'Sağa – sola – aşağı – yukarı'], 0),
      mc('Bona sırasında hata yaparsan ne yapmalısın?', ['Ritmi bozmadan devam etmek', 'Baştan başlamak', 'Durup beklemek'], 0),
      mc('3/4 ölçüsünde el kaç hareket yapar?', ['3', '2', '4'], 0)
    ]
  });

  /* ================= ÜNİTE 3 · KEMANLA İLK TEMAS ================= */
  L.push({
    id: 'u3-durus', unit: 'u3', title: 'Duruş ve kemanı tutma', min: 15, cat: 'teknik',
    goals: ['Rahat ve doğru bir duruş kurmak', 'Kemanı omuz ve çene arasında dengede tutmak'],
    blocks: [
      P('İyi bir duruş rahat çalmanın ve güzel sesin temelidir. Gergin bir beden gergin ses verir. Bu dersi bir aynanın karşısında yap.'),
      STEPS([
        ['Ayakta ya da oturarak', 'Ayakta: ayaklar omuz genişliğinde, ağırlık iki ayakta eşit, dizler kilitli değil. Oturarak: sandalyenin ön yarısında, sırt dik, ayaklar yerde.'],
        ['Kemanı yerleştir', 'Kemanı sol köprücük kemiğinin üzerine koy. Çenenin sol yanını (çene ucunu değil) çeneliğe bırak. Omuzluk, omuz ile keman arasındaki boşluğu doldurur.'],
        ['Yön', 'Keman yere yaklaşık paralel ve hafifçe sola dönük olsun. Salyangoz, burnunla aşağı yukarı aynı hizada dursun.'],
        ['Gevşek kal', 'Kemanı çeneyle sıkıştırma; başının doğal ağırlığı yeter. Omuzlarını kaldırma, nefes almayı unutma.'],
        ['Sol el', 'Bilek düz, başparmak sapın yanında rahat ve 1. parmağın karşısında ya da biraz gerisinde. Avuç içi sapa yapışmasın.']
      ]),
      TIP('<b>Kontrol testi:</b> Kemanı yerleştir, sol elini birkaç saniyeliğine saptan çek. Keman çene ile omuz arasında durabiliyorsa yerleşim doğrudur. (Elini hemen yakında tut!)', 'fun'),
      CHECK(['Aynada duruşumu kontrol ettim', 'Omuzlarım kalkmadan 1 dakika kemanı tuttum', 'Sol bileğim düz kaldı'])
    ],
    quiz: [
      mc('Keman vücudun neresine yerleştirilir?', ['Sol köprücük kemiğinin üzerine', 'Sağ omza', 'Göğsün ortasına'], 0),
      mc('Çenenin hangi kısmı çeneliğe konur?', ['Çenenin sol yanı', 'Çene ucu', 'Sağ yanak'], 0),
      tf('Kemanı tutmak için çeneyle güçlüce sıkmak gerekir.', false, 'Hayır. Başının ağırlığı yeterli; sıkmak boyunda ve omuzda gerginlik yapar.'),
      mc('Sol bilek nasıl olmalı?', ['Düz', 'İçe doğru kırık', 'Dışa doğru bükülü'], 0)
    ]
  });

  L.push({
    id: 'u3-yaytutus', unit: 'u3', title: 'Yay tutuşu', min: 15, cat: 'teknik',
    goals: ['Yayı esnek ve doğru tutmak', 'Sık yapılan hataları tanımak'],
    blocks: [
      P('Yay tutuşu ilk başta garip gelir; herkes için öyledir. Birkaç gün içinde eline oturur. İstersen önce bir kalemle prova yap.'),
      STEPS([
        ['Gevşek el', 'Sağ kolunu yana bırak; parmaklar kendiliğinden hafifçe kıvrılır. Bu doğal şekli koru.'],
        ['Başparmak', 'Başparmağın ucunu hafifçe bükerek topuk ile çubuğun birleştiği yere koy. Başparmak düz ve kilitli olmasın.'],
        ['Orta ve yüzük parmak', 'Bu iki parmak topuğun üzerinden sarkar; orta parmak başparmağın tam karşısına gelir.'],
        ['İşaret parmağı', 'Çubuğun üzerinde, ikinci boğumu civarında durur. Kolun ağırlığını tele aktaran parmaktır.'],
        ['Serçe parmak', 'Kıvrık şekilde, ucu çubuğun üstünde. Yayı dengeler; özellikle topuğa yakın çalarken önemlidir.']
      ]),
      TIP('<b>Tavşan alıştırması:</b> Başparmak, orta ve yüzük parmak birleşince tavşanın ağzı olur; işaret ve serçe parmak tavşanın kulakları. Tavşan yap ve yayı öyle tut!', 'fun'),
      P('<b>Asansör alıştırması:</b> Yayı dik tut (ucu tavana baksın) ve tutuşu bozmadan yavaşça yukarı aşağı hareket ettir. Sonra yayı yatay tutup silecek gibi sağa sola salla.'),
      H('Sık yapılan hatalar'),
      LI(['Başparmağın dümdüz ve gergin olması', 'Serçe parmağın düz durması', 'Yayı sıkı sıkı kavramak', 'Bileğin aşağı düşmesi']),
      CHECK(['Kalemle 5 kez doğru tutuşu kurdum', 'Yayla asansör alıştırmasını yaptım', 'Tavşan şeklini aynada kontrol ettim'])
    ],
    quiz: [
      mc('Orta parmak yayda neyin karşısına gelir?', ['Başparmağın', 'Serçe parmağın', 'İşaret parmağının'], 0),
      mc('Serçe parmak nasıl durmalı?', ['Kıvrık, ucu çubuğun üstünde', 'Dümdüz', 'Kılın altında'], 0),
      tf('Başparmak yay tutarken hafifçe bükük olmalıdır.', true),
      mc('Hangisi sık yapılan bir hatadır?', ['Yayı sıkı kavramak', 'Parmakları gevşek tutmak', 'Başparmağı bükük tutmak'], 0)
    ]
  });

  L.push({
    id: 'u3-pizz', unit: 'u3', title: 'Pizzicato ile boş teller', min: 15, cat: 'teknik',
    goals: ['Pizzicato çalmak', 'Boş tellerin dizekteki yerlerini ve seslerini eşleştirmek'],
    blocks: [
      P('<b>Pizzicato</b> (kısaca <i>pizz.</i>) teli parmakla çekerek çalmaktır. Yaya geçmeden önce telleri ve dizekteki yerlerini pizzicato ile öğrenmek en kolay yoldur. Yayla çalmaya dönüş işareti <i>arco</i>’dur.'),
      STEPS([
        ['Pozisyon', 'Kemanı çalma pozisyonunda tut.'],
        ['Destek', 'Sağ başparmağını klavyenin kenarına, klavyenin bittiği yere yakın daya.'],
        ['Çek', 'İşaret parmağının ucuyla teli hafifçe yana doğru çek. Teli yukarı fırlatma; yumuşak bir “pım” sesi hedefle.']
      ]),
      ABC('X:1\nL:1/2\nK:C\nG, D A e |]', 'Boş teller: Sol – Re – La – Mi. Notalara dokunarak dinle.', { names: true }),
      PIECE('p-pizz'),
      TIP('Tel adını çalarken yüksek sesle söyle: “Re, Re, La, La…”. Böylece hem kulağın hem dilin öğrenir.'),
      TOOL('kulak', 'Kulak Eğitimi: boş telleri tanı')
    ],
    quiz: [
      mc('Pizzicato ne demektir?', ['Teli parmakla çekerek çalmak', 'Yayla çalmak', 'Teli susturmak'], 0),
      mc('Yayla çalmaya dönmeyi gösteren terim hangisi?', ['arco', 'pizz.', 'forte', 'legato'], 0),
      gen('string', 3),
      mc('Bu hangi boş tel?', ['La', 'Re', 'Mi', 'Sol'], 0, null, note1('A'))
    ]
  });

  L.push({
    id: 'u3-yaycekis', unit: 'u3', title: 'İlk yay çekişleri', min: 20, cat: 'teknik',
    goals: ['Aşağı ve yukarı yayı tanımak', 'Düz ve temiz uzun sesler çekmek', 'Ses kalitesini etkileyen üç şeyi bilmek'],
    blocks: [
      P('Şimdi yayla ilk sesleri çıkaracağız. Acele yok: hedef uzun, düz ve temiz bir ses.'),
      LI(['<b>Aşağı yay (⊓):</b> topuktan uca doğru çekiş.', '<b>Yukarı yay (V):</b> uçtan topuğa doğru itiş.', 'Parçalar genellikle aşağı yayla başlar.']),
      WID('contactPoint'),
      H('Güzel ses için üç ayar'),
      LI(['<b>Ses noktası:</b> yay, klavye ile eşiğin arasında, eşiğe biraz daha yakın.', '<b>Yay hızı:</b> uzun notalarda yavaş ve eşit.', '<b>Ağırlık:</b> kolun ağırlığını işaret parmağıyla tele bırak; bastırma.']),
      P('Yay her zaman eşiğe paralel gitmelidir. Bunun için yalnızca omuzdan değil, dirseği de açıp kapatarak çekersin: aşağı yayda dirsek açılır, yukarı yayda kapanır.'),
      ABC('X:1\nM:4/4\nL:1/4\nQ:1/4=60\nK:D\n!downbow!A4 | !upbow!A4 | !downbow!A4 | !upbow!A4 | !downbow!D4 | !upbow!D4 | !downbow!D4 | !upbow!D4 |]', 'La ve Re tellerinde uzun sesler: her nota 4 vuruş, tam yay. İçinden say: 1-2-3-4.'),
      TIP('Cızırtı çıkıyorsa genellikle ya çok bastırıyorsun ya da yay çok yavaş. Ses hışırtılı ve zayıfsa ya ağırlık az, ya yay klavyeye çok yakın ya da kılda yeterince reçine yok.', 'warn'),
      PIECE('p-resohbet'),
      TIP('Ayna kontrolü: aynanın karşısında çal ve yayın eşiğe paralel kalıp kalmadığına bak.'),
      CHECK(['La telinde 4 uzun yay (aşağı ve yukarı) çektim', 'Re telinde 4 uzun yay çektim', 'Aynada yayın düz gittiğini kontrol ettim'])
    ],
    quiz: [
      mc('⊓ işareti ne anlama gelir?', ['Aşağı yay (topuktan uca)', 'Yukarı yay', 'Pizzicato', 'Sus'], 0),
      mc('V işareti ne anlama gelir?', ['Yukarı yay (uçtan topuğa)', 'Aşağı yay', 'Vibrato', 'Bağ'], 0),
      mc('Yay eşiğe göre nasıl hareket etmeli?', ['Paralel', 'Çapraz', 'Dik açıyla yukarı'], 0),
      mc('Ses cızırtılıysa olası sebep nedir?', ['Çok bastırmak ya da yayı çok yavaş çekmek', 'Reçinenin az olması', 'Kemanın akordu'], 0),
      mc('Yay tele en çok nereden değmeli?', ['Klavye ile eşik arasından, eşiğe biraz yakın', 'Klavyenin tam üstünden', 'Eşiğin arkasından'], 0)
    ]
  });

  L.push({
    id: 'u3-telgecis', unit: 'u3', title: 'Tel geçişleri ve yay bölümleri', min: 15, cat: 'teknik',
    goals: ['Her telin kol seviyesini (katını) öğrenmek', 'Temiz tel geçişi yapmak', 'Yayın bölümlerini kullanmak'],
    blocks: [
      P('Her tel için sağ kolun farklı bir yüksekliği vardır; buna telin <b>katı</b> denir. Sol telinde kol en yukarıda, Mi telinde en aşağıdadır.'),
      WID('bowLevels'),
      P('Tel değiştirirken bütün kol, omuzdan başlayarak küçük bir seviye değişikliği yapar. Başta yayı durdur, seviyeyi değiştir, sonra çekmeye başla. Zamanla bu hareket akıcı hale gelir.'),
      H('Yayın bölümleri'),
      LI(['<b>Tam yay:</b> topuktan uca. Uzun notalar için.', '<b>Alt yarı:</b> topuk tarafı. Güçlü, kısa notalar.', '<b>Üst yarı:</b> uç tarafı. Hafif notalar.', '<b>Orta:</b> en dengeli bölge, dörtlükler için ideal.']),
      ABC('X:1\nM:4/4\nL:1/4\nQ:1/4=66\nK:D\n"D"A2 D2 | "D"A2 D2 | "A"A2 e2 | "A"A2 e2 | "G"D2 G,2 | "G"D2 G,2 | "D"D A D A | "D"D4 |]', 'Geçiş alıştırması: La–Re, La–Mi, Re–Sol. Her ikilik yarım yay.'),
      TIP('Aynı anda iki tel çalıyorsa kolun iki telin arasında kalmıştır. Çalmak istediğin telin katına biraz daha yaklaş.'),
      CHECK(['La–Re geçişini yavaş tempoda yaptım', 'La–Mi geçişini yaptım', 'Re–Sol geçişini yaptım'])
    ],
    quiz: [
      mc('Sol telini çalarken sağ kol nerededir?', ['En yüksekte', 'En alçakta', 'Ortada'], 0),
      mc('Mi telinde sağ kol nasıldır?', ['En alçakta, dirsek gövdeye yakın', 'En yüksekte', 'Fark etmez'], 0),
      mc('Uzun bir nota için yayın hangi bölümü kullanılır?', ['Tam yay', 'Yalnızca uç', 'Yalnızca topuk'], 0),
      mc('İki tel birden çalıyorsa ne yapmalısın?', ['Çalmak istediğin telin katına yaklaşmak', 'Daha çok bastırmak', 'Yayı hızlandırmak'], 0)
    ]
  });

  L.push({
    id: 'u3-bostelmuzik', unit: 'u3', title: 'Boş tellerle müzik', min: 20, cat: 'teknik',
    goals: ['Eşlikle birlikte çalmak', 'Ritimleri boş tellerde uygulamak'],
    blocks: [
      P('Yalnızca boş tellerle bile gerçek müzik yapılabilir! Aşağıdaki parçalarda piyano eşliği sana eşlik edecek. Önce dinle, sonra pizzicato ile, en son yayla çal.'),
      PIECE('p-vals'),
      PIECE('p-caysimit'),
      TIP('Parça sayfasında “Melodi sesi”ni kapatırsan yalnızca eşlik çalar; melodiyi sen çalarsın. Orkestrayla çalmak gibi!', 'fun'),
      CHECK(['Boş Tel Valsi’ni eşlikle çaldım', 'Çay – Simit Ritimleri’ni çaldım', 'Bir parçayı kaydedip dinledim'])
    ],
    quiz: [
      mc('Eşlikle çalarken melodiyi kendin çalmak için hangisini kapatırsın?', ['Melodi sesi', 'Eşlik', 'Nota adları'], 0),
      mc('Yeni bir parçayı öğrenirken ilk adım ne olmalı?', ['Önce dinlemek', 'Hemen hızlı çalmak', 'Ezberlemek'], 0)
    ]
  });

  /* ================= ÜNİTE 4 · BİRİNCİ POZİSYON ================= */
  L.push({
    id: 'u4-solel', unit: 'u4', title: 'Sol el ve parmak numaraları', min: 15, cat: 'teknik',
    goals: ['Parmak numaralarını bilmek', 'Sol elin şeklini kurmak', 'Birinci pozisyonu anlamak'],
    blocks: [
      P('Sol el parmakları teli klavyeye bastırarak telin titreşen boyunu kısaltır; tel kısaldıkça ses tizleşir. Parmak numaraları:'),
      LI(['<b>0</b> — boş tel (parmak yok)', '<b>1</b> — işaret parmağı', '<b>2</b> — orta parmak', '<b>3</b> — yüzük parmağı', '<b>4</b> — serçe parmak']),
      STEPS([
        ['El şekli', 'Parmaklar yuvarlak; tırnağın hemen yanındaki yumuşak uçla basar. Bir top tutuyormuş gibi kavisli.'],
        ['Başparmak', 'Sapın yanında, gevşek; sapı sıkmaz. 1. parmağın karşısında ya da biraz gerisinde.'],
        ['Bilek ve dirsek', 'Bilek düz. Dirsek, kalın tellere geçerken kemanın altına doğru (sağa) biraz döner.'],
        ['Birinci pozisyon', '1. parmak üst eşikten yaklaşık 3,6 cm uzaktadır. Bu el yerleşimine birinci pozisyon denir; bu yolculuk boyunca hep buradayız.']
      ]),
      H('Parmak bantları'),
      P('Kemanda perde olmadığı için başlangıçta klavyeye ince bantlar yapıştırmak çok yardımcı olur. Bantları akort aletiyle kontrol ederek yerleştir.'),
      WID('tapeTable'),
      WID('fingerboard', { key: 'D' }),
      TIP('<b>Çekiç parmak:</b> Parmağını yukarıdan, bir çekiç gibi tele düşür ve kaldır. Düşürürken bastırmana gerek yok; kendi ağırlığı yeter. Bu alıştırma parmakları hem güçlendirir hem doğru yere düşmeyi öğretir.'),
      TOOL('harita', 'Parmak Haritası’nı aç')
    ],
    quiz: [
      mc('Kemanda 0 parmak numarası ne demektir?', ['Boş tel', 'Başparmak', 'Serçe parmak'], 0),
      mc('3. parmak hangisidir?', ['Yüzük parmağı', 'Orta parmak', 'Serçe parmak', 'İşaret parmağı'], 0),
      mc('Tel kısalınca ses nasıl değişir?', ['Tizleşir', 'Pesleşir', 'Değişmez'], 0),
      mc('Parmak tele nasıl basmalı?', ['Kavisli parmağın ucuyla', 'Düz parmağın iç yüzüyle', 'Tırnakla'], 0),
      tf('Sol başparmak sapı sıkıca kavramalıdır.', false, 'Hayır; başparmak gevşek kalır, sapı yalnızca destekler.')
    ]
  });

  L.push({
    id: 'u4-lateli', unit: 'u4', title: 'La telinde 1 – 2 – 3', min: 20, cat: 'teknik',
    goals: ['La telindeki dört notayı çalmak', '“1 – 23” parmak kalıbını öğrenmek', 'Çal-Kontrol ile entonasyonu denetlemek'],
    blocks: [
      P('İlk parmaklarımız La telinde. Her parmak yeni bir nota:'),
      TABLE(['Parmak', 'Nota', 'Harf'], [['0 (boş)', 'La', 'A'], ['1', 'Si', 'B'], ['2 (yüksek)', 'Do♯', 'C♯'], ['3', 'Re', 'D']]),
      P('Burada 2. ve 3. parmak <b>bitişiktir</b> (aralarında yarım ses), 1 ile 2 arasında ise bir parmaklık <b>boşluk</b> vardır (tam ses). Bu kalıba <b>“1 – 23”</b> diyeceğiz.'),
      WID('fingerboard', { key: 'A', strings: [2] }),
      ABC('X:1\nM:4/4\nL:1/4\nQ:1/4=66\nK:D\n"A"A2 B2 | "A"c2 d2 | "A"d2 c2 | "A"B2 A2 |]', 'La teli merdiveni: çık ve in. “Çal-Kontrol”e basınca mikrofon seni dinler; doğru notayı çalınca sıradakine geçer.', { check: true, names: true, fingers: true }),
      ABC('X:1\nM:4/4\nL:1/4\nQ:1/4=72\nK:D\n"A"A B c d | "A"d c B A | "A"A B A B | "A"c d c2 | "A"d c B A | "A"A4 |]', 'Biraz daha uzun bir alıştırma.', { check: true }),
      TIP('Her notayı akort aletiyle de kontrol edebilirsin: notayı çal, ibre ortada mı? Parmak biraz yukarıda ya da aşağıda olabilir; küçük kaydırmalarla düzelt. Notaları doğru yükseklikte çalmaya <b>entonasyon</b> denir.')
    ],
    quiz: [
      mc('La telinde 1. parmak hangi notayı verir?', ['Si', 'Do♯', 'Re', 'La'], 0),
      mc('La telinde 3. parmak hangi notadır?', ['Re', 'Do♯', 'Mi', 'Si'], 0),
      mc('“1 – 23” kalıbında hangi parmaklar bitişiktir?', ['2 ve 3', '1 ve 2', '3 ve 4'], 0),
      mc('La telinde yüksek 2. parmak hangi notayı verir?', ['Do♯', 'Do', 'Re', 'Si'], 0),
      gen('pos', 2, { pool: [69, 71, 73, 74] })
    ]
  });

  L.push({
    id: 'u4-reteli', unit: 'u4', title: 'Re telinde 1 – 2 – 3', min: 20, cat: 'teknik',
    goals: ['Re telindeki notaları çalmak', 'İlk şarkıları çalmak'],
    blocks: [
      P('Re telinde de aynı el şekli, aynı “1 – 23” kalıbı:'),
      TABLE(['Parmak', 'Nota', 'Harf'], [['0 (boş)', 'Re', 'D'], ['1', 'Mi', 'E'], ['2 (yüksek)', 'Fa♯', 'F♯'], ['3', 'Sol', 'G']]),
      P('Re telinde çalarken sol dirseğini biraz kemanın altına (sağa) getir ki parmaklar tele rahat yetişsin.'),
      ABC('X:1\nM:4/4\nL:1/4\nQ:1/4=66\nK:D\n"D"D2 E2 | "D"F2 G2 | "G"G2 F2 | "A"E2 "D"D2 |]', 'Re teli merdiveni.', { check: true, names: true, fingers: true }),
      PIECE('p-corekler'),
      PIECE('p-kuzu')
    ],
    quiz: [
      mc('Re telinde yüksek 2. parmak hangi notadır?', ['Fa♯', 'Fa', 'Sol', 'Mi'], 0),
      mc('Re telinde 1. parmak hangi notadır?', ['Mi', 'Fa♯', 'Re', 'Sol'], 0),
      mc('Re telinde 3. parmakla hangi nota çalınır?', ['Sol', 'La', 'Fa♯', 'Mi'], 0),
      gen('pos', 2, { pool: [62, 64, 66, 67] })
    ]
  });

  L.push({
    id: 'u4-remajor', unit: 'u4', title: 'Re majör gamı', min: 20, cat: 'teknik',
    goals: ['Gam kavramını öğrenmek', 'Re majör gamını ve arpejini çalmak'],
    blocks: [
      P('<b>Gam</b>, bir sesten başlayıp bir oktav yukarıdaki aynı sese kadar sırayla giden seslerdir. İlk gamımız <b>Re majör</b>: Re telindeki dört ses ve La telindeki dört ses!'),
      ABC('X:1\nM:4/4\nL:1/4\nK:D\nD E F G | A B c d |]', 'Re – Mi – Fa♯ – Sol | La – Si – Do♯ – Re · Parmaklar: 0 1 2 3 | 0 1 2 3', { names: true, fingers: true }),
      P('Re majör gamında iki diyez vardır: <b>Fa♯</b> ve <b>Do♯</b>. Bu yüzden Re majör parçaların başında dizekte bu iki diyez yazılıdır. Buna <b>donanım</b> denir; ileride ayrıntısıyla göreceğiz.'),
      PIECE('s-re'),
      PIECE('a-re'),
      TIP('Gamı önce çok yavaş, her notaya 2 vuruş vererek çal. Her notayı dinle: temiz mi, doğru yükseklikte mi? Sonra Çal-Kontrol ile dene.')
    ],
    quiz: [
      mc('Re majör gamında hangi diyezler vardır?', ['Fa♯ ve Do♯', 'Yalnızca Fa♯', 'Fa♯, Do♯ ve Sol♯', 'Hiç yok'], 0),
      mc('Re majör gamının 5. sesi hangisidir?', ['La', 'Sol', 'Si', 'Fa♯'], 0),
      mc('Re majör gamını hangi iki telde çalarsın?', ['Re ve La telleri', 'Sol ve Re telleri', 'La ve Mi telleri'], 0),
      mc('Gam nedir?', ['Bir sesten oktavına sırayla giden sesler', 'Bir akor', 'Bir yay tekniği'], 0)
    ]
  });

  L.push({
    id: 'u4-ilksarkilar', unit: 'u4', title: 'İlk şarkılar', min: 25, cat: 'teknik',
    goals: ['Öğrendiğin notalarla şarkılar çalmak', 'Parça çalışma sırasını uygulamak'],
    blocks: [
      P('Artık gerçek şarkılar çalabilirsin! Hepsi Re ve La tellerinde, “1 – 23” kalıbıyla. Her birini şu sırayla çalış:'),
      STEPS([
        ['Dinle', 'Nota adları açıkken dinle.'],
        ['Söyle', 'Nota adlarını ritimde söyle (bona).'],
        ['Bul', 'Yavaş tempoda Çal-Kontrol ile notaları bul.'],
        ['Eşlikle çal', '“Melodi sesi”ni kapatıp eşlikle çal.']
      ]),
      PIECE('p-yildiz'),
      PIECE('p-ayisigi'),
      PIECE('p-nese'),
      PIECE('p-ciftlik'),
      TIP('Hepsini bitirmek zorunda değilsin. Sevdiğin bir şarkıyı seç ve onu güzel çal; keyif her şeyden önemli.', 'fun')
    ],
    quiz: [
      mc('Yeni bir parçayı çalışırken en doğru sıra hangisi?', ['Dinle → söyle → yavaş çal → tempoyu artır', 'Hızlı çal → dinle', 'Ezberle → çal'], 0)
    ]
  });

  /* ================= ÜNİTE 5 · MÜZİĞİN DİLİ II ================= */
  L.push({
    id: 'u5-noktali', unit: 'u5', title: 'Noktalı notalar ve bağlar', min: 15, cat: 'ritim',
    goals: ['Noktalı ikilik ve noktalı dörtlüğü saymak', 'Uzatma bağı ile legato bağını ayırt etmek'],
    blocks: [
      P('Notanın sağındaki <b>nokta</b>, notanın süresine kendi yarısını ekler.'),
      LI(['<b>Noktalı ikilik:</b> 2 + 1 = 3 vuruş (3/4’te bir ölçünün tamamı)', '<b>Noktalı dörtlük:</b> 1 + ½ = 1½ vuruş; çoğu zaman ardından bir sekizlik gelir']),
      ABC('X:1\nM:3/4\nL:1/4\nQ:1/4=88\nK:D\nD3 | A3 | F2 A | D3 |]', 'Noktalı ikilik: 3 vuruş say.'),
      ABC('X:1\nM:4/4\nL:1/4\nQ:1/4=88\nK:D\nF F F2 | F A D3/2 E/ | F4 |]', 'Noktalı dörtlük ve sekizlik: Jingle Bells’teki ritim.'),
      H('İki farklı bağ'),
      P('<b>Uzatma bağı</b> aynı yükseklikteki iki notayı birleştirir: ikinci nota yeniden çalınmaz, süresi birinciye eklenir. <b>Legato bağı</b> ise farklı notaları birleştirir: hepsi tek yayda, yay yönü değişmeden çalınır.'),
      ABC('X:1\nM:4/4\nL:1/4\nQ:1/4=80\nK:D\nA2 A2- | A2 D2 | (D E) (F G) | A4 |]', 'Önce uzatma bağı: ikinci La sonraki ölçüye bağlı, toplam 4 vuruş tek ses. Sonra legato bağları: iki nota bir yayda.'),
      PIECE('p-jingle')
    ],
    quiz: [
      mc('Noktalı ikilik kaç vuruştur?', ['3', '2', '4', '1½'], 0),
      mc('Noktalı dörtlük kaç vuruştur?', ['1½', '1', '2', '3'], 0),
      mc('Uzatma bağıyla bağlı ikinci notaya ne olur?', ['Yeniden çalınmaz, süresi eklenir', 'İki kez çalınır', 'Kısa çalınır'], 0),
      mc('Legato bağı altındaki notalar nasıl çalınır?', ['Tek yayda, yay yönü değişmeden', 'Her biri ayrı yayda', 'Pizzicato'], 0),
      mc('Bu ölçüdeki ilk nota kaç vuruştur?', ['3', '2', '4', '1½'], 0, null,'X:1\nM:4/4\nL:1/4\nK:C\nB3 B|]')
    ]
  });

  L.push({
    id: 'u5-arizalar', unit: 'u5', title: 'Diyez, bemol, natürel', min: 15, cat: 'teori',
    goals: ['Yarım ses ve tam sesi anlamak', 'Diyez, bemol ve natürelin görevini bilmek'],
    blocks: [
      P('Komşu iki ses arasındaki en küçük uzaklık <b>yarım ses</b>tir. Piyanoda bir tuştan hemen yanındaki tuşa (siyah ya da beyaz) gitmek yarım sestir. İki yarım ses bir <b>tam ses</b> eder.'),
      WID('keyboard', { from: 60, to: 72 }),
      LI(['<b>Diyez (♯):</b> notayı yarım ses tizleştirir. Fa♯ = Fa’dan yarım ses ince.', '<b>Bemol (♭):</b> notayı yarım ses pesleştirir. Si♭ = Si’den yarım ses kalın.', '<b>Natürel (♮):</b> diyez ya da bemolü iptal eder; nota “doğal” haline döner.']),
      P('Bu işaretler notanın önüne yazılırsa <b>geçici değiştirici</b> olur ve yalnızca o ölçünün sonuna kadar geçerlidir. Dizeğin başına, anahtarın yanına yazılırsa <b>donanım</b> olur ve parça boyunca geçerlidir.'),
      ABC('X:1\nL:1/4\nK:C\nF ^F =F c | _B B =B c |]', 'Fa, Fa♯, Fa (natürel), Do · Si♭, Si♭ (ölçü sonuna kadar geçerli), Si (natürel), Do', { names: true }),
      TIP('Kemanda yarım ses = parmaklar bitişik; tam ses = parmaklar arasında bir parmaklık boşluk. Mi–Fa ve Si–Do arası doğal olarak yarım sestir (piyanoda aralarında siyah tuş yoktur).')
    ],
    quiz: [
      mc('Diyez (♯) notayı nasıl değiştirir?', ['Yarım ses tizleştirir', 'Yarım ses pesleştirir', 'Bir tam ses tizleştirir', 'Değiştirmez'], 0),
      mc('Bemol (♭) ne yapar?', ['Yarım ses pesleştirir', 'Yarım ses tizleştirir', 'Notayı susturur'], 0),
      mc('Natürel (♮) işaretinin görevi nedir?', ['Diyez ya da bemolü iptal etmek', 'Notayı uzatmak', 'Notayı tekrar ettirmek'], 0),
      mc('Geçici değiştirici işaret ne zamana kadar geçerlidir?', ['Ölçünün sonuna kadar', 'Parçanın sonuna kadar', 'Yalnızca o nota için'], 0),
      mc('Hangi iki nota arası doğal olarak yarım sestir?', ['Mi–Fa', 'Do–Re', 'Sol–La', 'Fa–Sol'], 0),
      mc('Kemanda yarım ses aralığındaki iki parmak nasıl durur?', ['Bitişik', 'Arada bir parmaklık boşlukla', 'Farklı tellerde'], 0)
    ]
  });

  L.push({
    id: 'u5-gam', unit: 'u5', title: 'Gamın yapısı: tam ve yarım sesler', min: 15, cat: 'teori',
    goals: ['Majör gam formülünü bilmek', 'Sol, Re ve La majörün seslerini çıkarmak', 'Majör ile minörü kulakla ayırmak'],
    blocks: [
      P('Her majör gam aynı “merdiven” kuralıyla kurulur: <b>T – T – Y – T – T – T – Y</b> (T: tam ses, Y: yarım ses). Bu yüzden bütün majör gamlar aynı aydınlık, neşeli karakterdedir.'),
      WID('keyboard', { from: 60, to: 72, scale: 'C', steps: true, blackLabels: false }),
      P('Do majörde (beyaz tuşlar) yarım sesler Mi–Fa ve Si–Do arasındadır. Re’den başlayınca kuralı korumak için Fa ve Do’yu yarım ses tizleştirmek gerekir: Re majördeki Fa♯ ve Do♯ buradan gelir.'),
      WID('keyboard', { from: 62, to: 74, scale: 'D', steps: true }),
      TABLE(['Gam', 'Sesler', 'Değiştiriciler'], [
        ['Do majör', 'Do Re Mi Fa Sol La Si Do', 'yok'],
        ['Sol majör', 'Sol La Si Do Re Mi Fa♯ Sol', 'Fa♯'],
        ['Re majör', 'Re Mi Fa♯ Sol La Si Do♯ Re', 'Fa♯, Do♯'],
        ['La majör', 'La Si Do♯ Re Mi Fa♯ Sol♯ La', 'Fa♯, Do♯, Sol♯']
      ]),
      H('Minöre kısa bir bakış'),
      P('Minör gamlar daha hüzünlü bir renktedir. Örneğin La minör (doğal): La Si Do Re Mi Fa Sol La; formülü T – Y – T – T – Y – T – T. Bu yolculukta ağırlık majör gamlarda; minörü kulakla tanıman yeterli.'),
      TOOL('kulak', 'Kulak Eğitimi: majör / minör')
    ],
    quiz: [
      mc('Majör gamın formülü hangisidir?', ['T–T–Y–T–T–T–Y', 'T–Y–T–T–Y–T–T', 'Y–T–T–T–Y–T–T', 'T–T–T–Y–T–T–Y'], 0),
      mc('Sol majör gamında hangi değiştirici vardır?', ['Fa♯', 'Do♯', 'Si♭', 'Hiçbiri'], 0),
      mc('La majör gamının sesleri hangisidir?', ['La Si Do♯ Re Mi Fa♯ Sol♯ La', 'La Si Do Re Mi Fa Sol La', 'La Si Do♯ Re Mi Fa Sol La'], 0),
      mc('Majör gamda yarım sesler hangi basamaklar arasındadır?', ['3–4 ve 7–8', '1–2 ve 5–6', '2–3 ve 6–7'], 0),
      gen('mode', 2)
    ]
  });

  L.push({
    id: 'u5-donanim', unit: 'u5', title: 'Donanım (ton işaretleri)', min: 15, cat: 'teori',
    goals: ['Donanımı okumak', 'Do, Sol, Re, La ve Fa majörün donanımlarını tanımak'],
    blocks: [
      P('Parçanın başında, anahtarın hemen yanına yazılan diyez ya da bemollere <b>donanım</b> denir. Donanım parçanın hangi tonda olduğunu ve hangi notaların baştan sona değiştirildiğini söyler.'),
      WID('keySigs'),
      H('Diyezlerin ve bemollerin sırası'),
      P('Diyezler her zaman aynı sırayla yazılır: <b>Fa – Do – Sol – Re – La – Mi – Si</b>. Bemoller ters sırayla: <b>Si – Mi – La – Re – Sol – Do – Fa</b>.'),
      LI(['<b>Diyezli tonlarda:</b> son diyezin yarım ses yukarısı tonun adıdır. Fa♯ → Sol majör, Do♯ → Re majör, Sol♯ → La majör.', '<b>Bemollü tonlarda:</b> tek bemol (Si♭) Fa majördür. Birden fazla bemol varsa sondan bir önceki bemol tonun adıdır.']),
      TIP('Bir parçaya başlamadan önce mutlaka donanıma bak! Re majörde her Fa’yı ve Do’yu diyezli çalacağını unutmamak, yanlış notaların çoğunu önler.')
    ],
    quiz: [
      mc('Donanımda 2 diyez varsa ton nedir (majör)?', ['Re majör', 'Sol majör', 'La majör', 'Do majör'], 0),
      mc('Sol majörün donanımında kaç diyez vardır?', ['1 (Fa♯)', '2', '3', 'Hiç'], 0),
      mc('La majörün donanımı hangisidir?', ['Fa♯, Do♯, Sol♯', 'Fa♯, Do♯', 'Si♭', 'Fa♯'], 0),
      mc('Diyezlerin yazılış sırası hangisidir?', ['Fa Do Sol Re La Mi Si', 'Si Mi La Re Sol Do Fa', 'Do Re Mi Fa Sol La Si'], 0),
      mc('Tek bemollü (Si♭) majör ton hangisidir?', ['Fa majör', 'Si♭ majör', 'Do majör', 'Re majör'], 0),
      mc('Bu donanım hangi majör tona aittir?', ['La majör', 'Re majör', 'Mi majör', 'Sol majör'], 0, null, 'X:1\nL:1/4\nK:A\nx4|]'),
      mc('Bu donanım hangi majör tona aittir?', ['Sol majör', 'Re majör', 'Fa majör', 'Do majör'], 0, null, 'X:1\nL:1/4\nK:G\nx4|]')
    ]
  });

  L.push({
    id: 'u5-terimler', unit: 'u5', title: 'Müzik terimleri', min: 20, cat: 'terim',
    goals: ['Tempo ve nüans terimlerini öğrenmek', 'Artikülasyon ve tekrar işaretlerini okumak'],
    blocks: [
      H('Tempo (hız) terimleri'),
      WID('tempoTerms'),
      LI(['<b>ritardando (rit.):</b> giderek yavaşlayarak', '<b>accelerando (accel.):</b> giderek hızlanarak', '<b>a tempo:</b> önceki hıza dön']),
      H('Nüans (gürlük) terimleri'),
      WID('dynamics'),
      LI(['<b>p (piano):</b> hafif', '<b>mp (mezzo piano):</b> orta hafif', '<b>mf (mezzo forte):</b> orta kuvvetli', '<b>f (forte):</b> kuvvetli', '<b>pp / ff:</b> çok hafif / çok kuvvetli', '<b>crescendo (cresc. ya da &lt;):</b> giderek kuvvetlenerek', '<b>decrescendo ya da diminuendo (dim. ya da &gt;):</b> giderek hafifleyerek']),
      H('Artikülasyon ve diğer işaretler'),
      ABC('X:1\nM:4/4\nL:1/4\nK:D\n(D E F G) | .A .A .A .A | !accent!D !tenuto!E !fermata!F2 |]', 'Legato bağı · staccato noktaları · aksan, tenuto ve fermata'),
      LI(['<b>Legato:</b> bağlı, akıcı', '<b>Staccato (nokta):</b> kesik, kısa', '<b>Aksan (&gt;):</b> vurgulu başlangıç', '<b>Tenuto (–):</b> notayı tam süresince, hafif ağırlıkla', '<b>Fermata (durak):</b> notayı istediğin kadar uzat', '<b>Tekrar işareti:</b> iki nokta ile çevrili bölümü tekrarla', '<b>1. ve 2. ev:</b> tekrarda 1. evi atla, 2. evden devam et', '<b>D.C. (Da Capo):</b> baştan al · <b>Fine:</b> son', '<b>D.S. (Dal Segno):</b> segno işaretinden itibaren tekrarla']),
      ABC('X:1\nM:4/4\nL:1/4\nQ:1/4=96\nK:D\n|: D E F G | A4 :|\n|: B A G F |1 E4 :|2 D4 |]', 'Tekrar ve evler: dinlerken hangi sırayla çalındığını takip et.')
    ],
    quiz: [
      mc('Andante ne demektir?', ['Yürür gibi', 'Çok hızlı', 'Çok ağır', 'Kuvvetli'], 0),
      mc('Allegro ne demektir?', ['Hızlı ve neşeli', 'Ağır', 'Yavaşlayarak', 'Hafif'], 0),
      mc('Hangisi en yavaştır?', ['Largo', 'Moderato', 'Allegro', 'Presto'], 0),
      mc('f (forte) ne demektir?', ['Kuvvetli', 'Hafif', 'Hızlı', 'Bağlı'], 0),
      mc('p (piano) ne demektir?', ['Hafif', 'Kuvvetli', 'Yavaş', 'Kesik'], 0),
      mc('Crescendo ne demektir?', ['Giderek kuvvetlenerek', 'Giderek hafifleyerek', 'Giderek yavaşlayarak'], 0),
      mc('Fermata ne yapar?', ['Notayı istendiği kadar uzatır', 'Notayı kısaltır', 'Notayı tekrar ettirir'], 0),
      mc('D.C. (Da Capo) ne demektir?', ['Baştan al', 'Sona atla', 'Yavaşla'], 0),
      mc('Staccato nasıl çalınır?', ['Kesik ve kısa', 'Bağlı', 'Uzun ve güçlü'], 0),
      mc('“a tempo” ne demektir?', ['Önceki hıza dön', 'Hızlan', 'Dur'], 0)
    ]
  });

  L.push({
    id: 'u5-araliklar', unit: 'u5', title: 'Aralıklar', min: 15, cat: 'teori',
    goals: ['Aralıkları dizekte saymak', 'Temel aralıkları kulakla tanımak'],
    blocks: [
      P('İki ses arasındaki uzaklığa <b>aralık</b> denir. Aralık, dizekte iki nota da sayılarak bulunur: Do’dan Mi’ye Do-Re-Mi = <b>üçlü</b>.'),
      WID('intervals'),
      P('Kemanda en önemli aralık <b>tam beşli</b>dir: komşu boş teller arası hep beşli. Bu yüzden aynı parmak komşu telde beşli yukarıdaki sesi verir (Re telinde 1. parmak Mi, La telinde 1. parmak Si: Mi–Si beşli).'),
      TIP('Aralıkları tanıdık ezgilerle hatırla: <b>tam dörtlü</b> Wagner’in Gelin Korosu’nun (“Here comes the bride”) ilk iki sesi gibi; <b>tam beşli</b> “Parla parla küçük yıldız”ın ilk sıçraması (Re – La); <b>oktav</b> “aynı sesin incesi”.')
    ],
    quiz: [
      mc('Do’dan Sol’e kadar olan aralık hangisidir?', ['Beşli', 'Dörtlü', 'Altılı', 'Üçlü'], 0, 'Do-Re-Mi-Fa-Sol: 5 nota, beşli.'),
      mc('Re’den Fa♯’e kadar olan aralık hangisidir?', ['Üçlü', 'İkili', 'Dörtlü', 'Beşli'], 0),
      mc('Komşu boş teller arasındaki aralık nedir?', ['Tam beşli', 'Tam dörtlü', 'Oktav', 'Büyük üçlü'], 0),
      gen('interval', 3)
    ]
  });

  /* ================= ÜNİTE 6 · DÖRT TEL, İKİ KALIP ================= */
  L.push({
    id: 'u6-miteli', unit: 'u6', title: 'Mi teli ve La majör', min: 20, cat: 'teknik',
    goals: ['Mi telindeki notaları çalmak', 'La majör gamını ve arpejini çalmak'],
    blocks: [
      P('Mi teli en ince ve en parlak telimiz. Burada da “1 – 23” kalıbı:'),
      TABLE(['Parmak', 'Nota', 'Harf'], [['0 (boş)', 'Mi', 'E'], ['1', 'Fa♯', 'F♯'], ['2 (yüksek)', 'Sol♯', 'G♯'], ['3', 'La', 'A']]),
      P('Mi teli ince olduğu için daha az ağırlık ister: yay hafif ve biraz hızlı olsun. Sağ kol en alçak katta; sol dirsek biraz dışarı (sola) döner.'),
      ABC('X:1\nM:4/4\nL:1/4\nQ:1/4=66\nK:A\n"A"e2 f2 | "E"g2 a2 | "E"a2 g2 | "A"f2 e2 |]', 'Mi teli merdiveni (La majör donanımıyla: Fa♯, Do♯, Sol♯).', { check: true, names: true, fingers: true }),
      H('La majör gamı'),
      ABC('X:1\nM:4/4\nL:1/4\nK:A\nA B c d | e f g a |]', 'La Si Do♯ Re | Mi Fa♯ Sol♯ La · Parmaklar: 0 1 2 3 | 0 1 2 3', { names: true, fingers: true }),
      PIECE('s-la'),
      PIECE('a-la'),
      PIECE('p-hans'),
      PIECE('p-kanon')
    ],
    quiz: [
      mc('Mi telinde 1. parmak hangi notadır?', ['Fa♯', 'La', 'Sol', 'Sol♯'], 0),
      mc('Mi telinde 3. parmak hangi notadır?', ['La', 'Sol♯', 'Si', 'Fa♯'], 0),
      mc('La majör gamında kaç diyez vardır?', ['3', '2', '1', '4'], 0),
      gen('pos', 2, { pool: [76, 78, 80, 81] })
    ]
  });

  L.push({
    id: 'u6-solteli', unit: 'u6', title: 'Sol teli ve Sol majör', min: 20, cat: 'teknik',
    goals: ['Sol telindeki notaları çalmak', 'Ek çizgili notaları okumak', 'Sol majör gamını (1 oktav) çalmak'],
    blocks: [
      P('Sol teli en kalın, en sıcak sesli telimiz:'),
      TABLE(['Parmak', 'Nota', 'Harf'], [['0 (boş)', 'Sol', 'G'], ['1', 'La', 'A'], ['2 (yüksek)', 'Si', 'B'], ['3', 'Do', 'C']]),
      P('Kalın tel daha çok ağırlık ve biraz daha yavaş yay ister. Sağ kol en yüksek katta; sol dirsek kemanın altına doğru gelir ki parmaklar Sol teline yetişsin.'),
      ABC('X:1\nM:4/4\nL:1/4\nQ:1/4=66\nK:G\n"G"G,2 A,2 | "G"B,2 C2 | "C"C2 B,2 | "D"A,2 "G"G,2 |]', 'Sol teli merdiveni (ek çizgilere dikkat!).', { check: true, names: true, fingers: true }),
      H('Sol majör gamı (1 oktav)'),
      ABC('X:1\nM:4/4\nL:1/4\nK:G\nG, A, B, C | D E F G |]', 'Sol La Si Do | Re Mi Fa♯ Sol · Parmaklar: 0 1 2 3 | 0 1 2 3', { names: true, fingers: true }),
      PIECE('s-sol1'),
      PIECE('p-nese-tam')
    ],
    quiz: [
      mc('Sol telinde 3. parmak hangi notadır?', ['Do', 'Si', 'Re', 'La'], 0),
      mc('Sol telinde yüksek 2. parmak hangi notadır?', ['Si', 'Si♭', 'Do', 'La'], 0),
      mc('Sol majör gamında hangi diyez vardır?', ['Fa♯', 'Do♯', 'Sol♯', 'Yok'], 0),
      gen('pos', 2, { pool: [55, 57, 59, 60] }),
      gen('note', 2, { min: 55, max: 62 })
    ]
  });

  L.push({
    id: 'u6-alcak2', unit: 'u6', title: 'Alçak 2. parmak ve “12 – 3” kalıbı', min: 25, cat: 'teknik',
    goals: ['Alçak 2. parmağı yerleştirmek', 'İki parmak kalıbı arasında geçiş yapmak', 'Do majör gamını çalmak'],
    blocks: [
      P('Şimdiye kadar 2. parmak hep 3. parmağa bitişikti (“1 – 23”). Şimdi 2. parmağı geri çekip <b>1. parmağa bitişik</b> koyacağız. Buna <b>alçak 2</b> denir; kalıbın adı <b>“12 – 3”</b>.'),
      TABLE(['Tel', 'Yüksek 2', 'Alçak 2'], [['La', 'Do♯', 'Do'], ['Re', 'Fa♯', 'Fa'], ['Mi', 'Sol♯', 'Sol'], ['Sol', 'Si', 'Si♭']]),
      WID('fingerboard', { key: 'G' }),
      ABC('X:1\nM:4/4\nL:1/4\nQ:1/4=66\nK:G\n"A"A B ^c B | "D7"A B =c B | "A"A B ^c d | "C"e d c B | "D7"A B c A | "G"B A G2 |]', 'Yüksek 2 (Do♯) ile alçak 2 (Do) arasında git gel. Parmağının yerini dikkatle dinle.', { check: true, names: true, fingers: true }),
      H('Do majör gamı'),
      ABC('X:1\nM:4/4\nL:1/4\nK:C\nC D E F | G A B c |]', 'Do Re Mi Fa | Sol La Si Do · Sol telinde 3 · Re telinde 0 1 alçak2 3 · La telinde 0 1 alçak2', { names: true, fingers: true }),
      PIECE('p-jacques'),
      PIECE('p-mozart'),
      PIECE('s-do'),
      PIECE('e-alcak2')
    ],
    quiz: [
      mc('“12 – 3” kalıbında hangi parmaklar bitişiktir?', ['1 ve 2', '2 ve 3', '3 ve 4'], 0),
      mc('La telinde alçak 2. parmak hangi notadır?', ['Do', 'Do♯', 'Re', 'Si'], 0),
      mc('Re telinde alçak 2. parmak hangi notadır?', ['Fa', 'Fa♯', 'Mi', 'Sol'], 0),
      mc('Mi telinde alçak 2. parmak hangi notadır?', ['Sol', 'Sol♯', 'Fa♯', 'La'], 0),
      gen('pos', 2, { pool: [60, 62, 64, 65, 67, 72, 79] })
    ]
  });

  L.push({
    id: 'u6-solmajor2', unit: 'u6', title: 'Sol majör iki oktav ve arpejler', min: 20, cat: 'teknik',
    goals: ['Sol majörü iki oktav çalmak', 'Arpej kavramını öğrenmek ve arpej çalmak'],
    blocks: [
      P('Sol majörü artık iki oktav çalabilirsin: dört telin hepsini kullanırsın. Alt oktavda “1 – 23”, üst oktavda “12 – 3” kalıbı vardır; La telindeki Do ve Mi telindeki Sol alçak 2 ile çalınır.'),
      ABC('X:1\nM:4/4\nL:1/4\nK:G\nG, A, B, C | D E F G | A B c d | e f g2 |]', 'Sol teli 0 1 2 3 · Re teli 0 1 2 3 · La teli 0 1 alçak2 3 · Mi teli 0 1 alçak2', { names: true, fingers: true }),
      PIECE('s-sol2'),
      H('Arpejler'),
      P('<b>Arpej</b>, bir akorun seslerinin sırayla çalınmasıdır: gamın 1., 3. ve 5. basamakları ve oktavı. Sol majör arpeji: Sol – Si – Re – Sol.'),
      PIECE('a-sol'),
      PIECE('a-re'),
      TIP('Gam ve arpej önce ayrı yaylarla, sonra bağlı çalışılır; seviye sınavlarında da genellikle bu sırayla istenir. İkisini de yavaş ve temiz çal; hızdan önce entonasyon gelir.')
    ],
    quiz: [
      mc('Arpej nedir?', ['Bir akorun seslerinin sırayla çalınması', 'Bir gamın tersten çalınması', 'Bir yay tekniği'], 0),
      mc('Sol majör arpejinin sesleri hangisidir?', ['Sol – Si – Re – Sol', 'Sol – La – Si – Do', 'Sol – Do – Mi – Sol'], 0),
      mc('İki oktav Sol majörde La telindeki Do hangi parmakla çalınır?', ['Alçak 2', 'Yüksek 2', '3'], 0),
      mc('Re majör arpeji hangisidir?', ['Re – Fa♯ – La – Re', 'Re – Mi – Fa♯ – Sol', 'Re – Sol – Si – Re'], 0)
    ]
  });

  L.push({
    id: 'u6-dorduncu', unit: 'u6', title: 'Dördüncü parmak', min: 15, cat: 'teknik',
    goals: ['4. parmağı kullanmak', '4. parmağın sesini boş telle karşılaştırmak'],
    blocks: [
      P('Serçe parmak (4) en kısa ve en zayıf parmaktır ama çok kullanışlıdır: 4. parmak, bir üstteki boş telin sesini verir.'),
      TABLE(['Tel', '4. parmak', 'Aynı ses'], [['Sol', 'Re', 'boş Re'], ['Re', 'La', 'boş La'], ['La', 'Mi', 'boş Mi'], ['Mi', 'Si', '—']]),
      P('Neden kullanılır? Tel değiştirmeden aynı telde kalmak, sesi daha yumuşak ve tutarlı yapmak ve ileride vibrato yapabilmek için. Mi telindeki Si’ye ise yalnızca 4. parmakla ulaşılır.'),
      STEPS([
        ['Hazırla', 'Elini birinci pozisyonda 1-2-3 parmaklarını tele koyarak hazırla.'],
        ['Uzan', 'Serçe parmağını kavisli tutarak uzat; el pozisyonunu bozma, bileği kırma.'],
        ['Karşılaştır', '4. parmakla çaldığın sesi bir üstteki boş tel ile karşılaştır: ikisi aynı olmalı.']
      ]),
      ABC('X:1\nM:4/4\nL:1/4\nQ:1/4=60\nK:D\n"D"D E F G | "D"!4!A2 A2 | "A"!4!A G F E | "D"D4 |]', 'Re telinde 4. parmakla La; ardından boş La ile karşılaştır.', { check: true }),
      ABC('X:1\nM:4/4\nL:1/4\nQ:1/4=60\nK:D\n"A"A B c d | "A"!4!e2 e2 | "A"!4!e d c B | "A"A4 |]', 'La telinde 4. parmakla Mi (boş Mi ile aynı ses).', { check: true }),
      TIP('Başlangıçta 4. parmağın sesi biraz pes çıkabilir. Akort aletiyle kontrol et: boş tel ile tam aynı olmalı.')
    ],
    quiz: [
      mc('Re telinde 4. parmak hangi sesi verir?', ['La', 'Sol', 'Si', 'Mi'], 0),
      mc('4. parmakla çalınan ses hangisiyle aynıdır?', ['Bir üstteki boş tel', 'Bir alttaki boş tel', 'Aynı telin boş sesi'], 0),
      mc('Mi telinde 4. parmak hangi notadır?', ['Si', 'La', 'Fa♯', 'Sol♯'], 0)
    ]
  });

  /* ================= ÜNİTE 7 · YAY VE İFADE ================= */
  L.push({
    id: 'u7-legato', unit: 'u7', title: 'Bağlı yay (legato)', min: 20, cat: 'teknik',
    goals: ['Bağlı notaları tek yayda çalmak', 'Yayı nota sayısına göre paylaştırmak'],
    blocks: [
      P('Legato bağı altındaki notalar <b>tek yayda</b> çalınır: yay aynı yönde gitmeye devam eder, yalnızca sol el parmakları değişir. Sonuç akıcı, şarkı söyler gibi bir sestir.'),
      STEPS([
        ['Paylaştır', 'Yayı bağdaki nota sayısına göre böl: 2 nota bağlıysa her birine yarım yay, 4 nota bağlıysa çeyrek yay.'],
        ['Net parmak', 'Parmağı tam zamanında ve net düşür; yay hızı değişmesin.'],
        ['Tel değişimi', 'Bağ tel değiştiriyorsa kol seviyesini yumuşakça ve erken hazırla.']
      ]),
      PIECE('s-re-bagli'),
      PIECE('e-bagli'),
      PIECE('p-grace'),
      TIP('Amazing Grace’teki bağlar, sözlerde uzatılan heceleri gösterir. Ezgiyi içinden söyleyerek çal!', 'fun')
    ],
    quiz: [
      mc('Legato bağındaki notalar nasıl çalınır?', ['Tek yayda', 'Her biri ayrı yayda', 'Pizzicato'], 0),
      mc('4 nota bağlıysa her notaya yaklaşık ne kadar yay düşer?', ['Çeyrek yay', 'Tam yay', 'Yarım yay'], 0),
      tf('Bağlı notalarda yay yönü her notada değişir.', false)
    ]
  });

  L.push({
    id: 'u7-staccato', unit: 'u7', title: 'Staccato, aksan ve kanca yay', min: 15, cat: 'teknik',
    goals: ['Kesik notaları çalmak', 'Aksanı uygulamak', 'Kanca yayı tanımak'],
    blocks: [
      P('<b>Staccato</b> (notanın üstünde ya da altında nokta) notayı kısa ve ayrık çalmaktır. Başlangıçta yayı telde tutup her notadan sonra kısa bir an <b>durdurarak</b> çalarsın; yay telden kalkmaz.'),
      ABC('X:1\nM:4/4\nL:1/4\nQ:1/4=88\nK:D\n.A .A .A .A | .D .D .D .D | .F .A .F .D | A4 |]', 'Staccato: her notadan sonra yayı durdur.'),
      P('<b>Aksan (&gt;)</b> notanın başını vurgulamaktır: yayın başında biraz daha ağırlık ve hız, hemen ardından ağırlığı bırakırsın.'),
      H('Kanca yay'),
      P('Noktalı dörtlük ve sekizlik ritminde iki nota çoğu zaman <b>aynı yay yönünde</b>, arada küçük bir durakla çalınır. Buna <b>kanca yay</b> denir. Jingle Bells’teki noktalı ritimde kullanabilirsin.'),
      ABC('X:1\nM:4/4\nL:1/4\nQ:1/4=84\nK:D\n(!downbow!F3/2 .E/) !upbow!D2 | (!downbow!A3/2 .G/) !upbow!F2 |]', 'Kanca yay: iki nota aynı aşağı yayda, aralarında kısa bir durak.'),
      PIECE('e-staccato')
    ],
    quiz: [
      mc('Staccato nasıl çalınır?', ['Kısa ve ayrık', 'Uzun ve bağlı', 'Pizzicato'], 0),
      mc('Aksan (>) ne demektir?', ['Notanın başını vurgulamak', 'Notayı uzatmak', 'Notayı susturmak'], 0),
      mc('Kanca yayda iki nota nasıl çalınır?', ['Aynı yay yönünde, aralarında küçük bir durakla', 'İki ayrı yay yönünde', 'Pizzicato ile'], 0)
    ]
  });

  L.push({
    id: 'u7-nuans', unit: 'u7', title: 'Nüanslarla çalmak', min: 15, cat: 'teknik',
    goals: ['Kuvvetli ve hafif çalmanın yolunu bilmek', 'Crescendo ve decrescendo yapmak'],
    blocks: [
      P('Aynı ezgiyi hafif ya da kuvvetli çalmak müziğe hayat verir. Kemanda gürlüğü üç şey belirler:'),
      TABLE(['Forte (f) için', 'Piano (p) için'], [['Daha çok ağırlık', 'Daha az ağırlık'], ['Daha çok ve hızlı yay', 'Daha az ve yavaş yay'], ['Eşiğe daha yakın', 'Klavyeye daha yakın']]),
      WID('dynamics'),
      ABC('X:1\nM:4/4\nL:1/4\nQ:1/4=72\nK:D\n!p!A4 | !crescendo(!A4 | A4 | !crescendo)!!f!A4 | !diminuendo(!A4 | A4 | !diminuendo)!!p!A4 |]', 'Boş La telinde crescendo ve decrescendo: her nota 4 vuruş.'),
      TIP('<b>Yankı oyunu:</b> Bir ezgiyi önce forte çal, sonra aynısını piano olarak tekrarla; sanki dağlarda yankılanıyor!', 'fun'),
      PIECE('p-kanon')
    ],
    quiz: [
      mc('Daha kuvvetli ses için yay nereye yaklaşmalı?', ['Eşiğe', 'Klavyeye', 'Burgulara'], 0),
      mc('Piano (p) çalmak için ne yaparsın?', ['Ağırlığı azaltır, klavyeye biraz yaklaşırım', 'Daha çok bastırırım', 'Yayı durdururum'], 0),
      mc('Decrescendo ne demektir?', ['Giderek hafifleyerek', 'Giderek kuvvetlenerek', 'Yavaşlayarak'], 0)
    ]
  });

  L.push({
    id: 'u7-ton', unit: 'u7', title: 'Güzel ses için sorun giderme', min: 15, cat: 'teknik',
    goals: ['Ses sorunlarının sebebini bulmak', 'Günlük uzun ses alıştırmasını yapmak'],
    blocks: [
      P('Herkesin sesi zaman zaman cızırdar, ıslık çalar ya da kayar. İyi haber: sorunların çoğunun belli bir sebebi ve basit bir çözümü var.'),
      TABLE(['Ne duyuyorsun?', 'Muhtemel sebep', 'Çözüm'], [
        ['Cızırtı, hırıltı', 'Fazla ağırlık ya da çok yavaş yay', 'Ağırlığı azalt, yayı biraz hızlandır'],
        ['Hışırtılı, cılız ses', 'Az ağırlık, yay klavyeye yakın ya da reçine az', 'Eşiğe yaklaş, ağırlık ver, reçine sür'],
        ['Islık (özellikle Mi telinde)', 'Yay açısı kaymış ya da parmak başka tele değiyor', 'Yayı telin katına göre ayarla, parmağı kavisli tut'],
        ['İki tel birden çalıyor', 'Kol iki telin arasında', 'Çalınacak telin katına geç'],
        ['Yay eşiğe ya da klavyeye kayıyor', 'Yay eşiğe paralel değil', 'Aynada kontrol et; dirseği açıp kapat'],
        ['Ses detone (yanlış yükseklikte)', 'Parmak yeri kaymış', 'Akort aletiyle kontrol et, bantlara bak'],
        ['Ses titrek', 'Kol gergin, yay sıkı tutuluyor', 'Omuzları bırak, nefes al, tutuşu gevşet']
      ]),
      H('Günlük uzun ses alıştırması'),
      P('Her gün 3–4 dakika boş tellerde uzun sesler çal: önce 4, sonra 8 vuruşluk notalar. Yayın tamamını eşit hızda kullan ve sesi baştan sona aynı kalitede tut. Sıkıcı görünen bu alıştırma tonu en hızlı geliştiren şeydir.'),
      ABC('X:1\nM:4/4\nL:1/4\nQ:1/4=60\nK:G\n"G"G,4- | G,4 | "D"D4- | D4 | "D"A4- | A4 | "Em"e4- | e4 |]', '8 vuruşluk uzun sesler: Sol, Re, La, Mi.'),
      TOOL('kayit', 'Kendini kaydet ve dinle')
    ],
    quiz: [
      mc('Ses cızırdıyorsa ne yapmalısın?', ['Ağırlığı azaltıp yayı biraz hızlandırmak', 'Daha çok bastırmak', 'Yayı yavaşlatmak'], 0),
      mc('Hışırtılı, cılız sesin olası sebebi nedir?', ['Az ağırlık ya da yayın klavyeye çok yakın olması', 'Çok fazla ağırlık', 'Kemanın akordu'], 0),
      mc('Bir nota detone geliyorsa nasıl kontrol edersin?', ['Akort aletiyle o notayı kontrol ederek', 'Daha hızlı çalarak', 'Yayı değiştirerek'], 0)
    ]
  });

  /* ================= ÜNİTE 8 · SINAVA HAZIRLIK ================= */
  L.push({
    id: 'u8-etutler', unit: 'u8', title: 'Etütler', min: 25, cat: 'teknik',
    goals: ['Bir etüdü temiz ve akıcı çalmak'],
    blocks: [
      P('<b>Etüt</b>, belli bir tekniği geliştirmek için yazılmış kısa parçadır. Seviye sınavlarında da genellikle bir etüt istenir. Aşağıdaki etütler bu yolculuk için yazıldı; her biri bir beceriye odaklanır.'),
      PIECE('e-re'), PIECE('e-la'), PIECE('e-gecis'), PIECE('e-bagli'), PIECE('e-alcak2'), PIECE('e-dorttel'), PIECE('e-staccato'),
      TIP('Her gün bir etüt seç. Önce %70 tempoda Çal-Kontrol ile, sonra eşlikle tam tempoda çal. Bir sınava hazırlanıyorsan içlerinden birini seçip özellikle hazırla.')
    ],
    quiz: []
  });

  L.push({
    id: 'u8-calismayontemi', unit: 'u8', title: 'Parça çalışma yöntemi', min: 20, cat: 'genel',
    goals: ['Bir parçayı adım adım çalınır hale getirmek', 'Hedef parça Menuet’e başlamak'],
    blocks: [
      P('Bir parçayı gerçekten çalabilmek, onu bir kez baştan sona çalabilmekten fazlasıdır. İşte etkili bir yöntem:'),
      STEPS([
        ['Dinle', 'Parçayı birkaç kez dinle; ezgiyi içinden söyleyebilecek hale gel.'],
        ['Oku', 'Donanıma, ölçü sayısına, tempo ve nüans işaretlerine bak. Ritmi bona ile oku.'],
        ['Böl', 'Parçayı 2–4 ölçülük bölümlere ayır. Zor yerleri işaretle ve önce onları çalış.'],
        ['Yavaş çal', 'Tempoyu %60’a indir, Çal-Kontrol ile notaları temiz bul.'],
        ['Tempoyu artır', 'Temiz çaldıkça %5’er artır. Hata artarsa bir adım geri git.'],
        ['Birleştir', 'Bölümleri birleştir; eşlikle ve metronomla çal.'],
        ['Kaydet', 'Kendini kaydet ve dinle: ses, ritim, entonasyon.'],
        ['Ezberle', 'Ezberden çalmak müziğe odaklanmanı sağlar; bazı seviye sınavlarında da istenir. Önce küçük bölümleri ezberle.']
      ]),
      H('Hedef parça: Menuet'),
      P('J. S. Bach’ın Anna Magdalena Defteri’ndeki Sol majör Menuet (bugün Christian Petzold’a atfediliyor), dünyanın her yerinde öğrencilerin sevdiği bir parça. A bölümü bu yolculuğun büyük hedefi: iki parmak kalıbını, üç teli (Re, La, Mi) ve temiz ritmi bir arada ister.'),
      PIECE('p-menuet-a'),
      PIECE('p-menuet'),
      TIP('Menuet’i günde 10 dakika, bölüm bölüm çalış. A bölümünü rahatça çalabildiğin gün kendini kutla: bu harika bir sonuç!')
    ],
    quiz: [
      mc('Yeni bir parçada tempoyu nasıl artırmalısın?', ['Temiz çaldıkça küçük adımlarla', 'Hemen hedef tempoda başlayarak', 'Hiç metronom kullanmadan'], 0),
      mc('Bir parçanın zor yerleri için en iyisi hangisi?', ['Ayrıca, yavaşça ve tekrar tekrar çalışmak', 'Atlamak', 'Yalnızca baştan sona çalmak'], 0)
    ]
  });

  L.push({
    id: 'u8-desifre', unit: 'u8', title: 'Deşifre (ilk görüşte çalma)', min: 15, cat: 'genel',
    goals: ['Deşifreye hazırlık adımlarını uygulamak', 'Hata yapınca durmadan devam etmek'],
    blocks: [
      P('<b>Deşifre</b>, daha önce görmediğin bir ezgiyi ilk kez okuyup çalmaktır. Her gün kısa bir deşifre, nota okumanı çok hızlandırır; seviye sınavlarında da istenebilir. Önemli olan kusursuzluk değil, akıcılıktır.'),
      H('Çalmadan önce 30 saniye'),
      LI(['Donanım: hangi ton, hangi notalar diyezli?', 'Ölçü sayısı ve tempo terimi', 'En yüksek ve en alçak nota: hangi teller kullanılacak?', 'Zor ritimler: noktalı nota, sekizlik, sus var mı?', 'Parmak kalıbı: “1 – 23” mü, “12 – 3” mü?']),
      H('Çalarken'),
      LI(['Rahat bir tempo seç; hızlı değil, sabit çal.', 'Hata yapınca durma; ritmi koruyarak devam et.', 'Gözün bir iki nota ileriyi okusun.']),
      TOOL('desifre', 'Deşifre alıştırması')
    ],
    quiz: [
      mc('Deşifrede hata yaparsan ne yapmalısın?', ['Ritmi bozmadan devam etmek', 'Baştan başlamak', 'Durup düşünmek'], 0),
      mc('Deşifreden önce ilk bakılacak şey nedir?', ['Donanım ve ölçü sayısı', 'Parçanın adı', 'Sayfanın sonu'], 0)
    ]
  });

  L.push({
    id: 'u8-kulak', unit: 'u8', title: 'Kulak eğitimi', min: 15, cat: 'kulak',
    goals: ['Sesleri, aralıkları ve ritmi kulakla tanımak'],
    blocks: [
      P('İyi bir kulak, temiz çalmanın temelidir. Kulak eğitimi şu becerilerle başlar (seviye sınavlarındaki kulak soruları da genellikle bunlardır): duyulan sesi ya da boş teli bulmak, iki sesten hangisinin daha tiz olduğunu söylemek, kısa bir ezgiyi tekrar etmek (söyleyerek ya da çalarak) ve el çırparak bir ritmi tekrarlamak.'),
      LI(['<b>Boş teller:</b> hangi tel çalıyor?', '<b>Tiz mi, pes mi:</b> ikinci ses birinciye göre nasıl?', '<b>Aralıklar:</b> iki ses arası ne kadar?', '<b>Duyduğunu çal:</b> kısa bir ezgiyi kemanla tekrarla (mikrofon seni dinler).']),
      TOOL('kulak', 'Kulak Eğitimi'),
      TOOL('ritim', 'Ritim Antrenörü'),
      TIP('Kulak eğitiminde en iyi yöntem şarkı söylemektir. Çaldığın gam ve parçaları önce sesinle söyle; kulağın ve parmakların birlikte öğrenir.')
    ],
    quiz: [gen('string', 2), gen('hl', 2), gen('interval', 2)]
  });

  L.push({
    id: 'u8-sinavgunu', unit: 'u8', title: 'Sınav ya da konser günü', min: 10, cat: 'genel',
    goals: ['Birinin önünde çalacağın güne hazır olmak'],
    blocks: [
      P('Bir sınava, bir derse ya da sevdiklerine küçük bir konsere çıkacaksın. O gün için bir kontrol listesi:'),
      CHECK([
        'Kemanı evden çıkmadan ve çalmadan hemen önce akort ettim',
        'Yayı gerdim ve reçine sürdüm',
        'Omuzluk, reçine, yedek Mi teli ve bez çantada',
        'Çalacağım programı (gam, etüt, parça) bir kağıda yazdım',
        'Çalmadan önce 10 dakika ısındım: boş teller ve bir gam',
        'Ellerimi ısıttım (soğuk eller yavaş çalışır)'
      ]),
      H('Dinleyenlerin karşısında'),
      LI(['Kendini ve çalacağın programı kısaca söyle.', 'Başlamadan derin bir nefes al, tempoyu içinden say.', 'Hata yaparsan durma; müziği devam ettir. Dinleyen (jüri de olsa) hatadan çok nasıl toparladığına bakar.', 'Gülümse: buraya kendi isteğinle, keyif için geldin!']),
      TIP('Heyecanlanmak normal, hatta iyi bir işaret: önemsediğini gösterir. Son hafta her gün programını “sanki sahnedeymiş gibi” bir kez baştan sona, durmadan çal ve kaydet.', 'fun'),
      LINK('sinav', 'Kendini dene: teori ve kulak denemesi')
    ],
    quiz: []
  });

  /* ---------- dizinler ---------- */
  C.lessons = {};
  C.order = [];
  L.forEach(function (l) {
    (l.quiz || []).forEach(function (q) { if (!q.cat) q.cat = l.cat; });
    C.lessons[l.id] = l;
    C.order.push(l.id);
  });
  C.units.forEach(function (u) {
    u.lessons = L.filter(function (l) { return l.unit === u.id; }).map(function (l) { return l.id; });
  });
})();
