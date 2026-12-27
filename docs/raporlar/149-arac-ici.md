# Direksiyon kamerasında araç içi (#149)

![Gündüz, yağmur, gece ve yarış](149-arac-ici.webp)

V ile direksiyon kamerasına geçince göz sürücü koltuğundadır: ön panel, dönen direksiyon, çalışan devir ve hız göstergesi, kapılar, koltuklar. Şimdilik Şahmeran, Poyraz ve Karaca'da var (üçü aynı gövde).

## Nasıl çalışıyor

- **Çerçeve:** Direkler ve tavan gövdenin kendisidir. `uIc` 1 olunca `model.js` ön, yan ve arka camı çizmez. Far camı da maskede cam sayılır; açılırsa altından yol görünür, bu yüzden yalnız `mk` (yan ve üst izdüşüm) denetlenir.
- **İç mekân:** `arac-ici.js` tek seferde kurar, beş parça çizilir. Yalnız oyuncunun arabasında ve yalnız bu kamerada görünür.
- **Direksiyon:** `direksiyon.js`, kritik sönümlü yay. Kare hızından bağımsızdır, `npm test` dener.
- **Gece:** Göstergelerden yayılan hafif bir ışık vardır, yoksa simit siyahta kaybolur. Aynalar ve metal bunu almaz.
- **Çizim sırası:** İç mekân ekranın yarısını kapattığı için ilk çizilir, arkasında kalan dünya boyanmaz.

## Ölçüm

Apple M1 Pro, 1440x900, direksiyon kamerası. Aynı yerde eski ve yeni kamera dönüşümlü çizildi, 12 ölçümün ortancası (ms/kare):

| Ayar | Yer | Önce | Sonra |
|---|---|---|---|
| Hızlı | yarış başlangıcı | 3,37 | 3,41 |
| Hızlı | orman | 3,17 | 3,19 |
| Dengeli | yarış başlangıcı | 5,56 | 5,74 |
| Dengeli | orman | 5,42 | 5,46 |

"Önce", aynı sayfada iç mekânı kapatıp eski kamera yerini kullanmaktır. İç mekân ilk çizilmeden önceki denemede fark "Hızlı"da 0,2-0,4 ms, "Dengeli"de 1 ms'ye kadardı.

## Denenmeyenler

- Gerçek telefon (düzen bilgisayarda `?mobil` ile denendi), tümleşik ekran kartı
- İki kişilik oda ve arkadaşın arabasında yolculuk
- Öbür gövdeler: `ICLI` listesine eklenince ölçüler kendiliğinden çıkar, ama her biri gözle bakılmalı
