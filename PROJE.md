# Proje düzeni

Ekipteki herkes ve herkesin Claude'u bu kurallara uyar. Nereye gittiğimiz: [docs/roadmap.md](docs/roadmap.md). Neden böyle yaptığımız: [docs/decisions.md](docs/decisions.md).

## Dallar

| Dal | Ne için | Nasıl girilir |
|---|---|---|
| `development` | Ortak çalışma dalı, herkesin işi burada birleşir | Görev dalından PR, testler yeşilse |
| `main` | Denenmiş, çalışan sürüm | Yalnızca `development`'tan PR; Batu ya da Kutlu onaylar |
| `gorev/<issue no>-<kısa ad>` | Tek bir görev | `development`'tan açılır, birleşince silinir |

- `main`'e ve `development`'a doğrudan commit atılmaz.
- `batu-dev`, `development`'ın başlangıcıdır. Yeni iş oraya gitmez.
- Depoya yazma yetkisi olmayan, kendi kopyasından (fork) `development`'a PR açar.
- Siteyi güncellemek (`npm run deploy`) ayrı bir karardır. "Canlıya al" sözü bunu kapsamaz, Batu ya da Kutlu açıkça ister.

## Görevler

Görevler GitHub issue'su olarak durur ve [panoda](https://github.com/users/ozdemirbatu/projects/5) ilerler. Durumun tek kaynağı panodur, dosyalara durum yazılmaz.

| Sütun | Anlamı |
|---|---|
| **Backlog** | Öneri. Sprinti daha belli değil |
| **Todo** | Yapılacak, sprinti belli. Sahibi olabilir de olmayabilir de |
| **In progress** | Biri üstüne aldı, dalı açık |
| **Waiting for review** | PR açık, testler çalışıyor, deneniyor. İsteyen bakıp yorum yazar |
| **Done** | `development`'a birleşti |

1. Todo'dan "Blocked by" yazmayan bir görev al, küçük numaralı sprintten başla, kendini ata, In progress'e taşı. Başkasına atanmış görevi sormadan alma.
2. `development`'ı çek, görev dalını aç.
3. Bitince `development`'a PR aç, açıklamaya `Refs #<no>` yaz, kartı Waiting for review'a taşı.
4. Testler yeşilse ve oyunda denediysen kendin birleştir. Başkasının onayı şart değil, ama biri itiraz yazdıysa önce onu çöz.
5. Kartı Done'a taşı, issue'yu kapat, dalı sil.

### Yeni görev açmak

Ekipten herkes görev açabilir. Yeni görev panoda **Backlog** sütununa girer.

1. Aynı iş açık mı diye bak, varsa ona yorum yaz.
2. Issue'yu "Görev" şablonuyla aç: hedef, tür, alan ve dosyalar, beklediği, bitti sayılması için. Bir görev birkaç günde bitecek boyda olsun.
3. Başlığa kod ver: alanın harfi ve o harfte boş olan sonraki sayı (`docs/roadmap.md`), örneğin `D5 · Kısa ad`. Alan ve tür etiketini ekle.
4. Panoya Backlog olarak ekle. Beklediği görev varsa "Blocked by" ile bağla.
5. **Sprint verme.** Sprinti olmayan görev öneridir; sprintini Batu ya da Kutlu verir. O zaman Todo'ya taşınır ve `docs/roadmap.md`'ye girer.
6. Bilmediğin yeri "Açık soru" olarak yaz, uydurma.

Backlog'daki görev, Batu ya da Kutlu Todo'ya almadan alınmaz. Oyunu açılmaz hâle getiren ya da kayıt bozan hata bunun dışındadır: görevi açılır ve hemen alınabilir.

### Oyunda hata görünce

`npm start` ile açılan oyunda sol kenardaki **Hata** düğmesine ya da **K**'ye bas. Görüntü, mod ve koordinat `hatalar/` klasörüne yazılır; ekip görsün diye bir sonraki PR'ına ekle. Klasördeki her kayıt açık bir hatadır, düzelten aynı PR'da siler. Ayrıntı: [hatalar/README.md](hatalar/README.md).

**İki tür görev var:** `belirli` görevde ne yapılacağı yazılıdır. `ucu açık` görevde hedef yazılıdır, nasılı sahibi seçer ve seçimini karar defterine yazar.

Aynı anda kişi başı tek görev In progress'te olsun. Birkaç günden uzun sürecek işi böl.

## Aynı anda çalışmak

Her görevin bir alanı var. Kendi alanının dosyalarında serbestsin, başka alanın dosyasına küçük bir bağlantı satırından fazlası gerekiyorsa önce o alanda çalışana yaz.

