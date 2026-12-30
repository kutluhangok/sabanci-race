# Bina dosyaları

Kampüsteki 83 yapının Blender modeli, her biri ayrı dosyada ve yalnızca altındaki zeminle. Yer ve ölçü olarak doğrular, ayrıntıları zayıf. Her dosyanın bir görevi var, tablo aşağıda.

**Kaynak bu dosyalardır.** Batu'nun bilgisayarındaki tek parça kampüs dosyası (`map rnd`) artık binalar için kullanılmaz; yeniden bölünürse elle yapılan işin üstüne yazar.

**Oyuna aktarma tek komut:** `npm run bina coffy`. Aşağıda "Oyuna aktarma" bölümünde. Deneme binası Coffy'ydi (N2): üçgen sınırı ve süre "Ne kadar ayrıntı" bölümünde.

## Dosyanın içi

- `Bina`: düzenlenecek koleksiyon. Ana gövde, ona bağlı pencere, kapı ve sütun parçaları.
- `Zemin (dokunma)`: yalnız görmek için, seçilemez ve oyuna gitmez.
- Blender 5.2 ile kaydedildi (`coffy`, `bilgi-merkezi`, `sl`, `rektorluk`, `ana-giris` düz yurt (N9), A yurdu (N16), köşeli B yurdu (N17), tuğla yurt (N18), D1 (N19), lojman (N20), düz blok (N21), `fasshane` (N22), `d2-saglik-merkezi`, `kres`, `rektor-evi` (N23), `susam` ve `sucool` (N24) dosyaları 5.3 ile), aynı ya da yeni sürümle aç. Bina ekranda yoksa **Home** tuşuna bas.

## Bozulmaması gerekenler

- **Yer ve ölçü:** 1 birim 1 metre, x doğu, y kuzey. Konum ve yükseklik oyunla aynı. Binayı taşıma, döndürme, ölçekleme.
- **Ana nesnenin özellikleri** (`osm_id` gibi): oyun binayı bununla tanır, silme.
- **Parça adları** (`M_pencere_...`, `M_kapi_...`): oyun camı ve kapıyı bunlardan çizer. Yeni pencere için var olanı **Alt+D** ile çoğalt; **Shift+D** her seferinde yeni kopya açar, dosyayı ve oyunu ağırlaştırır.
- **Malzemeler:** `DC_` ile başlayanları kullan (`DC_Tugla`, `DC_Siva`, `DC_Cam`...). Renk ve doku oyunda bunlara göre verilir. Görüntü dokusu eklenmez, ayrıntı şekille yapılır.
- **Kapı yerleri:** binaya giriş oyunda buna bağlı.
- **`Carpisma` nesnesi** (varsa): oyuncunun çarptığı duvar çizgisi. Duvarı ya da sütunu taşırsan onu da taşı.
- **Üst üste iki yüz arası en az 3 cm:** dosyanın adımı 2 cm, daha ince katman (afiş, pano) oyunda titrer.

## Bir binayı yapmak

1. Görevi al, `development`'tan dalını aç.
2. Fotoğraf topla: dört yönden cephe, giriş, bir köşe, çatı. Street View, Google Fotoğraflar ve kendi çektiklerin. Fotoğraflar bilgisayarında kalır, depoya konmaz.
3. Dosyayı Blender'da aç, fotoğrafla yan yana koy, farkları yaz: kat sayısı, pencere düzeni, girinti ve çıkıntı, saçak, korkuluk, malzeme sınırları.
4. Claude'a fotoğrafları ve farkları ver, tek seferde tek cephe iste. Örnek:
   > `blender/fass.blend` dosyasında yalnız `Bina` koleksiyonunu düzenle. Bu fotoğraf batı cephesi. Pencereler ikişerli gruplar hâlinde ve 20 cm içeride, üstünde çıkma saçak var. Var olan parçaları kullan, taban şekline ve kapıya dokunma. Bitince aynı açıdan görüntüsünü al.
5. Küçük düzeltmeleri elle yap, her cepheden sonra kaydet.
6. Oyuna aktar (`npm run bina <ad>`), gündüz, gece ve uzaktan bak.
7. `.blend` ile oyuna giden dosyayı (`public/m/bina/<ad>.z`) aynı PR'da gönder. `.blend` dosyaları birleştirilemez: bir binada aynı anda tek kişi çalışır.

