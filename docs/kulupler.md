# Kulüpler, CoSpace, tünel ve bilardo

| Yer | Dosya | Ne yapılır |
|---|---|---|
| FMAN büyük salon | `src/oyun/panel.js` | IES paneli: salon üç kural oylar, model oyunu çizer, oyun sahnedeki ekranda oynanır |
| Kule, FMAN terası | `src/world/zipline.js` | Kuleye çıkınca E ile zipline |
| Yemek tezgâhlarının arkasındaki çim | `src/oyun/ip.js`, `ip-kural.js`, `src/world/kulupler.js` | Circus: iki ağacın arasında ip cambazları. E ile ipte yürünür, 11 metre |
| Merdivenin yanındaki yamaç | `src/world/kulupler.js` (`yamac`) | Her saatte beş grup oturur, çimleri izler |
| FMAN G098 | `src/oyun/manti.js` | SuGastro mantı atölyesi |
| Üniversite Merkezi önündeki çim | `src/oyun/drip.js`, `drip-kural.js` | SuModa drip check: on kişi kombine puan verir, 50 saniye |
| Bilgi Merkezi, 2. kat | `src/world/cospace.js` | CoSpace: 3D yazıcı, lazer kesici, CNC, elektronik, iş istasyonları. Bir yazıcı E ile baskı yapar |
| Sağlık Merkezi'nin solundaki yurdun önü | `src/world/tunel.js` | Logar kapağı, merdiven, tünel, gizli oda, ikinci çıkış |
| Üniversite Merkezi, Şok | `src/world/ic/uc-kuzey.js`, `src/game/bag.js` | Rafların çoğu boş; `yok` listesindeki ürünler "Tükendi" yazar, satılmaz |
| Spor Merkezi, fitness salonu | `src/oyun/bilardo.js`, `bilardo-kural.js`, `src/world/bilardo-masa.js` | 8 top bilardo, bilgisayara karşı |
| SuCourse | `src/oyun/dogrula.js` | Telefona gelen altı haneli kod girilmeden sayfa açılmaz |

## Bilinmesi gerekenler

- Kişiler `yapi.js` içindeki `ayri` ile eklenir. Ortak rastgele diziyi kaydırmaz, öbür mekânlardaki insanlar yerinde kalır.
- Tünelin ışığı örgüye pişirilmiştir ve yalnız içerideyken çizilir. İçerideyken `col.alt` açıktır: yükseklik aralığı olmayan, yani yer üstündeki engeller yayayı durdurmaz.
- `foot.ride.kilit` açıkken E ve F çalışmaz (zipline, merdiven).
- Bilardonun fiziği ve kuralları ekransızdır. `node tools/test-bilardo.mjs` tek başına da, `npm test` içinde de çalışır.
- Kayıt anahtarı `bilardo`: kazanılan oyun sayısı, rakibin düzeyini belirler. Yeni ağ iletisi yok. Yeni duruşlar: 28 (asılı) ve `A.IP` (32'den sonraki ilk boş numara; eski sürümde yürüme görünür).
