# Yüksek hızda dönüş dalgalanması (#158)

140 km/s'de tuşa ya da çubuğa basılı tutunca araba önce hızla dönüyor, sonra dönüş neredeyse duruyor, sonra yeniden artıyordu.

## Neden

[Y6 raporu](151-dengeli-surus.md) nedeni kayma yardımı olarak yazmıştı. Ölçünce asıl nedenin başka olduğu görüldü: yardım tümüyle kapatılınca da i20'nin dönüşü saniyede 26 dereceden 7'ye, Poyraz'ınki 30'dan 6'ya düşüyor.

- **Asıl neden:** burun, yolun tutabildiğinden hızlı dönüyor (i20'de 26'ya karşı yaklaşık 14 derece/sn). Araba yan kayıyor, kayma geri gelirken dönüş duruyor. Yüksek hızda bunu sönümleyen bir şey yoktu.
- **Kayma yardımı** üstüne ekleniyordu: tuş basılıyken tekerleği virajın dışına çeviriyordu.

## Ne değişti

Hepsi `src/car/physics.js` içinde, sayılar `DENGE`'de. Yalnız oyuncunun arabasında açık (`denge`, `src/game/setup.js`).

- **Sönüm:** araba yolun tutabildiği dönüşün 1,1 katını aşınca yalnız fazlası sönümlenir. 65 km/s'de başlar, 108 km/s'de tam güçtedir.
- **Kayma yardımı:** oyuncu viraja kırarken 7 derecede açılmaya başlar, 15 derecede tam açıktır (önce 2 ve 9). Direksiyon bırakılınca ya da karşı kırınca eskisi gibi çalışır.
- El freni çekiliyken ve drift sürerken ikisi de devre dışıdır.

## Ölçümler

14 araba, düz kuru asfalt, 4 saniye tam kırma. Dokunmatik ile oyun kolu aynı sonucu verir. Testleri `tools/test-savrulma.mjs`.

| Tepeden sonraki en düşük dönüş, tepeye göre | Önce | Şimdi |
|---|---|---|
| 100 km/s, tuş / kol | %47-65 / %32-52 | %68-72 / %59-63 |
| 140 km/s, tuş / kol | %20-40 / %6-18 | %59-65 / %48-55 |
| 180 km/s, tuş / kol | %1-20 / %-11-6 | %52-59 / %41-50 |

| | Önce | Şimdi |
|---|---|---|
| 140 km/s, ön tekerleği ters dönen araba, tuş / kol | 2 / 4 | 0 / 0 |
| 140 km/s, en çok kayma | 16° | 7° |
| 140 km/s'de virajda yarım fren, en çok kayma (Vitara) | 81° | 19° |
| 140 km/s'de tuşu ters yöne çevirme, en çok kayma | 36° | 8° |
| 110 km/s'de darbeden sonra toparlanma | 0,6-1,2 sn | 0,5-0,7 sn |

**Araba daha az dönmüyor:** 6 saniyedeki toplam dönüş eskisinin %100-101'i. Yalnız ilk saniyede burun 1-5 derece daha az döner, önceki fazlalık savrulmaydı.

**Tur süresi:** yapay zekânın istediği yönü saniyede 10 kez tuşa çeviren sürücü, 8 araba, 6 rota, 9 ayrı hız payı. Rota ve araba başına ortanca fark %-0,2 ile %+0,7 arası. Sıfırlanmadan biten 379 turda ortalama fark %0,02; tek bir turda uçlar %-3,2 ile %+4,1, çünkü küçük bir fark sonraki virajları da değiştiriyor. Arabanın yoldan çıkıp sıfırlanması 432 turda 36'dan 35'e indi.

**Değişmeyenler:** altı rotada ve ıslak rotada rakiplerin sonuçları, 70 ve 110 km/s'de el freniyle drift birebir aynı.

## Bilinmesi gerekenler

- Stil puanı 9 dereceden fazla kaymayı drift sayar. Eskiden yüksek hızda yalnız tuşa basılı tutmak bile bunu aşabiliyordu, artık aşmaz. El freniyle drift aynı puanı verir.
- 140 km/s'de virajda yarım fren yapınca oran bazı arabalarda %30-40'ta kalıyor (önce %1-21). Görevin ölçütü frensiz tutuş içindir.
- **Denenip bırakılan:** yardımın eşiğini her durumda yükseltmek. Darbeden sonra toparlanma 80 km/s'de 0,5-0,8 saniyeden 0,6-1,7'ye uzadı.
