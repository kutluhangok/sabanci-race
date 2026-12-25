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
| Kaliteye anında geçiş | `core.js` `swapTextures`, `sky.js`, `main.js` `refresh` | Sayfa yenilenmez. Dosyalar arkada iner, dokular sırayla yerinde değişir |
| Paralel derleme | `main.js` `derle` | Masaüstünde de `compileAsync`, uzak gölge haritasından önce çalışır |
| Tabela dokuları | `core.js` `canvasTex` | Tuval `willReadFrequently:true` ile işlemcide çizilir. 330 tuvalin yüklenmesi yaklaşık 5 sn'den 1,4 sn'ye indi |
| Kalite önerisi | `src/advice.js`, `ui.js` `advice` | Menüde bir kez çıkan kutu: uygun kalite ve tümleşik kart uyarısı |

### Bilerek verilen kararlar

- Kalite "Dengeli" başlar ve kendiliğinden değişmez, yalnız öneri çıkar. Oyuncunun seçtiği ayar saklanır.
- Kalite değişince oyun baştan açılmaz, oyuncu yükleme ekranı görmez.
- `splat.png` masaüstünde hep asıl boydadır: zemin türünü belirlediği için sürüşü etkiler.

### Dikkat

- **Harita, doku ya da yol verisi değişince** `python3 tools/build-mobile.py` ve `node tools/build-routes.mjs` çalıştırılmalı. `map.z` için imza denetimi yok: unutulursa masaüstü de eski haritayı açar.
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

## Sırada (öneri, başlanmadı)

1. **Çizim yükü:** ağaçların yakın ayrıntı mesafesi ve üst üste binen yaprakları, festival kalabalığı (sahnede 4 milyondan fazla üçgen), düşük çözünürlükte çizip büyütme.
2. **`main.js`'i bölmek:** durum, girdi, kamera, yarış, serbest gezinti, çok oyunculu, garaj, kalite, döngü. Davranış değişmeden, parça parça. Çakışmaması için o sırada `main.js`'e başka iş girmemeli.
3. **Oynanış:** "Tekel seferi" rotasında yapay zekâ arabaları çok çarpışıyor (simülasyonda 80 temas, öbür rotalarda 2-19).
