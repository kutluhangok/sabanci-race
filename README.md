# Sabancı Race

Sabancı Üniversitesi Tuzla kampüsünde ve çevresinde geçen, tarayıcıda çalışan 3B araba oyunu. Harita 1,72 x 2,0 km: kampüsün bütün yolları, Üniversite Caddesi, Opet, orman yolları ve SU Tekel'e kadar mahalle, gerçek ölçülerle. Güneyde haritadan bağımsız iki uzun gidiş yolu daha var: McDonald's (yaklaşık 3,7 km) ve Akademi Gurme (yaklaşık 3,3 km).

Bu bir öğrenci projesidir, Sabancı Üniversitesi'nin ya da adı geçen markaların resmî ürünü değildir.

**Tarayıcıda oyna:** https://kutluhangok.github.io/sabanci-race/ (Wi‑Fi modu yalnızca oyunu kendi bilgisayarında çalıştırınca açılır)

## Modlar

- **Yarış:** 6 rota (1,3 - 4,1 km), 1/3/5/10 tur, rakipler Alper, Mete, Onat
- **Süreli:** rota ve araç başına rekor ve hayalet
- **Gezinti:** haritadaki her yol açık. F ile arabadan inip yürünür, binalara girilir. M ile tam ekran harita: tıklayınca hedef koyar, rota çizer, istersen hedefe ışınlar. 61 keşif noktası var, gizli olanlar bulunana kadar haritada görünmez. Araç sıkışırsa R ile yola döner, birkaç saniye gaz verip ilerleyemezse kendiliğinden kurtulur. Araç toprakta kirlenir, oto yıkamada E ile temizlenir. Okula girerken kapıda durup E ile kimlik gösterirsin, gündüz bazen, gece her girişte bagaj da kontrol edilir. Siyah güvenlik aracı arada sireni yanık ama sessiz tur atar. Birkaç dakikada bir güvenlik gelip Büyük Halısaha ya da SUCool'daki kalabalığı dağıtır, sonra herkes geri döner.
- **Wi‑Fi:** aynı ağda en çok 4 kişi birlikte gezer, yürür, yarışır. Duran bir arkadaşının arabasına F ile binilir, bir arabada en çok 4 kişi olur (aşağıya bak)

Araçlar: üç hayalî spor coupe ve on günlük araç (Peugeot 308 GT, BMW 320 ED, Chevrolet Kalos, Opel Corsa, Hyundai i20, Volkswagen Jetta, BYD Seal U, Nissan Qashqai, Suzuki Vitara, BMW 216i). Günlük bir araç seçince yarıştaki rakipler de ona denk araçlarla gelir. Zaman: gündüz, gün batımı, gece. Gece Gösteri Merkezi otoparkında Offtown After Party kurulur, festival sahnesine Tiësto çıkar.

Oyun ilk açılışta plaka sorar. Plaka menüden de değişir ve Wi‑Fi'da arkadaşların tarafından görülür.

## Kampüste neler var

Öğrenci Birliği, Offtown Festival (sahne arkasıyla) ve karavanları, Büyük Halısaha (Amerikan futbolu ve kadın flag futbol antrenmanı), Halısaha otoparkı partisi, açık amfitiyatro, çıkılabilen Kule, Starbucks, FASSHANE, Sokak 18, Tosun Terzioğlu Bahçesi, konteynerlerin yanındaki araba buluşması, Opet, güvenlik merkezi, Medline, göl balkonu ve gizli yerler. İçine girilebilen yerler: Bilgi Merkezi ve yemekhane (arabayla da), Gösteri Merkezi, spor merkezi, Starbucks, Küçükev, Piazza, Köpüklü, Subway, Pizza Bulls, FASSHANE, SU Tekel, SUSAM, Şok Market ve Akbank koridoru, Öğrenci Birliği DJ stüdyosu, B2 yurdunun ilk katı. Yemekhane ve Piazza'nın üst katına merdivenle çıkılır. Sokak 18'den arabayla geçilebilir.

Aynı anda tek müzik çalar: bir etkinliğin yanına varınca oranın müziği başlar, araç radyosu susar. Müzik çalan bir yerde yürürken E'ye basınca dans moduna girilir, yürüyünce çıkılır.

