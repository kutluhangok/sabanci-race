# Suda düzlemsel yansıma

Dengeli ve Yüksek'te göl, gölet ve çeşme havuzu gerçek ayna görüntüsü alır. Ekranda olmayan ağaç, kule ve bulut da suda görünür. Solda önce, sağda sonra:

![Önce ve sonra](170-yansima.webp)

## Nasıl çalışır

- `src/goruntu/ayna.js`: sahne, su yüzeyine göre aynalanmış kameradan yarım boyda bir kez daha çizilir. Su malzemesi (`ground.js`, `aynada`) görüntüyü dalgaya göre kaydırarak okur. Yansıyanın sudan uzaklığı derinlikten bulunur: yakındaki korkuluk az, karşı kıyı çok dalgalanır.
- **Her karede tek su:** suların yüksekliği farklıdır, her biri ayrı çizim ister. Görüşte en çok yer kaplayan aynalanır (`sec`), öbürleri ekran uzayı yansımada kalır (`isik.js`).
- **Önü kapalı su çizim yaptırmaz:** ekran kartına suyun bir noktasının görünüp görünmediği sorulur. Bunun için su opakların en sonunda çizilir (`renderOrder` 1).
- **Dengeli'de iki karede bir yenilenir.** Ara karede eski görüntü, çizildiği kameranın matrisiyle okunduğu için duran şeyler kaymaz. 2 derecelik dönüşte ekranın alt yarısında piksellerin %0,27'si belirgin fark etti.
- **Yumuşak okunur:** görüntü 1,5 kademe küçük kopyasından, dikeyde üç noktadan okunur. Keskin okununca yarım boydaki yapraklar kamera yürürken kıpırdıyordu (aşağıda).
- **Suda görünmeyenler:** yol, kaldırım, saha (ayna kamerası düz yere alttan bakar), çim, çizgi, çit, duman taneleri ve uzaktaki küçük parçalar. Yeni bir ince ya da düz malzeme eklersen `YOK` listesine bak.
- **Gölge** aynada yeniden hesaplanmaz.
- "Hızlı", telefon ve "Işık efektleri" kapalıyken hiç çalışmaz, bellek de ayırmaz.

## Başka yollar

- **Ekran uzayı yansımayı iyileştirmek:** ekranın dışını yine getirmez.
- **Küp yansıma (arabadaki):** tek noktadan çekilir, geniş suda görüntü yanlış yere düşer.

## Kıpırtı

Keskin okunan ilk hâlde kamera hareket edince su kıpırdıyordu. Kamera yavaşça ilerleyip dönerken, parlaklığı komşu iki karenin ortasından 10 birimden (255 üzerinden) çok sapan su pikselleri, Dengeli:

| Okuma | Uzak su | Orta | Yakın |
|---|---|---|---|
| Keskin (ilk hâl) | %5,0 | %1,3 | %2,2 |
| 1,5 kademe yumuşak | %1,7 | %0,7 | %1,3 |
| 1 kademe, dikeyde üç nokta | %1,6 | %0,5 | %1,0 |
| **1,5 kademe, dikeyde üç nokta** | **%0,7** | **%0,2** | **%0,6** |

Ayna yerine düz renk konunca sapma sıfır, yani kıpırtının tamamı aynadandı. Her karede yenilemek, dalgayı kapatmak ve derinliği sabitlemek azaltmadı. Yeni okumanın hıza ölçülebilir etkisi yok: iki noktada, iki kalitede keskin okumayla fark -0,5 ile +0,2 ms arası.

Üstteki görselin sağ yanı ilk, keskin hâldir; şimdiki yansıma biraz daha yumuşak.

## Hız

Apple M1 Pro, 1390x688 (Dengeli), 2022x1000 (Yüksek), ms/kare. Aynı sayfada ayna kapalı ve açık dönüşümlü, altı ölçümün en düşüğü.

| | Dengeli kapalı | açık | Yüksek kapalı | açık |
|---|---|---|---|---|
| Göl, iskele başı | 5,7 | 7,5 | 11,1 | 15,4 |
| Göl, jetski iskelesi | 5,8 | 6,6 | 11,0 | 13,0 |
| Göl, tepeden | 7,0 | 7,2 | 10,7 | 13,7 |
| Yarış başlangıcı | 5,9 | 6,1 | 9,3 | 9,4 |
| Festival | 7,5 | 6,8 | 12,3 | 12,2 |

Bilgisayar başka işlerle de meşguldü: 1 ms'nin altındaki fark oynaklık sayılmalı, orman ölçümü bu yüzden tabloda yok. "Kapalı" ekran uzayı yansımalı hâldir. İlk deneme (eleme yok, her karede çizim) Dengeli'de göle 4,2 ms ekliyordu. Yük çözünürlükten değil çizim sayısından gelir.

## Denenen

- Gündüz, gün batımı, gece, yağmur; büyük göl, ikinci göl, gölet, iç bahçe havuzu, çeşme; jetski.
- Kalite değiştirme, "Işık efektleri"ni kapatıp açma, çözünürlük değişimi.
- `tools/test-ayna.mjs`: su seçimi ve ayna kamerası.

**Denenmeyen:** tümleşik Intel ekran kartı, Windows, Safari ve Firefox, gerçek telefon, uzun süreli canlı oynama.
