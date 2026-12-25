# Sabancı Race

Tuzla'da bir kampüs. Bir araba. Gerisini sen bul.

**Oyna:** https://kutluhangok.github.io/sabanci-race/

Haritadaki her yol gerçek. Her kapı kilitli değil. Bazı şeyler yalnızca gece olur.

E tuşunu unutma. Telefondaysan mavi düğmeyi.

## Telefonda

Aynı adresi telefonunun tarayıcısında aç ve telefonu yan çevir. Masaüstünde ne varsa telefonda da var, aynı odada birlikte oynayabilirsiniz. iPhone'da tam ekran için: Paylaş, sonra **Ana Ekrana Ekle**.

Tuşların dokunmatik karşılıkları ve telefon dosyalarının nasıl üretildiği [TELEFON.md](TELEFON.md) içinde.

## Kendi bilgisayarında açmak

Node.js 22 veya üstü ve güncel bir Chrome ya da Safari gerekir.

```bash
npm install
```

```bash
npm start
```

Oyun `http://localhost:5199` adresinde açılır. Kampüs tarayıcıda kurulduğu için ilk açılış 1-2 dakika sürebilir. Tuşların listesi oyunda Esc'ye basınca çıkar.

Performansı ölçmek için adresin sonuna `?dev&perf` ekle. Açılış süresi ile dört sahnenin üç kalitedeki kare süresi tarayıcı konsoluna yazılır, 1-2 dakika sürer.

## Yalnız gitmek istemezsen

Aynı Wi‑Fi'da en çok dört kişi.

```bash
npm run wifi
```

Terminalde çıkan adresi arkadaşların tarayıcıda açar, menüden **Wi‑Fi** ve **Katıl**'ı seçer. Kod sorulursa ekrandaki dört harfi yazar.

- macOS gelen bağlantılara izin sorarsa izin ver.
- Sunucu Ctrl+C ile kapanır, internete açılmaz.
- eduroam gibi ağlar cihazların birbirini görmesini engelleyebilir. O zaman telefon hotspot'u kullan.

## Katkı

Eksik bir köşe, yeni bir araba, aklına gelen bir detay… Fikrini [Tartışmalar](https://github.com/kutluhangok/sabanci-race/discussions) bölümüne yaz ya da depoyu fork'layıp pull request gönder. `main` dalına yalnızca sahibi yazabilir.

## Kaynaklar ve lisanslar

- Kod ve oyun için üretilen müzikler: [MIT](LICENSE). Aşağıdakiler kendi lisanslarında kalır.
- Harita: © OpenStreetMap katkıcıları, ODbL
- Yükseklik: EU-DEM, OpenTopoData üzerinden
- Dokular ve gökyüzü: Poly Haven, CC0
- Müzikler bu oyun için kodla üretildi, dışarıdan kayıt içermez. "Radyo Klasik" telif süresi dolmuş eserlerin yeniden seslendirilmesidir.
- Kuantum mekaniği dersinin sesi ve altyazısı: Allan Adams, 8.04 Quantum Physics I, Lecture 1, MIT OpenCourseWare, CC BY-NC-SA 4.0. Bir bölümü kesilerek kullanıldı, ayrıntı `public/ders/LISANS.txt` içinde. MIT bu oyunu desteklemiş ya da onaylamış değildir.

Bu bir öğrenci projesidir. Sabancı Üniversitesi'nin ya da adı geçen markaların resmî ürünü değildir. Bazı binalar ve iç mekânlar tahminîdir.
