// Paralı parçalar: hangi araba için ne alınmış, yenisi kaça. Saf işlevler; s kayıttır (src/kayit.js), ekranı src/game/garage.js
// Para yalnız kilitli modlarda (src/galeri.js) istenir, Sandbox ve odalar ücretsizdir. Kayıt: 'tune_<araba>' takılı olanlar, 'alinan_<araba>' alınanlar ('c1': boyanın 1. seçeneği)
import {PARTS,decode,encode} from './car/tune.js';
import {PLAKA,parcaFiyat} from './denge.js';
import {kilitliMod} from './galeri.js';
import {bakiye,islem} from './para.js';
const kod=t=>PARTS.filter(([k])=>t[k]).map(([k])=>k+t[k]);
/** oyuncunun bu arabadaki parçaları. Takılı olan hep onundur: parçalar paralı olmadan takılanlar da böyle kalır */
export const parcalari=(s,car)=>new Set([...s.get('alinan_'+car,[]),...kod(decode(s.get('tune_'+car,'')))]);
/** t takılırsa ne ödenir: {L: [[parça, ₺]], top, eksik}. plaka: yeni plaka da istendi */
export function hesapla(s,car,t,plaka=false){if(!kilitliMod(s))return{L:[],top:0,eksik:0};const B=parcalari(s,car),L=PARTS.filter(([k])=>t[k]&&!B.has(k+t[k])).map(([k,n])=>[n,parcaFiyat(k,t[k])]);if(plaka)L.push(['Plaka',PLAKA]);const top=L.reduce((a,q)=>a+q[1],0);return{L,top,eksik:Math.max(0,top-bakiye(s))}}
/** öde, tak ve kaydet; ödeneni döndürür. Para yetmezse null, kayda dokunulmaz */
export function tak(s,car,t,plaka=false){const h=hesapla(s,car,t,plaka);if(h.eksik)return null;if(kilitliMod(s)){const A=new Set([...parcalari(s,car),...kod(t)]);if(A.size)s.set('alinan_'+car,[...A])}s.set('tune_'+car,encode(t));
  if(h.top)islem(s,h.L.length>2?`Modifiye: ${h.L.length} parça`:`Modifiye: ${h.L.map(q=>q[0].toLocaleLowerCase('tr')).join(', ')}`,-h.top);return h.top}
