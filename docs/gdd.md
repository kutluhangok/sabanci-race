# Sureal · Oyun tasarım belgesi

Oyunun ne olduğunu ve nereye gittiğini anlatır. İşlerin sırası [roadmap.md](roadmap.md), kararların nedeni [decisions.md](decisions.md), kodun yapısı [gelistirme.md](gelistirme.md) içinde.

Son güncelleme: 27 Aralık 2026.

| İşaret | Anlamı |
|---|---|
| **Var** | Bugün oyunda çalışıyor |
| **Karar** | Kararlaştırıldı, daha yapılmadı |
| **Açık** | Kararlaştırılmadı. [Açık sorular](#14-açık-sorular) bölümünde numarası var |

Açık bir yeri kendi başına doldurma: Batu ya da Kutlu ile konuşulur, karar defterine yazılır, sonra burası güncellenir.

## 1. Özet

| | |
|---|---|
| Oyun | Sabancı Üniversitesi'nin Tuzla kampüsünde geçen, arabayla ve yaya oynanan üç boyutlu oyun |
| Modlar | Serbest, Mini oyunlar, Yarış, Kampüs hayatı (**karar**) |
| Oyuncu | Tek başına ya da arkadaşlarıyla, bir odada en çok 4 kişi |
| Platform | Tarayıcı: bilgisayar, telefon, tablet. Klavye ve fare, dokunmatik, oyun kolu |
| Dil | Türkçe |
| Teknoloji | Three.js, Vite. Kurulum ve hesap gerekmez, kayıt tarayıcıda durur |
| Ücret | Ücretsiz öğrenci projesi, kodu MIT lisanslı |

Üniversitenin ya da adı geçen markaların resmî ürünü değildir.

## 2. Değişmeyen ilkeler

1. **Gerçek kampüs.** Yollar gerçek haritadan gelir, binalar fotoğraflara bakılarak gerçeğine yaklaştırılır. Kurgu yerler bilerek seçilir.
2. **Doğal, abartısız.** Animasyonlar komik ya da abartılı durmaz. Sürüş, koşma ve zıplama arcade kalır.
3. **Birlikte oynanır.** Her mod arkadaşlarla da oynanabilir (**karar**).
4. **Her cihazda aynı oyun.** Telefon ayrı bir sürüm değildir, masaüstünde ne varsa orada da vardır.
5. **Yakında ayrıntılı, uzakta sade.** Kazanç getirmeyen performans değişikliği geri alınır.
6. **Emoji yok.** Hiçbir ekranda, hiçbir yazıda.
7. **Merak ettirir.** README oyunun içeriğini anlatmaz, gizli yerler haritada görünmez.

## 3. Modlar

**Karar:** Oyuncu oyuna girince dört moddan birini seçer. Her modun **ilerlemesi ayrıdır** ve her mod **arkadaşlarla da** oynanır.

| Mod | Ne oynanır | Bugünkü karşılığı |
|---|---|---|
| **Serbest** | Kampüsü gezme: her şey baştan açık | "Gezinti" ve "Birlikte" modları |
| **Mini oyunlar** | Kampüsteki oyunlar | Yalnız gezintide, yerine gidip E'ye basınca |
| **Yarış** | Rotalarda rakiplere ya da arkadaşlara karşı yarış | "Yarış" ve "Süreli" modları, haftanın yarışı |
| **Kampüs hayatı** | Hikâyeli mod: çoğu şey kapalı başlar, zamanla açılır | "Gezinti" modunun içinde |

Menüde bu dört mod bu sırayla var (**var**). Serbest'in eski adı Sandbox'tı, kodda ve kayıtta kimliği hâlâ `sandbox`. Birlikte oynamak şimdilik ayrı bir ekrandan, gezintiyle başlar; her modun içinde bir seçenek olacak (**karar**).

### Açılış ekranları

**Karar:** Oyun açılınca yalnız dört mod ve **Karakteri düzenle** görünür. Seçimler mod seçildikten sonra gelir.

| Seçilen | Sonraki ekran |
|---|---|
| Yarış | Yarış kataloğu, sonra araba ve plaka |
| Mini oyunlar | Kampüste keşfedilebilecek 13 oyunun listesi |
| Kampüs hayatı | Seçim yok. Ekibin belirleyeceği açılış sahnesiyle başlar |
| Serbest | Araba, plaka, doğulacak yer, saat ve hava |

Birlikte oynanıyorsa odadakiler bu ekranların hepsinde görünür: kim aktif, kim hazır.

**Var:** dört mod, karakter düzenleme ve her modun ilk ekranı (#117). Köşede "Fikrin var mı?", "Arkadaşlarınla oyna" ve "Ayarlar" durur; "Devam et" Kampüs hayatı'nda, sıralama Yarış'tadır. Yarış kataloğu var (#119). Kampüs hayatı yayında kilitli, kartında "Yakında" yazar (#178). Mini oyun kataloğu, açılış sahnesi ve odadakilerin hazır olduğu daha yok. Oyunun ne zaman başladığı **açık** (AS29), açılış sahnesinin içeriği **açık** (AS30).

### Kampüs hayatı ile Serbest modun farkı

**Karar:** fark, nelerin baştan açık olduğudur.

| | Kampüs hayatı | Serbest |
|---|---|---|
| Hikâye | Var | Yok |
| Işınlanma | Kapalı, mezuniyet ödülü olarak açılır | Baştan açık |
| Ulaşım | 1. sınıfta yalnız kaykay ve bisiklet, 2. sınıfta ilk kötü araba, kalanı parayla | Hepsi baştan açık |
| Öteki özellikler | Birçoğu kapalı başlar, hikâye ilerledikçe açılır | Hepsi baştan açık |

Bugün ışınlanma ve bütün arabalar herkese açık. **Karar:** Kampüs hayatında özellikler hikâyeyle açılır, arabalar ve parçalar parayla alınır. Işınlanma ve arabalar dışında nelerin kapalı başlayacağı ve açılma sırası **açık** (AS22).

### Bu kararın getirdikleri

- **Kayıt (var):** her modun parası, garajı ve ilerlemesi ayrı (#118). Eski oyuncunun parası, garajı ve transkripti Kampüs hayatı'na, tur rekorları Yarış'a, mini oyun rekorları ayrıca Mini oyunlar'a geçer.
- **Transkript ve mezuniyet** Kampüs hayatı'nındır (**karar**). Kampüs hayatı içinden açılan yarış oraya sayılır.
- **Odada Kampüs hayatı (var):** oyuncunun o arkadaşının odasına özel ayrı bir kaydı olur. Oda ekranında Serbest ya da Kampüs hayatı seçilir.
- **Ortak kalanlar:** ayarlar, oyuncunun adı ve plakası moda bağlı değildir. Karakterin görünüşü de bütün modlarda ortaktır (**karar**).
- **Ortak olmayan her şey** kendi modunda kalır: bir modda kazanılan para, araba, rekor ve keşif ötekinde görünmez (**karar**).
- **Birlikte oyun:** bugün odada haftanın yarışı, telefon mesajları ve kaldığın yerin kaydı çalışmıyor; mini oyunların yalnız üçü arkadaşa karşı oynanıyor. Eksiklerin dökümü [9. bölümde](#9-birlikte-oyun).

## 4. Oyun döngüsü ve ekonomi

**Karar:** Oyun döngüsü ve ekonomi sıfırdan tasarlanacak. Aşağıdaki başlıkların içi bilerek boş; bugünkü sayılar yalnız başlangıç noktasını gösterir, hedef değildir.

### Tasarlanacaklar

| Başlık | Cevaplanacak soru | |
|---|---|---|
| Ana döngü | Oyuncu her modda dakika dakika ne yapar, neden bir tur daha oynar? | AS5 |
| Uzun vadeli hedef | Her modda oyuncuyu haftalarca tutan ne? | AS5 |
| Harcama | Araba, parça, kıyafet, oda ve yiyeceğin payı ne? | AS6 |

### Önceden verilmiş, geçerli kararlar

- **Para:** Kampüs hayatı ve Yarış'ta var, cüzdanları ayrı. Mini oyunlar'da yalnız puan ve rekor var. Serbest modda para sınırsız; görev ve ücretli iş mesajı gelmez, arkadaşlar kampüs turunun sıradaki durağına çağırır, tur bitince gidilmemiş yerleri önerir.
- Arabalar kilitli başlar. Kampüs hayatında ilk araba 2. sınıfta gelir ve kötü bir arabadır; **Chevrolet Kalos, Hyundai i20 ve Suzuki Vitara** bunun için ayrıldı. Şahmeran, Poyraz ve Karaca uzun vadeli hedeftir.
- Parça, boya ve kıyafet paralı olur. Alınan parça bir daha para istemez, önizleme ücretsizdir.
- Oyuncunun önceden taktığı parça elinden alınmaz.
- Hesap ve bulut kaydı sonraya kaldı.

Kilit Kampüs hayatında var, Serbest modda yok. Yarış modunda Kalos, i20 ve Vitara baştan açıktır, kalanı kilitlidir (**karar**). Mini oyunlar'da araba kullanılmaz.

### Bugünkü durum (var)

Bütün sayılar `src/denge.js`'te durur, kaç dakikada ne alındığı [raporda](raporlar/13-ekonomi.md).

| | |
|---|---|
| Başlangıç parası | 1.860 ₺, her cüzdanda |
| Yarış | Birinciye kilometre başına 100 ₺; ikinci %60, üçüncü %40, dördüncü %20. Kolayda %70, zorda %135 |
| Haftanın yarışı | İlk üçe 1.500, 900, 500 ₺; haftada bir kez. Araba ödünç, kilitli olması engel değil |
| Rota madalyası | Bronz 150, gümüş 300, altın 600 ₺; altı rotada birer kez |
| Bora'nın yarış daveti | Birinciye 200 ₺, yarış ödülüne ek |
| Kuryelik | Paket başına 50-150 ₺, üç paket |
| Fotoğraf işi | 150 ₺ |
| Ders ve mini oyun | Yalnız Kampüs hayatında: geçer notta puan başına 0,8 ₺, dersi ilk geçişte 250 ₺ burs |
| Yurttaki kutu | Bir kez 500 ₺ |
| Aynı işi art arda yapmak | %100, 85, 70, 55, sonra hep 40. Başka iş yapınca başa döner |
| Stil puanı | Para vermez |
| Arabalar | 2.500-24.000 ₺. Yarış'ta Kalos, i20 ve Vitara baştan açık |
| Kampüs hayatının ilk arabası | Kalos, sınıf sistemi gelene kadar baştan; i20 1.500, Vitara 2.000 ₺ |
| Odalar | Bütün arabalar herkese açık |
| Eski oyuncu | O modda parçasını, kirini, hasarını ya da rekorunu bıraktığı arabalar onda kalır |
| Yiyecek | 10-260 ₺ |
| Parça ve boya | Kampüs hayatı'nın garajında 250-7.500 ₺; araba başına bir kez ödenir, denemek ve fabrika çıkışına dönmek ücretsiz. Serbest modda ve odalarda ücretsiz |
| Plaka | Garajda 300 ₺, her değiştirmede. Menüden (Yarış, Serbest) hâlâ ücretsiz |

Para değiştiren her yer `islem()` kullanır, hareketler telefondaki Banka'da görünür.

## 5. Yarış

### Rotalar (var)

| Rota | Uzunluk | Özelliği |
|---|---|---|
| Kampüs çevresi | 2,0 km | Klasik halka |
| Göl turu | 1,3 km | Spor merkezi, halı saha, göl kıyısı |
| Büyük kampüs | 3,2 km | Göl ve ana halka |
| Opet kaçamağı | 2,7 km | Ana kapı ve benzinlik |
| Tekel seferi | 3,8 km | Mahalle içi |
| Orman rallisi | 4,1 km | Toprak yol, en uzun ve en kaygan |
| Çok AÇIM! | Tek tur | McDonald's'a gidiş ve dönüş |
| Ziyafet | Tek tur | Akademi Gurme'ye gidiş ve dönüş |

### Katalog ve hazırlık (var)

Yarış'a girince katalog açılır: en üstte haftanın yarışı, altında rota başına bir kart. Kartta rotanın haritası, uzunluğu ve oyuncunun en iyi turu yazar. Karta basınca hazırlık ekranı gelir: rakiplerle ya da süreli tur, kural, tur sayısı, rakip seviyesi, saat, araba ve plaka. Yarıştan çıkınca kataloğa dönülür (#119).

### Yarış türleri (var)

- **Yarış:** üç rakibe karşı, dördüncü sıradan başlanır. 1, 3, 5 ya da 10 tur; rakipler Kolay, Orta ya da Zor.
- **Süreli tur:** kendi rekorunun ya da sıralamadan birinin hayaletine karşı.
- **Eleme:** Yarış'ın "Kural" ayarı. Yol, araç sayısının bir eksiği kadar kapıya bölünür; her kapıda sona kalan elenir. Dört araçta üç kapı vardır, son kalan kazanır. Odada üç ya da dört kişiyle oynanır.
- **Haftanın yarışı:** rota, araba, saat, hava, tur ve zorluk tarihten seçilir, herkeste aynıdır. Araba fabrika ayarındadır.
- **Kampüs sıralaması:** rota başına en iyi turlar. Paylaşım kapalı başlar; ortak tablo sunucu ister, bugün yayında yok ([sunucu.md](sunucu.md)).
- **Fakülteler ligi:** her yarış FENS, FASS ya da FMAN'a puan verir, hafta sonunda kişi başına ortalaması en yüksek fakülte kazanır. Kurallar [raporda](raporlar/55-sunucu-lig.md). Sunucu açılınca ortak olur.

### Rakipler (var)

| Rakip | Sürüşü |
|---|---|
| Selin | Atak: erken ve dar yerden sollar |
| Bora | Temkinli: mesafe bırakır, az hata yapar |
| Tuna | Hızlı ama dalgın: arada freni kaçırır |

### Sürüş (var)

- Arcade ile gerçekçi arası. El freniyle başlayan drift gazla sürer.
- Zemin ve hava tutuşu değiştirir. Islak yolda tutuş en çok %20 azalır.
- Hasar yalnız görüntüdür, sürüşü değiştirmez. Yarışa herkes sağlam başlar.
- Üç kamera: arkadan, direksiyondan, tampondan. Direksiyon kamerasında arabanın içi görünür (şimdilik Şahmeran, Poyraz ve Karaca).
- **Stil puanı:** drift, kıl payı geçiş, yüksek hız ve uçuş bir zincirde toplanır; çarpınca zincir yanar. Çarpan en çok x6. Yarış sıralamasını etkilemez.
- **Drift bölgeleri ve hız kameraları:** gezintide beş bölge ve dört kamera, her birinde üç ok.

### Arabalar (var)

| Araba | Beygir | Ağırlık | Karakteri |
|---|---|---|---|
| Poyraz | 470 | 1.510 kg | Düzlükte çok hızlı, virajda ağır |
| Şahmeran | 395 | 1.390 kg | Dengeli |
| Karaca | 335 | 1.230 kg | Hafif ve çevik |
| BYD Seal U DM-i | 218 | 1.940 kg | SUV |
| BMW 320 ED | 163 | 1.495 kg | Sedan |
| Nissan Qashqai | 158 | 1.430 kg | SUV |
| Peugeot 308 GT | 131 | 1.420 kg | Hatchback |
| Opel Corsa | 130 | 1.230 kg | Hatchback |
| Suzuki Vitara | 128 | 1.330 kg | Arazi aracı. İlk arabalardan (**karar**) |
| Volkswagen Jetta | 125 | 1.345 kg | Sedan |
| BMW 216i | 122 | 1.420 kg | Gran Coupé |
| Honda City | 121 | 1.150 kg | Sedan |
| Hyundai i20 | 100 | 1.165 kg | Hatchback. İlk arabalardan (**karar**) |
| Chevrolet Kalos | 94 | 1.080 kg | Sedan. İlk arabalardan (**karar**) |

Gerçek marka adlarının kalıp kalmayacağı **açık** (AS9).

### Garaj (var)

Sabancı Motorsports'ta boya, şerit, jant, spoyler, süspansiyon, neon, motor ve lastik değişir, hasar onarılır. Motor gücü en çok %25 artar. Yeni parçalar **açık** (AS10).

## 6. Mini oyunlar

Bugün her oyun transkriptte bir derstir: 60 ve üstü puan geçer, harf notuna ve ortalamaya girer.

| Kod | Oyun | Yer | Kredi |
|---|---|---|---|
| FIN 101 | Final sınavı | FENS | 4 |
| REG 100 | Ders kaydı | Bilgi Merkezi | 3 |
| BAR 115 | Barista vardiyası | Starbucks | 3 |
| YMK 105 | Tepsi taşıma | Yemekhane | 2 |
| PS 120 | Kafa topu | Piazza, B2 Yurdu | 3 |
| FUT 130 | Penaltılar | Halı saha | 3 |
| DNS 140 | Dans kapışması | Gösteri Merkezi, dans stüdyosu | 3 |
| BIO 110 | Balık tutma | Göl balkonu | 2 |
| LIB 210 | Yer kapma | Bilgi Merkezi | 3 |
| PROJ 201 | Grup projesi | Küçükev | 3 |
| ZOO 201 | Kaz kaçışı | Göl | 2 |
| YET 151 | Derse yetişme | B2 Yurdu | 3 |
| KUR 160 | Kuryelik | Köpüklü | 3 |
| DRF 202 | Drift | Konteyner | 3 |
| RACE 210 | Kampüs yarışı | Rotalar | 4 |
| TAV 117 | Tavla (seçmeli) | FASSHANE | 2 |
| BSK 130 | Basketbol (seçmeli) | Spor Merkezi | 3 |
| GYM 101 | Gym (seçmeli) | Spor Merkezi | 2 |

- 15 zorunlu dersin hepsi geçilince (44 kredi) mezun olunur ve Amfi Tiyatro'daki tören açılır. Seçmeliler ortalamaya girer, mezuniyet için gerekmez.
- Bugün arkadaşa karşı oynananlar: kafa topu, penaltılar, tavla, basketbol, Yer kapma. Sekiz oyunda da skor yarışı var ([rapor](raporlar/125-arkadasa-karsi.md)).

### Mini oyunlar modu (karar)

İlk sürümde katalog yalnızca oyun adlarını gösterir. Yeni kayıtta her adın altında **Keşfedilmedi** yazar. Oyuncu kampüsteki ilgili etkileşim noktasına ulaştığında bu yazı kalkar. Keşifler Serbest, Kampüs hayatı ve Wi-Fi odalarından okunur. Puanlar ve diğer ilerlemeler kendi kayıtlarında kalır.

Oyunlar yalnızca kampüsteki yerlerinde E tuşu veya dokunmatik etkileşim düğmesiyle başlatılır. Keşiften sonra da katalogdan oyun başlatılamaz. Ek gizli oyunların adları ancak oynandıktan sonra listede görünür.

| Oyunlar | Oynanış | Bugün |
|---|---|---|
| Tavla, Kafa topu, Penaltılar | Yapay zekâya ya da arkadaşa karşı | İkisi de var |
| Basketbol, Yer kapma | Yapay zekâya ya da arkadaşa karşı. Yer kapma'da dört kişiye kadar | İkisi de var, kampüsteki yerinden |
| Final sınavı, Ders kaydı, Barista, Tepsi, Dans, Balık tutma, Grup projesi, Gym | Herkes aynı anda oynar, sonunda skorlar yan yana gelir. Yapay zekâ da skor çıkarır | Tek başına ya da 2-4 arkadaşla, kampüsteki yerinden. Yapay zekânın skoru yok |
| Kaz kaçışı, Derse yetişme, Kuryelik, Drift, Kampüs yarışı | Katalogda yok: haritaya bağlılar. Kampüs yarışı Yarış modunda, ötekiler Kampüs hayatında | Haritada |

**Açık:** üç ya da dört kişi iki kişilik oyunu nasıl oynar (AS31).

## 7. Kampüs hayatı

### Örnek alınan oyun

**Karar:** Bu mod Rockstar'ın *Bully* oyunu tipinde olacak: okulda geçen, hikâyesi bölüm bölüm ilerleyen açık dünya.

| Bully'den | Karar | Bugün |
|---|---|---|
| Bölümlü hikâye, ilerledikçe açılan özellikler | Alınır | Görev motoru var, hikâye yok |
| Dersler | Alınır, geçilen ders beceri verir. Ders sayısı artacak | 18 ders var, beceri vermiyor |
| Ders programı | Alınır, esnek: kaçan ders ceza değil, kaçan fırsattır | Akan saat var, program yok |
| Öğrenci grupları | Alınır: öğrenci kulüpleri. Çok sayıda kulüp eklenecek, her biri görev verir | Yok |
| Peşe düşen görevliler | Alınır: güvenlik daha çok şeye karışacak | Kapıyı kırınca, güvenliğin önünde hız, drift ve kornada, aracına çarpınca (#187) |
| Şakalar | Alınır, çeşidi artacak | Yok |
| Gece yasağı | Alınmaz | Yok |
| Kavga | Alınmaz | Yok |

**Açık:** ders listesi ve becerileri (AS23), kulüp listesi (AS24), şakalar ve güvenliğin nelere karıştığı (AS25). Ders ve kulüp listelerini ekip verecek, şakalara sonra bakılacak.

### Öğrenci kulüpleri

**Karar:**

1. Oyuncu kulübe kayıt olur. Aynı anda birden çok kulübe girebilir.
2. Kayıt olunca kulübün telefondaki mesaj grubuna eklenir.
3. Gruptan bildirim gelir: etkinlikler, görevler ve duyurular.
4. Her kulübün bir görev ağacı olur, ağaçları ekip verecek. Düşünülen sayı kulüp ve sınıf başına 2-3 görev.
5. 3. sınıfta kulüp başkanı olma şansı doğar.

Bugün telefonda yalnız üç kişiyle birebir mesajlaşma var, grup yok.

### Hikâye

**Karar:** Kayıttan mezuniyete giden bir ana hat, yanında yan ve günlük görevler.

**Karar:** Hikâyeyi oyuncunun karakter ekranında yarattığı kendi karakteri yaşar. Birlikte oynarken de herkes kendi karakteridir.

**Karar:** Hikâye dört bölümdür, her bölüm bir sınıftır.

| Bölüm | Hikâye ve kulüpler | Dersler | Ulaşım ve yarış |
|---|---|---|---|
| 1. sınıf | Kayıt, ilk yurt, arkadaş edinme, etkinliklerle tanışma, kulübe girme, basit kulüp görevleri | 101 dersleri, derslere alışma. Kuryelik bisikletle, süreleri buna göre | Yalnız kampüste bulunan kaykay ve bisiklet |
| 2. sınıf | Daha büyük kulüp görevleri, arkadaş görevleri | Yoğunlaşır. Drift ve Kampüs yarışı burada açılır | İlk araba, kötü bir araba. Yarış görevleri başlar |
| 3. sınıf | Kulüpte başkan olma şansı, diğerleriyle çekişme | Daha da ciddileşir | Yarışlar ciddileşir |
| 4. sınıf | Kulüp işlerinin son görevleri, mezuniyet | Bitirme projesi | Mezun olunca ışınlanma açılır |

**Açık:** bölümlerin süresi, nasıl bittiği ve yan karakterler (AS14). G4 görevinde Batu ile konuşulur, sonucu `docs/hikaye.md` dosyasına yazılır. Görev motoru hiçbir karakter adına bağlı değildir.

### Görevler

- **Var:** görev motoru. Görevler veriyle yazılır, adım türleri git, konuş, taşı ve yarış; ilk üçü süreli olabilir. Yalnız takip edilen görev ilerler. Kuryelik, derse yetişme, drift ve telefondan gelen işler de aynı motorda yürür. Yazımı [gorevler.md](gorevler.md) içinde. Oyuncunun göreceği görev daha yok, yalnız deneme görevleri var.
- **Var:** görev defteri. Telefondaki ve araç ekranındaki Görevler uygulaması takip edilen, bekleyen, mesajla gelen ve alınabilecek görevleri ana, yan ve günlük diye ayırır. Takip edilen görev ekranın üstünde ve araç ekranının haritasında durur.
- **Karar:** günlük görevler (G6).

### Kampüs turu (var, yalnız Serbest mod)

Kampüs hayatı kilitliyken yeni oyuncuya düzenli bir akış verir. Hikâye değildir, hiçbir şeyi kilitlemez.

- İlk adımlar bitince Selin, Tuna ya da Bora mesajla bir oyuna ya da yere çağırır. Aynı anda tek davet durur.
- "Yolu at" yol tarifi verir, "Bugün olmaz" durağı sona bırakır. Oyunun haritadaki noktası davetle açılır.
- Oyunu oynamak yeter, not önemli değildir. Durak bitince cevap gelir, sayaç artar, sıradaki açılır. Kendi bulup oynadığı oyun da sayılır.
- İlk durak Göl, ikincisi Amfi Tiyatro: tur gezmeyle başlar, araba oyunları sonraki halkalardadır.
- 16 oyun ve 3 yer dört halkadır. Halka bitince unvan değişir: Tanıdık yüz, Kampüsün müdavimi, Herkesin tanıdığı, Kampüsün yerlisi.
- Durum telefonda, Neler var'ın başında yazar. Haritada görünmeyen oyunlar tura girmez.

### Telefondaki kişiler (var)

Bora yarışa çağırır, Tuna kurye işi verir, Selin fotoğraf ister. Tuna ve Selin gidilmemiş yerleri de önerir. Hikâyede yer alıp almayacakları AS14'e bağlı.

### Zaman ve hava (var)

- Bir gün 30 dakika; akşam, gece ve sabah kesintisiz birbirine akar. Bazı şeyler yalnız gece olur.
- Saat "Oyun saati", "Gerçek saat" ya da "Sabit" olabilir.
- Yağmur varsayılan ayarda her oyun gününde bir kez, 80-150 saniye yağar.

### Yaşayan kampüs

- **Var:** oyuncunun çevresinde yürüyenler, sohbet eden gruplar, trafik, kediler, kazlar. İnsanlar bakar, el sallayana karşılık verir, dansı alkışlar, kornada irkilir. Kapıyı kıranın peşine güvenlik düşer.
- **Var:** gece yaya yolları, merdivenler, otoparklar ve bina kapıları lambayla aydınlanır (D4).
- **Var:** saate göre değişen kalabalık (C6): ders arası yollar, öğlen yemekhane dolar, gece kampüs sakinleşir.
- **Karar:** konuşulan sıradan insanlar (C7). Kimlerle ne konuşulacağı **açık** (AS15).
- **Yapılmayacak (şimdilik):** servisler ve etkinlikler seçilmedi, mevsimler görev değil.

## 8. Dünya ve karakter

### Kampüs

- Gerçek yol ağı, yükseklik ve bina yerleri. Kampüsün dışında SU Tekel, McDonald's, Akademi Gurme ve orman var.
- Keşfedilecek 58 yer ve haritada görünmeyen 5 gizli yer.
- İçine girilen mekânlar arasında FENS, FMAN (dört kat), kütüphane, yemekhane, B2 Yurdu, Spor ve Gösteri merkezleri bulunur.
- Bilerek kurgu olanlar: festival ve parti alanları, FMAN'ın borsa salonu ile terası.
- **Karar:** binalar Blender'da tek tek gerçeğine getirilir (N görevleri). İç mekânlar M görevlerinde.

### Görsel dil (karar)

**Boyanmış stilize gerçekçilik.** Kampüsün ölçüleri, oranları ve ışığı gerçektir; yüzeyleri elle boyanmış gibidir.

- Fotoğraf doku kullanılmaz. Yüzeyde fırça izi ve ayrıntı olur, düz ve tekdüze kalmaz.
- Bütün renkler ortak paletten gelir.
- Dış çizgi yoktur; biçimi ışık ve renk ayırır. Güneş sıcak, gölge serindir.
- Hızlı, Dengeli ve Yüksek aynı dili konuşur, yalnız ayrıntı değişir.
- Yakında ayrıntılı, uzakta sade.

| Palet | Taban tonları, koyudan açığa |
|---|---|
| Çim | `#46592c` `#6d8340` `#9cab58` `#bcbd70` |
| Yaprak | `#35501f` `#5b8433` `#77a03f` `#97b850` |
| Çiçek | `#c97a9c` `#e39ab6` `#f2b8cb` `#f9d6de` |
| Tuğla | `#6a3a3c` `#8a3d33` `#a95444` `#b9654f` |
| Duvar ve taş | `#a3916d` `#c9bba5` `#d9cfbd` `#e0d1b0` |
| Çatı ve kabuk | `#4a3d36` `#8a7a6a` `#a3573f` `#ba7859` |
| Yol ve kaldırım | `#4a4c55` `#6b6c74` `#a59b8d` `#beb5a6` |
| Gökyüzü | `#2f6db0` `#6fa3cf` `#a9afc2` `#f6f1e6` |
| Işık ve gölge | `#2b3150` `#5a5c86` `#ffb46b` `#ffe3b0` |

Bunlar boyanın tonlarıdır; ekrandaki renk güneşe, gölgeye ve saate göre değişir.

### Oyuncu (var)

- Karakter ekranında Kişi, Kıyafet ve Aksesuar sekmeleri. Kıyafette 21 üst, 14 alt, 8 ayakkabı var (C2). Başlangıç yeri altı noktadan, yaya ya da arabalı seçilir.
- Yürür, koşar, zıplar, oturur; hareket tekerleğinde 10 hareket ve dans var. Jetskiye biner.
- **Çanta:** 12 göz. Yiyecek ve içecek koşuyu bir süre hızlandırır. Gidilen bazı yerler hatıra bırakır.
- **Telefon:** mesajlar, sohbet, kamera, galeri, harita, müzik, banka, görevler, SuCourse, Telefonum. Arabada araç ekranına dönüşür. Duvar kağıdı (hazır resim ya da oyuncunun fotoğrafı), bildirim ve zil sesi seçilir (C4).

**Planlı:** kıyafet ve yurt odası dükkânı (E5). Bisiklet ve kaykay kampüste on durakta bulunur, para istemez (Z4, yapıldı).

## 9. Birlikte oyun

| | Var | Eksik (dört modun da birlikte oynanması için) |
|---|---|---|
| Oda | En çok 4 kişi. Aynı Wi‑Fi'da, ya da bir kişinin bilgisayarından internete açılarak | Kimsenin bilgisayarı açık kalmadan oynamak (B4, "Sonra" sprintinde) |
| Yarış | Kurucu başlatır, bütün rotalar | Haftanın yarışı, süreli tur |
| Mini oyunlar | Kafa topu, penaltı, tavla, basketbol, Yer kapma, sekiz oyunda skor yarışı | İki kişilik oyunlarda üç ve dört kişi (AS31) |
| Kampüs hayatı | Yok | Görev ve hikâyenin odada kimin kaydında, nasıl ilerlediği (AS17) |
| Serbest | Gezinti, arkadaşın arabasına binme, sohbet, jetski | Trafik; kaldığın yerin kaydı |

- **Karar:** oda sahibine yönetim menüsü: oyuncu atma, saat ve hava, yanına çağırma, yarış başlatma (B2).
- **İleride:** yakındakiyle sesli konuşma (B3).
- Birlikte oynayan herkes aynı sürümde olmalı.

## 10. Kontroller

| | Klavye | Dokunmatik |
|---|---|---|
| Sürüş | W A S D, Boşluk el freni | Sol çubuk, sağda pedallar |
| Yürüme | W A S D, Shift koş, Boşluk zıpla | Sol çubuk, Koş, Zıpla |
| Etkileşim | E | Ortadaki mavi düğme |
| Bin, in / arabayı getir | F / T | Arabaya bin / Arabam |
| Harita, telefon, çanta | M, X, B | Üstteki düğmeler |
| Hareketler | G basılı | Hareket |

Tuşlar ayarlardan değişir, oyun kolu desteklenir. Tam liste: [telefon.md](telefon.md).

## 11. Arayüz ve yönlendirme

- **Var:** ilk iki dakikada yedi kısa adım; sonra yeri gelince bir kez çıkan ipuçları. Adımlar atlanabilir, daha önce oynamış kişiye gösterilmez.
- **Karar:** rehber görev motoruna taşınır (A2). Bütün ekranlar tek görünüşe getirilir (C8, C3).
- Mod seçimi ilk ekran olacağı için rehberin her modda ayrı mı olacağı **açık** (AS18). Genel görünüş ve örnek ekran da **açık** (AS19).

## 12. Ses ve müzik

- **Var:** 11 radyo kanalı; ilki RadyoSU 102.4. Müzikler bu oyun için kodla üretildi. Kısa sesler tek listeden çalar ([sesler.md](sesler.md)), motor ve lastik sesi oyunda üretilir.
- RadyoSU'nun gerçek kayıtları kulüpten bekleniyor, bugün yalnız üretilmiş bir cıngıl var.
- **Açık:** serbest lisanslı kayıt kullanılacak mı (AS20).

## 13. Teknik sınırlar

- **Kalite:** Hızlı, Dengeli, Yüksek. Oyun Dengeli başlar, uygun olanı yalnız önerir. Ölçümler [batu-dev.md](batu-dev.md) içinde.
- **İndirme:** "Hızlı" yaklaşık 8 MB, "Dengeli" yaklaşık 60 MB, telefon yaklaşık 6 MB (müzik ve kod hariç).
- **Üçgen sınırı:** büfe ve kulübe 1.500, yurt ve lojman 6.000, büyük bina 25.000.
- **Kayıt:** yalnız tarayıcıda. İndirme ve yükleme düğmesi yok (denendi, kaldırıldı).
- **Gerçek telefonda denenmedi**, yalnız bilgisayarda telefon düzeniyle (A1).

## 14. Açık sorular

Cevaplanan soru buradan silinir, cevabı ilgili bölüme ve karar defterine yazılır. Numaralar değişmez.

| No | Soru | Beklettiği iş |
|---|---|---|
| AS5 | Her modun ana döngüsü ve uzun vadeli hedefi ne? | Ekonomi, G5 |
| AS6 | Arabadan başka para neye harcanır: parça, kıyafet, oda? | E3, E5 |
| AS9 | Gerçek marka adları kalacak mı? | Y2 |
| AS10 | Garaja hangi parçalar eklenecek? | E6 |
| AS14 | Bölümler ne kadar sürer, bölüm nasıl biter, yan karakterler kim? | G4, G5 |
| AS15 | Kampüste kimlerle, ne konuşulur? | C7 |
| AS17 | Birlikte oynanan görev kimin kaydında ilerler, biri çıkınca ne olur? | G5, G6 |
| AS18 | Rehber her modda ayrı mı? | A2 |
| AS19 | Arayüzün genel görünüşü ve örnek ekranı ne? | C8, C3 |
| AS20 | Serbest lisanslı ses kaydı kullanılır mı? | S2 (#67) |
| AS21 | Oyun önce kimin için: Sabancılılar mı, herkes mi? | Rehber, hikâye |
| AS22 | Kampüs hayatında ışınlanma dışında neler kapalı başlar, hikâyede hangi sırayla açılır? | G4, G5 |
| AS23 | Hangi dersler hangi bölümde, hangi beceriyi verir? Listeyi ekip verecek | G4, G5 |
| AS24 | Hangi kulüpler olur, görev ağaçları ne? Listeyi ekip verecek | G4, G5, C7 |
| AS25 | Hangi şakalar yapılır, güvenlik nelere karışır, yakalanınca ne olur? | G5 |
| AS29 | Birlikte oynarken herkes hazır olmadan başlanır mı, modu ve oyunu kim seçer? | Menüde oda |
| AS30 | Kampüs hayatının açılış sahnesinde ne olur? | Açılış sahnesi, G5 |
| AS31 | Üç ya da dört kişi iki kişilik mini oyunu nasıl oynar: sırayla mı, kalanlar izler mi? | O2 |

**Önce cevaplanması gerekenler:** AS5 ve AS6. Bütün ekonomi görevleri (E1-E5) bunlara bağlı.
