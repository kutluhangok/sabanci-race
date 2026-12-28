# İnternet sunucusunu açmak

İlk sürümde bu kurulum isteğe bağlıdır. Dört kişiye kadar aynı Wi-Fi ağında oynamak için bir bilgisayarda `npm run wifi` çalıştırın. Oda, ortak sıralama ve lig o bilgisayarda çalışır. GitHub Pages sürümü varsayılan olarak yerel rekorları gösterir.

Tek sunucu üç iş yapar: arkadaşlarla oda, ortak skor tablosu, fakülteler ligi. **Bir kez, bir kişi** kurar; oyuncular hiçbir yere üye olmaz. İki ücretsiz hesap gerekir, ikisinde de **kart ekleme**. Toplam 10 dakika kadar.

## 1. Kayıt deposu: Upstash

Ücretsiz Render'da sunucu uyuyunca diskteki dosya silinir. Skorlar ve lig bu yüzden ayrı yerde durur.

1. https://console.upstash.com adresinde hesap aç (GitHub ile olur).
2. **Redis** altında **Create Database**: ad `sabanci-race`, bölge Frankfurt (eu-central-1), plan **Free**.
3. Açılan sayfada **REST** bölümündeki iki değeri bul: `UPSTASH_REDIS_REST_URL` ve `UPSTASH_REDIS_REST_TOKEN`. Token şifre gibidir: depoya, sohbete yazma, yalnız Render'a yapıştır.

Bu adım atlanırsa odalar yine çalışır. Lig oyuncular geldikçe kendini toparlar, ama skor tablosu ve geçen haftanın kazananı kaybolur.

## 2. Sunucu: Render

1. https://render.com adresinde hesap aç. Kart yoksa ücretsiz sınır dolunca sunucu ay sonuna kadar durur, para istemez.
2. Bu bağlantıyı aç: https://render.com/deploy?repo=https://github.com/kutluhangok/sabanci-race/tree/development
3. İki Upstash değerini sorduğu yere yapıştır, onayla. Kalan ayarları `render.yaml` doldurur.
4. Verilen adresi (`https://....onrender.com`) aç. `{"ok":1,"oda":0,"kisi":0}` görünüyorsa çalışıyor. Sonuna `/lig` ekleyince üç fakülte görünmeli.

### Bağlantı çalışmazsa elle

**New > Web Service**, sonra **Public Git Repository**: `https://github.com/kutluhangok/sabanci-race`

| Alan | Değer |
|---|---|
| Name | `sabanci-race-oda` |
| Language | Node |
| Branch | `development` |
| Region | Frankfurt (sonradan değişmez) |
| Build Command | `node --check tools/oda.mjs` |
| Start Command | `node tools/oda.mjs` |
| Instance Type | **Free** |

**Environment Variables:** `NODE_VERSION` = `22`, `ODA_VEKIL` = `cf-connecting-ip`, `ODA_EN` = `20`, `UPSTASH_REDIS_REST_URL` ve `UPSTASH_REDIS_REST_TOKEN` = 1. adımdaki değerler.

## 3. Oyuna tanıtmak

Depo kökünde `.env.production` dosyası açılır, içine tek satır yazılır: `VITE_ODA=https://....onrender.com`. Adres gizli değildir. Bundan sonra `npm run build` ve `npm run deploy` adresi kendiliğinden alır; Wi‑Fi odası etkilenmez.

Bilgisayarda deneme: bir terminalde `npm run oda`, ötekinde PowerShell ile `$env:VITE_ODA='http://localhost:5400'; npm run dev`.

İzinli siteler `http://localhost:5199` ve `https://kutluhangok.github.io`; başka adres için sunucuya `ODA_KAYNAK` ekle.

## Ücretsiz planın sınırları

- **Uyku:** 15 dakika kimse gelmezse uyur, uyanması yaklaşık bir dakika. Oyun açılırken sunucuyu uyandırır. Odada oynanırken uyumaz.
- **Süre:** ayda 750 saat, tek sunucuyu bütün ay açık tutmaya yeter.
- **Trafik:** sınırı kaynaklarda farklı yazıyor (5 GB ile 100 GB arası), panelden bak. 5 GB, dolu bir odayla ayda yaklaşık 25 saat eder.
- **Upstash:** ayda 500 bin işlem.
- Sunucu yeniden başlarsa açık odalar silinir. Güncelleme elle: **Manual Deploy**.
