// Basketbolda ve penaltılarda karşıdaki kişi. Oyunlar aynı kişiyi kullanır, her oyun başında adına göre giydirilir.
import {FL} from '../world/people.js';
const SAC=FL.SHORT|FL.LONG|FL.BUN;
/** ad: kampüstekilerden biri; odadaki arkadaşa karşı null */
export function rakipKur(O,ad){const p=O.rakip??=O.crowd.avatar({top:0xf2c21b,bot:0x15171c,flags:FL.SLEEVE|FL.SHORT,no:FL.SKIRT|FL.HOOD|FL.PUFF|FL.STRIPE|FL.BAG|FL.PACK|FL.CHAIN|FL.LONG|FL.BUN|FL.CUP|FL.CAP|FL.GLASS}),k=ad==='Selin';
  p.f=p.f&~SAC|(k?FL.BUN:FL.SHORT);p.bd=k?.4:.2;p.sc=k?.96:1.03;p.w=k?.94:1.03;O.crowd.dirty=true;return p}