## Oyuna aktarma

Bir kez: Node ve Blender 5.2 ya da yenisi kurulu olsun, depoda `npm ci` çalıştır.

```bash
npm run bina coffy
```

`blender/coffy.blend` okunur, `public/m/bina/coffy.z` yazılır, oyun binanın önünde yaya olarak açılır. Blender'da değiştirip **kaydettikten** sonra komutu ikinci bir pencerede yinele, açık sayfa kendiliğinden yenilenir.

- **Başkasının binasına dokunmaz.** Yalnız adı verilen binanın dosyası yazılır, ortak liste yoktur. İki kişi iki binayı ayrı dalda aktarınca çakışma olmaz.
- **Dosyası olmayan bina** `public/m/bina.z` içindeki eski hâliyle ya da oyunun kendi çizimiyle görünür.
- **Birden çok bina:** `npm run bina yurt-a1 yurt-a2`. **Yazmadan denetle:** `npm run bina coffy -- --kuru`.
- **Blender bulunamazsa** yerini `BLENDER` ortam değişkeniyle göster: `BLENDER=/yol/blender npm run bina coffy`.

Komut şunları da yazar: oyundaki hâlinden kaç yüz farklı, üçgen sayısı, neyin alınmadığı ve dikkat edilecekler.

| Blender'da | Oyunda |
|---|---|
| Elle eklenen nesne (`Bina` koleksiyonunda) | Aktarılır. Mirror, Array, Bevel gibi değiştiriciler uygulanır |
| `Bina` koleksiyonunun dışındaki ya da render'a kapalı nesne | Alınmaz, komut adını yazar |
| `DC_` listesinde olmayan ya da boş malzeme | Aktarma durur, nesnenin adını ve kullanılabilecek malzemeleri yazar |
| Pencere, kapı ve loca camı | Oyun kendi camını çizer: çerçeve, yansıma, gece ışığı. Yalnız yeri ve boyu gider |
| `Yazi ...` ve `M_tente_...` | Alınmaz, tabelaları oyun çizer |
| `Carpisma` adlı nesne | Çizilmez. Dik yüzleri çarpışma duvarı olur: en uzun kapalı halka binanın çevresi, ötekiler serbest ayak. Yüzler dışarı bakar. Yoksa oyun haritadaki taban çizgisini kullanır; altından geçilen revak için gerekir |
| Ana nesnede `zemin` özelliği (1) | Binanın köşe kotları bu dosyadaki araziden yeniden alınır. Yalnız haritadaki zemin ve dosyadaki `Zemin` birlikte değiştiyse konur |
| Ana nesnede `tabela` özelliği (metre) | Oyunun astığı tabelanın yüksekliği. Yoksa duvarın üstüne göre bulunur |

On özel durum:

