# Keman Yolculuğu

Sıfırdan **A2** düzeyine keman öğrenmek için hazırlanmış, tarayıcıda çalışan bir çalışma uygulaması. Kurulum gerektirmez; Mac’te Safari ya da Chrome ile açılır. İlerleme otomatik kaydedilir.

## İçindekiler

- **Yolculuk:** 8 ünitede 43 ders. Kemanı tanımaktan, nota ve ritim okumaya, birinci pozisyonda dört tele, gamlara, yay tekniklerine ve sınav hazırlığına kadar. Her derste dinlenebilen nota örnekleri ve kısa bir test var.
- **Parçalar:** 35 parça, gam, arpej ve etüt. Boş tel parçalarından Bach’ın Anna Magdalena Defteri’ndeki Menuet’e kadar. Her parça:
  - piyano eşliğiyle dinlenebilir (melodi kapatılıp yalnızca eşlikle çalınabilir),
  - nota adları ve parmak numaralarıyla gösterilebilir,
  - **Çal-Kontrol** modunda mikrofonla dinlenir: doğru notayı çalınca sıradakine geçer, sonunda yıldız verir.
- **Araçlar:** akort aleti, metronom, Nota Avı (nota okuma oyunu), parmak haritası, kulak eğitimi, ritim antrenörü, deşifre (her seferinde yeni ezgi üretir) ve ses kaydı.
- **Sınav planı:** sınava kadar 23 günlük, gün gün çalışma planı. Daha geç başlanırsa uygulama hangi günlerin birleştirilebileceğini söyler (ör. “Esnek gün” atlanabilir).
- **Deneme sınavı:** teori ve kulak sorularıyla deneme, uygulama becerileri için öz değerlendirme ve “kursun istedikleri” listesi.
- **İlerleme:** pratik süresi, günlük seri, ısı haritası, rozetler, yedekleme.

## Nasıl açılır?

### 1. GitHub Pages ile (önerilen, ücretsiz)

Uygulamayı internette sabit bir adrese koyar. Mikrofonlu özellikler (akort, Çal-Kontrol, kayıt) bu yolla sorunsuz çalışır.

