# Coffy (#65)

## Gerçekte ne var

Haziran 2026'daki [Google Haritalar fotoğraflarında](https://www.google.com/maps/search/Sabanc%C4%B1+%C3%9Cniversitesi+Coffy/@40.8902822,29.3773969,19z) Coffy, Bilgi Merkezi'nin giriş katı revakının altında duran antrasit bir konteyner büfe. Solda afişli kapı, ortada yukarı açılan kapaklı servis penceresi, altında beyaz pano, sağda ahşap yüz üstünde ekran, çatıda beyaz kabartma harfler. Yanında tuğla duvara dayalı ayaküstü rafı ve iki çöp kovası var. Haziran 2021 Street View karesinde o gözde bisiklet askısı duruyor.

Oyundaki 116 m²'lik taban OpenStreetMap'teki çizimden geliyordu.

## Ölçü ve yer

- Ölçü fotoğraftan: iki ayrı fotoğrafta genişlik/yükseklik oranı 1,71 ve 1,75 çıktı. Yükseklik 2,5 m kabul edildi, genişlik iki bankın arasına sığsın diye 4,2 m. Yerinde ölçülmedi, 20-30 cm yanılabilir. Derinlik 2,1 m tahmin.
- Yer: Street View noktasından ayakların kerterizi alınarak ikinci göz bulundu. Oyunda 2 m sağa kaydı; çünkü kütüphane modelinde revak yok, büfe duvarın önünde duruyor ve gerçek yerinde bir bankın ucuna yaslanırdı.

## Harita

`tools/build-map.py` bu Mac'te depodaki dosyaların aynısını vermiyor (yükseklikler aynı; 84 bölgede toplam 7 bin piksel ve bir binanın köşeleri farklı). Bu yüzden:

1. Aynı bilgisayarda taban değişmeden önce ve sonra iki harita üretildi.
2. Aradaki fark depodaki haritaya işlendi: `campus.json` 99. bina, üç kaldırım parçası, `sU` 346 ve `cls` 139 nokta, `splat.png` 847 piksel. Hepsi x -96..-77, y -135,5..-117,5 içinde.
3. `build-mobile.py harita` ve `build-routes.mjs` çalıştırıldı. `yemek.z` ve `guney.z`'nin içeriği değişmedi, eski hâlleri bırakıldı.

## Yolda bulunan hatalar

- `tools/build-routes.mjs` N1'den beri açılmıyordu (`virtual:binalar` düz Node'da yok). Düzeldi, `npm test` denetliyor.
- `npm run bina` ilk kez aktarılan binanın zeminini yanlış okuyordu: SUSAM 53 cm havada duracaktı.
- Kütüphanenin banklarının çarpışması yoktu, içlerinden yürünüyordu.

## Denenen

| | Sonuç |
|---|---|
| Büfeye 12 yönden yürüme | İçine girilmiyor, iki yanından geçiliyor |
| Satın alma | Masaüstü ve `?mobil`: menü açıldı, kahve alındı, 95 ₺ düştü |
| Görüntü | Önden, iki yandan ve 25 m'den; gündüz ve gece |
| Oyundaki üçgen | Büfe 691. Kütüphane 9.003 (üç bankla 72 fazla) |

Kare süresi, "Hızlı" ayar, MacBook Air M2, 1088x538, iki tur:

| | Önce | Sonra |
|---|---|---|
| 14 m'den | 4,30 ve 4,32 ms | 4,03 ve 4,09 ms |
| 25 m'den | 3,73 ve 3,74 ms | 3,61 ve 3,66 ms |

Üçgen yükü (bütün bina örgüsü 0, 1, 2, 3 kez daha çizilerek):

| Bakış | Bugün | +1 kat | +2 kat | +3 kat |
|---|---|---|---|---|
| Kütüphane önü | 0,62 M üçgen, 3,66 ms | 0,73 M, 3,85 | 0,83 M, 3,88 | 0,94 M, 3,93 |
| FENS | 0,71 M, 3,69 | 0,86 M, 3,83 | 1,03 M, 3,94 | 1,18 M, 3,95 |
| Kuşbakışı | 0,99 M, 5,13 | 1,41 M, 5,55 | 1,83 M, 5,96 | 2,24 M, 6,70 |

Kopyalar yerin altına çizildi: ölçülen yalnız üçgen yükü, piksel boyama değil.

## Denenmeyen

Gerçek telefon, Windows ve Linux, `.blend` dosyasını Blender 5.2 ile açmak.
