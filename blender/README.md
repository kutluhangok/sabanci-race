# Bina dosyaları

Kampüsteki 83 yapının Blender modeli, her biri ayrı dosyada ve yalnızca altındaki zeminle. Yer ve ölçü olarak doğrular, ayrıntıları zayıf. Her dosyanın bir görevi var, tablo aşağıda.

**Kaynak bu dosyalardır.** Batu'nun bilgisayarındaki tek parça kampüs dosyası (`map rnd`) artık binalar için kullanılmaz; yeniden bölünürse elle yapılan işin üstüne yazar.

**Oyuna aktarma henüz hazır değil.** Bugün `.blend` değişince oyun değişmez. Tek komutla aktarma N1 görevi, deneme binası N2. Bina görevleri ikisi bitince başlar.

## Dosyanın içi

- `Bina`: düzenlenecek koleksiyon. Ana gövde, ona bağlı pencere, kapı ve sütun parçaları.
- `Zemin (dokunma)`: yalnız görmek için, seçilemez ve oyuna gitmez.
- Blender 5.2 ile kaydedildi, aynı ya da yeni sürümle aç. Bina ekranda yoksa **Home** tuşuna bas.

## Bozulmaması gerekenler

- **Yer ve ölçü:** 1 birim 1 metre, x doğu, y kuzey. Konum ve yükseklik oyunla aynı. Binayı taşıma, döndürme, ölçekleme.
- **Ana nesnenin özellikleri** (`osm_id` gibi): oyun binayı bununla tanır, silme.
- **Parça adları** (`M_pencere_...`, `M_kapi_...`): oyun camı ve kapıyı bunlardan çizer. Yeni pencere için var olanı **Alt+D** ile çoğalt; **Shift+D** her seferinde yeni kopya açar, dosyayı ve oyunu ağırlaştırır.
- **Malzemeler:** `DC_` ile başlayanları kullan (`DC_Tugla`, `DC_Siva`, `DC_Cam`...). Renk ve doku oyunda bunlara göre verilir. Görüntü dokusu eklenmez, ayrıntı şekille yapılır.
- **Kapı yerleri:** binaya giriş oyunda buna bağlı.

## Bir binayı yapmak

1. Görevi al, `development`'tan dalını aç.
2. Fotoğraf topla: dört yönden cephe, giriş, bir köşe, çatı. Street View, Google Fotoğraflar ve kendi çektiklerin. Fotoğraflar bilgisayarında kalır, depoya konmaz.
3. Dosyayı Blender'da aç, fotoğrafla yan yana koy, farkları yaz: kat sayısı, pencere düzeni, girinti ve çıkıntı, saçak, korkuluk, malzeme sınırları.
4. Claude'a fotoğrafları ve farkları ver, tek seferde tek cephe iste. Örnek:
   > `blender/fass.blend` dosyasında yalnız `Bina` koleksiyonunu düzenle. Bu fotoğraf batı cephesi. Pencereler ikişerli gruplar hâlinde ve 20 cm içeride, üstünde çıkma saçak var. Var olan parçaları kullan, taban şekline ve kapıya dokunma. Bitince aynı açıdan görüntüsünü al.
