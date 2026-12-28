# Gerçek arabalar güçlendi: öneri, Batu'nun onayını bekliyor

Bu rapor PR'a bakan kişi ve Claude'u için yazıldı. Ne değişti, neden, neyi etkiliyor, nasıl geri alınır ve hangi kararlar açık, hepsi burada.

## Kısaca

- **İstek (Ada, 28 Aralık):** Şahmeran gibi uydurma arabalar, gerçek arabalara göre çok güçlü. Gerçek arabalar biraz güçlensin.
- **Değişen:** 11 gerçek arabada güç ve tork %25 arttı, tutunma 0,04 yükseldi. Şahmeran, Poyraz ve Karaca aynı.
- **Sonuç:** En hızlı gerçek arabanın (BMW 320) Kampüs çevresi turunda Şahmeran'a farkı 7,0 saniyeden 4,6'ya indi. Pahalı arabalar hâlâ en hızlı.
- **En büyük yan etki:** Gümüş madalya belirgin kolaylaştı (aşağıda).
- **Onay:** Yok. Denge değişikliği olduğu için birleştirme kararı Batu'nun.

## Kodda ne var

`src/car/physics.js` içinde tek satır:

```js
export const PAY={guc:1.25,tut:.04};
```

- `SPECS` tablosundaki sayılar **fabrika değeri olarak kaldı**. Pay, dosya yüklenirken `kind` alanı olan arabalara (gerçek arabalar) eklenir. Uydurma üçünde `kind` yoktur, onlara dokunulmaz.
- Her gerçek arabanın fabrika değeri `SPECS[k].fab` içinde durur (`hp`, `tq`, `mu`).
- `tools/test.mjs`: Honda City'nin gerçeğe uygunluk denemesi artık fabrika değerleriyle yapılır, beklenen sayılar değişmedi. Payı deneyen üç kontrol eklendi.
- Yeni kayıt anahtarı ve ağ iletisi yok.

**Ayarlamak:** iki sayıyı değiştirmek yeter. **Geri almak:** `guc:1, tut:0`.

## Ölçüm

Benzetimle ölçüldü. Turlar yapay zekânın orta seviye sürüşüyle, tek başına, iki turun iyisi (`node tools/test-sim.mjs tur <rota> <araba>`).

| Araba | Beygir | Kampüs çevresi, eski | Yeni | Şahmeran'a fark, eski | Yeni |
|---|---|---|---|---|---|
| Karaca | 335 | 68,4 | aynı | | |
| Şahmeran | 395 | 69,4 | aynı | | |
| Poyraz | 470 | 69,8 | aynı | | |
| BMW 320 | 163 → 204 | 76,4 | 74,0 | 7,0 | 4,6 |
| BYD Seal U | 218 → 273 | 77,5 | 75,0 | 8,1 | 5,6 |
| Corsa | 130 → 163 | 77,8 | 75,3 | 8,4 | 5,9 |
| Qashqai | 158 → 198 | 77,8 | 75,4 | 8,4 | 6,0 |
| Peugeot 308 | 131 → 164 | 78,2 | 75,6 | 8,8 | 6,2 |
| BMW 216i | 122 → 153 | 78,5 | 75,8 | 9,1 | 6,4 |
| Jetta | 125 → 156 | 79,2 | 76,6 | 9,8 | 7,2 |
| City | 121 → 151 | 80,0 | 77,3 | 10,6 | 7,9 |
| i20 | 100 → 125 | 80,0 | 77,2 | 10,6 | 7,8 |
| Vitara | 128 → 160 | 81,1 | 78,1 | 11,7 | 8,7 |
| Kalos | 94 → 118 | 82,4 | 79,6 | 13,0 | 10,2 |

0-100: gerçek arabalar 7,0-10,2 saniyeden 5,9-8,4 saniyeye indi. En üstteki üçü 4,0-4,7.

## Neyi etkiliyor

- **Madalyalar:** Süreler (`src/denge.js`, `SURE`) değişmedi. Aynı yapay sürücü 11 gerçek araba ve 6 rotada, 66 denemenin eskiden 4'ünde gümüş alıyordu, şimdi 36'sında. Altın yine yalnız en üstteki üç arabayla geliyor. Kalos, i20, Vitara ve City hâlâ bronzda.
- **Yarış rakipleri:** Rakipler oyuncunun arabasına yakın güçte seçildiği için tek kişilik yarışın dengesi pek değişmez. Yalnız i20'nin üçüncü rakibi değişti: BMW 216i yerine Kalos.
- **Ekonomi:** Kısalan turlar yüzünden Kalos'la yarış geliri saatte 5.421 ₺'den 5.625 ₺'ye çıktı. Bütün arabaları almak yaklaşık 18,3 saatten 17,7 saate indi. Fiyatlara dokunulmadı.
- **Haftanın yarışı ve rekorlar:** Gerçek arabalarla eski rekorlar kolay geçilir. Haftanın arabası gerçek bir arabaysa hafta ortasında yayınlamak adil olmaz.
- **Odalar:** Herkes kendi arabasını kendi bilgisayarında hesaplar. Eski sürümdeki bir oyuncu eski güçle sürer, herkes aynı sürümde olmalı.
- **Trafik:** Aynı arabaları kullanır. Yollardaki davranışına ayrıca bakılmadı.
- **Turbo ve yarı slick lastikli BMW 320:** 0-100 5,0 saniye (eskiden 5,8), parçasız Şahmeran 4,4. Tur süresi ölçülmedi.

## Çeliştiği karar

"2026-12-27 · Honda City" kararı, City'nin güç ve torkunun gerçek araçtaki gibi olduğunu yazıyor. Tablodaki değerler öyle kaldı ama menüde ve sürüşte artık 151 beygir görünüyor. Öneri kabul edilirse o karar bu yönüyle değişmiş olur.

## Denenen başka yol

En üstteki üç arabayı %15 kısmak (tutunma -0,03): Kampüs çevresi'nde yalnız 1,1-1,3 saniye kaybediyorlar. Altın madalya zorlaşır, eski rekorlar geçilmez olabilir. Bu yüzden seçilmedi.

## Batu'nun karar vereceği

1. Gerçek arabaların beygiri gerçeğinden sapsın mı? Hayırsa PR kapatılır, başka bir şey yapmaya gerek kalmaz.
2. %25 doğru oran mı? Azı istenirse `PAY` değişir, bu rapordaki sayılar yeniden ölçülür.
3. Gümüş madalyanın süreleri kısaltılsın mı? Bu PR'da yapılmadı.

Bu iş için açılmış bir görev (issue) yok, istek Ada'dan geldi.

## Denenmeyenler

Gerçek oyuncuyla sürüş, gerçek telefon, iki kişilik oda, yağmurlu yol, trafikli yolda gezinti.
