# Saklı kaynaklar

Kampüse saklanan beş video ve dört yazı. Yanına gidip E'ye basınca açılır. Listesi, sayacı ve menüde yeri yoktur; her biri bir sürprizdir. İçerik aslı gibi İngilizcedir.

| Dosya | İçinde |
|---|---|
| `src/oyun/kaynak-veri.js` | Ad, kişi, süre, bağlantı ve İngilizce özet |
| `src/oyun/kaynak.js`, `kaynak.css` | Video penceresi, yazının aslı ve okuma sayfası |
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
- Yazıların metni depoya kopyalanmaz. Sitesi izin veren yazı (`gom`) oyunun içinde kendi sayfasından açılır. Öbürleri bölüm bölüm, içeriği eksiltmeden özetlenir ve aslına bağlantı verilir. NeuroSkill posterindeki özet (`abs`) yazarların kendi metnidir, adlarıyla durur. Posterdeki çizim oyuna aittir.
- Sağlıkla ilgili yazı sade ve saygılı anlatılır. Tartışmalı çalışmanın tartışmalı olduğu yazılır.

## Yeni kaynak eklemek

1. `kaynak-veri.js` içine satır ekle: video için `yt` ve `dk`, yazı için `url` ve `ozet`.
2. `kaynak-esya.js` içinde nesneyi kur ve `koy('kimlik', yer, kot, yarıçap)` ile yerini bildir.
3. `kaynak-mekan.js` içindeki listeye E yazısını ekle.

Kayıt anahtarı, yeni ağ iletisi ve duruş numarası yok.
