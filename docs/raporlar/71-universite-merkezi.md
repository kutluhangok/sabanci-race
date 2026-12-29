# Üniversite Merkezi: yemekhane, merdivenler ve zemin (#71)

## 1. adım: iki bina arasındaki dış merdiven ve üst meydan

Solda eski, sağda yeni. Yukarıdan aşağı: batı meydanından, merdivenin üstünden, doğudan, kuşbakışı.

![Önce ve sonra](71-universite-merkezi.webp)

| Yön | Street View |
|---|---|
| Batı meydanından | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.891651,29.3795004&heading=118&pitch=1&fov=90) |
| Merdivenin üstünden | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8916637,29.3797916&heading=262&pitch=-20&fov=90) |
| Doğudan | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8916909,29.3803584&heading=234&pitch=3&fov=60) |

### Ölçüler

Yerinde ölçülmedi, Street View'dan çıkarıldı.

- **Yükseklik:** fotoğrafta 28 basamak sayıldı, 16 cm'den 4,5 m. Fotoğraf adreslerindeki yükseklik altta 159-160, üstte 164 m. Oyunda 28,2'den 32,35'e, 26 basamak: üst kot, haritanın doğudaki kotuyla (32,2-32,4) aynı düzlükte.
- **Yer:** alt kenar x 101, üst kenar x 111-112. Üstten altıncı basamağın altında sahanlık var.

### Harita

- `umKot` (`tools/build-map.py`) araziyi ve basamakları kurar. 419 hücre değişti, en çok 3,06 m. Yarış rotaları, yollar ve `splat.png` aynı.
- `map.bin` içinde ayrıca 332 bayt üçgen sırası farkı var, bu bilgisayardaki üreticiden geliyor; yükseklikler aynı.
- `yaya.z` elle değişti: kapanan kuzey kapısına giden parça çıktı, ana kapıdan salona iki parça eklendi. `map rnd/yol_aktar.py` yeniden çalıştırılırsa bu fark yinelenmeli.

### Denenen

- Merdiven yukarı, aşağı ve yandan; üst meydan doğuya kadar; ana kapıdan içeri: adım adım yürütüldü, takılan yok. Kapalı yerden geçilmiyor.
- Yaya tarifi dört yerden yemekhanenin ana kapısına çıkıyor.
- Kuzey koridoruna içeriden bakıldı: arazi ve basamak görünmüyor.

### Kalan

- Kuzey cephesinin pencereleri eski kota göre, bir kısmı üst meydanın altında. Yemekhane adımında düzelecek.
- Korkuluklar, pergola ve üst kat girişi yok. Aynı adımda gelecek.
- Dış merdiven dokunmatikte, gece ve iki kişilik odada denenmedi.

## 2. adım: çimdeki renkli merdiven

Solda eski, sağda yeni; üstte [alttan](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8912249,29.3791688&heading=75&pitch=-3&fov=80), altta yandan.

![Önce ve sonra](71-renkli-merdiven.webp)

- `src/world/renkli.js` çizer. Çizgisi haritadan gelir: `campus.json` "stair" listesinde `r:1`. Arazi ve yol değişmedi.
- **30 basamak** (eskiden 23), her biri 12,4 cm. Fotoğraftan sayıldı.
- **Renkler** alttan üste ikişer basamak: sarı, turuncu, kırmızı, mor, mavi, yeşil; en üst ikisi kırmızı. Sıra 2014 Street View'dan, üst basamaklar yeni fotoğraflarla aynı.
- Basamakların üstünde tuğla şerit, iki yanda beş parçalı beton duvar, gül ve çalılar, sağda küre lamba.

Denenen: yukarı, aşağı ve merdivenden ana kapıya yüründü; yan duvardan geçilmiyor. Gündüz, gece ve `?mobil` ile bakıldı. Kare süresi ölçülmedi.

