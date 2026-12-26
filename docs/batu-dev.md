# batu-dev: ne yapıldı, neden, sırada ne var

Bu dosya `batu-dev` dalındaki işin özetidir. Koda sonradan bakan kişi ya da yapay zekâ yardımcısı bağlamı buradan alsın diye tutulur. Dal `7a0795d` commit'inden ayrıldı. `d98094d`'ye kadarı `7e8c29c` ile `main`'e birleştirildi; oyuncuların ayrıntılı modeli ayrı bir PR'dır.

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

**İkinci birleştirme:** `main`'deki `7e8c29c` (README oyuncuya göre sadeleşti, kod rehberi `docs/gelistirme.md`'ye taşındı) bu dala alındı. Yalnız README çakıştı, `main`'deki hâli tutuldu; karakter yenilikleri `docs/gelistirme.md`'ye yazıldı.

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

**Ekran kartı:** iki kartlı dizüstünde Chrome oyunu tümleşik kartla açabilir. Windows Ayarlar → Ekran → Grafik'te Chrome'a "Yüksek performans" verilip Chrome yeniden başlatılınca GTX 1050 Ti'ye geçtiği doğrulandı (kullanım %80, 2,8 GB). Bu dosyadaki bütün süreler Intel UHD 630'dandır, yeni kartta FPS ölçülmedi.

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
| Seçenekler, sekmeler, kısa metne çevirme, giydirme | `src/karakter.js` |
| Oyuncunun ayrıntılı modeli | `src/world/hero.js` |
| Menüdeki ekran, kamera, döndürme | `src/game/character.js`, `src/karakter.css` |
| Kayıt | `store` `karakter`: her harf `OPT` sırasındaki bir seçim. **Yeni satır ve yeni seçenek hep sona eklenir**, yoksa eski kayıtlar kayar. Ekrandaki sıra `SEKME`'dedir. Sınır 40 seçim (`tools/mp.mjs` de keser), şu an 36 |
| Wi‑Fi | `net.g`, `hi` iletisinde `g`; aktarıcı (`tools/mp.mjs`) süzüp dağıtır |

**Yer:** seçim ekranı B2 yurdunun 004 numaralı odasında geçer (`character.js` `oda()`), ana menü göl kıyısında kalır. Odanın perde, ışık, flama gibi eşyaları `interiors.js` içinde `no==='004'` koşulunda; rastgele sayı çekmezler, yoksa öbür odaların dağılımı kayar. Kamera oda küçük olduğu için 46 derece açıyla yakından bakar, kapı duvarını geçmemesi için boy görünümü 2,76 m'yi aşmamalı. Ölçüm (1050 Ti): oda 13,9 ms, menü 23,9 ms.

**İki ayrı insan modeli var.** Kalabalık `people.js`'teki ucuz, tek örgülü modeli kullanır. Oyuncular (`p.look` dolu olanlar) 30 metreye (telefonda 15) kadar `hero.js` ile çizilir, daha uzakta kalabalığın modeline döner; `giydir()` bu yüzden eski bayrakları da doldurur.

- `hero.js` her görünüm için **yalnız seçilen parçaları** üretir. Aynı görünümdekiler (aynadaki kopya) örgüyü paylaşır, kullanılmayanlar silinir.
- Duruşlar `people.js`'in gölgelendiricisinden gelir (`COMMON`, `BODY`), yeni duruş iki modele birden işler. Grup 24 "hep görünür, etek gibi davranır" demektir.
- Yüz, sakal ve saç tek bir kafa fonksiyonundan (`bas`, `hat`) türer: saç bu yüzeyin şişirilmiş hâlidir, saç çizgisinin altında tenin içine girer. Sakal köşe başına yoğunluktur, kenarını gölgelendirici kıl kıl dağıtır.
- Tişört baskıları `baski()` tuvalinde 8 göz; yenisi için göz ve `desen` seçeneği eklenir.
- Etekler artık adımla birlikte açılır (kalabalıkta da). Kalabalığın omuzları da düzeltildi, üçgen sayısı aynı.

**Denetim:** `?dev` ile menüde `G.kadro([[{ust:3},.3,'u'], ...], 6, 420, 600)` istenen seçimleri yan yana çizer (yer: `h` yüz, `u` üst, `b` boy, `a` ayak, `s` sırt). Yeni eşya eklerken önce buna bak.

**Ölçüm (Intel UHD 630, menü sahnesi):** oyuncu başına 29-34 bin üçgen, kurulumu 54 ms (yalnız görünüm değişince). Kare süresi yeni modelle 36,7-39,1 ms, eskisiyle 36,2-40,8 ms: fark ölçüm oynaklığının içinde. İlk hâli 47-51 bin üçgen ve 79 ms'ydi; yüz ve saç dışındaki parçalar seyrekleştirildi (`SIK`).

**Eski kusur düzeltildi:** `oyun.css` içindeki `.sws` kuralı garajın renk kutularını beyaza boyuyor, dar ekranda gizliyordu. Artık yalnız `#mg` altında.

Denenenler: seçeneklerin büyük bölümü denetim tablosunda, yürüme, koşma, oturma, jetski duruşu, `?mobil`, aynı bilgisayarda iki oyunculu Wi‑Fi. Gerçek telefon denenmedi.

### Çanta ve alışveriş (bitti)

| Parça | Dosya |
|---|---|
| Eşyaların fiyatı, etkisi, simgesi; hatıra listesi | `src/canta.js` |
| Çanta ve dükkân ekranı, satın alma, yeme | `src/game/bag.js`, `src/canta.css` |
| Çantaların modeli | `src/world/hero.js` `cantaKur()` |
| Kayıt | `store` `canta`: 12 göz, `[ad, eşya biti]` ya da `null`; para `atm` |

- **Tek çanta seçeneği:** karakterde `canta` (Çapraz, Bel, Okul sırt, Deri sırt, Bez, Spor). Eski `sirt` satırı kayıt sırası bozulmasın diye `OPT`'ta duruyor, ekranda yok; `oku()` eski değeri `canta`'ya çevirir. Hangi çanta olursa olsun 12 göz.
- **Çantası olmayan** açılan ekrandan çanta takar; takmazsa aldığı eline gelir. Çanta çıkarılınca eşyalar silinmez.
- **Askılar** bedenin yüzeyinden (`onx`, `gov`) geçirilir. Şişme mont ve kapüşonluda `ek` kadar dışarı alınır; yeni kalın giysi eklenirse `ek`'e yaz.
- **Dükkân:** E artık bedava eşya vermez, `items` listesini fiyatlarıyla açar. Yeni ürünün fiyatı `canta.js` `F` tablosuna yazılır, yazılmazsa türünün varsayılanı geçer.
- **Etki:** `Walker.hiz(çarpan, sn)` koşuyu hızlandırır, güçlü olan kalır. Elde tutulan 55 sn sonunda kendiliğinden biter ve etkisini verir.
- **Kimlik:** çanta varken ana kapıdaki denetim 0,45 katı sürer (bagajlı denetim 7 sn yerine 3,1 sn ölçüldü).
- **Hatıralar** `seen` kaydından türer, ayrı kayıt yoktur; eski oyuncular bulduklarını hemen görür.
- `S.map===2` çanta ekranı demektir: harita gibi girdiyi keser, tek oyuncuda oyunu durdurur.

Denenenler: 6 çanta önden, yandan, arkadan; tişört, gömlek, kapüşonlu, mont ve elbiseyle (her birleşim değil). Satın alma, yeme, dolu çanta, yetmeyen yer, bozuk kayıt, eski kayıt, kapı, 780x360 telefon düzeni, iki oyunculu Wi‑Fi. Gerçek telefon denenmedi.

### Oyun içi telefon (ilk beş uygulama bitti)

| Parça | Dosya |
|---|---|
| Telefon ekranı ve uygulamalar | `src/game/phone.js`, `src/cep.css` |
| Bakiye ve hareketler | `src/para.js` (`atm`, `hesap`) |
| Eldeki telefon modeli | `people.js`, grup 25: yalnız `A.PHONE` duruşunda görünür, kalabalıkta da |

- X ile açılır, dokunmatikte üst sıradaki telefon düğmesi. `S.map===3` demektir: oyuncu durur, **dünya akar** (süreli iş, müzik). Harita ve çanta tek oyuncuda durdurur, telefon durdurmaz.
- **Uygulamalar:** Harita (yol, yakındaki yerler), Müzik, Banka, Görevler (kuryelik buradan da başlar), SuCourse (notlar, bilinen derse yol tarifi). Yenisi `UYG` listesine bir satırdır.
- **Kulaklık:** `D.kulak` açıkken radyo yürürken de duyulur. Yanında durulan mekânın müziği yine öne geçer.
- **Para değiştiren her yer `islem()` kullanır**, yoksa Banka'da görünmez.
- Akbank'taki ATM artık para çekmiyor, bakiyeyi gösteriyor. Eskiden 100 ₺ siliyor, bakiye bitince 1.860 ₺'ye dönüyordu; yiyecek paralı olunca bu bedava paraydı.
- `foot.done` iki dosyada tanımlıydı, `multi.js`'teki kaldırıldı.
- Fare kilidi geç gelirse (kapat, hemen aç) oyun kendini duraklatıyordu; harita ve çanta için de düzeldi.

Denenenler: beş uygulama, kurye başlatma ve bırakma, para hareketi, X, B, M, Esc birlikte, arabada açma, 780x360 telefon düzeni. Gerçek telefon ve Wi‑Fi'da telefonla iki oyuncu denenmedi.

### Eldekilerin tutuluşu

