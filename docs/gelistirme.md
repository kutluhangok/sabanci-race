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
- **Çözünürlük oyun sürerken değişirse** `fit()` değil `sigdir()` çağrılır: tuvalin boyu değişince içi silinir, kareden sonra yapılırsa ekrana bir kare siyah gider (Safari, Firefox ve telefon).
- **Müzik takılırsa** (`src/ses/music.js`, `takili`) dansın vuruşu saatten sayılır ve parça saniyede bir yeniden denenir.
- **Karakter ekranı:** ana menüde Kişi, Kıyafet ve Aksesuar sekmeleri. Oyuncular ayrıntılı bir modelle çizilir (`src/world/hero.js`), kalabalık ucuz modelde kalır. Wi‑Fi'da arkadaşların da görür.
- **Animasyonlar:** oyuncunun hareketleri `src/karakter/anim.js` içinde. Yayayken G basılı tutulunca hareket tekerleği açılır; yiyecek sol tıkla lokma lokma yenir. Kampüste yürüyenler var, çevredekiler oyuncuya tepki verir (`batu-dev.md`, son bölüm).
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
| `src/ses/` | Ses kodu, seslerin listesi, motor sesi, müzik |
| `src/goruntu/` | Görüntü sonrası işlemler, ışık, duman, akıllı çözünürlük, çizim yükü, performans testi |
| `src/karakter/` | Karakter seçenekleri, oyuncu animasyonları, yürüyüş |
| `src/stil/` | Stil puanının kuralları, yerleri ve efekti |
| `src/css/` | Menü ve ekranların görünümü; mini oyunlarınki `src/oyun/` içinde |
| `src/` kökü | Birçok yerin kullandığı dosyalar: `core`, `device`, `ui`, `ayar`, `keys`, `touch`, `nav`, `net`, `para`, `canta`, `saat` gibi. Yeni dosya önce bir klasöre konur |
| `src/game/` | Oyun akışı: ortak durum (`state.js`), yarış, gezinti, kamera, girdi, kalite, Wi‑Fi, garaj |
| `src/car/` | Araç fiziği, modeli ve yapay zekâ sürücüsü |
| `src/car/girdi.js` | Oyuncunun direksiyonu: klavye, oyun kolu ve dokunmatiğin yumuşatılması (`raporlar/151-dengeli-surus.md`) |
| `src/car/physics.js` içinde `DENGE` | Yalnız oyuncunun arabasında yüksek hız dengesi: savrulmanın sönümü ve kayma yardımının eşiği (`raporlar/158-donus-dalgalanmasi.md`) |
| `src/car/arac-ici.js`, `src/car/direksiyon.js` | Direksiyon kamerasında araç içi; simidin tekerleği izlemesi. Yeni gövde `ICLI` listesine eklenir, ölçüleri gövdeden türer. Çerçeve gövdenin kendisidir: `uIc` açıkken `model.js` camları çizmez ([rapor](raporlar/149-arac-ici.md)) |
| `src/car/model.js` içinde `BODIES` | Araba gövdeleri; günlük arabalar gerçek ölçüden `mkBody` ile türer. Yüzleri `st` alanında, metre cinsinden çokgenlerdir: `g` ortadaki, `k` iki yandaki siyah parça, `l` far, `d` far çizgisi, `o` yuvarlak lamba (`oy` boyu), `r` stop, `rd` stop çizgisi, `c` krom, `lc` far camının parlaklığı, `pl` ön ve arka plakanın yüksekliği. Krom maskede kırmızı ile yeşilin birlikte olduğu yerdir ve yalnız `c` yazan gövdede açılır |
| `src/car/teker.js` | Hızlanınca jant kollarının yerine beliren bulanık disk. Ölçüleri `model.js` içindeki `wheelGeo` ile aynı tutulur |
| `src/car/temas.js` | Aracın altındaki yumuşak temas gölgesi (güneşinkinden ayrı). Ölçüleri gövdeden türer; yeni bir araç türü eklenirse buna da bağlanır |
| `src/car/park.js`, `src/car/hasar.js` | Park etmiş araçların itilmesi; görsel hasarın hesabı (çizimi `model.js` içinde) |
| `src/car/yikim.js`, `src/game/yikim.js` | Yıkılan eşyalar. İlki hesap: `TUR` tablosu her türün kaç jul ile koptuğunu ve kütlesini tutar, eşya kendi örneğiyle çizilir, ayaktayken maliyeti yoktur. İkincisi oyundaki karşılığı: ses, kıvılcım, sönen lamba, ağ iletisi (`yik`), yerine dönüş. Yeni eşya: `scene.userData.yikim.ekle({tur,x,y,z,a,P:[[örgü,sıra]],c:çarpışma})` |
| `src/world/` | Zemin, binalar, iç mekânlar, ağaçlar, insanlar, gökyüzü, özel noktalar |
| `src/tutanak.js`, `src/game/guvenlik.js`, `src/game/posta.js` | Güvenlik: kurallar (`Sinir` neye kızar, `Kovalama` ne zaman yakalar), oyuna bağlanması ve ekrandaki şerit, telefondaki Posta. Yeni suç: `SUC`'a adı, `CEZA`'ya tutarı, başlatan yerde `kovala('ad')`. Kovalayanın hızı `raid.js` içindeki `KOV` (`raporlar/187-guvenlik.md`) |
| `src/kayit.js` | Oyuncunun tek kaydı: okuma, yazma, eski kaydı taşıma ([aşağıda](#kayıt)) |
| `src/game/anamenu.js`, `src/game/anamenu-html.js` | Ana menü: dört mod, modların ilk ekranı ve oda ekranı; iskeleti. Öğenin hangi ekranlarda görüneceği `data-m`'de yazar. `opt.mode` eski değerleriyle kalır (`race`, `time`, `free`, `net`), oynanan mod `D.mod`'dadır (`yaris`, `hayat`, `sandbox`, `oda`) |
| `src/css/menu/`, `tools/kart.mjs` | Mod kartlarının görüntüleri ve onları oyundan çeken araç |
| `src/yukleme.js`, `src/css/yukleme.css`, `src/css/acilis/`, `tools/yukleme-filmi.mjs` | Yükleme ekranı, arkasındaki film ve filmi oyundan çeken araç. Açılış aşamalarının adı ya da süresi değişince `ASAMA` tablosu da değişir, yoksa çubuk takılır |
| `src/game/katalog.js` | Yarış kataloğu: haftanın yarışı ve rota kartları. Rota haritasını `ui.js` içindeki `rotaCiz` çizer |
| `src/kilit.js` | Yayında kapalı duran modlar: Kampüs hayatı derlenmiş sürümde kilitli, `npm start` ile açık. Kilit buradan kalkar |
| `src/destek.js`, `src/world/destek-pano.js` | Bağış bağlantısı ve kampüsteki üç pano. Bağlantı (`PAYPAL`) bir PayPal havuzu, 1 Mart 2027'de kapanır; o tarihten önce yenilenir. Boşken menüdeki düğme de panolar da görünmez. Başka bağlantı denemek için `npm start` ile `?dev&destek=https://example.com` |
| `src/game/modkayit.js` | Hangi modun kaydı açık: menü ekranına, oynanan moda ve odaya göre seçer. Serbest modun (`sandbox`) kendi havasını da o takar, çıkınca geri alır |
| `src/karakter/karakter.js` | Karakter seçenekleri ve kayıt biçimi |
| `src/game/foto.js`, `src/game/mesaj.js` | Telefonun kamerası ve galerisi; Bora, Tuna ve Selin'in mesajları ve teklifleri (kayıttaki kimlikleri mete, onat, alper) |
| `src/game/phone.js`, `src/para.js` | Oyun içi telefon; bakiye ve hesap hareketleri (para değiştiren her yer `islem()` kullanır) |
| `src/karakter/anim.js`, `src/game/teker.js` | Oyuncu animasyonları ve hareket tekerleği |
| `src/karakter/mocap.js`, `tools/mocap.py` | Yürüme, koşma ve dansların gerçek hareket kayıtları. Üretilen dosya, elle değiştirme. Veri mocap.cs.cmu.edu'dan (NSF EIA-0196217) |
| `src/world/yeni.js`, `public/m/bina.z` | Blender haritasından gelen binalar ve hangi parçaların açık olduğu (`PARCA`). `?harita=eski` hepsini kapatır |
| `public/m/bina/`, `tools/bina.mjs`, `tools/bina.py`, `tools/binalar.mjs` | Bina başına dosya, `bina.z` içindeki eski hâlin yerine geçer. `npm run bina <ad>` üretir, elle değiştirme ([blender/README.md](../blender/README.md)). Oyunda bilerek farklı duran yapının (FMAN) farkı `blender/oyun/` içinde. Klasörün listesini derleme çıkarır (`virtual:binalar`) |
| `src/world/agac.json`, `blender/agaclar.blend`, `tools/agac.py` | Ağaç modelleri. Blender'da elle düzelttiysen `blender -b --python tools/agac.py -- aktar`; `aktar` yazmazsan modeller baştan kurulur ve elle yapılan iş silinir |
| `src/world/perde.js` | Binaların arkasında kalan ağaçları bulur, onlar çizilmez. Yeni bina kendiliğinden girer, revakın altı açık sayılır |
| `src/world/bina-oku.js` | Bina dosyasının biçimi ve malzeme tablosu: oyun, aktarma ve test aynı kodu kullanır |
| `src/world/interiors.js`, `src/world/ic/` | İçine girilen binalar. Her mekân `ic/` içinde kendi dosyasındadır: `plan(m,G,T)` binalar çizilmeden önce zemini ve kapıyı ayırır, `insa(E,rooms,K)` içini kurar. `uc-` Üniversite Merkezi, `hangar-` hangar demektir. `ortak.js` malzeme, bina kenarı ve odayı ören `RB`; `esya.js` masa, tezgâh, pano ve dükkân kabuğu; `bagimsiz.js` güney yolundaki dükkânların dış kabuğu. Yeni mekân: dosyayı ekle, `interiors.js`'teki iki listeye yaz. İnşa sırasını değiştirme: mekânlar tek rastgele diziyi paylaşır, sonrakilerin insanları ve eşyaları kayar |
| `src/world/ic/fman.js` | FMAN'ın dört katı, avlusu, merdivenleri ve kazılan zemini. Ölçüler binanın kendi eksenlerinde (u doğu, v kuzey), kotlar mutlak. Çok katlı oda için: `icinde(x,y,h)` kişinin hangi katta olduğunu, `gor(x,y,h)` katın ne zaman çizileceğini söyler; engellere `y0,y1` verilmezse bütün katlara işler |
| `src/saat.js`, `src/game/zaman.js` | Oyun saati: geçiş saatleri (`GECIS`), günün uzunluğu (`GUN`), yerlerin saate göre doluluğu (`YOGUN`); saatin göğü sürmesi. Hangi oda ve alanın hangi yere sayıldığı `src/world/people.js`'te (`ODA`, `ACIK`) |
| `src/world/sky.js`, `src/world/gok.js`, `src/world/gokisci.js` | Gökyüzü, güneş, ortam ışığı ve uzak gölge; göklerin renk ayarları ve dosya açma; o işi oyunu dondurmadan arka planda yapan işçi. Gök adını (`opt.sky`) değil, geçişte de doğru olan `w.sky.K` değerlerini kullan |
| `src/world/parca.js`, `public/m/parca.z` | Blender'da üretilen NPC araçları, bisiklet, skuter, çiçek ve çalılar: kopyalanarak çizilir, uzakta sadeleşir |
| `src/world/lamba.js` | Gece ışığı ve yol boyu: sokak ve yaya yolu lambaları, otopark direkleri, kapı önleri, bank ve çöp kutuları. Işık yüklenirken tek haritaya işlenir, malzemeler onu `src/core.js` içindeki `LAMBA` ile okur |
| `src/world/cam-zemin.js` | Üniversite Merkezi'nin üst meydanında, pergolanın altındaki cam tuğla döşeme ve mazgal. Yalnız kaplama: yürünen kot haritadan gelir |
| `src/world/gobek.js` | Rektörlük'ün önündeki göbek: zemini, çiti, çiçeği, çimi ve ezilmeleri. Adanın yüzey türlerini arazi örülmeden önce kendisi yazar (`gobekZemin`), `map.bin`'deki kaldırım halkası çizilmez. Bitkilerin eğimi işlemcide, çimin izi küçük bir dokuda tutulur |
| `src/world/durus.js` | Duruş ve kişi bayrağı sabitleri, hiçbir dosyayı içe aktarmaz. Yeni duruş 32'den devam eder ve `YEDEK`'e en yakın eski duruşu yazılır; kendisi `src/karakter/anim.js`'teki `DURUS` tablosuna eklenir. Unutulursa `npm test` geçmez |
| `src/world/arda.js` | Şu an oyunda değil, sonraki sürümde `ic/uc-ogrenci-birligi.js` içinden çağrılacak. Öğrenci Birliği'ndeki Arda: görünüşü, yaslanma duruşu, sözleri. Ayrıntılı modelle duran NPC örneği: `crowd.avatar` ile eklenir, `giydir` ile giydirilir, elindekini `p.esya` işlevi yalnız onun örgüsüne ekler (grup 28) |
| `src/game/bakis.js` | Arabadayken etrafa bakma: sağ tuşla sürükleme, dokunmatikte sağ tarafı kaydırma |
| `src/game/sohbet.js` | Birlikte oynayanların sohbeti: Enter ile yazma, Sohbet uygulamasının listesi |
| `public/hata.js` | Hata ekranı (derlenmez, import etmez) |
| `src/eleme.js` | Eleme yarışının hesabı: kapıların yeri ve kimin elendiği. Oyundaki uygulaması `src/game/race.js` içinde |
| `src/hata/`, `tools/hatalar.mjs`, `hatalar/` | Oyun içi hata bildirme (K): düğme ve ekran görüntüsü, dosyaya yazan taraf, kayıtlar ([hatalar/README.md](../hatalar/README.md)). Yalnız geliştirme sunucusu sayfaya ekler, oyunun kodu bunları import etmez; kutu açıkken döngüyü `D.dur` durdurur |
| `src/hafta.js`, `src/game/hafta.js` | Haftanın yarışı: tarihten seçim ve ödül hesabı; menü kartı ve sonuç |
| `src/stil/stil.js`, `src/stil/stil-yer.js`, `src/stil/stil-efekt.js`, `src/game/stil.js` | Stil puanı: kurallar ve zincir; drift bölgeleri ile hız kameralarının yerleri; halka, taneler, yazı ve yol işaretleri; oyuna bağlantısı ve kaydı |
| `src/stil/kayma.js` | Drift ölçüsü: süreli drift görevi ve stil puanı aynı hesabı kullanır |
| `src/game/telefonum.js`, `public/duvar/` | Telefonum uygulaması: duvar kağıdı, bildirim ve zil sesi seçimi; hazır resimler |
| `src/world/garaj-yer.js` | Garajın yeri, ölçüleri ve modifiye kamerasının duvara girmeden gidebileceği uzaklık (`garUzak`). Çizimi `garage.js`'te. Rafların ya da duvarın yeri değişirse buradaki sınırlar da değişir |
| `src/world/kiyi.js` | Göl kıyısı: kayalar, çakıl bandı, kamış, nilüfer |
| `src/world/kale.js` | Kaleler: direkler, taşıyıcılar, file; top girince filenin şişmesi (`fileVur`) |
| `src/ses/sesler.js`, `src/ses/motor-ses.js` | Kısa seslerin tek listesi ([sesler.md](sesler.md)); motor ve lastik sesinin üretimi |
| `src/rehber.js`, `src/game/rehber.js` | İlk iki dakikanın adımları ve bir kez çıkan ipuçları; ekranı ve ölçümü |
| `src/game/korna.js` | Korna: kim çalıyor, trafiğin karşılığı (sesi `src/ses/audio.js` içinde) |
| `public/radyosu/`, `tools/radyosu.mjs` | RadyoSU 102.4'ün anons ve program kayıtları; kayıt ekleme aracı |
| `src/denge.js`, `src/galeri.js`, `src/parca.js`, `src/game/galeri.js`, `tools/denge.mjs` | Bütün fiyat ve ödüller; araba kilidi ve satın alma; garajdaki parçaların fiyatı ve kimde olduğu (yeni seçenek `src/car/tune.js` ile `PARCA` tablosuna birlikte eklenir); menü ve garajdaki ekranı; kaç dakikada ne alınır (`raporlar/13-ekonomi.md`). Para kazandıran yeni bir şey `kazan()` ile öder, tekrar payı orada düşer |
| `src/kesif.js`, `src/game/kesif.js` | Serbest moddaki kampüs turu: 19 durak, dört unvan, davet ve cevap yazıları; telefona gelişi, yol tarifi, kutlaması. Yeni durak yalnız `HALKA` tablosuna yazılır |
| `src/neler.js`, `src/game/neler.js` | Telefondaki Neler var: yapılabilecekler dört grupta (mini oyun, iş, yarış ve sürüş, gezi). Yeni mini oyun `DERS`'ten kendiliğinden gelir, iş ya da yarışsa `SINIF`'a da yazılır |
| `src/karakter/binek.js`, `src/karakter/binek-durus.js`, `src/world/binek-model.js`, `src/game/binek.js` | Bisiklet ve kaykay: sürüş hesabı ve hız tablosu `TUR`; duruşlar ve ortak ölçüler `BIS`; örgü; duraklar `DURAK`, binip inme ve çizim. Sürerken oyuncu yaya sayılır (`foot.on`), `foot.bk` bindiği araçtır. Arkadaşın aracı ağdan gelen duruştan (33-35) çizilir, ayrı ileti yoktur |
| `src/odam.js`, `src/game/odam.js`, `src/world/ic/oda-esya.js` | Yurt odasına (B2, 004) alınan eşyalar: liste ve kayıt; telefondaki Odam uygulaması; çizimi. Yeni eşya üç yere yazılır: `src/denge.js` `ODA`, `src/odam.js` `ESYA`, `oda-esya.js` içinde `yap('kimlik',…)`; eksiği `npm test` söyler. Odanın açılıp kapanan parçası `RB.parca()` ile örülür |
| `src/oyun/skor-yaris.js`, `src/oyun/yer-mac.js` | Odadakilerle aynı mini oyun: lobi, ortak tohum, yan yana skorlar; Yer kapma'nın ekransız kuralları (`raporlar/125-arkadasa-karsi.md`) |
| `src/lig.js`, `src/game/lig.js`, `tools/lig.mjs`, `tools/depo.mjs`, `tools/istek.mjs` | Fakülteler ligi: kurallar, katalogdaki kart, sunucu; sunucunun kalıcı kaydı ve istek denetimi (`raporlar/55-sunucu-lig.md`) |
| `src/canta.js`, `src/game/bag.js` | Eşyalar, fiyatlar, etkiler; çanta ve dükkân ekranı |
| `src/net.js`, `src/game/multi.js`, `tools/mp.mjs`, `tools/tunel.mjs`, `tools/oda.mjs` | Birlikte oyun: bağlantı, öbür oyuncular, tek odanın mantığı, odayı internete açan tünel, çok odalı sunucu. Oyuncunun durumu `net.js`'teki sıralı dizidir: alanın yeri ve anlamı değişmez, yenisi sona eklenir, yoksa eski sürümle aynı odada oynanamaz. Çarptığın arkadaşın arabası, kendi ekranındaki yanıt sana dönene kadar senin ekranında itilmiş gibi yürür (`itilir`, `itilmis`) |
| `src/gorev/` | Görev motoru, görevler, günün görevleri (`gunluk.js`), süreli kısa işler (kuryelik, derse yetişme, drift, kaz) ve oyuna bağlantısı ([gorevler.md](gorevler.md)) |
| `src/oyun/` | Mini oyunlar, sınav, dinlenen dersler ve transkript |
| `src/world/spor.js` | Spor Merkezi'ndeki potalar ve ağırlıklar, Fasshane'deki tavla masası ([salon-oyunlari.md](salon-oyunlari.md)) |
| `src/oyun/kaynak*.js`, `src/world/kaynak-esya.js` | Kampüse saklanan videolar ve yazılar ([kaynaklar.md](kaynaklar.md)) |
| `src/oyun/panel.js`, `src/oyun/drip.js`, `src/oyun/manti.js`, `src/oyun/ip.js`, `src/oyun/dogrula.js` | IES paneli, SuModa drip check, SuGastro mantısı, SuCourse doğrulama kodu ([kulupler.md](kulupler.md)) |
| `src/world/kulupler.js`, `cospace.js`, `tunel.js`, `zipline.js`, `yapi.js` | Kulüp köşeleri, CoSpace, yeraltı tüneli, zipline, ortak yardımcılar ([kulupler.md](kulupler.md)) |
| `src/ui.js`, `src/touch.js` | Menü ve göstergeler, dokunmatik kontroller |
| `src/goruntu/isik.js` | Işık efektleri: köşe gölgesi, güneş hüzmesi, lens çizgisi, gölde ve ıslak yolda yansıma. Yansıyan malzeme bunu alfa kanalıyla söyler (`raporlar/29-isik-ve-su.md`) |
| `src/goruntu/ayna.js` | Suda düzlemsel yansıma (Dengeli ve Yüksek): her karede en çok yer kaplayan tek su için sahne aynalanmış kameradan yeniden çizilir (`raporlar/170-yansima.md`) |
| `src/goruntu/parcacik.js`, `src/goruntu/parcacik-kural.js`, `src/game/parcaciklar.js` | Arabadan çıkan duman, toz, su, ot, yaprak ve kıvılcım: çizimi, neyin ne kadar çıkacağı ve sürüşe bağlanması (`raporlar/164-parcaciklar.md`) |
| `src/goruntu/post.js`, `src/goruntu/dynres.js`, `src/goruntu/perf.js` | Görüntü sonrası işlemler ve bütün oyunun ortak renk ayarı (`renk()`), akıllı çözünürlük, performans testi. Gölgelerin mavisi `src/world/gok.js`'te (`ort`) (`raporlar/129-isik.md`) |
| `tools/`, `data/`, `public/` | Haritayı ve dosyaları üretenler, ham veri, oyunun yüklediği dosyalar |

**Kurallar**

- `src/game/state.js` öbür `game/` dosyalarını import etmez. Oyunun durumu `S`, birden çok dosyanın değiştirdiği değerler `D` nesnesindedir (`D.paused`, `D.time`, `D.music`).
- `game/` dosyaları birbirini döngüsel import eder: başka dosyanın sabitini en üst düzeyde değil, fonksiyon içinde kullan.
- Haritada `x` doğu, `y` kuzeydir; sahnede `z = -y` olur.
- `PHONE` yalnızca cihazı anlatır. Dosya boyu ayrıdır: `FILES.small` (Hızlı ve telefon), `FILES.orta` (Dengeli).
- Dokular ve gökler elle değiştirilmez, `tools/boya.py` üretir; üç kalitenin boyu tek asıldan çıkar. Göğün kaynağı depoda yok, önce `python tools/fetch-assets.py`. Yeni doku eklerken rengini GDD'deki paletten al.
- Harita ya da yol verisi değişince `python3 tools/build-mobile.py` ve `node tools/build-routes.mjs` çalıştır. Masaüstü de sıkıştırılmış haritayı açar.
- `tools/build-map.py` başka bilgisayarda aynı sonucu vermez: yükseklikler aynı kalır ama 80 kadar yerde zemin çizgisi birkaç piksel, bir binanın köşe sayısı da oynar. Küçük bir değişiklikte aynı bilgisayarda önce ve sonra üretip yalnız aradaki farkı depodaki dosyalara işle (örnek: `docs/raporlar/65-coffy.md`).
- Bir binanın çevresindeki zemini düzeltmek için `build-map.py` içindeki `zemOrt`'u kullan: ölçülen çizgilere kot verirsin, arası yumuşak dolar, yol, otopark ve komşu bina yerinde kalır (örnek: `yurtKot`, `rekKot`, `slKot`). Yana yatan yaya yolunu `yolDuz` içindeki `enineDuz` düzler, `npm test` %20'den çok yatanı yakalar.
- Zemin sırası alttan üste çim, toprak, taş, kaldırım, asfalt. Yükseklik için tek kaynak `ground.js` içindeki `kotKur`/`kt`; kaplamaya elle yükseklik ekleme, `surface()` ile çizim ayrışır.
- Karakterde yeni satır ve yeni seçenek hep sona eklenir, yoksa eski kayıtlar kayar. Eklerken `G.kadro` ile bak (ayrıntı `batu-dev.md`, 4. aşama).
- `main`'den birleştirirken `main.js`'e eklenmiş satırları ilgili `src/game/` dosyasına taşı.

## Kayıt

Para, karakter, ilerleme, ayarlar ve rekorlar tarayıcıda tek metindedir: `sr_kayit`. Yalnız `src/kayit.js` okur ve yazar; kod `store.get('atm',0)` ve `store.set('atm',b)` kullanır.

```json
{"v":2,"b":{"ayar":{},"oyuncu":{"ad":"","plaka":""},
 "hayat.para":{"bakiye":1860},"hayat.ilerleme":{"transkript":{}},"hayat.parca":{"sahmeran":""},
 "yaris.para":{},"yaris.rekor":{"rota_araç":71.5},"mini.ilerleme":{},"sandbox.ilerleme":{},"oda-abc123def456.para":{}}}
```

- **Modlar:** para, ilerleme, parça, hasar, kir, rekor ve iz her modda ayrıdır (`MODLU`); ayarlar ve oyuncu ortaktır. Kod yine `store.get('atm',0)` der, hangi modun okunacağını `store.mod()` seçer ve bunu yalnız `src/game/modkayit.js` çağırır. İlerlemeyi bellekte tutan dosya `store.modda(f)` ile mod değişince yeniden okur, yoksa bir modun ilerlemesi ötekine yazılır.
- **Oda:** odada Kampüs hayatı seçiliyse kayıt `oda-<kimlik>` altındadır. Kimlik kurucunun kalıcı `odaKim`'idir, çünkü oda kodu her seferinde değişir; `hi` ve `list` iletilerinde `o` alanıyla gelir.
- **`v`** biçimin sürümü. Sürüm 1'in metni ilk çeviride `sr_kayit_v1`'e kopyalanır. Bir anahtarın yeri ya da anlamı değişirse `SURUM` artar ve `GOC`'a eski biçimi çeviren işlev eklenir. Yeni anahtar eklemek sürüm değiştirmez.
- **Yeni anahtar:** `YERLER` tablosuna kayıttaki adı ve türüyle eklenir. Araç ya da rota başına tutulanlar `ONEKLER`'dedir. Tabloda olmayan anahtar `diger` bölümüne yazılır ve `npm test` hata verir.
- **Bozulursa:** türü tutmayan değer yok sayılır. Kayıt hiç açılmazsa son açılıştaki yedek (`sr_kayit_yedek`), o da yoksa eski anahtarlar okunur; bozuk metin `sr_kayit_bozuk`'ta kalır.
- **Yer kalmazsa** önce yedek, sonra en büyük tur hayaleti silinir. Yine yazılamazsa oyun bellekteki kayıtla sürer ve oyuncuya bir kez söyler.
- **İki sekme** birbirinin yazdığını silmez, yalnız kendi değiştirdiği anahtarları yazar.
- **Kaldığın yer** (`devam`): araba, yaya yeri ve katı, saat, hedef ve süren iş. `src/game/devam.js` tek başına Kampüs hayatı'nda üç saniyede bir, iş ilerleyince, menüye dönünce ve sayfa kapanırken yazar; Sandbox'ta, yarışta ve odada yazmaz. Biçimi ve denetimi `src/devam.js`'te. Yeni bir iş türü saklanacaksa `Gorev.sakla` ve `Gorev.yukle`'ye eklenir.
- **Testler:** `npm test` modülü tek başına dener. `npm run test:acilis` oyunu tarayıcıda eski, bozuk, boş ve dolu kayıtla açar. `SURUM` artınca eski sürümün kaydı da `tools/acilis.mjs`'teki `kayitlar` listesine eklenir.
- **Ayrı duranlar:** tur hayaletleri (`sr_ghost_...`, büyük ve yeniden yapılabilir) ve fotoğraflar (IndexedDB `sr_foto`).
- **Eski `sr_atm` gibi anahtarlar** ilk açılışta taşınır, silinmez; oyun artık onlara yazmaz.

## Göndermeden önce

```bash
npm run build
```

```bash
npm test
```

Görüntüyü etkileyen işte adrese `?dev&perf` ekleyip önce ve sonra ölç. `?dev` konsola `window.G` yardımcılarını açar, `?mobil` telefon düzenini bilgisayarda gösterir. Kazanç getirmeyen performans değişikliği geri alınır.

Dallar, görevler ve raporların yeri: [PROJE.md](../PROJE.md).
