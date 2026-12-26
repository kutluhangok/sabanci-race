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
