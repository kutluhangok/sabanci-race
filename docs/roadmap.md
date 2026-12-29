# Yol haritası

Üç ana odak: **kayıt ve görevler**, **oyun ekonomisi**, **çevre**. Kim ne yapıyor, [panoda](https://github.com/users/ozdemirbatu/projects/5); sprintlerin doluluğu [kilometre taşlarında](https://github.com/kutluhangok/sabanci-race/milestones). Burada yalnızca sıra ve bağımlılık durur.

## Görev nasıl seçilir

1. En küçük numaralı sprintten başla. Sprintlerin tarihi yok; bir sprintin **kritik** işleri bitince sonrakinden de görev alınabilir.
2. "Beklediği" sütunundaki görevler Done olmadan başlama. Aynı bilgi görevin sayfasında "Blocked by" olarak da görünür.
3. "Aynı anda alınmaz" tablosuna bak: orada yan yana duran işleri tek kişi yapar ya da sırayla yapılır.

Kod harfi alanı gösterir: K kayıt, G görev, E ekonomi, D dış çevre, N bina, M iç mekân, Y yarış, O mini oyun, B birlikte oyun, A altyapı, Z gezinti, C karakter ve arayüz, S ses.

## Kritik yol

```mermaid
flowchart LR
  A4[A4 eski PR'lar] --> M1[M1 iç mekân kodu] --> MX[M2-M5 iç mekânlar]
  A4 --> B5[B5 duruş sınırı] --> Z4[Z4 bisiklet, kaykay]
  N1[N1 Blender'dan oyuna] --> N2[N2 Coffy denemesi] --> NX[N3-N26 binalar]
  K1[K1 tek kayıt] --> E2[E2 galeri]
  E1[E1 denge tablosu] --> E2
  E1 --> E4[E4 ödüller] --> G6[G6 günlük görevler]
  G1[G1 görev motoru] --> G6
  G1 --> G5[G5 ilk bölüm]
  G4[G4 karakterler, hikâye] --> G5
  K1 --> G5
  Z4 --> G5
  C9[C9 ana menü] --> CX[Y4, Z5, B6]
  C9 --> O2[O2 mini oyun kataloğu] --> OX[O3, O4]
  C9 --> G7[G7 açılış sahnesi]
  G4 --> G7
  S1[S1 ses listesi] --> S2[S2 sesler]
```

## Sprint 1 · Temel

Herkesin üstüne kuracağı işler. Bunlar bitmeden kalan görevlerin çoğu başlayamaz.

| Görev | Ne | Tür | Beklediği | Bunu bekleyenler |
|---|---|---|---|---|
| A4 [#63](https://github.com/kutluhangok/sabanci-race/issues/63) | **Kritik.** Açık PR'ları `development`'a al | belirli | yok | M1, B5 |
| K1 [#11](https://github.com/kutluhangok/sabanci-race/issues/11) | **Kritik.** Tek ve düzenli kayıt | belirli | yok | K2, K3, E2, G5 |
| G1 [#12](https://github.com/kutluhangok/sabanci-race/issues/12) | **Kritik.** Görev motoru | belirli | yok | G2, G3, G5, G6, A2 |
| E1 [#13](https://github.com/kutluhangok/sabanci-race/issues/13) | **Kritik.** Denge tablosu | belirli | yok | E2, E3, E4, E5 |
| M1 [#14](https://github.com/kutluhangok/sabanci-race/issues/14) | **Kritik.** İç mekân kodunu binalara böl | belirli | A4 | M2, M3, M4, M5 |
| N1 [#64](https://github.com/kutluhangok/sabanci-race/issues/64) | **Kritik.** Blender'dan oyuna tek komut | belirli | yok | N2 |
| N2 [#65](https://github.com/kutluhangok/sabanci-race/issues/65) | **Kritik.** Bina · Coffy (deneme binası) | belirli | N1 | bütün bina görevleri (N3-N26) |
| S1 [#66](https://github.com/kutluhangok/sabanci-race/issues/66) | Ses listesi ve tek ses kodu | belirli | yok | S2, C4 |
| G4 [#19](https://github.com/kutluhangok/sabanci-race/issues/19) | Görev karakterleri ve ana hikâye | ucu açık | yok | G5, G7 |
| A1 [#36](https://github.com/kutluhangok/sabanci-race/issues/36) | Gerçek telefonda deneme | belirli | yok | - |
| A6 [#143](https://github.com/kutluhangok/sabanci-race/issues/143) | Oyun içi hata bildirme düğmesi | belirli | yok | - |
| C9 [#117](https://github.com/kutluhangok/sabanci-race/issues/117) | **Kritik.** Ana menü: dört mod ve karakter | belirli | yok | Y4, O2, Z5, G7, B6 |
| K4 [#118](https://github.com/kutluhangok/sabanci-race/issues/118) | Modlara ayrı kayıt | belirli | yok | - |
| Y4 [#119](https://github.com/kutluhangok/sabanci-race/issues/119) | Yarış kataloğu, araba ve plaka seçimi | belirli | C9 | - |
| O2 [#120](https://github.com/kutluhangok/sabanci-race/issues/120) | Mini oyun kataloğu, başlangıç ve skor ekranı | belirli | C9 | O3, O4 |
| O3 [#125](https://github.com/kutluhangok/sabanci-race/issues/125) | Basketbol ve Yer kapma: arkadaşa karşı | belirli | O2 | - |
| O4 [#126](https://github.com/kutluhangok/sabanci-race/issues/126) | Sekiz oyunda skor yarışı | belirli | O2 | - |
| Z5 [#121](https://github.com/kutluhangok/sabanci-race/issues/121) | Sandbox başlangıcı: araba, plaka, doğulacak yer | belirli | C9 | - |
| G7 [#122](https://github.com/kutluhangok/sabanci-race/issues/122) | Kampüs hayatının açılış sahnesi | belirli | C9, G4 | - |
| B6 [#123](https://github.com/kutluhangok/sabanci-race/issues/123) | Menüde oda: kim aktif, kim hazır | belirli | C9 | - |
| C10 [#178](https://github.com/kutluhangok/sabanci-race/issues/178) | **Kritik.** Yayında Kampüs hayatı kilitli | belirli | yok | A7 |
| C11 [#179](https://github.com/kutluhangok/sabanci-race/issues/179) | Bağış: menüde düğme, kampüste panolar | belirli | yok | - |
| A7 [#180](https://github.com/kutluhangok/sabanci-race/issues/180) | **Kritik.** Yayın: üç mod herkese açılıyor | belirli | C10, O2, Z5 | - |
| S3 [#225](https://github.com/kutluhangok/sabanci-race/issues/225) | Motor sesi takılmasın | belirli | yok | - |
| D11 [#230](https://github.com/kutluhangok/sabanci-race/issues/230) | Oto yıkama zemine otursun | belirli | yok | - |

**Yayın:** 28 Aralık'ta çıkılmadı, yeni tarih yok. Sıra: önce C10, O2, Z5, C11 ve A1, sonra A7. O3, O4, G7 ve B6 yayından sonra yapılır. S3 ve D11 yayını bekletmez.

## Sprint 2 · Oynanan döngü

Kazan, harca, ilerle, kaldığın yerden sür. Kampüsün en çok görülen binaları gerçeğe yaklaşır.

| Görev | Ne | Tür | Beklediği | Bunu bekleyenler |
|---|---|---|---|---|
| K2 [#15](https://github.com/kutluhangok/sabanci-race/issues/15) | Kaldığın yerden devam | belirli | K1 | - |
| K3 [#16](https://github.com/kutluhangok/sabanci-race/issues/16) | Kayıt testleri | belirli | K1 | - |
| G2 [#17](https://github.com/kutluhangok/sabanci-race/issues/17) | Var olan işleri görev motoruna taşı | belirli | G1 | - |
| G3 [#18](https://github.com/kutluhangok/sabanci-race/issues/18) | Görev defteri | belirli | G1 | - |
| E2 [#20](https://github.com/kutluhangok/sabanci-race/issues/20) | Araba galerisi | belirli | K1, E1 | - |
| E3 [#21](https://github.com/kutluhangok/sabanci-race/issues/21) | Paralı parça, boya ve plaka | belirli | E1 | E6 |
| E4 [#22](https://github.com/kutluhangok/sabanci-race/issues/22) | Ödülleri dengele | belirli | E1 | G6 |
| B5 [#68](https://github.com/kutluhangok/sabanci-race/issues/68) | Duruş numarası sınırını kaldır | belirli | A4 | Z4 |
| S2 [#67](https://github.com/kutluhangok/sabanci-race/issues/67) | Seslerin kendisi | ucu açık | S1 | - |
| C8 [#69](https://github.com/kutluhangok/sabanci-race/issues/69) | Arayüz için örnek ekran ve kurallar | ucu açık | yok | C3 |
| D1 [#23](https://github.com/kutluhangok/sabanci-race/issues/23) | Dış görünüm turu | ucu açık | yok | - |
| M2 [#24](https://github.com/kutluhangok/sabanci-race/issues/24) | Kütüphanenin içi | belirli | M1 | - |
| N8 [#75](https://github.com/kutluhangok/sabanci-race/issues/75) | Bina · Ana giriş | belirli | N2 | - |
| N3 [#70](https://github.com/kutluhangok/sabanci-race/issues/70) | Bina · Bilgi Merkezi (kütüphane) | belirli | N2 | - |
| N4 [#71](https://github.com/kutluhangok/sabanci-race/issues/71) | Bina · Üniversite Merkezi | belirli | N2 | - |
| N5 [#72](https://github.com/kutluhangok/sabanci-race/issues/72) | Bina · FENS | belirli | N2 | - |
| A3 [#56](https://github.com/kutluhangok/sabanci-race/issues/56) | Dev menüsü | belirli | yok | - |
| B1 [#35](https://github.com/kutluhangok/sabanci-race/issues/35) | İki kişilik odada tam deneme | belirli | yok | - |
| N27 [#226](https://github.com/kutluhangok/sabanci-race/issues/226) | Bina · FMAN'ın güneydoğu köşesi: merdiven ve çatılı yol | belirli | gerçek fotoğraflar | - |
| N28 [#227](https://github.com/kutluhangok/sabanci-race/issues/227) | Bina · Üniversite Merkezi'nin taş duvarı | belirli | yok | - |
| D9 [#228](https://github.com/kutluhangok/sabanci-race/issues/228) | Göbek düz olsun | belirli | yok | - |
| D10 [#229](https://github.com/kutluhangok/sabanci-race/issues/229) | Coffy ve Starbucks önündeki zemin | belirli | yok | - |
| Z6 [#242](https://github.com/kutluhangok/sabanci-race/issues/242) | Bisiklet ve kaykayda daha çok hız ve zıplama | belirli | yok | - |

## Sprint 3 · Hikâye ve kampüs

İlk bölüm oynanır, yeni oyuncu ne yapacağını bilir, kampüs yaşar.

| Görev | Ne | Tür | Beklediği | Bunu bekleyenler |
|---|---|---|---|---|
| Z4 [#42](https://github.com/kutluhangok/sabanci-race/issues/42) | Bisiklet ve kaykay | ucu açık | B5 | G5 |
| G5 [#25](https://github.com/kutluhangok/sabanci-race/issues/25) | Ana hikâyenin ilk bölümü | belirli | G1, G4, K1, Z4 | - |
| G6 [#26](https://github.com/kutluhangok/sabanci-race/issues/26) | Günlük görevler | ucu açık | G1, E4 | - |
| A2 [#37](https://github.com/kutluhangok/sabanci-race/issues/37) | Oyuncuya rehberlik ve ilk iki dakika | ucu açık | G1 | - |
| C3 [#48](https://github.com/kutluhangok/sabanci-race/issues/48) | Bütün arayüzü elden geçir | ucu açık | C8 | - |
| C1 [#46](https://github.com/kutluhangok/sabanci-race/issues/46) | NPC modellerini güncelle | ucu açık | yok | - |
| C6 [#51](https://github.com/kutluhangok/sabanci-race/issues/51) | Yaşayan kampüs: saate göre kalabalık | belirli | yok | - |
| Y2 [#44](https://github.com/kutluhangok/sabanci-race/issues/44) | Düzgün araba modelleri | ucu açık | yok | E6 |
| M3 [#31](https://github.com/kutluhangok/sabanci-race/issues/31) | FENS ve FASS içi | belirli | M1 | - |
| M5 [#43](https://github.com/kutluhangok/sabanci-race/issues/43) | B2 Yurdu giriş katını gerçeğe göre yenile | belirli | M1 | - |
| N6 [#73](https://github.com/kutluhangok/sabanci-race/issues/73) | Bina · FASS | belirli | N2 | - |
| N7 [#74](https://github.com/kutluhangok/sabanci-race/issues/74) | Bina · FMAN | belirli | N2 | - |
| N9 [#76](https://github.com/kutluhangok/sabanci-race/issues/76) | Bina · Düz yurtlar (B2, B12, B5, F, G) | belirli | N2 | - |
| N10 [#77](https://github.com/kutluhangok/sabanci-race/issues/77) | Bina · SL (Diller Okulu) | belirli | N2 | - |
| N11 [#78](https://github.com/kutluhangok/sabanci-race/issues/78) | Bina · Rektörlük | belirli | N2 | - |
| N15 [#82](https://github.com/kutluhangok/sabanci-race/issues/82) | Bina · Çatılı yollar | belirli | N2 | - |
| D12 [#240](https://github.com/kutluhangok/sabanci-race/issues/240) | Medline ile Yurtlar arasındaki zemin | belirli | yok | - |
| N29 [#241](https://github.com/kutluhangok/sabanci-race/issues/241) | Bina · D2 ve yanındaki yurtlar: duvarın içi, merdivenler | belirli | yok | - |

## Sprint 4 · Genişleme

Daha çok içerik ve seçenek.

| Görev | Ne | Tür | Beklediği | Bunu bekleyenler |
|---|---|---|---|---|
| M4 [#32](https://github.com/kutluhangok/sabanci-race/issues/32) | Yemekhane ve Üniversite Merkezi içi | belirli | M1 | - |
| C2 [#47](https://github.com/kutluhangok/sabanci-race/issues/47) | Bol ve düzgün kıyafet | ucu açık | yok | E5 |
| E5 [#27](https://github.com/kutluhangok/sabanci-race/issues/27) | Kıyafet ve yurt odası dükkânı | ucu açık | E1, C2 | - |
| E6 [#45](https://github.com/kutluhangok/sabanci-race/issues/45) | Daha çok modifiye seçeneği | ucu açık | Y2, E3 | - |
| C4 [#49](https://github.com/kutluhangok/sabanci-race/issues/49) | Telefonu özelleştirme | belirli | S1 | - |
| C7 [#52](https://github.com/kutluhangok/sabanci-race/issues/52) | Yaşayan kampüs: konuşulan NPC'ler | belirli | yok | - |
| B2 [#53](https://github.com/kutluhangok/sabanci-race/issues/53) | Oda sahibi için admin menüsü | belirli | yok | - |
| D4 [#30](https://github.com/kutluhangok/sabanci-race/issues/30) | Gece ışığı ve yol boyu ayrıntıları | ucu açık | yok | - |
| N12 [#79](https://github.com/kutluhangok/sabanci-race/issues/79) | Bina · SUNUM | belirli | N2 | - |
| N13 [#80](https://github.com/kutluhangok/sabanci-race/issues/80) | Bina · Sabancı Gösteri Merkezi | belirli | N2 | - |
| N14 [#81](https://github.com/kutluhangok/sabanci-race/issues/81) | Bina · Spor Merkezi ve kapalı tenis kortu | belirli | N2 | - |
| N16 [#83](https://github.com/kutluhangok/sabanci-race/issues/83) | Bina · A yurtları (A1-A6) | belirli | N2 | - |
| N17 [#84](https://github.com/kutluhangok/sabanci-race/issues/84) | Bina · Köşeli B yurtları (B1, B6-B11) | belirli | N2 | - |

## Sprint 5 · Cila

Kalan binalar ve bağımsız işler.

| Görev | Ne | Tür | Beklediği | Bunu bekleyenler |
|---|---|---|---|---|
| D3 [#29](https://github.com/kutluhangok/sabanci-race/issues/29) | Göl, su ve kıyı | ucu açık | yok | - |
| Y1 [#33](https://github.com/kutluhangok/sabanci-race/issues/33) | Yeni yarış türü ya da rota | ucu açık | yok | - |
| O1 [#34](https://github.com/kutluhangok/sabanci-race/issues/34) | Bir mini oyunu cilala | ucu açık | yok | - |
| N18 [#85](https://github.com/kutluhangok/sabanci-race/issues/85) | Bina · Tuğla yurtlar (B3, B4) | belirli | N2 | - |
| N19 [#86](https://github.com/kutluhangok/sabanci-race/issues/86) | Bina · D1 yurtları | belirli | N2 | - |
| N20 [#87](https://github.com/kutluhangok/sabanci-race/issues/87) | Bina · Lojmanlar A-G | belirli | N2 | - |
| N21 [#88](https://github.com/kutluhangok/sabanci-race/issues/88) | Bina · Düz çatılı bloklar (B13, Lojman H) | belirli | N2 | - |
| N22 [#89](https://github.com/kutluhangok/sabanci-race/issues/89) | Bina · FASSHANE ve Sabancı Simit | belirli | N2 | - |
| N23 [#90](https://github.com/kutluhangok/sabanci-race/issues/90) | Bina · Sağlık Merkezi (D2), kreş ve Rektör Evi | belirli | N2 | - |
| N24 [#91](https://github.com/kutluhangok/sabanci-race/issues/91) | Bina · SUSAM ve SuCool | belirli | N2 | - |
| N25 [#92](https://github.com/kutluhangok/sabanci-race/issues/92) | Bina · İşletme Merkezi ve atölyeler | belirli | N2 | - |
| N26 [#93](https://github.com/kutluhangok/sabanci-race/issues/93) | Bina · Seralar, barakalar ve kulübeler | belirli | N2 | - |

## Sonra

Şimdi başlanmaz.

| Görev | Ne | Tür | Beklediği | Bunu bekleyenler |
|---|---|---|---|---|
| B3 [#54](https://github.com/kutluhangok/sabanci-race/issues/54) | Yakındakiyle sesli konuşma | ucu açık | yok | - |
| B4 [#55](https://github.com/kutluhangok/sabanci-race/issues/55) | Dışarıda bir sunucuda çalıştırma | ucu açık | yok | - |

Bina görevleri D2 [#28](https://github.com/kutluhangok/sabanci-race/issues/28) altında toplanır. Hesap ve bulut kaydı, ortak sıralama sunucusu ve mevsimler henüz görev değil.

## Aynı anda alınmaz

Birbirini beklemezler ama aynı dosyaya yazarlar. Sırayla yapılır ya da tek kişi alır.

| Görevler | Ortak dosya |
|---|---|
| C1, C6, C7 | `src/world/people.js` |
| E2, E3, E6 | `src/game/garage.js` |
| Y2, E6 | `src/car/model.js` |
| C3, C4, G3 | telefon ve arayüz |
| B2, B5, B6 | `tools/mp.mjs`, `tools/oda.mjs` |
| D1, D3, D9, D10, D12 | harita dosyaları (`campus.json`, `map.bin`) |
| Bir binanın içi ile dışı (M2-N3, M4-N4, M3-N5 ve N6, M5-N9) | kapı ve pencere yerleri; haberleşerek birlikte yapılabilir |

## Batu'dan cevap bekleyenler

Şu görevlerde "Açık soru" var, başlamadan sorulur: G4, S2, C8, C3, C7, Y2, E6, B2, A3, O3, O4, G7, B6, C11, N27, Z6.
