# batu-dev: ne yapıldı, neden, sırada ne var

Bu dosya `batu-dev` dalındaki işin özetidir. Koda sonradan bakan kişi ya da yapay zekâ yardımcısı bağlamı buradan alsın diye tutulur. Dal `7a0795d` commit'inden ayrıldı, `main`'e henüz PR açılmadı.

## 1. Aşama: açılış ve indirme (25 Aralık 2026)

### Sonuç

| | Önce | Sonra |
|---|---|---|
| İlk açılış, gölgelendirici önbelleği boş | 26,6 sn | 13,1 sn |
| İndirme, "Dengeli" ve "Yüksek", gündüz | 71,8 MB | 59,6 MB |
| İndirme, "Hızlı", gündüz | 71,8 MB | 7,8 MB |
| Kare süresi, `yaris` sahnesi, "Dengeli" | 111 ms | 107 ms |

Ölçüm: Intel UHD 630, Chrome, Windows, 1587x788 çizim. Açılış her sürümde bir kez ölçüldü. İndirme, dosya boylarının toplamıdır; kod ve müzik hariç. Kare süresindeki fark gürültü sınırında: **bu aşama FPS'i artırmadı.**

### Değişiklikler

| Konu | Nerede | Ne değişti |
|---|---|---|
| Performans testi | `src/perf.js`, `main.js` | `?dev&perf`: dört sabit sahne, üç kalite. Sonuç konsolda ve `window.PERF` içinde. `G.perf({kalite:[1]})` ile tek kalite ölçülür |
| Cihaz ve dosya boyu ayrıldı | `src/device.js` | `PHONE` yalnız cihazı anlatır. Küçük dosya kullanımı `FILES.small`: telefonda hep, masaüstünde yalnız "Hızlı"da |
| Sıkıştırılmış harita | `src/world/index.js` | `m/map.z` ve `m/guney.z` her cihazda kullanılır, açılamazsa `.bin` asılları iner. Açılmış hâlleri asıllarıyla bayt bayt aynı |
| Hazır yemek rotaları | `src/world/index.js` | `m/yemek.z` masaüstünde de okunur. İmza tutmazsa rotalar eskisi gibi hesaplanır |
| Kaliteye anında geçiş | `core.js` `swapTextures`, `sky.js`, `game/quality.js` `refresh` | Sayfa yenilenmez. Dosyalar arkada iner, dokular sırayla yerinde değişir |
| Paralel derleme | `game/quality.js` `derle` | Masaüstünde de `compileAsync`, uzak gölge haritasından önce çalışır |
| Tabela dokuları | `core.js` `canvasTex` | Tuval `willReadFrequently:true` ile işlemcide çizilir. 330 tuvalin yüklenmesi yaklaşık 5 sn'den 1,4 sn'ye indi |
| Kalite önerisi | `src/advice.js`, `ui.js` `advice` | Menüde bir kez çıkan kutu: uygun kalite ve tümleşik kart uyarısı |

### Bilerek verilen kararlar

- Kalite "Dengeli" başlar ve kendiliğinden değişmez, yalnız öneri çıkar. Oyuncunun seçtiği ayar saklanır.
- Kalite değişince oyun baştan açılmaz, oyuncu yükleme ekranı görmez.
- `splat.png` masaüstünde hep asıl boydadır: zemin türünü belirlediği için sürüşü etkiler.

### Dikkat

- **Harita, doku ya da yol verisi değişince** `python3 tools/build-mobile.py` ve `node tools/build-routes.mjs` çalıştırılmalı. Unutulursa masaüstü de eski haritayı açar; `npm test` bunu yakalar.
- Telefon yalnız `?mobil` ile bilgisayarda denendi, gerçek telefonda denenmedi.
- Açılışta oluşan WebGL 1281 hatası bu daldan önce de vardı (yayındaki sürümde de görülüyor). Nedeni araştırılmadı.

### Denendi, işe yaramadı