Kalan: küre lamba gece yanmıyor (D4, #30). Alttaki yolun iki yanındaki ağaç sırası fotoğraftakinden seyrek.

## 3. adım: yemekhane binası

Solda eski, sağda yeni. Yukarıdan aşağı: ana giriş, arka cephe, güneybatı camları, tepeden.

![Önce ve sonra](71-yemekhane.webp)

- **Kubbe:** Geniş saçaklı, dört kademeli çatı; altında bant pencere, tepede direk. Saçak ucu 39, tepe 46 m kotunda (eskiden 43,4).
- **Ana giriş:** İki saçak yerine dışa doğru yükselen tek saçak. Önünde iki ayak, iki yuvarlak sütun ve yazılı parapet. Kapı cephenin ortasında, eskiden 3 m kuzeydeydi.
- **Camlar:** Batıda 35,3 m kotuna kadar çıkıyor (eskiden 34). Kuzeydekiler üst meydanın üstünde, artık gömülü değil.
- **Arka cephe:** Üst meydana ve doğuya bakan kapılar kapalı görünüyor. Doğudaki kapının yanında tente, iki masa var.
- **Dış merdiven:** İki korkuluk, üstünde iki binaya bağlı pergola.
- **İçerisi:** Salonun kuzey camları meydan kotundan başlıyor. Salonun geri kalanı M4'ün.
- **Yaya GPS'i:** Ana kapının yeni yerine ve korkulukların dışına alındı (`public/m/yaya.z`, elle).

Ölçüler Street View karelerinden hesaplandı, yerinde ölçülmedi. Bina oyunda 10.220 üçgen (eskiden 10.572, sınır 25.000).

`.blend` içindeki "Zemin (dokunma)" hâlâ eski araziyi gösteriyor.

## 4. adım: zemin ve salonun içi

Solda önce, sağda sonra: batı meydanı, merdivenin dibi, merdivenin başı, tenteli köşe. En altta salonun yeni hâli.

![Önce ve sonra](71-zemin-salon.webp)

- **Batı meydanı** merdivenin ilk basamağına kadar tek düz yüzey (28,2). Dalga üç yerden geliyordu: yükseklik verisi, eski yamanın dar kenarı ve 2 m'lik ızgarada meydana taşan yokuş. `npm test` artık buna da bakıyor.
- **Merdivenin başı:** 2 m'lik ızgara keskin kenar yapamadığı için bir taş hâlâ gerekiyor. Artık meydanın kendi desenini alıyor, kiremit şerit kesilmiyor (`stair` içinde `"d":2`, `duzTas`).
- **Tenteli köşe** meydanla aynı kotta (32,35). İki kapı, üstteki pencere, tente ve masalar yükseldi. Soldaki kapının boyu 2,45 metreden 2,1'e, üstündeki pencere 1,1 metreden 0,7'ye indi: saçakla arasına ancak böyle sığıyor.
- **Salonun batısı:** 12 m'lik koridor kalktı, salon üç batı cephesine kadar açık. Pencereler dıştakilerle aynı yerde, kolonlar serbest duruyor, cam kenarında yedi masa var.
- **Güney camları** kapandı. Güney kanadın içi ve gökyüzü görünmüyor.

Denenen: 15 yürüyüş (merdiven iki yönde ve kenarından, tenteli köşe, Starbucks, ana kapıdan camlara ve bankoya, duvarlardan geçilmediği). Gündüz ve gece bakıldı.

Salondaki yeni bölümün fotoğrafı yoktu; masaların yeri tahmin.

## 5. adım: ikinci bina ve cam zemin

Solda önce, sağda sonra: doğudan, pergolanın altı, batı meydanı. En altta gece.

![Önce ve sonra](71-ikinci-bina.webp)

| Yön | Street View |
|---|---|
| Doğudan | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8916909,29.3803584&heading=290&pitch=3&fov=80) |
| Pergolanın altı | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8917500,29.3799500&heading=290&pitch=-10&fov=90) |
| Batı meydanından | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8918500,29.3793500&heading=100&pitch=3&fov=80) |

- **Taş duvar:** 55,7 m uzunluğunda, 1 m kalın, üstü 41,9 kotunda (meydandan 9,6 m). Eskiden binanın düz sıvalı cephesiydi ve 35,8'de bitiyordu. İki geçidi var; doğudakinin altından yürünür, batıdakinin arkası tuğla duvar.
- **Gömülü kapı** binanın doğu cephesinde meydan kotuna çıktı, yanına üç cam bölme geldi. Basamakların içine giren öbür kapı pergolanın altına, gerçekteki yerine taşındı.
- **Batıdaki kemer** (x 73-86) kalktı: uyduda orada duvar yok, geçit duvarın kendi içinde.
- **Cam zemin:** merdivenin başından mazgala kadar cam tuğla. Gece alttan hafif ışık verir; geceleri gerçekte yanıp yanmadığı bilinmiyor.

Ölçüler iki Street View noktası ve uydudan çıkarıldı, birbirini 1 metre içinde tutuyor. Yerinde ölçülmedi. Bina oyunda 5.023 üçgen (eskiden 1.675, sınır 25.000).

Denenen: 15 yürüyüş (doğu geçidinden iki yönde, duvarın ucundan, haritadaki yaya yolundan, cam zeminden, duvar dibinden merdivene, binanın kapısından içeri; taş duvardan, dış ayaktan ve kapalı kapılardan geçilmediği). Gündüz ve gece bakıldı.

Kalan: binanın batı cephesi (gerçekte çizgili taş ayaklı revak) ve çatısı (gerçekte yaklaşık 38,4, oyunda 35,8). Doğu cephesinin önü gerçekte düz, oyunda kuzeye 2 m iniyor.

## 6. adım: güney kanat

En üstte otopark cephesinin yeni hâli. Ortada solda önce, sağda sonra: batı, doğu. En altta gece ve revakın içi.

![Güney kanat](71-guney-kanat.webp)

