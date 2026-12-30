# Seralar, Hangar ve servis alanı (#93, birinci bölüm)

![Önce ve sonra](93-seralar-hangar.webp)

Solda önce, sağda sonra: seralar güneyden, yanındaki bina, kuşbakışı, Hangar batıdan, Hangar kuzeyden, araç bakım yeri, doğudaki kulübe.

## Gerçekte

| Yer | Bağlantı | Ne görünüyor |
|---|---|---|
| Seralar, güney | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8897977,29.3798711&heading=338&pitch=3&fov=35) | İnce gri çelik, alçak beşikler, cephede panjur (2014) |
| Seralar, üstten | [aç](https://www.google.com/maps/@40.889990,29.379600,45m/data=!3m1!1e3) | Yan yana dar beşikler, batıda koyu düz çatılı uzun bina |
| Sera binası, batı | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8897763,29.3790529&heading=52&pitch=2&fov=25) | Tuğla çizgili köşeler, yüksekte küçük bant pencereler |
| Sera binası, güney | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8898543,29.3794525&heading=20&pitch=0&fov=80) | Penceresiz duvar, küçük panjur, önünde istinat duvarı |
| Hangar, batı | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8884148,29.3782962&heading=88&pitch=2&fov=35) | Beyaz oluklu sac, mavi üçgen alın, direkli saçak (2021) |
| Hangar, kuzey | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8885999,29.378446&heading=88&pitch=0&fov=60) | Uzun saçak, sıra sıra küçük pencere ve kapı (2023) |
| Araç bakım yeri | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8882191,29.3782048&heading=60&pitch=0&fov=90) | Önü açık iki göz, siyah alınlık, içeride damalı şerit (2021) |
| Doğudaki kulübe | [aç](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.8937764,29.3867759&heading=295&pitch=0&fov=80) | Çitin arkasında açık gri sac kutu (2025) |

## Yapılan

| Yapı | Oyundaki üçgen | Sınır |
|---|---|---|
| `sera-ve-binasi` | 334 | 1.500 |
| `sera-ve-binasi-2` | 670 | 1.500 |
| `sera-ve-binasi-3` | 554 | 1.500 |
| `sera-ve-binasi-4` | 580 | 1.500 |
| `shuttle-alani-barakalari` (Hangar) | 1.100 | 1.500 |
| `shuttle-alani-barakalari-3` | 326 | 1.500 |
| `kulube-dogu` | 96 | 1.500 |

- **Seralar:** üç geniş beşik yerine altı dar beşik, gri çelik, panjurlar.
- **Sera binası:** kiremit çatı kalktı; düz çatı, tuğla çizgiler, bant pencereler.
- **Hangar:** beyaz sac, mavi köşeler, batıda mavi alın, iki yanda direkli saçak. İçindeki Muzikus ve dans stüdyosu değişmedi.
- **Araç bakım yeri:** kiremit çatılı kapalı kutu yerine önü açık iki göz. Alınlıktaki firma adı yazılmadı.
- **Kulübe:** kiremitli ev yerine sac kutu.

## Denenen

- `npm run build`, `npm test`, `npm run test:acilis` geçti.
- 16 yürüyüş: Hangar'ın iki kapısı (giriş ve çıkış), iki saçağın altı, bakım yerinin iki gözü, seraların arası; duvarların hepsi kapalı.
- Hangar, bakım yeri ve seralara gündüz ve gece, Hangar'ın iki odasına içeriden bakıldı.
- Kare süresi ve telefon ölçülmedi. Yedi yapının toplamı 3.660 üçgen.

## Tahmin

- Sera binasının doğu cephesinin (avlu tarafı), seraların kuzeyinin ve Hangar'ın arka yüzlerinin fotoğrafı yok; pencere ve kapı yerleri tahmin.
- Hangar'ın saçağı gerçekte biraz daha alçak görünüyor. Stüdyonun tavanı 3,3 m olduğu için indirilmedi.
- Seraların önündeki istinat duvarı ve yükselti yapılmadı, harita dosyası değişmeden olmuyor.

## Kalan

| Yapı | Neden kaldı |
|---|---|
| `barakalar-toprak-yol-1`, `-2`, `konteynerler`, `kulube-machine-shop-kuzeyi`, `kulube-tenis-kortu-dogusu`, `kuzeybati-kapi-barakasi-1`, `-2`, `aritma-tesisi` | Oyunda hiç yoklar, yerlerinde çim var. Ham haritada (`data/raw/osm.json`) o yerlerde bina kaydı yok. Eklemek `tools/build-map.py` ister. Kuzeybatı kapısındaki ikisi uyduda da görünmüyor |
| `kulube-guneydogu` | Aynı yeri #92'de kurulan `teknik-bina` kaplıyor |
| `shuttle-alani-barakalari-2` | Oyunun oto yıkaması. Gerçekte oto yıkama `-3` numaralı yapı, burada mavi çatılı küçük bir prefabrik var. Taşınması ekip kararı |
| `shuttle-alani-barakalari-4`, `-5` | Subway ve Pizza Bulls; tabelaları ve eşyası oyun kodunda, ayrıca taşınmalı |