- **Uzaktaki küçük nesneleri masaüstünde gizlemek (`Lite`):** çizim çağrısı azaldı ama kare süresi değişmedi, çözünürlük çok düşükken bile. Geri alındı.
- **`checkShaderErrors=false`:** açılışı kısaltmadı. `getProgramInfoLog` içinde görünen bekleme derleme değil, sıradaki ekran kartı işinin bitmesiydi.

### Yapılan kontroller

Derleme, `test-sim.mjs` fizik testi ve 6 rota geçti. Rota sonuçları değişiklikten önceki çıktıyla birebir aynı. Tarayıcıda yarış, gün batımı, gece, serbest gezinti başlangıcı ve `?mobil` açıldı. Wi‑Fi oyunu denenmedi.

## `main` ile birleştirme (25 Aralık 2026)

`main`'in `df2aa02` commit'i (mini oyunlar, transkript, mezuniyet töreni) bu dala alındı. `main.js` ve `ui.js` çakıştı; hepsi aynı satıra yapılmış bağımsız eklemelerdi, iki taraf da korundu.

Birleşince derleme, fizik testi ve 6 rota geçti, sonuçlar öncekiyle aynı. Kare süresi değişmedi (`yaris`, "Dengeli": 95 ms, ölçüm sapması 11 ms). Tarayıcıda dokuz mini oyun panelinin açılıp ilk saniyesinin çalıştığı görüldü, baştan sona oynanmadı. Penaltı, mezuniyet töreni ve arkadaşa karşı oyunlar denenmedi: yerinden ya da gereken veriyle başlatılmaları gerekiyor.

## 2. Aşama: ağaçlar, çim ve pus (25 Aralık 2026)

Yakında gerçekçi, uzakta sade. `?dev&perf`, Intel UHD 630, ms/kare:

| Sahne | Dengeli önce | Dengeli sonra | Hızlı önce | Hızlı sonra |
|---|---|---|---|---|
| orman | 169 | 132 | 87 | 65 |
| yaris | 117 | 102 | 58 | 44 (sapma 12) |
| gol | 75 | 78 | 44 | 40 |
| festival | 242 | 227 | 138 | 130 |

Göldeki fark gürültü sınırında. Festivalin yükü ağaç değil, kalabalık.

| Ne | Nerede (`src/world/trees.js`) |
|---|---|
| Yakındaki ağaç önce çizilir, arkada kalan yaprak boyanmaz | `Forest.update` |
| Yaprak gölge düşürmez; gölgeyi az kartlı ayrı taç (`sh`, `makeTree` 2. kademe) düşürür. Yalnız gölge haritasına çizilir: `onBeforeShadow` örnek sayısını açar, `onAfterShadow` kapatır | `initKind` |
| Taç içinde görünmeyen kartlar atıldı, yerine koyu iç taç kondu (`CORE`). Üç karttan biri dışa bakar, yakın kartların köşeleri kesik (`OCT`) | `makeTree` |
| Yaprak, uzak ağaç ve ot mat malzeme (`MeshLambertMaterial`) | `leafMat`, `bakeImpostors`, `Grass` |
| Uzak ağaç dört yandan, 2x2 dokuda; açı, ayna ve boy ağacın yerinden seçilir | `bakeImpostors` |
| Çim kısa ve sık, rengi zeminle aynı formülden. Uzun ot yalnız ormanda ve göl kıyısında | `Grass` |
| Uzak pus: menüde "Uzak pus", `opt.haze`. Yoğunluk `SKIES.*.haze`, kapalıyken eski `dens` | `sky.js` `setHaze` |

- **Zemin çiminin rengi değişirse** (`ground.js`, `fresh`/`dry`) aynı formül `Grass` içinde de değişmeli, yoksa çim yama gibi görünür.
- **Denendi, geri alındı:** yarışta yoldan uzak ağaçları erken sadeleştirmek. Kazanç %1-4.
- Ağaçların yeri aynı, taç biçimleri biraz farklı.
- Denenenler: gündüz, gün batımı, gece, pus düğmesi, ağaç devirme, `?mobil`. Gerçek telefon denenmedi.