Eşyalar elin yanında, parmaklar açıkken havada duruyordu; bardak yudumda ağza değmiyor, sandviç 23 cm'lik bir levha görünüyordu.

- **El çerçevesi:** Eldeki her eşya sağ elin kendi ekseninde kurulur (`personGeo`, `kut` ve `dik`): x başparmak yanı, -y parmak ucu, -z avuç içi. Kavrama merkezi y .850, z .238-yarıçap.
- **Parmaklar:** Grup 27 dört parmak, 26 başparmak. `pose()` içindeki `gr` yarıçapında kapanırlar. Uzak modellerde parmak yok.
- **Kol:** `WR`/`WL` = ön kol içe dönüş, burulma, bilek. Tutma, içme, yeme ve telefon açıları, eşyanın ucu ağza ya da göz önüne gelecek şekilde sayısal çözüldü; elle değiştirirsen ağza değmez.
- Elinde yiyecek ya da içecek olan kişi yürürken, koşarken, zıplarken de onu dik tutar. Yalnız `A.DRINK` ve `A.SITCUP` ağza götürür.
- Kadın modelinde el `eZ` kadar içeridedir, el hesapları bunu kullanır.
- **Yeni eşya:** `personGeo`'ya grup, `FL`'e bayrak, `gr` satırına yarıçap ekle.

### Telefon: kamera, galeri, mesajlar

| Parça | Dosya |
|---|---|
| Vizör, çekim, galeri kaydı | `src/game/foto.js` (IndexedDB `sr_foto`, en çok 40) |
| Mesajlar ve teklifler | `src/game/mesaj.js` (`store 'mesaj'`) |
| Özçekim duruşu | `A.SELFIE` (25) |

- **Kamera:** `S.map===4`. Boşluk çeker, Q ön/arka, tekerlek yakınlaştırır. Yalnız yürürken. Çizim tamponu saklanmadığı için kare, `render()` ile aynı anda okunmak zorunda.
- **Mesajlar:** Gezintide ilk mesaj 25 sn sonra, sonrakiler 100-180 sn'de bir. Görev, sınav, mini oyun ve Wi‑Fi'da gelmez. Kişi başına tek açık teklif.
- **Mete** yarışa çağırır (birinciye 200 ₺). `D.davet` eski mod ve rotayı saklar, menüye dönünce geri gelir. **Onat** kurye işi, **Alper** fotoğraf ister (80 ₺; yer yakın ve karede mi bakılır). Onat ve Alper keşfedilmemiş yer de önerir.
- **Ölçüm (festival, "Dengeli", 1050 Ti, ikişer tur):** eski 13,6-17,2 ms, yeni 12,7-17,7 ms; ölçülebilir fark yok.
- **Denenmedi:** gerçek telefon, Wi‑Fi'da ikinci oyuncunun yeni duruşları görmesi.
- **Düzelen hata:** `phone.js` en üst düzeyde `mesaj.js`'ten bir işlev okuyordu; `npm run dev` açılışta "Işık hesaplanıyor"da kalıyordu. Derlenmiş sürümde dosya sırası farklı olduğu için görünmedi. **Yeni dosya ekleyince oyunu `npm run dev` ile de aç**, derleme ve `npm test` bunu yakalamaz.

### Sırada

Rakip yapay zekâ, ayarlar menüsü ve yağmur 5. aşamada yapıldı.

## 5. Aşama: rakipler, sıralama, ayarlar, oyun kolu, hava (25 Aralık 2026)

### Rakip yapay zekâ
- `ai.js` sürücüsü yandaki araca en az 2,55 m bırakır, yer yoksa sollamaz, arkada mesafe korur. "Tekel seferi" simülasyonunda temas 80'den 3'e indi. `tools/test.mjs` içinde her rotanın sınırı artık 35.
- `HUY`: Alper atak, Mete temkinli, Onat hızlı ama arada freni kaçırır. Trafik araçları `sakin` huyunu kullanır.

### Sıralama
- `src/skor.js` istemci, `tools/skor.mjs` sunucu (ek paket yok). Rota başına 50 kayıt, kişi başına en iyi tur, ilk 10'da hayalet. Tablodan birinin hayaletine karşı süreli tur açılır.
- `npm run dev` ve `npm run wifi` tabloyu kendiliğinden `/skor` adresinde açar, kayıtlar `skor/tablo.json` dosyasındadır (depoya girmez).
- **GitHub Pages'te sunucu yoktur:** orada herkes yalnız kendi rekorlarını görür. Ortak tablo için `node tools/skor.mjs` HTTPS'li bir sunucuda çalıştırılmalı, oyun da `VITE_SKOR=https://adres npm run build` ile derlenmelidir. Ortam değişkenleri: `PORT`, `SKOR_DOSYA`, `SKOR_KAYNAK` (izinli site), ters vekil arkasında `SKOR_VEKIL=1`.
- Paylaşım varsayılan olarak kapalıdır, oyuncu sıralama ekranından açar.
- Sunucu imkânsız hızlı turu, bozuk kaydı ve çok sık isteği reddeder. Süreyi yine de tarayıcı bildirdiği için kararlı bir hileciyi durdurmaz. İsimlerde küfür denetimi yoktur.
- `?dev` ve `?auto` turları gönderilmez.

### Ayarlar
- `src/ayar.js` ve `src/game/paneller.js`: ana menüden ve duraklatmadan açılır. Genel, motor, müzik ve efekt sesi; kalite, pus, zaman, hava, trafik; 17 tuşun ataması; titreşim.
- Oyunun geri kalanı asıl tuş kodlarını görür, çeviriyi `kod()` yapar. Yeni tuş eklerken `TUSLAR` listesine yaz. Mini oyunların tuşları değişmez.
- `snd.vol` artık salt okunur, sesi kısmak için `snd.kis`.

### Oyun kolu
- `src/game/kol.js`: çarpma, çim ve kayma titreşimi; yön tuşu ya da sol çubukla menü gezintisi (A seç, B geri). X etkileşim, Y kamera, LB bin ve in, RB radyo, Back harita, Start duraklat; yön tuşu solda telefon, sağda çanta.

