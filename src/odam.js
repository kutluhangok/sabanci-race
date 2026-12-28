// Yurt odasına alınan eşyalar: ne var, kaça, kimde. Saf işlevler; s kayıttır (src/kayit.js). Çizimi src/world/ic/oda-esya.js, ekranı src/game/odam.js
// Para yalnız kilitli modlarda (src/galeri.js) istenir. Kayıt: 'odaEsya' {eşya: 1 odada, 0 kaldırıldı}
import {ODA} from './denge.js';
import {kilitliMod} from './galeri.js';
import {bakiye,islem} from './para.js';
/** [kimlik, ad, telefondaki açıklama] ucuzdan pahalıya */
export const ESYA=[['harita','Dünya haritası','Kitaplığın üstündeki duvara.'],['lamba','Ayaklı lamba','Köşeye sıcak bir ışık.'],['hali','Büyük halı','Eskisinin üstüne serilir.'],['puf','Puf','Pencerenin önüne.'],['neon','Neon yazı','Duvarda, gece gündüz yanar.'],['pikap','Kitaplık ve pikap','Üstünde plak dönüyor gibi durur.'],['dolap','Mini buzdolabı','Kapının yanına, üstünde iki magnet.'],['gitar','Gitar','Duvara yaslı durur.']];
const kayit=s=>{const o=s.get('odaEsya',{}),r={};for(const[k]of ESYA)if(o?.[k]===1||o?.[k]===0)r[k]=o[k];return r};
export const esyaFiyat=(s,k)=>kilitliMod(s)?ODA[k]:0;
export const esyaVar=(s,k)=>k in kayit(s);
/** şu an odada duranlar */
export const odadaki=s=>new Set(Object.entries(kayit(s)).filter(q=>q[1]).map(q=>q[0]));
/** alındıysa true; para yetmezse ya da zaten varsa kayda dokunulmaz */
export function esyaAl(s,k){const q=ESYA.find(q=>q[0]===k),f=esyaFiyat(s,k);if(!q||esyaVar(s,k)||bakiye(s)<f)return false;s.set('odaEsya',{...kayit(s),[k]:1});if(f)islem(s,q[1],-f);return true}
/** alınmış eşyayı kaldır ya da yerine koy; satılmaz */
export function esyaKoy(s,k,v){if(!esyaVar(s,k))return false;s.set('odaEsya',{...kayit(s),[k]:v?1:0});return true}
