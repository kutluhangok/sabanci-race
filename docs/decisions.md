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
