# Keman Yolculuğu

Kemanı sıfırdan ve keyifle öğrenmek için hazırlanmış, ücretsiz bir çalışma uygulaması. Reklam ve üyelik yok. Telefonda, tablette ve bilgisayarda tarayıcıdan açılır; kurulduktan sonra internetsiz de çalışır. İlerleme otomatik kaydedilir.

**Uygulamayı aç:** [serkanemekli-lab.github.io/keman](https://serkanemekli-lab.github.io/keman/)

Sınava hazırlık için yapılan ilk sürüm, olduğu gibi kendi adresinde duruyor: [serkanemekli-lab.github.io/keman-yolculugu](https://serkanemekli-lab.github.io/keman-yolculugu/) (depo: `keman-yolculugu`).

## İki çalışma biçimi

İlk açılışta (ve sonra **Ayarlar**’dan) hedef seçilir:

- **Keyfim için** (varsayılan): tarih yok. 22 adımlık program kişinin kendi hızında ilerler. Ana sayfada yolculuğun ne kadarının bittiği görünür.
- **Sınava hazırlanıyorum:** bir kursun ya da okulun seviye sınavı için. Geri sayım, sınav tarihine göre 23 günlük plan ve deneme sınavı açılır.

İki sürüm aynı tarayıcıda birbirinin kaydına dokunmaz. İlk sürümü kullanan biri bu sürümü aynı tarayıcıda açınca, karşılama ekranında ilerlemesini tek dokunuşla buraya **kopyalayabilir**; ilk sürüm olduğu gibi kalır. Kopyalanan kayıt sınav modunda açılır. Sonradan yeniden kopyalamak için Ayarlar → Yedekleme → **Önceki sürümden kopyala**.

## İçindekiler

- **Yolculuk:** 8 ünitede 43 ders. Kemanı tanımaktan, nota ve ritim okumaya, birinci pozisyonda dört tele, gamlara, yay tekniklerine, etüt, deşifre ve sahneye kadar. Her derste dinlenebilen nota örnekleri ve kısa bir test var.
- **Parçalar:** 35 parça, gam, arpej ve etüt. Boş tel parçalarından Bach’ın Anna Magdalena Defteri’ndeki Menuet’e kadar. Her parça:
  - piyano eşliğiyle dinlenebilir (melodi kapatılıp yalnızca eşlikle çalınabilir),
  - nota adları ve parmak numaralarıyla gösterilebilir,
  - **Çal-Kontrol** modunda mikrofonla dinlenir: doğru notayı çalınca sıradakine geçer, sonunda yıldız verir.
- **Araçlar:** akort aleti, metronom, Nota Avı (nota okuma oyunu), parmak haritası, kulak eğitimi, ritim antrenörü, deşifre (her seferinde yeni ezgi üretir) ve ses kaydı.
- **Program / Sınav planı:** keyif modunda 22 adım, sınav modunda sınav tarihine göre 23 gün. Sınav modunda daha geç başlanırsa uygulama hangi günlerin birleştirilebileceğini söyler.
- **Kendini dene / Deneme sınavı:** teori ve kulak sorularıyla deneme, beceriler için öz değerlendirme. Sınav modunda ayrıca “kursun istedikleri” listesi.
- **İlerleme:** pratik süresi, günlük seri, ısı haritası, rozetler, yedekleme.

## Nasıl kurulur?

Uygulama GitHub Pages’te yayında: **https://serkanemekli-lab.github.io/keman/**. Bu depoda `main` dalına her gönderimden bir iki dakika sonra site güncellenir. İlk açılışta kendi dosyalarını cihaza kaydeder; sonra internet olmadan da açılır. Yeni bir sürüm yayınlandığında arka planda iner ve bir sonraki açılışta devreye girer.

- **iPhone / iPad:** Safari’de adresi aç, **Paylaş → Ana Ekrana Ekle**. Ana ekrandaki simgeyle tam ekran açılır. Ana ekrandaki uygulamanın kayıtları Safari’dekinden ayrıdır, o yüzden yedek varsa onu ana ekrandaki uygulamaya yükle. Ses gelmezse telefonun sessiz modunu kapat.
- **Android:** Chrome’da adresi aç, menüden **Ana ekrana ekle / Uygulamayı yükle**. Google Play sürümü hazırlanıyor (bkz. `store/MAGAZA.md`).
- **Mac:** Safari’de **Dosya → Dock’a Ekle** ya da Chrome’da adres çubuğundaki “yükle” simgesi. Uygulama kendi penceresinde açılır.
- **Mikrofon:** akort aleti, Çal-Kontrol, “duyduğunu çal” ve kayıt ilk açıldığında mikrofon izni ister: **İzin ver**. Mac’te izin penceresi çıkmazsa **Sistem Ayarları → Gizlilik ve Güvenlik → Mikrofon** bölümüne bak.

**Kendi kopyanı yayınlamak istersen:** depoyu **Fork** ile kendi hesabına kopyala. Sonra **Settings → Pages** bölümünde **Source: Deploy from a branch**, **Branch: main** ve **/(root)** seçip **Save**’e bas.

## İlerleme nerede saklanıyor?

İlerleme yalnızca uygulamanın açıldığı cihazda, tarayıcının belleğinde (`localStorage`) tutulur. Hesap ya da sunucu yok; hiçbir veri ve hiçbir ses dışarı gönderilmez. Ayrıntılar: [gizlilik.html](gizlilik.html).

- **Yedek al:** İlerleme ya da Ayarlar sayfasındaki **Yedeği indir** bir `.json` dosyası indirir; **Panoya kopyala** aynı yedeği metin olarak kopyalar.
- **Başka cihaza taşı:** yeni cihazda **Yedekten yükle** ile dosyayı seç ya da **Yapıştırarak yükle** ile kopyaladığın metni yapıştır. Mac’ten iPhone’a en kolayı: Mac’te **Panoya kopyala**, iPhone’da **Yapıştırarak yükle** (aynı Apple hesabında ve Handoff açıkken pano iki cihaz arasında ortaktır).
- **Safari uyarısı:** Safari, 7 gün boyunca girilmeyen sitelerin verilerini silebilir. Uygulamayı ana ekrana ya da Dock’a ekleyerek kullanırsan bu sorun olmaz. Yine de ara sıra yedek almak en güvenlisi.

## Geliştirme notları

Derleme adımı yok; düz HTML, CSS ve JavaScript. Bilgisayarda denemek için proje klasöründe `node tools/serve.js . 8123` çalıştırıp `http://localhost:8123` adresini aç (mikrofon `localhost` üzerinde de çalışır).

**Her değişiklikten sonra, göndermeden önce:** `node tools/surum.js`. Bu komut dosyalardan yeni bir sürüm parmak izi hesaplayıp `sw.js`’i yeniden yazar. Çalıştırılmazsa telefonlar eski sürümde kalır. `node tools/surum.js --check` yalnızca kontrol eder. Yerelde denerken de aynı şey geçerli: değişiklik görünmüyorsa bu komutu çalıştırıp sayfayı iki kez yenile.

```
index.html               giriş sayfası
gizlilik.html            gizlilik politikası
manifest.webmanifest     uygulama bilgileri ve simgeler
sw.js                    internetsiz çalışma (tools/surum.js üretir, elle değiştirme)
css/app.css              görünüm (açık/koyu tema)
css/fonts.css, fonts/    yazı tipleri (Inter, Bricolage Grotesque) ve lisansları
vendor/                  abcjs nota kütüphanesi ve lisansı
assets/                  simgeler (SVG kaynakları ve PNG’leri)
js/util.js               yardımcılar, ikonlar, pencereler
js/store.js              ilerleme kaydı, hedef (keyif/sınav), puan, rozet, yedek
js/audio.js              ses motoru: keman sesi, piyano eşliği, metronom
js/pitch.js              mikrofon ve perde algılama (McLeod yöntemi), kayıt
js/music.js              nota adları, birinci pozisyon parmakları, ABC yardımcıları
js/score.js              nota görüntüleyici/çalar ve Çal-Kontrol modu
js/quiz.js               test motoru ve üretilen sorular
js/widgets.js            ders içi çizimler (keman, yay, klavye, parmak haritası…)
js/tools.js              araçlar
js/data/lessons.js       üniteler ve dersler
js/data/pieces.js        parçalar (ABC notasyonu)
js/data/plan.js          keyif programı, sınav planı ve beceri listesi
js/views.js, js/app.js   sayfalar ve yönlendirme
tools/serve.js           bilgisayarda denemek için küçük sunucu
tools/surum.js           sw.js üreticisi (sürüm parmak izi ve dosya listesi)
store/                   Google Play görselleri ve metinleri (MAGAZA.md)
```

**Yeni parça eklemek:** `js/data/pieces.js` içindeki listeye bir nesne ekle. Notalar [ABC notasyonuyla](https://abcnotation.com/) yazılır; tırnak içindeki akor adları (`"D"`, `"A7"`) piyano eşliğini üretir ve ekranda gösterilmez. Örnek:

```js
{ id: 'p-yeni', group: 'ilk', level: 2, title: 'Yeni Parça', sub: 'Açıklama', key: 'Re majör', meter: '4/4',
  lesson: 'u4-ilksarkilar', desc: '…', tips: ['…'],
  abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=90\nK:D\n"D"D E F G | "A"A4 |]' }
```

**Yeni ders eklemek:** `js/data/lessons.js` içinde `L.push({...})` ile; blok türleri dosyanın başındaki kısaltmalarda (`P`, `H`, `LI`, `TIP`, `ABC`, `PIECE`, `WID`, `TOOL`, `STEPS`, `TABLE`, `CHECK`, `LINK`).

Yeni dosya eklersen (`css/`, `js/`, `vendor/`, `fonts/`, `assets/` altında) `tools/surum.js` onu kendiliğinden önbelleğe alır.

## Kaynaklar ve lisanslar

- Notalar [abcjs](https://github.com/paulrosen/abcjs) 6.4.4 (MIT lisansı) ile çizilir; `vendor/` klasöründe, lisansıyla birlikte.
- Yazı tipleri Inter ve Bricolage Grotesque, SIL Open Font License 1.1; `fonts/` klasöründe, lisanslarıyla birlikte.
- Parçalar kamu malı halk ezgileri ve klasik eserlerdir (Beethoven, Mozart, Pachelbel, Petzold/Bach). Etütler ve alıştırmalar bu uygulama için yazılmıştır.
- Sesler tarayıcıda sentezlenir; ses dosyası kullanılmaz.
