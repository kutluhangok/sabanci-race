# Karar defteri

Görev planında yazmayan her karar buraya girer. Yeni kayıt **en alta** eklenir, eskisi silinmez; fikir değişirse yeni kayıt açılıp eskisine değinilir. Birleştirirken çakışırsa iki kayıt da kalır.

```
## YYYY-AA-GG · Kısa başlık
- **Kim:** kararı veren (Claude önerdiyse "Claude, onaylayan ...", kimse onaylamadıysa "Claude, onaysız")
- **Karar:** ne yapıyoruz
- **Neden:** hangi seçenek neden elendi
- **Etkisi:** görev no, dosya ya da alan
```

## 2026-12-26 · Ortak dal `development`
- **Kim:** Batu
- **Karar:** Herkesin işi `development`'ta birleşir, `main`'e yalnızca orada düzgün çalışan sürüm geçer. `development`, `batu-dev`'in son hâlinden açıldı.
- **Neden:** Dört kişi ayrı dallardan doğrudan `main`'e gidince aynı iş iki kez yapılıyor ve çakışıyordu.
- **Etkisi:** `PROJE.md`

## 2026-12-26 · PR var, onay şartı yok
- **Kim:** Batu
- **Karar:** `development`'a PR ile girilir, testler yeşilse sahibi birleştirir. `main`'e geçişi Batu ya da Kutlu onaylar.
- **Neden:** Zorunlu onay küçük ekipte işi bekletir, doğrudan commit ise bozuk sürümü herkese bulaştırır.
- **Etkisi:** `PROJE.md`

## 2026-12-26 · Görevler GitHub panosunda, şimdilik atamasız
- **Kim:** Batu
- **Karar:** Görev durumu yalnızca panoda durur: Todo, In progress, Waiting for review, Done. Görevler sahipsiz açılır.
- **Neden:** Tek dosyalık görev listesi her birleştirmede çakışırdı.
- **Etkisi:** bütün görevler

## 2026-12-26 · Kayıt önce yerel, hesap sonra
- **Kim:** Batu
- **Karar:** Önce tarayıcıda tek ve düzenli kayıt kurulur. Hesap ve bulut bunun üstüne sonra gelir.
- **Neden:** Baştan bulut; sunucu, veritabanı ve kişisel veri sorumluluğu getirir.
- **Etkisi:** K1-K4

## 2026-12-26 · Arabalar kilitli başlar
- **Kim:** Batu
- **Karar:** Oyuncu 2-3 arabayla başlar, kalanını kazandığı parayla alır. Parça, boya ve kıyafet de paralı olur.
- **Neden:** Para bugün yalnızca yiyeceğe gidiyor, kazanmanın anlamı yok.
- **Etkisi:** E1-E5

## 2026-12-26 · Hikâye ve yan görev birlikte
- **Kim:** Batu
- **Karar:** Kayıttan mezuniyete giden bir ana hat, yanında yan ve günlük görevler. Görev karakterleri sonra konuşulacak, sistem hiçbir karakter adına bağlı yazılmaz.
- **Neden:** Yalnızca yan görev uzun vadeli hedef vermez, yalnızca hikâye bitince tekrar oynatmaz.
- **Etkisi:** G1-G6

## 2026-12-26 · Çevrede öncelik dış görünüm ve iç mekânlar
- **Kim:** Batu
- **Karar:** Yaşayan kampüs ve mevsimler sonraya kaldı.
- **Neden:** Süren Blender harita işinin devamı.
- **Etkisi:** D1-D4, M1-M4

## 2026-12-26 · FMAN'ın içi kat planlarına göre, M1 beklenmeden
- **Kim:** Batu
- **Karar:** FMAN'ın içi, gerçek kat planı fotoğraflarına bakılarak dört katıyla (-1, zemin, 1, 2) baştan yapıldı. Plan birebir izlenmez, genel hatlar tutar. Plan fotoğrafları depoya girmez.
- **Neden:** Onay görev düzeninden önce verilmişti; `fman.js` zaten ayrı dosya olduğu için M1'in bölmesini beklemesi gerekmiyor.
- **Etkisi:** #31, `src/world/fman.js`

