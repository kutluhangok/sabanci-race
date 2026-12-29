# Işık efektleri, göl ve yağmur bulutları (#29)

## Ne var?

| Efekt | Nerede görünür | Nasıl |
|---|---|---|
| Güneş hüzmeleri | Güneşe bakarken, en çok gün batımında ağaçların arasında | Göğün açık yerleri çeyrek boyda maskelenir, güneşe doğru iki kez süzülür |
| Lens çizgisi | Lambalar, farlar, güneş | Parlama zincirinden yalnız küçük ve parlak noktalar ayrılır, yatayda açılır |
| Ekran uzayı yansıma | Göl ve ıslak yol, kaldırım | Yarım boyda ışın yürütme (Dengeli 20, Yüksek 32 adım) |
| Göl | Dalga, sığ kıyı rengi, kıyı köpüğü, yağmur halkaları | Dalga yalnız ışıkta; yüzey düz kalır, jetski ve kazlar etkilenmez |
| Yağmur bulutları | Yağmur gelirken ufuktan başlayıp göğü kaplar | Üç kat gürültü, güneşe göre açık ve koyu yanlar |
| Bulut gölgesi | Açık gündüz, zeminde yavaşça kayar | `getSunShadow` yamasında iki doku okuması, telefonda yok |

**Düzelen hata:** yağmurda ıslak yol ve camlar hâlâ güneşli, mavi göğü yansıtıyordu. Artık bulutun rengini yansıtıyor, "Hızlı"da ve telefonda da.

## Kod yazarken

- İlk üç efekt `src/goruntu/isik.js` içinde; "Hızlı"da, telefonda ve "Işık efektleri" ayarı kapalıyken hiç çalışmaz. Yansıma geçişi yalnız yol ıslakken ya da göl çizilirken çalışır.
- **Alfa kanalı:** opak malzeme ne kadar yansıttığını `gl_FragColor.a` ile söyler: 1 + yansıma (0-1) ıslak yüzey, 3 göl, 1 ve altı yansıtmaz. 0-1 arası eskisi gibi hareket bulanıklığının payıdır.
- Göl bu yüzden artık saydam değil (eskiden %93 opaktı).
- Dalga formülü `core.js` içindeki `DALGA`; göl malzemesi ve yansıma aynı formülü kullanır, birini değiştirince öbürü de değişir.
- `state.js`'teki kameranın yakın ve uzak sınırı (0,14 ve 9000) `isik.js` içindeki `duz()` işlevinde de yazar.
- Ekranda olmayan şey yansımaz; kenarda yansıma söner ve ortam ışığı kalır. Suda bunun yerine düzlemsel yansıma var ([170-yansima.md](170-yansima.md)); bu yöntem ıslak yolda ve aynalanmayan sularda kalır.

## Hız

1264x625, ms/kare, `G.bench`, altı ölçümün en düşüğü. Önce: `development` 7425f95. Işık efektleri açık, yol sahnesi yağmurlu.

| Intel Iris Xe | Dengeli önce | sonra | Yüksek önce | sonra |
|---|---|---|---|---|
| Göl | 14,4 | 15,3 | 19,3 | 20,0 |
| Islak yol | 12,7 | 13,7 | 16,6 | 17,5 |
| Gün batımı, orman | 10,3 | 10,4 | 14,1 | 14,6 |
| Festival, gece | 15,9 | 16,5 | 20,9 | 21,4 |

"Hızlı"da (Iris Xe) dönüşümlü tekrarda göl, yol ve orman farkı 0,1-0,3 ms. Festival oynak: önce 9,8-10,7, sonra 10,8-11,0. RTX 4060'ta bütün fark 0,2 ms'nin altında, ölçüm oynaklığı içinde.

## Denenen

- Gündüz, akşam, gece; kuru, ıslak ve yağmurlu; göl, yol, orman, festival. Üç kalite ve telefon düzeni (`?mobil`).
- Canlı oyunda yağmurda sürüş ve jetski, ayarın kapatılması, `isik` alanı olmayan eski ayar kaydı.

**Denenmeyen:** gerçek telefon, Safari ve Firefox, iki kişilik oda, uzun süreli oynama.
