# Ağaçlar (#116)

Her çiftte üstteki önce, alttaki sonra:

![Önce ve sonra](116-agaclar.webp)

## Kare süresi

1484x805, GTX 1050 Ti. İki sürüm aynı anda açık, sırayla ölçüldü (ms/kare, en düşük). "Önce" yeni dokulu, eski ağaçlı sürümdür.

| | Hızlı | Dengeli | Yüksek |
|---|---|---|---|
| Orman | 4,4 -> 4,5 | 6,2 -> 6,2 | 8,8 -> 9,4 |
| Yol | 4,8 -> 4,7 | 6,8 -> 6,5 | 9,3 -> 9,8 |
| Bina önü | 6,9 -> 7,0 | 10,3 -> 10,3 | 11,7 -> 12,3 |
| Yurtlar | 4,7 -> 4,6 | 7,0 -> 7,2 | 9,5 -> 9,8 |

Hızlı ve Dengeli'de fark yok. Yüksek'te bu ölçümde 0,3-0,7 ms yavaş; binalardaki gizleme eklenmeden önceki ölçümde aynı sahneler 0,3-2 ms hızlıydı, yani fark gürültüden ayırt edilemiyor. İndirme 1 MB arttı (yaprak örtüsü ve modeller).

## Bina arkası

| Bakış | Görüş açısındaki ağaç | Çizilmeyen |
|---|---|---|
| FASS'ın önü | 7243 | 5150 |
| Merkez | 3300 | 1122 |
| Yurtlar | 2514 | 2443 |
| Açık otopark | 2144 | 0 |

- 48 rastgele bakışta gizleme açık ve kapalı görüntü piksel piksel karşılaştırıldı, kamera 4 m kaymışken bile kaybolan ağaç yok.
- **Kare süresine etkisi ölçülemedi:** uzak ağaçlar zaten tek kart. Aynı sayfada açıp kapatınca fark iki yöne de oynuyor; o ölçüm sırasında bilgisayar meşguldü.

Denenen: üç kalite, gün batımı, gece, yağmur, `?mobil`, ağaç devirme, gölge. Denenmeyen: gerçek telefon, Intel ekran kartı.
