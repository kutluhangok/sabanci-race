# FMAN'ın içi (#31)

Kaynak: kullanıcının çektiği dört kat planı fotoğrafı (depoda yok). Genel düzen plana uyar, ölçüler binanın Blender haritasındaki dış hattına oturtuldu. Renk ve malzeme planda yazmadığı için tahmindir.

## Katlar

| Oda kimliği | Kot | İçinde |
|---|---|---|
| `fmanb` | 17,8 | Batı kanadı: 12 masalı aktif öğrenme dersliği, kavisli derslik, İşletme Kulübü, avlu kapısı |
| `fman` | 22,0 | Batı ve güney lobileri, G008, G013 (ACC 201), dinlenme odası, seminer odaları, Finans Cafe, G060 |
| `fman1` | 26,2 | Doğu girişi, lobi 1099, sekizgen yemek salonu, 1073, dekanlık, toplantı odaları |
| `fmanust` | 30,62 | Borsa salonu (gizli), 2137, iki misafir odası, sekizgen salon, terasın iki kapısı |
| `odit` | 22,0-26,2 | Oditoryum 1110: 10 basamak, IES paneli. Alttan zemin kata, üstten 1. kata açılır |

Katlar arası: üç kapalı merdiven, avludaki dönen kule, sekizgendeki çelik merdiven, iki asansör. Kalan oda kapıları kapalıdır.

## Zemin

- Avlu bina zemininden örülür, arazi bütün dış hat boyunca oyulur. `convex()` bu kadar girintili hatta köşede arazi bıraktığı için üçgenleme kullanıldı.
- Kapı önleri `tools/build-map.py` içindeki `fmanKot` ile düzlenir (22,0 ve 26,2).
- Güney revakının önü 22,0'da düz çim, doğu ucunda yamaç ve yamacı izleyen merdiven var. Güneydoğu köşesindeki iniş merdiveni ve korkuluk yalnız yamacın revaka dayandığı uçta.

## Aralık kalmasın

- Cephe yüzeyleri tek yüzlü: içeriden arkası çizilmez. Oda duvarı ile cephe arasında boşluk kalırsa gökyüzü ya da haritanın altı görünür.
- `katKur` pencere ve kapı açıklığının dört yanını cepheye kadar kapatır, `kapak` odaların örtmediği yerlere tavan ve döşeme koyar. Dış kapıların çevresinde kasa var.
- Yeni oda ya da kapı eklenince cephedeki açıklık (`cuts`) kapıdan geniş kalmamalı.

## Çok katlı oda

- `rooms.at(x,y,h)`: `h` ayak yüksekliği. Verilmezse FMAN'da zemin kat, 1099 lobisinde 1. kat sayılır.
- `gor(x,y,h)`: kat yalnız kamera o kattayken ya da kapısının önündeyken çizilir.
- Engele `y0,y1` verilmezse bütün katlara işler: üst kattaki saksı alt katta yolu kapatıyordu.
- Cephe `?harita=eski` ile de yenisidir, çünkü iç katlar ona göre kurulu.

## Denenen

- Kapılar, merdivenler, kule, avlu, teras ve revaklar iki yönde yürütüldü: 88 rotanın 88'i geçti.
- Yürünebilen 1.381 noktadan altı yöne bakılıp arkası görünen yüzey arandı; en büyük işaretlerin fotoğraflarında boşluk yok.
- Yaya GPS'iyle 77 hedefe takılmadan yürünüyor.
- Her mekânın ve dış kapının fotoğrafına bakıldı.

## Hız

FMAN çevresinde beş noktada, bir karenin ortalama çizim süresi (eski → yeni, ikişer tur):

- GTX 1050 Ti: 20,7 ve 16,3 ms → 10,1 ve 12,0 ms.
- Intel UHD 630: sonuç güvenilmez. Eski 40,2 ve 42,0 ms; yeni aynı kodla 38,1 ile 75,4 ms arasında oynadı. Bilgisayar o sırada başka işle yüklüydü. Yeniden ölçülmeli.
- Çizilen üçgen: dışarıda %2-9 fazla, oditoryumun içinde %21 az (2,29 → 1,81 milyon).