| Alan | Dosyalar |
|---|---|
| `kayıt` | `src/kayit.js` |
| `görev` | `src/gorev/`, `src/game/mesaj.js` |
| `ekonomi` | `src/para.js`, `src/canta.js`, `src/game/bag.js`, `src/game/garage.js` |
| `dış çevre` | `tools/build-*.py`, `data/`, `public/campus.json`, `public/map.bin`, `public/m/`, `src/world/` içinde `ground`, `buildings`, `landmarks`, `trees`, `props`, `yeni`, `parca`; `blender/` |
| `iç mekân` | `src/world/ic/` (her mekân kendi dosyasında); `src/world/` içinde `interiors`, `loft`, `kiosks`, `spor` |
| `gezinti` | `src/game/` içinde `roam`, `flow`, `setup`, `onfoot`, `zaman`; `src/saat.js`, `src/dogma.js`; `src/world/` içinde `sky`, `gok`, `gokisci`, `hava` |
| `yarış ve sürüş` | `src/car/`, `src/stil/`, `src/hafta.js`, `src/game/race.js`, `src/game/trafik.js`, `src/game/stil.js` |
| `mini oyun` | `src/oyun/` |
| `birlikte oyun` | `src/net.js`, `src/game/multi.js`, `src/game/sohbet.js`, `tools/mp.mjs`, `tools/oda.mjs` |
| `karakter ve arayüz` | `src/karakter/`, `src/world/hero.js`, `src/world/people.js`, `src/ui.js`, `src/css/`, `src/rehber.js`, `src/game/rehber.js`, `src/game/phone.js`, `src/ses/`, ses dosyaları |
| `altyapı` | testler, `.github/`, `src/hata/`, `hatalar/`, `src/goruntu/`, `src/game/quality.js` |

- **Harita tek elde:** `public/map.bin`, `public/campus.json` ve `public/m/` elle birleştirilemez. Bunları değiştireceksen önce açık PR'larda değişiyor mu bak, `development`'ı çek ve işi çabuk gönder; aynı dosyada iki kişi aynı anda çalışmaz.
- **Bina görevinde zemin serbest:** binanın oturduğu ve çevresindeki zemin, taban şekli, taş ve yaya yolları o binanın görevinde düzeltilir. Ayrı görev açılmaz, izin beklenmez.
- **Binalar bina bina:** `blender/` içindeki her dosyada aynı anda tek kişi çalışır, `.blend` birleştirilemez. N1 bitince her bina oyuna kendi dosyasıyla gider ve üstteki kural bina görevlerini kapsamaz.
- **Dosya klasörüne:** `src/` köküne yalnız birçok alanın kullandığı dosya konur, gerisi alanının klasörüne (`docs/gelistirme.md`).
- **Yeni özellik yeni dosyaya:** `main.js` ve `ui.js`'e yalnızca bağlantı satırı ekle.
- **Ortak anahtarlar:** yeni kayıt anahtarı `src/kayit.js` tablosuna yazılır, yoksa `npm test` geçmez. Yeni bir kayıt anahtarı, ağ mesajı ya da duruş numarası eklersen PR'da yaz.
- Her gün işe `development`'ı kendi dalına alarak başla. Uzun süre ayrı kalan dal zor birleşir.

## Karar defteri

Görevde yazmayan bir şeye karar verildiyse (inisiyatif, vazgeçme, kapsam değişikliği, yeni paket, yeni kural) aynı PR'da `docs/decisions.md`'ye girer. Claude bunu kimse hatırlatmadan yapar. Görevde zaten yazan işi yapmak karar değildir.

Oyunun gidişini değiştiren kararlar (yeni ana özellik, bir şeyi kaldırmak, fiyat dengesi, senaryo) önce Batu ya da Kutlu ile konuşulur, sonra yazılır.

## `development`'tan `main`'e

Batu ya da Kutlu PR'ı açar, şunlar tamamsa birleştirir:

- [ ] GitHub testleri yeşil
- [ ] Oyun açılıyor; bir yarış ve on dakika gezinti sorunsuz
- [ ] Eski kayıtla açılınca para, karakter ve rekorlar yerinde
- [ ] İki kişilik oda denendi
- [ ] Telefon düzeni denendi, mümkünse gerçek telefonda
- [ ] "Hızlı" ayarda belirgin yavaşlama yok
- [ ] Denenmeyenler PR'da yazıyor

## Bitti sayılması için

- `npm run build`, `npm test` ve `npm run test:acilis` geçer.
- Klavye ve dokunmatikte çalışır.
- Oyuncunun kaydını bozmaz.
- Koda etkisi olan bilgi `docs/gelistirme.md`'ye, uzun rapor ve ölçüm `docs/raporlar/<issue no>-<kısa ad>.md` dosyasına yazılır. `docs/batu-dev.md` eski dönemin raporudur, yeni iş eklenmez.

## Oyunun değişmez kuralları

- Hiçbir yerde emoji yok.
- Animasyonlar doğal ve düzgün durur, komik ya da abartılı değil.
- Yakında ayrıntılı, uzakta sade. Kazanç getirmeyen performans değişikliği geri alınır.
- README bilerek gizemli, oyunun içeriği oraya yazılmaz.
- Kayıt dosyası indirme ve yükleme düğmesi yok (denendi, kaldırıldı).
- `map rnd` klasörü ve bina fotoğrafları depoya girmez. Bölünmüş bina dosyaları `blender/` klasöründedir.