1. [github.com](https://github.com) adresinde ücretsiz bir hesap aç ya da giriş yap.
2. Sağ üstteki **+** düğmesinden **New repository**’yi seç. Ad olarak `keman-yolculugu` yaz, **Public** seç ve **Create repository**’ye bas.
3. Açılan sayfada **uploading an existing file** bağlantısına tıkla.
4. Bu klasördeki şunları sürükleyip bırak: `index.html`, `manifest.webmanifest`, `README.md`, `css`, `js` ve `assets` klasörleri. (`claude-artifact.html` ve `.claude` klasörü gerekmez.)
5. Sayfanın altındaki **Commit changes**’e bas.
6. **Settings → Pages** bölümüne git. “Build and deployment” altında **Source: Deploy from a branch**, **Branch: main** ve **/(root)** seç, **Save**’e bas.
7. Bir iki dakika sonra uygulama şu adreste açılır: `https://KULLANICI-ADIN.github.io/keman-yolculugu/`

Bu adresi Mac’te açtıktan sonra:

- **Safari:** üst menüden **Dosya → Dock’a Ekle**. Uygulama kendi penceresinde açılır ve verileri kalıcı olur.
- **Chrome:** adres çubuğundaki “yükle” simgesiyle uygulama olarak yükleyebilirsin.
- İlk kez akort aletini ya da Çal-Kontrol’ü açtığında tarayıcı mikrofon izni ister: **İzin ver**. İzin penceresi çıkmazsa Mac’te **Sistem Ayarları → Gizlilik ve Güvenlik → Mikrofon** bölümünde tarayıcıya izin verildiğini kontrol et.

Güncelleme yapınca dosyaları aynı depoya yeniden yüklemen yeterli; ilerleme silinmez.

### 2. Dosyadan doğrudan

`index.html` dosyasını Chrome’la açarsan dersler, notalar, sesler ve testler çalışır. İnternet bağlantısı gerekir (nota çizim kütüphanesi ve yazı tipleri internetten gelir). Mikrofon özellikleri dosyadan açınca her tarayıcıda çalışmayabilir; bunlar için 1. yolu kullan.

## İlerleme nerede saklanıyor?

İlerleme, uygulamanın açıldığı tarayıcının kendi belleğinde (`localStorage`) tutulur. Hesap ya da sunucu gerekmez; hiçbir veri ve hiçbir ses kaydı dışarı gönderilmez.

- **Yedek al:** İlerleme ya da Ayarlar sayfasındaki **Yedeği indir** düğmesi bir `.json` dosyası indirir. Haftada bir yedek almak iyi bir alışkanlık.
- **Başka bilgisayara taşı:** yeni bilgisayarda **Yedekten yükle** ile bu dosyayı seç.
- **Safari uyarısı:** Safari, 7 gün boyunca hiç ziyaret edilmeyen sitelerin verilerini silebilir. Uygulamayı **Dock’a ekleyerek** kullanırsan ya da Chrome kullanırsan bu sorun olmaz. Yine de yedek almak en güvenlisidir.

İleride birden fazla cihaz arasında otomatik eşitleme istenirse depolama katmanı (`js/store.js`) Supabase gibi bir veritabanına bağlanabilecek şekilde tek bir yerde toplandı.

## Geliştirme notları

Derleme adımı yok; düz HTML, CSS ve JavaScript. Bilgisayarda denemek için Node.js yüklüyse proje klasöründe `node tools/serve.js . 8123` çalıştırıp `http://localhost:8123` adresini aç (mikrofon `localhost` üzerinde de çalışır).

```
index.html               giriş sayfası
css/app.css              görünüm (açık/koyu tema)
js/util.js               yardımcılar, ikonlar, pencereler
js/store.js              ilerleme kaydı, puan, rozet, yedek
js/audio.js              ses motoru: keman sesi, piyano eşliği, metronom
js/pitch.js              mikrofon ve perde algılama (McLeod yöntemi), kayıt
js/music.js              nota adları, birinci pozisyon parmakları, ABC yardımcıları
js/score.js              nota görüntüleyici/çalar ve Çal-Kontrol modu
js/quiz.js               test motoru ve üretilen sorular
js/widgets.js            ders içi çizimler (keman, yay, klavye, parmak haritası…)
js/tools.js              araçlar
js/data/lessons.js       üniteler ve dersler
js/data/pieces.js        parçalar (ABC notasyonu)
js/data/plan.js          sınav planı ve beceri listesi
js/views.js, js/app.js   sayfalar ve yönlendirme
claude-artifact.html     claude.ai önizlemesi için giriş (GitHub için gerekmez)
```

**Yeni parça eklemek:** `js/data/pieces.js` içindeki listeye bir nesne ekle. Notalar [ABC notasyonuyla](https://abcnotation.com/) yazılır; tırnak içindeki akor adları (`"D"`, `"A7"`) piyano eşliğini üretir ve ekranda gösterilmez. Örnek:

```js
{ id: 'p-yeni', group: 'ilk', level: 2, title: 'Yeni Parça', sub: 'Açıklama', key: 'Re majör', meter: '4/4',
  lesson: 'u4-ilksarkilar', desc: '…', tips: ['…'],
  abc: 'X:1\nM:4/4\nL:1/4\nQ:1/4=90\nK:D\n"D"D E F G | "A"A4 |]' }
```

**Yeni ders eklemek:** `js/data/lessons.js` içinde `L.push({...})` ile; blok türleri dosyanın başındaki kısaltmalarda (`P`, `H`, `LI`, `TIP`, `ABC`, `PIECE`, `WID`, `TOOL`, `STEPS`, `TABLE`, `CHECK`, `LINK`).

## Kaynaklar ve lisanslar

- Notalar [abcjs](https://github.com/paulrosen/abcjs) (MIT lisansı) ile çizilir; cdnjs üzerinden yüklenir.
- Parçalar kamu malı halk ezgileri ve klasik eserlerdir (Beethoven, Mozart, Pachelbel, Petzold/Bach). Etütler ve alıştırmalar bu uygulama için yazılmıştır.
- Sesler tarayıcıda sentezlenir; ses dosyası kullanılmaz.
