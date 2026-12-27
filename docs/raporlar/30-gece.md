# Gece ışığı ve yol boyu (D4, #30)

![Beş yer, gece: solda önce, sağda sonra](30-gece.webp)

Satırlar: kampüs yukarıdan, bina önünde bir yaya yolu, renkli merdiven, göl yolu, Tosun Terzioğlu Bahçesi. Dengeli kalite.

## Ne değişti

- **Yaya yolları:** araç yollarında lamba vardı, kampüsün içi karanlıktı. Yaya yollarına ve merdivenlere 407 küre lamba kondu. Biçimi renkli merdivenin yanındaki gerçek lambayla aynı.
- **Otoparklar ve kapılar:** boş yer bulunan otopark kenarlarına içeri bakan direk geldi. İçine girilen binaların kapı önü aydınlık.
- **Hale:** lamba başları uzaktan da seçilir. Bütün haleler tek çizim, gündüz hiç çizilmez.
- **Kişiler:** lambanın altındaki kişi de artık aydınlanır.
- **Ağaçlar:** lamba ışığı yukarı çıktıkça azalır; önceden ağacın tepesi de dibi kadar parlaktı.
- **Yol boyu:** yaya yollarına 38 bank, yer olan yerlerde yanına çöp kutusu.

Lambalar duvara, ağaca, çite, yarış yoluna ve başka bir yola denk gelmeyecek biçimde kendiliğinden yerleşir. Harita dosyaları değişmedi.

## Ölçüm

Yaya yollarının (11,1 km) aydınlık payı %4'ten %87'ye çıktı. Kalanı çoğunlukla dar geçitler ve duvar dipleri.

Kare süresi, ms, gece, ortanca, iki ölçümün ortalaması (MacBook Air M2):

| Yer | Hızlı önce | sonra | Dengeli önce | sonra | Yüksek önce | sonra |
|---|---|---|---|---|---|---|
| Göl yolu | 9,9 | 9,5 | 11,4 | 11,8 | 13,8 | 14,2 |
| Bahçe | 9,2 | 9,2 | 12,6 | 11,6 | 13,0 | 13,6 |
| Yurtlar | 8,5 | 8,0 | 9,4 | 9,9 | 11,5 | 11,4 |
| Yukarıdan bütün kampüs | 14,3 | 14,6 | 14,9 | 14,8 | 18,1 | 17,5 |

Aynı sürümün iki ölçümü arasında da 0,5 ms'ye varan (bir kez 2 ms) fark var, yani belirgin bir yavaşlama ölçülmedi. Çizim sayısı %3-6 arttı. Yüklemeye katkısı 0,1-0,3 saniye.

## Denendi

- Gündüz, gün batımı, gece, yağmur; Hızlı, Dengeli ve telefon görünümü (`?mobil`).
- Yürüyen kişilerin yol ağı değişmedi. 222 etkileşim noktasının, başlangıç yerlerinin ve duran kişilerin üstüne lamba ya da bank gelmedi.

## Denenmeyen

- Gerçek telefon, Windows.
- Bina duvarları lambadan ışık almıyor; duvarın yerden yüksekliği malzemede bilinmediği için bu işe alınmadı.
