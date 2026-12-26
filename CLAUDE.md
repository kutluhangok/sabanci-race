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