- **Oyunun özel kodla çizdiği yapılar** (`sabanci-simit`, `shuttle-alani-barakalari-5`): kendi dosyası gelince o kod çalışmaz, tabelası ve önündeki eşya kaybolur. Görevinde bunlar ayrıca taşınır. `sabanci-simit` oyunda haritadakinden farklı bir tabana çizilir, kendi dosyası gelince haritadaki yerinde durur.
- **`fasshane` yalnız terastır:** kafe FASS'ın içinde, `src/world/ic/fasshane.js` çizer. Masaların, saksıların ve servilerin yeri o dosyadaki `TERAS` listesinde de yazılı; oturan insanlar ve serviler oradan gelir. Blender'da birini oynatırsan listeyi de değiştir.
- **Oyunda bilerek gerçeğinden farklı duranlar:** `fman` (teras, avluya 4,5 m çıkan üst kat). Blender dosyası gerçekteki gibi kalır, fark `blender/oyun/<ad>.z` içindedir ve her aktarmada kendiliğinden uygulanır. O bölgeyi Blender'da da değiştirdiysen komut uyarır: üst üste binen parça var mı, oyunda bak. Farkı tamamen bırakmak için o dosyayı sil.
- **`bilgi-merkezi`:** revak ve çerçevenin altından geçilir, çizgisi `Carpisma` nesnesinde. İki kapının yeri ve içerisi `src/world/interiors.js` içindedir. Giriş katının kotu 17,30 m (`BMF`), çatının kotu `src/world/ic/bilgi-merkezi.js` içinde de yazılı, bankların üstü `src/world/spots.js` içinde: bina yükselir ya da alçalırsa üçü birlikte değişir. Revakın taşı `tools/build-map.py` içinde (`KREV`), yaya tarifinin çerçeveden geçen iki noktası `public/m/yaya.z` içindedir.
- **`sl`:** güney revağı ve batı geçidinin altından yürünür, çizgisi `Carpisma` nesnesinde. Bu geçitlerin taş zemini `src/world/ground.js` içindeki `TAS` listesinden gelir, yaya tarifinin kapı önündeki beş noktası `public/m/yaya.z` içindedir. Çevresindeki zemin haritada da değişti (`slKot`), ikisi birlikte düzeltilir.
- **`rektorluk`:** güney revağının altından yürünür, çizgisi `Carpisma` nesnesinde. Taş zemini `src/world/ground.js` içindeki `TAS` listesinden gelir. Çevresindeki zemin haritada da değişti (`rekKot`), ikisi birlikte düzeltilir.
- **`yurt-b2`, `yurt-b5`:** B2'nin kuzeybatı kapısı ve içerisi `src/world/ic/b2-yurdu.js` içindedir; zemin katın o ucu bu yüzden haritadaki tabanda durur, burun ve teras üst katlardadır. Zemin kat döşemesinin kotu (28,36 m) o dosyada da yazılıdır. B2-B5 bağlantısı `yurt-b2`, B5-D1 bağlantısı `yurt-b5` dosyasındadır: komşu yurt taşınır ya da alçalırsa birlikte bakılır.
- **`universite-merkezi`:** girişteki ayak ve sütunların, dış merdiven korkuluğunun ve tentenin çarpışması `Carpisma` nesnesinde. Ana kapının yeri, iki yazı ve içerisi `src/world/interiors.js` içindedir; dış merdiven ve üst meydan `tools/build-map.py` içinde (`umKot`). Güney kanadın batı revağının altından yürünür, çizgisi yine `Carpisma` nesnesinde; güney duvarı haritadaki tabandan 3,2 m içeridedir. İkisinin taş zemini `src/world/ground.js` içindeki `TAS` listesinden gelir.
- **`universite-merkezi-2`:** meydan boyunca uzanan taş duvar (`Taş duvar`) haritadaki tabandan 1 m güneye, 3,4 m batıya ve 10,6 m doğuya taşar; iki geçidin çizgisi `Carpisma` nesnesinde. Batıdaki sütunlu geçit (`Batı geçidi`) 7,9 m derin: iç duvarı oynatırsan `src/world/ic/uc-kuzey.js` içindeki `GECIT`'i de değiştir, Şok Market ile Akbank ona göre durur. Duvarın dibindeki cam zemin `src/world/cam-zemin.js`, pergola `universite-merkezi` dosyasındadır.
- **`fens`:** kuzey ve batı revağının altından yürünür, çizgisi `Carpisma` nesnesinde. Taş zemini `src/world/ground.js` içindeki `TAS` listesinden, kuzeyindeki düzlük ve revağın içindeki merdiven haritadan gelir (`tools/build-map.py`, `fensKot`): ikisi birlikte düzeltilir. Yaya tarifinin köşe girişlerinden geçen iki noktası `public/m/yaya.z` içindedir. Kapının yeri ve içerisi `src/world/ic/fens.js` içindedir; kapı kuzey cephesinde, köşeden 33,2 m içeride, iki ayağın ortasında durmalı.
- **`catili-yol-…` (beşi):** aynı parçalardan kurulur. Kolonlar `M_kolon` ile başlayan nesnelerdir: çarpışma yerleri ve zemin kotu onlardan okunur, kolon taşınınca oyunda da taşınır. Altındaki taş zemin `src/world/ground.js` içindeki `TAS` listesinden gelir, altına sokak lambası konmaz. Çatının alt yüzü `DC_Cam_cati_alt`: oyunda ışık geçiriyormuş gibi açık renk durur. İki ucu komşu binaların giriş açıklığına oturur, bina oynarsa bakılır.
- **`spor-merkezi`:** ön revağın altından yürünür, ayakların çizgisi `Carpisma` nesnesinde. Alttaki camlar, kapı ve göl tarafındaki pencerelerin içi `src/world/ic/spor-merkezi.js` içindedir; `R.pen` listesi dosyadaki pencere boşluklarıyla aynı yerde olmalı. Yaya tarifinin kapı önündeki üç noktası `public/m/yaya.z` içinde, çevresindeki zemin haritadadır (`sporKot`).
- **`gozlem-kulesi`:** ayakların arasına girilir, çizgisi `Carpisma` nesnesinde. Balkonun kotu, korkuluğunun ve kubbenin çarpışması `src/world/landmarks.js` (`rotunda`), balkona çıkıp inme `src/world/spots.js` içindedir. Saçak ya da kubbe değişirse ikisi de düzeltilir.
- **`isletme-merkezi`, `teknik-bina`:** avludaki eşya, çerçeve ve paletler `Avlu` nesnesinde, tabandan taşabilsin diye gövdeden ayrı. Çizgileri `Carpisma` nesnesinde. Avlu 15,8 m'de düzdür (`tools/build-map.py`, `isletmeKot`); park yeri çizilmeyen bölüm aynı dosyadaki `SERVIS` listesidir. Avluya yeni engel konursa `public/m/yaya.z` içindeki çizgilere de bakılır, `npm test` söyler.
- **`sucool`:** basılan yüzeyleri (basamak, rampa, sahanlık, ahşap teras) ve tabelaları `src/world/kiosks.js` içindeki `sucoolCevre` koyar, teras masaları `src/world/spots.js` içindedir. Terasın altındaki düz zemin haritadan gelir (`tools/build-map.py`, `sucoolKot`). Ölçü değişirse üçüne birlikte bakılır.
- **`susam`:** batıdaki üç büyük camı, kapıyı ve içerisini `src/world/ic/susam.js` çizer; dosyada yerleri boş durur. Camların yeri oradaki `CAM` listesiyle aynı kalmalı.
- **`fass`:** kuzey ve batı revağının ve üç köşe girişinin altından yürünür, çizgisi `Carpisma` nesnesinde. Taş zemini `src/world/ground.js` içindeki `TAS` listesinden, çevresindeki düzlükler ve revağın içindeki merdiven haritadan gelir (`tools/build-map.py`, `fassKot`): ikisi birlikte düzeltilir. Yaya tarifinin revaktan geçen beş noktası `public/m/yaya.z` içindedir. FENS'ten gelen çatılı yol (`catili-yol-fass-fens`) kuzeydoğu girişiyle aynı düzlükte durur, biri oynarsa öbürüne de bakılır.
- **`fman`:** iç katları `src/world/ic/fman.js` örer ve kotları mutlaktır: kat, kapı ve pencere kotu değişmez. `Carpisma` nesnesinin ilk halkası oyunda kullanılmaz (duvarları o dosya örer), öbür halkalar revak ayaklarıdır. Güney ve batıda orta katın çelik çerçevesi (`Orta kat çeliği`) içerideki birinci kat pencerelerinin 3 m önünde durur; arkası içeriden göründüğü için kapalıdır.
- **`coffy`:** gövde, harfler ve raf Blender'dan gelir. Işık, "COFFY" yazısı, ekran, çalışan, satış yeri, rafın ve bankların çarpışması `src/world/spots.js` içindedir. Büfenin yeri değişirse `src/world/kiosks.js` (`COFFY`), `tools/build-map.py` ve `.blend` birlikte değişir; ilk ikisini `npm test` karşılaştırır.
- **`ana-giris-3`:** ziyaretçi girişindeki üç mavi tabela ve bank `src/world/spots.js` içindedir. Duvardaki SABANCI ve ÜNİVERSİTESİ harfleri Blender'dadır. Kapıdaki kollu bariyer ve görevliler de oyundadır, kulübe taşınırsa birlikte değişir.
- **`shuttle-alani-barakalari` (Hangar):** Muzikus ve dans stüdyosu içindedir (`src/world/ic/hangar-muzikus.js`, `hangar-dans.js`). Kapıları güney ve batı duvarında oyun açar, o iki yere pencere ve direk konmaz. Stüdyonun tavanı 3,3 m, saçak ondan aşağı inmez. Saçak direkleri `Carpisma` nesnesinde.
- **`shuttle-alani-barakalari-3`:** önü açıktır, içine yürünür; üç duvarın çizgisi `Carpisma` nesnesinde. Zemini `src/world/ground.js` (`TAS`) serer.
- **Haritada olmayan yapılar** (`osm_id` eksi sayı: `konteynerler`, `barakalar-toprak-yol-1` gibi): komut bunları yeni yapı olarak ekler, harita dosyası değişmez. Çarpışması `Carpisma` halkalarından gelir. İçinde ağaç kalıyorsa yeri `src/world/trees.js` içindeki `BOS` listesine yazılır.
- **Bu yolla aktarılmayanlar:** `buyuk-merdiven` harita dosyasından gelir, `shuttle-alani-barakalari-2` (araba yıkama) oyunda ayrı çizilir. Komut bunu söyleyip durur.

