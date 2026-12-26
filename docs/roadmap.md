# Yol haritası

Üç ana odak: **kayıt ve görevler**, **oyun ekonomisi**, **çevre**. Kim ne yapıyor ve hangi aşamada, panoda. Burada yalnızca sıra ve bağımlılık durur. Tarih yok, bir aşama bitince sonrakine geçilir.

Kod harfi alanı gösterir: K kayıt, G görev, E ekonomi, D dış çevre, M iç mekân, diğerleri Y yarış, O mini oyun, B birlikte oyun, A altyapı.

## 1. aşama: temel

Diğerleri bunların üstüne kurulur. Dördü farklı dosyalarda, aynı anda yapılabilir.

| Kod | Görev | Tür | Beklediği |
|---|---|---|---|
| K1 | Tek kayıt: dağınık `sr_` anahtarları tek, sürüm numaralı bir kayıtta toplanır, eski kayıtlar kayıpsız taşınır | belirli | yok |
| G1 | Görev motoru: adım, koşul, ödül ve ilerleme veri olarak yazılır, karakter adına bağlı değildir | belirli | yok |
| E1 | Denge tablosu: bütün gelir ve fiyatlar tek dosyada, bir arabanın kaç dakikada alınacağı hesaplanır | belirli | yok |
| M1 | `interiors.js` bina bina dosyalara bölünür, davranış aynı kalır | belirli | yok |

## 2. aşama: oynanan döngü

Kazan, harca, ilerle, kaldığın yerden sür.

| Kod | Görev | Tür | Beklediği |
|---|---|---|---|
| K2 | Kaldığın yerden devam: yer, saat, araba ve süren görev | belirli | K1 |
| K3 | Kayıt testleri: eski sürüm, bozuk ve dolu kayıtla açılış | belirli | K1 |
| G2 | Kuryelik, derse yetişme, drift ve mesaj işleri görev motoruna taşınır | belirli | G1 |
| G3 | Görev defteri: telefonda ana, yan ve günlük görevler, takip edilen görev ekranda | belirli | G1 |
| G4 | Görev karakterleri ve ana hikâyenin bölümleri | ucu açık, Batu ile konuşulacak | yok |
| E2 | Galeri: arabalar kilitli başlar, parayla alınır; eski oyuncunun ne koruyacağı ve odadaki kural burada netleşir | belirli | K1, E1 |
| E3 | Parça, boya ve plaka fiyatlı | belirli | E1 |
| E4 | Yarış, mini oyun ve haftanın yarışı ödülleri dengeye oturur, aynı işi tekrar etmek az kazandırır | belirli | E1 |
| D1 | Dış görünüm turu: bozuk, çakışan ve gerçeğe uymayan yerlerin listesi ve düzeltmesi | ucu açık | yok |
| M2 | Kütüphane içi, gerçek fotoğraflara göre | belirli | M1 |

## 3. aşama: derinlik

| Kod | Görev | Tür | Beklediği |
|---|---|---|---|
| G5 | Ana hikâyenin ilk bölümü baştan sona oynanır | belirli | G1, G4 |
| G6 | Günlük görevler | ucu açık | G1, E4 |
| E5 | Kıyafet ve yurt odası eşyası dükkânı | ucu açık | E1 |
| D2 | Bina cepheleri: dokuyla değil gerçek girinti ve çıkıntıyla | belirli | D1 |
| D3 | Göl, su ve kıyı | ucu açık | yok |
| D4 | Gece ışığı ve yol boyu ayrıntıları | ucu açık | yok |
| M3 | FENS ve fakülte içleri, fotoğraflara göre | belirli | M1 |
| M4 | Yemekhane ve Üniversite Merkezi içi, fotoğraflara göre | belirli | M1 |

## Her zaman alınabilir

Ana odakları beklemeyen, bağımsız işler.

| Kod | Görev | Tür |
|---|---|---|
| Y1 | Yeni bir yarış türü ya da rota | ucu açık |
| O1 | Var olan bir mini oyunu cilala: zorluk, geri bildirim, ses | ucu açık |
| B1 | İki kişilik odada bütün yeni özelliklerin denenmesi ve düzeltmeler | belirli |
| A1 | Gerçek telefonda deneme ve düzeltmeler | belirli |
| A2 | Yeni oyuncuya ilk iki dakika | ucu açık |

## Sonraya

Hesap ve bulut kaydı (K4), ortak sıralama sunucusu, yaşayan kampüs, mevsimler, sürekli açık oda sunucusu.
