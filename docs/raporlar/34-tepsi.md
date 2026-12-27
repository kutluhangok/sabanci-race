# Tepsi taşıma cilalandı (O1, #34)

![Sol üst önce, ötekiler sonra](34-tepsi.webp)

Sol üst eski hâli. Sağ üst: çarpacak kişi yandan geliyor. Sol alt: kap kayarken üstünde kalan süre görünüyor. Sağ alt: tepsi masada.

## Zorluk

Dört sanal oyuncu kuralları ekransız oynadı (`node tools/test-tepsi.mjs`). "Geç" oyuncunun gördüğüne kaç saniye sonra tepki verdiği.

| Oyuncu | Geç | Geçen önce | sonra | Ortanca puan önce | sonra |
|---|---|---|---|---|---|
| Usta | 0,12 | %74 | %100 | 95 | 99 |
| İyi | 0,20 | %26 | %98 | 46 | 93 |
| Orta | 0,28 | %3 | %69 | 7 | 66 |
| Acemi | 0,36 | %0 | %10 | 3 | 25 |
| Hiç dokunmayan | - | %0 | %0 | 2 | 5 |

Eskiden orta oyuncu 15 saniyede bütün kapları düşürüyordu.

## Ne değişti

- **Zorluk:** yolun başı sakin, sonu kalabalık. Yarısında haber verilir.
- **Pay:** sınırı aşan kap 0,2 yerine 0,5 saniye kayar, sonra düşer. Zamanında toparlayan "Kurtardın" yazısını görür.
- **Tepki:** çarpacak kişi, sırt çantası ya da ıslak zemin görünür. İlk üç çarpmada hangi tuşa basılacağı yazar. Kap düşünce iz kalır, yemekhane alkışlar.
- **Ses:** adımlar, düşmeye yaklaşınca tıkırdayan tabaklar, kırılma, alkış, yarı yol, masaya koyma. Önce yalnız çarpma sesi vardı.
- **Kontrol:** düğme ve tuşların yanında parmakla ya da fareyle sürükleme. Ne kadar çekersen o kadar bastırır.

Puanın hesabı aynı: kap başına 20, çorba 8, çabukluk 12. Eski rekorlar geçerli.

## Denenen

- Gerçek zamanlı dört tam oyun: klavye, fareyle sürükleme, dokunmatik düzende (`?mobil`) sürükleme ve düğmeler. Hepsinde saniyede 58-60 kare.
- Tuvalin bir karesi 0,11-0,14 ms.

**Denenmeyen:** gerçek telefon, gerçek bir oyuncu. Zorluk sanal oyunculara göre ayarlandı.
