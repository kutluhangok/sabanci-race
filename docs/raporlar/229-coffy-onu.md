# Coffy ve Starbucks önü (#229)

![Önce ve sonra](229-coffy-onu.webp)

Solda önce, sağda sonra: FASS ile kütüphane arası, Coffy, kütüphanenin güney yüzü, Starbucks meydanı.

## Gerçekte

| Yer | Street View | Ne görünüyor |
|---|---|---|
| FASS ile kütüphane arası | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8903950,29.3774800&heading=154&pitch=0&fov=90) | Yol, FASS'ın alt katı, kütüphanenin girişi ve taş banklar tek düzlükte |
| Kütüphanenin güneyi | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.889530,29.377296&heading=340&pitch=4&fov=90) | Zemin batıya bir kat iniyor, camlı kapı alt katta |
| Kütüphanenin kuzeybatısı | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.890653,29.376653&heading=140&pitch=2&fov=90) | İki sıra pencere, alttaki üsttekiyle aynı boyda |
| Starbucks meydanı | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8915790,29.3803180&heading=140&pitch=0&fov=90) | Doğuya hafifçe yükselen dalgasız meydan |

## Yapılan

- **Kot:** kütüphanenin giriş katı, önündeki meydan, Coffy'nin önü ve FASS'ın batı revağı 17,30 m'de (`tools/build-map.py`, `BMF` ve `bilgiKot`). Eskiden 14,6-17,4 m arasındaydı.
- **Kütüphane 2,3 m yükseldi.** Kapının altı 0,8 m gömülüydü; modeldeki tuğla üst çizgisi artık fotoğraftaki gibi yerden 3,7 m yukarıda. Alt kat pencereleri kırpık boylarından tam boya (1,85 m) geldi, güneydeki camlı kapı zemine indi, çizgili taş zemine kadar sürüyor. 11.446 üçgen (eskiden 10.970, sınır 25.000).
- **Zemin** kuzeydeki yay boyunca ve güney yüzünde yükleme kapısından sonra batıya bir kat iniyor. Göl tarafı yerinde kaldı. Servis yolunun son 25 metresi kapıya kadar 0,8 m yükseldi.
- **Coffy ve taş banklar** yeni kotta. Banklar eskiden yokuşa gömülüydü.
- **Yaya tarifi** bankların arasından geçiyor. Bir çizgi eskiden bankın içinden geçiyordu.
- **Starbucks meydanı** binanın önünde 32,40 m, doğudaki yola kadar %4,4 tek eğim. Ortasındaki 30 cm'lik çukur ve dalga gitti. Dükkânın zemini 32,18 m'den 32,47 m'ye çıktı.
- **Rampa:** kapının önündeki kaldırım rampadan yüksekse aradaki boşluktan gökyüzü görünüyordu (`src/world/ic/ortak.js`), kapandı.

## Denenen

- 26 yürüyüş: kütüphanenin iki kapısından girip çıkma, içeriden kapıdan kapıya, revak, kuzey yayı, güney yüzü, servis yolu, Starbucks'ın içi, meydan, Üniversite Merkezi'nin tenteli kapısı.
- Yedi yaya tarifi baştan sona yüründü.
- Arabayla ana kapıdan ve yükleme kapısından girildi, servis yolundan çıkıldı.
- Coffy'de ve Starbucks'ta menü açıldı.
- Gündüz ve gece görüntüleri.

## Gerçeğinden farklı kalanlar

- 17,30 m ölçüm değil, FASS'ın alt katının oyundaki kotu.
- Göl tarafında zemin gerçeğinden 1,5 m kadar alçak: cam yüzün altındaki taş kuşak daha yüksek görünüyor.
- Kütüphanenin doğusundaki alçak çiçeklik ve güneydeki taş merdiven yok, yerlerinde kaldırım ve yokuş var.