## Ölçümlerden çıkanlar

Bir yarış karesi, "Dengeli", Intel UHD 630, normal hâli yaklaşık 50 ms. Tek tek kapatınca:

| Kapatılan | Kare süresi |
|---|---|
| Piksel sayısı yarıya | 34 ms |
| Ağaçlar | 42 ms |
| Kenar yumuşatma | 45 ms |
| Yakın gölgenin yenilenmesi | 46 ms |
| Araba yansıması | 48 ms |
| Çim | 50 ms, fark yok |
| Neredeyse sıfır piksel | 16,5 ms |

Bunlar `perf.js`'ten önce, farklı bir kamerayla ölçüldü; yukarıdaki 107-111 ms ile karşılaştırılmaz. Fizik ve gösterge paneli ihmal edilecek kadar ucuz. Chrome, çift kartlı dizüstünde `powerPreference` isteğine rağmen tümleşik kartı seçebiliyor.

## 3. Aşama: çözünürlük, kalabalık, test, `main.js` (25 Aralık 2026)

`?dev&perf`, Intel UHD 630, ms/kare (tam çözünürlükte):

| Sahne | Dengeli önce | Dengeli sonra | Hızlı önce | Hızlı sonra |
|---|---|---|---|---|
| festival | 227 | 179-185 | 130 | 93-97 |

Öbür sahneler gürültü sınırında aynı. Akıllı çözünürlük bu testte kapalıdır; etkisi oyunda ölçüldü: yarış başlangıcı, "Dengeli", ölçek 1 iken 18-19 FPS, 0,64 iken 28,6 FPS.

