# Saate göre kalabalık (C6, #51)

![Solda saat 10.00, sağda öğlen ve ders arası](51-saate-gore-kalabalik.webp)

Üstte yemekhane: solda 10.00, sağda 12.42. Altta ana yol: solda ders saati, sağda ders arası.

## Günün akışı

Sayılar o saatte yerinde olan kişi, "en çok" sütunu önceden günün her saatinde duran sayı.

| Yer | En çok | 03.00 | 08.30 | 10.00 | 10.42 | 12.42 | 15.30 | 18.30 | 22.00 |
|---|---|---|---|---|---|---|---|---|---|
| Yemekhane | 152 | 3 | 33 | 10 | 13 | 152 | 22 | 129 | 3 |
| Lokantalar | 191 | 15 | 22 | 23 | 44 | 191 | 87 | 191 | 122 |
| Kafeler | 109 | 6 | 46 | 80 | 85 | 85 | 109 | 87 | 54 |
| Derslikler | 215 | 6 | 151 | 201 | 206 | 65 | 204 | 69 | 18 |
| Kütüphane | 52 | 13 | 21 | 31 | 34 | 42 | 49 | 52 | 45 |
| Yurt | 31 | 10 | 9 | 10 | 11 | 12 | 14 | 23 | 31 |
| Spor Merkezi | 50 | 3 | 13 | 16 | 17 | 20 | 24 | 50 | 30 |
| Açık alanlar | 58 | 3 | 32 | 38 | 45 | 58 | 55 | 46 | 19 |
| Oyuncunun çevresinde yürüyen | 26 | 3 | 150 | 30 | 150 | 150 | 30 | 60 | 14 |

Ana yollarda 80 metre içinde görünen yürüyen sayısı (üç yerin ortalaması): önce 2,9; şimdi derste 3,5, ders arasında 21, gece 1,1.

## Kare süresi

MacBook Air M2, 1280x720, saat 10.42. Dört yürüyen sayısı karışık sırayla, 8'er kez ölçüldü; ortanca, ms.

| | 26 yürüyen (önceki) | 60 | 90 | 150 |
|---|---|---|---|---|
| Hızlı, ders binaları | 5,2 | 5,1 | 5,2 | 6,0 |
| Hızlı, Üniversite Merkezi önü | 5,4 | 5,5 | 5,5 | 5,5 |
| Hızlı, ana yol | 5,7 | 5,8 | 5,8 | 5,8 |
| Dengeli, ders binaları | 7,2 | 7,2 | 7,1 | 7,1 |
| Dengeli, Üniversite Merkezi önü | 9,3 | 8,5 | 8,6 | 8,7 |
| Dengeli, ana yol | 8,5 | 7,9 | 8,0 | 8,0 |

- 6,0'lık satırda en düşük süre 5,1 (26 yürüyende 5,0). Zayıf bilgisayarlar için "Hızlı" ayarında sınır yine de 60.
- Kalabalığın işlemci süresi kare başına 0,08 ms'den ders arasında 0,38 ms'ye çıkıyor, gece 0,03 ms.
- Oturan ve duran insanların en dolu hâli önceki sayı; yeni insan eklenmedi.

## Gelip gitme

Kişiler yalnız oyuncu o yana bakmıyorken değişir. Oyuncu dönerken bir gün hızla geçirildi: 2.081 kişi değişti, göz önünde değişen olmadı.

**Denenmedi:** gerçek telefon, zayıf ekran kartı.
