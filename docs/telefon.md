# Telefon sürümü

Ayrı bir oyun değil, aynı kod. `src/device.js` içindeki `PHONE` telefonda ve tablette `true` olur; masaüstünde hiçbir ayar değişmez. Bilgisayarda denemek için adrese `?mobil`, telefonda masaüstü sürümünü zorlamak için `?masaustu` ekle.

## Tuşlar ve dokunmatik karşılıkları

| Masaüstü | Ne yapar | Telefonda |
|---|---|---|
| W | Gaz | Sağ alttaki **Gaz** |
| S | Fren, dururken geri vites | **Fren**, dururken basılı tut |
| A, D | Direksiyon | Sol başparmak: çubuğu sağa sola kaydır |
| Boşluk (arabada) | El freni | **El freni** |
| H | Korna | Gazın üstündeki korna düğmesi |
| V (arabada) | Kamera | Üstteki kamera simgesi |
| C | Arkaya bak | Üstteki geri ok, basılı tut |
| Q | Radyo | Üstteki nota simgesi |
| R | Yola dön | Üstteki dönen ok |
| N | Sesi aç, kapat | Üstteki hoparlör |
| M ya da G | Harita | Sol üstteki küçük harita |
| Esc ya da P | Duraklat, menü | Üstteki duraklat simgesi |
| F | İn, bin, arkadaşın arabasına bin | Ortada çıkan **Arabadan in / Arabaya bin** düğmesi |
| E | Etkileşim | Ortada çıkan mavi düğme, üstünde ne yapacağı yazar |
| W A S D (yaya) | Yürü | Sol çubuk |
| Shift (yaya) | Koş | Çubuğu sonuna kadar it ya da **Koş** |
| Fare | Etrafa bak | Ekranın sağında parmağını kaydır |
| Boşluk (yaya) | Zıpla | **Zıpla** |
| 1 2 3 4 | El salla, dans et, zıpla, otur | **Hareket** düğmesi, sonra listeden seç |
| T | Arabayı getir | **Arabam** |
| V (yaya) | Kendi gözünden bak | Üstteki kamera simgesi |
| Haritada sürükle | Kaydır | Tek parmakla sürükle |
| Haritada tekerlek | Yakınlaştır | İki parmak |
| Haritada tıkla | Hedef koy | Dokun |
| Haritada yer listesi | Hedef seç | **Yerler**, sonra listeden seç |
| Işınlan, işareti kaldır | | Haritanın altındaki **Hedefe ışınlan** ve **İşareti kaldır** |
| Panellerde tıklama | | Aynı düğmelere dokun, uzun paneller kaydırılır |
| Menü, plaka, isim, oda kodu | | Aynı alanlar, telefon klavyesi açılır |

Dikey ekranda oyun durur ve telefonu yan çevirmeni ister.

## Küçük dosyalar

Telefon küçültülmüş dosyaları indirir, yaklaşık 6 MB. Dosyalar `public/m/` içindedir ve asıllarından üretilir. Dokular ve gökler `tools/boya.py`'den çıkar. Sıkıştırılmış haritayı ve hazır rotaları masaüstü de kullanır, "Hızlı" kalite küçük dokuları ve gökyüzünü de. Bu yüzden harita ya da yol verisi değişince **mutlaka** yeniden çalıştır, yoksa oyun eski haritayı açar:

```bash
python3 tools/build-mobile.py
```

```bash
node tools/build-routes.mjs
```

İlki arazi boyamasını ve yükseklik haritasını küçültür (Pillow ve numpy ister). İkincisi uzun yarış rotalarını hazırlar; unutulursa oyun rotaları kendisi hesaplar, açılış uzar.

## Bilinmesi gerekenler

- **Bellek:** Dokular görünen yere yaklaşınca yüklenir, ekran kartına geçince tarayıcı belleğinden silinir. Uzaktaki parçalar çizilmez (`src/goruntu/lite.js`).
- **Hız:** Kare hızı düşerse önce çözünürlük, sonra çim ve uzak ayrıntı azalır (`adapt`, `src/game/quality.js`).
- **Safari ve http:** Yeni Safari, `http://` sayfalarında JavaScript hızlandırıcısını kapatır. Wi‑Fi odası http olduğu için iPhone'da ilk açılış internetteki sürümden uzun sürer. Yüklemeye ağır döngü eklerken bunu düşün.
- **Ses:** iPhone yalnız dokunuşla açılmış ses öğelerini çalar. Radyo ve mekânlar dört öğelik ortak bir havuz kullanır (`blessAudio`, `src/ses/music.js`).
- **Tam ekran:** Android'de oyun başlarken açılır. iPhone Safari buna izin vermez, Ana Ekrana Ekle yolu bunun içindir.
