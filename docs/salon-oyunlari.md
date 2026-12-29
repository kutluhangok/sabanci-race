# Tavla, basketbol, gym

Üç mini oyun. Kodun çoğu kendi dosyalarında durur; ortak dosyalarda yalnız bağlantı satırları vardır.

| Dosya | İçinde |
|---|---|
| `src/oyun/tavla-kural.js` | Kurallar ve bilgisayar oyuncusu. Ekran yok |
| `src/oyun/tavla.js` | Tahta, girdi, arkadaşa karşı oyun |
| `src/oyun/basket-fizik.js` | Top, çember, pano, şut hatası |
| `src/oyun/basket-mac.js` | Teke tek maçın kuralları ve rakip. Ekran yok |
| `src/oyun/basket.js` | Girdi, kamera, çizim |
| `src/oyun/gym.js` | Koşu bandı, bench press, squat |
| `src/oyun/spor-durus.js` | Oyuncunun basketbol ve gym duruşları |
| `src/oyun/salon-mekan.js` | E ile açıldıkları yerler |
| `src/world/spor.js` | Potalar, toplar, ağırlık köşesi, tavla masası |
| `src/oyun/salon.css` | Üçünün görünümü |
| `tools/test-tavla.mjs` | `npm test` içindeki tavla denemesi |

**Dokunulan ortak dosyalar:** `oyun.js` (dersler), `mekan.js`, `es.js`, `toren.js`, `minigames.js`, `interiors.js` (4 satır), `people.js` (rakibin duruşları), `durus.js` (numaralar), `anim.js` (3 küçük ek), `tools/test.mjs`.

## Bilmen gerekenler

- **Seçmeli ders:** `DERS` satırının sonundaki `1`. Ortalamaya girer, mezuniyet ve kredi için gerekmez (`ZORUNLU`). Böylece mezun olmuş oyuncu mezun kalır.
- **Oyuncunun duruşları** `spor-durus.js` içinde, `anim.js`'in tablosuna (`DURUS`) eklenir: `BENCH` 26, `SQUAT` 27, `SUT` 29, `SUR` 30, `SAV` 31. Oyun her karede `p.ev` (evre, 0-1) ve `p.el` (topun yeri) yazar, eller topa ters kinematikle uzanır. Oyuna girerken ve çıkarken `devral(p)` çağrılır.
- **Rakip** kalabalık modelidir, duruşları (29-31) `people.js` gölgelendiricisindedir; evreyi `ph` kesri verir. 26-28 orada sohbet ve irkilme duruşlarıdır, halter bu yüzden yalnız oyuncuda vardır.
- 0-31 arası numaralar doldu. Yeni duruş 32'den devam eder, `durus.js`'teki `YEDEK`'e eski karşılığı yazılır (#68).
- **Barın yeri** `spor-durus.js` içindeki `benchBar` ve `squatBar`'dan okunur, duruşla aynı formüldür.
- `spor.js` kendi rastgele dizisini kullanır (`ayri`). `C.add` doğrudan çağrılırsa sonradan kurulan bütün mekânlardaki insanlar değişir.
- **Pota** eskiden dip çizgisinin üstündeydi, artık saha çizgileriyle uyumlu yerinde.
- **Arkadaşa karşı tavla:** iletiler `bas` (ilk zarlar), `zar`, `oyna`. Alan taraf her hamleyi kurala göre denetler.
- **Zorluk** kazandıkça artar (`store` `tavla`, `basket`, `gym`). Basketbolda denge, ekransız maç simülasyonuyla ayarlandı.

## Denenmedi

Gerçek telefon, iki ayrı cihazda Wi‑Fi.
