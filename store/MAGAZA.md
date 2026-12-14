# Google Play mağaza sayfası

Bu klasörde Google Play Console’a yüklenecek her şey hazır. Metinler Play’in sınırlarına göre sayıldı (`node store/say.js` ile yeniden sayılabilir).

## Görseller

| Play Console alanı | Dosya | Boyut |
|---|---|---|
| Uygulama simgesi | `store/play-icon-512.png` | 512×512 |
| Tanıtım görseli (Feature graphic) | `store/tanitim-gorseli.png` (kaynağı `tanitim-gorseli.svg`) | 1024×500 |
| Telefon ekran görüntüleri | `store/ekran-goruntuleri/1-ana.png` … `7-program.png` (bu sırayla) | 1080×1920 |

## Metinler

**Uygulama adı** (en çok 30 karakter)

<!-- ad -->
Keman Yolculuğu
<!-- /ad -->

**Kısa açıklama** (en çok 80 karakter)

<!-- kisa -->
Kemanı sıfırdan, keyifle öğren: dersler, eşlikli parçalar, akort aleti.
<!-- /kisa -->

**Tam açıklama** (en çok 4000 karakter)

<!-- tam -->
Keman Yolculuğu, kemanı sıfırdan ve keyifle öğrenmek isteyenler için hazırlanmış bir çalışma arkadaşı. Daha önce hiç çalmadıysan da, kemanın yıllardır dolapta bekliyorsa da buradan başlayabilirsin.

ADIM ADIM DERSLER
• 8 ünitede 43 kısa ders: kemanı tanımaktan yay tutuşuna, nota okumadan ilk parçalarına kadar
• Etkileşimli çizimler, dinlenebilen nota örnekleri ve her dersin sonunda kısa bir test
• Kendi hızında ilerlediğin 22 adımlık program

SENİ DİNLEYEN PARÇALAR
• 35 parça, gam, arpej ve etüt; halk ezgilerinden Bach’ın Menuet’ine kadar
• Piyano eşliğiyle dinle, çalarken notaları ekranda takip et, tempoyu dilediğin kadar yavaşlat
• Çal-Kontrol: sen çalarken mikrofonla dinler, doğru notayı çalınca sıradakine geçer
• Nota adları ve parmak numaraları tek dokunuşla açılır

ARAÇLAR
• Akort aleti ve referans sesler
• Metronom
• Kulak eğitimi: boş teller, tiz-pes, aralıklar, majör-minör, duyduğunu çal
• Nota okuma oyunu, parmak haritası, ritim ve deşifre alıştırmaları
• Kendini dinlemen için ses kaydı

MOTİVASYON
• Günlük pratik hedefi ve süre sayacı
• Seriler, puanlar ve rozetler
• Becerilerini işaretleyebildiğin “Kendini dene” sayfası ve teori-kulak denemesi

SINAVA MI HAZIRLANIYORSUN?
Bir kursun ya da okulun seviye sınavına hazırlanıyorsan Ayarlar’dan “Sınava hazırlanıyorum”u seç: geri sayım, gün gün plan ve deneme sınavı açılır.

ÜCRETSİZ VE GİZLİ
• Reklam yok, üyelik yok, uygulama içi satın alma yok
• İlerlemen yalnızca kendi cihazında saklanır; istediğinde yedek alabilirsin
• Mikrofon sesi cihazının içinde işlenir, hiçbir yere gönderilmez
• İlk açılıştan sonra internetsiz de çalışır

Uygulama bir öğretmenin yerini tutmaz, ama her gün düzenli çalışmanı kolaylaştırır. Duruşunu ve tutuşunu ara sıra bir öğretmene göstermeni öneririz.
<!-- /tam -->

**Sürüm notu (ilk sürüm)**

<!-- surum -->
İlk sürüm: 43 ders, 35 parça, akort aleti, metronom, kulak eğitimi ve 22 adımlık program.
<!-- /surum -->

## Play Console formları

