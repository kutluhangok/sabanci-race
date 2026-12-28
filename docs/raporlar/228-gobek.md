# Göbek düz (#228)

![Önce ve sonra](228-gobek.webp)

Solda önce, sağda sonra.

**Sorun:** Göbeğin yükseklik verisi 25 m aralıklı. Halka yolu Rektörlük tarafında 10,9 m, göl tarafında 7,8 m kotundaydı, araba yan yatarak dönüyordu.

**Gerçekte:** Street View'da ada, halka yolu ve kaldırım tek düzlükte ([göl tarafından](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8925000,29.3763500&heading=200&pitch=0&fov=90), [batıdan](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8922000,29.3760000&heading=60&pitch=0&fov=90), [Rektörlük tarafından](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8922500,29.3765500&heading=300&pitch=0&fov=90)).

**Yapılan** (`tools/build-map.py`, `GOB` ve `gobekKot`):
- Ada, halka yolu ve kaldırım 8,40 m kotunda düz (merkezden 31 m'ye kadar).
- Doğudan gelen yol (7,8-8,4 m), batıdan gelen yol ve Rektörlük'ün önü (8,8 m) bu kota yumuşak bağlanıyor.
- Göbeğin 40 m doğusundaki çatalda yan yollar, asfaltları ayrılana kadar ana yolun kotunda. Göle inen yol erken alçalıp ana yolu 0,6 m yana yatırıyordu; enine fark şimdi en çok 4 cm.
- Göl tarafında çim kaldırımdan sonra kıyıya iniyor. En dar yerinde (merkezin kuzeyi) 5 m'de 5 m iner, çünkü gölün yüzeyi 2,93 m'de ve yerinde kaldı.

**Tahmin:** 8,40 m bir ölçüm değil. Bağlanan üç yolun ortasına ve göle göre seçildi.