| Ne | Nerede |
|---|---|
| Akıllı çözünürlük: ekran kartının kare süresi ölçülür, sahne 1 / 0,86 / 0,74 / 0,64 ölçekle çizilip keskinleştirilerek büyütülür. Yazılar ve göstergeler hep nettir | `src/dynres.js`, `post.js` `buyut` |
| Kart süresi ölçülemeyen tarayıcıda eski yol (`AD`) çalışır; telefon kendi `adapt` yolunu kullanır | `src/main.js`, `src/game/quality.js` |
| Kalabalık: 4 model kademesi, gölge için ayrı sade model (30 m'ye kadar), takılmayan parçanın duruşu hesaplanmaz | `src/world/people.js` |
| Hareket döngüleri: sahne önü (1), arkalar (2), sohbet (3). `add({loop})` ya da `party`'den gelir, 8-15 sn'de bir değişir | `people.js` `ctx`, `pose` |
| `npm test`: fizik, 6 rota, harita güncelliği, çözünürlük kararı. GitHub Actions her push ve PR'da derlemeyle birlikte çalıştırır | `tools/test.mjs`, `.github/workflows/test.yml` |

- **`map.z` artık denetleniyor:** harita değişip `build-mobile.py` çalıştırılmazsa test kırılır.
- **Ölçtük:** insanların hareketi neredeyse bedava. Herkes donunca festival karesi 58 yerine 57,5 ms. Döngüler görünüm içindir, hız için değil.

### `main.js` bölündü

Satırların mantığı değişmedi, yalnız taşındı. `src/main.js` açılış ve ana döngüdür, gerisi `src/game/` altında:

| Dosya | İçinde |
|---|---|
| `state.js` | Ayarlar, sahne, dünya, `S` ve `D`. Öbür `game/` dosyalarını import etmez, etmemeli: hepsinden önce hazır olması gerekir |
| `quality.js`, `camera.js`, `hud.js`, `input.js` | Kalite ve çizim, kamera, göstergeler, girdi ve duraklatma |
| `race.js`, `route.js`, `cars.js`, `setup.js`, `sim.js` | Yarış kuralları, rota, araçlar, sıfırdan kurma, fizik adımı |
| `roam.js`, `places.js`, `onfoot.js`, `garage.js`, `minigames.js` | Gezinti, boş yer bulma, yaya, modifiye, sınav ve mini oyunlar |
| `multi.js`, `flow.js`, `dev.js` | Wi‑Fi, başlat ve menü, `window.G` (yalnız `?dev`) |

- **`D`:** import edilen değişkene atama yapılamadığı için birden çok dosyanın değiştirdiği değerler buradadır. Eski `paused`, `time`, `music`, `T`, `MG` artık `D.paused`, `D.time`...
- `game/` dosyaları birbirini döngüsel import eder. En üst düzeyde başka dosyanın sabitini kullanma, yalnız fonksiyon içinde kullan.
- **`main` ile birleştirirken** `main.js`'teki yeni satırlar çakışır; ilgili `game/` dosyasına elle taşınmalı.

Denenenler: yarış, süreli tur, gezinti, arabadan inme ve binme, harita, garaj, sınav, 9 mini oyunun açılışı, kalite geçişi, `?mobil`, yayın sürümünün menüsü ve aynı bilgisayarda iki oyunculu Wi‑Fi. Denenmeyenler: gerçek telefon, penaltı, mezuniyet töreni, arkadaşa karşı mini oyun.

**Bilinen eski kusur:** Wi‑Fi'da oyuncu sırası (`net.slot`) gelmeden `start()` çağrılırsa `look2` hata verir. Menüden mod seçilince bağlantı önceden kurulduğu için görülmez.

## 4. Aşama: karakter, çanta, telefon (sürüyor)

Kullanıcının kararı: telefon oyun içinde kullanılan bir telefon olacak, yiyecekler paralı olacak (`store` `atm`, başlangıç 1.860 ₺).

### Karakter ekranı (bitti)

| Ne | Nerede |
|---|---|
| Seçenekler, kısa metne çevirme, kişiye giydirme | `src/karakter.js` |
| Menüdeki ekran, kamera, döndürme | `src/game/character.js`, `src/karakter.css` |
| Kayıt | `store` `karakter`: her karakter `OPT` sırasındaki bir seçim. **Yeni seçenek hep sona eklenir**, yoksa eski kayıtlar kayar |
| Wi‑Fi | `net.g`, `hi` iletisinde `g`; aktarıcı (`tools/mp.mjs`) süzüp dağıtır |

- **Cinsiyet saçtan ayrıldı:** kişi `bd` taşır (.2 erkek, .4 kadın; üstüne şapka ve çanta rengi), gölgelendiriciye `aS.w` kesriyle gider. `bd` olmayan NPC'lerde eskisi gibi saç belirler.
- Ayakkabı, sakal ve desen gölgelendiricide `ph` tohumundan türer. `tohum()` istenen birleşimi veren tohumu arar; 13, 17, 23, 29, 37, 41, 51 çarpanları `people.js` ile aynı kalmalı.
- Karakter seçilmediyse eski hazır görünümler (`LOOKS`) kullanılır.
- **Eski kusur düzeltildi:** `oyun.css` içindeki `.sws` kuralı garajın renk kutularını beyaza boyuyor, dar ekranda gizliyordu. Artık yalnız `#mg` altında.

Denenenler: menü, bütün seçim türleri, kaydet, vazgeç, gezintide yürüme, `?mobil`, aynı bilgisayarda iki oyunculu Wi‑Fi. Gerçek telefon denenmedi.

### Sırada

1. **Sırt çantası:** B ile 12 göz, işe yarayan eşyalar, hatıralar, paralı yiyecek.
2. **Oyun içi telefon:** X ile açılır. Önce harita, müzik, banka, görevler, transkript; sonra kamera ve mesajlar.

## Sonrası (öneri, başlanmadı)

1. **Çizim yükü:** uzaktaki insanları düz resme çevirmek, uzak binaları birleştirme.
2. **Oynanış:** "Tekel seferi" rotasında yapay zekâ arabaları çok çarpışıyor (simülasyonda 80 temas, öbür rotalarda 2-19). Düzelince `tools/test.mjs` `TEMAS` sınırı inmeli.
