# Yol haritası

Üç ana odak: **kayıt ve görevler**, **oyun ekonomisi**, **çevre**. Kim ne yapıyor ve hangi aşamada, [panoda](https://github.com/users/ozdemirbatu/projects/5). Burada yalnızca sıra ve bağımlılık durur. Tarih yok, bir aşama bitince sonrakine geçilir.

Kod harfi alanı gösterir: K kayıt, G görev, E ekonomi, D dış çevre, M iç mekân, diğerleri Y yarış, O mini oyun, B birlikte oyun, A altyapı, Z gezinti, C karakter ve arayüz.

## 1. aşama: temel

Diğerleri bunların üstüne kurulur. Dördü farklı dosyalarda, aynı anda yapılabilir.

| Kod | Görev | Tür | Beklediği |
|---|---|---|---|
| K1 [#11](https://github.com/kutluhangok/sabanci-race/issues/11) | Tek kayıt: dağınık `sr_` anahtarları tek, sürüm numaralı bir kayıtta toplanır, eski kayıtlar kayıpsız taşınır | belirli | yok |
| G1 [#12](https://github.com/kutluhangok/sabanci-race/issues/12) | Görev motoru: adım, koşul, ödül ve ilerleme veri olarak yazılır, karakter adına bağlı değildir | belirli | yok |
| E1 [#13](https://github.com/kutluhangok/sabanci-race/issues/13) | Denge tablosu: bütün gelir ve fiyatlar tek dosyada, bir arabanın kaç dakikada alınacağı hesaplanır | belirli | yok |
| M1 [#14](https://github.com/kutluhangok/sabanci-race/issues/14) | `interiors.js` bina bina dosyalara bölünür, davranış aynı kalır | belirli | yok |

## 2. aşama: oynanan döngü

Kazan, harca, ilerle, kaldığın yerden sür.

| Kod | Görev | Tür | Beklediği |
|---|---|---|---|
| K2 [#15](https://github.com/kutluhangok/sabanci-race/issues/15) | Kaldığın yerden devam: yer, saat, araba ve süren görev | belirli | K1 |
| K3 [#16](https://github.com/kutluhangok/sabanci-race/issues/16) | Kayıt testleri: eski sürüm, bozuk ve dolu kayıtla açılış | belirli | K1 |
| G2 [#17](https://github.com/kutluhangok/sabanci-race/issues/17) | Kuryelik, derse yetişme, drift ve mesaj işleri görev motoruna taşınır | belirli | G1 |
| G3 [#18](https://github.com/kutluhangok/sabanci-race/issues/18) | Görev defteri: telefonda ana, yan ve günlük görevler, takip edilen görev ekranda | belirli | G1 |
| G4 [#19](https://github.com/kutluhangok/sabanci-race/issues/19) | Görev karakterleri ve ana hikâyenin bölümleri | ucu açık, Batu ile konuşulacak | yok |
| E2 [#20](https://github.com/kutluhangok/sabanci-race/issues/20) | Galeri: arabalar kilitli başlar, parayla alınır; eski oyuncunun ne koruyacağı ve odadaki kural burada netleşir | belirli | K1, E1 |
| E3 [#21](https://github.com/kutluhangok/sabanci-race/issues/21) | Parça, boya ve plaka fiyatlı | belirli | E1 |
| E4 [#22](https://github.com/kutluhangok/sabanci-race/issues/22) | Yarış, mini oyun ve haftanın yarışı ödülleri dengeye oturur, aynı işi tekrar etmek az kazandırır | belirli | E1 |
| D1 [#23](https://github.com/kutluhangok/sabanci-race/issues/23) | Dış görünüm turu: bozuk, çakışan ve gerçeğe uymayan yerlerin listesi ve düzeltmesi | ucu açık | yok |
| M2 [#24](https://github.com/kutluhangok/sabanci-race/issues/24) | Kütüphane içi, gerçek fotoğraflara göre | belirli | M1 |

## 3. aşama: derinlik

| Kod | Görev | Tür | Beklediği |
|---|---|---|---|
| G5 [#25](https://github.com/kutluhangok/sabanci-race/issues/25) | Ana hikâyenin ilk bölümü baştan sona oynanır | belirli | G1, G4 |
| G6 [#26](https://github.com/kutluhangok/sabanci-race/issues/26) | Günlük görevler | ucu açık | G1, E4 |
| E5 [#27](https://github.com/kutluhangok/sabanci-race/issues/27) | Kıyafet ve yurt odası eşyası dükkânı | ucu açık | E1 |
| D2 [#28](https://github.com/kutluhangok/sabanci-race/issues/28) | Bina cepheleri: dokuyla değil gerçek girinti ve çıkıntıyla | belirli | D1 |
| D3 [#29](https://github.com/kutluhangok/sabanci-race/issues/29) | Göl, su ve kıyı | ucu açık | yok |
| D4 [#30](https://github.com/kutluhangok/sabanci-race/issues/30) | Gece ışığı ve yol boyu ayrıntıları | ucu açık | yok |
| M3 [#31](https://github.com/kutluhangok/sabanci-race/issues/31) | FENS ve fakülte içleri, fotoğraflara göre | belirli | M1 |
| M4 [#32](https://github.com/kutluhangok/sabanci-race/issues/32) | Yemekhane ve Üniversite Merkezi içi, fotoğraflara göre | belirli | M1 |

## Batu'nun eklediği görevler

Ana aşamaları beklemez, sırası panoda belirlenir. Belli olmayan yerler görevin içinde "Açık soru" olarak yazar, başlamadan Batu'ya sorulur.

| Kod | Görev | Tür |
|---|---|---|
| Z1 [#39](https://github.com/kutluhangok/sabanci-race/issues/39) | Haritada seçilen yere ışınlanma | belirli |
| Z2 [#40](https://github.com/kutluhangok/sabanci-race/issues/40) | Doğma noktası ve arabasız başlama | belirli |
| Z3 [#41](https://github.com/kutluhangok/sabanci-race/issues/41) | 30 dakikalık, kesintisiz gün döngüsü | belirli |
| Z4 [#42](https://github.com/kutluhangok/sabanci-race/issues/42) | Bisiklet ve kaykay | ucu açık |
| C5 [#50](https://github.com/kutluhangok/sabanci-race/issues/50) | Başlangıçta plaka sorma | belirli |
| M5 [#43](https://github.com/kutluhangok/sabanci-race/issues/43) | B2 Yurdu giriş katını gerçeğe göre yenile | belirli |
| Y2 [#44](https://github.com/kutluhangok/sabanci-race/issues/44) | Düzgün araba modelleri | ucu açık |
| E6 [#45](https://github.com/kutluhangok/sabanci-race/issues/45) | Daha çok modifiye seçeneği | ucu açık |
| C1 [#46](https://github.com/kutluhangok/sabanci-race/issues/46) | NPC modellerini güncelle | ucu açık |
| C2 [#47](https://github.com/kutluhangok/sabanci-race/issues/47) | Bol ve düzgün kıyafet | ucu açık |
| C3 [#48](https://github.com/kutluhangok/sabanci-race/issues/48) | Bütün arayüzü elden geçir | ucu açık |
| C4 [#49](https://github.com/kutluhangok/sabanci-race/issues/49) | Telefonu özelleştirme: duvar kağıdı ve sesler | belirli |
| C6 [#51](https://github.com/kutluhangok/sabanci-race/issues/51) | Yaşayan kampüs: saate göre kalabalık | belirli |
| C7 [#52](https://github.com/kutluhangok/sabanci-race/issues/52) | Yaşayan kampüs: konuşulan NPC'ler | belirli |
| B2 [#53](https://github.com/kutluhangok/sabanci-race/issues/53) | Oda sahibi için admin menüsü | belirli |
| A3 [#56](https://github.com/kutluhangok/sabanci-race/issues/56) | Dev menüsü | belirli |

## Her zaman alınabilir

Ana odakları beklemeyen, bağımsız işler.

| Kod | Görev | Tür |
|---|---|---|
| Y1 [#33](https://github.com/kutluhangok/sabanci-race/issues/33) | Yeni bir yarış türü ya da rota | ucu açık |
| O1 [#34](https://github.com/kutluhangok/sabanci-race/issues/34) | Var olan bir mini oyunu cilala: zorluk, geri bildirim, ses | ucu açık |
| B1 [#35](https://github.com/kutluhangok/sabanci-race/issues/35) | İki kişilik odada bütün yeni özelliklerin denenmesi ve düzeltmeler | belirli |
| A1 [#36](https://github.com/kutluhangok/sabanci-race/issues/36) | Gerçek telefonda deneme ve düzeltmeler | belirli |
| A2 [#37](https://github.com/kutluhangok/sabanci-race/issues/37) | Oyuncuya rehberlik ve ilk iki dakika | ucu açık |

## Sonraya

Hesap ve bulut kaydı (K4), ortak sıralama sunucusu, mevsimler, yakındakiyle sesli konuşma (B3 [#54](https://github.com/kutluhangok/sabanci-race/issues/54)), dışarıda bir sunucuda çalıştırma (B4 [#55](https://github.com/kutluhangok/sabanci-race/issues/55)).
