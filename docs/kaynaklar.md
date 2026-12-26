# Saklı kaynaklar

Kampüse saklanan beş video ve dört yazı. Yanına gidip E'ye basınca açılır. Bulunanlar "Kaynaklar" listesinde toplanır, bulunmayanlar `???` görünür. Liste, ilk kaynak bulununca duraklatma menüsünde çıkar.

| Dosya | İçinde |
|---|---|
| `src/oyun/kaynak-veri.js` | Liste: ad, kişi, süre, bağlantı, kısa özet |
| `src/oyun/kaynak.js`, `kaynak.css` | Video penceresi, okuma sayfası, liste |
| `src/oyun/kaynak-mekan.js` | E ile açılan yerler, göldeki mırıltı |
| `src/world/kaynak-esya.js` | Laptoplar, dergiler, poster, kitap, masa |

## Yerleri

| Kimlik | Yer |
|---|---|
| `robot` | FMAN üst kat, teleskop |
| `odak` | Bilgi Merkezi, güneydoğu dipteki tek kişilik masa |
| `rastgele` | Bilgi Merkezi, güneybatı köşesindeki arka raf, kırmızı kitap |
| `cin` | FMAN zemin kat, G041'deki açık ders |
| `bolluk` | FMAN 1099 lobisi, sehpa |
| `wiki` | B2, 005, girince sağdaki masa |
| `psikoz` | Sağlık Merkezi, bekleme sehpası |
| `neuro` | FENS koridoru, poster |
| `bilinc` | Gizli göl, yürüyüş yolunun sonu. Gece ekranı yoldan görünür, yaklaşınca konuşmaya benzer bir mırıltı duyulur |

## Kurallar

- Video oyuna inmez. E'ye basılınca YouTube'un kendi oynatıcısı (`youtube-nocookie.com`) açılır, o ana kadar YouTube'a istek gitmez. Bu yüzden oyunun boyutu büyümez.
- Video açıkken kampüs çizilmez, oyunun sesi ve müziği susar.
- Yazıların metni kopyalanmaz: birkaç cümlelik kendi özetimiz ve aslına bağlantı konur. Posterdeki çizim oyuna aittir.
- Sağlıkla ilgili yazı sade ve saygılı anlatılır. Tartışmalı çalışmanın tartışmalı olduğu yazılır.

## Yeni kaynak eklemek

1. `kaynak-veri.js` içine satır ekle: video için `yt` ve `dk`, yazı için `url` ve `ozet`.
2. `kaynak-esya.js` içinde nesneyi kur ve `koy('kimlik', yer, kot, yarıçap)` ile yerini bildir.
3. `kaynak-mekan.js` içindeki listeye E yazısını ekle.

Kayıt anahtarı `kaynak` (bulunanların kimlikleri). Kimlik değişirse oyuncu onu yeniden bulmak zorunda kalır. Yeni ağ iletisi ve duruş numarası yok.
