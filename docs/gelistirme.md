# Koda başlarken

Ölçümler, kararların nedenleri ve işe yaramayan denemeler [batu-dev.md](batu-dev.md) içinde. Performansı ölçmek için adresin sonuna `?dev&perf` ekle. Açılış süresi ile dört sahnenin üç kalitedeki kare süresi tarayıcı konsoluna yazılır, 1-2 dakika sürer.

## `batu-dev` ile gelenler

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
- **Karakter ekranı:** ana menüde Kişi, Kıyafet ve Aksesuar sekmeleri. Oyuncular ayrıntılı bir modelle çizilir (`src/world/hero.js`), kalabalık ucuz modelde kalır. Wi‑Fi'da arkadaşların da görür.
- **Animasyonlar:** oyuncunun hareketleri `src/anim.js` içinde. Yayayken G basılı tutulunca hareket tekerleği açılır; yiyecek sol tıkla lokma lokma yenir. Kampüste yürüyenler var, çevredekiler oyuncuya tepki verir (`batu-dev.md`, son bölüm).
- **Cep telefonu:** X ile mesajlar, kamera, galeri, harita, müzik, banka, görevler, SuCourse. Açıkken dünya akmaya devam eder.
- **Çanta:** B ile 12 göz. Yiyecek içecek artık paralı (ATM bakiyesi) ve koşuyu bir süre hızlandırır; hatıralar bulunan yerlerden gelir.
- **Otomatik test:** `npm test` ve her push'ta GitHub Actions.
- **`main.js` bölündü:** 68 KB'lık dosya 7 KB'a indi, parçalar `src/game/` altında. Davranış aynı.
- **Rakipler, sıralama, ayarlar, oyun kolu, hava:** huyları farklı rakipler, hayaletli sıralama, ses ve tuş ayarları, titreşim, seyrek yağmur, işleyen saat, trafik, FMAN'da gizli üst kat (`batu-dev.md`, 5. aşama; yeni yeri `raporlar/31-fman-ic-mekan.md`). Ortak sıralama için ayrı bir sunucu gerekir.
- **İtme, hasar, korna, haftanın yarışı, RadyoSU, gece ışığı:** duran ve park etmiş araçlar itilir, çarpınca göçer, garajda onarılır; her hafta herkese aynı yarış (`batu-dev.md`, 6. aşama).

Sıradaki işler: [roadmap.md](roadmap.md).

## Klasörler ve kurallar

