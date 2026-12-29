# İşletme Merkezi ve atölyeler (#92)

![Önce ve sonra](92-isletme-atolyeler.webp)

Solda önce, sağda sonra: kuşbakışı, servis avlusu, teknik bina, kuzey duvarı, Gözlem Kulesi, Marangozhane, Machine Shop.

## Gerçekte

| Yer | Street View | Ne görünüyor |
|---|---|---|
| İşletme Merkezi, güneybatı | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8883706,29.3795082&heading=45&pitch=3&fov=90) | Penceresi az, açık gri metal panel cephe; önünde düz otopark |
| Batı girişi | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8885024,29.3792931&heading=60&pitch=3&fov=90) | Camlı kapı, askılı ince saçak, kapıya çıkan rampa |
| Servis avlusu | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8882306,29.3804003&heading=20&pitch=8&fov=90) | Boru köprüsü, panjurlar, jeneratör kuleleri, mavi beyaz konteyner |
| Avlunun doğusu | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8883049,29.380829&heading=50&pitch=3&fov=90) | Soğutma üniteleri, arkasında yeşil şev |
| Teknik bina | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8883049,29.380829&heading=130&pitch=3&fov=90) | Yan yana iki gri metal depo, şerit pencere, köşede açık sundurma, önünde paletler |
| Kuzey duvarı | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8891547,29.3803282&heading=180&pitch=3&fov=90) | Çime gömülü, bordo bantlı beyaz taş duvar |
| Gözlem Kulesi, uzaktan | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8906643,29.3766894&heading=338&pitch=14&fov=25) | Sekizgen gövde, dört camlı yüz, geniş saçak, camlı kubbe |
| Gözlem Kulesi, dibi | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8915739,29.3762731&heading=180&pitch=25&fov=90) | Tuğla üstüne mavi ve gri desenli dört ayak, aralarında beyaz kolonlar |
| Marangozhane | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8946277,29.3730866&heading=20&pitch=5&fov=80) | Önü yeşil tel kapılı üç göz, yanları oluklu sac, tek eğimli çatı |
| Machine Shop | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8950205,29.3745528&heading=33&pitch=3&fov=30) | Ağaçların arkasında beyaz sac hal, alnında iki pencere |

## Yapılan

| Yapı | Oyundaki üçgen | Sınır |
|---|---|---|
| `isletme-merkezi` | 5.929 | 6.000 |
| `gozlem-kulesi` | 2.208 | 6.000 |
| `teknik-bina` | 1.087 | 1.500 |
| `marangozhane` | 838 | 1.500 |
| `machine-shop` | 740 | 1.500 |

- **İşletme Merkezi:** tuğla ve pencereli cephe yerine metal panel, panjur ve kapılar. Batıda camlı giriş ve yolun üstünden geçen çerçeve. Kuzeyde kademeli taş duvar. Çatıda güneş panelleri, dört beton baca, çanak antenler.
- **Avlu:** iki jeneratör kulesi, trafolar, konteyner, üç sıra soğutma ünitesi, güneş panelli gölgelik, yeşil çit.
- **Zemin:** avlu ve otopark 15,8 m'de düz. Eskiden batıdan doğuya 14,3 m'den 23,2 m'ye çıkıyordu. Kuzeyde çim duvara, doğuda şev yola yükseliyor (`tools/build-map.py`, `isletmeKot`).
- **Park yerleri:** servis bölümünde çizgi ve araç yok (`SERVIS`, `src/world/props.js`).
- **Gözlem Kulesi** artık Blender'dan geliyor. Balkona çıkıp inme duruyor, balkon 33 m yerine 27 m yukarıda. Kapının önündeki küçük pano kalktı.
- **Yaya çizgisi:** avlunun doğusundaki çizgi soğutma ünitelerinin güneyinden dolanıyor.

## Denenen

- 36 yürüyüş: batı girişi, çerçevenin altı, avlu, gölgelik, kuzey çimi, sundurma, beş yapının çevresi, kulenin dört açıklığı. Duvar, çit, direk, ünite ve ayakların içinden geçilmiyor.
- Kulenin balkonuna çıkıldı, korkuluğa ve kubbeye yüründü, aşağı inildi.
- Sekiz yaya tarifi baştan sona yüründü.
- Arabayla avlu turu (iki yön), çerçevenin altı (iki yön), batı yolundan giriş, araç kapısı.
- Gündüz, gece ve uzaktan görüntüler.

## Tahmin olanlar ve gerçeğinden farklı kalanlar

- Machine Shop'ın yola bakan yüzü, arkası ve kapıları görünmüyor, tahmin. Yüksekliği iki uzak kareden ölçüldü (saçak 7 m).
- 15,8 m ölçüm değil: kuzey yolunun oyundaki kotundan Street View'daki 5 m'lik fark düşüldü.
- Marangozhane'nin arkası görünmüyor. Önündeki geniş beton avlu ve batısındaki uzun baraka yok, yerlerinde çim var.
- Kulenin ayaklarındaki balıksırtı mozaik, iri baklavalarla anlatıldı.