## Ne kadar ayrıntı

Önce uzaktan belli olan şekil, sonra göz hizasındaki ayrıntı. Oyuncunun göremediği yere, çatı arkasına ya da pencerenin içine ayrıntı konmaz. Tekrarlanan her şey ortak parçadır.

**Üçgen sınırı.** Sayılan, `npm run bina` komutunun yazdığı oyundaki üçgendir; Blender'daki sayı bunun 2-4 katı olabilir, çünkü pencereyi oyun kendi çizer.

| Yapı | En çok (oyunda) | Bugün |
|---|---|---|
| Büfe, kulübe, baraka, çatılı yol | 1.500 | 60-1.400 |
| Yurt, lojman, kreş, tenis kortu gibi orta boy | 6.000 | 400-5.600 |
| Büyük bina: FASS, FENS, FMAN, SL, Üniversite Merkezi, Bilgi Merkezi, Rektörlük, Sunum, Gösteri ve Spor Merkezi | 25.000 | 2.600-19.600 |

Dayanağı (N2, MacBook Air M2, "Hızlı"): ekrana giren her 100 bin üçgen kareyi 0,1-0,2 ms uzatıyor. Bütün binalar sınıra kadar dolsa toplam 220 binden 500 bine çıkar, kare en çok yarım milisaniye uzar. Telefonda ölçülmedi: orada yavaşlık görülürse sınır iner.