| Yer | İçinde |
|---|---|
| `src/main.js` | Açılış ve ana döngü |
| `src/game/` | Oyun akışı: ortak durum (`state.js`), yarış, gezinti, kamera, girdi, kalite, Wi‑Fi, garaj |
| `src/car/` | Araç fiziği, modeli ve yapay zekâ sürücüsü |
| `src/car/park.js`, `src/car/hasar.js` | Park etmiş araçların itilmesi; görsel hasarın hesabı (çizimi `model.js` içinde) |
| `src/world/` | Zemin, binalar, iç mekânlar, ağaçlar, insanlar, gökyüzü, özel noktalar |
| `src/karakter.js` | Karakter seçenekleri ve kayıt biçimi |
| `src/game/foto.js`, `src/game/mesaj.js` | Telefonun kamerası ve galerisi; Mete, Onat ve Alper'in mesajları ve teklifleri |
| `src/game/phone.js`, `src/para.js` | Oyun içi telefon; bakiye ve hesap hareketleri (para değiştiren her yer `islem()` kullanır) |
| `src/anim.js`, `src/game/teker.js` | Oyuncu animasyonları ve hareket tekerleği |
| `src/mocap.js`, `tools/mocap.py` | Yürüme, koşma ve dansların gerçek hareket kayıtları. Üretilen dosya, elle değiştirme. Veri mocap.cs.cmu.edu'dan (NSF EIA-0196217) |
| `src/world/yeni.js`, `public/m/bina.z` | Blender haritasından gelen binalar ve hangi parçaların açık olduğu (`PARCA`). `?harita=eski` hepsini kapatır |
| `src/world/fman.js` | FMAN'ın dört katı, avlusu, merdivenleri ve kazılan zemini. Ölçüler binanın kendi eksenlerinde (u doğu, v kuzey), kotlar mutlak. Çok katlı oda için: `icinde(x,y,h)` kişinin hangi katta olduğunu, `gor(x,y,h)` katın ne zaman çizileceğini söyler; engellere `y0,y1` verilmezse bütün katlara işler |
| `src/saat.js`, `src/game/zaman.js` | Oyun saati: geçiş saatleri (`GECIS`), günün uzunluğu (`GUN`); saatin göğü sürmesi |
| `src/world/sky.js`, `src/world/gok.js`, `src/world/gokisci.js` | Gökyüzü, güneş, ortam ışığı ve uzak gölge; göklerin renk ayarları ve dosya açma; o işi oyunu dondurmadan arka planda yapan işçi. Gök adını (`opt.sky`) değil, geçişte de doğru olan `w.sky.K` değerlerini kullan |
| `src/world/parca.js`, `public/m/parca.z` | Blender'da üretilen NPC araçları, bisiklet, skuter, çiçek ve çalılar: kopyalanarak çizilir, uzakta sadeleşir |
| `src/world/durus.js` | Duruş ve kişi bayrağı sabitleri, hiçbir dosyayı içe aktarmaz |
| `src/game/bakis.js` | Arabadayken etrafa bakma: sağ tuşla sürükleme, dokunmatikte sağ tarafı kaydırma |
| `src/game/sohbet.js` | Birlikte oynayanların sohbeti: Enter ile yazma, Sohbet uygulamasının listesi |
| `public/hata.js` | Hata ekranı (derlenmez, import etmez) |
| `src/hafta.js`, `src/game/hafta.js` | Haftanın yarışı: tarihten seçim ve ödül hesabı; menü kartı ve sonuç |
| `src/game/korna.js` | Korna: kim çalıyor, trafiğin karşılığı (sesi `src/audio.js` içinde) |
| `public/radyosu/`, `tools/radyosu.mjs` | RadyoSU 102.4'ün anons ve program kayıtları; kayıt ekleme aracı |
| `src/canta.js`, `src/game/bag.js` | Eşyalar, fiyatlar, etkiler; çanta ve dükkân ekranı |
| `src/net.js`, `src/game/multi.js`, `tools/mp.mjs`, `tools/tunel.mjs`, `tools/oda.mjs` | Birlikte oyun: bağlantı, öbür oyuncular, tek odanın mantığı, odayı internete açan tünel, çok odalı sunucu |
| `src/oyun/` | Mini oyunlar ve transkript |
| `src/world/spor.js` | Spor Merkezi'ndeki potalar ve ağırlıklar, Fasshane'deki tavla masası ([salon-oyunlari.md](salon-oyunlari.md)) |
| `src/oyun/kaynak*.js`, `src/world/kaynak-esya.js` | Kampüse saklanan videolar ve yazılar ([kaynaklar.md](kaynaklar.md)) |
| `src/oyun/panel.js`, `src/oyun/drip.js`, `src/oyun/manti.js`, `src/oyun/bilardo.js`, `src/oyun/dogrula.js` | IES paneli, SuModa drip check, SuGastro mantısı, bilardo, SuCourse doğrulama kodu ([kulupler.md](kulupler.md)) |
| `src/world/kulupler.js`, `cospace.js`, `tunel.js`, `zipline.js`, `bilardo-masa.js`, `yapi.js` | Kulüp köşeleri, CoSpace, yeraltı tüneli, zipline, bilardo masası, ortak yardımcılar ([kulupler.md](kulupler.md)) |
| `src/ui.js`, `src/touch.js` | Menü ve göstergeler, dokunmatik kontroller |
| `src/post.js`, `src/dynres.js`, `src/perf.js` | Görüntü sonrası işlemler, akıllı çözünürlük, performans testi |
| `tools/`, `data/`, `public/` | Haritayı ve dosyaları üretenler, ham veri, oyunun yüklediği dosyalar |

**Kurallar**

- `src/game/state.js` öbür `game/` dosyalarını import etmez. Oyunun durumu `S`, birden çok dosyanın değiştirdiği değerler `D` nesnesindedir (`D.paused`, `D.time`, `D.music`).
- `game/` dosyaları birbirini döngüsel import eder: başka dosyanın sabitini en üst düzeyde değil, fonksiyon içinde kullan.
- Haritada `x` doğu, `y` kuzeydir; sahnede `z = -y` olur.
- `PHONE` yalnızca cihazı anlatır. Küçük dosya kullanımı ayrıdır: `FILES.small`.
- Harita, doku ya da yol verisi değişince `python3 tools/build-mobile.py` ve `node tools/build-routes.mjs` çalıştır. Masaüstü de sıkıştırılmış haritayı açar.
- Zemin sırası alttan üste çim, toprak, taş, kaldırım, asfalt. Yükseklik için tek kaynak `ground.js` içindeki `kotKur`/`kt`; kaplamaya elle yükseklik ekleme, `surface()` ile çizim ayrışır.
- Karakterde yeni satır ve yeni seçenek hep sona eklenir, yoksa eski kayıtlar kayar. Eklerken `G.kadro` ile bak (ayrıntı `batu-dev.md`, 4. aşama).
- `main`'den birleştirirken `main.js`'e eklenmiş satırları ilgili `src/game/` dosyasına taşı.

**Göndermeden önce**

```bash
npm run build
```

```bash
npm test
```

Görüntüyü etkileyen işte adrese `?dev&perf` ekleyip önce ve sonra ölç. `?dev` konsola `window.G` yardımcılarını açar, `?mobil` telefon düzenini bilgisayarda gösterir. Kazanç getirmeyen performans değişikliği geri alınır.

Dallar, görevler ve raporların yeri: [PROJE.md](../PROJE.md).
