# Boyanmış dokular ve gökyüzü (#115)

Fotoğraf dokuların ve iki göğün yerine boyanmış hâlleri geldi. Solda önce, sağda sonra:

![Önce ve sonra](115-boyanmis-dokular.webp)

## İndirme

| | Önce | Sonra |
|---|---|---|
| Dokular ve gündüz göğü, Yüksek | 46,1 MB | 4,1 MB |
| Açılışta inen her şey, Dengeli (`?dev&perf`) | 42,2 MB | 12,4 MB |

## Kare süresi

1484x805, GTX 1050 Ti, `?dev&perf`, ms/kare, en düşük süre. Çizim sayısı aynı. Fark ölçüm gürültüsünün içinde: aynı sahnenin iki ölçümü arasında 1-4 ms oynuyor.

| Dengeli | Önce | Sonra |
|---|---|---|
| Yarış | 11,7 | 7,7 |
| Orman | 9,1 | 9,1 |
| Göl | 13,1 | 9,3 |
| Festival | 13,7 | 15,5 |

## Bilinmesi gerekenler

- Dokuların ortalama rengi eskisiyle aynı tutulur (`ORT`), gölgelendiriciler ona göre ayarlı. Gövdeler bilerek biraz açıldı.
- Çimin rengi `ground.js` ve `trees.js` içindeki aynı iki sayıdan gelir, birini değiştirince öbürünü de değiştir.
- Gök 8 bitlik resimdir; açılırken gürültü katılır, yoksa düz mavide bant görünür.
- Duvar dokuları oyun açıkken kalite değişince yenilenmez, eskiden de öyleydi.

Denenen: gündüz, gün batımı, gece, yağmur, üç kalite, oyun açıkken kalite değiştirme, `?mobil`. Denenmeyen: gerçek telefon, Intel ekran kartı.
