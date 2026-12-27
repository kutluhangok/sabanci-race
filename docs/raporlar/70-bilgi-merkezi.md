# Bilgi Merkezi (#70)

## Fotoğrafla karşılaştırma

Solda eski hâli, sağda yenisi; sıra tablodaki gibi. Bağlantılar her karenin çekildiği noktayı ve yönü Street View'da açar. Fotoğraflar Google'ın olduğu için depoya ve PR'a konmadı.

![Beş yönden eski ve yeni hâli](70-bilgi-merkezi.webp)

| Yön | Street View | Eskiden oyunda | Şimdi |
|---|---|---|---|
| Kuzeydoğu, giriş | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.890363,29.377593&heading=236&pitch=5&fov=90) | Revak yok, Coffy duvarın önünde | İki gözlü açık revak, Coffy içinde; giriş saçağı makaslı |
| Doğu | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.890076,29.377715&heading=250&pitch=8&fov=90) | Penceresiz düz duvar | Dört göz, üstte dörderli dar pencere ve güneşlik |
| Güney | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.889530,29.377296&heading=340&pitch=6&fov=90) | Kapı 15 m batıda, çerçeve yok | Sekiz göz, yükleme kapısı yerinde, ucunda serbest çerçeve |
| Güneybatı, göl | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.889975,29.376701&heading=55&pitch=8&fov=90) | Beş düz parçalı cam, güneşlik yok | 13 bölmeli cam, üç sıra çelik güneşlik, iki yanında çizgili taş |
| Kuzeybatı | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.890653,29.376653&heading=140&pitch=5&fov=90) | Seyrek taş çizgi | Yayın sağır taş ucu ve iki gözlü batı kanadı |

## Ölçüler

Beş Street View noktasından kerteriz alındı, binanın haritadaki tabanıyla birlikte çözüldü. Yerinde ölçülmedi.

- Kuzey yayı: yarıçap 37,3 m, 65,7 m boyunca yedi göz, göz 8,2 m. Haritadaki tabandan en çok 20 cm sapıyor.
- Göl yüzü: yarıçap 20,3 m. Taş çizgilerin aralığı 98 cm. Parapet 25,6 m (eskiden 24,5).
- Kubbenin merkezi yayın merkeziyle aynı, uydu görüntüsüyle de tutuyor.

## Harita

Coffy'de ([65-coffy.md](65-coffy.md)) kullanılan yol: aynı bilgisayarda önce ve sonra üretildi, fark depodaki haritaya işlendi.

- `campus.json` 99. bina (Coffy), bir kaldırım parçası, `sU` 163 ve `cls` 16 nokta, `splat.png` 245 piksel. Hepsi x -96..-89,5, y -138..-121 içinde. Arazi yüksekliği ve yollar aynı.
- `yemek.z` ile `guney.z`'nin içeriği değişmedi, eski hâlleri bırakıldı.
- `yaya.z`: 4,6 m'lik yaya yolunun tarifi yeni çerçevenin ayağından geçiyordu. İki nokta eklendi, çerçevenin boşluğundan geçiyor. `npm test` bütün serbest ayakları tarife karşı denetliyor. Yolun çizimi aynı: ayak kaldırımın üstünde duruyor.

## Yolda düzeltilenler

- Güney kapısının ağzını içeriden bir pencere çerçevesi kapatıyordu; kapıya rastlayan iç pencere artık çizilmiyor.
- İçerideki duvar, dışarıdaki pencerelerin arkasına alındı.

## Denenen

| | Sonuç |
|---|---|
| Büfeye 8 yönden yürüme | İçine girilmiyor, önünden geçiliyor |
| Revak | Önünden girilip girişe kadar yürünüyor, arka duvardan salona geçilmiyor |
| İki kapı | Yaya ve arabayla içeri ve dışarı geçiliyor |
| Serbest çerçeve | Boşluğundan geçiliyor, ayağından geçilmiyor |
| Yaya tarifi | Kütüphane çevresinde altı güzergâh baştan sona takılmadan yüründü |
| Satış yeri | Klavyeyle ve `?mobil`'de dokunarak büfeye yürünüp menü açıldı, beş ürün duruyor |
| Görüntü | Gündüz ve gece, uzaktan ve kuşbakışı |
| Oyundaki üçgen | 10.970 (eskiden 8.931, sınır 25.000), büfe 677 |

Yürüme denemeleri `?mobil` ile de yapıldı, sonuç aynı. Yürüyüş ve sürüş, oyunun kendi hareket kodunu adım adım çalıştıran betikle denendi.

Kare süresi, "Hızlı" ayar, MacBook Air M2, 1088x538, iki tur:

| | Önce | Sonra |
|---|---|---|
| 14 m'den | 4,22 ve 4,27 ms | 4,10 ve 4,18 ms |
| 25 m'den | 3,78 ve 3,79 ms | 3,75 ve 3,88 ms |

## Gerçeğinden farklı kalanlar

- Güneyde ve batıda alt pencereler basık: oyunun zemini orada gerçeğinden yüksek.
- Doğudaki çiçeklik teras yok, aynı nedenle.

## Denenmeyen

Gerçek telefon, Windows ve Linux, dosyayı Blender 5.2 ile açmak.
