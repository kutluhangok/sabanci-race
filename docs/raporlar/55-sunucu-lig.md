# İnternet sunucusu, davet bağlantısı ve fakülteler ligi (#55)

**Durum:** sunucu 27 Aralık 2026'da kuruldu (Ada'nın Render hesabı): https://sabanci-race-oda.onrender.com. Adres `.env.production` içinde, yeni derlenen site onu kendiliğinden kullanır; site yeniden yayınlanana kadar oyuncular görmez. Güncelleme elle: Render'da **Manual Deploy**. Kurulum [sunucu.md](../sunucu.md)'de.

Gerçek sunucuda denenen: oda kurma, kodla girme, iki oyuncu arası ileti (Türkiye'den 47-64 ms), `/lig` cevabı, başka sitenin reddi.

## Davet bağlantısı

"Arkadaşlarınla oyna > Oda kur > Bağlantıyı yolla". Telefonda paylaşma menüsü açılır, bilgisayarda bağlantı kopyalanır. Bağlantıyı açan hiçbir düğmeye basmadan odaya girer ve odadaki bir arkadaşının yanında başlar. Yüklenirken başka ekrana geçerse zorla sokulmaz.

Ölçü: geliştirme sunucusunda, telefon düzeninde, boş önbellekle tıklamadan oyuna **28 sn**. Hedef 10 sn'ydi. Sürenin neredeyse hepsi oyunun yüklenmesi, odaya giriş değil; yayındaki sürüm ve ikinci açılış ölçülmedi. Uyuyan sunucu buna bir dakikaya kadar ekleyebilir.

## Fakülteler ligi

| Kural | |
|---|---|
| Yarış | Sıraya göre 10, 7, 5, 3 puan; kişi başına günde en çok 60 |
| Haftanın yarışı | 40, 28, 20, 12 puan; haftada bir, sınıra girmez |
| Sıralama | Kişi başına ortalama. 5 kişiden azsa toplam 5'e bölünür |
| Hafta | Pazartesi 00.00'da biter, kazanan ertesi hafta katalogda yazar |
| Fakülte | Oyuncu seçer. Hafta içinde değiştirirse yeni haftada geçer |

- Kart Yarış kataloğunda, haftanın yarışının altında. Sandbox'tan ve odadan yapılan yarışlar da sayılır.
- Sunucuya ad gitmez: rastgele kimlik, fakülte ve puan gider, kimliğin yalnız özeti saklanır.
- Oyuncu her seferinde haftalık durumunun tamamını yollar. Sunucu kapalıyken kazanılan puan kaybolmaz, sonra gider.
- Fakülte beyana dayanır ve puanı oyuncunun tarayıcısı yollar. Hile yapan en çok günlük sınır kadar puan uydurabilir; çok sayıda sahte kimlik açılmasına karşı yalnız dakikalık istek sınırı var.

## Dosyalar

`src/lig.js` (kurallar), `src/game/lig.js` (kart ve gönderme), `tools/lig.mjs` (sunucu), `tools/depo.mjs` (Upstash ya da dosya), `tools/istek.mjs` (skor ile ligin ortak istek denetimi), `tools/oda.mjs` (hepsini açan sunucu).
