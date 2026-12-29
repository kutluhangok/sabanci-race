# Köşe gölgesi, serin gölge ve ortak renk (D7, #129)

![Dört hava, iki yer: solda önce, sağda sonra](129-isik.webp)

Satırlar gündüz, gün batımı, gece, yağmur. Sütunlar Tosun Terzioğlu Bahçesi önce ve sonra, FMAN'ın kapısı önce ve sonra. Dengeli kalite.

## Ne değişti

- **Köşe gölgesi:** duvar dibi, saçak altı, araba, ağaç ve çiçek altı koyulaşır. Yalnız Dengeli ve Yüksek'te; "Işık efektleri" ayarı kapatır. Gece ve yağmurda yarı güçte.
- **Serin gölge:** güneş almayan yer griye değil maviye döner. Araba yansımaları değişmez, bina içlerine etkisi çok az.
- **Ortak renk:** çiğ renkler yumuşar, çim ve yaprak zümrüt yeşilinden GDD'deki sarımsı yeşile kayar. Hızlı ve telefon dahil hepsinde. Tabela ve koltuk gibi mavimsi yeşiller olduğu gibi kalır.

## Palete uzaklık

Beş dış görünümün bütün pikselleri. Uzaklık, ekrandaki rengin GDD paletindeki en yakın renge farkı (Lab, parlaklık hariç; küçük olan iyi).

| | Uzaklık önce | sonra | Yeşilin ton açısı önce | sonra (palet 120) | Ortalama parlaklık önce | sonra |
|---|---|---|---|---|---|---|
| Gündüz | 4,8 | 4,6 | 125 | 120 | 54,3 | 53,6 |
| Gün batımı | 4,9 | 4,4 | 131 | 126 | 59,7 | 59,0 |
| Yağmur | 5,2 | 4,7 | 133 | 126 | 44,4 | 44,0 |
| Gece | 4,8 | 4,4 | 131 | 123 | 17,4 | 17,1 |

Gündüz çimin kendisi ayrı ölçülünce palete yaklaşmadı (5,0'dan 5,2'ye): tonu tuttu, doygunluğu azaldı. Telefon düzeninde de gündüz genel uzaklık 5,4'ten 5,8'e çıktı; akşam ve gece azaldı.

## Kare süresi

MacBook Air M2, 1280x633, `?dev&perf`'in dört yeri. Önceki ve yeni hâl aynı sayfada, sırası değiştirilerek ölçüldü; ortanca, ms.

| | Hızlı önce | sonra | Dengeli önce | sonra | Yüksek önce | sonra |
|---|---|---|---|---|---|---|
| Yarış | 3,9 | 3,9 | 5,8 | 6,0 | 7,7 | 8,0 |
| Orman | 4,1 | 4,1 | 5,9 | 6,2 | 7,9 | 8,3 |
| Göl | 4,2 | 4,2 | 6,4 | 6,5 | 8,5 | 8,9 |
| Festival | 6,4 | 6,4 | 8,6 | 8,8 | 11,4 | 11,8 |

"Önce" sütununda gölge rengi de vardır: malzemede tek çarpma olduğu için ayrıca ölçülmedi.

Yürürken kareden kareye değişim köşe gölgesiyle artmadı (üç yerde 4,1 / 4,0 / 2,5; önce 4,1 / 4,0 / 2,5).

## Denenen

- Dört hava, üç kalite (görüntüler Dengeli'de), menü, karakter ekranı, gündüzden geceye geçiş, `?mobil`.
- Yemekhane, Starbucks, kütüphane: renkler korundu.

**Denenmeyen:** gerçek telefon, Safari ve Firefox, Windows. Batu'nun beğendiği deneme depoda olmadığı için onunla yan yana bakılamadı.
