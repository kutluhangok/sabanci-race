# Sabancı Race

Tuzla'da bir kampüs. Bir araba. Gerisini sen bul.

**Oyna:** https://kutluhangok.github.io/sabanci-race/ (yayındaki sürüm, bu daldaki değişiklikler orada yok)

> **Bu, `batu-dev` dalı.** Yeni içerikten çok, var olanı iyileştirir: performans, görünüm ve kod düzeni. Kodla çalışacaksan (kişi ya da yapay zekâ yardımcısı) önce [Bu dalda ne değişti](#bu-dalda-ne-değişti) ve [Koda başlarken](#koda-başlarken) bölümlerini oku. Ölçümler, kararların nedenleri ve işe yaramayan denemeler [docs/batu-dev.md](docs/batu-dev.md) içinde.

Haritadaki her yol gerçek. Her kapı kilitli değil. Bazı şeyler yalnızca gece olur.

E tuşunu unutma. Telefondaysan mavi düğmeyi.

## Telefonda

Aynı adresi telefonunun tarayıcısında aç ve telefonu yan çevir. Masaüstünde ne varsa telefonda da var, aynı odada birlikte oynayabilirsiniz. iPhone'da tam ekran için: Paylaş, sonra **Ana Ekrana Ekle**.

Tuşların dokunmatik karşılıkları ve telefon dosyalarının nasıl üretildiği [TELEFON.md](TELEFON.md) içinde.

## Kendi bilgisayarında açmak

Node.js 22 veya üstü ve güncel bir Chrome ya da Safari gerekir.

```bash
npm install
```

```bash
npm start
```

Oyun `http://localhost:5199` adresinde açılır. Kampüs tarayıcıda kurulduğu için ilk açılış yavaş bilgisayarda bir dakikayı bulabilir. Tuşların listesi oyunda Esc'ye basınca çıkar.

Performansı ölçmek için adresin sonuna `?dev&perf` ekle. Açılış süresi ile dört sahnenin üç kalitedeki kare süresi tarayıcı konsoluna yazılır, 1-2 dakika sürer.

## Yalnız gitmek istemezsen

Aynı Wi‑Fi'da en çok dört kişi.

```bash
npm run wifi
```

Terminalde çıkan adresi arkadaşların tarayıcıda açar, menüden **Wi‑Fi** ve **Katıl**'ı seçer. Kod sorulursa ekrandaki dört harfi yazar.

- macOS gelen bağlantılara izin sorarsa izin ver.
- Sunucu Ctrl+C ile kapanır, internete açılmaz.
- eduroam gibi ağlar cihazların birbirini görmesini engelleyebilir. O zaman telefon hotspot'u kullan.

## Oyunun planı

Gerçek Sabancı kampüsünde geçen, tarayıcıda çalışan bir araba ve gezinti oyunu. Three.js ve Vite ile yazıldı, hazır oyun motoru yok: fizik, araba modelleri, binalar, insanlar, motor sesi ve müzik kodla üretilir.

- **Yarış ve süreli tur:** 6 kampüs rotası ve 2 yemek yarışı, 3 rakip, 3 zorluk. Süreli turda kendi hayalet aracınla yarışırsın.
- **Gezinti:** bütün kampüs açık. Arabadan inilir, binalara girilir; festival, kafeler, jetski, araba yıkama, modifiye garajı ve gizli yerler var.
- **Mini oyunlar:** sınav, ders kaydı, kafa topu, dans, balık tutma, penaltı, kuryelik ve diğerleri. Notlar transkriptte toplanır.
- **Wi‑Fi:** aynı ağda en çok 4 kişi, birlikte gezinti ve yarış.

Aynı kod telefonda da çalışır: yeni bir özelliğin dokunmatik karşılığı da olmalı.

## Bu dalda ne değişti

Ölçümler tümleşik ekran kartlı bir dizüstünde (Intel UHD 630) yapıldı.

| | Önce | Şimdi |
|---|---|---|
| İlk açılış, önbelleksiz | 26,6 sn | 13,1 sn |
| İndirme, "Hızlı" kalite | 71,8 MB | 7,8 MB |
| İndirme, "Dengeli" kalite | 71,8 MB | 59,6 MB |
| Yarış başlangıcı, "Dengeli", akıllı çözünürlük kapalı / açık | 19 FPS | 28,6 FPS |
| Orman karesi, "Dengeli", ağır test sahnesi | 169 ms | 132 ms |
| Festival karesi, "Dengeli", ağır test sahnesi | 242 ms | yaklaşık 180 ms |

- **Açılış ve kalite:** gölgelendiriciler paralel derlenir, harita sıkıştırılmış iner. Kalite değişince sayfa yenilenmez. Oyun "Dengeli" başlar, uygun kaliteyi yalnızca önerir.
- **Ağaçlar, çim, pus:** yakında dolgun ve gerçekçi, uzakta sade. Çim biçilmiş görünür. "Uzak pus" menüden kapatılır.
- **Akıllı çözünürlük:** ekran kartı zorlanınca sahne daha az pikselle çizilip keskinleştirilerek büyütülür.
- **Kalabalık:** uzaktaki insanlar daha sade çizilir. Festivalde ve sohbet gruplarında herkes bulunduğu yere göre hareket değiştirir.
- **Karakter ekranı:** ana menüde Kişi, Kıyafet ve Aksesuar sekmeleri. Oyuncuların ayrıntılı bir modeli var (`src/world/hero.js`), kalabalık ucuz modelle kalır. Wi‑Fi'da arkadaşların da görür.
- **Otomatik test:** `npm test` ve her push'ta GitHub Actions.
- **`main.js` bölündü:** 68 KB'lık dosya 7 KB'a indi, parçalar `src/game/` altında. Davranış aynı.

`main` dalı `df2aa02` commit'ine kadar bu dalda.

### Sırada

Üzerinde çalışılan: sırt çantası envanteri, ardından oyun içi cep telefonu. Yiyecekler paralı olacak.

Öneri, henüz başlanmadı:

1. Rakip yapay zekâ: "Tekel seferi" rotasında arabalar çok çarpışıyor (testte 80 temas, öbür rotalarda 2-19).
2. Ayarlar menüsü: müzik, motor ve radyo için ayrı ses ayarı.
3. Kampüs parası: yarış ve mini oyunlardan kazanılıp araba ve parçaya harcanır.
4. Yağmur ve ıslak yol.

Gerçek telefon, penaltı, mezuniyet töreni ve arkadaşa karşı mini oyunlar bu dalda henüz denenmedi.

## Koda başlarken

| Yer | İçinde |
|---|---|
| `src/main.js` | Açılış ve ana döngü |
| `src/game/` | Oyun akışı: ortak durum (`state.js`), yarış, gezinti, kamera, girdi, kalite, Wi‑Fi, garaj |
| `src/car/` | Araç fiziği, modeli ve yapay zekâ sürücüsü |
| `src/world/` | Zemin, binalar, iç mekânlar, ağaçlar, insanlar, gökyüzü, özel noktalar |
| `src/oyun/` | Mini oyunlar ve transkript |
| `src/ui.js`, `src/touch.js` | Menü ve göstergeler, dokunmatik kontroller |
| `src/post.js`, `src/dynres.js`, `src/perf.js` | Görüntü sonrası işlemler, akıllı çözünürlük, performans testi |
| `tools/`, `data/`, `public/` | Haritayı ve dosyaları üretenler, ham veri, oyunun yüklediği dosyalar |

**Kurallar**

- `src/game/state.js` öbür `game/` dosyalarını import etmez. Oyunun durumu `S`, birden çok dosyanın değiştirdiği değerler `D` nesnesindedir (`D.paused`, `D.time`, `D.music`).
- `game/` dosyaları birbirini döngüsel import eder: başka dosyanın sabitini en üst düzeyde değil, fonksiyon içinde kullan.
- Haritada `x` doğu, `y` kuzeydir; sahnede `z = -y` olur.
- `PHONE` yalnızca cihazı anlatır. Küçük dosya kullanımı ayrıdır: `FILES.small`.
- Harita, doku ya da yol verisi değişince `python3 tools/build-mobile.py` ve `node tools/build-routes.mjs` çalıştır. Masaüstü de sıkıştırılmış haritayı açar.
- `main`'den birleştirirken `main.js`'e eklenmiş satırları ilgili `src/game/` dosyasına taşı.

**Göndermeden önce**

```bash
npm run build
```

```bash
npm test
```

Görüntüyü etkileyen işte adrese `?dev&perf` ekleyip önce ve sonra ölç. `?dev` konsola `window.G` yardımcılarını açar, `?mobil` telefon düzenini bilgisayarda gösterir. Kazanç getirmeyen performans değişikliği geri alınır.

Bu dalın işi `batu-dev`'e gönderilir. Her aşama `docs/batu-dev.md` içine yazılır.

## Katkı

Eksik bir köşe, yeni bir araba, aklına gelen bir detay… Fikrini [Tartışmalar](https://github.com/kutluhangok/sabanci-race/discussions) bölümüne yaz ya da depoyu fork'layıp pull request gönder. `main` dalına yalnızca sahibi yazabilir.

## Kaynaklar ve lisanslar

- Kod ve oyun için üretilen müzikler: [MIT](LICENSE). Aşağıdakiler kendi lisanslarında kalır.
- Harita: © OpenStreetMap katkıcıları, ODbL
- Yükseklik: EU-DEM, OpenTopoData üzerinden
- Dokular ve gökyüzü: Poly Haven, CC0
- Müzikler bu oyun için kodla üretildi, dışarıdan kayıt içermez. "Radyo Klasik" telif süresi dolmuş eserlerin yeniden seslendirilmesidir.
- Kuantum mekaniği dersinin sesi ve altyazısı: Allan Adams, 8.04 Quantum Physics I, Lecture 1, MIT OpenCourseWare, CC BY-NC-SA 4.0. Bir bölümü kesilerek kullanıldı, ayrıntı `public/ders/LISANS.txt` içinde. MIT bu oyunu desteklemiş ya da onaylamış değildir.

Bu bir öğrenci projesidir. Sabancı Üniversitesi'nin ya da adı geçen markaların resmî ürünü değildir. Bazı binalar ve iç mekânlar tahminîdir.
