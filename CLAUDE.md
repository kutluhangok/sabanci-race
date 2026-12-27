# Sabancı Race

Koda dokunmadan önce oku:

1. `PROJE.md`: dallar, görevler, alanlar ve değişmez kurallar. Her işte uyulur.
2. `docs/gelistirme.md`: klasörler ve kod kuralları
3. `docs/decisions.md` ve `docs/roadmap.md`: alınmış kararlar, sıradaki işler
4. `docs/batu-dev.md`: eski ölçümler, denenip geri alınanlar (gerektiğinde)

Claude için:

- İşe `development`'tan açılan `gorev/<issue no>-<kısa ad>` dalında başla, PR'ı `development`'a aç. `main`'e, `development`'a ve `batu-dev`'e doğrudan gönderme.
- Görevde yazmayan bir karar verdiysen ya da kullanıcı verdiyse, sorulmadan aynı PR'da `docs/decisions.md`'nin en altına yaz.
- Görevin alanı dışındaki dosyada büyük değişiklik gerekiyorsa dur ve kullanıcıya söyle.
- Göndermeden önce `npm run build`, `npm test` ve `npm run test:acilis` geçmeli.
- `npm run deploy` yalnızca Batu ya da Kutlu siteyi güncellemeyi açıkça isterse.
- README bilerek gizemli: oyunun içeriğini oraya yazma.

## "Alabileceğim görevleri göster" denince

1. `development`'ın son hâlini çek. Kaydedilmemiş değişiklik varsa önce söyle, kendin silme ya da saklama.
2. `kutluhangok/sabanci-race` deposunun açık görevlerini oku. Göster: başkasına atanmamış, açık "Blocked by" kaydı olmayan, sprinti olan ve "Sonra" sprintinde olmayan. Ana görevleri (D2 gibi) gösterme.
3. En küçük numaralı sprintten başla, kritikleri üste koy. Her biri için numara, bir cümle, alan ve varsa açık soru yaz. `docs/roadmap.md`'deki "Aynı anda alınmaz" tablosundan süren bir işe değeni belirt.
4. Kullanıcı seçmeden başlama. Seçince görevi ona ata, kartı In progress'e taşı, dalı aç. Yetki yetmezse hangisinin yapılamadığını söyle.

## "Hatalara bak" denince

Oyundaki "Hata" düğmesi (K tuşu) ekran görüntüsünü, modu ve koordinatı `hatalar/<tarih-saat>-<mod>/` altına yazar. Klasörü tanımıyorsan ya da kullanıcı "yeni hata eklenmiş, nedir" diye sorarsa `hatalar/README.md`'deki sıraya uy: oku, tekrarları birleştir, listele, seçileni düzelt, düzelen klasörü aynı PR'da sil.

PR açarken `hatalar/` altında gönderilmemiş kayıt varsa kullanıcıya söyle. Görüntüde kişisel bir şey yoksa PR'a ekle, varsa önce sor. Kaydı kendin silme.

## "Şunu görev olarak aç" denince

`PROJE.md`'deki "Yeni görev açmak" bölümüne uy. Önce benzer açık görev var mı bak. Bilmediğin yeri uydurma: kullanıcıya sor, cevap yoksa "Açık soru" olarak yaz. Açmadan önce metni göster.
