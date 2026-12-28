# Arabadan çıkan parçacıklar: tasarım

Durum: Çağdaş görünüşü 2026-12-27'de onayladı ("Bununla ilerle"). "Claude'un seçimi" yazan yerler onun onayından geçmedi. Görev: Y11 (#164), plan: [164-parcaciklar-plan.md](164-parcaciklar-plan.md).

## Neden

Bugün arabadan çıkan her şey aynı yuvarlak duman lekesi. Çim ile toprak aynı görünüyor, çarpmanın görüntüsü yok, drift dumanı 1,2 saniyede kayboluyor. Amaç, arabanın neyin üstünde gittiğinin ve ne kadar kaydığının dumana bakınca anlaşılması.

## Ne görünecek

| Durum | Görünen |
|---|---|
| Asfalt ve kaldırımda kayma | Kaymayla koyulaşan, büyüyerek arkada kalan, 3-4 saniyede dağılan duman |
| Çim | Ot parçaları ve az toz |
| Toprak yol | Arkadan süzülen toz bulutu |
| Islak yol | Dört tekerden hızla artan su serpintisi; ön tekerlerde daha az |
| Sert çarpma, duvara sürtünme | Kısa ömürlü kıvılcım |
| Ağaca ve çalıya çarpma | Dökülen yapraklar |
| Fena göçmüş ön | Bugünkü ince duman kalır |

Rakiplerde, trafikte ve arkadaşın arabasında da aynı efektler görünür. "Hızlı"da ve telefonda parçacık daha azdır.

## Ölçüm: duman ne zaman çıkıyor

14 araba, düz asfalt, oyuncunun çekişi. Kayma değeri 0,75'i geçince duman çıkar.

| Hareket | En yüksek kayma | Duman |
|---|---|---|
| Tam gaz kalkış | 0,00-0,15 | hiçbir arabada yok |
| 100 km/s'ten tam fren | 0,09-0,27 | hiçbir arabada yok |
| 60 km/s'te tam direksiyon, tam gaz | 0,48-1,15 | yalnız Poyraz ve Vitara |
| 70 km/s'te el freniyle kayma | 2,18-3,28 | hepsinde |

Çekiş yardımı patinajı, fren sınırı da tekerin kilitlenmesini önlüyor. Bu iş eşiği değiştirmez: duman esas olarak driftte çıkar. Kalkışta duman istenirse ayrı karar gerekir.

## Kapsam dışı

- Egzoz alevi ve kalkış dumanı
- Stil puanının renkli ışık taneleri (`src/stil/stil-efekt.js`)
- Jetskinin serpintisi ve araç yıkamanın köpüğü: bugünkü gibi görünür
- Sürüşün kendisi: fizik sonucu bire bir aynı kalır
- Yeni ağ alanı, kayıt anahtarı ya da ayar

Bozulursa iş başarısız sayılır: efekt abartılı durur, sürerken yolu kapatır ya da "Hızlı" yavaşlar.

## Yaklaşımlar

Claude'un seçimi.

1. **Bugünkü nokta sistemini türlere ayırmak (seçilen).** Tek kural tablosu, iki çizim: yumuşaklar (duman, toz, su) ve sertler (ot, yaprak, kıvılcım). Doku indirmez. Kısıtı: her parça kameraya dönük bir karedir.
2. **Dokulu örnek kareler.** Duman daha ayrıntılı olur, ama yeni doku iner ve büyük saydam kareler daha pahalıdır.
3. **Hesabı ekran kartına taşımak.** On binlerce parça için anlamlı. Burada en çok yaklaşık bin parça var, kazancı yok.

Yumuşak ve sert ayrı havuzdadır, kıvılcım yağmuru driftin dumanını silmesin.

## Birlikte oyun

Arkadaşın arabasında yan kayma ve zemin zaten biliniyor, yeni duman ve toz kendiliğinden çalışır. Çarpma bilgisi gelmiyor, ama hasarı geliyor: hasar artınca artan bölgeden kıvılcım çıkar. Hasar ayarı kapalıysa arkadaşta kıvılcım görünmez.

## Uygulayana kalan

Renk ve yoğunluğun son değerleri oyunda bakılarak ayarlanır. Bütçe ve ömürler planda yazılı aralıkta kalır.

## Uygulanınca (2026-12-27)

Oyunda gündüz, gün batımı ve gecede; drift, çim, toprak, ıslak yol (50 ve 120 km/s), duvara sürtme, dik çarpma, ağaç, kaput kamerası ve göçmüş önle bakıldı.

- Düz kareler zemini ve kaportayı kesince düz bir çizgi görünüyordu. Parça artık yarıçapı kadar kameraya çekilir ve zemine değen yeri söner.
- Haritanın görünmez sınırı, göl kıyısı ve güney yolunun çit bitkisi kıvılcım çıkarmaz (`yumusak`).
- Jetski, yıkama köpüğü ve göçmüş kaputun dumanı ayrı, hep 320'lik bir havuzda durur. Yıkama saniyede 720 köpük atar, görünüşü yeninin eskiyi silmesine bağlıdır; ortak havuzda "Dengeli"de 5 kat büyük, telefonda cılız çıkıyordu (bağımsız inceleme buldu). Şimdi her kalitede 320 parça, en büyüğü 1,7 m; tek parçanın yeri, boyu ve saydamlığı da eskisiyle aynı (fark en çok %0,3).
- Noktaların ekrandaki boyu artık gerçekten çizilen çözünürlüğe göredir. Eskiden akıllı çözünürlük küçülünce duman ve köpük olduğundan büyük çiziliyordu.
- Işınlanınca, yola dönünce ve yeni yarışta havadaki parçalar silinir.
- Arkadaşın arabası kaydedilmiş bir sürüş ağdan gelmiş gibi oynatılarak denendi. İki ayrı bilgisayarla denenmedi.

### Kare süresi

Havuz dolu, araba duruyor, bütün parçalar ekranda. Sayı, parçacıkların kareye eklediği süre (ms, ortanca). Aynı bilgisayar, aynı pencere.

| Kalite | Çözünürlük | Eskiden | Şimdi | Fark | Sınır |
|---|---|---|---|---|---|
| Hızlı | 870x653 | 0,0 | 0,0 | ölçülemedi (tekrarlar arası oynama ±0,06) | 0,1 |
| Dengeli | 1126x845 | 0,1 | 1,0 | 0,9 | 1,5 |
| En yüksek | 1638x1229 | 0,1 | 2,0 | 1,9 | yok |

Bu en kötü durumdur; 2,5 saniyelik drift "Dengeli"de havuzun yaklaşık beşte birini doldurdu. Hesabın işlemcideki payı karede en çok 0,07 ms. Gerçek telefonda ve Intel ekran kartında ölçülmedi.