- **Göl:** güneydeki iskelede jetski var, E ile binilir (W gaz, A/D dönüş, Shift hızlı), kıyıya yanaşınca E ile inilir. Kıyıda kazlar gezer.
- **FENS:** giriş katına ve G062 sınıfına girilir. Kuantum mekaniği dersi E ile dinlenir, İngilizce altyazılıdır, boş sıralara oturulur. FMAN 1099'daki yapay zekâ paneli de aynı şekilde dinlenir.
- **Sabancı Motorsports:** SUCool'un yanındaki garaj. Arabayla girip E'ye basınca boya, şerit, jant, spoyler, süspansiyon, neon, motor ve lastik değişir. Seçimler araç başına saklanır ve Wi‑Fi'da arkadaşların tarafından görülür.
- **Bilgi Merkezi:** boş bir sandalyeye E ile oturup ders çalışılır.
- Kampüste adı olan 16 kedi var, E ile sevilir. Arada kuzeyden Sabiha Gökçen'e alçalan bir uçak geçer.

McDonald's, Akademi Gurme, Coffy, Medline (muayene), FMAN 1099 (IES paneli, koltuğa oturulur), hangarda Muzikus akustik gecesi ve Öğrenci Birliği içindeki RadyoSU DJ Stüdyosu'na girilir.

 Ağaçlar çarpınca kırılır, araç hafif yavaşlar. İnsanlar arabadan kaçar.

## Çalıştırma

```bash
npm start
```

İlk seferde önce `npm install` çalıştır (Node.js 22 veya üstü). Kampüs tarayıcıda kurulduğu için ilk açılış 1-2 dakika sürebilir. Oyun `http://localhost:5199` adresinde açılır. Chrome veya Safari'nin güncel sürümü gerekir.

Değişiklik yapmak istersen depoyu fork'la. Bu deponun `main` dalına yalnızca sahibi yazabilir.

Yayındaki siteyi güncellemek için (yalnızca depo sahibi): `npm run deploy`

## Wi‑Fi'da birlikte oynama

Oyun `npm start` ile açıkken menüden **Wi‑Fi** ve **Katıl**, sonra **Odayı Wi‑Fi'ya aç**. Ekranda dört harfli oda kodu ve adres çıkar. Terminalden açmak için:

```bash
npm run wifi
```

1. Menüde ya da terminalde `http://192.168.x.x:5200/#KODU` gibi bir adres yazar.
2. Aynı Wi‑Fi'daki arkadaşların bu adresi tarayıcıda açar, menüden **Wi‑Fi**'yi seçip **Katıl**'a basar. Kod sorulursa dört harfi yazar.
3. İlk giren kişi kurucudur. Esc ile menüyü açıp rota ve tur seçer, yarışı başlatır.

- macOS "gelen bağlantılara izin verilsin mi" diye sorarsa izin vermek gerekir.
- Sunucu açıkken aynı ağdaki herkes sayfayı açabilir, odaya yalnızca kodu bilen girer. Ctrl+C ile kapanır. İnternete açılmaz, yalnızca `dist/` klasörünü okur.
- eduroam gibi okul ağları cihazların birbirini görmesini engelleyebilir. O zaman telefon hotspot'u ya da ev Wi‑Fi'ı kullan.
- Kapı doluysa: `PORT=5300 npm run wifi`

## Kontroller

| Tuş | İşlev |
| --- | --- |
| W / S veya yukarı / aşağı ok | Gaz / fren ve geri vites |
| A / D veya sol / sağ ok | Direksiyon |
| Boşluk | El freni |
| V | Kamera: takip, kaput, tampon |
| C | Arkaya bak |
| R | Yola dön |
| F | Arabadan in, kendi arabana ya da arkadaşının arabasına bin (gezinti) |
| Yürürken | WASD yürü, fare bak, Shift koş, Boşluk zıpla, V birinci şahıs, 1-4 hareketler |
| M veya G | Harita (yarışta yalnızca bakmak için) |
| E | Etkileşim: alışveriş, kimlik, araba yıkama, garaj, jetski, ders, kediler, muayene, panel, DJ seti, dans, PlayStation, kule |
| T | Arabanı yanına getir (yürürken) |
| Q | Radyo kanalı, şarkı hemen değişir |
| Esc veya P | Duraklat, bütün tuşlar |
| N | Sesi aç / kapat |

Oyun kolu: sağ/sol tetik gaz ve fren, sol çubuk direksiyon, A el freni, B piste dön, Y kamera, Start duraklat.

## Müzik

Oyun kendi ürettiği müziklerle çalışır. Proje klasöründe `muzik/` varsa oradaki şarkıları çalar. Bu klasör telif nedeniyle depoda yoktur. Kendi şarkılarını eklemek için `muzik/liste.json` yaz:

```json
{"su": [{"f": "sarki.m4a", "n": "Sanatçı · Şarkı", "bpm": 120, "o": 0, "d": 150, "g": 1}]}
```

