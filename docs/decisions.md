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

## 2026-12-27 · Kulüpler, CoSpace, tünel ve zipline
- **Kim:** Kutlu istedi; SuGastro'nun mantı atölyesi ve FMAN G098'de olması, tünelin ikinci çıkışı Claude, onaysız
- **Karar:** Tünel, zipline, Circus ve SuModa haritada görünmez, bulununca keşfe yazılır. Zipline yalnız kuleye çıkınca E ile çıkar.
- **Karar:** Panel, drip check ve mantı seçmeli derstir, mezuniyet için gerekmez.
- **Neden:** Kampüsün bilinen yerleri ve söylentileri oyunda bulunsun, yeni işler eski kayıtları bozmasın.
- **Etkisi:** `docs/kulupler.md`, duruş 28 (asılı)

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

## 2026-12-27 · Yarış kataloğu ve hazırlık ekranı (#119)
- **Kim:** Claude önerdi, Batu onayladı
- **Karar:** Haftanın yarışı katalogda en üstte geniş karttır ve doğrudan yarışa girer. Süreli tur ayrı kart değildir, rota seçilince "Rakiplerle / Süreli tur" diye sorulur.
- **Karar:** Rota kartında harita, ad, uzunluk ve oyuncunun en iyi turu yazar. Ödül yalnız haftanın yarışında yazar, öbürleri para vermez.
- **Karar:** Tur sayısı, rakip seviyesi ve saat, araba ve plakayla aynı ekranda seçilir. Son seçilenler hazır gelir.
- **Karar:** Yarış'tan çıkınca dört mod değil katalog açılır.
- **Karar (Claude, onaysız):** En iyi tur, hangi arabayla olursa olsun en hızlısıdır ve arabanın adı yanında yazar. Katalogda kart seçmeden Enter'a basınca son seçilen rotanın hazırlığı açılır.
- **Etkisi:** Y4 (#119), O2 (#120), E2 (#20), B6 (#123); `src/game/katalog.js`, `src/game/anamenu.js`, `src/game/anamenu-html.js`, `src/css/katalog.css`

## 2026-12-27 · Direk, levha, bariyer ve yol eşyası yıkılır
- **Kim:** Çağdaş (yarışta çarpılan her şey mantıklı yıkılsın, 2-3 dakikada düzelsin); ayrıntılar Claude, onaysız
- **Karar:** Lambalar, viraj levhaları, su bariyerleri, tel çit, bank, çöp kutusu, hız kamerası, bölge levhaları ve ana kapının gövdesi, babası, DUR levhası yıkılır. Sokak lambası 20 km/s'nin altında arabayı durdurur, 20-38 arasında eğilir, üstünde kopar. Küçük eşya daha yavaşta savrulur. Ağır eşya arabayı daha çok yavaşlatır: 60 km/s ile lambaya vuran araç yaklaşık 44 ile sürer.
- **Karar:** Binalar, otoyol korkulukları, başlangıç köprüsü, benzinlik ve viyadük ayakları, kaleler, stadyum direkleri ve insanların oturduğu masalar sağlam kalır.
- **Karar:** Kopan lamba titreyip söner, yerdeki ışığı da gider. Yıkılan eşya yolu kapatmaz, araba değince yeniden sürüklenir.
- **Karar:** Eşya 2,5 dakika sonra kimse bakmıyorken, en geç 3 dakikada yerine gelir. 25 m yakınında araç varsa bekler. Yeni oyunda hepsi yerindedir. Aynı anda en çok 90 eşya yıkık durur, fazlasında en eskisi düzelir.
- **Karar:** Çiti yıkıp uzun kestirme yapmak kazandırmaz: yarış sayacı pistten 40 m uzaklaşınca ya da 70 m'den çok atlayınca ilerleme yazmaz. Bu kural önceden vardı, değişmedi.
- **Etkisi:** `src/car/yikim.js`, `src/game/yikim.js`, `tools/test-yikim.mjs` (yeni); `physics.js`, `lamba.js`, `props.js`, `spots.js`, `stil-efekt.js`, `sesler.js`. Yeni oda iletisi `yik` (`tools/mp.mjs`): oda sunucusu güncellenene kadar internet odalarında herkes yalnız kendi yıktığını görür. Yeni kayıt anahtarı yok. Görev numarası yok

## 2026-12-27 · Diller Okulu dıştan gerçeğine göre yenilendi
- **Kim:** Claude, onaysız (N10, #77)
- **Karar:** Bina Street View ve uydu görüntüsünden ölçülerek baştan çizildi. Batıdaki sütunlu geçit, kuzeybatıdaki geçit ağzı, avludaki cam giriş, çatıdaki yüksek bölüm ve iki cam kule eklendi.
- **Karar:** Batı geçidi ve güney revağı açık: altından yürünür. Batı kapısı geçidin iç duvarına, güneydoğu kapısı revağın arka duvarına alındı. Güneybatıdaki kapı kalktı, gerçekte yerinde geçit var.
- **Karar:** Parapet 24,2 yerine 24,6 m. Fotoğrafta zeminden parapete 10,2 m ölçüldü.
- **Karar:** Geçitlerin altı haritada çim. Harita dosyaları tek elde olduğu için taş zemin oyun açılırken serilir (`TAS`). Harita yeniden üretilirse bu adım aynen çalışır.
- **Etkisi:** N10 (#77); `blender/sl.blend`, `public/m/bina/sl.z`, `public/m/yaya.z` (beş nokta), `src/world/ground.js`, `tools/test-sim.mjs`, `docs/raporlar/77-diller-okulu.md`

## 2026-12-27 · Araçların altında temas gölgesi
- **Kim:** Çağdaş istedi (arabalar uçuyormuş gibi duruyordu); ayrıntılar Claude, onaysız
- **Karar:** Sürülen, trafikteki, park etmiş ve NPC araçların altına, tekerlerin dibinde koyulaşan yumuşak bir karartı kondu. Her kalitede ve telefonda açıktır, ayarı yoktur. Araç havalanınca yerde kalır ve söner, uzakta (60-110 m) kaybolur. Bisiklet ve skuterde yoktur.
- **Neden:** Güneş gölgesi vardı ama yana düşüyor; akşam, gölgede ve kapalı havada aracın altı aydınlık kalıyordu. Köşe gölgesi "Hızlı"da ve telefonda kapalı, açıkken de yetmiyordu. Otopark sahnesinde 10 kadar ek çizim, kare süresinde ölçülebilir artış yok ("Dengeli").
- **Etkisi:** `src/car/temas.js` (yeni), `src/car/model.js`, `src/game/cars.js`, `src/world/parca.js`. Görev numarası yok

## 2026-12-27 · Yüksek hızda dönüş dalgalanmaz
- **Kim:** İşi Çağdaş tanımladı (Y10, #158), görevin alınmasını Batu ya da Kutlu onayladı (Çağdaş iletti). Sayılar ve ayrıntılar Claude, onaysız
- **Karar:** Araba yolun tutabildiğinden hızlı dönünce yalnız fazlası sönümlenir. Asıl neden kayma yardımı değil bu savrulmaydı; yardım kapatılınca da dalgalanma sürüyordu.
- **Karar:** Kayma yardımının eşiği yalnız oyuncu viraja kırarken yükselir. Her durumda yükseltmek denendi ve bırakıldı: darbeden sonra araba daha geç toparlanıyordu.
- **Karar:** Sönüm 65 km/s'in altında çalışmaz, yavaş virajda arkadan itişli arabaların gazla kayması kalır.
- **Yan etkisi:** Yüksek hızda yalnız tuşa basılı tutarak drift puanı alınamaz, el freniyle alınır.
- **Etkisi:** Y10 (#158), Y6 (#151); `src/car/physics.js` (`DENGE`, `denge`), `src/game/setup.js`, `docs/raporlar/158-donus-dalgalanmasi.md`

## 2026-12-27 · Suda düzlemsel yansıma
- **Kim:** Yansımayı ve Dengeli ile Yüksek'te açık olmasını Çağdaş istedi, oyunda deneyip görünümü onayladı; ayrıntılar Claude, onaysız
- **Karar:** Göl, gölet ve havuzlar gerçek ayna görüntüsü alır. "Hızlı" ve telefon eskisi gibi kalır, "Işık efektleri" ayarı bunu da kapatır.
- **Karar:** Her karede yalnız görüşte en çok yer kaplayan su aynalanır. Dengeli'de görüntü iki karede bir yenilenir.
- **Karar:** Yansıma, suyun ışıktaki dalgasından daha az kırılır; tam dalgayla karşı kıyı okunmuyordu.
- **Karar:** Yansıma biraz yumuşak ve dikeyde uzatılmış okunur. Çağdaş suyu fazla hareketli buldu; keskin hâli kamera yürürken kıpırdıyordu.
- **Neden:** Ekran uzayı yansıma ekran dışındaki ağacı ve kuleyi gösteremiyordu. Küp yansıma suda yanlış yere düşer.
- **Etkisi:** D8 (#170); `src/goruntu/ayna.js` (yeni), `src/world/ground.js`, `src/goruntu/isik.js`, `src/game/quality.js`, `tools/test-ayna.mjs`. Harita dosyaları değişmedi.

## 2026-12-27 · Rektörlük dıştan gerçeğine göre yenilendi
- **Kim:** Claude, onaysız (N11, #78)
- **Karar:** Bina Street View ve uydu görüntüsünden ölçülerek baştan çizildi. Kuzeye üç bölmeli cam kule, dışa açılan geniş saçak ve giriş sundurması; güneye derin revak ve ortasında iki kat yüksek cam giriş geldi.
- **Karar:** Çatıdaki küçük fener kalktı, uydu görüntüsünde yok. Yerine güneş panelleri kondu.
- **Karar:** Oyunun zemini kuzeyde gerçeğinden yüksek, güneybatıda alçak. Kirişin altı 21,2 m'ye kondu ki iki yanda da iki sıra pencere sığsın. Kuzeydeki bodrum pencereleri ve cam kulenin bir bandı bu yüzden yok.
- **Karar:** Revağın altına Diller Okulu'ndaki yöntemle taş serildi (`TAS`). Harita dosyaları ve arazinin yüksekliği değişmedi.
- **Karar:** `TAS` listesindeki geçitlerin altına sokak lambası konmaz.
- **Etkisi:** N11 (#78); `blender/rektorluk.blend`, `public/m/bina/rektorluk.z`, `src/world/ground.js`, `src/world/lamba.js`, `docs/raporlar/78-rektorluk.md`

## 2026-12-27 · Arabadan çıkan parçacıklar türlere ayrıldı
- **Kim:** İsteyen ve görünüşü onaylayan Çağdaş; Batu ve Kutlu başlanmasını onayladı (Çağdaş iletti). Ayrıntılar Claude, onaysız
- **Karar:** Tek yuvarlak duman yerine zemine göre ayrı parçacıklar: asfaltta duman, çimde ot, toprakta toz, ıslakta su. Çarpınca ve sürtününce kıvılcım, ağaçta yaprak. Doku indirilmez, hepsi kodla çizilir.
- **Karar:** Dumanın eşiği değişmedi, yalnız belirgin kaymada çıkar. Ölçümde tam gaz kalkış ve tam fren hiçbir arabada duman çıkarmadı; kalkış dumanı ve egzoz alevi eklenmedi.
- **Karar:** Arkadaşın çarpması ağdan ayrıca gönderilmez, artan hasarından anlaşılır. Hasar ayarı kapalıysa arkadaşta kıvılcım görünmez.
- **Karar:** "Hızlı"da ve telefonda daha az parça çıkar. Haritanın görünmez sınırı, göl kıyısı ve çit bitkisi kıvılcım çıkarmaz.
- **Karar:** Jetski, yıkama köpüğü ve göçmüş kaputun dumanı eskisi gibi kalır, kendi havuzunda durur. Tek fark: akıllı çözünürlük küçülünce parçacıklar artık olduğundan büyük çizilmez.
- **Karar:** Duman, su ve toz oyuna bakılarak plandaki ilk değerlerden koyu yapıldı; ilk hâli oyun kamerasından seçilmiyordu.
- **Neden:** Çim ile toprak aynı görünüyor, çarpmanın görüntüsü yoktu. Dokulu duman daha ayrıntılı olurdu, ama indirme ve çizim yükü getirirdi.
- **Etkisi:** Y11 (#164); `src/goruntu/parcacik.js`, `parcacik-kural.js`, `src/game/parcaciklar.js` (yeni), `src/goruntu/fx.js`, `src/car/physics.js` (sürüş aynı), `src/game/sim.js`, `multi.js`, `yikim.js` (tozu yeni türe bağlandı), `src/world/props.js`, `index.js`, `south.js`, `tools/test-parcacik.mjs`. Ölçüm: `raporlar/164-parcaciklar.md`

## 2026-12-27 · Ekonomi: fiyatlar, araba kilidi ve ödüller
- **Kim:** Ada istedi, ekiple konuşulduğunu ve sayıları seçme yetkisi verdiğini söyledi. Sayılar oynanarak denenmedi
- **Karar:** Bütün fiyat ve ödüller `src/denge.js`'te. İlk satın alma 10 dakikanın altında, Şahmeran tek başına 4 saat, bütün arabalar 18 saat civarı hedeflendi.
- **Karar:** Sıradan yarış yola, sıraya ve zorluğa göre öder. Rota başına üç madalya bir kez para verir. Haftanın yarışı 1.500, 900, 500 ₺ oldu; eskisi sıradan yarışın altında kalıyordu.
- **Karar:** Aynı işi art arda yapınca ödül %40'a kadar iner, başka iş yapınca düzelir.
- **Karar:** Eski oyuncu, o modda kullandığı arabaları korur. Haftanın yarışının arabası ödünçtür. Odada bütün arabalar herkese açıktır ki arkadaş çağırmak kilide takılmasın.
- **Karar:** Kampüs hayatı şimdilik Kalos ile başlar: ilk arabanın 2. sınıfta gelmesi sınıf sistemini bekliyor.
- **Karar:** Kampüs hayatında dersler de para verir, yoksa araba almak yalnız kuryeliğe kalıyordu.
- **Etkisi:** E1 (#13), E2 (#20), E4 (#22), AS7 ve AS8 kapandı; `src/denge.js`, `src/galeri.js`, `src/game/galeri.js` (yeni), `docs/raporlar/13-ekonomi.md`

## 2026-12-27 · Bina görevlerinde "zemine dokunma" kuralı kalktı
- **Kim:** Batu
- **Karar:** Binayı yapan, oturduğu ve çevresindeki zemini, taban şeklini, taş ve yaya yollarını aynı görevde düzeltir. Ayrı görev açılmaz, izin beklenmez. Açık 22 bina görevinin notu değişti.
- **Neden:** Zemin ayrı göreve kalınca aynı yer iki kez yapılıyordu (#65, #70, #71 ve #78'de kural zaten delinmişti).
- **Kalan sınır (teknik):** `campus.json`, `map.bin` ve ortak `public/m/` dosyaları elle birleştirilemez. Değiştiren önce açık PR'lara bakar ve işi çabuk gönderir.
- **Etkisi:** N4-N26 (#71-#93), D1 (#23); `PROJE.md`

## 2026-12-27 · Düz yurtlar fotoğrafa göre yeniden çizildi
- **Kim:** Yurtlara geçmeyi alpergun44 istedi; ayrıntılar Claude, onaysız
- **Karar:** B2'nin döşemeleri kapının açıldığı kata indirildi, saçağı 3,6 m alçaldı. Aynı ölçüyle B12 2,7 m, B5 2,6 m, G 0,8 m, F 0,5 m alçaldı.
- **Karar:** Dış duvarlar haritadaki tabanda kaldı. Gerçekte geride duran bölümler (B2 ile B12'nin ucu, F ile G'nin ortası) tabanın içine çekildi, çarpışma çizgisi `Carpisma` ile onları izler.
- **Karar:** B2-B5 ve B5-D1 bağlantıları eklendi. İkisi de tabanın dışına yalnız baş yüksekliğinin üstünde taşar, altları açıktır.
- **Karar:** Fotoğrafı bulunamayan cepheler komşu cepheye göre çizildi, listesi raporda.
- **Neden:** Eski modelde B2'nin kapısı 4,7 m'lik tuğla kaidenin içindeydi, fotoğrafta zemin katta. Beş yurt da aynı düz cepheydi, balkon, kule, burun ve bağlantı yoktu.
- **Etkisi:** N9 (#76), M5 (#43), N16-N19 aynı parçaları kullanabilir; `blender/yurt-b2.blend`, `yurt-b12`, `yurt-b5`, `yurt-f`, `yurt-g` ve oyuna giden dosyaları, `docs/raporlar/76-duz-yurtlar.md`

## 2026-12-27 · 28 Aralık yayını: üç mod açık, Kampüs hayatı kilitli
- **Kim:** Batu; ayrıntıları Claude önerdi, Batu onayladı
- **Karar:** 28 Aralık'ta herkese açık site güncellenir. Yarış, Mini oyunlar ve Sandbox açılır; Kampüs hayatı kartı "Yakında" yazar, odadaki seçeneği de kilitlidir. Geliştirme sürümünde açık kalır, kayıtlar silinmez.
- **Karar:** Mini oyunlarda 13 oyunun hepsi katalogdan açılır. Tavla, Kafa topu ve Penaltılar arkadaşa karşı da oynanır, ötekiler şimdilik tek kişiliktir. Odada üç dört kişi varsa iki kişi oynar, ötekiler bekler.
- **Karar:** Sandbox'ta altı başlangıç yeri kalır, saat ve hava da başta seçilir.
- **Karar:** Mezunların bağışı için menüye "Destek ol" düğmesi, kampüse iki üç pano konur; ikisi de PayPal'ı açar. Yazı oyunun ekibi adınadır, üniversite adına değil.
- **Etkisi:** C10 (#178), C11 (#179), A7 (#180), O2 (#120), Z5 (#121), A1 (#36)

## 2026-12-27 · Tek internet sunucusu, davet bağlantısı ve fakülteler ligi
- **Kim:** Ada istedi, sunucuyu kendisi açacak. Lig kuralını (haftanın yarışı fazla puan, günlük sınır, kişi başına ortalama) Ada seçti; puan sayıları onaysız
- **Karar:** Oda, skor ve lig aynı ücretsiz sunucuda çalışır, kart gerekmez. Kayıt Upstash'te durur çünkü ücretsiz Render diski siliyor.
- **Karar:** Davet bağlantısını açan düğmeye basmadan odaya girer ve odadakilerden birinin yanında başlar.
- **Karar:** Beş oyuncusu olmayan fakültenin toplamı beşe bölünür, tek kişi ligi kazanamaz. Sunucuya ad gitmez.
- **Karar:** Derlenmiş oyun Wi‑Fi'dan ya da bu bilgisayardan açılırsa internet sunucusunu kullanmaz, Wi‑Fi odası eskisi gibi kalır.
- **Etkisi:** B4 (#55); `src/lig.js`, `src/game/lig.js`, `tools/lig.mjs`, `tools/depo.mjs`, `tools/istek.mjs` (yeni), `tools/skor.mjs`, `tools/oda.mjs`, `tools/mp.mjs`, `src/net.js`, `src/main.js`, `render.yaml`, `docs/sunucu.md`

## 2026-12-27 · Mini oyunlar arkadaşa karşı: on oyun
- **Kim:** Ada istedi, Batu mini oyunları Ada'ya bıraktı (Ada söyledi). Aşağıdaki kuralları Claude seçti, oynanarak denenmedi
- **Karar:** Yer kapma'da arkadaşlar yapay rakiplerin yerine geçer, en çok dört kişi; boş kalan yeri yapay rakip doldurur.
- **Karar:** Skor yarışında rakibin puanı oyun sürerken görünmez, bitirince görünür. Erken bitiren sonuç ekranında bekler ya da çıkar.
- **Karar:** Yarışta herkese aynı içerik çıkar. Çağrılan oyuncu oyunun yerine getirilir.
- **Etkisi:** O3 (#125), O4 (#126); katalogdan açılma ve yapay zekânın zorluğu O2'de (#120). `src/oyun/skor-yaris.js`, `src/oyun/yer-mac.js` (yeni), `src/oyun/basket-mac.js`, `src/oyun/es.js`, `src/game/minigames.js`

## 2026-12-27 · Güvenlik peşine düşer, tutanak telefona mail olarak gelir
- **Kim:** Ada istedi: hız yapınca ve güvenliğe çarpınca kovalasın, ekranda orta boy bir uyarı çıksın, tutanak telefona mail gelsin, kaçmak hafif zor olsun. Drift ve korna sebepleri, ceza tutarları ve hız sınırı (50) Claude'un önerisi, onaysız
- **Karar:** Güvenlik yalnız gördüğüne kızar: devriye aracı 42 m içinde ve arada duvar yokken, kapıdaki kulübe 24 m içinde. Önce uyarı çıkar, sürerse kovalar.
- **Karar:** Kaçana para verilmez, en uzun kaçış kaydedilir. Bir tutanak 300 ₺'yi geçmez, bakiye eksiye düşmez, Sandbox'ta para kesilmez.
- **Karar:** Yarışta, işte, sınavda ve mini oyunda hız, drift ve korna suç sayılmaz.
- **Neden:** Her hız yapana ceza gelse oyunun en eğlenceli yanı cezalandırılırdı.
- **Etkisi:** G8 (#187), AS25'in güvenlik kısmı; `src/tutanak.js`, `src/game/guvenlik.js`, `src/game/posta.js`, `src/css/guvenlik.css` (yeni), `src/world/raid.js`, `src/game/phone.js`, `src/game/mesaj.js`, `src/denge.js`

## 2026-12-27 · Öğrenci Birliği'nde duvara yaslanan karakter
- **Kim:** Arda istedi; yerini, kıyafetini, elindekileri ve yanına gidilip konuşulmasını kendisi seçti. Sözleri Claude yazdı, onaysız
- **Karar:** Arda siyah duvara yaslanır, sigara içer, elinde beyaz güller vardır. Saate bağlı değildir, hep oradadır. Görev vermez, yalnız sohbet eder.
- **Karar:** Oyunda adı yazmaz, isimsizdir: düğmede "Konuş" çıkar, altyazıda yalnız sözü görünür. Dosyalarda `arda` diye geçer.
- **Karar:** Kalabalıktan ayrı, oyuncuların ayrıntılı modeliyle çizilir. Görünüşü için karakter ekranına üç seçenek eklendi: Krem renk, Sarmaşık desen, Siyah kısa çorap. Bunları herkes kullanabilir.
- **Etkisi:** `src/world/arda.js` (yeni), `src/ui.js` (adsız altyazı), `src/world/durus.js` (32 numaralı duruş), `src/world/hero.js`, `src/karakter/karakter.js`, `src/world/ic/uc-ogrenci-birligi.js`

## 2026-12-27 · Yurtların önündeki yokuş iki düzlüğe ve iki merdivene ayrıldı
- **Kim:** Zemine geçmeyi alpergun44 istedi, Batu serbest bıraktı; ayrıntılar Claude, onaysız
- **Karar:** B2 ile B12'nin çevresi 28 m'de, B5'in önü 33 m'de düzleşti. Fark B2'nin ve B5'in güneydoğu ucundaki merdivenlerle çıkılır. Zemin en çok 5 m alçaldı. Yolların, otoparkların ve komşu binaların altı değişmedi.
- **Karar:** Sokak 18'in 20 basamağı sokağın ortasından ucuna alındı ve dikleşti, gerçekte orada. Arabayla yine çıkılıyor.
- **Karar:** B2'nin içindeki döşeme artık zeminden hesaplanmaz, bina modelindeki döşemeyle aynı kottadır (28,36 m).
- **Karar:** F'nin tabanı 14,1 m'ye daraltıldı. `npm run bina`, haritadaki tabanı değişen binada köşeleri yeni tabandan alır.
- **Neden:** Yükseklik verisi 25 m aralıklı, setleri yokuşa çeviriyor. B2 ile B12'nin alt iki katı bir uçta toprağın içindeydi.
- **Etkisi:** N9 (#76), M5 (#43); `tools/build-map.py` (`zemOrt`, `yurtKot`), `tools/bina.mjs`, `tools/test.mjs`, `src/world/spots.js`, `src/world/ic/b2-yurdu.js`, harita dosyaları, `blender/yurt-b2`, `yurt-b12`, `yurt-b5`, `yurt-f`, `docs/raporlar/76-duz-yurtlar.md`

## 2026-12-27 · Rektörlük'ün güneyi düzleşti, kuzey avlusu bir kat aşağı indi
- **Kim:** Zemine geçmeyi alpergun44 istedi, Batu serbest bıraktı; ayrıntılar Claude, onaysız
- **Karar:** Güney çimi ve revak 13,05 m'de, kuzey avlusu 9,35 m'de düz. Fark batıda dış merdivenle, revağın içinde doğu ucundaki merdivenle çıkılır. Zemin en çok 3,2 m değişti. Yolların, otoparkların ve göbeğin altı değişmedi.
- **Karar:** Kuzey girişinin önü taş kaplandı. Revağın önü, kuzey duvarının dibi ve yamaçlar çim oldu, gerçekte öyle.
- **Karar:** Ana nesnesinde `zemin` özelliği olan binada `npm run bina` köşe kotlarını dosyadaki araziden yeniden alır. Öteki binalar eskisi gibi kalır.
- **Neden:** Yükseklik verisi 25 m aralıklı, setleri yokuşa çeviriyor. Kuzeyde bodrum pencereleri toprağın içindeydi.
- **Etkisi:** N11 (#78); `tools/build-map.py` (`rekKot`), `tools/bina.py`, `tools/bina.mjs`, harita dosyaları, `blender/rektorluk`, `docs/raporlar/78-rektorluk.md`

## 2026-12-27 · Diller Okulu'nun revağı düzleşti, doğu ucuna merdiven geldi
- **Kim:** Zemine geçmeyi alpergun44 istedi, Batu serbest bıraktı; ayrıntılar Claude, onaysız
- **Karar:** Güney çimi, revak, batı geçidi ve avlu 14,97 m'de düz. Doğudaki yola revağın ucundaki iki kol merdivenle çıkılır (5 m). Zemin en çok 4,1 m değişti. Yolların ve otoparkların altı değişmedi.
- **Karar:** Revağın önü çim oldu, gerçekte öyle. Festival sahnesi zeminle birlikte 60 cm alçaldı.
- **Neden:** Yükseklik verisi 25 m aralıklı, setleri yokuşa çeviriyor. Doğuya gidince sütunlar kısalıyor, alt pencereler toprağa giriyordu.
- **Etkisi:** N10 (#77); `tools/build-map.py` (`slKot`), harita dosyaları, `blender/sl`, `docs/raporlar/77-diller-okulu.md`

## 2026-12-27 · Yana yatan yaya yolları düzeldi, test artık bunu yakalıyor
- **Kim:** Claude, alpergun44'ün görevinde (#23), onaysız
- **Karar:** Yurtların önündeki yol, ona inen patika ve Üniversite Merkezi'nin meydanından inen kısa yol enine düz. Yurt yolundaki yatıklık aynı gün giren yurt zemininden (#189) gelmişti.
- **Karar:** Helikopter pistinin batı eteği 6 m kısaldı ve dikleşti. Etek göl koşu yoluna biniyor, yolu yana yatırıyordu. Pistin yüksekliği ve doğudaki araba yolu değişmedi.
- **Karar:** Koşu yolunun başında kaldırım çim değil taş görünür: yol, araba yoluna çimden geçmeden bağlanır.
- **Karar:** `npm test`, yaya yolu %20'den çok yana yatarsa hata verir. Bina içi, merdiven ve havuz kıyısı sayılmaz.
- **Neden:** Yürüme denemesi basamağa bakıyor, yana yatmayı görmüyor.
- **Etkisi:** D1 (#23), N9 (#76); `tools/build-map.py` (`enineDuz`, `yolDuz`), `tools/test.mjs`, `src/world/ground.js`, `public/map.bin`, `public/m/map.z`

## 2026-12-28 · Kampüs hayatı yayında kilitli
- **Kim:** Kilidi Batu istedi (#178), ayrıntılar Claude, onaysız
- **Karar:** Kilit derlemeye bağlı: derlenmiş sürümde (site ve `npm run wifi`) kapalı, `npm start` ile açık. Tek yerden, `src/kilit.js` içinden kalkar.
- **Karar:** Odadaki "Kampüs hayatı" seçeneği gizlenmez, "yakında" yazıp basılmaz. Onu seçmiş oyuncu Sandbox'a döner, kilit kalkınca kendisi yeniden seçer.
- **Neden:** Adres satırına yazılan bir ayarla açılsaydı oyuncular da açabilirdi.
- **Etkisi:** C10 (#178), A7 (#180); `src/kilit.js` (yeni), `src/game/anamenu.js`, `src/game/anamenu-html.js`, `src/game/state.js`, `src/css/anamenu.css`, `tools/acilis.mjs`

## 2026-12-28 · "Fikrin var mı?" ana ekranın köşesinde de durur (#195)
- **Kim:** Çağdaş istedi, ayrıntılar Claude; Batu ve Kutlu'nun onayladığını Çağdaş iletti
- **Karar:** Ana ekranın köşesine üçüncü küçük düğme geldi, formu yeni sekmede açar. Ayarlar'ın sonundaki kutu kalır. "Ana menünün yerleşimi (#117)" kararındaki iki düğme üç oldu.
- **Karar:** Düğme mavi, boyu yanındakilerle aynı. Büyüğü köşeyi hizasız bıraktı; plaka biçimlisi açık gökyüzünde silindi ve "Plakayı değiştir" ile karışıyordu.
- **Açık:** Dar telefonda (667 piksel) bu sırada yaklaşık 54 piksel boş yer kaldı, "Destek ol" (#179) buraya sığmaz.
- **Neden:** Yalnız Ayarlar'ın sonunda durunca oyuncu formu göremiyordu.
- **Etkisi:** C12 (#195); `src/game/anamenu-html.js` (`FORM` buraya taşındı), `src/ui.js`, `src/css/anamenu.css`

## 2026-12-28 · Sandbox kendi arabasını ve havasını hatırlar, görev gelmez (#121)
- **Kim:** Claude, onaysız; saat ve havanın başta seçilmesi Batu'nun kararı
- **Karar:** Sandbox'ta seçilen hava orada kalır. Öbür modlar Ayarlar'daki havayı kullanır, Sandbox oynanırken Ayarlar'dan değiştirilen hava da Sandbox'ındır.
- **Neden:** Hava tek ayardı. Sandbox'ta yağmur seçen oyuncunun yarışı da ıslak yolda başlardı ve yarış ekranında havayı değiştirecek yer yok.
- **Karar:** Son binilen araba Sandbox'ta da hatırlanır, Yarış'ta binilen araba oraya geçmez. Saat bütün modlarda ortak kalır, çünkü yarış ekranında da görünür ve değişir.
- **Karar:** Sandbox'ta Mete yarışa çağırmaz, Onat ve Alper iş vermez; üçü de yalnız gidilmemiş yerleri önerir. Kuryelik, Derse yetişme ve Drift isteyen oynasın diye açık kalır.
- **Neden:** #121'in notu "para, hikâye ve görev yok" diyor, para sınırsızken "birinciye 200 ₺" teklifi boşa düşüyordu.
- **Etkisi:** Z5 (#121), A7 (#180); `src/game/modkayit.js` (`havaMod`), `src/game/galeri.js`, `src/game/mesaj.js`, `src/gorev/defter.js`, `src/game/state.js`, `src/kayit.js`, `src/game/anamenu-html.js`, `tools/acilis.mjs`

## 2026-12-28 · Oyunun adı Sureal

- **Karar:** Oyunun adı Sureal oldu (Kutlu). Ana palet Kehribar, arayüz yazısı Helvetica Neue, slogan yok. Kurallar `docs/marka.md`'de.
- **Neden:** Yeni ad ve onaylanan marka panosu. Depo adı, site ve sunucu adresleri, kayıt anahtarları eski adla kaldı; değiştirmek bağlantıları ve oyuncu kayıtlarını bozardı.
- **Etkisi:** `src/marka.js`, `src/css/`, `index.html`, `public/simge*`, menü, yükleme ekranı, pist köprüsü.

## 2026-12-28 · Üniversite Merkezi: salon cepheye kadar açıldı, tenteli köşe yükseldi (#71)
- **Kim:** Sorunları Batu buldu, çözümler Claude, onaysız
- **Karar:** Yemekhanenin batısındaki koridor kalktı, kolonların arkası üç batı cephesine kadar salonun parçası oldu. Pencerelerin yeri `uc-yemekhane.js` içindeki `CAM` listesinde; Blender'da batı penceresi taşınırsa orası da değişir.
- **Karar:** Tenteli köşedeki kapı 2,1 m'ye kısaldı, üstündeki pencere daraldı. Saçağı yükseltmek kubbenin altındaki bandı bozardı.
- **Karar:** 23 numaralı görevde düzlenen kısa yol ayrı bir yokuş değil, meydanın parçası. Oradaki özel düzleme kalktı.
- **Etkisi:** N4 (#71), M4 (#32); `tools/build-map.py` (`umKot`, `yolDuz`), `src/world/ground.js` (`duzTas`), `src/world/landmarks.js`, `src/world/ic/uc-yemekhane.js`, `blender/universite-merkezi.blend`, `tools/test.mjs`

## 2026-12-28 · Üniversite Merkezi: meydandaki taş duvar gerçek yerine kondu (#71)
- **Kim:** Claude, onaysız; işi Batu'nun listesi istedi
- **Karar:** Gömülü kapıyı yükseltmek yerine cephenin kendisi düzeltildi: gerçekte kapı düz duvarda değil, meydan boyunca uzanan taş duvarın geçidinden sonra geliyor.
- **Karar:** Haritadaki taban değişmedi. Duvar tabandan taştığı için çarpışması `Carpisma` nesnesinden gelir.
- **Karar:** Batıdaki kemer silindi. Uydu görüntüsünde yok; büyük olasılıkla duvarın kendi geçidi yanlış yere konmuştu.
- **Karar:** Cam zemin gece alttan hafif ışık verir. Gerçekte yanıp yanmadığı bilinmiyor, istenmezse tek satır silinir.
- **Etkisi:** N4 (#71); `blender/universite-merkezi-2.blend`, `src/world/cam-zemin.js`, `src/world/index.js`, `src/core.js` (lamba ışığı alan malzemeler)

## 2026-12-28 · Üniversite Merkezi'nin güney kanadı fotoğrafa göre yeniden çizildi (#71)
- **Kim:** Claude, onaysız; işi Batu'nun listesi istedi
- **Karar:** Güney duvarı haritadaki çizgiden 3,2 m içeri alındı, haritadaki taban değişmedi. Gerçekte 6 m içeride; tamamı alınsa otoparkla bina arasında boş bir şerit kalırdı.
- **Karar:** Kanadın yüksekliği oyundaki 7 metrede kaldı, gerçekte yaklaşık 9,5. Tek başına yükselse kubbeli bölümün çatısından ayrılırdı.
- **Karar:** Doğu cephesi ağaçların arkasında kaldığı için camların yeri tahmin edildi.
- **Etkisi:** N4 (#71), M4 (#32); `blender/universite-merkezi.blend`, `src/world/ground.js` (`TAS`)

## 2026-12-28 · Garajdaki parça, boya ve plaka paralı (#21)
- **Kim:** Claude, onaysız; işi #21 istedi
- **Karar:** Parça araba başına bir kez ödenir. Oyuncu takıp bakar, ödeme yalnız "Satın al" düğmesiyle olur; garajdaki eylem tuşu (E) para harcamaz.
- **Karar:** O an takılı olan her parça oyuncunun sayılır. Böylece ücret gelmeden takılanlar kimsenin elinden alınmaz.
- **Karar:** Fiyatlar 250-7.500 ₺, plaka 300 ₺. Başlangıç parası boya, şerit ve janta yetsin, turbo ise ucuz bir araba kadar tutsun diye. Oyuncuyla denenmedi.
- **Karar:** Sandbox ve odalarda parça ücretsiz, arabalar gibi.
- **Karar:** Plaka moda bağlı olmadığı için menüden ücretsiz değiştirme durdu. Garajdaki ücret bu yüzden atlatılabilir; istenmezse menüdeki düğme de paralı yapılır.
- **Etkisi:** E3 (#21), E6 (#45); `src/denge.js` (`PARCA`, `PLAKA`), `src/parca.js`, `src/game/garage.js`, `src/ui.js`

## 2026-12-28 · Bağış düğmesi ve panolar hazır, bağlantı boş (#179)
- **Kim:** Claude, onaysız; işi #179 istedi
- **Karar:** PayPal bağlantısı daha belli olmadığı için boş bırakıldı. Boşken düğme ve panolar görünmez; bağlantı `src/destek.js` içindeki tek satıra yazılınca ikisi birden açılır.
- **Karar:** "Destek ol" köşedeki sıraya değil, "Karakteri düzenle"nin sağına kondu. Dar telefonda köşede yer kalmamıştı.
- **Karar:** Panolarda yalnız "Oyunun ekibine destek ol" yazar, üniversitenin adı geçmez. Yakınında E ile açılır.
- **Karar:** Panolar ana kapının içindeki otoparkın çiminde, Üniversite Merkezi'nin batı meydanının kenarında ve göl balkonunun kuzeyindeki kıyıda. Üçü de yolun dışında.
- **Etkisi:** C11 (#179); `src/destek.js` (yeni), `src/world/destek-pano.js` (yeni), `src/world/spots.js`, `src/game/anamenu-html.js`, `src/css/anamenu.css`, `tools/acilis.mjs`

## 2026-12-28 · FENS gerçek yüksekliğine çıktı, kuzeyindeki zemin düzlendi (#72)
- **Kim:** Claude, onaysız; işi #72 istedi
- **Karar:** Çatı kenarı 36,9 yerine 40,1 m. Üniversite Merkezi'nde yükseklik korunmuştu, çünkü orada tek kanat değişiyordu; burada bütün bina yeniden çizildi.
- **Karar:** Kuzey cephesinin önü zemin kat kotuna (25,8 m) indirildi. Giriş holü de onunla birlikte 2 m alçaldı, kapının yeri değişmedi.
- **Karar:** Revağın içine, fotoğrafta görünmeyen iki kot arasına merdiven kondu.
- **Karar:** "FENS" yazısı gerçek binada yok, oyunda bulunabilsin diye kaldı.
- **Etkisi:** N5 (#72), N6 (#73), N15 (#82), M3 (#31); `blender/fens.blend`, `tools/build-map.py` (`fensKot`), `src/world/ground.js` (`TAS`), harita dosyaları

## 2026-12-28 · Bisiklet ve kaykay (#42)
- **Kim:** Kampüste bulunmaları ve 1. sınıfta kullanılmaları Batu'nun kararı; aşağıdakiler Claude, onaysız
- **Karar:** On durak var, her birinde bir bisiklet ve bir kaykay: başlangıç yerleri ile Yurtlar, Göbek, Çeşmeli meydan ve Spor Merkezi. Para ve kilit yok, gezintinin her modunda var.
- **Karar:** Hız: bisiklet 5,4 (Shift 7,8), kaykay 4,6 (Shift 6,6) m/sn; koşu 5,6. Çimde bisiklet yarıya, kaykay dörtte bire iner. Yokuş çıkarken yavaşlar, inerken hızlanır.
- **Karar:** E biner, F iner. Sürerken bir şeyin yanında E'ye basınca önce inilir, sonra o iş yapılır. Binaya girilmez, merdiven çıkılmaz, zıplanmaz.
- **Karar:** Bırakılan araç yerinde kalır. 60 saniye sahipsiz ve oyuncudan 70 metreden uzaksa durağına döner.
- **Karar:** Her araca tek kişi biner (Batu). Biri binince araç herkesin ekranında duraktan kalkar, inince bıraktığı yerde açılır. İkisi aynı anda alırsa odada önce gelenin olur. Ağ iletisi değişmedi: her ekran, arkadaşın bindiği yere en yakın aracı onun sayar. Odaya sonradan giren, önceden taşınıp bırakılmış araçları durağında görür; eski sürümdeki arkadaş bisikletliyi oturur, kaykaycıyı ayakta görür.
- **Etkisi:** Z4 (#42), G5; kurye süreleri bisiklete göre henüz ayarlanmadı; `src/karakter/binek.js`, `src/karakter/binek-durus.js`, `src/world/binek-model.js`, `src/game/binek.js` (yeni), `src/karakter/walk.js`, `src/world/durus.js` (33-35), `src/game/multi.js`, `src/game/onfoot.js`, `src/game/roam.js`, `src/game/hud.js`

## 2026-12-28 · Yurt odasına eşya alınır, kıyafet satışı soruldu (#27)
- **Kim:** Claude, onaysız; işi #27 istedi, nasılı açıktı
- **Karar:** Oda, karakter ekranının geçtiği 004 numara. Sekiz eşyanın yeri sabittir, oyuncu yalnız alır, kaldırır ya da geri koyar. Eşyalar karakter ekranında da görünür.
- **Karar:** Telefona "Odam" uygulaması geldi, odadayken E de onu açar. Satın alma 200-1.200 ₺, araba parçaları gibi yalnız Kampüs hayatı'nda paralı.
- **Karar:** Eşyalar her modda ayrıdır ve odadaki arkadaşlar birbirininkini görmez: ağ iletisi eklenmedi.
- **Karar (Batu):** Kıyafetlerin hepsi şimdilik açık, ileride bir kısmı kilitlenecek. Hangileri ve hangi modun parasıyla, o zaman seçilir. Kıyafet satışı yapılmadı. Karakter bütün modlarda ortak, para her modda ayrı; bugün ücretsiz olan kıyafetler de kilitlenmiş olurdu.
- **Etkisi:** E5 (#27), M5 (#43); `src/odam.js`, `src/game/odam.js`, `src/world/ic/oda-esya.js` (yeni), `src/world/ic/ortak.js` (`parca`), `src/world/ic/b2-yurdu.js`, `src/game/phone.js`, `src/denge.js` (`ODA`), `src/kayit.js` (`odaEsya`)

## 2026-12-28 · Her gün üç görev: bir mini oyun, bir iş, bir yarış (#26)
- **Kim:** Claude, onaysız; işi #26 istedi, nasılı açıktı
- **Karar:** Görevler tarihten türer, sunucu yok. O gün herkeste aynıdır, bir gruptaki görevler bitmeden aynısı yeniden gelmez. Gün gece yarısı (Türkiye saati) değişir.
- **Karar:** Üç grup seçildi, çünkü oyuncuyu her gün başka bir şeye götürüyor: hep yarışan bir mini oyun, hep mini oyun oynayan bir yarış görüyor.
- **Karar:** Her biri 150 ₺, üçü birden 250 ₺ daha. Batu bu tutarlarla girmesini kabul etti, sonra ayarlanacak. Günlük seri (üst üste gün sayma) yok: bir gün oynamayan bir şey kaybetmesin.
- **Karar:** Oyun görevi alınmadan da sayılır. Oyuncu oyunu geçtikten sonra listede görüp yeniden oynamak zorunda kalmasın.
- **Karar:** Yalnız Kampüs hayatı'nda. O mod yayında kilitli olduğu için oyuncular şimdilik görmez.
- **Karar:** Görev motoruna "mini oyunu geç" adımı (`oyun`) eklendi. Ana hikâye de kullanabilir.
- **Etkisi:** G6 (#26), G5 (#25); `src/gorev/gunluk.js` (yeni), `src/gorev/motor.js`, `src/gorev/liste.js`, `src/gorev/oyunda.js`, `src/gorev/defter.js`, `src/gorev/calisan.js`, `src/denge.js` (`GUNLUK`), `src/hafta.js`, `src/game/mesaj.js`, `src/game/minigames.js`

## 2026-12-28 · FASS zemine göre alçaldı, FENS'ten gelen çatılı yol düzleşti (#73)
- **Kim:** Claude, onaysız; işi #73 istedi
- **Karar:** Çatı kenarı 36,9 yerine 33,7 m. Kat yükseklikleri gerçekteki gibi ve FENS ile aynı; bina, batısındaki ve kuzeyindeki zemine oturacak kadar alçaltıldı.
- **Neden:** Eski yükseklikte kalsaydı batı revağı 10 m yüksek olurdu. Batıdaki zemini yükseltmek ise Bilgi Merkezi'ni (#70) de değiştirirdi.
- **Karar:** Çatılı yol FASS-FENS (`catili-yol-fass-fens`) düz oldu, altındaki zemin 23 m'ye dolduruldu. Modeline dokunulmadı, ayrıntısı #82'nin işi.
- **Etkisi:** N6 (#73), N15 (#82), M3 (#31); `blender/fass.blend`, `blender/catili-yol-fass-fens.blend`, `tools/build-map.py` (`fassKot`), `src/world/ground.js` (`TAS`), harita dosyaları, `public/m/yaya.z`

## 2026-12-28 · FMAN'ın orta katı dışa alındı, iç mekân yerinde kaldı (#74)
- **Kim:** Claude, onaysız; işi #74 istedi
- **Karar:** Güney ve batıda çelik çerçeveli orta kat ayakların hizasına kondu. Birinci katın kendi duvarı ve pencereleri 3 m içeride duruyor, aradaki boşluğa girilmez.
- **Neden:** Görev iç katların kotlarını değiştirmemeyi istiyor. İçerideki duvarı dışarı almak odaları yeniden kurmak demek.
- **Karar:** Revak ayakları artık engel, 29,8 m'ye kadar; üstlerindeki terasta yürünmeye devam edilir.
- **Etkisi:** N7 (#74), #31; `blender/fman.blend`, `src/world/buildings.js`

## 2026-12-28 · Telefonda "Neler var": yapılabilecekler dört grupta (#37)
- **Kim:** Basit bir sınıflandırmayı Kutlu istedi, ayrıntılı hikâye sonraya kaldı; ekranı ve grupları Claude seçti, onaysız
- **Karar:** Dört grup: mini oyunlar, işler, yarış ve sürüş, gezi. Her satırda yeri, uzaklığı ve notu yazar, dokununca yol tarifi başlar. Hiçbir şey kilitlenmez, sıra zorunlu değildir.
- **Karar:** En üstte her gruptan bir öneri durur: denenmemiş en yakını, hepsi denendiyse notu en düşük olan. 40 metreden yakını önerilmez.
- **Karar:** Görülmemiş yerlerin adı burada açıkça yazar, SuCourse'taki gibi soru işareti konmaz. Gizli yerlerin yalnız sayısı yazar. Grupları ve bunu Batu onayladı.
- **Karar:** Hedefi, işi ve takip ettiği görev olmadan 75 saniye gezen oyuncuya uygulama bir kez hatırlatılır. İlk adımların kapanış yazısı da buraya yönlendirir.
- **Etkisi:** A2 (#37), hikâye ağacı (G5); `src/neler.js`, `src/game/neler.js` (yeni), `src/rehber.js`, `src/game/rehber.js`, `src/game/phone.js`

## 2026-12-28 · Çatılı yollar bina girişlerine oturdu, oyuna özel farkları kalktı (#82)
- **Kim:** Claude, onaysız; işi #82 istedi
- **Karar:** Beş çatılı yolun uçları haritadaki yerinden en çok 3 m kaydırılıp bina girişlerinin ortasına alındı.
- **Neden:** Binalar yeniden çizilince (#71-#78) girişler belli oldu; eski çizgide çatının üçü bir taş ayağa çarpıyordu.
- **Karar:** `catili-yol-fman-sinema` ve `catili-yol-sl-fman` için tutulan oyuna özel fark dosyaları silindi. Blender dosyası oyundakiyle aynı.
- **Karar:** Çatılı yolda kolonların çarpışma yeri artık .blend'deki `M_kolon` nesnelerinden okunur.
- **Karar:** Işık geçiren çatı için `Cam_cati_alt` malzemesi eklendi. Gerçek saydamlık yok: çizim yükü artmasın diye alt yüz yalnız açık renk.
- **Karar:** FMAN'ın güneydoğu sahanlığının önündeki görünmez engel sahanlığın batı ucuna alındı.
- **Etkisi:** N15 (#82), N7 (#74); `blender/catili-yol-*.blend`, `tools/bina.mjs`, `src/world/bina-oku.js`, `ground.js`, `lamba.js`, `landmarks.js`, `ic/fman.js`

## 2026-12-28 · SUNUM'un önü düzlendi, yazısı levhaya alındı (#79)
- **Kim:** Claude, onaysız; işi #79 istedi
- **Karar:** Camın önü ve kuzeyden gelen yol 24,1 m'de tek düzlük oldu, batı kaldırımından geniş merdivenle çıkılıyor. Kaldırımın ve araba yolunun kotu değişmedi.
- **Neden:** Yükseklik verisi burayı güneye tek yokuş yapmıştı, cam yerden 5 m yukarıda kalıyordu.
- **Karar:** "SUNUM" yazısı duvardan merdivenin yanındaki levhaya geçti. Gerçek binada duvar yazısı yok, oyunda bulunabilsin diye yazı kaldı.
- **Karar:** Çalılık için `Cali` malzemesi eklendi.
- **Etkisi:** N12 (#79); `blender/sunum.blend`, `tools/build-map.py` (`sunumKot`), `src/world/ground.js` (`TAS`), `src/world/bina-oku.js`, `src/world/landmarks.js`, harita dosyaları

## 2026-12-28 · Gösteri Merkezi'nin girişi iki kapıya ayrıldı, önü düzlendi (#80)
- **Kim:** Claude, onaysız; işi #80 istedi
- **Karar:** Tek geniş kapının yerine, gerçekteki gibi orta ayağın iki yanına iki kapı kondu. Fuaye, salon ve sahne 80 cm geriye alındı, planları değişmedi.
- **Karar:** Salonun tavanı 65 cm, sahnenin üstü 1,7 m alçaldı.
- **Neden:** İçerideki duvarlar alçak çatının üstünden dışarı taşıyordu.
- **Karar:** Büyük çatı gerçektekinden her yanda yaklaşık 2,3 m geniş tutuldu. Salonu gerçek ölçüye daraltmak koltukları ve sahneyi yeniden kurmak demek.
- **Karar:** Revağın önü 4,75 m'de düzlendi, iki yanda zemin duvar dibinde giriş kotuna yaklaştırıldı. Göl yolu ve otopark yerinde.
- **Karar:** "GÖSTERİ MERKEZİ" yazısı batı duvarından ön kuşağa geçti. Gerçek cephede yazı görünmüyor.
- **Etkisi:** N13 (#80); `blender/sabanci-gosteri-merkezi.blend`, `src/world/ic/gosteri-merkezi.js`, `src/world/landmarks.js`, `tools/build-map.py` (`gosteriKot`), harita dosyaları

## 2026-12-28 · Spor Merkezi'ne revak eklendi, otopark düzlendi (#81)
- **Kim:** Claude, onaysız; işi #81 istedi
- **Karar:** Ayaklı revak binanın önüne eklendi, kapı ve cam cephe eski yerinde kaldı.
- **Neden:** Görev kapı yerlerinin değişmemesini istiyor. Revağı gerçekteki gibi binanın içinden kesmek kapıyı, spor salonunu ve sahayı 4,7 m geriye iterdi. Bunun bedeli: bina gerçektekinden yaklaşık 5 m uzun.
- **Karar:** Batıdaki otoparkın bina tarafı en çok 2,6 m yükseldi, önündeki meydan 2,8 m'de düzlendi. Otoparkın batı ucu ve çevre yolları yerinde.
- **Neden:** Fotoğraflarda bina, meydan ve otopark aynı düzlükte; yükseklik verisi orayı çukur göstermişti.
- **Karar:** Spor salonunun göle bakan boydan boya camı, fotoğraftaki dörtlü pencerelere bölündü.
- **Karar:** Ana salonun arka duvarı 3,2 m öne alındı. Saha ve tribün yerinde, çatı bu yüzden daha az uzadı.
- **Karar:** Eski spor salonu iki katlı bina yerine fotoğraftaki sac hangar oldu, adı aynı kaldı.
- **Etkisi:** N14 (#81); `blender/spor-merkezi.blend`, `blender/kapali-tenis-kortu.blend`, `src/world/ic/spor-merkezi.js`, `src/world/landmarks.js`, `src/world/ground.js` (`TAS`), `tools/build-map.py` (`sporKot`), `public/m/yaya.z`, harita dosyaları

## 2026-12-28 · A yurtlarının tabanı daraltıldı, dipleri düzlendi (#83)
- **Kim:** Claude, onaysız; işi #83 istedi
- **Karar:** Altı yurt tek ölçüden kuruldu, her birine döndürülerek ya da aynalanarak uygulandı.
- **Neden:** Uyduda ve fotoğraflarda aynı kalıptan çıktıkları görülüyor.
- **Karar:** Haritada 13-15 m çizilen kollar 9,7 m oldu, avlular genişledi.
- **Neden:** Fotoğraftan ve uydudan ölçülen en 9,7 m; haritadaki çizim eğik uydu görüntüsünden fazla geniş çıkmış.
- **Karar:** Duvar diplerindeki zemin düzlendi, yurtların arasındaki dar geçitler olduğu gibi bırakıldı.
- **Neden:** Geçitler de düzlenince yollar yana yatıyordu.
- **Karar:** A5'in kuzeyindeki ve batısındaki iki kısa basamak dizisi kalktı, yerlerinde yokuş var.
- **Neden:** Düzlenen zeminde yürüyeni durduran 30-50 cm'lik eşikler bırakıyorlardı.
- **Karar:** Avluya bakan cephelerin fotoğrafı bulunamadı, pencereleri dış cepheden türetildi.
- **Etkisi:** N16 (#83); `blender/yurt-a1.blend` - `yurt-a6.blend`, `tools/build-map.py` (`YURTL`, `yurtLKot`), `public/m/yaya.z`, harita dosyaları

## 2026-12-28 · Köşeli B yurtları A kalıbının uzunundan kuruldu (#84)
- **Kim:** Claude, onaysız; işi #84 istedi
- **Karar:** Yedi yurt tek ölçüden kuruldu: kollar 41,3 ve 31 m, en 9,7 m. Kapı uzun yüzde, merdiven penceresi kısa yüzde.
- **Neden:** B6, B7 ve B10'un fotoğrafları ile uydudaki çatılar aynı kalıbı gösteriyor.
- **Karar:** Yurtların yeri OSM çizgisi yerine uydudaki kiremit izinden alındı, 1-6 m kaydılar.
- **Neden:** OSM çizimi güney cepheyi de tabana katmış, B6 ve B10'un fotoğrafları uydudaki yeri doğruladı.
- **Karar:** Duvar dipleri A yurtlarındaki gibi düzlendi. B1, B6, B8 ve B9'da bu düzlük kol boyunca metrede 2,5-8 cm eğimli.
- **Neden:** Yurtlar yamaçta; dibi tam düz yapınca yanlarından geçen yollar yana yatıyordu.
- **Etkisi:** N17 (#84); `blender/yurt-b1.blend`, `yurt-b6.blend` - `yurt-b11.blend`, `tools/build-map.py` (`YURTB`, `yurtLKot`), `public/m/yaya.z`, harita dosyaları

## 2026-12-28 · Tuğla yurtlar B3 ve B4: üç kat, altı açık geçitler
- **Kim:** Claude, onaysız; işi #85 istedi
- **Karar:** B3 ve B4 dört yerine üç katlı kuruldu: iki kat tuğla, bir kat beyaz sıva.
- **Neden:** Görev kat sayısını yerinde bakmaya bırakmıştı; Street View'da iki yurdun bütün yüzlerinde üç pencere sırası görünüyor.
- **Karar:** B3-B4, B3-D1 ve B4-D1 geçitleri B3 ile B4'ün dosyasında duruyor ve haritadaki tabana girmiyor; altlarından yürünüyor. Yaya izleri merdiven kulesinin yanından geçiyor.
- **Neden:** Gerçekte de altları açık, yaya yolu oradan geçiyor.
- **Karar:** B4'ün kuzey girişindeki üç basamak kaldırıldı, B4'ün kuzeydoğusundan geçen yol 1-4 m dışarı alındı.
- **Neden:** Yurdun dibi düzlenince basamaklar havada kaldı; OSM yolu duvarın dibine çizmiş.
- **Etkisi:** N18 (#85); `blender/yurt-b3.blend`, `blender/yurt-b4.blend`, `tools/build-map.py` (`YURTT`, `yurtLKot`), `public/m/yaya.z`, harita dosyaları

## 2026-12-28 · D1 yurtları: geçit açıldı, dükkânların önü açık saçak
- **Kim:** Claude, onaysız; işi #86 istedi
- **Karar:** D1'in güney yurdunun ortasına iki kat yüksek geçit açıldı, meydandan avluya içinden yürünüyor. Yurt haritada tek taban kaldı, çarpışması iki parça.
- **Neden:** Gerçekte yol oradan geçiyor. Köpüklü'nün içi binanın tabanına bağlı olduğu için taban ikiye bölünmedi.
- **Karar:** Köpüklü ve Piazza'nın önüne kapalı camekân yerine direkli saçak kondu, meydana bakan duvar yerinde bırakıldı.
- **Neden:** Görevler ve kafa topu bu iki kapıdan giriyor; duvar gerçekteki gibi 1 m geri alınsa dükkânların içi yeniden kurulacaktı.
- **Karar:** İki yurt üç katlı.
- **Neden:** Street View'da bütün yüzlerde üç pencere sırası var.
- **Etkisi:** N19 (#86); `blender/yurt-d1.blend`, `blender/yurt-d1-2.blend`, `tools/build-map.py` (`D1GEC`), `src/world/ic/kopuklu.js` (binayı köşe sırasına bakmadan bulur), `public/m/yaya.z`, harita dosyaları

## 2026-12-28 · Lojmanlar uydudaki yerine alındı, iki kalıptan kuruldu
- **Kim:** Claude, onaysız; işi #87 istedi
- **Karar:** Altı lojmanın tabanı OSM yerine uydudaki çatı izinden çizildi (en çok 4 m kaydı). Dört uzun sıra tek birimin tekrarı, dört katlı ikisi aynı bina.
- **Neden:** OSM düz dikdörtgen çizmiş; gerçekte öbekler arasında boşluk, cephelerde girinti var.
- **Karar:** Her öbeğin katı tek kotta, duvar dibindeki toprak ona yaklaştırıldı; yollara dokunulmadı.
- **Neden:** Yükseklik verisi 25 m aralıklı, sıra boyunca 3 m iniyor; zemin kat pencereleri toprağın altında kalıyordu.
- **Karar:** İki sıranın arasından geçen yaya yolu 4,6 m yerine 2,6 m.
- **Neden:** Aralık 3,8 m; OSM yolu duvarın içinden geçirmiş.
- **Karar:** Dört katlıların dört girişinden caddeye taş yol eklendi.
- **Neden:** Uyduda görünüyor, OSM'de çizilmemiş.
- **Etkisi:** N20 (#87); `blender/lojman-1.blend` … `lojman-6.blend`, `tools/build-map.py` (`LOJS`, `LOJN`, `lojKot`), `public/m/yaya.z`, harita dosyaları

## 2026-12-28 · B13 ve Lojman H: çukur açılmadı, H'nin girişi güneye kondu
- **Kim:** Claude, onaysız; işi #88 istedi
- **Karar:** B13'ün çevresindeki ışık çukuru yapılmadı, toprak duvara dayandı. Çukuru kapatan parmaklık güneyde duruyor.
- **Neden:** Zemin 2 m'lik karelerden kurulu, 1,9 m enindeki dik kenarlı çukuru taşımıyor.
- **Karar:** H'nin girişi güney yüzün ortasındaki girintiye kondu.
- **Neden:** Fotoğrafların hiçbirinde görünmüyor; kuzey ve batıda olmadığı kesin, uyduda yaya yolu güneye çıkıyor.
- **Karar:** İki binanın arasına uyduda görünen beton yollar eklendi.
- **Etkisi:** N21 (#88); `blender/yurt-b13.blend`, `blender/lojman-h.blend`, `tools/build-map.py` (`DUZB`), `public/m/yaya.z`, harita dosyaları

## 2026-12-28 · FASSHANE'nin kutusu kalktı, kafe FASS'ın içine girdi
- **Kim:** Claude önerdi, alpergun44 onayladı; işi #89 istedi, içerinin taşınması görevde yazmıyor
- **Karar:** Terasın yerindeki ayrı bina ve pergola kaldırıldı. Kafe FASS'ın güneydoğu köşesindeki iki bölmeye taşındı, eski yeri açık teras oldu.
- **Neden:** Street View'da ve uyduda orada bina yok; kafenin kapısı ve camları FASS'ın duvarında.
- **Karar:** Haritadaki `FASSHANE` tabanı silinmedi, terası taşıyor.
- **Neden:** Bina listesinden bir satır eksilirse sonraki binaların sırası kayar.
- **Karar:** Sabancı Simit'e dokunulmadı.
- **Neden:** 2014 ve 2025 fotoğraflarında ve uyduda yerinde seçilmiyor, fotoğrafı bulunamadı. Büfede alışveriş yapıldığı için kaldırmak ayrı karar.
- **Etkisi:** N22 (#89); `blender/fasshane.blend`, `src/world/ic/fasshane.js` (`TERAS`), `src/world/landmarks.js`, `src/world/spots.js`, `src/world/trees.js`, `src/oyun/salon-mekan.js`, `public/m/yaya.z`
## 2026-12-28 · Sağlık Merkezi: Medline'ın kapısı güneye alındı, batısına çim yamaç kondu
- **Kim:** Claude, onaysız; işi #90 istedi
- **Karar:** Medline'ın kapısı, sundurması ve ambulansı güney yüzün zemin katına taşındı, danışma masası yeni kapıya göre döndü.
- **Neden:** Fotoğraflarda "H" tabelalı kapı orada; eski kapı yeni tabanda duvarın içinde kalıyordu.
- **Karar:** Batıdaki yaya yolu iki binanın ortasından Sağlık Merkezi'nin dibine alındı, yurda inen yer çim yamaç oldu.
- **Neden:** Gerçekte arası düz; oyunda yurt 2 m aşağıda ve pencereleri yere iniyor, meydan ortadan geçince yana yatıyordu.
- **Karar:** Binanın doğusundaki taş kaplama kaldırıldı, çim duvara dayanıyor.
- **Neden:** Fotoğrafta taş yok.
- **Etkisi:** N23 (#90); `blender/d2-saglik-merkezi.blend`, `tools/build-map.py` (`DUZB`, `D2X`, `d2Kot`), `src/world/ic/medline.js`, `src/world/spots.js`, `src/world/landmarks.js`, `public/m/yaya.z`, harita dosyaları

## 2026-12-28 · Kreş: taban uydudan, bina düz setin üstünde
- **Kim:** Claude, onaysız; işi #90 istedi
- **Karar:** Taban OSM'den değil uydudaki yaylardan çizildi, güneybatı ucu 10 m kısaldı.
- **Neden:** Uyduda bina orada bitiyor.
- **Karar:** Zemin kotu 34,6 m. Ana kapı kuzeyde, önünde taş meydan var.
- **Neden:** Fotoğraflar 34,6 ile 35,5 arasını veriyor; küçük olanı otoparkla aynı düzlükte kalıyor.
- **Karar:** Bahçeye bakan yüz camlı sınıf kapılarıyla kuruldu.
- **Neden:** Fotoğrafı yok, tahmin.
- **Etkisi:** N23 (#90); `blender/kres.blend`, `tools/build-map.py` (`KRES`, `DUZB`, `kresKot`), harita dosyaları

## 2026-12-28 · Rektör Evi: taş avlu ve düz zemin
- **Kim:** Claude, onaysız; işi #90 istedi
- **Karar:** Evin güneyine, doğusuna ve kuzeyine uyduda görünen taş avlu konuldu.
- **Neden:** Araba yolu çimin ortasında bitiyordu.
- **Karar:** Ev ile avlu 46,6 m kotunda düz; iki merdiven gerçek yerine ve eğimine alındı.
- **Neden:** Fotoğrafta ev caddeden 3,1 m yukarıda, avluyla aynı düzlükte.
- **Karar:** Kuzey ve doğu yüzünün pencereleri tahminle dizildi.
- **Neden:** Fotoğrafı yok; kuzeydeki kavisli salon uydudan belli.
- **Etkisi:** N23 (#90); `blender/rektor-evi.blend`, `tools/build-map.py` (`REV`, `REVT`, `DUZB`, `rektorEviKot`), `public/m/yaya.z`, harita dosyaları

## 2026-12-28 · SUSAM'ın çevresi ve FASS'ın güney yüzü
- **Kim:** Claude, onaysız; işi #91 istedi
- **Karar:** SUSAM'ın önü, FASS ile arası ve doğusundaki alan 18 m kotunda düz; doğudaki alana otoparktan merdivenle inilir.
- **Neden:** Fotoğraflarda hepsi aynı düzlükte. Haritadaki yokuş FASS'ın alt katını 4 m gömüyordu.
- **Karar:** FASS'ın güney duvarı yeni zemine indirildi, alt katına altı bölme pencere kondu.
- **Neden:** Zemin düzleşince duvarın altı boşta kalıyordu. Pencerelerin nerede bittiği fotoğrafta görünüyor.
- **Karar:** Sergiden iki pano ve bir tablo kalktı.
- **Neden:** Bina gerçekte 8 m daha kısa, doğudaki girinti yerlerini aldı.
- **Etkisi:** N24 (#91); `blender/susam.blend`, `blender/fass.blend`, `src/world/ic/susam.js`, `tools/build-map.py` (`SUS`, `SUST`, `DUZB`, `CIMDIP`, `susamKot`), `public/m/yaya.z`, harita dosyaları

## 2026-12-28 · SuCool'un renkleri, tabelası ve çevresi
- **Kim:** Claude, onaysız; işi #91 istedi
- **Karar:** Çatıdaki yuvarlak kırmızı tabelada "SUCool" yazar.
- **Neden:** Gerçekte orada bir kafenin adı yazıyor. Oyuna o işletmenin adı konmadı.
- **Karar:** Malzeme listesine dokuz boya eklendi (`DC_Boya_…`).
- **Neden:** Batı yüzü gökkuşağı şeritli, listede renkli boya yoktu.
- **Karar:** Çizgili ahşap sundurma kalktı, yerine camlı kış bahçesi ve ahşap teras geldi. Teras masaları yeni terasa taşındı.
- **Neden:** Fotoğraflarda ve uyduda böyle.
- **Etkisi:** N24 (#91); `blender/sucool.blend`, `src/world/kiosks.js` (`COOL`, `sucoolCevre`), `src/world/spots.js`, `src/world/bina-oku.js`, `tools/build-map.py` (`COO`, `DUZB`, `sucoolKot`), harita dosyaları

## 2026-12-28 · Üniversite Merkezi'nin batı geçidi açıldı, dükkânlar içeri alındı
- **Kim:** Claude, onaysız; geri çekmeyi #227 istedi
- **Karar:** Yalnız boşluğun arkası değil, binanın bütün batı yüzü 7,9 m geri çekildi. Şok Market, Akbank ve koridor da o kadar içeri girdi; Şok Market koridora 3,5 m yaklaştı.
- **Neden:** Gerçekte orada boydan boya sütunlu bir geçit var. Oyunda kapalıydı, çünkü arkasında dükkânlar duruyordu.
- **Karar:** Taş duvarın batı ucu 3,4 m uzadı, boşluk 3,3 m batıya kaydı.
- **Neden:** Uyduda böyle. Eski yerinde boşluğun yarısı iç duvara bakardı.
- **Etkisi:** N28 (#227), N4 (#71); `blender/universite-merkezi-2.blend`, `src/world/ic/uc-kuzey.js`, `tools/build-map.py` (`UMREV`, `umGecitKot`), `public/m/yaya.z`, harita dosyaları. `blender/oyun/universite-merkezi-2.z` silindi, kapalı sundurma farkına gerek kalmadı

## 2026-12-28 · Bağış PayPal havuzuna gider, 28 Aralık yayını ertelendi (#179)
- **Kim:** Batu
- **Karar:** Bağış bağlantısı bir PayPal havuzu. Menüdeki düğme ve üç pano artık görünür.
- **Neden:** PayPal.Me sayfası ana sayfaya yönlendirip bağlantı vermedi.
- **Karar:** Alt sınır ya da tutar hiçbir yerde yazmaz.
- **Karar:** 28 Aralık'ta yayına çıkılmıyor, yeni tarih verilmedi. "28 Aralık yayını" kararındaki tarih geçersiz.
- **Karar (Claude, onaysız):** Menülerde sağa ya da sola basınca önce aynı sıradaki düğme seçilir.
- **Neden:** Kampüs hayatı kilitliyken "Destek ol" görününce oklarla ve kolla sağa basarak Sandbox'a ulaşılamıyordu.
- **Etkisi:** C11 (#179), A7 (#180); `src/destek.js`, `src/game/kol.js`. Havuz 1 Mart 2027'de kapanır, bağlantı o tarihten önce yenilenmeli.

## 2026-12-28 · Göbek 8,40 m kotunda düz
- **Kim:** Claude, onaysız; düzlüğü #228 istedi
- **Karar:** Ada, halka yolu ve kaldırım 8,40 m kotunda. Gölün yüzeyi (2,93 m) değişmedi.
- **Neden:** Doğudan gelen yol 8 m, Rektörlük'ün önü 8,8 m. Daha yüksek kot göl kıyısını dikleştirir, daha alçağı Rektörlük'ün önünü yokuş yapar.
- **Karar:** Göbeğin doğusundaki çatalda yan yollar, asfaltları ayrılana kadar ana yolun kotunda kalır.
- **Neden:** Göle inen yol erken alçalıp ana yolu yana yatırıyordu.
- **Etkisi:** D9 (#228); `tools/build-map.py` (`GOB`, `gobekKot`), harita dosyaları

## 2026-12-28 · Kütüphane FASS'ın alt katıyla aynı kotta, bina 2,3 m yükseldi
- **Kim:** Claude, onaysız; aynı seviyeyi Batu istedi (#229)
- **Karar:** Ortak kot 17,30 m. FASS yerinde kaldı, kütüphane, önündeki meydan ve Coffy ona yükseldi.
- **Neden:** FASS'ın iki katı ve FENS'e giden yol zaten bu kota göre kurulu (#73). Kütüphanenin kapısı 0,8 m gömülüydü.
- **Karar:** Kütüphanenin güneyi, kuzeybatısı ve göl tarafı bir kat aşağıda kaldı, yalnız doğusu düzlendi.
- **Neden:** Fotoğraflarda alt kat o yönlerde açıkta. "Binanın tamamı" katın kendisi olarak anlaşıldı.
- **Karar:** Starbucks'ın önü tek düzgün eğim, düz değil.
- **Neden:** Doğudaki yol 1,2 m yukarıda ve gerçekte de meydan oraya yükseliyor.
- **Etkisi:** D10 (#229), N3 (#70), N2 (#65); `tools/build-map.py` (`BMF`, `bilgiKot`, `starbucksKot`, `fassKot`), harita dosyaları, `blender/bilgi-merkezi.blend`, `blender/coffy.blend`, `src/world/ic/bilgi-merkezi.js`, `src/world/ic/ortak.js`, `src/world/spots.js`, `public/m/yaya.z`

## 2026-12-28 · İşletme Merkezi'nin avlusu düz, servis bölümünde park yeri yok
- **Kim:** Claude, onaysız; binaları #92 istedi
- **Karar:** Avlu ve otopark 15,8 m kotunda düz. Eskiden batıdan doğuya 9 m yükseliyordu.
- **Neden:** Fotoğraflarda düz, bina kuzeyde ve doğuda toprağa gömülü.
- **Karar:** Jeneratörlerin ve soğutma ünitelerinin durduğu bölümde park çizgisi ve araç yok. Batıdaki otopark kaldı.
- **Neden:** Gerçekte orası servis avlusu. Araçlar yeni eşyanın içinde kalırdı.
- **Karar:** Gözlem Kulesi oyunun kodundan Blender'a taşındı, balkonu 33 m'den 27 m'ye indi. Kapının önündeki küçük pano kalktı.
- **Neden:** Fotoğraftan ölçülen yükseklik bu. Pano fotoğraflarda yok.
- **Karar:** Oyunun malzeme listesine koyu yeşil boya (`Boya_yesil`) eklendi.
- **Neden:** Marangozhane'nin kapıları yeşil, listede yalnız çalı yeşili vardı.
- **Etkisi:** N25 (#92); `blender/` altında beş dosya, `src/world/landmarks.js` (`rotunda`), `src/world/buildings.js`, `src/world/spots.js`, `src/world/props.js`, `src/world/bina-oku.js`, `tools/build-map.py` (`SERVIS`, `isletmeKot`), harita dosyaları, `public/m/yaya.z`

## 2026-12-28 · Motor sesi hafifledi, egzoz patlaması hazır sesten çalıyor (#225)
- **Kim:** Batu; ayrıntılar Claude
- **Karar (Batu):** Egzoz patlaması canlı hesaplanmaz. Oyun açılırken altı kısa ses üretilir, gaz kesilince onlar çalınır.
- **Neden:** Eski hesap sıfıra çok yaklaşıp hiç sıfırlanmıyordu. İşlemci bu sayılarla çok yavaş çalıştığı için gaz kesildikten birkaç saniye sonra motor sesinin yükü üç katına çıkıyordu.
- **Karar (Batu):** Patlamanın sıklığı ileride garajdan değiştirilecek (E6, #45). Şimdilik eskisi gibi.
- **Karar:** Yaklaşık 95 metreden uzaktaki araçların motoru ve yayayken kendi motorumuz hesaplanmaz. Yakındakilerin ses düzeyi değişmedi.
- **Karar:** Kare gecikirse kendi motorumuzun devri son gidişine göre 0,2 saniye daha ilerler.
- **Karar:** Hazır motor döngüleri ve daha büyük tampon şimdilik yapılmadı.
- **Neden:** Yarışta bilgisayar yoğunken 9 saniyede eski ses 72 ve 26 kez koptu, yenisi iki turda da hiç kopmadı. Büyük tampon sesi geciktirirdi.
- **Etkisi:** S3 (#225); `src/ses/motor-ses.js`, `src/ses/audio.js`, `tools/test-motor.mjs` (yeni)

## 2026-12-28 · Vites garajda ayar olacak, kaykay Shift'le itilecek (#45, #242)
- **Kim:** Batu
- **Karar:** Vites zamanı garajda seçilen bir ayar olur. Arabaların bugünkü vitesi değişmez.
- **Neden:** Batu arabaların vitesi çok geç attığını söyledi.
- **Karar:** Kaykayda Shift'e her basış bir ayak itişi olur ve biraz daha hızlandırır. Bisiklette basılı tutunca hızlanır (Batu "arabayla" yazdı, bisiklet diye anlaşıldı, #242'de doğrulanacak). İkisiyle de zıplanır.
- **Neden:** Kaykay gerçekte de adım adım itilir.
- **Karar:** Z6 Sprint 2'ye, D12 ve N29 Sprint 3'e alındı.
- **Etkisi:** E6 (#45), Z6 (#242), D12 (#240), N29 (#241); kod değişmedi

## 2026-12-28 · Bilardo çıkarıldı
- **Kim:** Kutlu
- **Karar:** Fitness salonundaki bilardo masası, oyunu, sesleri, testi ve `bilardo` kayıt anahtarı birleşmeden kaldırıldı.
- **Karar (Claude, onaysız):** Ekibin görevlerindeki yer adları yeni adlara çevrildi: Konteyner yerine Containerlar, Sabancı Odeon yerine Amfi Tiyatro.
- **Neden:** Kutlu bilardoyu iptal etti. Görev, haritada olmayan bir ada yol çizemez.
- **Etkisi:** `src/gorev/liste.js`, `src/oyun/`, `src/ses/sesler.js`, `docs/kulupler.md`

## 2026-12-28 · İlk sürümde dört kişilik Wi-Fi odası ve yarış sonuçları

Kutlu ilk sürümde en çok dört kişinin aynı Wi-Fi ağı üzerinden bir bilgisayara bağlanmasını istedi. Ev sahibi `npm run wifi` ile oyunu açar. Ortak sıralama ve lig bu bilgisayarda çalışır. GitHub Pages üzerinden tek başına oynayanların rekorları tarayıcıda kalır. Derleme varsayılan olarak harici oda adresi kullanmaz.

- Klasik yarışta ev sahibi her bitiş için 800 ms bekler, yakın bitişleri süreye göre sıralar ve kesinleşen sırayı korur. Eşit sürede başlangıç sırası geçerlidir. Menüye dönen oyuncunun süresi rövanşa kadar kalır. İstemci ancak kendi sırası onaylanınca ödülü bir kez verir. Bekleme süresi ve eşitlik kuralı uygulama tercihleridir.
- Paylaşım açıksa iletilemeyen en iyi tur rota başına saklanır. Bağlantı geri geldiğinde, tablo açıldığında veya aynı rotada yeni tur tamamlandığında tekrar denenir. Paylaşım kapatılınca bekleyenler silinir.
- Kutlu 13 mini oyunun yalnızca kampüsteki yerlerinde açılmasını istedi. İlk sürümde katalogda oyunun adı ve henüz bulunmadıysa “Keşfedilmedi” yazar. Etkileşim noktasına ulaşmak keşif için yeterlidir. Oyun E tuşu veya dokunmatik etkileşim düğmesiyle başlar. Katalog puan, konum veya başlatma düğmesi göstermez. Bu karar önceki katalogdan başlatma kararının yerini alır.
- Ana menüye veya bitişe geçişte harita kapanır. Yayın betiği main ve development dallarının GitHub ile aynı commit'te olduğunu kontrol eder.

## 2026-12-28 · Sandbox'ta kampüs turu: oyunlar mesajla, sırayla açılır
- **Kim:** Kutlu istedi, ayrıntılar Claude, onaysız
- **Karar (Kutlu):** Kampüs hayatı ilk yayında kilitli kalır, ona ayrı ve ayrıntılı bir hikâye yazılacak. O zamana kadar oyuncunun kafası karışmasın diye mini oyunlar ve yerler sırayla açılır, telefondaki kişiler oyuncuyu mesajla yönlendirir.
- **Karar:** Tur Sandbox'ta, tek başına oynarken çalışır. "Sandbox'ta görev gelmez" kararının (#121) yerine geçer; para yine yoktur.
- **Karar:** Sırası gelmeyen oyun kilitlenmez. Kampüste bulan oynar, durak bitmiş sayılır. "Bütün oyunlar baştan açık" kararı böylece bozulmaz.
- **Karar:** Kaz kaçışı, kampüs yarışı ve haritada görünmeyen dört oyun tura girmez: ilki kendiliğinden başlar, ikincisi menüdedir, ötekiler sürpriz kalır.
- **Neden:** Aynı anda birçok öneri gelince ne yapılacağı belli olmuyordu. Sıra tek hedef, unvan da kısa aralıklı bir ödül verir.
- **Etkisi:** A2 (#37); `src/kesif.js`, `src/game/kesif.js` (yeni), `src/game/mesaj.js`, `src/game/neler.js`, `src/game/roam.js`, `src/kayit.js` (`tur`)

## 2026-12-28 · Öğrenci Birliği'ndeki NPC sonraki sürüme kaldı
- **Kim:** Kutlu
- **Karar:** PR 192 ile gelen NPC bu sürümde görünmez, sonraki sürümde yer alır.
- **Karar (Claude, onaysız):** PR'ın tamamı geri alınmadı, yalnız NPC'nin oyuna konduğu çağrı kaldırıldı. `src/world/arda.js` ile Krem renk, Sarmaşık desen ve Siyah kısa çorap duruyor.
- **Neden:** Bu kıyafetleri seçmiş oyuncunun kaydı bozulmasın, NPC iki satırla geri gelsin.
- **Etkisi:** `src/world/ic/uc-ogrenci-birligi.js`

## 2026-12-28 · Oyun gezmeyle başlar: Serbest mod en başta, tur Göl'den, yeni isimler
- **Kim:** Kutlu; işaretli olanları Claude önerdi, onaysız
- **Karar (Kutlu):** Sandbox'ın adı Serbest oldu ve menüde ilk sırada. Oyun yarıştan açık dünyaya ve hikâyeye kayıyor, ilk açan kampüsü gezmek isteyecek.
- **Karar (Claude):** Sıra Serbest, Mini oyunlar, Yarış, Kampüs hayatı. Kampüs hayatı kilitli olduğu için sonda, açılınca yeri yeniden konuşulur.
- **Karar (Kutlu):** Telefondaki kişiler ve rakipler Bora, Tuna ve Selin oldu (eskiden Mete, Onat, Alper). Selin kadın, basketbolda ve penaltılarda da öyle görünür.
- **Karar (Kutlu):** Tur ders kaydı, kafa topu ya da driftle başlamaz. **(Claude)** İlk iki durak Göl ve Amfi Tiyatro, sonra Barista ve Kafa topu. Ders kaydı ikinci halkaya geçti.
- **Karar (Kutlu):** Containerlar'ın adı yeniden Konteyner.
- **Karar (Claude, onaysız):** Serbest kartının resminde araba yerine göl kıyısında yürüyen biri var.
- **Etkisi:** Kayıttaki kimlikler değişmedi (`sandbox`, `mete`, `onat`, `alper`), eski kayıtlar bozulmaz. `src/kesif.js`, `src/game/anamenu-html.js`, `src/game/mesaj.js`, `src/oyun/rakip.js` (yeni)

## 2026-12-29 · Deponun adı sureal oldu
- **Kim:** Kutlu
- **Karar:** Depo `kutluhangok/sureal`, oyunun adresi https://kutluhangok.github.io/sureal/ oldu.
- **Karar:** Eski adres (`/sabanci-race/`) `kutluhangok.github.io` deposundaki küçük bir sayfayla yenisine yönlenir. O depo silinirse paylaşılmış eski bağlantılar açılmaz.
- **Neden:** Oyunun adı Sureal. GitHub depo bağlantılarını kendisi yönlendirir, site adresini yönlendirmez.
- **Karar (Claude, onaysız):** Belgelerdeki eski görev bağlantıları toplu değiştirilmedi, GitHub yeni ada yönlendirir. `sabanci-race` adıyla yeni bir depo açılırsa bu yönlendirme bozulur, açılmaz.
- **Etkisi:** `src/game/hafta.js`, `src/ui.js`, `index.html`, `README.md`, `CLAUDE.md`, `docs/sunucu.md`; oyuncu kayıtları aynı alan adında kaldığı için değişmez

## 2026-12-29 · Festival ve Gösteri Merkezi'nde insanlar %30 azaldı, giriş ekranında Instagram
- **Kim:** Kutlu; ölçüm ve sayılar Claude
- **Karar (Kutlu):** Festival izleyicisi ve Gösteri Merkezi seyircisi %30 azaldı. Sahnedekiler ve görevliler aynı.
- **Karar (Kutlu onayladı):** Gösteri Merkezi'nde insanların güneş gölgesi çizilmez, 5-6 metreden uzaktaki kalabalık daha sade çizilir. Yalnız festival, partiler ve bu salon.
- **Neden:** 61 yer ölçüldü, en ağır iki yerde yük insanlardan geliyordu. "Dengeli"de salon 21 ms'den 16 ms'ye, festival 15,8 ms'den 14,7 ms'ye indi. Çim, ağaç, gölge ve ışık ayarlarını kısmak çoğu yerde yarım milisaniye bile kazandırmadı.
- **Karar (Kutlu):** Giriş ekranına Instagram bağlantısı kondu (@sureal_game).
- **Etkisi:** `src/world/people.js` (`seyrek`, `PARTI`, `SALON`), `src/world/spots.js`, `src/world/ic/gosteri-merkezi.js`, `src/game/anamenu-html.js`

## 2026-12-30 · Medline ile yurtların arası: iki düzlük, B4 ve A2'nin birer ucu toprağın altında
- **Kim:** Claude, onaysız; işi #240 istedi
- **Karar:** B4 yükseltilmedi, meydan onun ikinci katının hizasında (40,15 m) duvara kadar düzlendi. Kuzeydoğu ucundaki alt kat pencereleri kaldırıldı.
- **Neden:** Street View'da B4 avludan üç kat, meydandan iki kat görünüyor. Alt kat orada toprağın altında, yurdu kaldırmak avluyu bozardı.
- **Karar:** Medline'ın kuzeyindeki çim 43,2 m'de düzlendi. A2 40 cm alçaldı, güneydoğu ucunda bir katı toprağın altında kaldı, kapısı çimle aynı hizaya geldi.
- **Neden:** 2023 fotoğrafında o uçta üç, batı ucunda dört kat görünüyor.
- **Karar:** #85'te yokuşa çevrilen basamaklar geri geldi, 4,5 m enindeki merdiven olarak. #90'da konan çim yamaç kalktı.
- **Etkisi:** D12 (#240); `tools/build-map.py` (`meydanKot`), `blender/yurt-b4.blend`, `blender/yurt-a2.blend`, `public/m/yaya.z`, harita dosyaları

## 2026-12-30 · Yurt kulelerinin merdiveni kendi zemininden başlar
- **Kim:** Claude, onaysız; işi #241 istedi
- **Karar:** Hata A2'de bildirildi ama aynı kural 13 yurtta vardı (A1-A6, B1, B6-B11), hepsi birlikte düzeltildi.
- **Neden:** İlk kol zemine değil katın kotuna bağlıydı: kiminde 2,7 m havada, kiminde 1,4 m toprağın içindeydi.
- **Karar:** Kollara basamak eklendi, yurt başına 400-770 üçgen arttı. Sınırın (6.000) altında.
- **Karar:** B4 ile kulesi arasındaki girintinin duvarı ve pencereleri fotoğrafsız kondu.
- **Etkisi:** N29 (#241); 13 yurdun, `yurt-b4` ve `d2-saglik-merkezi` dosyaları, `tools/build-map.py` (`YURTT`, `d2Kot`), harita dosyaları
