# Blender'dan oyuna aktarma (#64)

Kullanımı [blender/README.md](../../blender/README.md) içinde. Burada nasıl çalıştığı ve ne denendiği var.

## Akış

1. `tools/bina.py` Blender'ın içinde `.blend` dosyasını okur: `Bina` koleksiyonundaki nesneler değiştiricileri uygulanmış hâlde, `Zemin Arazi` yalnız yükseklik için.
2. `tools/bina.mjs` binayı tanır: `osm_id` → `data/raw/osm.json` içindeki taban → `campus.json`'da en çok örtüşen bina. Çatılı yollar yerinden bulunur. Haritada olmayan yapılar yeni yapı olarak eklenir ve dış hattından çarpışır.
3. Oyuna gidecek yüzler seçilir, `public/m/bina/<ad>.z` yazılır. Biçim `bina.z` ile aynıdır (`src/world/bina-oku.js`).
4. Oyun önce `bina.z`'yi, sonra klasördeki dosyaları okur; sonra gelen aynı binanın yerine geçer.

## Hangi yüz alınmaz

Bu kurallar `bina.z` ile `.blend` dosyaları karşılaştırılarak çıkarıldı:

- Pencere, kapı ve locanın camı, doğraması ve kapı kasası (oyun kendi camını çizer). Denizliğin yalnız üstü ve önü kalır.
- Denizliğin altında kalan duvar yüzü ve 2 cm'lik adımda alanı sıfırlanan yüzler.
- Loca korkuluğunda çubuklar 36 cm'den sık dizilmez ve yalnız önden çizilir.
- Yazılar, tenteler ve oyunda yerinde başka bir bina olan banklar (kütüphanenin üç bankı Coffy'ye denk geliyordu, #65'ten beri aktarılıyor).

Değişmemiş köşe ve cam `bina.z`'deki değerini ve sırasını korur. Oyun perdeyi ve gece ışığını camın sırasından seçtiği için sıra değişseydi pencereler de değişirdi.

## Oyuna özel değişiklikler

Beş yapı oyunda bilerek gerçeğinden farklıdır (`docs/batu-dev.md`, `docs/decisions.md`). Farkları `blender/oyun/<ad>.z` içinde iki liste olarak durur: `.blend`'den çıkarılacak yüzler ve eklenecek yüzler. `npm run bina <ad>` listeyi modele uygular, `.blend`'in geri kalanındaki değişiklikler korunur. Dosyalar bugünkü `.blend` ile `bina.z` karşılaştırılarak bir kez üretildi (`--oyuna-ozel`); komut var olan dosyanın üstüne yazmaz.

FMAN'a bir kutu eklenip aktarıldı: kutu oyuna geldi, teras yerinde kaldı.

## Ölçülen

`bina.z`'deki 45 yapı aktarılıp eskisiyle karşılaştırıldı: 42'si aynı (en çok 5 cm oynar, çoğunda her köşe birebir). `fass` 19, `sl` 2, `fens` 1 yüz farklı; bunlar görünmeyen kat alt ve üst yüzleri.

**Görüntü:** 45 yapının hepsi kendi dosyasından gelirken oyun 14 noktadan bugünküyle karşılaştırıldı.

| | Farklı piksel |
|---|---|
| Gündüz, 14 kare | en çok %0,15 |
| Gece, 12 kare | en çok %0,27 |
| Gece, `sl` ve `fman` kuzeyi | %4,4 ve %0,8; bugünkü oyun iki kez açılınca da %4,5 ve %0,9 oynuyor |

**Zemin kotu (#65'te düzeltildi):** ilk kez aktarılan binanın zemini yalnız araziden okunuyordu. Yol ve kaplama arazinin yarım metre üstünde olabildiği için `susam` 53 cm, `coffy` 63 cm havada duracaktı. Şimdi üstteki yüzey okunur, öbür binalarda fark en çok birkaç santim.

**Çarpışma:** ilk kez kendi dosyasından gelecek 36 yapıya 24'er yönden yüründü, duvardan geçilmedi. Tek istisna `isletme-merkezi`'nde bir nokta (219,4 / -304,3), bugünkü oyunda da aynı yerde var. Kapıdan girilen mekânlara (Coffy, SUSAM, Spor Merkezi, Hangar...) girilebiliyor. Bu denemede `sucool` ile `sabanci-simit`'in çarpışmasının modelden kaymış olduğu görüldü ve düzeltildi.

**Telefon:** iPhone 17 Pro simülatöründe (iOS 26.5, Safari) 36 yapı kendi dosyasından gelirken açıldı, dokunmatik çubukla Coffy'nin kapısına yüründü. Gerçek telefon denenmedi, hız ölçülmedi.

**İki dal:** `coffy` ve `susam` ayrı dallarda değiştirilip aktarıldı, birleştirirken çakışma çıkmadı.

**Blender'ın yeri:** Windows ve Linux'taki kurulum yerleri `npm test` içinde sahte klasörlerle denenir; o sistemlerde gerçekten çalıştırılmadı.

83 dosyanın 81'i aktarılabiliyor, toplam 600 KB kadar. Kalan ikisi `buyuk-merdiven` ve `shuttle-alani-barakalari-2`.