`f` dosya, `n` görünen ad, `o` ilk vuruşun saniyesi, `d` süre, `g` ses düzeyi. Anahtarlar `src/music.js` içindeki `STATIONS` listesindedir. Şarkılar yalnızca bu bilgisayarda çalınır, Wi‑Fi'dan katılanlara gönderilmez.

## Kod

- `src/main.js` oyun akışı, `src/ui.js` menü ve gösterge
- `src/nav.js` yol ağı, navigasyon, harita resmi
- `src/world/` kampüs: yol, arazi, binalar, ağaçlar, gökyüzü. Simge yapılar `landmarks.js` içinde
- `src/world/spots.js` kampüsteki özel yerler, `people.js` insanlar, `trees.js` ağaçlar ve kırılma, `src/walk.js` yürüme ve dans
- `src/world/interiors.js` bina içleri, `kiosks.js` SUCool ve Susimit, `src/walk.js` yürüme, `src/raid.js` güvenlik baskını ve devriye, `src/acts.js` E ile kullanılan yerler, `src/keys.js` tuş listesi
- `src/world/venues.js` McDonald's, Akademi Gurme, Coffy, Medline, FMAN 1099, Muzikus ve Öğrenci Birliği; `src/world/south.js` güney yolu (`tools/build-south.py` üretir)
- `src/music.js` radyo, etkinlik müzikleri ve geçişler
- `src/world/fens.js` FENS, `garage.js` Sabancı Motorsports, `animals.js` kediler ve kazlar; `src/lecture.js` ders ve panel, `src/tune.js` modifiye, `src/ski.js` jetski, `src/plane.js` uçak
- `src/net.js` çok oyunculu istemci, `tools/mp.mjs` aktarıcı, `server.mjs` yerel ağ sunucusu
- `src/car/` araç modeli, fizik, yapay zekâ. Görüntüsüz test: `node src/car/test-sim.mjs fizik`, rota için `node src/car/test-sim.mjs 0` (0-5)
- `tools/build-map.py` haritayı `data/raw` içindeki ham veriden üretir (`npm run map`)
- `tools/build-outer.py` harita sınırının dışındaki yol ve binaları üretir (`python3 tools/build-outer.py`), `src/world/outer.js` bunları çizer
- Adrese `?dev` eklenirse `window.G` ile test araçları açılır

## Neresi gerçek, neresi yaklaşık

- Yollar, bina oturumları, göl, sahalar ve otoparklar OpenStreetMap verisinden, gerçek konum ve ölçüyle.
- SU Tekel ve Bereket 2 çevresindeki binalar haritada eksik olduğu için uydu görünümünden ölçüldü. Mahalledeki 104 apartman temsilîdir.
- Cepheler sokak görünümüne bakılarak modellendi, birebir kopya değildir. Kat yükseklikleri çoğunlukla kat sayısından hesaplandı.
- Harita sınırının ötesindeki tepeler, yollar ve binalar yalnızca manzaradır. Yollar gerçek veriden, binaların çoğu temsilîdir.
- McDonald's ve Akademi Gurme'nin yeri ve yolları gerçek, binaların dışı ve içi tahminîdir. Coffy, Medline, FMAN 1099, Muzikus ve Öğrenci Birliği'nin içleri de öyle.
- FENS'in giriş katı, garajın içi, iskele ve jetski tahminîdir ya da oyun için eklendi. SU Tekel'in cephesi sokak görünümüne bakılarak çizildi, içi tahminîdir.
- Bina içleri: Bilgi Merkezi, yemekhane, Gösteri Merkezi ve spor merkezi okulun yayımladığı fotoğraflara bakılarak, diğer içler çoğunlukla tahminle çizildi. Menülerdeki ürün adları internetteki listelerden derlendi, güncel olmayabilir. Oda ölçüleri yaklaşıktır.

## Kaynaklar

- Harita: © OpenStreetMap katkıcıları, ODbL
- Yükseklik: EU-DEM, OpenTopoData üzerinden
- Dokular ve gökyüzü: Poly Haven, CC0
- Araç modelleri ve sesler kodla üretilir. On günlük aracın adı ve ana ölçüleri gerçektir, gövdeleri kendi çizimimizdir, logo yoktur.
- Ders sesi ve altyazısı: Allan Adams, 8.04 Quantum Physics I, Lecture 1, MIT OpenCourseWare, CC BY-NC-SA 4.0. Yaklaşık altı dakikalık bölümü kesildi. Ayrıntı `public/ders/LISANS.txt` içinde. MIT bu oyunu desteklemiş ya da onaylamış değildir.
- Google Street View yalnızca bakılarak referans alındı, hiçbir görüntüsü oyunda kullanılmadı.
