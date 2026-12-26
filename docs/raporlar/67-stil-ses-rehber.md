# Stil puanı, sesler ve ilk iki dakika (#37, #66, #67)

## Stil puanı

Drift, kıl payı geçiş, yüksek hız ve uçuş tek zincirde toplanır. Farklı hareket çarpanı bir, aynı hareket çeyrek artırır (en çok 6). 3,2 saniye hareket gelmezse zincir hesaba geçer; 2,4 m/sn'den sert çarpma yakar.

- **Halka:** arabanın çevresinde yere çizilir. Renkleri zincirin neyle kurulduğunu, boyu kalan süreyi, parlaklığı çarpanı gösterir. Zincir hesaba geçince açılıp taneler saçar, çarpınca kırılır.
- **Yazı** arabanın solunda durur ve onunla gezer. Kokpit ve kaput kamerasında yeri sabittir.
- **Drift bölgeleri (5) ve hız kameraları (4):** yerleri `src/stil/stil-yer.js` içinde. Toprak yolda drift puanı yüzde 30 düşük.
- Ayarlar > Dünya > "Stil puanı" ile kapanır. İşletim sisteminde "hareketi azalt" açıksa taneler ve sallantı yoktur.

## Sesler

77 yerdeki bip kalktı, kod sesleri adıyla ister. Liste: [sesler.md](../sesler.md). Motor silindir sayısına göre, lastik kaymaya ve ıslaklığa göre üretilir; çarpmada metal, ezilme ve cam ayrı duyulur. Düzeyler eski seslerle karşılaştırıldı (dB): tam gaz -22,6 (eski -22,5), rölanti -32,3 (aynı), lastik -24,5 (eski -28,4).

## İlk iki dakika

Gaz, dönüş, el freni, harita, arabadan inme, yürüme, telefon. Tuşlar ekranda çizilir ve bastıkça yanar; telefonda gerçek düğme parlar. Yarışta yalnız ilk üçü çıkar. Sil tuşu ya da "Rehberi geç" kapatır, Ayarlar'dan yeniden açılır. 45 saniyede yapılmayan adım kendiliğinden geçer. Bittikten sonra en az bir dakika arayla, yeri gelince bir kez çıkan yedi ipucu var.

## Düzelen eski hatalar

- Ağaca çarpınca kod hata verip o adımı yarıda bırakıyordu (`sim.js`, `D` adı iki kez kullanılmıştı).

## Denenen

- **İki kişilik oda (#35), aynı bilgisayarda iki sayfa, biri telefon düzeninde:** bağlanma, gezinti, yan yana geçiş, çarpma ve itme (4 m), sohbet, arabadan inme, kafa topu daveti ve kabulü, birinin oyundan çıkması, yarışın iki ekranda başlaması, menüye dönüş.
- **Telefon (#36), yalnız benzetim:** 844x390, `?mobil`, dokunma olaylarıyla sürüş, iki parmakla dönüş ve el freni, harita, inme, yürüme, telefon.
- Klavyeyle rehberin tamamı; daha önce oynamış kaydıyla açılış; ayarın kapatılması; gündüz, akşam, gece; yarış ve kokpit kamerası.
- **Hız:** 1280x720, Dengeli, sürekli drift sırasında aynı sayfada dönüşümlü ölçüm. Fark kare başına 0-2 ms arasında oynadı. Yazının rakamları CSS geçişiyle dönerken daha pahalıydı, kod döndürmeye çevrildi.

## Denenmeyen

- **Gerçek Android ve iPhone**, iki ayrı bilgisayar ya da ağ (#35 ve #36 kapanmaz).
- Odada dans, park etmiş aracı itme ve hasarın öbür ekranda görünüşü.
- **Sesleri kimse dinlemedi**, yalnız ölçüldü.
- Rehberi oyunu hiç görmemiş biri denemedi (#37'nin koşulu).
- Drift bölgelerinin puan sınırları hesapla seçildi, oynayarak ayarlanmalı.
