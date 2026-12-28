# Mini oyunlar arkadaşa karşı (#125, #126)

**Durum:** kampüsteki yerinden çalışıyor. Katalogdan açılması ve yapay zekânın üç zorluğu O2 (#120) ile gelecek.

## Nasıl oynanıyor

Odadayken bir oyunun başına gidip E'ye basınca "Tek başına" ya da "Arkadaşlarla" sorulur.

| Oyun | Arkadaşlarla |
|---|---|
| Final sınavı, Ders kaydı, Barista, Tepsi, Dans, Balık tutma, Grup projesi, Gym | 2-4 kişi aynı anda oynar, puanlar köşedeki listede yan yana gelir |
| Yer kapma | 2-4 kişi aynı salonda. Arkadaşlar yapay rakiplerin yerine geçer, boş kalan yeri yapay rakip doldurur. 30 saniyeyi ilk dolduran bitirir |
| Basketbol | 2 kişi, kafa topu ve tavladaki davetle |

- Çağrılan oyuncu nerede olursa olsun oyunun yerine gelir.
- Herkese aynı sorular, siparişler, notalar ve balıklar çıkar.
- Rakibin puanı oyun sürerken görünmez, bitirince görünür. Erken bitiren sonuç ekranında bekler, isterse çıkar.
- Ayrılan oyuncu "ayrıldı" yazar, ötekileri bekletmez. Yer kapma'da kurucu ayrılırsa oyun o andaki sürelerle biter.
- Yarışta Gym'in ağırlığı herkeste aynıdır, Balık tutma'da yeni balık ödülü sayılmaz.

## Bilinen sınırlar

- **Dans:** notalar aynı, ama hız çalan şarkıdan gelir. Radyoları farklı olanların temposu da farklıdır.
- **Ders kaydı:** kontenjanın erimesinde küçük bir rastgelelik kişiye özel kaldı.
- Puanı oyuncunun tarayıcısı söyler; arkadaş arasında hile denetimi yok.

## Dosyalar

- `src/oyun/skor-yaris.js`: lobi, ortak tohum (`oyun.tohum(k)`), puan alışverişi. Yeni oyun `SKOR` listesinin **sonuna** eklenir.
- `src/oyun/yer-mac.js`: Yer kapma'nın kuralları, ekransız. `yer.js` yalnız çizer.
- `src/oyun/basket-mac.js`: `paket`, `uygula`, `tah`. Konuk şutta ne kadar bastığını kendi ölçer, gecikme şutu bozmaz.
- `src/oyun/es.js`: `kale` yerine `veri(id,i)`; `OY` listesine basketbol eklendi.

Oyunun içeriğinde `Math.random` kullanma, `this.O.tohum(k)` kullan; tek başına oynanınca zaten `Math.random` döner.

## Ölçümler

`npm test`, gecikmeli bağlantı taklidiyle: Yer kapma'da üç kişinin süreleri 120 ms gecikmede aynı çıkıyor. Basketbolda 8 maçın skoru 90 ms gecikmede iki tarafta aynı.
