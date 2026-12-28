# Görev yazmak

Görevler `src/gorev/liste.js` içinde veridir, kod yazılmaz. Sırayı, süreyi, ödülü ve kaydı `src/gorev/motor.js` yürütür. Harita, ekran, E tuşu ve yarış bağlantısı `src/gorev/oyunda.js`, telefondaki görev defteri `src/gorev/defter.js` içindedir. Başka dosyalar motoru `src/gorev/calisan.js`'ten alır (`motor`).

```js
{id:'kitap',ad:'Geciken kitap',tanit:'Kütüphaneye bir iade var.',kosul:{yer:['Bilgi Merkezi']},odul:{para:80},adim:[
  {id:'sor',tip:'konus',yer:'FENS',kim:'Asistan',yaz:'Asistanla konuş',soz:['Bu kitap dün iade edilecekti.','Götürür müsün?']},
  {id:'gotur',tip:'tasi',esya:'Kitap',sure:90,al:{yer:'FENS',yaz:'Kitabı al'},ver:{yer:'Bilgi Merkezi',yaz:'Kitabı iade et'}}]}
```

## Görev

| Alan | Anlamı |
|---|---|
| `id`, `ad`, `tanit` | Kayıttaki kimlik, ekrandaki ad, telefondaki açıklama |
| `tur` | Defterdeki yeri: `ana` (ana hikâye), `yan` ya da `gunluk`. Yazılmazsa `yan` |
| `adim` | Sırayla yapılacaklar |
| `kosul` | Başlamak için gerekenler: `bitti` (görevler), `yer` (keşfedilmiş yerler), `para`, `kredi` |
| `odul` | `{para}`. Hesaba `islem()` ile geçer |
| `grup` | Yalnız günlük görevde: `oyun`, `is` ya da `yaris` ([günün görevleri](#günün-görevleri)) |
| `tekrar` | 1 ise bitince yeniden alınabilir |
| `dene` | 1 ise yalnız `?dev` ile başlatılır |
| `arka` | 1 ise [arka plan görevi](#arka-plan-görevleri) |
| `gecici` | 1 ise kayda girmez, sayfa yenilenince düşer |

## Adım

| Tür | Ne zaman biter |
|---|---|
| `git` | Yere varınca |
| `konus` | `kim` ile E'ye basıp `soz` satırları bitince. Kişiyi motor koyar |
| `tasi` | `esya`, `al` yerinden alınıp `ver` yerine bırakılınca |
| `yaris` | `rota` en kötü `sira`. bitirilince. Yer verilirse yarış orada E ile başlar, verilmezse oyuncu menüden girer |
| `oyun` | `oyun` kimlikli mini oyun, sınav ya da kısa iş en az `puan` ile bitince. Yazılmazsa geçer not, 60. Kimlikler `DERS` tablosunda (`src/oyun/oyun.js`). `yer` yalnız yolu gösterir |
| `foto` | İstenen yerin fotoğrafı çekilince (`on`: 1 ise özçekim). Yalnız arka plan görevinde |

- **Yer:** `yer` haritadaki addır (`PLACES`) ya da `x`, `y`, `r` yazılır. Yol ortasına düşebilen kişilere `x`, `y` ver.
- **`yaz`:** her hedefte zorunlu, ekranda görünen cümle.
- **`kim`:** `al` ve `ver` içinde de kullanılır. O zaman varmak yetmez, kişiyle konuşulur.
- **`sure`:** saniye. `git`, `konus` ve `tasi` süreli olur; taşımada süre yük alınınca başlar. Dolarsa ya da oyuncu ışınlanırsa `olmazsa` adımına, yazılmadıysa aynı adımın başına dönülür.
- **`nasil`:** `yaya` ya da `araba`; yerin kendisine varılan adımlarda.

## Günün görevleri

Her gün üç görev gelir: bir mini oyun, bir iş, bir yarış. Gün numarasından türer, o gün herkeste aynıdır, gece yarısı (Türkiye saati) değişir. Hesabı `src/gorev/gunluk.js` içindedir.

- **Yenisini eklemek:** `liste.js`'e `tur:'gunluk'` ve `grup` ile yaz, grubun sonuna koy. Araya koyarsan o günün görevi de değişir.
- **Ödül** görevde yazmaz: her biri ve üçü birden için `src/denge.js` içindeki `GUNLUK`. Günde bir kez verilir.
- Tek adımlı oyun görevi alınmamış olsa da sayılır: oyuncu o gün o oyunu geçerse para hesabına gelir.
- Alınmış ama bitmemiş görev ertesi gün oyunu açınca düşer. Oynarken gece yarısı geçerse sürer.
- Yalnız Kampüs hayatı'nda ve o kaydı seçen odada vardır.
- Başka bir günü denemek için konsolda `G.motor.saat=()=>Date.now()+864e5`.

## Arka plan görevleri

Telefondaki mesajlarla gelen yarış ve fotoğraf işleri böyledir (`davet`, `foto`). Tek adımlıdır, türü `yaris` ya da `foto` olur. Üst ortada görünmez, defterde "Mesajla gelenler" altında durur, takip edilen görevle aynı anda sürer.

- Yeri, rotası başlarken verilir: `motor.basla('foto',{k:'alper',yer:'Göl',on:0})`.
- Haberi başlatan dosya alır: `HABER.davet={bitti({v}){…},kaybetti({v}){…}}`.
- Yarış tek denemeliktir: istenen sıraya giremeyince kapanır.

## Kısa işler

Derse yetişme, kuryelik, drift ve kaz kaçışı. Verisi `src/gorev/isler.js`, kuralları `src/gorev/is.js`, ekranı `src/gorev/is-ekran.js`. Bitince transkripte not yazılır, aynı anda bir tanesi sürer ve sürerken görev bekler.

- `motor.isBasla('kurye')` başlatır, `motor.isBirak('neden')` bırakır, `motor.is` süren iştir (`g` verisi, `t` kalan saniye).
- Yeni bir durak işi (kuryelik gibi) yalnız `isler.js`'e satır ekleyerek yazılır; `DERS` tablosunda (`src/oyun/oyun.js`) aynı kimlikle bir dersi olmalı.
- Yarım kalan iş görev kaydında değil, kaldığın yer kaydındadır (`devam.is`). Biçimi değişirse eski kayıtlar sürdürülemez.

## Bilinmesi gerekenler

- Birden çok görev açık olabilir, yalnız takip edilen ilerler. Kısa bir iş ya da mini oyun sürerken görev ve süresi bekler.
- İlerleme `gorev` anahtarında, adımın `id`'siyle saklanır. Yayınlanmış bir adımın `id`'sini değiştirme, o adımdaki oyuncu görevin başına döner. Araya adım eklemek sorun çıkarmaz.
- `npm test` listede olmayan yer, rota ya da adımı söyler, motorun bütün türlerini dener.
- Denemek için oyunu `?dev` ile aç, telefondan Görevler'e gir. Konsolda `G.motor.basla('deneme')` da olur.
