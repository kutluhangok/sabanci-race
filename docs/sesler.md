# Sesler

Oyundaki kısa seslerin tek listesi. Kod sesi adıyla ister: `snd.cal('para')`. Notaları `src/ses/sesler.js` içindedir, hiçbir dosya frekansla ses çalmaz.

**Yeni ses:** `LISTE`'ye bir satır, buraya bir satır ekle. `npm test` kodda geçen her adın listede ve bu belgede olduğuna bakar. Seçenekler: `perde` (frekans katı), `siddet` (düzey katı).

Her ses ailesinin bir çalgısı var: arayüz tahta çubuk, para metal, tabak çanak porselen, haber zil, olumsuzluk kapalı ve pes, kutlama üflemeli.

**Arayüz**

| Ses | Ne zaman |
|---|---|
| `tik` | seçim değişti |
| `sec` | seçildi, uygulandı |
| `onay` | iş tamam |
| `hata` | olmadı, yanlış |
| `acil` | telefon ya da pano açıldı |
| `kart` | kart okundu |

**Haber**

| Ses | Ne zaman |
|---|---|
| `mesaj` | telefona mesaj |
| `sohbet` | odada yazı |
| `davet` | arkadaş oyuna çağırıyor |
| `cagri` | araban geldi |
| `bilDamla`, `bilTahta`, `bilKus` | `mesaj` yerine, oyuncu Telefonum'dan seçtiyse |
| `zilMarimba`, `zilMelodi`, `zilEski` | `davet` yerine, oyuncu Telefonum'dan seçtiyse |

**Para ve ödül**

| Ses | Ne zaman |
|---|---|
| `para` | para harcandı ya da kazanıldı |
| `odul` | ödül, yakalanan balık |

**Dünya**

| Ses | Ne zaman |
|---|---|
| `kesif` | yeni yer bulundu |
| `gizli` | gizli yer bulundu |
| `vardin` | hedefe varıldı |
| `gecis` | yarışın yarısı, bölüm geçildi |
| `uyari` | dur, yakalandın, kapı kapalı |
| `duduk` | sus, hakem |
| `deklansor` | fotoğraf çekildi |

**Yarış**

| Ses | Ne zaman |
|---|---|
| `sayim` | geri sayım 3-2-1 |
| `basla` | yarış başladı |
| `direkKoptu` | direk dibinden koptu |
| `direkEgildi` | direk eğildi ama kopmadı |
| `sacDustu` | yıkılan direk ya da levha yere vurdu |
| `levhaKoptu` | levha, çöp kutusu ya da bariyer gövdesi yerinden söküldü |
| `esyaVurdu` | bank ya da plastik bariyer savruldu, yere vurdu |
| `telCit` | tel çit yattı |

**Oyun sonucu**

| Ses | Ne zaman |
|---|---|
| `dogru` | doğru yanıt, tam isabet |
| `olur` | fena değil |
| `adim` | oyunda bir adım; perdesi adımla yükselir |
| `dikkat` | şimdi bas |
| `gol` | gol |
| `yedik` | gol yedik |
| `sut` | topa vuruldu |
| `file` | top fileye ya da tel örgüye değdi |
| `direk` | top direkten döndü |
| `eldiven` | kaleci topu çeldi |
| `tribun` | seyirci golü kutluyor |
| `vah` | gol kaçtı, seyirci iç çekiyor |
| `kazan` | oyun iyi bitti |
| `kaybet` | oyun kötü bitti |
| `mezun` | mezuniyet |

**Kampüs**

| Ses | Ne zaman |
|---|---|
| `kapak` | demir kapak kaydı |
| `damla` | tünelde su damlası |

**Yemekhane**

| Ses | Ne zaman |
|---|---|
| `tabak` | tepsideki kaplar tıkırdıyor, düşmek üzere |
| `kirildi` | kap yere düştü |
| `alkis` | yemekhane alkışlıyor |

**Stil puanı**

| Ses | Ne zaman |
|---|---|
| `stilTemas` | zincire hamle eklendi; perdesi çarpanla yükselir |
| `stilKil` | kıl payı geçiş: yanından esen hava |
| `stilBanka` | zincir hesaba geçti |
| `stilKoptu` | zincir kırıldı |
| `flas` | hız kamerası |

## Sürekli sesler

| Ses | Yer | Neye bağlı |
|---|---|---|
| Motor | `src/ses/motor-ses.js`, işlemci `eng` | Devir, gaz, silindir sayısı ve aracın karakteri (`SES`); `acik` 0 ise hesaplanmaz. Egzoz patlaması açılışta üretilen altı kısa sesten çalınır |
| Lastik | `src/ses/motor-ses.js`, işlemci `las` | Kayma, hız, yolun ıslaklığı |
| Vites, çarpma, ağaç, korna, rüzgâr | `src/ses/audio.js` | Olayın şiddeti |
| Zipline makarası | `src/world/zipline.js` | Hız |
| Tünel uğultusu | `src/world/tunel.js` | Tünelin içinde olmak |

Motor ve lastik AudioWorklet ile çalışır. Şifresiz adreste (Wi‑Fi odası, `http://192.168...`) tarayıcı buna izin vermez; orada eski, daha sade motor sesi çalar.

Kaydedilmiş ses kullanılmaz, hepsi oyunda üretilir. Kayıt kullanılıp kullanılmayacağı #67'de Batu'ya açık soru.
