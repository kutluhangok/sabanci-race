# Ekonomi: denge tablosu, galeri, ödüller (#13, #20, #22)

Oyuncu yarışıp iş yaparak para kazanıyor, kilitli arabaları alıyor. Kalos'tan Şahmeran'a giden yol budur.

## Nerede ne var

- `src/denge.js`: bütün fiyat ve ödüller, tekrar payı. Sayı değişecekse yalnız burası.
- `src/parca.js`: garajdaki parça hangi arabada alınmış, yenisi kaça.
- `src/galeri.js`: araba kimde, satın alma, sıradaki hedef. `src/game/galeri.js`: menüdeki kilit, garajda araba değiştirme, yarış, ders ve madalya parası.
- `tools/denge.mjs`: aşağıdaki tabloları üretir (`node tools/denge.mjs`). `npm test` aynı hesabın makul aralıkta kaldığını dener.
- Kayıt: `arabalar`, `araba`, `tekrar` (para bölümünde), `madalya` (ilerlemede). Kayıt sürümü değişmedi.

## Hız

Yarış süreleri yapay zekânın aynı arabayla attığı turlardan, yarış başına 40 sn menü ve sayım payıyla. Oyuncunun birinci ve ikinci arasında bitirdiği varsayıldı. Kampüs hayatı işlerinin süresi (kurye 4, fotoğraf 3, mini oyun 2,5 dakika) **tahmindir**, oyuncuyla ölçülmedi.

| Bir saatte | ₺ |
|---|---|
| Yarış, Kalos, orta, rotalar değişerek | 5.625 |
| Aynı, kolay / zor | 3.947 / 7.632 |
| Yarış, Şahmeran | 6.430 |
| Hep aynı yarış | 2.250 |
| Kampüs hayatı işleri | 2.850 |

| Araba | Yarış fiyatı | Tek başına dakika | Sırayla toplam dakika | Hayat fiyatı | Hayat dakika |
|---|---|---|---|---|---|
| kalos | baştan | 0 | 0 | baştan | 0 |
| i20 | baştan | 0 | 0 | 1500 | 0 |
| vitara | baştan | 0 | 0 | 2000 | 3 |
| city | 2500 | 7 | 0 | 2500 | 13 |
| jetta | 3500 | 17 | 35 | 3500 | 35 |
| corsa | 4500 | 28 | 83 | 4500 | 56 |
| b216 | 5500 | 39 | 141 | 5500 | 77 |
| p308 | 6500 | 49 | 211 | 6500 | 98 |
| qashqai | 7500 | 60 | 291 | 7500 | 119 |
| b320 | 9500 | 81 | 392 | 9500 | 161 |
| byd | 12000 | 108 | 510 | 12000 | 213 |
| karaca | 14000 | 129 | 649 | 14000 | 256 |
| poyraz | 18000 | 172 | 827 | 18000 | 340 |
| sahmeran | 24000 | 236 | 1064 | 24000 | 466 |

"Tek başına": yalnız o araba için biriktirince. "Sırayla": Yarış'ta ucuzdan pahalıya hepsini alınca; altı bronz madalya baştan gelir sayıldı. Hepsi yaklaşık 18 saat.

## Günün görevleri (#26)

Günde üç görev, her biri 150 ₺, üçü birden bitince 250 ₺ daha: günde en çok 700 ₺. Oyunun ya da yarışın kendi ödülü ayrıca verilir. Kampüs hayatı işleriyle yaklaşık 15 dakikalık gelir.

## Parçalar (#21)

Garaj yalnız Kampüs hayatı, Sandbox ve odalarda var; para yalnız Kampüs hayatı'nda istenir. Parça araba başına bir kez ödenir, söküp takmak ücretsizdir. Dakikalar Kampüs hayatı işlerinin geliriyle (saatte 2.850 ₺).

![Garaj, telefonda](13-parcalar.webp)

| Parça | ₺ | Dakika |
|---|---|---|
| Şerit | 250 | 5 |
| Plaka (her değiştirmede) | 300 | 6 |
| Boya | 400 | 8 |
| Spoyler: dudak / yarış kanadı | 500 / 1.500 | 11 / 32 |
| Süspansiyon: 3 cm / 5 cm | 700 / 1.200 | 15 / 25 |
| Jant | 900 | 19 |
| Neon | 1.200 | 25 |
| Lastik: spor / yarı slick | 1.200 / 2.600 | 25 / 55 |
| Motor: yazılım / turbo | 3.000 / 7.500 | 63 / 158 |

Başlangıç parası (1.860 ₺) boya, şerit ve janta yeter. Bir arabanın en pahalı hâli 15.550 ₺, yaklaşık beş buçuk saat.

## Oda eşyaları (#27)

Yurt odasına sekiz eşya, bir kez ödenir: harita 200, ayaklı lamba 300, halı 350, puf 450, neon 600, kitaplık ve pikap 800, mini buzdolabı 900, gitar 1.200 ₺. Hepsi 4.800 ₺, Kampüs hayatı işleriyle yaklaşık 100 dakika.

## Madalya süreleri

Bronz Kalos'la rahat alınır, altın hızlı araba ister. Ölçü: `node tools/test-sim.mjs tur <rota> <araba> <hız payı>`. Ödünç arabayla ve odada verilmez.

## Açık kalanlar

- Sayılar gerçek oyuncuyla denenmedi. Oynayınca yavaş ya da hızlı gelirse `src/denge.js`.
- Plaka bütün modlarda ortak: garajda paralı, menüden (Yarış, Sandbox) ücretsiz.
- Yarış'ta garaj yok, orada parça takılamıyor.
- Kampüs hayatının ilk arabası 2. sınıfta gelmeli; sınıf sistemi yok, Kalos şimdilik baştan veriliyor.