## 2026-12-26 · FMAN'da planda olmayan seçimler
- **Kim:** Claude, onaysız (ilk üçü Batu'ya önceden söylendi)
- **Karar:** Birbirinin aynı oda kapıları kapalı durur, her türden birkaçına girilir. IES paneli gerçek oditoryuma (1110), ACC 201 zemin kattaki derslik G013'e taşındı; 1099 lobidir. Borsa salonu ve teras gerçekte yok, gizli yer olarak 2. katta kaldı. Üst katın dış duvarı avlu tarafında 4,5 m dışa alındı, sekizgen salon çatıda görünür oldu. Batı kapısının önüne düşen çatılı yol sütunu kaldırıldı.
- **Neden:** Bütün odaları açmak yavaşlatır. Eski üst kat 7 m genişlikteydi, iki yanı odalı koridor sığmıyordu.
- **Etkisi:** #31, `public/m/bina.z`

## 2026-12-26 · FMAN çevresinde zemin kapı kotlarına düzlendi
- **Kim:** Claude, onaysız
- **Karar:** Batı kapılarının önü 22,0, doğu kapısının önü 26,2 kotuna getirildi, çevreye 9-13 m'de karışır. Avlu kazıldı, güneydoğuya iniş merdiveni kondu. Harita dosyaları bu yüzden değişti.
- **Neden:** Yükseklik verisi 25 m aralıklı, setleri yumuşatıyor; güney girişi yaklaşık 4 m toprak altında kalıyordu.
- **Etkisi:** #31, `tools/build-map.py` (`fmanKot`), `public/map.bin`, `public/m/map.z`

## 2026-12-26 · FMAN'ın güneyi istinat duvarı değil, düz çim
- **Kim:** Batu
- **Karar:** Güney revakının önü çimin ortasına kadar düz (22,0). Doğu ucunda çim yamaçla Üniversite Merkezi'nin önüne çıkar, yamaçta merdiven var.
- **Neden:** Gerçekte orada duvar yok; Street View (Mayıs 2014) de böyle gösteriyor. Merdivenin yeri ve eğimi fotoğraftan tahmin.
- **Etkisi:** #31, `fmanKot`, `src/world/fman.js`, harita dosyaları

## 2026-12-26 · Oditoryumda seyirci yok
- **Kim:** Batu
- **Karar:** 1110'daki seyirci kalabalığı kaldırıldı, yalnız sahnedeki konuşmacılar kaldı. Koltuklara oturulabilir. Dersliklerdeki doluluk da azaltıldı (Claude).
- **Neden:** Kalabalık oyunu kastırıyordu.
- **Etkisi:** #31, `src/world/fman.js`
## 2026-12-26 · Işınlanınca araba yerinde kalır
- **Kim:** Batu
- **Karar:** Yayayken ışınlanan oyuncu seçtiği noktaya yaya gider, araba yerinde durur. Arabadayken arabayla gider.
- **Neden:** Bugün yayayken de arabaya konuyor.
- **Etkisi:** Z1

## 2026-12-26 · Doğma yeri ve biçimi seçilir
- **Kim:** Batu
- **Karar:** Oyuncu yeri ve yaya mı arabalı mı başlayacağını seçer, son seçim hatırlanır.
- **Neden:** Hep yaya başlatmak ya da haritadan nokta seçmek yerine tercih edildi.
- **Etkisi:** Z2

## 2026-12-26 · Bir gün 30 dakika, kesintisiz
- **Kim:** Batu
- **Karar:** Akşam, gece ve sabah ekran kararmadan birbirine akar.
- **Neden:** Bugün 24 dakika ve gök değişirken ekran kararıyor.
- **Etkisi:** Z3

## 2026-12-26 · Admin menüsü odayı kuranındır
- **Kim:** Batu
- **Karar:** Oyuncu atma, saat ve hava, yanına çağırma, yarış başlatma.
- **Neden:** Ekip için ayrı menü şimdi istenmedi.
- **Etkisi:** B2

## 2026-12-26 · Yaşayan kampüs öne alındı
- **Kim:** Batu
- **Karar:** Saate göre kalabalık ve konuşulan NPC'ler görev oldu. Servisler ve etkinlikler seçilmedi.
- **Neden:** "Çevrede öncelik" kararındaki "yaşayan kampüs sonraya kaldı" kısmının yerine geçer.
- **Etkisi:** C6, C7

## 2026-12-26 · Araba modellerinde yöntem sahibinin
- **Kim:** Batu
- **Karar:** Görevi alan, modeli kendisi yapar ya da kullanımı serbest hazır model seçer; lisansı ve nedeni buraya yazar.
- **Neden:** Yol baştan kapatılmadı.
- **Etkisi:** Y2

## 2026-12-26 · Dış sunucu ve sesli konuşma ileride
- **Kim:** Batu
- **Karar:** Şimdi başlanmaz, ne çalışacağı ve nerede çalışacağı sırası gelince kararlaştırılır.
- **Neden:** Karar için erken.
- **Etkisi:** B3, B4

## 2026-12-26 · Işınlanmada durulamayan yerler
- **Kim:** Claude, onaysız
- **Karar:** Seçilen nokta su, duvar ya da içine girilmeyen bina ise oyuncu en yakın uygun yere iner, 4 metreden fazla kayarsa ekranda yazar. Arkadaşının arabasındaki yolcu arabadan inmiş sayılır, jetski olduğu yerde kalır.
- **Neden:** Işınlanmayı reddetmek yerine yakına indirmek oyuncuyu haritada tekrar tekrar denemekten kurtarır.
- **Etkisi:** Z1 (#39), `src/game/places.js` içindeki `footSpot`

## 2026-12-26 · Başlangıç yeri seçimi
- **Kim:** Yerleri Batu seçti (Ana kapı, B2 Yurdu, Üniversite Merkezi, Bilgi Merkezi, Göl, FENS); gerisi Claude, onaysız
- **Karar:** Seçim menüde, Gezinti ve Birlikte modlarında. İlk açılışta Ana kapı ve Arabayla seçilidir, son seçim hatırlanır. Yaya başlayanın arabası en yakın yolda durur.
- **Karar:** Odaya sonradan giren artık arkadaşının yanında değil, kendi seçtiği yerde başlar. Aynı yeri seçenler yan yana doğar.
- **Etkisi:** Z2 (#40), `src/dogma.js`; yeni yer listenin sonuna eklenir

## 2026-12-26 · Gün döngüsünün saatleri
- **Kim:** 30 dakikalık ve kesintisiz günü Batu istedi; gerisi Claude, onaysız
- **Karar:** Geçişler saat 05.00-06.24 (gün doğumu), 06.30-08.00 (sabah), 17.24-18.54 (akşam) ve 19.36-21.06 (gece) arasındadır. Gün doğumu ile gün batımı aynı göğü kullanır.
- **Karar:** Güneş ve gölgeler bir evre içinde kaymaz, geçişin ortasında güneş sönükken yön değiştirir. Sürekli kayan güneş uzak gölge haritasını durmadan yeniden çizdirir, zayıf bilgisayarı yorardı.
- **Karar:** Saat birden atlarsa (odaya katılmak, "Gerçek saat" ayarı) ekran yine kısa süre kararır.
- **Karar:** Ara sıra yağan yağmur her oyun gününde bir kezdir (24 yerine 30 dakikada bir).
- **Etkisi:** Z3 (#41), `src/saat.js`, `src/world/sky.js`

## 2026-12-26 · Binalar ayrı Blender dosyalarında, depoda
- **Kim:** Batu
- **Karar:** Kampüs modeli bina bina bölündü, her dosyada yalnız altındaki zemin var. Dosyalar `blender/` klasöründe. `map rnd` klasörünün kendisi ve fotoğraflar yine depoya girmez.
- **Karar:** Görevi alan kişi binayı fotoğraflara bakarak, Blender ve Claude ile, gerekirse elle gerçeğine getirir. Benzer yurtlar tipine göre tek görevde, diğer binalar tek tek ya da küçük gruplarla.
- **Neden:** Modeller yer ve ölçü olarak doğru, ayrıntıda zayıf. Tek dosyada aynı anda tek kişi çalışabiliyordu.
- **Etkisi:** D2 (#28) ana görev oldu, N2-N26 alt görevleri; `blender/README.md`

## 2026-12-26 · Bina işinden önce aktarma komutu ve deneme binası
- **Kim:** Claude, onaysız
- **Karar:** Bina görevleri N1 (Blender'dan oyuna tek komut) ve N2 (Coffy denemesi) bitmeden başlamaz. Yurt tipleri modelin şekline göre ayrıldı, fotoğrafta farklı çıkan yurt ayrılır.
- **Neden:** Oyundaki binalar tek dosyada ve onu üreten betikler yalnız Batu'nun bilgisayarında; bugün düzenlenen bir `.blend` oyuna giremiyor. Üçgen sınırı da ölçülmeden belli değil.
- **Etkisi:** N1 (#64), N2 (#65)

## 2026-12-26 · Ses listesi ve tek ses kodu
- **Kim:** Batu
- **Karar:** Hangi olayda, nerede, hangi sesin çalacağı tek listede durur, kod sesleri oradan çalar.
- **Neden:** 77 yerde aynı bip sesi çalıyor, seslerin anlamı yok.
- **Etkisi:** S1 (#66), S2 (#67)

## 2026-12-26 · Aşamalar yerine tarihsiz sprintler
- **Kim:** Tarihsiz sprinti ve bağımlılıkları Batu istedi; sıralama Claude, onaysız
- **Karar:** Sprintler GitHub kilometre taşıdır, bağımlılıklar görevlerde "Blocked by" olarak durur. Kritik işler Sprint 1'de.
- **Karar:** Eklenen görevler: A4 eski PR'lar, B5 duruş numarası sınırı, C8 arayüz için örnek ekran.
- **Neden:** Bunlar beklerse sonraki işler iki kez yapılır.
- **Etkisi:** `docs/roadmap.md`

## 2026-12-26 · Herkes backloga görev açabilir
- **Kim:** Batu; sprint kuralı Claude, onaysız
- **Karar:** Ekipten herkes "Görev" şablonuyla görev açar. Yeni görev panoda Backlog sütununa girer. Kutlu, Çağdaş ve Ada panoda değişiklik yapabilir.
- **Karar:** Yeni görev sprintsiz açılır, sprintini Batu ya da Kutlu verince Todo'ya geçer. Oyunu bozan hatalar beklemez.
- **Neden:** Fikirler kaybolmasın, ama öncelik sırası da kendiliğinden değişmesin.
- **Etkisi:** `PROJE.md`, `CLAUDE.md`, `.github/ISSUE_TEMPLATE/gorev.md`

## 2026-12-26 · Stil puanı, sentez sesler ve ilk adımlar
- **Kim:** Özellikleri Ada istedi; ayrıntılar Claude, onaysız
- **Karar:** Stil puanı para vermez, yalnız rekor tutar. Ekonomi dengesi #22'de kararlaşınca bağlanabilir.
- **Karar:** Drift bölgeleri ve hız kameraları yalnız gezintide çalışır. Zincir yarışta da işler ama sıralamayı etkilemez.
- **Karar:** Sesler kayıt değil, oyunda üretilir. Kayıt kullanılıp kullanılmayacağı #67'de Batu'ya açık soru olarak kalır.
- **Karar:** İlk adımlar görev motoru (#12) beklenmeden veri listesi olarak yazıldı (`src/rehber.js`). Motor gelince liste oraya taşınır. Daha önce oynamış kişiye gösterilmez.
- **Neden:** Beklenen işler bitmeden denenebilsin, sonra yeniden yazılmasın.
- **Etkisi:** #37, #66, #67; `src/stil.js`, `src/sesler.js`, `src/rehber.js`
## 2026-12-26 · Işık efektleri, göl ve yağmur bulutları
- **Kim:** Ada istedi; hangi efektlerin ekleneceğini Claude seçti, Batu ve Kutlu onaylamadı
- **Karar:** Güneş hüzmesi, lens çizgisi ve ekran uzayı yansıma eklendi. Dengeli ve Yüksek'te açık, "Hızlı"da ve telefonda kapalı; menüye "Işık efektleri" ayarı kondu (`opt.isik`).
- **Karar:** Göl ve yağmur bulutları yenilendi, gündüze kayan bulut gölgesi eklendi.
- **Karar:** Hacimsel bulut, ışın yürütmeli buhar ve okyanus dalga spektrumu yapılmadı: tümleşik kartta ağır, küçük göl için fazla. Uzak tepeler ve prosedürel şehir de değişmedi: bina görevleriyle (N1-N26) çakışırdı.
- **Neden:** Sürüşte ve gölde en çok görülen yerler bunlar. Yağmurda yolun güneşli göğü yansıtması hataydı.
- **Etkisi:** `src/isik.js`, `docs/raporlar/29-isik-ve-su.md`, D3 (#29)
## 2026-12-26 · El freniyle başlayan drift gazla sürer
- **Kim:** Drifti kolaylaştırmayı Ada istedi; ölçüler Claude, onaysız
- **Karar:** El freniyle kayma başlayınca drift görevindeki kolaylık açılır. Gaz ya da direksiyon bırakılınca, ters kırınca ve araba toparlanınca kapanır. Yalnız oyuncunun arabasında çalışır, el freni kullanılmayan sürüş aynıdır.
- **Neden:** 70 km/s'de kısa el freni 1,7 saniyede bitiyor, bir saniyelik el freni spin attırıyordu; arası yoktu.
- **Etkisi:** `src/car/physics.js` (`driftDestek`, açı `DACI`)

## 2026-12-27 · Tavla, basketbol ve gym ses listesini kullanır
- **Kim:** Claude, onaysız
- **Karar:** Üç oyunun bip sesleri listedeki `dogru`, `olur`, `adim`, `hata`, `gecis`, `dikkat`, `gol` ve `yedik` seslerine çevrildi. Kullanan kalmayınca `snd.beep` silindi, yeni ses eklenmedi.
- **Neden:** Hiçbir dosya frekansla ses çalmaz (S1, #66).
- **Etkisi:** #9, `src/audio.js`, `src/oyun/` içinde `basket`, `gym`, `tavla`

## 2026-12-27 · `src/` klasörlere ayrıldı
- **Kim:** Klasör düzenini Batu istedi; ayrımı Claude seçti, onaysız
- **Karar:** Kökte duran dosyalar `src/ses/`, `src/goruntu/`, `src/karakter/`, `src/stil/` ve `src/css/` klasörlerine, bir kısmı da var olan `car`, `oyun` ve `world` klasörlerine taşındı. Birçok alanın kullandığı dosyalar kökte kaldı. Fizik testi `tools/test-sim.mjs`, telefon belgesi `docs/telefon.md` oldu.
- **Karar:** Yalnız yollar değişti, kodun içi aynı. Karar defteri ve `batu-dev.md` eski yolları olduğu gibi taşır.
- **Neden:** Kökte 50'den fazla dosya vardı, kimin hangi dosyada çalıştığı görünmüyordu. In progress'te başka iş yokken yapıldı.
- **Etkisi:** A4 (#63), `PROJE.md` alan tablosu, `docs/gelistirme.md`

## 2026-12-27 · Tek kaydın biçimi
- **Kim:** Claude, onaysız
- **Karar:** Kayıt bölümlere ayrılmış tek metindir, sürüm numarası taşır. Kodun geri kalanı `store.get` ve `store.set` kullanmaya devam eder.
- **Karar:** Tur hayaletleri tek kaydın dışında kalır. Büyükler, içinde olsalar her küçük değişiklikte yeniden yazılırlardı; yer kalmayınca da ilk onlar silinir.
- **Karar:** Eski anahtarlar taşındıktan sonra silinmez, eski sürüme dönülürse orada dururlar. Eski sürümde sonradan yapılan ilerleme yeni kayda geçmez.
- **Karar:** Her açılışta son sağlam kaydın bir yedeği tutulur.
- **Karar:** Kayıt yazılamazsa oyuncuya bir kez uyarı çıkar.
- **Etkisi:** K1 (#11), `src/kayit.js`, `docs/gelistirme.md` "Kayıt" bölümü; K2, K3, E2 ve G5 bunun üstüne kurulur

## 2026-12-27 · Videolar ve yazılar kampüste saklı durur
- **Kim:** Kutlu
- **Karar:** Beş video ve dört yazı kampüste bulunur. Listesi ve menüde yeri yoktur. İçerik aslı gibi İngilizcedir.
- **Karar:** Video oyuna inmez, YouTube'un oynatıcısında açılır. Yazı, sitesi izin veriyorsa kendi sayfasından, vermiyorsa bölüm bölüm özet ve bağlantıyla açılır.
- **Neden:** Oyun büyümesin ve yavaşlamasın, başkasının eseri depoya kopyalanmasın.
- **Etkisi:** `docs/kaynaklar.md`

## 2026-12-27 · Kulüpler, CoSpace, tünel, zipline ve bilardo
- **Kim:** Kutlu istedi; SuGastro'nun mantı atölyesi ve FMAN G098'de olması, tünelin ikinci çıkışı Claude, onaysız
- **Karar:** Tünel, zipline, Circus ve SuModa haritada görünmez, bulununca keşfe yazılır. Zipline yalnız kuleye çıkınca E ile çıkar.
- **Karar:** Panel, drip check, mantı ve bilardo seçmeli derstir, mezuniyet için gerekmez.
- **Neden:** Kampüsün bilinen yerleri ve söylentileri oyunda bulunsun, yeni işler eski kayıtları bozmasın.
- **Etkisi:** `docs/kulupler.md`, kayıt anahtarı `bilardo` (kazanılan oyun sayısı), duruş 28 (asılı)
## 2026-12-27 · Kaldığın yerden devam
- **Kim:** Claude, onaysız
- **Karar:** Tek kayıt vardır, elle kaydetme yoktur. "Devam et" yalnız tek başına gezintiyi sürdürür; yarış, sınav ve mini oyun yarıda saklanmaz. Yeni gezinti başlatınca eskisinin yerine geçer.
- **Karar:** Süren kuryelik, derse yetişme ve drift kaldığı adımdan, kalan süresiyle sürer. En az 5 saniye verilir. Kaz kovalamacası saklanmaz, kazların yeri kayıtta yok.
- **Karar:** Odada kaldığın yer yazılmaz; saat ve araçlar orada ortak. Önceki tek başına gezinti kaydı durur.
- **Karar:** Kaydedilen yerde durulamıyorsa en yakın uygun yere, harita dışındaysa seçili başlangıç yerine konur. Jetskideyken kapatan kıyıda, arkadaşının arabasındayken kapatan yaya devam eder.
- **Karar:** Saat "Gerçek saat" ayarındaysa kayıttaki değil o anki saat kullanılır.
- **Etkisi:** K2 (#15), `src/game/devam.js`, `src/devam.js`, `src/oyun/gorev.js`
## 2026-12-27 · Binalar Blender'dan tek komutla, her biri kendi dosyasına aktarılır
- **Kim:** İşi Batu tanımladı (N1, #64); ayrıntılar Claude, onaysız
- **Karar:** `npm run bina <ad>` binayı `public/m/bina/<ad>.z` dosyasına yazar. Bu dosya varsa oyun onu, yoksa `bina.z` içindeki eski hâli kullanır. `bina.z` artık yeniden üretilmez.
- **Karar:** Klasördeki dosyaların listesi depoda tutulmaz, derlerken çıkarılır. Böylece iki dal aynı satıra dokunmaz.
- **Karar:** Tanınmayan malzemede aktarma durur, yaklaşık bir renk seçilmez.
- **Karar:** `.blend` değişip aktarma unutulursa `npm test` hata verir. Bunun için dosyaya `.blend`'in özeti yazılır.
- **Karar:** Oyunun özel kodla çizdiği yapılar da aktarılabilir ama özel kodları devreden çıkar; komut uyarır. Tabela ve eşyaları kendi görevlerinde taşınır.
- **Neden:** Bina görevleri aynı anda yürüyecek, tek ortak dosya her PR'da çakışırdı.
- **Etkisi:** N1 (#64), N2-N26; `blender/README.md`, `docs/raporlar/64-blender-aktarma.md`

## 2026-12-27 · Görev motorunun kuralları
- **Kim:** Claude, onaysız
- **Karar:** Birden çok görev açık olabilir ama yalnız takip edilen ilerler, öbürleri ve süreleri bekler. Kuryelik gibi eski işler sürerken de görev bekler.
- **Karar:** Süre ayrı bir tür değil, `git`, `konus` ve `tasi` adımlarına eklenen bir özelliktir. Süre dolunca görev kaybedilmez, adım ya da `olmazsa` ile gösterilen önceki adım baştan yapılır. Süreli adımda ışınlanmak da aynı sonucu verir; süresiz adımda ışınlanmak serbesttir.
- **Karar:** Yarış adımında istenen sıraya giremeyen yeniden dener. Odada yarış adımı E ile başlatılamaz, kurucunun başlattığı yarış sayılır.
- **Karar:** Adımlar kayda sıra numarasıyla değil `id` ile yazılır, listeye sonradan adım eklenince eski kayıt kaymaz.
- **Karar:** İki deneme görevi yalnız `?dev` ile başlatılır, oyuncu görmez. Telefondaki Görevler uygulamasına yalnız sade kartlar eklendi, asıl defter G3'te.
- **Etkisi:** G1 (#12), `src/gorev/`, `docs/gorevler.md`; G2, G3, G5 ve G6 bunun üstüne kurulur
## 2026-12-27 · Oyuna özel bina değişiklikleri aktarırken korunur
- **Kim:** Farkların kendisi eski kararlar (FMAN'ın terası, Üniversite Merkezi'nin sundurması, çatılı yol sütunları); saklama biçimi Claude, onaysız
- **Karar:** Oyunda bilerek gerçeğinden farklı duran beş yapının farkı `blender/oyun/<ad>.z` dosyasında durur ve her `npm run bina` komutunda uygulanır. Blender dosyaları gerçekteki gibi kalır.
- **Karar:** SuCool ve Sabancı Simit kendi dosyasından gelince oyunun seçtiği tabanda değil, haritadaki yerinde durur.
- **Neden:** Bu farkları yalnız Batu'nun bilgisayarındaki `OYUN=1` seçeneği üretiyordu; tek komutla aktaran herkes terası silerdi.
- **Etkisi:** N1 (#64), N4, N7, N15, N22, N24; `blender/oyun/`, `tools/bina.mjs`, `src/world/buildings.js`

## 2026-12-27 · Coffy gerçekteki gibi küçük bir büfe
- **Kim:** alpergun44 ("Gerçeği gibi yap"); ayrıntılar Claude, onaysız
- **Karar:** Oyundaki 116 m²'lik Coffy binası ve içine girilen mekân kalktı. Yerine kütüphanenin duvarına dayalı 4,2 x 2,1 m'lik konteyner büfe geldi, kahve penceresinden alınır. Önündeki meydan ve üç taş bank geri geldi.
- **Karar:** #65 "zemine ve binanın yerine dokunma, taban yanlışsa ayrı görev aç" diyordu. Taban baştan yanlış olduğu ve model onsuz yapılamadığı için ikisi aynı PR'da değişti.
- **Karar:** Büfe gerçekte kütüphanenin revakının altında durur. Kütüphane modelinde revak olmadığı için şimdilik duvarın önünde, gerçek yerinin 2 m kadar sağında, iki bankın arasındadır. Revak N3'te (#70) yapılınca içeri alınır, harflerin arkasındaki koyu levha da kalkar.
- **Karar:** Satış yerinin adı, ürünleri ve fiyatları aynı kaldı; haritadaki yeri büfenin önüne kaydı.
- **Neden:** Haziran 2026 fotoğraflarında Coffy, giriş katı revakının altında küçük bir büfe; o yerde içine girilen bir bina yok.
- **Etkisi:** N2 (#65), N3 (#70); `blender/coffy.blend`, `tools/build-map.py`, `src/world/kiosks.js`, `src/world/spots.js`, `docs/raporlar/65-coffy.md`

## 2026-12-27 · Binalarda üçgen sınırı
- **Kim:** Claude, onaysız (ölçüm N2'nin göreviydi)
- **Karar:** Oyundaki üçgen büfe ve kulübede en çok 1.500, yurt ve lojmanda 6.000, büyük binada 25.000.
- **Neden:** M2'de 100 bin üçgen kareyi 0,1-0,2 ms uzatıyor; sınıra kadar dolsalar bile toplam yarım milisaniyeyi geçmez. Telefonda ölçülmedi, orada yavaşlarsa iner.
- **Etkisi:** N3-N26; `blender/README.md`

## 2026-12-27 · Dokuları betik üretir, fotoğraflar depodan çıktı
- **Kim:** Claude, onaysız (görünüşü Batu onayladı)
- **Karar:** Bütün dokular ve iki gök `tools/boya.py` ile üretilir. Fotoğraf dokular ile onlardan yaprak yapan `tools/bake-foliage.py` silindi. Göklerin fotoğraf kaynağı depoda durmaz, `tools/fetch-assets.py` indirir. Dengeli kalite çim ve asfaltta 1024'lük dosya kullanır, Yüksek 2048'lik.
- **Neden:** Elle boyanmış üç ayrı boy zamanla birbirinden ayrılırdı. Eski dosyalar git geçmişinde duruyor.
- **Etkisi:** D5 (#115); `public/textures/`, `public/sky/`, `public/m/t/`, `src/device.js`, `src/core.js`, `src/world/gok.js`

## 2026-12-27 · Ağaç tacı kapalı kabuk ve az sayıda karttan oluşur
- **Kim:** Claude, onaysız (Batu düzgün, standart ve hafif ağaç istedi)
- **Karar:** Rastgele yaprak levhaları kalktı. Her türün Blender'da yapılmış kapalı bir kabuğu var, üstündeki kartlar yalnız kenarı tüylendirir. Yaprak dokusunun sağ yarısı kabuğun örtüsüdür. Gölgeyi ayrı, çok sade bir taç düşürür.
- **Neden:** Kabuk saydam olmadığı için arkasındaki yapraklar boyanmaz; biçim her yönden derli toplu kalır.
- **Etkisi:** D6 (#116); `src/world/trees.js`, `tools/agac.py`, `tools/boya.py`

## 2026-12-27 · Binanın arkasında kalan ağaç çizilmez
- **Kim:** Batu istedi, yöntem Claude'un
- **Karar:** Ağaç listesi yenilenirken binaların ufukta kapladığı yer hesaplanır, tamamen arkada kalan ağaç atlanır. Yakındakinin gölgesi yine düşer.
- **Neden:** Bina çevresinde görüş açısındaki ağaçların yaklaşık %80'i arkada kalıyor. GTX 1050 Ti'de kare süresine etkisi ölçülemedi; yenileme başına 0,9 ms kadar işlemci süresi ekliyor. Zayıf ekran kartında da kazanç çıkmazsa kaldırılabilir (`perde.js`).
- **Etkisi:** D6 (#116); `src/world/perde.js`, `src/world/buildings.js`
## 2026-12-27 · Oyun dört modla açılır, ilerlemeleri ayrıdır
- **Kim:** Batu
- **Karar:** Oyuncu başta Yarış, Mini oyunlar, Kampüs hayatı ve Sandbox'tan birini seçer. Her modun ilerlemesi ayrıdır, her mod arkadaşlarla da oynanır.
- **Neden:** Ortak ilerleme ve yalnız Sandbox'ı ayırmak elendi. Tek bir ana kimlik seçilmedi, dördü de yan yana duruyor.
- **Etkisi:** `docs/gdd.md`; menü, `src/kayit.js` (sürüm artar), birlikte oyun. Görevleri daha açılmadı

## 2026-12-27 · Ekonomi ve oyun döngüsü sıfırdan tasarlanacak
- **Kim:** Batu
- **Karar:** GDD'de yalnız sorular ve bugünkü sayılar durur, içi açık bırakıldı. Kilitli başlangıç arabaları Kalos, i20 ve Vitara'dır. Hikâyenin çatısı ve gerçek marka adları da açık kaldı.
- **Neden:** Hazır önerilen hızlar (ilk araba 20 dakika, 1 saat ya da 2 saat) seçilmedi, önce döngü tasarlanacak.
- **Etkisi:** E1 (#13), E2 (#20), E3 (#21), E4 (#22), E5 (#27), G4 (#19), Y2 (#44); `docs/gdd.md` "Açık sorular"

## 2026-12-27 · Sandbox'ta her şey açık, Kampüs hayatında zamanla açılır
- **Kim:** Batu
- **Karar:** Sandbox'ta ışınlanma dahil her şey baştan açıktır. Hikâyeli mod olan Kampüs hayatında birçok şey kapalı başlar, zamanla erişilir. Neyin nasıl açılacağı daha kararlaştırılmadı.
- **Neden:** İki modun farkı belirsizdi, bugün ikisinin yerinde tek "Gezinti" var.
- **Etkisi:** `docs/gdd.md` (AS1 cevaplandı, AS22 eklendi); ışınlanma, E2 (#20), G5 (#25)

## 2026-12-27 · Kampüs hayatı Bully tipinde, özellikler hikâyeyle açılır
- **Kim:** Batu; açılma yolunu Claude önerdi, Batu onayladı
- **Karar:** Kampüs hayatı Rockstar'ın Bully oyunu tipindedir. Özellikler hikâye ilerledikçe açılır, arabalar ve parçalar parayla alınır. Bully'nin hangi parçalarının alınacağı daha konuşulmadı.
- **Neden:** Her şeyi yalnız hikâyeyle ya da yalnız parayla açmak elendi. "Arabalar kilitli başlar" kararıyla uyumlu.
- **Etkisi:** `docs/gdd.md` (AS22 daraldı, AS23 eklendi); G4 (#19), G5 (#25), E2 (#20)

## 2026-12-27 · Bully'den alınanlar
- **Kim:** Batu; seçimi Claude önerdi, Batu onayladı ve genişletti
- **Karar:** Beceri veren dersler, esnek ders programı, öğrenci kulüpleri, güvenlik ve şakalar alınır. Ders sayısı artacak, çok sayıda kulüp eklenecek, güvenlik ve şakalar çoğalacak. Gece yasağı ve kavga alınmaz.
- **Neden:** Üniversitede yurda dönme zorunluluğu tuhaf durur ve geceye özel şeyleri boşa çıkarır. Kavga ayrı bir dövüş sistemi ister, gerçek bir okulun adıyla da risklidir.
- **Etkisi:** `docs/gdd.md` (AS23 daraldı, AS24-AS26 eklendi); G4 (#19), G5 (#25)

## 2026-12-27 · Görsel dil: boyanmış stilize gerçekçilik
- **Kim:** Batu; dili, paleti ve metni Claude önerdi, Batu onayladı
- **Karar:** Ölçü, oran ve ışık gerçek kalır, yüzeyler elle boyanmış gibi olur. Fotoğraf dokular kalkar, renkler ortak paletten gelir, üç kalite de aynı dili kullanır. "Yakında gerçekçi, uzakta sade" kuralı "Yakında ayrıntılı, uzakta sade" oldu.
- **Neden:** Life is Strange ile Firewatch'un karışımı seçildi. Yalnız düz renkli illüstrasyon ve art of rally sadeliği elendi: Batu gerçek görünümün kalmasını, dokuların tekdüze olmamasını istedi. Dokular ve ışık oyunun geçici kopyasında denendi, oyuna daha girmedi.
- **Etkisi:** `docs/gdd.md` "Görsel dil", `PROJE.md`; bütün dokular, gökyüzü ve ışık. Görevleri daha açılmadı

## 2026-12-27 · Kahraman oyuncunun karakteri, kulüpler mesaj grubuyla çalışır
- **Kim:** Batu
- **Karar:** Hikâyeyi herkes kendi yarattığı karakterle yaşar.
- **Karar:** Oyuncu birden çok kulübe girebilir. Kayıt olunca kulübün mesaj grubuna eklenir; etkinlik, görev ve duyurular oradan bildirim olarak gelir.
- **Karar:** Hikâye dört bölüm olursa 101 dersleriyle başlar; bölüm sayısı kesinleşmedi. Ders ve kulüp listelerini ekip verecek, şakalara sonra bakılacak.
- **Neden:** Hazır kahraman elendi: karakter ekranı zaten var ve her mod birlikte oynanacak.
- **Etkisi:** `docs/gdd.md` (AS26 cevaplandı); G4 (#19), G5 (#25), `src/game/mesaj.js`, `src/game/phone.js`

## 2026-12-27 · Hikâye dört bölüm
- **Kim:** Batu
- **Karar:** Hikâye kesin olarak dört bölümdür, bölümler sınıflara (1.-4. sınıf) denk gelir. İlk bölüm 101 dersleriyle başlar.
- **Neden:** Önceki kayıtta bölüm sayısı kesinleşmemişti. Dersler bölümlere buna göre dağıtılacak.
- **Etkisi:** `docs/gdd.md` "Hikâye"; G4 (#19), G5 (#25)

## 2026-12-27 · Dört sınıfın içeriği, araba 2. sınıfta, ışınlanma mezuniyette
- **Kim:** Batu
- **Karar:** Kampüs hayatının 1. sınıfında yalnız kampüste bulunan kaykay ve bisiklet vardır. İlk araba 2. sınıfta gelir ve kötü bir arabadır, yarış görevleri orada başlar. Bu moda üç arabayla başlama kararının yerine geçer.
- **Karar:** Işınlanma mezuniyet ödülüdür, oyunun sonunda açılır.
- **Karar:** Sınıfların içeriği `docs/gdd.md` "Hikâye" tablosundadır. Kulüplerin görev ağaçlarını ekip verecek; düşünülen sayı kulüp ve sınıf başına 2-3 görev.
- **Neden:** Araç ve özellikler öğrenciliğin ilerlemesiyle büyüsün, mezuniyet özel olsun.
- **Etkisi:** G4 (#19), G5 (#25), E2 (#20). Z4 (#42) artık G5'ten önce bitmeli, yol haritasında ise bir sprint sonra

## 2026-12-27 · Para iki modda, ortak olan yalnız görünüş
- **Kim:** Batu; Claude önerdi, Batu onayladı
- **Karar:** Kampüs hayatı ve Yarış'ta ayrı cüzdan vardır, Mini oyunlar'da yalnız puan ve rekor, Sandbox'ta para yoktur. Modlar arasında yalnız karakterin görünüşü (ayar, ad ve plakayla birlikte) ortaktır.
- **Neden:** Sandbox'ta her şey zaten açık. Görünüş ayrı olsa oyuncu karakterini dört kez yaratırdı.
- **Etkisi:** E1 (#13), kayıt biçimi, `docs/gdd.md`

## 2026-12-27 · Araba isteyen dersler ve kaykay ile bisikletin sırası
- **Kim:** Batu; Claude önerdi, Batu onayladı
- **Karar:** Drift ve Kampüs yarışı dersleri 2. sınıfta açılır. Kuryelik 1. sınıfta kalır, süreleri bisiklete göre ayarlanır.
- **Karar:** Yarış modunda Kalos, i20 ve Vitara baştan açıktır, kalanı kilitlidir.
- **Karar:** Z4 (bisiklet ve kaykay) Sprint 4'ten Sprint 3'e alındı, G5 (hikâyenin ilk bölümü) onu bekler.
- **Neden:** 1. sınıfta araba yok, ilk bölüm kaykay ve bisiklet olmadan oynanamaz.
- **Etkisi:** Z4 (#42), G5 (#25), E2 (#20); `docs/roadmap.md`, `docs/gdd.md`

## 2026-12-27 · Açılışta yalnız dört mod ve karakter
- **Kim:** Batu
- **Karar:** Açılış ekranında yalnız dört mod ve "Karakteri düzenle" durur. Yarış ve Sandbox'ta araba ve plaka, Sandbox'ta ayrıca doğulacak yer mod seçildikten sonra sorulur.
- **Karar:** Yarış ve Mini oyunlar birer katalogla açılır, mini oyunun yerine gidilmez. Kampüs hayatı seçim sormadan ekibin belirleyeceği açılış sahnesiyle başlar.
- **Karar:** Birlikte oynarken odadakilerin aktif ve hazır olduğu menülerde görünür.
- **Neden:** Bugünkü menü bütün seçimleri tek ekranda gösteriyor.
- **Etkisi:** `docs/gdd.md` "Açılış ekranları"; görevleri #117-#123, ayrıntılarını Batu verecek

## 2026-12-27 · Mod ve menü işleri Sprint 1'de
- **Kim:** Batu
- **Karar:** C9, K4, Y4, O2, Z5, G7 ve B6 Sprint 1'e alındı, bu sırayla yapılır. Her görevden önce plan Batu'ya anlatılır, o onaylayınca başlanır.
- **Neden:** Claude C9 ile K4'ü Sprint 2'ye, kalanını Sprint 3'e önermişti; Batu hepsini hemen yapacağı için öne aldı.
- **Etkisi:** #117-#123, `docs/roadmap.md`

## 2026-12-27 · Mini oyunlar modunda harita yok
- **Kim:** Batu; ayrıntıları Claude önerdi, Batu onayladı
- **Karar:** Bu modda haritada gezilmez: katalog, oyunun başlangıç ekranı, oyun, skor. Hareket isteyen oyunlarda oyuncu yalnız oyunun alanında hareket eder.
- **Karar:** Rakipsiz sekiz oyunu herkes aynı anda oynar, skorlar yan yana gelir; yapay zekâ da skor çıkarır. Zorluğu oyuncu seçer.
- **Karar:** Kaz kaçışı, Derse yetişme, Kuryelik, Drift ve Kampüs yarışı katalogda yoktur. Skor ekranında harf notu ve GNO görünmez.
- **Açık:** üç ya da dört kişinin iki kişilik oyunu nasıl oynayacağı.
- **Neden:** Yalnız mini oyun oynamak isteyen, kampüste gezmeden oynayabilsin.
- **Etkisi:** O2 (#120), O3 (#125), O4 (#126); Sprint 1'de sıra C9, K4, Y4, O2, O3, O4, Z5, G7, B6. `docs/gdd.md` "Mini oyunlar modu"

## 2026-12-27 · Ana menünün yerleşimi (#117)
- **Kim:** Batu; Claude önerdi, Batu onayladı
- **Karar:** Dört modun ve "Karakteri düzenle"nin yanında köşede iki küçük düğme durur: "Arkadaşlarınla oyna" ve "Ayarlar". Kartlarda oyundan görüntü, mod adı ve tek cümle vardır. Sıralama Yarış ekranında, "Fikrin var mı?" kutusu Ayarlar'ın sonundadır.
- **Karar:** Oda şimdilik birlikte gezintiyle başlar, yarışı kurucu içeriden açar. Davet bağlantısı doğrudan oda ekranına gelir.
- **Karar:** K4'e (#118) kadar "Devam et" yalnız Kampüs hayatı'ndadır, Sandbox bu kaydın üstüne yazmaz.
- **Etkisi:** `src/game/anamenu.js`, `docs/gdd.md` (AS28 cevaplandı); B6 (#123) ve K4 (#118) bunun üstüne kurulur

## 2026-12-27 · Ana menüde Claude'un verdiği küçük kararlar (#117)
- **Kim:** Claude
- **Karar:** Kampüs hayatı, açılış sahnesi (G7, #122) gelene kadar ana kapıda arabayla başlar: bugünkü varsayılan başlangıç. Sandbox'ta seçilen yer burada geçmez.
- **Karar:** Oda ekranından geri çıkmak odadan da çıkarır, eskiden mod değiştirince olduğu gibi. Oda ekranında da karakter düzenlenebilir.
- **Karar:** Geçen seferden kalan "Birlikte" ayarı artık kendiliğinden oda açmaz, oyun dört modla başlar.
- **Karar:** Kalite önerisi açılışta bir kez, kapatılabilir küçük kutu olarak kalır. Yarış ekranında günün saati sorulmaz, Ayarlar'dadır.
- **Karar:** Kart görüntüleri `node tools/kart.mjs` ile oyundan çekilir; dokular değişince (#124, #127) yeniden çekilir.

## 2026-12-27 · Bilgi Merkezi'nin revakı açıldı, Coffy altına girdi
- **Kim:** İşi Batu tanımladı (N3, #70); ayrıntılar Claude, onaysız
- **Karar:** Girişin yanındaki iki göz gerçekteki gibi açık revak oldu, altında yürünür. Coffy ikinci göze alındı, harflerin arkasındaki koyu levha kalktı. N2'de "revak yapılınca içeri alınır" denmişti.
- **Karar:** #70 "zemine dokunma" diyordu. Binanın tabanı ve arazi aynı kaldı; yalnız Coffy'nin tabanı taşındı, revakın dibindeki 12 m² çim taş oldu ve yaya tarifinin bir parçası yeni ayağın çevresinden geçirildi. Büfe onsuz revaka giremediği için aynı PR'da.
- **Karar:** Güney kapısı 15 m doğuya, gerçekteki yükleme kapısının gözüne alındı. Servis yolu zaten oraya çıkıyordu.
- **Karar:** Altından geçilen yapının duvar çizgisi Blender dosyasındaki `Carpisma` nesnesinden gelir. Bu nesne yoksa her şey eskisi gibi çalışır.
- **Karar:** Doğudaki çiçeklik teras yapılmadı ve güney ile batıda alt pencereler gerçeğinden basık kaldı: oyunun zemini orada gerçeğinden yüksek, düzeltmek arazi işidir.
- **Etkisi:** N3 (#70), M2 (iç mekân), revaklı öteki binalar (N5-N7); `blender/bilgi-merkezi.blend`, `blender/coffy.blend`, `tools/bina.mjs`, `tools/bina.py`, `tools/build-map.py`, `src/world/interiors.js`, `public/m/yaya.z`, `docs/raporlar/70-bilgi-merkezi.md`

## 2026-12-27 · N4 yemekhane ve büyük merdivenden başlıyor, zemin de kapsamda
- **Kim:** Batu; Claude önerdi, Batu onayladı
- **Karar:** N4 (#71) önce binanın kuzeydeki kubbeli bölümünü (yemekhane) ve büyük merdiveni yapar. Güney kanat ve `universite-merkezi-2` sonraya kalır, görev onlar bitmeden kapanmaz.
- **Karar:** #71 "zemine dokunma, ayrı görev aç" diyordu. Yemekhanenin çevresindeki zemin de bu görevde değişir.
- **Neden:** Bina, merdiven ve zemin birbirine oturuyor; ayrı görevde yapılırsa duvar dibi ve basamaklar iki kez düzeltilir.
- **Etkisi:** N4 (#71), M4 (#32), harita dosyaları; `tools/build-map.py`, `blender/universite-merkezi.blend`, `blender/buyuk-merdiven.blend`
## 2026-12-27 · 31'den büyük duruşlar ağda ayrı alanda gider
- **Kim:** İşi Batu tanımladı (B5, #68); yöntemi Claude seçti, onaysız
- **Karar:** Duruşun kendisi durum dizisinin sonuna eklenen 30. alanda gider. 21. alan aynı kaldı: eski sürüm onu okumaya devam eder.
- **Karar:** Yeni duruşlar 32'den başlar ve her birine `durus.js`'teki `YEDEK`'te en yakın eski duruş yazılır. O duruşu tanımayan sürüm ve uzaktan çizilen sade model bunu gösterir. Böylece aynı odada eski ve yeni sürüm sorunsuz buluşur, kimseye oda kapanmaz.
- **Karar:** Durum dizisinde alan silinmez, yeri değişmez; yenisi sona eklenir (en çok 40).
- **Etkisi:** Z4 (bisiklet, kaykay) ve sonraki bütün animasyonlar; `src/world/durus.js`, `src/net.js`, `src/game/multi.js`, `src/world/people.js`

## 2026-12-27 · Eski işler görev motorunda, davranışı aynı
- **Kim:** İşi Batu tanımladı (G2, #17); ayrıntılar Claude, onaysız
- **Karar:** Kuryelik, derse yetişme ve drift motorun içinde "kısa iş" olarak yürür: aynı anda bir tane, süreli, bitince transkripte not. Görev sayılmazlar çünkü rastgele kurulurlar, süre dolunca baştan başlamak yerine sıradakine geçerler. Kaz kaçışı da aynı kodda olduğu için birlikte taşındı.
- **Karar:** Telefondan gelen yarış ve fotoğraf işi motorda "arka plan görevi" oldu: ekranda görünmez, takip edilen görevle yan yana sürer. Görev defterinde görünüp görünmeyeceği G3'ün (#18) kararı.
- **Karar:** Yarım kalan işin kayıttaki biçimi değişmedi, eski kayıtlar sürer.
- **Etkisi:** G2 (#17), G3 (#18), G6 (#26); `src/gorev/`, `src/game/mesaj.js`, `docs/gorevler.md`; `src/oyun/gorev.js` kalktı

## 2026-12-27 · Görev defterinin düzeni
- **Kim:** İşi Batu tanımladı (G3, #18); ayrıntılar Claude, onaysız
- **Karar:** Görevin türü verideki `tur` alanıdır: `ana`, `yan`, `gunluk`. Yazılmazsa yan görev sayılır. Defter bu sırayla gösterir.
- **Karar:** Mesajla gelen fotoğraf işi defterde görünür ama takip edilmez, üst ortadaki yazının yerini almaz.
- **Karar:** Kuryelik, derse yetişme ve drift defterin altında "Her zaman açık" başlığında kaldı, görev sayılmazlar.
- **Karar:** "Haritada gör" oyuncunun kendi seçtiği hedefin yerine görevin yolunu koyar ve haritayı ikisi sığacak kadar uzaklaştırır.
- **Karar:** Ortak arayüz kuralları (C8, #69) henüz çıkmadığı için bugünkü telefon görünümüne uyuldu; kurallar çıkınca elden geçer.
- **Etkisi:** G3 (#18), G5, G6; `src/gorev/defter.js`, `src/game/phone.js`, `docs/gorevler.md`

## 2026-12-27 · Üniversite Merkezi'nde üst meydan ve kapanan kuzey kapısı (#71)
- **Kim:** Batu; Claude önerdi, Batu onayladı. Son iki madde Claude, onaysız
- **Karar:** İki bina arasındaki dış merdiven de N4'te yapılır, çimdeki büyük merdivenle birlikte. Yemekhanenin üst meydana açılan kapıları şimdilik kapalı görünür, içeri girişi M4'e (#32) kalır.
- **Karar:** Çimdeki merdivenin basamakları renkli olur, aynı renkten birkaç basamak art arda gelir.
- **Karar:** Yemekhanenin eski kuzey kapısı kapandı: önü bir kat yukarıda kaldı. İçerideki koridor duruyor, ucunda dükkânlara giden kapı kapalı görünür. Akbank ve Şok'un batı kapısı aynı.
- **Karar:** Yaya tarifi yemekhaneye yalnız ana kapıdan girer.
- **Etkisi:** N4 (#71), M4 (#32); `tools/build-map.py`, `src/world/interiors.js`, `public/m/yaya.z`, `docs/raporlar/71-universite-merkezi.md`

## 2026-12-27 · Çimdeki renkli merdiven kodla çiziliyor (#71)
- **Kim:** Claude, onaysız; renkli olmasını Batu onayladı
- **Karar:** Merdiveni `blender/buyuk-merdiven.blend` değil `src/world/renkli.js` çizer. Merdivenler oyuna zaten harita listesinden geliyor, `npm run bina` bu dosyayı aktarmıyor. Blender dosyası eski, gri hâliyle kalır.
- **Karar:** Yan duvarlardan yürüyerek geçilmez; merdivene alttan ya da üstten girilir.
- **Etkisi:** N4 (#71), D4 (#30); `tools/build-map.py`, `docs/raporlar/71-universite-merkezi.md`
## 2026-12-27 · Ana giriş fotoğraftan yenilendi
- **Kim:** İşi Batu tanımladı (N8, #75); ayrıntılar Claude, onaysız
- **Karar:** Duvarların üstü artık düz. Oyunda kapıdan uca doğru 4,7 metreden 2,7 metreye iniyordu; gerçekte 4,5 metrede düz gidiyor, uca yakın 70 cm'lik tek basamakla alçalıyor. Kulübe 3,9 yerine 4,7 metre.
- **Karar:** Kulübedeki "GÜVENLİK" yazıları kalktı, gerçekte yok. Yerine sağ kanadın kampüs yüzüne ziyaretçi girişi tabelaları ve bank geldi.
- **Karar:** Kapıların arkası boş, içeri girilmez. Tabanlar, zemin, bariyer ve kimlik kontrolü aynı kaldı.
- **Etkisi:** N8 (#75); `blender/ana-giris*.blend`, `public/m/bina/ana-giris*.z`, `src/world/spots.js`; `src/world/landmarks.js`'teki eski çizimi kalktı

## 2026-12-27 · Yemekhanenin ana kapısı ortada, oyuna özel farkı kalktı (#71)
- **Kim:** Claude, onaysız
- **Karar:** `blender/oyun/universite-merkezi.z` silindi. Kapıyı 3 m kuzeye kaydırıyor ve eski duvarı geri getiriyordu; fotoğrafta kapı ortada. Bina artık doğrudan `.blend` dosyasından gelir.
- **Karar:** Gerçekte binada yalnız "SABANCI ÜNİVERSİTESİ" yazıyor. Oyunda bulunabilsin diye "YEMEKHANE" küçük harflerle saçağın alnında kaldı.
- **Karar:** Girişteki ayaklar duvarın önüne eklendi, kapı gerçekteki gibi içeri çekilmedi: taban çizgisi ve salon yerinde kalsın diye.
- **Etkisi:** N4 (#71), M4; `blender/README.md`, `src/world/interiors.js`, `public/m/yaya.z`
## 2026-12-27 · Birlikte oyunda arkadaşın arabası itilir, "Tekrar" arkadaşa gider
- **Kim:** İşi Batu tanımladı (B1, #35); ayrıntılar Claude, onaysız
- **Sorun:** Arkadaşın arabası benim ekranımda duvar gibiydi. Çarpan araç orada durduğu için arkadaşa da "gelip duran bir araba" gidiyordu: 40 km/s ile çarpınca 9 cm oynuyordu.
- **Karar:** Çarptığım araba, arkadaşın ekranındaki yanıt bana dönene kadar benim ekranımda itilmiş gibi yürür, sonra yumuşakça gerçek yerine oturur. Yeni ağ iletisi yok, eski sürümle aynı odada da çalışır.
- **Karar:** Yalnız daha hızlı gelen çarpan sayılır. Arkadaş karşı gaz veriyorsa ya da arkası duvarsa araba itilmez.
- **Karar:** Mini oyun bitince gelen "Tekrar" daveti sonuç ekranında da görünür. İkisi birden basarsa oyun kendiliğinden başlar.
- **Etkisi:** B1 (#35); `src/net.js`, `src/game/multi.js`, `src/game/sim.js`, `src/car/physics.js`, `src/oyun/es.js`, `src/game/onfoot.js`

## 2026-12-27 · Kampüsün kalabalığı saate göre değişir
- **Kim:** İşi Batu tanımladı (C6, #51); saatler ve sayılar Claude, onaysız
- **Karar:** Yemekhane, lokantalar, kafeler, derslikler, kütüphane, yurt, Spor Merkezi, açık alanlar ve yollar kendi saatine göre dolar. Ders araları iki saatte bir: 08.30, 10.30, 12.30, 14.30, 16.30. Oyunda bir saat 75 saniye olduğu için gerçekteki 10 dakikalık aralar fark edilmezdi.
- **Karar:** Festival, parti, maç, konser ve görevliler saate bakmaz, hep yerinde.
- **Karar:** Kimse göz önünde belirmez ya da kaybolmaz. Yarışta ve menüde kalabalık eskisi gibi.
- **Karar:** En dolu hâl önceki kalabalık; yalnız ders arasında yürüyenler 26'dan 150'ye çıkar ("Hızlı" ayarında 60, telefonda 40). Zaman akışı "Sabit" ise gündüz ders vakti, akşam 19.00, gece 22.30 sayılır.
- **Etkisi:** C6 (#51); `src/saat.js`, `src/world/people.js`, `src/game/zaman.js`; ölçümler [raporda](raporlar/51-saate-gore-kalabalik.md)

## 2026-12-27 · Köşe gölgesi, serin gölge ve ortak renk ayarı
- **Kim:** İşi ve sınırlarını Batu tanımladı (D7, #129); sayılar ve yöntem Claude, onaysız
- **Karar:** Duvar dibi, saçak altı, araba ve ağaç altı yumuşakça koyulaşır. Dengeli ve Yüksek'te çalışır, "Işık efektleri" ayarına bağlıdır; Hızlı'da ve telefonda kapalıdır. Gece ve yağmurda yarı güçte, karanlık yerler okunur kalsın.
- **Karar:** Güneş almayan yer maviye döner. Yalnız dağınık ışık boyanır, araba yansımaları aynı kalır. Gecenin ışığı değişmedi.
- **Karar:** Ortak renk ayarı bütün kalitelerde ve telefonda çalışır: çiğ renk yumuşar, çim ve yaprak GDD'deki yeşile kayar. Mavimsi yeşiller (tabela, koltuk) kaymaz, yoksa bina içlerinin rengi bozuluyordu.
- **Karar (Batu):** Görevlerde belirli bir ekran kartı şart koşulmaz. Herkes kendi bilgisayarında dener, oynanıyor olması yeter.
- **Etkisi:** D7 (#129), D4 (#30); `src/goruntu/post.js`, `src/goruntu/isik.js`, `src/world/gok.js`, `src/world/sky.js`, `src/world/hava.js`, `src/core.js`; ölçümler [raporda](raporlar/129-isik.md)

## 2026-12-27 · Tepsi taşıma: zorluk yolda artar, kap düşmeden uyarır
- **Kim:** İşi Batu tanımladı (O1, #34); oyunu seçen ve ayarlayan Claude, onaysız
- **Karar:** Cilalanan oyun tepsi taşıma. Orta tepkili sanal oyuncunun %3'ü geçiyordu, şimdi %69'u geçiyor; acemi yine çoğunlukla kalıyor.
- **Karar:** Denge yolun başında kolay, sonunda zor. Sınırı aşan kap yarım saniye kayar, o sürede kurtarılabilir.
- **Karar:** Puanın hesabı değişmedi, eski rekorlar geçerli.
- **Karar:** Kurallar ekrandan ayrıldı (`tepsi-kural.js`), `npm test` zorluğu sanal oyuncularla dener. Ayar değiştiren önce `node tools/test-tepsi.mjs` çalıştırır.
- **Etkisi:** O1 (#34), O4 (kolay, orta, zor aynı `AYAR`'dan çıkabilir); `src/oyun/tepsi.js`, `src/oyun/tepsi-kural.js`, `src/ses/sesler.js`, `tools/test-tepsi.mjs`; ölçümler [raporda](raporlar/34-tepsi.md)

## 2026-12-27 · Telefonu özelleştirme
- **Kim:** İşi ve kapsamını Batu belirledi (C4, #49); ayrıntılar Claude, onaysız
- **Karar:** Seçimler telefondaki yeni "Telefonum" uygulamasındadır. Galeri'deki fotoğraf açıkken de duvar kağıdı yapılabilir.
- **Karar:** Hazır resimler oyunun kendi görüntüleridir (`public/duvar/`), altısı toplam 158 KB. Varsayılan bugünkü mavi zemindir.
- **Karar:** Duvar kağıdı yalnız ana ekranda görünür, uygulamaların zemini koyu kalır. Araç ekranı telefonla aynı resmi kullanır.
- **Karar:** Bildirim sesi telefona gelen mesajda, zil sesi arkadaş oyuna çağırınca çalar. Oda sohbetinin sesi değişmez. Kod sesi yine olayın adıyla ister, seçimi `Sound.secim` uygular.
- **Etkisi:** C4 (#49), C3; `src/game/telefonum.js`, `src/ses/sesler.js`, `src/kayit.js` (`telefon` anahtarı)

## 2026-12-27 · Hatalar oyunun içinden depoya bildirilir (#143)
- **Kim:** Batu istedi ve planı onayladı; son iki madde Claude, onaysız
- **Karar:** Ekranda hep duran "Hata" düğmesi ve K tuşu görüntüyü, modu ve koordinatı `hatalar/` klasörüne yazar. Yalnız `npm start` ile açılan oyunda vardır: yayındaki site depoya yazamaz.
- **Karar:** `hatalar/` içindeki her klasör açık bir hatadır, düzelten aynı PR'da siler.
- **Karar:** Görüntüde menü ve yazılar da var; arayüz hataları yalnız sahneden anlaşılmazdı. Tarayıcı bunu vermediği için sayfanın kopyası resme çevrilir, ufak farklar olabilir.
- **Karar:** Depo herkese açık olduğu için oyuncu adı, sohbet ve plaka rapora yazılmaz. Görüntüde görünebilirler, göndermeden bakılır. Yalnız oyunun açık olduğu bilgisayar yazabilir.
- **Etkisi:** A6 (#143); `src/hata/`, `tools/hatalar.mjs`, `CLAUDE.md`, `PROJE.md`

## 2026-12-27 · Dış görünüm turu, ilk parça
- **Kim:** İşi Batu tanımladı (D1, #23); ayrıntılar Claude, onaysız
- **Karar:** Merdiven basamağı altındaki gerçek zemine oturur. Zemin sonradan değişip merdiven yarım metreden çok gömülürse basamakların kotu haritadaki eski veriden değil zeminden çıkar. FMAN'ın yamacındaki merdiven böyle geri geldi.
- **Karar:** SUCool'un önünde koşu yolunun üstüne ikinci kez çizilen kırmızı şerit kalktı, terasın taşları zemini izliyor.
- **Karar:** Bu turda harita dosyalarına dokunulmadı, N4'ün zemin işi onları kullanacak. Haritadan gelen kusurlar #23'te listelendi.
- **Etkisi:** D1 (#23), N4 (#71); `src/world/landmarks.js` (`basamaklar`), `src/world/ground.js`, `src/world/spots.js`

## 2026-12-27 · Yeni kıyafetler
- **Kim:** İşi Batu tanımladı (C2, #47); parça seçimi ve ayrıntılar Claude, onaysız
- **Karar:** 8 üst (bol tişört, şişme yelek, fermuarlı kapüşonlu, boğazlı kazak, hırka, forma, trençkot, kısa üst), 5 alt (yırtık kot, tayt, bol kumaş, kot şort, kargo şort) ve 3 ayakkabı (kalın taban, uzun çizme, sandalet) eklendi. Hepsi bedava; satılması E5'in işi (#27).
- **Karar:** Kısa üst yalnız kadın karakterde seçilir (elbise ve etekler gibi). Formanın düz hâlinde sırtta 34 yazar, desen seçilirse desen gelir.
- **Karar:** Eski sürümle oynayan arkadaş yeni kıyafeti tanımaz, varsayılan kapüşonlu ve kotla görür. Uzaktan çizilen sade modelde yeni kıyafet en yakın eski biçimle görünür.
- **Karar:** Bel çantasının kemeri bütün üstlerde biraz dışarı alındı; eskiden kazağa gömülüyordu.
- **Etkisi:** C2 (#47), E5 (#27); `src/karakter/karakter.js`, `src/world/hero.js`
## 2026-12-27 · Kampüsteki insanların modeli
- **Kim:** İşi Batu tanımladı (C1, #46); ayrıntılar Claude, onaysız
- **Karar:** Kalabalık ucuz tek örgülü modelde kalır, uzaktaki dört sade modelin üçgen sayısı değişmez. Yalnız en yakın 44 kişinin modeline yaka eklendi (5.572 yerine 5.684 üçgen).
- **Karar:** Saç biçimi kişinin kendi sayısından seçilir: kısa saçta kırpık, yana taranmış, kıvırcık ve kâküllü; uzun saçta üç boy, düz ya da dalgalı. Kıyafet, saç rengi ve kişi sayısı eskisiyle aynıdır.
- **Karar:** Kısa kollu üstlerin kolu dirseğin üstünde biter. Ayakta bekleyen ağırlığını tek bacağına verir, kolları gövdesine yakındır.
- **Etkisi:** C1 (#46), C6, C7; `src/world/people.js`. Oyuncunun ayrıntılı modeli (`hero.js`) değişmedi.
## 2026-12-27 · İç mekânlar tek tek dosyalara bölündü
- **Kim:** İşi Batu tanımladı (M1, #14); ayrıntılar Claude, onaysız
- **Karar:** Her mekân `src/world/ic/` içinde kendi dosyasında durur, hepsi aynı iki işlevi verir: `plan` ve `insa`. Aynı binadaki dükkânlar da ayrı dosyadadır, adları bina önekiyle başlar (`uc-`, `hangar-`).
- **Karar:** `venues.js` de bölündü ve kalktı. FENS ile FMAN içerikleri değişmeden aynı klasöre taşındı. `kiosks.js` (büfelerin dışı), `loft.js` ve `spor.js` birer araç dosyası olduğu için yerinde kaldı.
- **Karar:** İnşa sırası bölmeden önceki gibi kaldı. Mekânlar tek rastgele diziyi paylaşıyor; sıra değişseydi insanlar ve eşyalar yer değiştirirdi.
- **Neden:** Her binaya ayrı rastgele dizi vermek daha temiz olurdu ama görünüş değişirdi, bu görev yalnız kod taşır.
- **Etkisi:** M2-M5; `src/world/interiors.js`, `src/world/ic/`, `PROJE.md`, `docs/gelistirme.md`
## 2026-12-27 · Eleme yarışı
- **Kim:** İşi Batu tanımladı (Y1, #33); fikri ve ayrıntıları Claude seçti, onaysız
- **Karar:** Yeni rota yerine yeni tür: Eleme. Yeni rota haftanın yarışındaki seçimi değiştirirdi.
- **Karar:** Kapılar turdan değil toplam yoldan hesaplanır. Böylece tek turlu yemek yarışlarında ve her tur sayısında üç eleme olur.
- **Karar:** Yarış'ta "Kural" ayarıdır, varsayılan Klasik. Haftanın yarışı ve Süreli tur değişmez. Not ve görevler Klasik'teki gibi sıraya bakar.
- **Karar:** Elenen rakip yoldan kalkmaz, yavaşlayıp sağdan gider. Elenen oyuncunun yarışı biter.
- **Karar:** Odada kimin elendiğine kurucu karar verir, herkes aynı sonucu görür. Kurucu yarıştan çıktıysa kararı yarışta kalan en küçük numaralı oyuncu verir. Bunu oda sunucusu denetler, başkasının bildirdiği eleme sayılmaz. İki kişide Klasik oynanır.
- **Etkisi:** Y1 (#33); `src/eleme.js`, `src/game/race.js`, `src/game/setup.js`, `src/game/multi.js`, `src/game/hud.js`, `src/ui.js`, `tools/mp.mjs`
## 2026-12-27 · Göl kıyısı
- **Kim:** İşi Batu tanımladı (D3, #29); ayrıntılar Claude, onaysız
- **Karar:** Kıyıdaki beton kutuların yerini kayalar aldı; çakıl ve çamur bandı, kamış kümeleri ve nilüfer eklendi. Suyun kendisi değişmedi.
- **Karar:** Yalnız iki büyük gölde vardır; iç bahçedeki havuz ve küçük göletler olduğu gibi kaldı. İskeleler ve beton balkonun çevresi boş bırakıldı.
- **Karar:** Harita dosyaları değişmedi, yerler kıyı çizgisinden türer. Hiçbiri engel değildir: jetski eskisi gibi kıyıda her yerde iner.
- **Karar:** Kıyı ayrıntısı 280 metreden (telefonda 160) uzakta çizilmez.
- **Etkisi:** D3 (#29); `src/world/kiyi.js`, `src/world/ground.js` (`yakin`), `src/world/landmarks.js`

## 2026-12-27 · Direksiyon kamerasında araç içi
- **Kim:** İşi Çağdaş tanımladı (Y5, #149). İlk üç maddeyi Batu onayladı (Çağdaş iletti); kalanı Claude, onaysız
- **Karar:** Bütün arabalarda ortak iç mekân kullanılır, ölçüsü gövdeden türer. Cam çerçevesi ve direkler gövdenin kendisidir, bu yüzden her araba yine farklı görünür.
- **Karar:** Sürücünün elleri görünmez. Ön camda damla ve silecek ayrı görevdir.
- **Karar:** Önce Şahmeran'da bitirilir. Poyraz ve Karaca aynı gövdeyi kullandığı için onlarda da açıldı; öbür arabalarda bu kamera eski yerinde kalır.
- **Karar:** Göz, arabanın ortasından sürücü koltuğuna geçti. Geriye bakınca iki koltuğun arasına kayar, yoksa kafalık arkayı kapatır.
- **Karar:** Simit tam kırışta 149 derece döner. Gerçekteki iki tura yakın dönüş, tuşla sürerken göze çılgınca gelir.
- **Karar:** Araç ekranı bu kamerada küçük açılır, X ile büyür. Oyuncunun öbür kameralardaki seçimi değişmez.
- **Karar:** Aynalar yansıma göstermez: ikinci kez sahne çizmek "Hızlı" ayarda pahalıdır.
- **Etkisi:** Y5 (#149), Y2 (#44), E6 (#45); `src/car/arac-ici.js`, `src/car/direksiyon.js`, `src/car/model.js` (`uIc`), `src/game/camera.js`, `src/game/phone.js`

## 2026-12-27 · Gece ışığı ve yol boyu
- **Kim:** İşi Batu tanımladı (D4, #30); ayrıntılar Claude, onaysız
- **Karar:** Kampüsün yaya yollarına renkli merdivenin yanındaki gerçek küre lamba dizilir. Aralık en az 16 metredir; iki lamba arası biraz loş kalır.
- **Karar:** Lamba ve bankların yeri haritada tutulmaz, yüklenirken yaya yollarından hesaplanır. Yol değişince kendiliğinden uyar, harita dosyasına dokunulmaz.
- **Karar:** Işık gerçek ışık kaynağı değil, yüklenirken hazırlanan tek haritadır. Lamba sayısı kare süresini belirgin artırmaz, Hızlı ayarında ve telefonda da çalışır.
- **Karar:** Lamba ışığı yerden 3,5 metreden sonra azalır; ağaçların tepesi daha koyu kalır.
- **Etkisi:** D4 (#30); `src/world/lamba.js`, `src/world/props.js`, `src/core.js`, `docs/raporlar/30-gece.md`

## 2026-12-27 · Honda City
- **Kim:** İşi Çağdaş tanımladı (Y7, #152), Batu ya da Kutlu onayladı (Çağdaş iletti). Görünüşü ve rengi Çağdaş seçti; kalanı Claude, onaysız
- **Karar:** 2023 model, makyaj öncesi sedan; fabrika rengi meteor gri. Türkiye'de 2023'te satılanın hangi yüz olduğunu kaynaklar yazmıyor.
- **Karar:** Güç ve tork gerçek araçtaki gibidir (121 bg, 145 Nm). Ağırlık kaynaklara göre 1.107-1.189 kg arasında, 1.150 alındı. CVT yerine altı vites var, oyunda CVT yok. 0-100 gerçeğinden yaklaşık bir saniye kısa; öbür günlük arabalarla aynı ölçüde.
- **Karar:** City de gerçeği gibi önden çeker. Y6'daki sekiz arabayla aynı kurala uyar: yalnız oyuncu sürerken.
- **Karar:** Kilitler gelince (E2) City kilitli başlar. Baştan açık kalanlar yine Kalos, i20 ve Vitara'dır.
- **Karar:** Hazır model kullanılmadı, öbür günlük arabalar gibi ölçüden üretildi. Farların arasındaki krom bant için boyaya krom eklendi; yalnız City'de açık, öbür arabaların görüntüsü değişmedi. Marka amblemi çizilmedi.
- **Yan etkisi:** Haftanın yarışındaki araba sırası değişir, site hafta ortasında güncellenmemeli. 308'in rakiplerinde Vitara'nın, Corsa'nınkilerde BMW 320'nin yerini City alır.
- **Etkisi:** Y7 (#152), Y2 (#44), Y6 (#151), E2 (#20); `src/car/physics.js`, `src/car/model.js`, `src/ses/motor-ses.js`

## 2026-12-27 · Dengeli sürüş: klavye ve önden çekiş
- **Kim:** İşi Çağdaş tanımladı ve yönü seçti (Y6, #151). Görevin alınmasını Batu ya da Kutlu onayladı (Çağdaş iletti). Sayılar ve ayrıntılar Claude, onaysız
- **Karar:** Klavyede tuş, hızlı giderken kırmanın %40'ına çabuk, kalanına yavaş döner. Baştan sona aynı hızla dönmesi denendi ve bırakıldı: ilk tepki geciktiği için sanal sürücünün turları %3-7 uzadı.
- **Karar:** Oyun kolu ve dokunmatikte çubuğun değeri değişmez, yalnız ani hareket 0,12 saniyeye yayılır.
- **Karar:** Sekiz araba yalnız oyuncu sürerken önden çeker. Rakipler ve trafik arkadan itmeye devam eder, yarış dengesi bozulmasın.
- **Karar:** Önden çekişte dışarı açılmayı abartan yapay kuvvet eklenmedi.
- **Karar:** Yüksek hızda tam kırmada dönüşün dalgalanması bu görevden çıktı, ayrı görev olacak (Çağdaş).
- **Açık:** Eski rekorların kalıp kalmayacağına Batu ya da Kutlu karar verir.
- **Etkisi:** Y6 (#151); `src/car/girdi.js`, `src/car/physics.js` (`on`, `oyuncuCekisi`), `docs/raporlar/151-dengeli-surus.md`

## 2026-12-27 · Dönen teker ve ağaç kenarında hareket bulanıklığı
- **Kim:** İşi Çağdaş tanımladı (Y8, #154); ayrıntılar Claude, onaysız
- **Karar:** Hızlanan tekerin kolları, jantın renginde dönmeyen bir diske karışır. Yaklaşık 20 km/s'te belirmeye başlar, 45 km/s'ten sonra kollar seçilmez (5 kollu jantta iki katı hızda). Kaliper görünür kalır; el freninde arka teker durduğu için orada disk çıkmaz.
- **Karar:** Hızlı geçen ağaç ve direklerin izi arkalarındaki duvara ve göğe de taşar, kenarları yırtık durmaz. Bulanan yer artık keskinleştirilmez.
- **Karar:** Kenar düzeltmesi "Hızlı"da kapalıdır, telefonda hareket bulanıklığı zaten yoktur. Son görüntü geçişi M1 Pro'da "Dengeli"de 0,32'den 1,10 ms'ye, "Yüksek"te 0,63'ten 1,48 ms'ye çıktı; "Hızlı"da değişmedi.
- **Karar:** Karşıdan gelen araçlar net kalır ve bulanıklığın genel şiddeti değişmez.
- **Etkisi:** Y8 (#154). Y2 (#44), E6 (#45), Y7 (#152): kol sayısı ya da jant ölçüsü değişirse disk de değişmeli; `src/car/teker.js`, `src/car/model.js`, `src/game/cars.js`, `src/world/raid.js`, `src/goruntu/post.js`, `src/game/quality.js`

## 2026-12-27 · Harita sadeleşti, containerlar taşındı, Circus ipe çıktı
- **Kim:** Kutluhan
- **Karar:** Containerlar Kuzey Kapısı ile halı saha arasındaki birikintinin yanında, okul sınırındadır. Eski yer boş servis alanıdır.
- **Karar:** Haritada not harfi yazılmaz. Mini oyunlar küçük noktadır, adları yakınlaşınca çıkar. Yer listesinde 2 işaretli yer (tünel) bulunsa da haritada görünmez.
- **Karar:** Ateş çemberi kalktı. Yerine iki ağaç arasında ip var, E ile yürünür.
- **Karar:** "Müziğin akışına gir" yalnız `akis:1` olan ses kaynaklarında çıkar: iki Offtown sahnesi, RadyoSU stüdyosu, hangar.
- **Karar:** GNO yerine GPA yazılır. Sabancı Odeon'un adı Amfi Tiyatro oldu. AmfiBank yer olmaktan çıktı, insanlar duruyor.
- **Neden:** Harita kalabalıktı, alevler her karede yüzlerce parça çiziyordu, containerların yeri gerçeğe uymuyordu.
- **Etkisi:** Eski kayıttaki yer adları `src/game/state.js` içindeki tabloyla yenisine çevrilir. Seçmeli derslere `ip` eklendi.

## 2026-12-27 · Haritada görünmeyen yerler, Subway'in yönü, göldeki laptop
- **Kim:** Kutluhan
- **Karar:** Circus, SuModa, Sokak 18 ve FMAN 1099 haritada görünmez. İlk ikisi gizli yer sayılır (`PLACES` içinde 2). Öbür ikisi olağan keşiftir ama haritada çizilmez (3). Yeri haritada görünmeyen oyunun noktası da çizilmez.
- **Karar:** SUSAM'ın simgesi palet, Akbank'ınki lira, Şok Market'inki alışveriş arabasıdır.
- **Karar:** Subway, Pizza Bulls ile aynı yöne bakar: kapısı ve camı batıdaki meydana açılır, yol tarafında yalnız tabelası vardır.
- **Karar:** Gizli göldeki laptop kalktı, videosu Bilgi Merkezi'nin 2. katındaki boş bir bilgisayarda açılır. Göl gizli yer olarak durur.
- **Karar:** Susimit ile Starbucks arasındaki merdivenin önündeki ve üstündeki lamba direği kalktı, ışığı durur.
- **Etkisi:** `src/world/landmarks.js`, `src/nav.js`, `src/game/roam.js`, `src/world/ic/subway.js`, `src/world/lamba.js`, `src/world/kaynak-esya.js`
## 2026-12-27 · Garaj kamerası duvara girmez
- **Kim:** Hata Honda City (Y7, #152) denenirken görüldü; görevin başlaması onaylandı (Çağdaş iletti), ayrıntılar Claude, onaysız
- **Karar:** Modifiye ekranında kamera duvarda durur, araç aynı boyda kalsın diye görüş açısı genişler. Yalnız açık kapıdan dışarı çıkabilir. Garajın ölçüsü ve arabanın yeri değişmedi.
- **Karar:** Spoyler tam arkadan değil, sol arka köşeden gösterilir: arabanın arkasında duvara yalnız 1,4 metre var.
- **Karar:** Tezgâhtaki usta bilgisayarın yanına geçti, eski yerinde kanadın önünü kesiyordu.
- **Karar:** 700 pikselden dar pencerede modifiye paneli alta iner; yanda durunca arabayı bütünüyle örtüyordu. Telefon düzeni aynı.
- **Etkisi:** Y9 (#157); `src/world/garaj-yer.js`, `src/world/garage.js`, `src/game/camera.js`, `src/css/style.css`
## 2026-12-27 · Yükleme ekranı: gece kampüs filmi
- **Kim:** Ada istedi ve onayladı; ayrıntılar Claude
- **Karar:** Siyah yükleme ekranının yerine kampüsün gece ışıklarında üç yerden göründüğü 12,6 saniyelik film gelir. Önce gün batımında kayan araba denendi, bulanık ve yapay durduğu için bırakıldı.
- **Karar:** Film hazır videodur, çünkü yüklenirken sayfa takılır ve 3B dünya daha yoktur. Kampüs değişince kendiliğinden güncellenmez, `node tools/yukleme-filmi.mjs` ile yeniden çekilir.
- **Karar:** Filmin göğü ve duvar ışıkları filme özeldir, oyundaki gece değişmez.
- **Karar:** "1-2 dakika sürer" yazısı kalktı. Çubuk biten işe göre değil, aşamaların ölçülen süresine göre ilerler. Altta beş ipucu döner.
- **Karar:** Bu ekran #69'u kapatmaz: örnek ekranın hangisi olacağı ve arayüz kuralları hâlâ Batu'nun kararı.
- **Etkisi:** C8 (#69); `src/yukleme.js`, `src/css/yukleme.css`, `src/css/acilis/`, `src/ui.js`, `tools/yukleme-filmi.mjs`

## 2026-12-27 · Göbek gerçeğine göre yenilendi, üstünden geçilir
- **Kim:** Çağdaş (görünüm, duvarın kalkması, gerçekçi ezilme); ayrıntılar Claude, onaysız
- **Karar:** Rektörlük'ün önündeki kavşağın ortası 2014 Street View görüntülerine göre kuruldu: geniş beton, tuğla kenar, çiçek tarhı, geçitli alçak çit, kısa çim. Arabayı durduran duvar kalktı; çit yalnız yayayı durdurur, yaya geçitlerden girer. Çit, çiçek ve çim araba geçince yatar, 16-24 saniye sonra yavaşça doğrulur. Çit hasar vermez. Gezinti dışındaki modlarda çit daha çok tutar ve göbeğin toprağı yavaşlatır.
- **Neden:** Kalıcı ezilme seçilmedi, kavşak kısa sürede hep çiğnenmiş görünürdü. Yavaşlatma olmadan göbekten geçmek yarışta yaklaşık 2 saniye kazandırıyordu (içinden 2,6, çevresinden 4,7 sn); şimdi içinden 5,2-5,9, çevresinden 4,6-4,9 sn (Şahmeran ve Karaca, benzetim).
- **Etkisi:** `src/world/gobek.js` (yeni), `src/world/index.js`, `trees.js`, `ground.js`, `src/game/sim.js`, `quality.js`. Harita dosyaları değişmedi. Görev numarası yok
## 2026-12-27 · Düz saha, yeni kale ve gol anı
- **Kim:** İki kişilik denemede görüldü (#35), isteyen alpergun44; ayrıntılar Claude, onaysız
- **Karar:** Halı saha ve büyük saha teraziye alındı. Halı sahada köşeler arasında 1,15 m, büyük sahada iki kenar arasında 6 m kot farkı vardı. Fark sahanın dışındaki çim şevde kapanır, yanlarındaki asfalt yerinde kalır.
- **Karar:** Düzleme harita dosyasında değil, oyun açılırken yapılır. Harita dosyaları tek elde ve şu an Batu'nun zemin işinde (#71). Harita yeniden üretilirse bu adım aynen çalışır.
- **Karar:** Kaleler yuvarlak direkli, arkası ve yanları fileli. Fileden artık geçilmez.
- **Karar:** Gol olunca file topun girdiği yerden şişer, büyük "GOL!" yazısı çıkar, seyirci sesi gelir ve kamera filenin arkasına geçip sevinci gösterir. Gol sonrası bekleme bunun için 1,15 saniye uzadı, iki oyuncuda da aynı.
- **Karar:** Direk, kurtarış ve dışarı giden top da kendi sesini ve yolunu aldı. Atışın zorluğu ve kurtarış kuralı değişmedi.
- **Karar:** Bilgisayarda hareketi azaltma ayarı açıksa sarsıntı ve yakınlaşma olmaz.
- **Etkisi:** B1 (#35); `src/world/ground.js` (`sahaDuz`), `src/world/kale.js`, `src/world/props.js`, `src/oyun/penalti.js`, `src/ses/sesler.js`, `tools/test-sim.mjs` (`saha`)

## 2026-12-27 · Her modun kaydı ayrı, arkadaşın odasında ayrı öğrencilik (#118)
- **Kim:** Batu; Claude önerdi, Batu değiştirip onayladı
- **Karar:** Para, garaj ve ilerleme her modda ayrıdır; ad, plaka, karakter ve ayarlar ortaktır. Transkript ve mezuniyet Kampüs hayatı'nındır.
- **Karar:** Eski kaydın parası, garajı ve transkripti Kampüs hayatı'na, yarış rekorları Yarış'a, mini oyun rekorları Mini oyunlar'a geçer. Takılı parçalar öbür modlara kopyalanmaz, orada arabalar fabrika çıkışı başlar.
- **Karar:** Sandbox'ta para sınırsızdır. Önceki "Sandbox'ta para yok" kararının yerine geçer.
- **Karar:** Arkadaşın odasında Kampüs hayatı oynanınca o odanın ayrı kaydı olur, tek başına oynanana karışmaz. Odada Sandbox gezilirse Sandbox'a, oradan açılan yarış Yarış'a yazılır.
- **Etkisi:** K4 (#118), E2 (#20), B6 (#123); `src/kayit.js`, `src/game/modkayit.js`, `docs/gdd.md` (AS3 ve AS12 cevaplandı)

## 2026-12-27 · Mod kayıtlarında Claude'un verdiği küçük kararlar (#118)
- **Kim:** Claude, onaysız
- **Karar:** Oda ekranına "Sandbox / Kampüs hayatı" seçimi kondu, varsayılan Sandbox. Herkes kendi kaydını seçer; B6 (#123) bunu değiştirebilir.
- **Karar:** Oda kodu her açılışta değiştiği için kayıt kurucunun kalıcı, rastgele kimliğine bağlanır. Başka arkadaş kurarsa ayrı kayıt olur. Eski sürümle kurulan odaların kimliği yoktur, hepsi tek kaydı paylaşır.
- **Karar:** Kampüs hayatı içinden (Mete'nin daveti ya da odada Kampüs hayatı seçiliyken) açılan yarış o kayda sayılır, yoksa zorunlu RACE 210 geçilemez. Yarış modunda transkripte not yazılmaz.
- **Karar:** İlk adımlar rehberi bütün modlarda ortaktır, her modda yeniden başlamaz (AS18 açık kalır).
- **Karar:** `npm run test:acilis` süre sınırı 150'den 240 saniyeye çıktı: yeni denemeyle 147 saniye sürüyordu. İki parçaya bölüp aynı anda koşturmak denendi, bilgisayarı boğup boşuna hata verdiği için bırakıldı.
- **Etkisi:** B6 (#123), G4 (#19); `tools/mp.mjs`, `src/net.js`, `tools/acilis.mjs`

## 2026-12-27 · Elemede kapı kararı geçiş saatine göre
- **Kim:** Hata üç oyunculu denemede görüldü (Y1, #33); ayrıntılar Claude, onaysız
- **Karar:** Odada elenen, kapıdan geçiş saatine göre belli olur. Önceden kurucunun ekranında görünen yere bakılıyordu; arkadaşın aracı orada biraz geriden geldiği için finali konuk önce bitirse de kurucu kazanmış sayılıyordu.
- **Karar:** Son iki kişiden biri geçince karar yarım saniye bekler, yavaş bağlantıda biraz daha. O arada gelen bitiş haberi hesaba girer.
- **Karar:** Odada elemenin finalinde çizgide "BİTİŞ" yazar, "KAZANDIN!" ya da "2. OLDUN" karar gelince çıkar. Yazı ile tablo artık ayrı şey söylemez.
- **Karar:** Bilgisayara karşı eleme ve odadaki Klasik yarış değişmedi.
- **Etkisi:** Y1 (#33); `src/eleme.js` (`hakemKarar`), `src/game/race.js`, `src/net.js` (`GECIKME`)

## 2026-12-27 · Araçların altında temas gölgesi
- **Kim:** Çağdaş istedi (arabalar uçuyormuş gibi duruyordu); ayrıntılar Claude, onaysız
- **Karar:** Sürülen, trafikteki, park etmiş ve NPC araçların altına, tekerlerin dibinde koyulaşan yumuşak bir karartı kondu. Her kalitede ve telefonda açıktır, ayarı yoktur. Araç havalanınca yerde kalır ve söner, uzakta (60-110 m) kaybolur. Bisiklet ve skuterde yoktur.
- **Neden:** Güneş gölgesi vardı ama yana düşüyor; akşam, gölgede ve kapalı havada aracın altı aydınlık kalıyordu. Köşe gölgesi "Hızlı"da ve telefonda kapalı, açıkken de yetmiyordu. Otopark sahnesinde 10 kadar ek çizim, kare süresinde ölçülebilir artış yok ("Dengeli").
- **Etkisi:** `src/car/temas.js` (yeni), `src/car/model.js`, `src/game/cars.js`, `src/world/parca.js`. Görev numarası yok