| Yön | Street View |
|---|---|
| Otopark | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.890464,29.380045&heading=0&pitch=6&fov=40) |
| Otopark, yakından | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.890650,29.380150&heading=0&pitch=10&fov=90) |
| Batı | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.890750,29.379650&heading=60&pitch=8&fov=90) |
| Güneybatıdan | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.890600,29.379900&heading=0&pitch=5&fov=60) |
| Doğu (ağaçların arkasında) | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.890959,29.380750&heading=270&pitch=5&fov=90) |

- **Batı revakı:** çizgili taş ayaklar, yanlarında tuğla, üstünde kirişe doğru genişleyen çelik destek. Kuzey meydandan otoparka kadar altından yürünür.
- **Otopark cephesi:** çizgili taş duvar, dik tuğla şeritler, panjurlu cam, yükleme platformu, iki kapı, kırmızı brandalı bölme.
- **Camlı kule** revakın üstünde, çatıda.
- **Güney duvarı 3,2 m içeri alındı.** Uydu ve iki Street View noktası, duvarın haritadaki çizgiden yaklaşık 6 m içeride olduğunu gösteriyor. Haritadaki taban değişmedi, aradaki yeri platform ve taş yol doldurdu.
- **Doğu ve kuzeydoğu:** Street View'da ağaçların arkasında, yalnız çizgili taş ve tuğla sütun seçiliyor. Camların yeri tahmin.

Güney cephesinin ölçüleri iki noktadan ayrı ayrı çıkarıldı, yatayda çoğu 40 cm içinde tutuyor. Yükseklik gerçekte yaklaşık 9,5 m; binanın geri kalanıyla aynı hizada dursun diye oyundaki 7 metreye sığdırıldı. Bina oyunda 8.839 üçgen (eskiden 10.220).

Denenen: 23 yürüyüş (revak iki yönde ve dört gözünden, çatılı yoldan, Öğrenci Birliği'nin kapısı, köşeler; ayaklardan, duvarlardan, platformdan ve kapalı kapılardan geçilmediği). Gündüz ve gece bakıldı.

## 7. adım: taş duvarın batı boşluğu ve arkasındaki geçit (#227)

Solda önce, sağda sonra. Yukarıdan aşağı: meydandan boşluğa bakış, batı yüzü, otopark köşesi, geçidin içi, yukarıdan.

![Önce ve sonra](71-bati-gecidi.webp)

| Yön | Street View |
|---|---|
| Boşluktan içeri | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8915500,29.3795500&heading=350&pitch=3&fov=45) |
| Batı yüzü ve duvarın ucu | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8918500,29.3793500&heading=40&pitch=8&fov=80) |
| Otopark köşesi | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8922443,29.3793809&heading=150&pitch=4&fov=35) |

- **Boşluk** zemine kadar açık, arkasındaki tuğla dolgu kalktı. 3,3 m batıya kaydı ve duvarın batı ucu 3,4 m uzadı: uyduda boşluk geçidin tam karşısında. Doğudaki geçit aynı.
- **Binanın batı yüzü 7,9 m geri çekildi.** Yerinde meydandan otoparka kadar altından yürünen sütunlu geçit var: çizgili taş ayaklar, arkalarında tuğla, üstte genişleyen çelik kollar. İç duvar tuğla; altta cam, beyaz levha, üst kat camı.
- **Şok Market, Akbank ve koridor** iç duvarla birlikte içeri girdi. Kapı fotoğraftaki gibi üçüncü gözde. Şok Market kapıya 3,5 m yaklaştı, koridorun o ucu kısaldı.
- **Zemin:** geçidin altı taş, enine düz; kuzeyden güneye 1 m yükselir.
- **Yaya GPS'i** geçitten ve boşluktan da geçiyor (`public/m/yaya.z`, elle).

Üç Street View karesi ve uydu birlikte çözüldü, yerinde ölçülmedi. İç duvarın derinliği karelere göre 6,9-7,9 m arasında çıkıyor; köşede eskiden çizilmiş 7,9 korundu. Üst kat camlarının bölmeleri tahmin.

Denenen: 23 yürüyüş (boşluktan otoparka iki yönde, üç gözden, büfenin arkasından, kapıdan koridora, Şok Market ve Akbank'a, doğu geçidinden; ayaklardan, camlardan ve duvardan geçilmediği). Dört yaya tarifi geçitten geçiyor. Gündüz ve gece bakıldı. Bina oyunda 6.365 üçgen (eskiden 5.023).

Denenmeyen: içerideki alışveriş ve kuryelik, gerçek telefon, kare süresi.

## Kalan

- `universite-merkezi-2`: çatı yüksekliği (gerçekte yaklaşık 38,4, oyunda 35,8).
- "YEMEKHANE" yazısı gerçek binada yok, oyunda bulunabilsin diye duruyor. Kalıp kalmayacağı Batu'ya soruldu.