**Süre.** Coffy, Claude ile bir saatten az sürdü; yarısı fotoğraf bulmaya ve yerini çıkarmaya gitti. Tabanı da yanlış olduğu için harita işi içeriyordu. Pencereli, çok cepheli bir bina için ölçü sayılmaz.

## Dosyalar

Üçgen sayıları Blender'daki hâlidir.

| Görev | Dosya | Bugünkü üçgen |
|---|---|---|
| N2 [#65](https://github.com/kutluhangok/sabanci-race/issues/65) | `coffy` | 679 |
| N3 [#70](https://github.com/kutluhangok/sabanci-race/issues/70) | `bilgi-merkezi` | 13.474 |
| N4 [#71](https://github.com/kutluhangok/sabanci-race/issues/71) | `universite-merkezi`, `universite-merkezi-2`, `buyuk-merdiven` | 13.140, 8.820, 300 |
| N5 [#72](https://github.com/kutluhangok/sabanci-race/issues/72) | `fens` | 36.040 |
| N6 [#73](https://github.com/kutluhangok/sabanci-race/issues/73) | `fass` | 38.800 |
| N7 [#74](https://github.com/kutluhangok/sabanci-race/issues/74) | `fman` | 42.500 |
| N8 [#75](https://github.com/kutluhangok/sabanci-race/issues/75) | `ana-giris`, `ana-giris-2`, `ana-giris-3` | 786, 2.215, 2.162 |
| N9 [#76](https://github.com/kutluhangok/sabanci-race/issues/76) | `yurt-b2`, `yurt-b12`, `yurt-b5`, `yurt-f`, `yurt-g` | 4.091, 4.028, 1.925, 2.982, 3.054 |
| N10 [#77](https://github.com/kutluhangok/sabanci-race/issues/77) | `sl` | 9.285 |
| N11 [#78](https://github.com/kutluhangok/sabanci-race/issues/78) | `rektorluk` | 6.748 |
| N12 [#79](https://github.com/kutluhangok/sabanci-race/issues/79) | `sunum` | 10.088 |
| N13 [#80](https://github.com/kutluhangok/sabanci-race/issues/80) | `sabanci-gosteri-merkezi` | 8.044 |
| N14 [#81](https://github.com/kutluhangok/sabanci-race/issues/81) | `spor-merkezi`, `kapali-tenis-kortu` | 10.346, 392 |
| N15 [#82](https://github.com/kutluhangok/sabanci-race/issues/82) | `catili-yol-fass-fens`, `catili-yol-fens-universite-merkezi`, `catili-yol-fman-sinema`, `catili-yol-rektorluk-sl`, `catili-yol-sl-fman` | 1.450, 1.214, 1.214, 1.446, 1.450 |
| N16 [#83](https://github.com/kutluhangok/sabanci-race/issues/83) | `yurt-a1`, `yurt-a2`, `yurt-a3`, `yurt-a4`, `yurt-a5`, `yurt-a6` | 3.800, 3.800, 3.752, 3.800, 3.826, 3.800 |
| N17 [#84](https://github.com/kutluhangok/sabanci-race/issues/84) | `yurt-b1`, `yurt-b6`, `yurt-b7`, `yurt-b8`, `yurt-b9`, `yurt-b10`, `yurt-b11` | 4.363, 4.411, 4.395, 4.347, 4.393, 4.347, 4.411 |
| N18 [#85](https://github.com/kutluhangok/sabanci-race/issues/85) | `yurt-b3`, `yurt-b4` | 5.083, 4.161 |
| N19 [#86](https://github.com/kutluhangok/sabanci-race/issues/86) | `yurt-d1`, `yurt-d1-2` | 2.351, 3.053 |
| N20 [#87](https://github.com/kutluhangok/sabanci-race/issues/87) | `lojman-1`, `lojman-2`, `lojman-3`, `lojman-4`, `lojman-5`, `lojman-6` | 4.716, 4.704, 8.008, 8.054, 3.976, 3.982 |
| N21 [#88](https://github.com/kutluhangok/sabanci-race/issues/88) | `yurt-b13`, `lojman-h` | 3.838, 5.780 |
| N22 [#89](https://github.com/kutluhangok/sabanci-race/issues/89) | `fasshane` (teras), `sabanci-simit` | 1.274, 778 |
| N23 [#90](https://github.com/kutluhangok/sabanci-race/issues/90) | `d2-saglik-merkezi`, `kres`, `rektor-evi` | 2.538, 1.710, 2.798 |
| N24 [#91](https://github.com/kutluhangok/sabanci-race/issues/91) | `susam`, `sucool` | 2.200, 2.261 |
| N25 [#92](https://github.com/kutluhangok/sabanci-race/issues/92) | `isletme-merkezi`, `teknik-bina`, `machine-shop`, `marangozhane`, `gozlem-kulesi` | 6.139, 1.327, 948, 838, 2.760 |
| N26 [#93](https://github.com/kutluhangok/sabanci-race/issues/93) | `sera-ve-binasi`, `sera-ve-binasi-2`, `sera-ve-binasi-3`, `sera-ve-binasi-4`, `barakalar-toprak-yol-1`, `barakalar-toprak-yol-2`, `shuttle-alani-barakalari`, `shuttle-alani-barakalari-2`, `shuttle-alani-barakalari-3`, `shuttle-alani-barakalari-4`, `shuttle-alani-barakalari-5`, `konteynerler`, `kulube-dogu`, `kulube-guneydogu`, `kulube-machine-shop-kuzeyi`, `kulube-tenis-kortu-dogusu`, `kuzeybati-kapi-barakasi-1`, `kuzeybati-kapi-barakasi-2`, `aritma-tesisi` | 334, 670, 554, 580, 650, 260, 1.100, 1.124, 326, 838, 776, 528, 96, 784, 324, 204, 1.634, 920, 1.179 |
