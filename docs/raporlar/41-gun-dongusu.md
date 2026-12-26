# Gün döngüsü (#41)

Bir oyun günü 30 dakika. Gökyüzleri ekran kararmadan birbirine karışır; ışık, sis, sokak lambaları, farlar ve festivalin gece düzeni aynı oranla değişir.

## Nasıl çalışıyor?

- **Saat:** `src/saat.js` içindeki `GECIS` listesi. Odadaki herkes saati bilgisayarın saatinden hesaplar, yani aynı göğü görür.
- **Gök:** duran gök arka planda çizilir, gelen gök onun üstünde yavaşça beliren bir kubbedir. Ortam ışığı iki göğün karışımıdır, her karede küpün bir yüzü yenilenir.
- **Güneş:** geçişin ortasında söner, yönü orada değişir. Uzak gölge haritası 4x4 parçada, her karede bir parça yenilenir; tek seferde çizilenle aynı sonucu verir (1024x1024 noktada fark 0). Her parçaya yalnız oraya düşen ağaçlar girer.
- **Yükleme:** sıradaki göğün dosyasını yaklaşık bir dakika önce bir işçi (Web Worker) açar, ekran kartına satır satır gider. Dosya inmezse 10 saniyede bir yeniden denenir.
- **Kod yazarken:** ışığa bağlı bir şey için `opt.sky==='night'` yerine `w.sky.K` değerlerini kullan (`far`, `garaj`, `warm`, `lit`, `gri`), yoksa geçişte birden değişir.

## Denenen

- Bütün geçişler hızlandırılmış saatle, göl kıyısından: akşam, gece, gün doğumu ve sabah kararma olmadan akıyor. Telefon düzeninde (`?mobil`) akşam ve gece; bellekte en çok iki gök kalıyor.
- Geçişin ortasında yağmur, kalite değiştirmek, menüye dönmek, sabit akşam, gece yarışı.
- **Takılma:** gölge parçası 10-27 ms (ilki 51), geçiş başına 16 kare. Ortam ışığının hazırlanması gök başına bir kez 25-95 ms. Bilgisayar başka işlerle meşgulken ölçüldü.
- **Kare süresi:** GTX 1050 Ti, göl, aynı sayfada dönüşümlü, en düşük süreler (ms):

| | Normal | Eski far düzeni | Geçiş sürerken |
|---|---|---|---|
| Hızlı | 16,1 | 17,1 | 18,3 |
| Dengeli | 16,3 | 15,8 | 14,5 |
| Yüksek | 24,5 | 22,3 | 24,2 |

Farklar ölçümün oynaklığı içinde: arka planda başka bir Chrome sekmesi dört çekirdek kullanıyordu. Mutlak sayılar bu yüzden yüksek.

**Denenmeyen:** gerçek telefon, Intel kart, iki ayrı bilgisayarla oda, 30 dakikanın gerçek hızda baştan sona izlenmesi.
