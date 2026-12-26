# Karar defteri

Görev planında yazmayan her karar buraya girer. Yeni kayıt **en alta** eklenir, eskisi silinmez; fikir değişirse yeni kayıt açılıp eskisine değinilir. Birleştirirken çakışırsa iki kayıt da kalır.

```
## YYYY-AA-GG · Kısa başlık
- **Kim:** kararı veren (Claude önerdiyse "Claude, onaylayan ...", kimse onaylamadıysa "Claude, onaysız")
- **Karar:** ne yapıyoruz
- **Neden:** hangi seçenek neden elendi
- **Etkisi:** görev no, dosya ya da alan
```

## 2026-12-26 · Ortak dal `development`
- **Kim:** Batu
- **Karar:** Herkesin işi `development`'ta birleşir, `main`'e yalnızca orada düzgün çalışan sürüm geçer. `development`, `batu-dev`'in son hâlinden açıldı.
- **Neden:** Dört kişi ayrı dallardan doğrudan `main`'e gidince aynı iş iki kez yapılıyor ve çakışıyordu.
- **Etkisi:** `PROJE.md`

## 2026-12-26 · PR var, onay şartı yok
- **Kim:** Batu
- **Karar:** `development`'a PR ile girilir, testler yeşilse sahibi birleştirir. `main`'e geçişi Batu ya da Kutlu onaylar.
- **Neden:** Zorunlu onay küçük ekipte işi bekletir, doğrudan commit ise bozuk sürümü herkese bulaştırır.
- **Etkisi:** `PROJE.md`

## 2026-12-26 · Görevler GitHub panosunda, şimdilik atamasız
- **Kim:** Batu
- **Karar:** Görev durumu yalnızca panoda durur: Todo, In progress, Waiting for review, Done. Görevler sahipsiz açılır.
- **Neden:** Tek dosyalık görev listesi her birleştirmede çakışırdı.
- **Etkisi:** bütün görevler

## 2026-12-26 · Kayıt önce yerel, hesap sonra
- **Kim:** Batu
- **Karar:** Önce tarayıcıda tek ve düzenli kayıt kurulur. Hesap ve bulut bunun üstüne sonra gelir.
- **Neden:** Baştan bulut; sunucu, veritabanı ve kişisel veri sorumluluğu getirir.
- **Etkisi:** K1-K4

## 2026-12-26 · Arabalar kilitli başlar
- **Kim:** Batu
- **Karar:** Oyuncu 2-3 arabayla başlar, kalanını kazandığı parayla alır. Parça, boya ve kıyafet de paralı olur.
- **Neden:** Para bugün yalnızca yiyeceğe gidiyor, kazanmanın anlamı yok.
- **Etkisi:** E1-E5

## 2026-12-26 · Hikâye ve yan görev birlikte
- **Kim:** Batu
- **Karar:** Kayıttan mezuniyete giden bir ana hat, yanında yan ve günlük görevler. Görev karakterleri sonra konuşulacak, sistem hiçbir karakter adına bağlı yazılmaz.
- **Neden:** Yalnızca yan görev uzun vadeli hedef vermez, yalnızca hikâye bitince tekrar oynatmaz.
- **Etkisi:** G1-G6

## 2026-12-26 · Çevrede öncelik dış görünüm ve iç mekânlar
- **Kim:** Batu
- **Karar:** Yaşayan kampüs ve mevsimler sonraya kaldı.
- **Neden:** Süren Blender harita işinin devamı.
- **Etkisi:** D1-D4, M1-M4

## 2026-12-26 · Işınlanınca araba yerinde kalır
- **Kim:** Batu
- **Karar:** Yayayken ışınlanan oyuncu seçtiği noktaya yaya gider, araba yerinde durur. Arabadayken arabayla gider.
- **Neden:** Bugün yayayken de arabaya konuyor.
- **Etkisi:** Z1

## 2026-12-26 · Doğma yeri ve biçimi seçilir
- **Kim:** Batu
- **Karar:** Oyuncu yeri ve yaya mı arabalı mı başlayacağını seçer, son seçim hatırlanır.
- **Neden:** Hep yaya başlatmak ya da haritadan nokta seçmek yerine tercih edildi.
- **Etkisi:** Z2

## 2026-12-26 · Bir gün 30 dakika, kesintisiz
- **Kim:** Batu
- **Karar:** Akşam, gece ve sabah ekran kararmadan birbirine akar.
- **Neden:** Bugün 24 dakika ve gök değişirken ekran kararıyor.
- **Etkisi:** Z3

## 2026-12-26 · Admin menüsü odayı kuranındır
- **Kim:** Batu
- **Karar:** Oyuncu atma, saat ve hava, yanına çağırma, yarış başlatma.
- **Neden:** Ekip için ayrı menü şimdi istenmedi.
- **Etkisi:** B2

## 2026-12-26 · Yaşayan kampüs öne alındı
- **Kim:** Batu
- **Karar:** Saate göre kalabalık ve konuşulan NPC'ler görev oldu. Servisler ve etkinlikler seçilmedi.
- **Neden:** "Çevrede öncelik" kararındaki "yaşayan kampüs sonraya kaldı" kısmının yerine geçer.
- **Etkisi:** C6, C7

## 2026-12-26 · Araba modellerinde yöntem sahibinin
- **Kim:** Batu
- **Karar:** Görevi alan, modeli kendisi yapar ya da kullanımı serbest hazır model seçer; lisansı ve nedeni buraya yazar.
- **Neden:** Yol baştan kapatılmadı.
- **Etkisi:** Y2

## 2026-12-26 · Dış sunucu ve sesli konuşma ileride
- **Kim:** Batu
- **Karar:** Şimdi başlanmaz, ne çalışacağı ve nerede çalışacağı sırası gelince kararlaştırılır.
- **Neden:** Karar için erken.
- **Etkisi:** B3, B4

## 2026-12-26 · Işınlanmada durulamayan yerler
- **Kim:** Claude, onaysız
- **Karar:** Seçilen nokta su, duvar ya da içine girilmeyen bina ise oyuncu en yakın uygun yere iner, 4 metreden fazla kayarsa ekranda yazar. Arkadaşının arabasındaki yolcu arabadan inmiş sayılır, jetski olduğu yerde kalır.
- **Neden:** Işınlanmayı reddetmek yerine yakına indirmek oyuncuyu haritada tekrar tekrar denemekten kurtarır.
- **Etkisi:** Z1 (#39), `src/game/places.js` içindeki `footSpot`

## 2026-12-26 · Başlangıç yeri seçimi
- **Kim:** Yerleri Batu seçti (Ana kapı, B2 Yurdu, Üniversite Merkezi, Bilgi Merkezi, Göl, FENS); gerisi Claude, onaysız
- **Karar:** Seçim menüde, Gezinti ve Birlikte modlarında. İlk açılışta Ana kapı ve Arabayla seçilidir, son seçim hatırlanır. Yaya başlayanın arabası en yakın yolda durur.
- **Karar:** Odaya sonradan giren artık arkadaşının yanında değil, kendi seçtiği yerde başlar. Aynı yeri seçenler yan yana doğar.
- **Etkisi:** Z2 (#40), `src/dogma.js`; yeni yer listenin sonuna eklenir
