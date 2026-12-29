// Günün görevleri: her gün üç görev, biri mini oyun, biri iş, biri yarış. Herkese aynı gün aynıları gelir: sunucu yoktur, gün numarasından türer.
// Havuz, liste.js içinde tur:'gunluk' yazan görevlerdir. Saf hesap: oyunu bilmez, tools/test-gorev.mjs dener
import {deste} from '../hafta.js';
const GUN=864e5,TR=3*36e5;
/** görevin grubu ve ekrandaki adı; her gün her gruptan bir görev */
export const GRUP={oyun:'Mini oyun',is:'İş',yaris:'Yarış'};
/** t anının günü: no ve bit (ms). Gece yarısı Türkiye saatiyle (UTC+3) değişir */
export function gun(t=Date.now()){const no=Math.floor((t+TR)/GUN);return{no,bit:(no+1)*GUN-TR}}
export const gunlukMu=g=>g.tur==='gunluk'&&!g.dene;
/** o günün görev kimlikleri. Bir gruptaki görevler bitmeden aynısı yeniden gelmez */
export const gunSec=(no,liste)=>Object.keys(GRUP).flatMap((k,i)=>{const H=liste.filter(g=>gunlukMu(g)&&g.grup===k);return H.length?[H[deste(no,H.length,41+i*12)].id]:[]});
