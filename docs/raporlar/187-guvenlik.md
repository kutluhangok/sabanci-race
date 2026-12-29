# G8 · Güvenlik ve tutanak (#187)

Kampüs güvenliği artık yalnız kapıyı kırınca değil, gözünün önünde yapılanlara da kızıyor. Yakalanan oyuncunun telefonuna tutanak maili geliyor.

| Sebep | Nasıl başlar | Ceza |
|---|---|---|
| Hız | Güvenlik görürken 54 km/s üstü: önce uyarı, sürerse kovalama | 80 ₺ + aşılan her km/s için 2 ₺, en çok 180 ₺ |
| Güvenlik aracına çarpmak | Hemen; araç bize çarptıysa sayılmaz | 200 ₺ |
| Ana kapıyı kırmak | Hemen | 200 ₺ |
| Drift, uzun korna | Güvenlik görürken sürdürünce | 80 ₺, 50 ₺ |
| 25 saniyeden uzun kaçıp yakalanmak | Tutanağa eklenir | 50 ₺ |

Bir tutanak 300 ₺'yi geçmez. Para yetmezse olan kadarı kesilir.

## Kaçmak
Şeridin altındaki çubuk izdir: güvenliğin gözünden uzaklaşınca boşalır, bitince kurtulursun. Durana hemen, yavaş gidene yanında birkaç saniye kalınca yetişir. Bir dakikadan sonra güvenlik yorulur.

Zorluk, kampüs yollarında rastgele rotalarla giden yapay bir sürücüyle ölçüldü (her satır 30 kovalamaca, güvenlik sürücünün hemen arkasından başlıyor):

| Sürücü (en yüksek hız) | Yoldaki ortalama | Kaçan | Ortanca süre |
|---|---|---|---|
| 45 km/s | 40 km/s | 0 / 30 | 18 sn |
| 65 km/s | 54 km/s | 0 / 30 | 28 sn |
| 90 km/s | 66 km/s | 20 / 30 | 45 sn |
| 120 km/s | 72 km/s | 29 / 30 | 19 sn |
| 150 km/s | 78 km/s | 29 / 30 | 18 sn |

Yapay sürücü hiç kaza yapmaz ve yoldan çıkmaz, gerçek oyuncu için biraz daha zordur. Ayar `src/world/raid.js` içindeki `KOV`.

## Bilinenler
- Güvenlik aracı binalara çarpmaz, yolu izler ve seni görünce düz gelir.
- Odada herkesin güvenliği kendine aittir, arkadaşının kovalandığını görmezsin.
- Yaya görevliler, çimde sürme ve yanlış park eklenmedi.