5. Küçük düzeltmeleri elle yap, her cepheden sonra kaydet.
6. Oyuna aktar (N1'den sonra komutu burada), gündüz, gece ve uzaktan bak.
7. `.blend` ile oyuna giden dosyayı aynı PR'da gönder. `.blend` dosyaları birleştirilemez: bir binada aynı anda tek kişi çalışır.

## Ne kadar ayrıntı

Önce uzaktan belli olan şekil, sonra göz hizasındaki ayrıntı. Oyuncunun göremediği yere, çatı arkasına ya da pencerenin içine ayrıntı konmaz. Tekrarlanan her şey ortak parçadır.

Kesin üçgen sınırı N2'de ölçülüp buraya yazılacak. O zamana kadar tablodaki bugünkü sayı başvuru değeridir.

## Dosyalar

| Görev | Dosya | Bugünkü üçgen |
|---|---|---|
| N2 [#65](https://github.com/kutluhangok/sabanci-race/issues/65) | `coffy` | 1.204 |
| N3 [#70](https://github.com/kutluhangok/sabanci-race/issues/70) | `bilgi-merkezi` | 17.729 |
| N4 [#71](https://github.com/kutluhangok/sabanci-race/issues/71) | `universite-merkezi`, `universite-merkezi-2`, `buyuk-merdiven` | 21.080, 3.700, 300 |
| N5 [#72](https://github.com/kutluhangok/sabanci-race/issues/72) | `fens` | 40.253 |
| N6 [#73](https://github.com/kutluhangok/sabanci-race/issues/73) | `fass` | 44.641 |
| N7 [#74](https://github.com/kutluhangok/sabanci-race/issues/74) | `fman` | 39.001 |
| N8 [#75](https://github.com/kutluhangok/sabanci-race/issues/75) | `ana-giris`, `ana-giris-2`, `ana-giris-3` | 474, 1.339, 1.828 |
| N9 [#76](https://github.com/kutluhangok/sabanci-race/issues/76) | `yurt-b2`, `yurt-b12`, `yurt-b5`, `yurt-f`, `yurt-g` | 15.582, 15.462, 11.038, 10.272, 11.098 |
| N10 [#77](https://github.com/kutluhangok/sabanci-race/issues/77) | `sl` | 13.847 |
| N11 [#78](https://github.com/kutluhangok/sabanci-race/issues/78) | `rektorluk` | 11.654 |
| N12 [#79](https://github.com/kutluhangok/sabanci-race/issues/79) | `sunum` | 15.400 |
| N13 [#80](https://github.com/kutluhangok/sabanci-race/issues/80) | `sabanci-gosteri-merkezi` | 6.904 |
| N14 [#81](https://github.com/kutluhangok/sabanci-race/issues/81) | `spor-merkezi`, `kapali-tenis-kortu` | 7.429, 3.498 |
| N15 [#82](https://github.com/kutluhangok/sabanci-race/issues/82) | `catili-yol-fass-fens`, `catili-yol-fens-universite-merkezi`, `catili-yol-fman-sinema`, `catili-yol-rektorluk-sl`, `catili-yol-sl-fman` | 1.308, 1.024, 1.072, 1.260, 1.260 |
| N16 [#83](https://github.com/kutluhangok/sabanci-race/issues/83) | `yurt-a1`, `yurt-a2`, `yurt-a3`, `yurt-a4`, `yurt-a5`, `yurt-a6` | 15.100, 13.533, 14.810, 14.818, 15.822, 15.580 |
| N17 [#84](https://github.com/kutluhangok/sabanci-race/issues/84) | `yurt-b1`, `yurt-b6`, `yurt-b7`, `yurt-b8`, `yurt-b9`, `yurt-b10`, `yurt-b11` | 17.444, 16.981, 16.148, 15.974, 16.558, 16.294, 16.188 |
| N18 [#85](https://github.com/kutluhangok/sabanci-race/issues/85) | `yurt-b3`, `yurt-b4` | 20.840, 22.876 |
| N19 [#86](https://github.com/kutluhangok/sabanci-race/issues/86) | `yurt-d1`, `yurt-d1-2` | 10.593, 10.291 |
| N20 [#87](https://github.com/kutluhangok/sabanci-race/issues/87) | `lojman-1`, `lojman-2`, `lojman-3`, `lojman-4`, `lojman-5`, `lojman-6` | 16.918, 16.484, 26.568, 26.376, 12.994, 10.698 |
| N21 [#88](https://github.com/kutluhangok/sabanci-race/issues/88) | `yurt-b13`, `lojman-h` | 12.254, 11.016 |
| N22 [#89](https://github.com/kutluhangok/sabanci-race/issues/89) | `fasshane`, `sabanci-simit` | 1.292, 778 |
| N23 [#90](https://github.com/kutluhangok/sabanci-race/issues/90) | `d2-saglik-merkezi`, `kres`, `rektor-evi` | 6.201, 4.039, 3.791 |
| N24 [#91](https://github.com/kutluhangok/sabanci-race/issues/91) | `susam`, `sucool` | 3.668, 2.106 |
| N25 [#92](https://github.com/kutluhangok/sabanci-race/issues/92) | `isletme-merkezi`, `teknik-bina`, `machine-shop`, `marangozhane`, `gozlem-kulesi` | 1.501, 2.264, 1.784, 256, 376 |
| N26 [#93](https://github.com/kutluhangok/sabanci-race/issues/93) | `sera-ve-binasi`, `sera-ve-binasi-2`, `sera-ve-binasi-3`, `sera-ve-binasi-4`, `barakalar-toprak-yol-1`, `barakalar-toprak-yol-2`, `shuttle-alani-barakalari`, `shuttle-alani-barakalari-2`, `shuttle-alani-barakalari-3`, `shuttle-alani-barakalari-4`, `shuttle-alani-barakalari-5`, `konteynerler`, `kulube-dogu`, `kulube-guneydogu`, `kulube-machine-shop-kuzeyi`, `kulube-tenis-kortu-dogusu`, `kuzeybati-kapi-barakasi-1`, `kuzeybati-kapi-barakasi-2`, `aritma-tesisi` | 524, 832, 808, 784, 1.264, 948, 2.612, 1.124, 1.124, 838, 776, 954, 608, 784, 1.124, 920, 1.634, 920, 1.179 |
