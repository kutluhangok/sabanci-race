// Gezintiye başlanan yerler: [ad, x, y, bakış]. Yaya bu noktada, arabası en yakın yolda başlar.
// x doğu, y kuzey; bakış sahnedeki açı (0 doğu, -π/2 kuzey). Yeni yer sona eklenir, seçim sırasıyla kaydedilir
export const DOGMA=[
 ['Ana kapı',-388.6,-262,-1.5],
 ['B2 Yurdu',132.5,131.7,.74],
 ['Üniversite Merkezi',78,36.6,-.34],
 ['Bilgi Merkezi',-81.7,-142.3,2.85],
 ['Göl',-253,319,.93],
 ['FENS',55.6,-59.8,1.28]];
export const dogma=i=>DOGMA[i]||DOGMA[0];
