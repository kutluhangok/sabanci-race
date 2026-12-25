# Oda sunucusunu Render'da açmak

Bu sunucu **bir kez, bir kişi tarafından** kurulur. Oyuncular Render hesabı açmaz, bir şey kurmaz. Oyunu yalnızca açar; "Oda kur" ya da "Kodla gir" deyince oyun bu tek sunucuya bağlanır, sunucu da herkesi kendi odasına ayırır.

## Kurulum

1. https://render.com adresinde ücretsiz hesap aç. **Kart ekleme:** kart yoksa ücretsiz sınır dolunca sunucu ay sonuna kadar durur, kart varsa aşım ücreti çıkabilir.
2. Bu bağlantıyı aç ve onayla, ayarları `render.yaml` doldurur: https://render.com/deploy?repo=https://github.com/kutluhangok/sabanci-race/tree/batu-dev
3. Verilen adresi (`https://....onrender.com`) tarayıcıda aç. `{"ok":1,"oda":0,"kisi":0}` görünüyorsa çalışıyor.

### Bağlantı çalışmazsa elle

1. Panelde **New > Web Service**, sonra **Public Git Repository** seç ve şunu yapıştır: `https://github.com/kutluhangok/sabanci-race`
2. Alanları doldur:

| Alan | Değer |
|---|---|
| Name | `sabanci-race-oda` |
| Language | Node |
| Branch | `batu-dev` |
| Region | Frankfurt (sonradan değişmez) |
| Build Command | `node --check tools/oda.mjs` |
| Start Command | `node tools/oda.mjs` |
| Instance Type | **Free** |

3. **Environment Variables** bölümüne ekle: `NODE_VERSION` = `22`, `ODA_VEKIL` = `cf-connecting-ip`, `ODA_EN` = `20`
4. **Deploy** de.

## Oyuna tanıtmak

Oyun, adres verilerek derlenir ya da çalıştırılır:

- PowerShell: `$env:VITE_ODA='https://....onrender.com'; npm start`
- Yayın: `VITE_ODA=https://....onrender.com npm run build`

Menüde "Wi‑Fi" yerine "Birlikte" çıkar. İzinli siteler `http://localhost:5199` ve `https://kutluhangok.github.io`; başka adres için sunucuya `ODA_KAYNAK` ekle.

## Ücretsiz planın sınırları

- 15 dakika kimse yokken uyur. İlk bağlanan yaklaşık 1 dakika bekler.
- Trafik ayda 5 GB (Aralık 2026'da ikinci el kaynaklardan okundu, panelden doğrula). Hesaba göre 4 kişilik dolu bir odayla ayda yaklaşık 25 saat eder.
- Sunucu yeniden başlarsa açık odalar silinir.
- Güncelleme elle: panelde **Manual Deploy**.
