# Dengeli sürüş (#151)

## Klavye, oyun kolu ve dokunmatik

`src/car/girdi.js` oyuncunun direksiyonunu yumuşatır. Rakipler ve trafik kullanmaz. Testleri `tools/test-girdi.mjs`.

- **Klavye:** hızlı giderken tuş kırmanın %40'ına 0,05 saniyede çıkar, kalanına yavaşça döner. Yavaşta tam kırma hemen gelir. Araba kayarken karşı direksiyon beklemez.
- **Oyun kolu ve dokunmatik:** çubuğun değeri aynı kalır, yalnız ani hareket 0,12 saniyeye yayılır.
- Duraklatma, harita ve araba değişince eski direksiyon sıfırlanır.

| | Önce | Şimdi |
|---|---|---|
| 90 km/s'de 0,15 sn dokunuş, 13 araba | 5,3-6,0° | 3,5-4,0° |
| Tam kırma, 15 / 90 / 140 km/s | 0 sn | 0,05 / 0,54 / 0,63 sn |
| Ters tuşta öbür yana geçiş | 0 sn | 0,04 sn |

**Tur süresi:** yapay zekânın istediği yönü saniyede 10 kez tuşa çeviren bir sürücüyle ölçüldü. Gerçek oyuncunun yerini tutmaz, yalnız eski ile yeniyi karşılaştırır.

| Rota | Şahmeran, önce / şimdi | i20, önce / şimdi |
|---|---|---|
| Kampüs çevresi | 75,6 / 75,8 sn | 87,7 / 87,9 sn |
| Göl turu | 60,5 / 60,9 sn | 71,3 / 71,6 sn |
| Büyük kampüs | 125,9 / 124,7 sn | 146,1 / 146,1 sn |
| Opet kaçamağı | 114,8 / 115,8 sn | 133,4 / 133,2 sn |
| Tekel seferi | 146,1 / 145,0 sn | 172,7 / 173,5 sn |

Orman rallisinde bu sürücü ölçüm süresinde turu bitiremedi, önce de sonra da.

**Denenip bırakılan:** tuşun baştan sona aynı hızla dönmesi (0,28 sn). Dokunuş küçülüyordu ama ilk tepki geciktiği için turlar %3-7 uzadı.

## Önden çekiş

308, Kalos, Corsa, i20, Jetta, Seal U, Qashqai ve 216i oyuncu sürerken önden çeker (`SPECS` içinde `on`, `oyuncuCekisi`). Rakipler ve trafik hep arkadan iter, altı rotanın sonuçları birebir aynı kaldı. Testleri `tools/test-cekis.mjs`.

| Sekiz araba, düz asfalt | Önce | Şimdi |
|---|---|---|
| 60 km/s, tam gaz ve tam kırma: en çok kayma | 16° | 5° |
| Aynı virajdan 1,5 sn sonra | - | %11-15 az döner, 2-4 km/s hızlı çıkar |
| 0-100 | - | 0,08 sn hızlı ile 0,13 sn yavaş arası |
| 0,5 sn el freniyle drift | 4,2-4,3 sn, en çok 47° | 4,2-4,3 sn, en çok 35° |

i20, Kalos, Seal U ve Qashqai ile beş rotada tur süresi en çok %1 değişti (aynı tuş sürücüsü).

**Beklendiği gibi çıkmayan:** aynı arabada gaza basmak viraj gücünü ölçülür biçimde düşürmüyor, bu arabaların gücü buna yetmiyor. "Dışarı açılma" arkanın artık kaçmamasından geliyor. Abartmak için yapay bir kuvvet eklenmedi.

**Duran sorun:** 130 km/s'de tam kırmada dönüş hâlâ dalgalanıyor (i20 saniyede 32 dereceden 5'e düşüyor). Nedeni çekiş değil, kayma yardımı.

Klavye yumuşatması bunu azalttı ama bitirmedi. Tuşa basılı tutunca 140 km/s'de en düşük dönüş, tepe değerinin arabaya göre %21-39'u. Poyraz ve Vitara'da ön tekerlek kısa süre ters yöne dönüyor. Ayrı görevde ele alınacak.

## Oyunda deneme

Tarayıcıda, taklit edilen tuş ve dokunma olaylarıyla; yönü yapay zekâ seçti, süre oyun süresidir.

- **Klavye, i20, 3 rakiple Kampüs çevresi:** üç tur 84,7, 82,7 ve 82,7 sn. Hata yok.
- **Dokunmatik (`?mobil`), Kalos, on dakika gezinti:** 10,75 km, en çok 110 km/s, sürenin %0,5'i çimde. Takılma ve hata yok.
- Gerçek oyun kolu, gerçek telefon ve insan eliyle uzun sürüş denenmedi.
