# Arabadan çıkan parçacıklar: uygulama planı

> **Uygulayan Claude için:** GEREKLİ ALT BECERİ: `superpowers:executing-plans` ya da `superpowers:subagent-driven-development`. Adımlar `- [ ]` ile izlenir.

**Hedef:** Arabadan çıkan duman, toz, su, ot, yaprak ve kıvılcım birbirinden ayırt edilsin.

**Yapı:** Neyin ne kadar çıkacağı three.js kullanmayan bir kural dosyasında durur ve `npm test` ile denenir. Çizim ayrı dosyadadır: yumuşak ve sert iki havuz. Oyuna bağlantı `src/game/parcaciklar.js` içindedir, `sim.js` yalnız onu çağırır.

**Araçlar:** three.js 0.188, Vite, testler düz Node. Yeni paket yok.

**Tasarım:** [164-parcaciklar.md](164-parcaciklar.md)

## Genel sınırlar

- Sürüş değişmez: aynı girdiyle konum, yön ve hız bire bir aynı kalır.
- Lastik dumanının eşiği 0,75, lastik izinin eşiği 0,22 olarak kalır.
- Jetski serpintisi ve yıkama köpüğü bugünkü gibi görünür.
- Yeni ağ alanı, kayıt anahtarı, ayar, doku ve paket yok.
- Kameradan 90 metreden uzaktaki araçlar parçacık çıkarmaz, oyuncunun arabası hep çıkarır.
- Çizim alfa kanalını değiştirmez (`blendSrcAlpha: Zero`, `blendDstAlpha: One`): `src/goruntu/isik.js` yansımayı oradan okur.
- Emoji yok, efekt abartılı durmaz.
- `src/car/physics.js` Y10 (#158) ile ortak. O iş sürüyorsa 2. görev ondan sonra birleşir.

## Gözden kaçabilecekler

1. Işınlanma, yeniden doğma ve yeni yarış: eski yerin dumanı ekranda kalmaz (3. ve 4. görev).
2. Kaput ve direksiyon kamerası: duman ekranı kapatmaz (3. görev).
3. Duvara dayanıp gaza basmak: araba ilerlemiyorsa kıvılcım çıkmaz (1. ve 2. görev).
4. Havadaki araba: tekerden hiçbir şey çıkmaz (1. görev).
5. Odaya hasarlı arabayla giren arkadaş: girişte kıvılcım çıkmaz (4. görev).

---

### Görev 1: Kurallar

**Dosyalar:** yeni `src/goruntu/parcacik-kural.js`, yeni `tools/test-parcacik.mjs`; `tools/test.mjs` (yalnız çağrı)

**Verdiği:**
- `TUR = {buhar:0, duman:1, toz:2, su:3, ot:4, yaprak:5, kivilcim:6}`
- `OMUR`, tür adından saniyeye: `buhar 1.18, duman 3.5, toz 2.6, su .8, ot .9, yaprak 1.8, kivilcim .45`
- `SERT = new Set(['ot','yaprak','kivilcim'])`
- `butce(kalite, telefon) -> {yumusak, sert, oran}`
- `tekerden({m, slip, hiz, islak, hava, arka}) -> [[tur, saniyedeAdet, yogunluk], ...]`
- `vurusAdet(v) -> number`, `surtmeHizi(vt) -> number` (saniyede adet)
- `hasarNokta(eski, yeni) -> [ileri, yan] | null` (`src/car/hasar.js` bölge sırası)

| Bütçe (yumuşak, sert, oran) | Hızlı | Dengeli | Yüksek |
|---|---|---|---|
| Bilgisayar | 260, 80, 0,5 | 640, 160, 1 | 960, 240, 1,25 |
| Telefon | 140, 40, 0,35 | 180, 60, 0,45 | 240, 80, 0,6 |

- [ ] **1. Testi yaz** (`export function parcacikTest(ok, {Car, Colliders, SPECS, carVsCar})`):

```js
const T=(o)=>Object.fromEntries(tekerden({m:0,slip:0,hiz:15,islak:0,hava:false,arka:true,...o}).map(([t,n,y])=>[t,{n,y}]));
ok(!T({slip:.75}).duman&&T({slip:.76}).duman,'duman eşiği','kayma 0,75');
ok(T({slip:2.5}).duman.y>T({slip:1}).duman.y,'duman koyuluğu','kaymayla artar');
ok(T({m:2}).ot&&T({m:2}).toz&&!T({m:2}).duman,'çim','ot ve toz');
ok(T({m:3}).toz.y>T({m:2}).toz.y&&!T({m:3}).ot,'toprak','çimden yoğun toz, ot yok');
ok(!T({m:3,islak:1}).toz||T({m:3,islak:1}).toz.n<T({m:3}).toz.n/2,'ıslak toprak','toz yarıdan az');
ok(T({islak:1}).su.n>T({islak:1,arka:false}).su.n&&T({islak:1,arka:false}).su.n>0,'ıslak yol','dört teker, önde daha az');
ok(T({islak:1,hiz:30}).su.n>T({islak:1,hiz:12}).su.n&&!T({islak:.3}).su,'serpinti','hızla artar, 0,35 ıslaklıkta başlar');
ok([0,1,2,3].every(m=>!tekerden({m,slip:3,hiz:30,islak:1,hava:true,arka:true}).length),'havada','hiçbir şey çıkmaz');
ok([0,1,2,3].every(m=>!tekerden({m,slip:0,hiz:0,islak:1,hava:false,arka:true}).length),'dururken','hiçbir şey çıkmaz');
ok(vurusAdet(2.4)===0&&vurusAdet(6)>=4&&vurusAdet(99)===36,'vuruş','2,5 m/sn altında yok, en çok 36');
ok(surtmeHizi(0)===0&&surtmeHizi(5)===0&&surtmeHizi(12)>0&&surtmeHizi(99)===60,'sürtünme','5 m/sn altında yok, en çok 60');
ok(hasarNokta([0,0,0,0,0,0],[.6,0,0,0,0,0])[0]>0&&hasarNokta([0,0,0,0,0,0],[0,0,0,0,0,.6])[0]<0&&hasarNokta([.6,0,0,0,0,0],[.6,0,0,0,0,0])===null,'hasar bölgesi','ön önde, arka arkada, artış yoksa yok');
```

- [ ] **2.** `npm test` çalıştır. Beklenen: `parcacik-kural.js` bulunamadı hatası.
- [ ] **3. Kuralları yaz.** Başlangıç değerleri: duman saniyede 14, yoğunluk 0,16'dan (0,75) 0,34'e (2,5), ıslaklıkla `1-.8*islak` kadar azalır; çim 7 m/sn'den sonra, toprak 4 m/sn'den sonra; serpinti 6 m/sn'den sonra, saniyede `min(24, hiz*.6)`, önde 0,6 katı.
- [ ] **4.** `npm test` çalıştır. Beklenen: hepsi `tamam`.
- [ ] **5.** Kaydet: `Parçacık kuralları ve testleri`

### Görev 2: Çarpma noktası

**Dosyalar:** `src/car/physics.js` (`Colliders.resolve`, `carVsCar`), `tools/test-parcacik.mjs`

**Verdiği:**
- `resolve(car, temas)` ve `carVsCar(A, B, temas)`; `temas` verilmezse bugünkü gibi çalışır.
- `temas(car, x, z, vn, vt)`: dünya konumu, dik hız (artı), yüzey boyunca hızın büyüklüğü. Ağaç ve çalıda çağrılmaz. `carVsCar` her temasta bir kez, `A` ile çağırır.

- [ ] **1. Testi yaz:**
  - Duvara dik 15 m/sn: `temas` çağrılır, `vn > 10`, nokta duvara 0,1 m'den yakın.
  - Duvara 10 derece açıyla 20 m/sn: en büyük `vt > 15`.
  - Duvara dayanıp 3 saniye tam gaz: son bir saniyede `vurusAdet(vn)` ve `surtmeHizi(vt)` hep 0.
  - Ağaca çarpma: `temas` hiç çağrılmaz.
  - Aynı üç sürüş `temas` ile ve onsuz: `[x,z,psi,vx,vy,r].join()` bire bir aynı.
- [ ] **2.** `npm test`. Beklenen: `temas` hiç çağrılmadığı için ilk iki test `HATA`.
- [ ] **3.** İki işleve son parametreyi ekle, hızı darbe uygulanmadan önce oku.
- [ ] **4.** `npm test`. Beklenen: hepsi `tamam`, altı rotanın rakip sonuçları değişmemiş.
- [ ] **5.** Kaydet: `Çarpma noktası ve hızı dışarı verilir`

### Görev 3: Çizim

**Dosyalar:** yeni `src/goruntu/parcacik.js`; `src/goruntu/fx.js` (`Smoke` silinir), `src/game/state.js` (kurulum), `src/game/quality.js` (renk ve bütçe), `tools/test-parcacik.mjs`

**Kullandığı:** 1. görevdeki `TUR`, `OMUR`, `SERT`, `butce`

**Verdiği:** `state.js`'teki `smoke` adı kalır, sınıfı `Parcacik` olur:
- `at(tur, x, y, z, vx, vy, vz, yogunluk)`; `tur` metindir
- `emit(x, y, z, vx, vz, dens, dirt)`: jetski ve yıkama için `buhar`; konum, hız ve boy hesabı eski `Smoke` ile aynı
- `kur(butce)`: havuzları yeniden boyutlar; `sil()`: hepsini söndürür
- `renk(r, g, b)`: göğün duman rengi; `update(dt, h)`; `sayi() -> {yumusak, sert}`: canlı parça

- [ ] **1. Testi yaz** (sahne yerine `{add(){},remove(){}}`):
  - Bütçenin üç katı `at('duman',...)`: `sayi().yumusak` bütçeyi geçmez.
  - 500 kıvılcım, canlı duman sayısını değiştirmez.
  - `sil()` sonrası iki sayı da 0.
  - Her tür `OMUR + 0,1` saniye sonra ölür.
  - `kur()` canlı parça varken küçültür, sonraki `update` hata vermez, konumlarda `NaN` yok.
- [ ] **2.** `npm test`. Beklenen: `parcacik.js` bulunamadı hatası.
- [ ] **3. Sınıfı yaz.** İki `THREE.Points`: yumuşak `renderOrder` 5, sert 6, ikisi de `userData.dyn=1`, boşken `visible=false`.
  - Duman 0,5 m'den 4,5 m'ye, toz 0,5 m'den 3,5 m'ye büyür.
  - Kıvılcım ekrandaki hız yönünde uzar, yerçekimiyle düşer. Ot ve yaprak dönerek düşer.
  - Yumuşak parça kameraya 2,5 m'den yakında sönmeye başlar, 0,8 m'de görünmez.
  - Kıvılcım kendi ışığıyla parlar. Öbürleri göğün rengini alır, gece parlamaz.
- [ ] **4.** `quality.js`: `gokSayi` içinde `smoke.renk(...K.duman)`, `applyQuality` içinde `smoke.kur(butce(opt.quality, PHONE))`.
- [ ] **5.** `npm test` ve `npm run build`. Beklenen: ikisi de geçer.
- [ ] **6.** Oyunda jetski ve araç yıkamayı aç, `development` ile yan yana karşılaştır. Beklenen: fark yok.
- [ ] **7.** Kaydet: `Parçacıklar türlerine göre çizilir`

### Görev 4: Oyuna bağlantı

**Dosyalar:** yeni `src/game/parcaciklar.js`; `src/game/sim.js`, `src/game/multi.js`, `src/game/setup.js`, `src/game/places.js`, `src/game/roam.js` (`teleport`), `src/game/dev.js` (`window.G.smoke`)

**Kullandığı:** 1-3. görevlerin verdikleri

**Verdiği:**
- `temas(car, x, z, vn, vt)`: kare boyunca araç başına en sert vuruşu ve en hızlı sürtmeyi tutar
- `aracParcacik(e, dt)`: teker, kaput ve biriken temas; `effects()` araç döngüsünden çağrılır
- `agacParcacik(it, vx, vz, cali)`: ağaçta 12, çalıda 5 yaprak

- [ ] **1.** `sim.js`: `effects()` içindeki kaput ve teker satırlarını `aracParcacik(e, dt)` ile değiştir, lastik izi satırı aynen kalsın. `step()` içindeki oyuncu, rakip ve araç-araç temaslarına `temas` ver. `col.onTree` yaprağı `agacParcacik` ile çıkarsın.
- [ ] **2.** Vuruş kıvılcımı araç başına 0,15 saniyede en çok bir kez çıkar: sürüş saniyede 240 adım, aynı çarpma çoğalmasın. Adetler `butce().oran` ile çarpılır.
- [ ] **3.** `multi.js`: hasar değişince `hasarNokta(eski, yeni)` noktasından 10 kıvılcım. `e.hs` daha tanımsızsa (arkadaş yeni girdi) çıkmaz.
- [ ] **4.** `smoke.sil()` çağrısı: `setup()`, `respawn()` ve `teleport()`.
- [ ] **5.** `npm run build`, `npm test`, `npm run test:acilis`. Beklenen: üçü de geçer.
- [ ] **6. Oyunda bak**, gündüz, gün batımı ve gece: drift, çim, toprak, yağmurda 50 ve 120 km/s, duvara sürtme, dik çarpma, ağaç, kaput kamerası, ışınlanma, yeni yarış, `?mobil`.
- [ ] **7.** İki sekmeyle bir odada arkadaşın driftine ve çarpmasına bak, hasarlı arabayla yeniden gir.
- [ ] **8.** Kaydet: `Parçacıklar sürüşe ve çarpmaya bağlandı`

### Görev 5: Ölçüm ve belgeler

**Dosyalar:** tasarım dosyası (ölçüm bölümü), `docs/gelistirme.md`, `docs/decisions.md`

- [ ] **1.** `development`'ta ve bu dalda aynı driftin ortasında, havuz doluyken `G.bench(60)` ile üç kaliteyi ölç. `development`'ta `smoke` geçici olarak `window.G`'ye açılır, o satır gönderilmez.
- [ ] **2.** Sınır: "Hızlı" yavaşlamaz (en çok 0,1 ms), "Dengeli" en çok 1,5 ms uzar. Aşarsa önce duman boyu, sonra bütçe küçülür ve yeniden ölçülür.
- [ ] **3.** `gelistirme.md` tablosuna üç yeni dosyayı, `decisions.md`'nin en altına şunları yaz: seçilen yaklaşım, eşiğin değişmemesi, kalkış dumanı ve egzoz alevinin olmaması, arkadaşın kıvılcımının hasardan bulunması.
- [ ] **4.** `npm run build`, `npm test`, `npm run test:acilis`. Beklenen: üçü de geçer.
- [ ] **5.** Kaydet: `Parçacıklar: ölçüm, belgeler ve kararlar`. PR hedefi `development`; denenmeyenler (gerçek telefon, Intel kart) PR'da yazılır.