### Dünya
- `src/world/hava.js`: açık, yağmur, ara sıra. Yol yavaşça ıslanır ve parlar, tutuş en çok %20 azalır (`HAVA.mu`); yapay zekâ buna göre yavaşlar.
- `src/saat.js` (hesap) ve `src/game/zaman.js`: gezintide saat işler ve sol üstte yazar. Şafak 05.30, gündüz 07.30, akşam 18.30, gece 20.30. Işık saatle azalıp çoğalır, gök evre değişirken kısa bir kararmayla değişir; güneş gökte kaymaz. "Oyun saati"nde (varsayılan) bir gün 24 dakikadır, "Gerçek saat" bilgisayarın saatini kullanır, "Sabit" akışı kapatır. Süreli tur ve yarışta gök sabittir.
- Yağmur varsayılan olarak "Ara sıra": her 24 dakikada bir, 80-150 saniye (sürenin yaklaşık %8'i), yalnız gezintide. Zamanı bilgisayar saatinden hesaplandığı için aynı anda oynayan herkese birlikte yağar.
- `src/world/fman.js`: **FMAN üst kat**, gizli yer. FMAN 1099 girişinin solundaki "bakımda" yazan asansörle çıkılır. Kapısız oda: `R.doors` boştur, `e` ve `t` odanın kendisindedir. Salondaki TERAS kapısı çatıya çıkar (`buildTeras`): korkuluksuz ahşap teras, göle bakan köşede bir bank ve iki arkadaş; kenarda görünmez engel vardır, düşülmez. `PLACES` altıncı alanı (oda kimliği) doluysa yer yalnız o odanın içindeyken bulunur.
- `src/game/trafik.js`: gezintide 5 ya da 9 araç daha (telefonda 2 ya da 4).
- Wi‑Fi'da trafik yoktur ve ıslak yol tutuşu değiştirmez; hava ve zaman ayarı her oyuncunun kendisindedir, ama aynı ayardakiler aynı saati ve aynı yağmuru görür.

### Ölçüm (Intel Iris Xe, "Dengeli", 1440x810)
| | Önce | Şimdi |
|---|---|---|
| Yarış başı | 47,4 FPS | 47,0 FPS |
| Gezinti, trafiksiz | 46,5 FPS | 45,2 FPS |
| Gezinti, yoğun trafik | yok | 44,9 FPS |
| Gezinti, trafik ve yağmur | yok | 46,0 FPS |

Tek ölçümdür, 1-2 FPS'lik farklar oynaklığın içindedir.

Denenenler: `npm test` (ıslak yol, skor ve tuş testleri eklendi), derleme, tarayıcıda bütün yeni ekranlar, `?mobil`. **Denenmeyenler:** gerçek oyun kolu (taklidiyle denendi), gerçek telefon, internete açık skor sunucusu, seslerin kulakla dinlenmesi.

## Sonrası (öneri, başlanmadı)

1. **Çizim yükü:** uzaktaki insanları düz resme çevirmek, uzak binaları birleştirme.

### PR #3 incelemesi ve birleştirme (25 Aralık 2026)

- adasarabil'in PR #3'ü (5. aşama) incelendi ve `batu-dev`'e birleştirildi. Yeni paket yok; skor paylaşımı oyuncu açmadıkça kapalı.
- **Denendi:** `npm run build`, `npm test` ("Tekel seferi" 80 temastan 3'e indi), `npm run dev` ile açılış, ayarlar, sıralama, yağmur, gece geçişi, trafik, FMAN üst kat ve teras, telefon (X), çanta (B), telefon görünümü (`?mobil`).
- **Hız (1050 Ti, "Yüksek", gezinti başlangıcı, araba dururken):** trafik ve yağmur kapalı 30-56 ms, açık 26-31 ms. Ölçüm oynak, belirgin yavaşlama görülmedi. Intel kartta ölçülmedi.
- **Denenmedi:** gerçek telefon, gerçek oyun kolu, birleştirme sonrası iki oyunculu Wi‑Fi, herkese açık skor sunucusu.

### Arazi sesi

- Çim ve topraktaki hışırtı çok yüksekti. `src/audio.js` içinde en yüksek düzeyi 0,60'tan 0,17'ye indi ve hızla daha yavaş artıyor. Ölçüm: 40-80 km/s'te 13,6 dB, 120 km/s'te 11 dB daha kısık; motorun altında kalıyor.

### İnternet odaları (altyapı, henüz yayında değil)

Aynı Wi‑Fi'da olmayan arkadaşlar için. **Sunucu hiçbir yerde kurulu değil.** `VITE_ODA` verilmeden derlenen oyunda hiçbir şey değişmez, Wi‑Fi odası eskisi gibi çalışır.

| Parça | Ne yapar |
|---|---|
| `tools/mp.mjs` `room()` | Tek odanın mantığı. Wi‑Fi ve internet aynı kodu kullanır |
| `tools/oda.mjs` | Birçok oda: `/mp?yeni=1` kurar, `/mp?k=KOD` girer, `/` yalnızca oda ve kişi sayısını söyler |
| `src/net.js` `UZAK` | `VITE_ODA` adresi. Doluysa menüde "Wi‑Fi" yerine "Birlikte" çıkar: oda kur, kodla gir, odadan çık |
| `src/game/multi.js` `rejoin` | Kopunca oyunu durdurmadan geri döner |

- **Bilgisayarda deneme:** `npm run oda`, ayrı terminalde `VITE_ODA=http://localhost:5400 npm run dev` (PowerShell: `$env:VITE_ODA='http://localhost:5400'; npm run dev`).
- **Yayın için:** Node 22+ çalıştıran, HTTPS veren bir yer gerekir; https sayfası şifresiz bağlantı açamaz. Oyun `VITE_ODA=https://adres npm run build` ile derlenir. Sunucunun ortam değişkenleri: `PORT`, `ODA_KAYNAK` (izinli siteler, virgülle), `ODA_EN` (en çok oda, 100), `ODA_VEKIL` (yalnızca ters vekil arkasındaysa: oyuncu adresini taşıyan başlık, Render'da `cf-connecting-ip`). Render için `render.yaml` ve [sunucu.md](sunucu.md) hazır.
- **Oda:** 4 kişi, 5 harfli kod. Boş oda 1 dakika sonra kapanır. Odalar bellektedir, sunucu yeniden başlarsa silinir.
- **Kopma:** oyuncunun yeri ve kuruculuğu 20 saniye tutulur, gizli jetonla geri alınır. Kendisi çıkanın yeri hemen boşalır. Wi‑Fi odasında da geçerli.
- **Koruma:** yalnızca izinli siteden bağlantı; adres başına dakikada 20 yeni oda ve 20 yanlış kod, aynı anda 60 bağlantı. Kampüs tek adresten çıkabileceği için sınırlar geniş.
- **Eksik (yabancılara açmadan önce):** isim filtresi, odadan atma, hile denetimi.
- **Denendi:** `npm test` (10 oda denetimi), tarayıcıda iki oyuncu: oda kurma, yanlış kod, gezintide ve yarışta kopup dönme, odadan çıkma, eski Wi‑Fi odası. **Denenmedi:** gerçek internet gecikmesi, gerçek telefon.

### Bilgisayardan internete açılan oda

**Karar:** farklı evlerden oynamak için bir kişi PC'den oda açar, kalan herkes ona bağlanır. Render gibi sürekli açık sunucu şimdilik kurulmuyor; dosyaları (`tools/oda.mjs`, `render.yaml`) duruyor.

- **Akış:** `npm start`, menüde **Birlikte > Odayı internete aç**, çıkan linki gönder. Link kodu da taşır, açan doğrudan odaya düşer. Telefondan da girilir. Telefon oda açamaz.
- **Oda açacak kişide** proje, Node.js ve cloudflared olmalı (`winget install Cloudflare.cloudflared`). Katılanlar bir şey kurmaz.
- **Nasıl:** `tools/tunel.mjs`, Cloudflare Quick Tunnel açar. Hesap gerekmez, link her açılışta değişir. Cloudflare bunu yalnızca deneme amaçlı sunuyor, kesintisizlik sözü yok.
- **Güvenlik:** tünel yalnızca `dist/` sunan, 127.0.0.1'i dinleyen ayrı bir sunucuya gider; geliştirme sunucusu dışarı açılmaz. Tünelden gelen istek "bu bilgisayar" sayılmaz (`cf-connecting-ip`): kodu göremez, `muzik/` klasörüne ulaşamaz, oda açıp kapatamaz. Yanlış kod sınırı kişi başınadır.
- **Kapanma:** "İnternete kapat", oyunun sunucusu kapanınca ya da `tools/` değişip Vite yeniden başlayınca link ölür.
- **Ölçüm (gerçek tünel, iki uç da aynı bilgisayarda):** link 7 sn'de hazır, gidiş-dönüş ortanca 53 ms, %95 171 ms. Konuktan saniyede yaklaşık 17 konum geldi, en uzun ara 125 ms.
- **Denendi:** telefon görünümünde linkle giriş, birlikte gezinti, kapatınca linkin ölmesi, dışarıdan dosyalara erişilememesi. **Denenmedi:** başka bir evden bağlantı, gerçek telefon, 3-4 kişi.
- **Davet:** "Daveti kopyala" linki hazır mesajla verir. Link önizlemesi `index.html` içindeki `og:` etiketlerinden gelir, resim yayındaki siteden (`simge-512.png`).
- **Denenip bırakılan:** linki kısaltmak. is.gd, v.gd ve da.gd `trycloudflare.com` adreslerini kara listede tutuyor, TinyURL de reddetti. Kısa ve sabit link için kendi alan adımız gerekir.
- **Düzeltilen hata:** link gösterildiğinde adres DNS'e henüz yayılmamış olabiliyordu (üç ölçümde, tünel bağlandıktan 12-13 sn sonra bulundu); erken açan "site bulunamadı" görürdü. `tunel.mjs` artık adres yayılana kadar "hazırlanıyor" gösterir.

### Sahnelere çıkma

- **Sorun (Offtown Festival):** sahnenin çevresinde her yükseklikte duvar vardı, üstünde basılacak zemin yoktu. İki merdiven yalnızca görüntüydü, perdeye çıkıyor ve arazi orada alçak olduğu için havada bitiyordu.
- **Şimdi:** yandaki ve arkadaki merdivenle çıkılır. Arka merdiven LED duvarın yanına alındı, perdelerde birer geçit var. DJ kürsüsüne yürüyerek, sahnedeki hoparlörlere, öndeki alt baslara ve arkadaki kasalara zıplayarak çıkılır. Alt baslardan sahneye de zıplanır.
- **Nasıl (`src/world/spots.js`):** `yer` basılacak zemin, `kat` kenarı da olan kutu, `basamak` araziye kadar inen merdiven. Başka bir nesneyi basılır yapmak için `kat(f,u0,v0,u1,v1,üst kot)` yeter.
- **Kamera:** yaya kamerası artık yalnız arazinin değil, basılan zeminin de altına inmez (`src/walk.js`). `Colliders` içinde `yk`: duvarın kamerayı kestiği üst kot.
- **Yan LED ekranlar:** 2,2 m'lik yuvarlak engel, ekranın kendi dikdörtgeni oldu. Yuvarlak engel yanındaki merdivene itiyordu.
- **Öbür sahneler:**

| Sahne | Nasıl çıkılır |
|---|---|
| Offtown After Party | İki yandan merdiven, önden zıplayarak. Zemin ve duvarlar yalnız parti kuruluyken vardır (`GECE`), gündüz oradan geçilir |
| Gösteri Merkezi salonu | İki koridorun ucunda ahşap merdiven |
| FMAN 1099 paneli, Muzikus | Alçak sahne, yürüyerek. Eskiden önünde duvar vardı, zıplayan zemine gömülüyordu |
| Açık amfi | Zaten çıkılıyordu |

- Halısaha partisinde DJ masasının üstüne zıplanır.
- **Denendi:** her sahnede yürüyerek çıkma, inme, düşme, zıplama ve rastgele gezinti; gövdenin sahneye gömüldüğü an olmadı. **Denenmedi:** gerçek telefon, birlikte oyun.

## Arabada bakış, araç ekranı ve sohbet

- **Bakış (`src/game/bakis.js`):** arabadayken sağ tuş basılıyken fare kamerayı döndürür, bırakınca yaklaşık 1,5-2 saniyede öne döner. Üç kamerada ve yolcuyken de çalışır. Dokunmatikte ekranın sağında parmak kaydırılır.
- **Araç ekranı (`#crp`, `src/game/phone.js`):** bilgisayarda arabaya binince sağ altta açılır. Hız, vites ve devir üst şeridinde durur; `.br` öğesi buraya taşınır, inince eski yerine döner. Telefonla aynı uygulamaları kullanır ama `S.map` değişmez, yani sürüş sürer. Kamera uygulaması arabada yok, yarışta yalnız Müzik ve Sohbet var. Ekrandaki düğmeler odak almaz, yoksa Boşluk hem el frenini hem düğmeyi çalıştırırdı.
  - **Boy:** ilk binişte Büyük mü Küçük mü diye sorulur (`opt.arac`: 0 sorulmadı, 1, 2), sonra Ayarlar'dan değişir. Uygulama açılınca boy değişmez. Tasarım 530×376 ve 420×300, pencereye göre `zoom` ile ölçeklenir.
  - **X:** ekranı yalnız hız ve devire indirir, tekrar X kaldığı yerden açar; seçim saklanır (`aracKucuk`). Ne yapacağı ekranın üstünde yazar.
  - **Düzen:** solda etiketli sabit düğmeler (Ana ekran, Harita, Müzik, Mesajlar ya da Sohbet, Tümü). Ana ekranda canlı harita, radyo ve son mesaj. Harita bütün alanı kaplar, yer seçimi ayrı liste.
- **Harita neden kasıyordu:** açıkken yarım saniyede bir bütün kampüs yeniden çiziliyordu, tek çizim 1050 Ti'li bilgisayarda yaklaşık 12 ms. Hem 2 FPS ilerliyor hem takılıyordu. Şimdi `haritaCiz` çevreyi bir kez saklı tuvale çiziyor, her karede onu kaydırıp döndürüyor, kenara yaklaşınca yeniliyor. Ölçüm (5'er sn sürüş, "Hızlı"): harita açık 14,3 ms ortalama ve en kötü 25 ms, ekran küçükken 15,1 ve 26 ms, yani fark yok. Telefondaki harita da aynı kodu kullanır.
- **Dokunmatik:** pedallar sağ altta olduğu için sabit ekran yok; telefon düğmesi arabadayken geniş ekranı açar ve araba yavaşlar.
- **Sohbet (`src/game/sohbet.js`):** Enter yazı kutusunu açar, yazılar sol altta 9 saniye durur. Aynı liste Sohbet uygulamasında (yalnız odadayken görünür). Dokunmatikte üstteki konuşma düğmesi. Sunucuda yeni `yaz` iletisi: 160 harf, 5 saniyede 5 yazı, denetim ve yön karakterleri atılır. Yazılar yalnız `textContent` ile basılır. Kayıt tutulmaz.
- **Dikkat:** konsoldan `import('/src/game/...')` yapmak geliştirme sunucusunda modülün ikinci kopyasını yükleyebilir ve `net.cb` işlevlerini ezer. Denemeyi ekrandan yap.
- **Denendi:** iki oyunculu oda, telefon görünümü, yaya, direksiyon kamerası, yarış. **Denenmedi:** gerçek telefon klavyesi, yolcuyken bakış, internet üzerinden sohbet.

## Kampüsü gerçeğe yaklaştırma (25 Aralık 2026)

**Karşılaştırma:** Harita, güncel OpenStreetMap ve Haziran 2025 uydu görüntüsüyle üst üste kondu. Yol ve bina yerleri birkaç metre içinde tutuyor, OSM verisi de eski değil. Fark yerden bakınca görünüyordu. Google Street View'da (çoğu Nisan 2023, birkaçı 2021) kampüs çevresinde yaklaşık 20 noktaya bakıldı; görüntüler yalnız bakmak için kullanıldı, oyuna Google görseli ya da yeni doku girmedi.

- **Kaldırım** (`ground.js`, `yayaTuru`): kampüste açık beton, 3,2 metrede bir tuğla şerit. Halka yolda yalnız iç yanda; dış yan ve göl yolu çimle biter. Örgü ve fizik aynı, tür köşe başına `aW` (yol boyunca metre, tür) ile gölgelendiriciye gider. Dış yandaki eski kaldırım şeridi hâlâ kaldırım yüksekliğindedir, yalnız çim görünür.
- **Göl çevresi:** kiremit rengi koşu yolu, kıyıda süs kirazları.
- **Yurtlar:** 3 yerine 4 kat, beyaz sıva, ince bordo kat şeritleri, en kısa cephede açık merdiven kulesi. Tuğla zemin kat yalnız iki lojman bloğunda. Kat sayısı `campus.json` ve `build-map.py` içinde birlikte değişti.
- **Fakülteler:** taş daha açık, tuğla çizgiler daha kalın ve uzaktan da seçiliyor.
- **SUNUM:** kavisli yüzde baklava kafes ve geniş saçak. **Ana kapı:** bej duvarlar, çim refüj, park çizgileri.
- **Ağaçlar:** iki yeni tür, `cam` (fıstık çamı) ve `selvi` (mazı). Yol boyunda ladin yerine geniş yapraklılar. Göbekte tek sıra budanmış çit; yol kenarındaki kızıl öbekler kalktı.

**Hız** (1050 Ti, "Dengeli", 7 bakış): çizim çağrısı aynı (en çok 30 fark), üçgen %4-9 az. Kare süresi 9-14 ms'den 9-15 ms'ye; fark ölçüm oynaklığı içinde. Intel kartta ölçülmedi.

**O gün yapılmadı, sonraki bölümde yapıldı (`shapely` ister, yarış rotalarını etkileyebilir):** yurtların önündeki çapraz park cepleri, yol genişlikleri, göl yolundaki setler ve duvarlar, doğudaki büyük depolar, Opet'in ayak izi.

## Harita yeniden üretildi, çakışmalar ve cam pikselleri (25 Aralık 2026)

Hepsi `tools/build-map.py` içinde, yani yeniden üretince silinmez. Gerekenler: `pip install shapely` ve sırasıyla `build-map.py`, `build-mobile.py`, `node tools/build-routes.mjs`. Değişiklik yapmadan üretince bina, yol ve rotalar eskisiyle birebir aynı çıktı. Windows'ta dosya kodlaması hatası düzeltildi.

- **Halka yol:** uyduda asfalt OSM çizgisinden yer yer 3-4 m yanda ve daha geniş. `HKAY` tablosu yolun düğümlerini kaydırır; bağlı yollar, yol tarifi ve rotalar birlikte gelir. Genişlik 7,2 → 9,4 m.
- **Park cepleri:** `CEPLER`, yurtların önünde 5 çapraz cep. `campus.json` içindeki `cep` park çizgileridir, `props.js` çizer ve araç koyar. Rotanın yarı genişliği ceplerin yanında asfaltın içinde tutulur, yoksa rakipler park etmiş araca açılır.
- **Opet** uydudaki yerine alındı, **doğuya 6 depo** eklendi (haritanın sınırı x=760; ötesindekiler yok). **SL'nin** kuzey yüzüne çizgili taş kolonlar.
- **Çakışmalar:** yola taşan bina 19 → 3 (kütüphane, amfi ve kapı kulübesi; bilerek bırakıldı), iç içe bina 3 → 0 (Opet çatısı marketin kenarına 1 m² biner). 14.304 ağaç, 623 park etmiş araç ve 15.640 engel tarandı: binaya giren ya da yarış çizgisinde duran yok.
- **Rotalar:** yol ortasından ortalama sapma 3-10 cm, boylar en çok 3 m değişti.
- **Camlarda pikselleşme:** pencerenin rastgele sayısı köşeler arasında ara değerleniyordu; milyonda birlik oynama `sin` ile büyüyüp perdeyle siyah camı piksel piksel karıştırıyordu. Çözüm `flat varying`. **Kural:** gölgelendiricide `sin(x*büyük)` ile rastgele sayı üretilecekse girdi `flat` olmalı. Dış kamerada yakın düzlem .14 → .3 (uzak cephe şeritleri titremesin); iç kamera ve yürüyüşte .14.
- **Çatılar:** kutu ve bacalar artık hep binanın üstünde (U planlı binalarda avlunun üstünde asılı kalıyordu), korkulukların iç yüzü kapatıldı.

**Bilerek dokunulmadı:** gölün kuzeybatı kıyısı. Uydu 9-12 m daha içeride gösteriyor ama eldeki çizgi elle ölçülmüş.

## Zemin katmanları ve bina turu (25 Aralık 2026)

148 patika noktası, 86 yol noktası ve kampüsteki binaların 196 cephesi yaya yüksekliğinden tek tek gezildi.

**Çim ile kaplama neden iç içe giriyordu?** Üç ayrı sebep vardı:

1. **Uzaklık alanları kayıktı.** PIL kesirli köşeleri aşağı yuvarlar; `rasterD` sonucu yarım piksel kuzeybatıya kaydırıyordu. Şimdi 4 kat sık çizilip küçültülüyor. `build-map.py` her çalışmada payı ölçüp yazar ("raster payı", şimdi ortalama -6 cm).
2. **Çim ve taş farklı yükseklik izliyordu.** Şimdi tek alan var (`ground.js`, `kotKur` ve `kt`): bordür ve kaldırım kenarında zemin bordür hizasına çıkar, çim 3,5 cm altında kalır, taş yol aynı alanı izler. Taş ve kaldırım örgüsü arazi ızgarasıyla aynı köşelerde (2 m) üçgenlenir, yoksa çim yine taşı deler.
3. **Çim asfaltın altında da çiziliyordu.** `kesDoku` asfaltın altındaki araziyi çizmez; bordürlü kenarda kesim bordürün altına gelir.

Işınla ölçüm (çimin kaplamanın üstüne çıktığı nokta): asfalt 152 → 88 / 19.220 (kalanlar kampüs dışında ağırlıkta, en çok 10 cm), kaldırım 16 → 8 (1 cm), taş 57 → 6.

- **Kıymıklar:** iki kaplama arasındaki dar çim şeritleri ve küçük adalar `build-map.py` içinde kaplamaya katılır.
- **Siyah kenar çizgileri:** çift yüzlü malzeme arkadan bakınca normali ters çeviriyordu. Bordür malzemesi artık kendi normalini kullanır.
- **Karışık döşeme:** `hollow()` bina çevresindeki taşta tür bilgisini (`aW`) düşürüyordu, beton eski koyu taşa dönüyordu.
- **Pencereler:** zemine gömülen pencere yerine duvar çizilir (`yer`). Tabelalar pencerelerin üstüne binmez.
- **Spor ve Gösteri merkezleri:** camın altındaki boşluğa temel duvarı (`shell` içinde `temel`). Aralarındaki meydan uydudaki gibi: tam döşeli, iki çitli çim tarh (`TARH`; çit `trees.js` içinde aynı köşeleri kullanır, birlikte değiştir).
- **Seralar** siyah cam kutuydu; açık cam, beyaz profil, beşik çatı oldu.
- **Ağaçlar:** başka ağacın içine giren serviler kaldırıldı.
- `python3 tools/build-mobile.py harita` yalnız harita dosyalarını üretir (3 sn).

**Hız** (1050 Ti, "Dengeli", 6 bakış): eski 8,7-26,3 ms, yeni 9,2-22,3 ms; fark ölçüm oynaklığı içinde. `map.z` 2,4 → 3,0 MB (kaldırım örgüsü sıklaştı). Intel kartta ve gerçek telefonda ölçülmedi.

**Bilerek bırakıldı:** konteyner alanı (gerçekte servis otoparkı) oyunun kurgu sahnesi.

## 6. Aşama: itme, hasar, korna, haftanın yarışı, RadyoSU, gece ışığı (25 Aralık 2026)

### Duran aracı itme
- **Neden ilerlemiyordu:** hızı 3,6 km/s'nin altında olan araç, kaymasın diye her fizik adımında sıfırlanıyordu. İten araç her adımda bu sıfırlamayla karşılaştığı için duvara dayanmış gibi kalıyordu. Park etmiş 574 araç ise zaten sabit engeldi.
- **Şimdi:** başka araç iterken kilit 0,12 sn açılır (`Car.itil`). İtme sayılması için gaz ya da gerçek hareket gerekir (`Car.zor`), yoksa yokuşta birbirine dayanıp duran araçlar yavaşça kayardı.
- **Park etmiş araçlar (`src/car/park.js`):** çarpılınca gerçek bir `Car` olur (el freni çekili), durduktan yarım saniye sonra yeni yerinde yine sabitlenir. Aynı anda en çok 10 araç oynar, duranların fizik maliyeti yoktur. `party` ve `duster` türleri (üstünde insan ya da ışık var) yerinden oynamaz. Yeni oyunda herkes ilk yerine döner.

| 4 saniyede itilen yol | Önce | Şimdi |
|---|---|---|
| Dayanıp tam gaz, itilen boşta | 0,23 m | 25,7 m |
| Dayanıp tam gaz, itilenin el freni çekili | 0,23 m | 20,0 m |
| 36 km/s çarpma, el freni çekili | 3,9 m | 9,8 m |
| Park etmiş araca tam gaz | 0 m | 14,5 m |

### Görsel hasar
- `src/car/hasar.js`: araç başına altı bölge (ön sol, ön sağ, iki yan, arka sol, arka sağ), 0-1. **Sürüşü değiştirmez.** 5 km/s altı iz bırakmaz, aynı çarpışma bir kez sayılır.
- Göçük, çizik ve sönük far ekran kartında bu altı sayıdan çizilir (`model.js` `HASAR`); yeni geometri ya da doku yoktur. Ön hasar çoğalınca kaputtan duman çıkar.
- Gezintide araca göre saklanır, Sabancı Motorsports'ta **Hasarı onar** ile ücretsiz silinir. Yarışlar hasarsız başlar. Ayarlar > Görsel hasar ile kapanır.

### Korna
- **H**, oyun kolunda sol çubuğa basmak, dokunmatikte gazın üstündeki düğme. Araca göre iki sesli, `src/audio.js` içinde üretilir.
- Yoldaki yayalar ve kazlar kaçar, trafik yana çekilir ve arada karşılık verir. Uzun süre önünü kapatırsan trafik de çalar.

### Haftanın yarışı
- `src/hafta.js` (hesap) ve `src/game/hafta.js` (kart, sonuç). Rota, araç, saat, hava, tur ve rakip seviyesi haftanın numarasından türer: sunucu yok, herkes aynısını görür. Hafta pazartesi 00.00'da (UTC+3) değişir. Aynı rota ya da araç iki hafta üst üste gelmez; yemek yarışları dışarıdadır.
- Araç fabrika ayarıyla yarışır. İlk üçe 300, 150, 75 ₺; haftada bir kez, daha iyi derece aradaki farkı öder. **Sonucu kopyala** arkadaşa atılacak yazıyı verir.
- Menüye dönünce oyuncunun kendi rota, araç, zaman ve hava seçimi geri gelir.
- **Dikkat:** `camp.routes` ya da `SPECS`'e ekleme yapmak sıradaki haftaların seçimini değiştirir. Yayını hafta ortasında yapma.

### RadyoSU 102.4
- İlk kanal artık RadyoSU: iki şarkıda bir `public/radyosu/liste.json` içindeki anons, program kesiti ya da cıngıl girer. **Şu an yalnız koddan üretilmiş 4 saniyelik bir cıngıl var;** gerçek kayıtlar kulüpten gelecek.
- Kayıt ekleme (ffmpeg gerekir): `node tools/radyosu.mjs kayit.mp3 "Program adı" program`. Ses düzeyini eşitler, en çok 180 sn alır. `--liste`, `--sil`, `--her 3` de var.
- Yalnız kulübün kendi kayıtlarını ekle: depo herkese açık. İçinde ticari müzik olan bölümü çıkar. Gerçek kayıt girince README'deki "dışarıdan kayıt içermez" cümlesi de düzeltilmeli.

### Birlikte oyun
- Durum dizisine iki sayı eklendi: korna ve hasar. Yeni `park` iletisi itilen araçların yerini saniyede dört kez ve durunca yollar; sonradan gelene odayı kuran hepsini gönderir. İnternetteki oda sunucusu bir yerde çalışıyorsa `tools/mp.mjs` ile birlikte yenilenmeli, eski sunucu bu iletiyi geçirmez.
- Hasarı her oyuncu kendi aracı için hesaplar, öbürleri yalnız gösterir.

### Görünüm ve yük
- **Sokak lambası ışığı:** 1132 lambanın yere düşen ışığı bir kez dokuya işlenir (`props.js`), yol, kaldırım, çim, ağaç ve araçlar onu okur. Gece her yer aynı karanlıkta kalmıyor. Gündüz okunmaz.
- **Yansıma:** arabadaki yansımada insan, çit, küçük eşya ve şerit çizilmez.
- **Veri:** ağaç, insan ve park etmiş araç listelerinin yalnız değişen kısmı ekran kartına gider (`yukle`).
- **Küçük düzeltmeler:** gece pencerelerindeki karıncalanma, yıldızların boyu, her açılıştaki WebGL 1281 hatası, menüde 5 piksellik çakışma, araç ekranında oyun saatinden farklı görünen ikinci saat.

Aynı sahne, "Dengeli", 1280x720, kare başına (ekran kartsız bilgisayarda sayıldı):

| | Çizim, önce / şimdi | Üçgen, önce / şimdi | Gönderilen veri, önce / şimdi |
|---|---|---|---|
| Gezinti, gündüz | 1542 / 1512 | 1,71 M / 1,67 M | 2,25 MB / 0,79 MB |
| Yarış başı, gündüz | 941 / 917 | 2,07 M / 1,88 M | 2,37 MB / 0,49 MB |
| Yarış başı, gece | 949 / 925 | 2,02 M / 1,83 M | 2,38 MB / 0,50 MB |

Yazılımsal çizimde kare süresi aynı kaldı (9 ölçümün ortancası 1396'ya karşı 1387 ms, 640x360). Fizik ve dünya adımı da aynı (0,55'e karşı 0,53 ms).

**Denendi:** `npm run build`, `npm test` (itme, hasar, hafta, radyo ve `park` iletisi testleri eklendi), tarayıcıda haftanın yarışının başı, bitişi, ödülü ve menüye dönüşü, korna sesi, radyoda şarkıdan cıngıla geçiş, garajda onarım, gece ve gün batımı, `?mobil` düzeni, odaya bağlanan ikinci bir istemciyle korna, hasar ve itilen araçlar.
**Denenmedi:** gerçek ekran kartında FPS (`?dev&perf` ile önce ve sonra ölçülmeli), gerçek telefon, gerçek oyun kolu, seslerin kulakla dinlenmesi, iki gerçek bilgisayarla oda.

### PR #7 `batu-dev` ile birleştirildi (25 Aralık 2026)
- **Çakışan yer:** cam malzemesi (`buildings.js`). İki dal aynı pikselleşmeyi ayrı ayrı düzeltmişti; `vC` tümüyle `flat` olan sürüm kaldı, `vT` gerekmediği için çıktı.
- **Yeni haritayla denendi:** ağaç, park eden araç ve engel taraması temiz (binaya ya da yarış çizgisine giren yok). Haftanın yarışının başlaması, park etmiş üç aracı itme, hasar, korna, festival sahnesine merdivenden yürüyerek çıkma, gece lamba ışığı, `?mobil`, aynı bilgisayarda iki oyunculu oda (itilen araç iki tarafta aynı yerde, korna ve hasar geçiyor).
- **Kare süresi** (1050 Ti, "Dengeli", 6 bakış): birleştirmeden önce 8,1-18,7 ms, sonra 6,0-13,6 ms. Birer oturumda ölçüldü.
- **Denenmedi:** gerçek telefon, Intel kart, haftanın yarışını bitirip ödül alma, garajda onarım, öbür sahneler, RadyoSU'yu kulakla dinleme.

## Hata ekranı ve açılış testi (25 Aralık 2026)

Çıkış noktası: mesaj rozeti yüzünden oyun "Işık hesaplanıyor"da kalmıştı; oyuncu neden olduğunu göremedi, testler de yakalamadı.

- **Hata ekranı (`public/hata.js`):** oyunun kodu hiç yüklenmese de çalışsın diye ayrı, derlenmeyen bir dosya; `index.html` başında yüklenir, hiçbir şey import etmez. Açılışta hata olur ve 4 saniye ilerleme olmazsa çıkar (tek bir zararsız hata oyunu kesmez). 75 saniye ilerleme yoksa "Beklenenden uzun sürüyor" der. Oyun içinde 4 saniyede 12 hata donma sayılır. Ekran kartı görüntüyü bırakırsa masaüstünde de söyler (telefonda zaten vardı).
- **Bozuk ayar kaydı:** `state.js` bilinmeyen araç, mod, zaman ve kaliteyi varsayılana çevirir. Hata ekranındaki "Ayarları sıfırla" yalnız `sr_opt` ve `sr_ayar` kayıtlarını siler.
- **Açılış testi (`npm run test:acilis`, önce `npm run build`):** kurulu Chrome'u görünmeden açar, yeni paket yok. Geliştirme sürümü, masaüstü düzeni, derlenmiş sürüm, gezinti, bozuk ayar ve iki hata ekranı. GitHub'da her gönderimde çalışır. Rozet hatası bilerek geri konunca testin kaldığı görüldü.
- **Kaldırılan:** ayarlara kayıt indirme ve yükleme eklenmişti, istenmediği için aynı gün çıkarıldı.
- **Sınırı:** çizim komutları boşa çevrilir (kartsız sunucuda gerçek çizim dakikalar sürüyor), yani görüntü bozukluğunu yakalamaz. Masaüstü düzeni "Son hazırlık" aşamasına kadar denenir.

## Üç kalite ayarı ve gereksiz üçgenler (25 Aralık 2026)

Harita dosyalarına ve bina, zemin koduna dokunulmadı. Ayarlar tek tabloda: `state.js` içindeki `QUAL`.

| | Hızlı | Dengeli | Yüksek |
|---|---|---|---|
| Park etmiş araç: tam / sade / en sade gövde (`ar`, m) | 36 / 60 / 260 | 40 / 85 / 420 | 60 / 150 / 520 |
| İnsan ayrıntısı (`ki`) | 0,65 | 0,9 | 1,25 |
| Küçük nesnelerin görünme mesafesi (`li`) | 1,1 | 2 | 3,5 |
| Bina ve ağaç gölgesi (`sb`) | hazır haritadan | canlı, 60 m | canlı, 120 m |

- **Her ayarda:** araç kabuğunun uç kapakları sadeleşti; uzak araca ve 60 m ötedeki insana yeni en sade model geldi. Park etmiş aracın gölgesini görünmeyen en sade gövde düşürüyor (güneş gölgesi iki kademeli olduğu için her gölge veren iki kez çizilir).
- **"Hızlı":** sabit gölgeler telefondaki gibi hazır haritadan gelir (`uSabit`, `Lite.sabit`). İtilen araç ya da devrilen ağaç durunca `golgeYenile` haritayı bir kez yeniler (1050 Ti'de yaklaşık 40-60 ms), yoksa eski gölge yerde kalırdı.
- **`Lite` artık masaüstünde de kurulur.** İlk aşamada Intel kartta kare süresini değiştirmediği için geri alınmıştı; bu kez üçgen ve gölge azaltmasıyla birlikte, daha uzun mesafelerle.

**Ölçüm** (1050 Ti, aynı tarayıcı; çizim / bin üçgen):

| Sahne | Hızlı | Dengeli | Yüksek |
|---|---|---|---|
| Yarış | 683 / 1084 → 465 / 652 | 696 / 1183 → 602 / 988 | 813 / 1703 → 760 / 1441 |
| Orman | 553 / 757 → 353 / 503 | 557 / 802 → 426 / 678 | 664 / 1174 → 588 / 1080 |
| Kampüs | 630 / 1136 → 371 / 477 | 742 / 1807 → 572 / 1105 | 752 / 1866 → 625 / 1203 |
| Festival | 714 / 1960 → 474 / 1164 | 725 / 2021 → 611 / 1699 | 875 / 2389 → 811 / 2154 |

Yansıma küpü 3 karede bir çizildiği için "Dengeli" sayıları kareye göre oynar. Kare süresi: "Hızlı" 7,3-9,8 ms'den 4,5-6,7 ms'ye (iki tur, ısınma sayılmadan), "Dengeli" 12,1-14,4'ten 9,4-10,9'a (tek tur), "Yüksek"te fark ölçüm oynaklığı içinde. Intel kartta ve gerçek telefonda ölçülmedi.

## Animasyonlar, hareket tekerleği ve yaşayan kampüs (26 Aralık 2026)

İstenen: emoji yok; danslar, alkış, "evet", "hayır, olmaz" gibi hareketler bir tekerlekten seçilsin; duruşlar doğal, koşma ve zıplama arcade kalsın.

### Oyuncu (`src/anim.js`)

- **Duruş işlemcide hesaplanır**, 40 sayı olarak küçük bir dokuya yazılır (`tPoz`, oyuncu başına bir satır), `hero.js` oradan okur. En çok birkaç oyuncu olduğu için ucuz: kişi başı karede yaklaşık 5 µs. Kalabalık eski ucuz yöntemde kaldı.
- **Geçişler:** yeni harekete geçince eski duruşla aradaki fark sönümlenir, duruş bir karede sıçramaz.
- **Yürüme ve koşma:** adım boyu ve temposu gerçek hızdan gelir, ayak yerde kaymaz (iki kemikli ters kinematik). Zıplama kalkış, havada, iniş olarak ayrıldı. Uzun durunca saate bakma, etrafa bakma gibi küçük hareketler gelir.
- **Diz yumuşatması (`YUM`) yalnız yürürken ve koşarken açık.** Her yerde açıkken karakter dizleri bükük duruyordu.
- `src/world/durus.js` yalnız sabitleri taşır: `people.js`, `hero.js` ve `anim.js` birbirini çağırdığı için geliştirme sunucusunda açılış çöküyordu.

**Hareket eklemek:** `F` içine duruş işlevi yaz, `HAREKET` listesine `[ad, işlev, süre (0: yürüyene kadar), bütün beden mi, eski duruş]` ekle. Sayfa başına 8 yer var. Ağ biçimi 31 harekete kadar yer ayırır (`hareketKod`).

### Tekerlek (`src/game/teker.js`)

Yayayken **G** basılı tutulur, fareyle seçilir, bırakınca oynar; fare tekerleği sayfa değiştirir, kısa dokunuş son hareketi yineler. Dokunmatikte "Hareket" düğmesi, oyun kolunda R1 ve sağ çubuk. Sayı tuşları kalktı. Arabadayken G eskisi gibi haritayı açar.

### Yeme ve içme

Eldeki şey sol tıkla (dokunmatikte "Ye, iç") lokma lokma biter, yürürken de olur, koşarken olmaz. Her lokmada yiyecek küçülür, koşu hızı lokma başına gelir. Kalan lokma çantada saklanır.

### Kampüstekiler (`src/world/people.js`)

- **Yürüyenler:** `yollar()` haritadaki yaya yollarından ağ kurar, duvara değen parçaları almaz. 26 kişi (telefonda 10, gece yarısı kadar) hep oyuncunun çevresinde tutulur, görünmeyen yerde yeniden başlar. Yürüyüş temposu ve kol salınımı kişiye göre değişir. Oyuncular arasında eşitlenmez: herkes kendi yürüyenlerini görür.
- **Sohbet grupları:** sırayla biri konuşur, ötekiler ona bakar, başını sallar ya da birlikte güler.
- **Tepkiler (`tepki`):** yakındaki oyuncuya bir süre bakarlar, el sallayana karşılık verirler, dansı alkışlarlar, korna ve çarpmada irkilirler. Bilgi `aK` adlı dört sayıyla gider.
- **Yük:** yalnız yürüyen ve tepki verenler yenilenir (`tazele`), bütün kalabalık her kare taranmaz. Kare başına yaklaşık 0,5 ms işlemci; dönüşümlü ölçümde FPS değişmedi (yeni 31,7 ve 30, eski 28,6 ve 30; o sırada bilgisayarda Blender da çalışıyordu).

**Denenen:** 24 hareket ve yiyecekler tek tek görüntüyle, kare başına duruş sıçraması sayıyla, 30 saniyede 26 yürüyenden takılan olmadı, iki oyunculu odada hareket ve lokma karşıya geçti, dokunmatik düzen. **Denenmeyen:** gerçek telefon, gerçek oyun kolu, Intel kart. Arabaya binme ve inme animasyonu yapılmadı.

## Beden ve eklemler (26 Aralık 2026)

**Sorun:** Her köşe tek kemiğe sert bağlıydı. Pantolon üç ayrı parçaydı (kalça kutusu, uyluk, baldır); bacak kalkınca uyluk kalçanın içinden çıkıyor, dizde ve belde kırık görünüyordu.

- **Tek parça pantolon** (`hero.js`, `pantolon`): paçadan bele iki yarı örgü, iç dikişte birleşir. Kalça kesiti `KALCA` tablosunda. Çıplak bacak da tek parça.
- **Yumuşak eklemler** (`people.js`, `bacak`, `bel`, `dirsek`): açı eklemin çevresinde yüksekliğe göre dağılır. Eklem merkezleri değişmedi, `anim.js`'teki ters kinematik aynen geçerli. Kalabalık da aynı işlevleri kullanır.
- **Etek ve kaban eteği** (`hero.js`, `etek`): önü öndeki, arkası gerideki bacağı izler; oturunca uyluğun üstüne serilir.
- **Oranlar:** baş %7 büyük, omuz gövdeye akıyor, kollar dururken daha kapalı, kadında bel daha doğal, kalçada hafif dolgunluk. Paça topuğun üstüne düşer.
- **Kural:** gövdeye sert bağlı kalması gereken eşya (çanta) grup 28 alır, yoksa bel bükülünce esner. Yeni alt giysi `pantolon` ile üretilmeli.
- **Denetim:** `G.film` öğelerine `l` (görünüm) ve `y:'b'` (alt beden yakın çekim) eklendi.

### Koşu döngüsü (26 Aralık 2026)

Kullanıcı koşuyu beğenmedi: dizler yukarı çekiliyor, kollar kalkıyordu. **İstenen: komik değil, düzgün ve doğal hareket.**

- **Neden:** havadaki ayak ters kinematikle kalçanın altından geçiriliyordu; ayak yükselince diz öne ve yukarı itiliyordu.
- **Çözüm** (`anim.js`, `yuru`): yerdeki bacak ters kinematikle, havadaki bacak eklem açılarıyla (`anah`) sürülür. Topuk arkada toplanır, uyluk öne savrulur, baldır yere uzanır. Adım uzadı, yerde kalma payı kısaldı, ayak gövdenin biraz gerisinden iter.
- **Kollar:** omuzdan sallanır, dirsek yaklaşık 70-80 derece; el kalçayla göğüs arasında kalır.
- Zıplamada kollar ve dizler daha alçak, Halay ve Tekno daha ölçülü. Kalabalığın koşusunda diz artık yere basarken değil havadayken bükülüyor (`people.js`).
- Kare başına en büyük sıçrama 5,6 m/sn'de .41'den .22 radyana indi.

## Gerçek hareket kayıtları (26 Aralık 2026)

İstenen: elle yazılan danslar çiğ duruyor, halay ve zeybek kalksın, genel ve düzgün danslar gelsin; tek daire, en önemli 10 hareket yeter.

- **Kaynak:** CMU hareket arşivi (mocap.cs.cmu.edu; NSF EIA-0196217). Araştırma ve ticari kullanım serbest, teşekkür notu isteniyor; not `src/mocap.js` başında ve `gelistirme.md`'de. BVH dosyaları github.com/Shriinivas/cmubvh'den. Ham dosyalar projede yok.
- **Neden ötekiler değil:** AIST++ oyunda kullanmak için ayrı lisans istiyor, Mixamo'nun ham dosyaları açık projeye konamaz, Quaternius'un ücretsiz paketinde dans doğrulanamadı.
- **`tools/mocap.py <bvh klasörü>`:** kaydı karakterin eklemlerine oturtur (kol ve bacak yönleri en küçük kareler), en temiz dönen aralığı kendi bulur, 30 kare/sn ve 16 bit olarak `src/mocap.js` yazar (45 KB). `numpy` ve `scipy` ister.
- **Kayıttan gelenler:** yürüme, koşma, el sallama, gülme ve danslar (aşağıda). Yürüme ile koşma aynı fazda, hıza göre aralarında kayar; adım boyu hıza göre açılır. Ters kinematikli eski yürüyüş kalktı.
- **Elle yazılı kalanlar:** alkış, evet, hayır, oturma, zıplama, bekleme hareketleri. Arşivin dizininde alkış ve baş sallama yok.
- **Duruş 40 yerine 48 sayı:** uyluğun burulması (`BL`, `BR`), kalçanın yana yatması (`YT`), öne arkaya kayma (`XX`) eklendi.
- **Tekerlek tek sayfa, 10 dilim.** Kalkanlar: halay, zeybek, robot, disko, tekno, hip-hop, dalga ve kalan tepkiler. Müzik akışındaki danslar da kayıttan oynar. Hareket numaraları değişti: odadaki herkes aynı sürümde olmalı.
- **Kalabalık değişmedi:** onların dansları hâlâ `people.js` içindeki formüllerle.

**Kayıt eklemek:** BVH'yi klasöre koy, `tools/mocap.py` sonundaki listeye aralığıyla yaz, çalıştır, `HAREKET` listesine `k:ad` olarak ekle.

### Techno, House, Hip-hop, Rahat dans (26 Aralık 2026)

İstenen: Salsa, Charleston, Twist ve Macarena kalksın, yerlerine techno, house ve hip-hop'a uyan normal danslar gelsin.

- **Arşivde bu adlarla dans yok**, dördü eldeki kayıtlardan kuruldu: Hip-hop `85_14`'ün ayak oyunu; Rahat dans `111_05`'in yana adımı; House `55_02`'nin kalça ve bacakları, kollar Rahat danstan; Techno `09_01` koşusunun ayak ve kolları, yerinde ve küçük adımla.
- **Sağ-sol döngü (`cift`):** parçanın sonu başının aynasına en çok benzeyen yer bulunur, parça ile aynası art arda oynar. Kısa kayıttan kusursuz dönen dans çıkar.
- **Ritim:** danslar müziğin vuruşuyla ilerler (`v`: döngü kaç vuruş), çöküş anı vuruşa oturur. Müzik değişip vuruş sıçrayınca duruş karışarak geçer (`S.vz`).
- **Denenip bırakılan:** Techno için `85_14`'ten kısa parça; neredeyse kıpırdamıyordu.
- **İleride gerçek house ve techno kaydı istenirse:** `exptech/g1-moves` (CC BY 4.0, dansçı Jasmine Coro; StepTouch, Shuffle, Party).

## Blender haritasıyla birleştirme, ilk parça (26 Aralık 2026)

İstenen: Blender'da yapılan kampüs oyuna parça parça girsin, eskisiyle karşılaştırılsın; NPC araçları ve bitkiler Blender'dan, ucuz üretilsin.

- **Açma kapama:** `src/world/yeni.js` içindeki `PARCA` (`yurt`, `arac`, `bitki`). Adrese `?harita=eski` eklenince hepsi kapanır, eski hâl görünür. Dosya inmezse oyun kendiliğinden eskisine döner.
- **Yurtlar ve lojmanlar (31 bina, `m/bina.z`, 187 KB):** geometri eski duvar ve cam örgülerine katılır; kapı ve vitrin oyukları, dokular, cam gölgelendiricisi ve çarpışma aynen çalışır. Yurt meydanındaki iki yurt zemin + 2 kat, altı tuğla üstü beyaz.
- **Zemin hâlâ eski:** binalar oyunun zeminine, köşelerdeki kot farkının ortancası kadar kaydırılarak oturur.
- **Tenteler alınmadı:** KÖPÜKLÜ ve PIAZZA tabelalarını örtüyordu. Pencere çerçeveleri de alınmadı, cam gölgelendiricisi zaten çiziyor.
- **Parçalar (`m/parca.z`, 45 KB, `parca.js`):** servis otobüsü, minibüs, kargo aracı, kamyonet, bisiklet, skuter, gül, lavanta, çiçek tarhı, çalı, süs otu. Golf arabası dosyada var, henüz yerleştirilmedi. Yakında 130-1050, uzakta 30-220 üçgen. Hangar'daki iki kutu otobüsün yerini yeni otobüsler aldı; otoparktaki araçların bir bölümü ve trafikteki her beş araçtan ikisi minibüs ya da kargo.
- **Trafikte yalnız görünüş değişir:** fizik ve çarpışma altındaki otomobilinkidir. 11 m'lik otobüs bu yüzden yalnız park hâlinde.
- **Park etmiş NPC araçları sabittir,** öbür park etmiş araçlar gibi itilmez.
- **Bitkiler** yaya yolu kenarındaki çime konur; yarış çizgisine 5 m'den yakın yere, ağaç dibine ve bina içine konmaz. Çarpışmaları yok.
- **Orman neden Blender'dan değil:** oyunda yaklaşık 14 bin ağaç zaten var. Eksik olan çiçek ve çalıydı.

Kare süresi, "Dengeli", 1600x900, beş noktanın ortalaması (eski / yeni): GTX 1050 Ti 9,4 / 9,6 ms; Intel UHD 630 34,1 / 35,9 ms. Intel tek ölçümdür; noktalar arasında -2 ile +6 ms oynuyor.

**Kaynaklar yalnız Batu'nun bilgisayarında:** `bina.z` ve `parca.z`, depoda olmayan `map rnd/oyuna_aktar.py` ve `map rnd/parcalar.py` ile üretilir. `bina.z` binaları `campus.json` sırasıyla tanır; sıra kayarsa `npm test` söyler.

### İkinci parça: SL, FASS, Rektörlük, SUNUM ve sütunlu çatılar (26 Aralık 2026)

- **Binalar (`akademik`):** SL ve Rektörlük 2 kat, revaklı ön cephe; FASS 2 kat ve üstünde şerit kat; Rektörlük'ün basamaklı piramit çatısı yerine geniş saçaklı kule; SUNUM'da camın altında taş kaide, geniş saçak ve doğuda çizgili kolonlu laboratuvar bloğu.
- **Üst geçitler kalktı (`gecit`):** Batu'nun bilgisi, fakülteler arasında geçit yok, yalnız çatı var. Oyundaki dört iki katlı geçidin yerine beş sütunlu çatı geldi; beşincisi FMAN ile Üniversite Merkezi arasında. Sütunların çarpışması var.
- **Tabela yüksekliği:** `bina.z` içinde `t` (korkuluk üstü). SUNUM tabelası camın altındaki taş kuşakta.
- **`Cam` malzemeli dik yüzler** oyunun cam örgüsüne gider, yansıma ve gece ışığı çalışır.
- Revakların altına girilememesi üçüncü parçada düzeldi.
- `bina.z` 305 KB (187 KB idi), 154 bin üçgen.

Kare süresi, `?harita=eski` / yeni, beş nokta: Intel UHD 630 36,4 / 37,8 ms (ikişer tur ortalaması). GTX 1050 Ti 12,1 / 11,8 ms, tek tur ve oynak.

### Üçüncü parça: FENS ve FMAN, içleriyle (26 Aralık 2026)

- **FENS:** zemin kat 3,2 m geride (`icerde`). Hol ve derslikler o kadar içeri kaydı, kapı iki sütunun tam ortasında (`t` 30,4 yerine 33,2). Eski beton giriş saçağı yalnız eski haritada çizilir.
- **FMAN 1099:** kapı 4,6 m kuzeyde (`t` 18,2). Eski yerinde salon, köşedeki 9 m'lik sundurmaya taşıyordu.
- **Borsa salonu:** eski 3. kat artık yok. Salon çatıdaki geri çekik katta (kot 30,6), dış hattan 6,1 m içeride.
- **Teras:** aynı köşede, çatı korkuluğu hizasında (31,3). Gerçekte teras yok; yeri yalnız oyuna giden kopyada açılır (`OYUN=1 python dis_cephe.py`), Blender modeli gerçekteki gibi kalır.
- **Revaklar:** akademik binalarda (`ic`, `ayak`) çarpışma hattı içerideki gerçek duvarda, sütunlar ayrı engel. SL, Rektörlük, FASS, FENS ve FMAN'da sütunların arkasından yürünür.
- **Plan ile çizim aynı kaynaktan:** `yeniBinalar()` bir kez yüklenir, odalar da ona bakar (`yeniBilgi`). `bina.z` inmezse odalar eski yerinde kurulur.
- **Bilinen eksik:** revakların zemini çim, gerçekte taş. Zemin adımında düzelecek.
- `bina.z` 398 KB.

Kare süresi, `?harita=eski` / yeni (bütün parçalar), FENS ve FMAN çevresinde beş nokta: Intel UHD 630 42,2 / 43,6 ms (tek tur). GTX 1050 Ti iki turda 20,7 / 23,7 ve 13,8 / 16,5 ms: ölçüm oynak, ama yeni hâl iki turda da yaklaşık 3 ms yavaş. Nedeni araştırılmadı.

### Dördüncü parça: Üniversite Merkezi ve kütüphane (26 Aralık 2026)

- **Kubbeler:** ikisinin de yeri uyduyla karşılaştırıldı. Eski haritada yemekhane kubbesi 7,7 m, kütüphaneninki 5,8 m kaymıştı.
- **Yemekhane:** salon gerçek kubbenin altında (`D0` 120,3 / -13,3; `planRooms` kaydırır) ve dıştaki kubbeye sığsın diye biraz basık. Ana kapı güneybatı kenarında, çelik saçağın altında; eski batı çıkması yalnız eski haritada çizilir. Starbucks geçidi o kadar uzadı.
- **Kütüphane:** içi kapıdan bakınca 2 kat (`zl`). Eski haritada 3; yeni çatıdan raflar taşıyordu. Güney kapısı iki ayağın ortasına oturur.
- **Kuzey kanat:** gerçekte kuzeybatı köşesinde sundurma var. Oyunda kapalı, çünkü arkasında dükkân duruyor.
- **Parça adı:** `merkez`.

**Yavaşlama araştırması:** aynı sayfada parçalar sırayla kapatılıp ölçüldü.

- NVIDIA'daki 3 ms tekrarlanmadı. Intel'de FENS ve FMAN önünde 2-4 ms gerçek, kaynağı duvarlar.
- Pencere denizliğinin altında kalıp görünmeyen yüzler atıldı: önceki 42 parça 175.930 yerine 162.542 üçgen.
- **Denendi, geri alındı:** bitişik duvarları birleştirmek (yaklaşık 900 üçgen azaldı, dosya 100 KB büyüdü) ve ince pervazları gölgeye çizmemek (110 bin üçgen azaldı, süre değişmedi).

Kare süresi, `?harita=eski` / yeni, altı nokta, iki tur: Intel UHD 630 35,6 ve 34,8 / 35,7 ve 35,7 ms. GTX 1050 Ti ölçümü kullanılamadı: bilgisayar başka işlerle meşguldü, aynı görüntü 15 ile 56 ms arasında oynadı.

### Beşinci parça: yaya GPS'i

- **Ne değişti:** yürürken GPS artık araba yollarını değil kaldırımları, yaya yollarını, geçitleri ve merdivenleri izler (`Nav.yuru`, `src/nav.js`). Arabada eskisi gibi. Ağ Blender haritasından gelir: `public/m/yaya.z`, 26 KB, açılıştan sonra iner; inmezse yaya da araba yollarını izler. `?harita=eski` eskisini gösterir.
- **Ölçüm:** ağın her parçası oyundaki duvarlara karşı iki yönde yürütüldü, takılan 43 parça çıkarıldı (3237 -> 3194). Batıdaki yurtlardan 78 hedefe tarif baştan sona yürütüldü, 76'sı takılmadan vardı. Rota hesabı 0,9 ms.
- **Bilinen eksik:** FASS ve stüdyo kapısında yol ağı kapıya kadar gelmiyor, son 5-15 m düz çizgi duvara değiyor. Opet, göl ve SU Tekel çevresinde yaya ağı yok, orada araba yolu çizilir.

### Altıncı parça: zemin, yaya yolları ve merdivenler

- **Yaya yolları yana yatmıyor.** Kotları Blender haritasından gelir (`data/raw/yaya-kot.json`, 87 KB) ve `tools/build-map.py` içindeki `yayaKot` araziye işler. Yaya yolunda ortalama yan eğim %4,8 -> %1,0, %6'yı aşan yerler %30 -> %2. Araba yollarının asfaltı ve yan eğimi aynı kaldı (%0,35).
- **Kaldırımlar:** halka yol oyunda uydudan ölçülüp kaydırılmıştı, Blender kaldırımı eski çizgide. Bu yüzden yalnız iki haritada örtüşen kaldırım noktaları kullanıldı; hepsi kullanılınca çim kaldırıma taşıyordu.
- **Bina çevresi:** akademik binalarda 4,5 m, yurtlarda 1,8 m taş yol. Revakların altı da taş.
- **Merdivenler:** kot farkı 45 cm'yi geçen 21 merdiven gerçek basamaklı (`basamaklar`, `landmarks.js`). Yaya basamağa basar, araç alttaki rampayı izler. Yemekhanenin önündeki büyük çimin üst ucu da 3 m'ye kadar indi, merdiven oradan çıkıyor.
- **Amfi:** 12 + 12 yerine 10 + 10 sıra (`AMP.rows`, sıra derinliği `AMP.s` 1,2 m).
- **Üretim:** `python tools/build-map.py`, sonra `python tools/build-mobile.py harita` ve `node tools/build-routes.mjs`. Değişiklikten önce üretici eski dosyaları bayt bayt aynı verdi, yani fark yalnız buradan geliyor.
- **`?harita=eski` zemini geri getirmez:** eski zemin için bir önceki commit'e bakılmalı.
- **Bilinen eksik:** araba GPS'i eski ağda (yollar zaten aynı). Halka yolda yaya GPS çizgisi kaldırımın 3-4 m yanından geçebilir.

### Yedinci parça: otoparklar, kafeler ve boşluklar

- **Otoparklar tek yüzey** (`otoparkKot`, `tools/build-map.py`): altıncı parça yaya yolu kotunu otoparkların içine de işlemişti, SL otoparkı kaymış görünüyordu. Kampüsteki her otopark artık kendi kotlarına oturan pürüzsüz bir yüzey; dışarıda 7 m içinde araziye karışır.
- **Kaldırım kotu geri alındı:** halka yolun göl kıyısında 4 m'ye varan çim tümsek yapıyordu, yan eğime kazancı ise çok azdı.
- **FASSHANE:** arka duvarı yamaçta havada kalıyor, altından haritanın altı görünüyordu. Duvar yamacın altına iner ve FASS'a bitişir; pergolanın altı taş.
- **Coffy** kütüphaneye bitişik (planı `build-map.py` içinde), içi de o kadar genişledi. Kütüphanenin önündeki üç taş bank içeride kaldığı için oyunda yok. **Subway ile Pizzabulls** arasındaki yarık duvarla kapandı.
- **Yaya GPS'i:** 78 hedefin 78'ine takılmadan yürünüyor (önce 76). Halka yolda çizgi oyunun kaldırımına oturdu; FASSHANE, stüdyo ve Küçükev kapılarına bağlantı eklendi.
- **Boşluk taraması:** kampüste ve göl çevresinde 1221 noktadan bakıldı. Bilerek açılan deliği buldu; kalan küçük işaretlerin en büyük altısına fotoğrafla bakıldı, görünen boşluk yok.
- **Kapsam:** okul dışına dokunulmadı.
