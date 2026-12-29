# Sureal

Tuzla'da bir kampüs. Bir araba.

**Oyna:** https://kutluhangok.github.io/sureal/

Haritadaki her yol gerçek. Her kapı kilitli değil. Bazı şeyler yalnızca gece olur.

E tuşunu unutma. Telefondaysan vişne rengi düğmeyi.

## Telefonda

Aynı adresi telefonunun tarayıcısında aç ve telefonu yan çevir. Masaüstünde ne varsa telefonda da var, aynı odada birlikte oynayabilirsiniz. iPhone'da tam ekran için: Paylaş, sonra **Ana Ekrana Ekle**.

Tuşların dokunmatik karşılıkları ve telefon dosyalarının nasıl üretildiği [telefon.md](docs/telefon.md) içinde.

## Kendi bilgisayarında açmak

Node.js 22 veya üstü ve güncel bir Chrome ya da Safari gerekir.

```bash
npm install
```

```bash
npm start
```

Oyun `http://localhost:5199` adresinde açılır. Kampüs tarayıcıda kurulduğu için ilk açılış yavaş bilgisayarda bir dakikayı bulabilir. Tuşların listesi oyunda Esc'ye basınca çıkar.

## Yalnız gitmek istemezsen

Aynı Wi‑Fi'da en çok dört kişi.

```bash
npm run wifi
```

Terminalde çıkan adresi arkadaşların tarayıcıda açar, menüden **Arkadaşlarınla oyna** ve **Katıl**'ı seçer. Kod sorulursa ekrandaki dört harfi yazar.

- macOS gelen bağlantılara izin sorarsa izin ver.
- Sunucu Ctrl+C ile kapanır, internete açılmaz.
- eduroam gibi ağlar cihazların birbirini görmesini engelleyebilir. O zaman telefon hotspot'u kullan.

## Katkı

Eksik bir köşe, yeni bir araba, aklına gelen bir detay… Fikrini [Tartışmalar](https://github.com/kutluhangok/sureal/discussions) bölümüne yaz ya da depoyu fork'layıp pull request gönder. `main` dalına yalnızca sahibi yazabilir.

Kısa yoldan: ana menüdeki **Fikrin var mı?** butonu fikir formunu yeni sekmede açar.

## Thanks to Contributors

Sureal’in koduna, kampüs modellemesine ve oynanışına emek veren herkese teşekkürler.

- [Kutluhan Gök](https://github.com/kutluhangok)
- [@ozdemirbatu](https://github.com/ozdemirbatu)
- [@alpergun44](https://github.com/alpergun44)
- [Çağdaş Kahraman](https://github.com/cagdaskahraman)
- [@adasarabil](https://github.com/adasarabil)

## Kaynaklar ve lisanslar

- Kod ve oyun için üretilen müzikler: [MIT](LICENSE). Aşağıdakiler kendi lisanslarında kalır.
- Harita: © OpenStreetMap katkıcıları, ODbL
- Yükseklik: EU-DEM, OpenTopoData üzerinden
- Gökyüzünün kaynağı: Poly Haven, CC0
- Müzikler bu oyun için kodla üretildi, dışarıdan kayıt içermez. "Radyo Klasik" telif süresi dolmuş eserlerin yeniden seslendirilmesidir.
- Kuantum mekaniği dersinin sesi ve altyazısı: Allan Adams, 8.04 Quantum Physics I, Lecture 1, MIT OpenCourseWare, CC BY-NC-SA 4.0. Bir bölümü kesilerek kullanıldı, ayrıntı `public/ders/LISANS.txt` içinde. MIT bu oyunu desteklemiş ya da onaylamış değildir.

Bu bir öğrenci projesidir. Sabancı Üniversitesi'nin ya da adı geçen markaların resmî ürünü değildir. Bazı binalar ve iç mekânlar tahminîdir.
