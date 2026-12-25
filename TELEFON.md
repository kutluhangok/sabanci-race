# Telefon sürümü

Ayrı bir oyun değil, aynı kod. `src/device.js` içindeki `PHONE` telefonda ve tablette `true` olur; masaüstünde hiçbir ayar değişmez. Bilgisayarda denemek için adrese `?mobil`, telefonda masaüstü sürümünü zorlamak için `?masaustu` ekle.

## Tuşlar ve dokunmatik karşılıkları

| Masaüstü | Ne yapar | Telefonda |
|---|---|---|
| W | Gaz | Sağ alttaki **Gaz** |
| S | Fren, dururken geri vites | **Fren**, dururken basılı tut |
| A, D | Direksiyon | Sol başparmak: çubuğu sağa sola kaydır |
| Boşluk (arabada) | El freni | **El freni** |
| V (arabada) | Kamera | Üstteki kamera simgesi |
| C | Arkaya bak | Üstteki geri ok, basılı tut |
| Q | Radyo | Üstteki nota simgesi |
| R | Yola dön | Üstteki dönen ok |
| N | Sesi aç, kapat | Üstteki hoparlör |
| M ya da G | Harita | Sol üstteki küçük harita |
| Esc ya da P | Duraklat, menü | Üstteki duraklat simgesi |
| F | İn, bin, arkadaşın arabasına bin | Ortada çıkan **Arabadan in / Arabaya bin** düğmesi |
| E | Etkileşim: al, kullan, çal, kapıyı aç, yıkama, garaj, kimlik, ders, kedi, kule | Ortada çıkan mavi düğme, üstünde ne yapacağı yazar |
| W A S D (yaya) | Yürü | Sol çubuk |
| Shift (yaya) | Koş | Çubuğu sonuna kadar it ya da **Koş** |
| Fare | Etrafa bak | Ekranın sağında parmağını kaydır |
| Boşluk (yaya) | Zıpla | **Zıpla** |
| 1 2 3 4 | El salla, dans et, zıpla, otur | **Hareket** düğmesi, sonra listeden seç |
| T | Arabayı getir | **Arabam** |
| V (yaya) | Kendi gözünden bak | Üstteki kamera simgesi |
| W, A D, Shift, E (jetski) | Gaz, dönüş, hızlan, in | **Gaz**, sol çubuk, **Hızlan**, **Jetskiden in** |
| A B C D (sınav) | Şık seç | Şıkka dokun, **Çık**, **Yeni sınav**, **Kalk** |
| Haritada sürükle | Kaydır | Tek parmakla sürükle |
| Haritada tekerlek | Yakınlaştır | İki parmak |
| Haritada tıkla | Hedef koy | Dokun |
| Haritada yer listesi | Hedef seç | **Yerler**, sonra listeden seç |
| Işınlan, işareti kaldır | | Haritanın altındaki **Hedefe ışınlan** ve **İşareti kaldır** |
| Garajda tıklama | Boya, jant, motor | Aynı düğmelere dokun, panel kaydırılır |
| Menü, plaka, isim, oda kodu | | Aynı alanlar, telefon klavyesi açılır |

Dikey ekranda oyun durur ve telefonu yan çevirmeni ister.

## Küçük dosyalar

Telefon 100 MB yerine yaklaşık 6 MB indirir. Dosyalar `public/m/` içindedir ve asıllarından üretilir. Harita, doku ya da yol verisi değişirse yeniden çalıştır:

```bash
python3 tools/build-mobile.py
```

```bash
node tools/build-routes.mjs
```

İlki dokuları, gökyüzünü ve yükseklik haritasını küçültür (Pillow ve numpy ister). İkincisi yemek yarışı rotalarını hazırlar; unutulursa telefon rotaları kendisi hesaplar, açılış uzar.

## Bilinmesi gerekenler

- **Bellek:** Dokular görünen yere yaklaşınca yüklenir, ekran kartına geçince tarayıcı belleğinden silinir. Uzaktaki parçalar çizilmez (`src/lite.js`).
- **Hız:** Kare hızı düşerse önce çözünürlük, sonra çim ve uzak ayrıntı azalır (`adapt`, `src/main.js`).
- **Safari ve http:** Yeni Safari, `http://` sayfalarında JavaScript hızlandırıcısını kapatır. Wi‑Fi odası http olduğu için iPhone'da ilk açılış internetteki sürümden uzun sürer. Yüklemeye ağır döngü eklerken bunu düşün.
- **Ses:** iPhone yalnız dokunuşla açılmış ses öğelerini çalar. Radyo ve mekânlar dört öğelik ortak bir havuz kullanır (`blessAudio`, `src/music.js`).
- **Tam ekran:** Android'de oyun başlarken açılır. iPhone Safari buna izin vermez, Ana Ekrana Ekle yolu bunun içindir.