- **Kategori:** Eğitim. **Etiketler:** Müzik eğitimi, Enstrüman öğrenme (Console’daki listeden en yakınları).
- **İletişim e-postası:** geliştirici hesabının e-postası (mağaza sayfasında herkese görünür).
- **Gizlilik politikası:** `https://serkanemekli-lab.github.io/keman-yolculugu/gizlilik.html`. Bu sayfanın, başvurudan önce ana dalda (main) yayında olması gerekir.
- **Uygulama erişimi:** Tüm işlevler özel erişim gerektirmeden kullanılabilir (giriş yok).
- **Reklamlar:** Hayır, uygulamada reklam yok.
- **İçerik derecelendirmesi (IARC):** kategori “Diğer / Eğitim”. Şiddet, cinsellik, küfür, kumar, kullanıcılar arası iletişim, konum paylaşımı ve dijital satın alma sorularının hepsine “Hayır”. Beklenen sonuç: 3+ (Herkes).
- **Hedef kitle:** 13 yaş ve üzeri. 13 yaş altı da seçilirse Google’ın Aileler politikası devreye girer ve inceleme uzar; uygulama buna da uygun, ama ilk sürüm için gerek yok.
- **Veri güvenliği (Data safety):**
  - “Uygulamanız gerekli kullanıcı veri türlerinden herhangi birini topluyor veya paylaşıyor mu?” → **Hayır**.
  - Gerekçe: İlerleme yalnızca cihazda saklanır. Mikrofon sesi cihazda, o anda işlenir; kaydedilmez ve cihazdan çıkmaz. Google’ın tanımına göre cihazdan çıkmayan veri “toplanmış” sayılmaz. Uygulamada hesap, analiz aracı ve reklam kütüphanesi yok.
- **Haber, sağlık, finans, devlet uygulaması, COVID-19:** hepsi Hayır.

## Yayın sırası (yeni kişisel geliştirici hesabı için)

1. **Hesap:** [play.google.com/console](https://play.google.com/console) adresinde hesabın var mı bak. Yoksa aç: 25 $ tek seferlik ücret ve kimlik doğrulaması. Kişisel hesapta adın mağazada görünür.
2. **Android paketi (TWA):** Uygulama, GitHub Pages adresindeki sürümü tam ekran açan küçük bir Android kabuğuyla yayınlanır. Böylece siteye gönderilen her güncelleme telefona da kendiliğinden gelir. Paket [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) ile hazırlanır. İlk çalıştırmada Java ve Android SDK’yı kendisi indirir:
   ```
   npm i -g @bubblewrap/cli
   bubblewrap init --manifest https://serkanemekli-lab.github.io/keman-yolculugu/manifest.webmanifest
   bubblewrap build
   ```
   `init` bir imzalama anahtarı (keystore) oluşturur. Bu dosyayı ve şifresini kaybetme; güvenli bir yerde yedekle.
3. **Alan adı doğrulaması:** Android’in uygulamayı “bu sitenin sahibi” olarak tanıması için `https://serkanemekli-lab.github.io/.well-known/assetlinks.json` dosyası gerekir. Bunun için GitHub’da `serkanemekli-lab.github.io` adlı ayrı bir depo açılır (içinde `.nojekyll` ve `.well-known/assetlinks.json`). Dosyadaki SHA-256 parmak izi, Play Console → Uygulama bütünlüğü → Uygulama imzalama sayfasından alınır.
4. **Kapalı test:** Yeni kişisel hesaplarda üretime çıkmadan önce **en az 12 test kullanıcısı 14 gün boyunca kesintisiz** kapalı testte kalmalı. Test kullanıcıları Gmail adreslerini verir, davet bağlantısından katılır, uygulamayı kurar ve 14 gün silmez.
5. **Üretim:** 14 gün dolunca Console’dan “Üretime erişim başvurusu” yapılır. Sorulara verilecek cevaplar için test sırasında gelen geri bildirimleri not al. Onaydan sonra uygulama herkese açılır.

## iPhone ve iPad

App Store gerekmez. Safari’de uygulamanın adresini aç, **Paylaş → Ana Ekrana Ekle**. Simgesiyle tam ekran açılır ve internetsiz çalışır. Ana ekrandaki uygulamanın kayıtları Safari’dekinden ayrıdır. Başka bir cihazdan geçerken önce ana ekrandaki uygulamayı aç, yedeği orada yükle (**Yedekten yükle** ya da **Yapıştırarak yükle**).
