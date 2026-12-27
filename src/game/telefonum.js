// Telefonum uygulaması: duvar kağıdı (hazır resimler ya da Galeri'den fotoğraf), bildirim ve zil sesi. Telefon ile araç ekranı aynı seçimi kullanır.
// Kayıt: store 'telefon' {duvar, mesaj, davet}. duvar: HAZIR'daki ad ya da 'foto:<Galeri kimliği>'; mesaj ve davet: sesler.js TELEFON listesindeki ses
import {TELEFON} from '../ses/sesler.js';
import {fotoBul,fotolar} from './foto.js';
import {snd,store} from './state.js';

/** ad: [görünen ad, resim varsa dosyası (public/duvar), yoksa renk geçişi] */
const HAZIR={mavi:['Mavi',null,'linear-gradient(165deg,#14306e,#1c5fc4 55%,#69a7d8)'],koyu:['Koyu',null,'linear-gradient(170deg,#15181d,#2a3038 60%,#3b434d)'],gol:['Göl',1],aksam:['Gün batımı',1],merdiven:['Renkli merdiven',1],bahce:['Bahçe',1],festival:['Festival',1],gece:['Gece',1]};
const dosya=ad=>new URL(`duvar/${ad}.webp`,document.baseURI).href,PERDE='linear-gradient(rgba(8,12,20,.20),rgba(8,12,20,.34))'; // yazı açık resimde de okunsun
const T=(()=>{const o=store.get('telefon',null)||{},r={duvar:Object.hasOwn(HAZIR,o.duvar)||/^foto:\d+$/.test(o.duvar)?o.duvar:'mavi'};for(const k in TELEFON)r[k]=TELEFON[k].some(q=>q[0]===o[k])?o[k]:k;return r})();
const sakla=()=>store.set('telefon',T);
let adr=null,no=0;
const koy=v=>document.documentElement.style.setProperty('--duvar',v);
/** seçili duvar kağıdını ekrana koyar; silinmiş ya da açılamayan fotoğrafın yerine Mavi gelir */
async function uygula(){const s=++no,d=T.duvar;let v=HAZIR.mavi[2],u=null;if(d.startsWith('foto:')){const f=await fotoBul(+d.slice(5)).catch(()=>null);if(s!==no)return;if(f)v=`${PERDE},url(${u=URL.createObjectURL(f.blob)}) center/cover`}else{const h=HAZIR[d];v=h[1]?`${PERDE},url(${dosya(d)}) center/cover`:h[2]}
  koy(v);if(adr)URL.revokeObjectURL(adr);adr=u}
const sesler=()=>{snd.secim={mesaj:T.mesaj,davet:T.davet}};
sesler();setTimeout(uygula); // foto.js bu dosyayla birbirini çağırır: yüklenmesi bitsin
const sec=d=>{T.duvar=d;sakla();uygula();snd.cal('sec')};
export const duvarFoto=id=>T.duvar==='foto:'+id;
export const duvarYap=id=>sec('foto:'+id);
/** Galeri'den silinen fotoğraf duvar kağıdıysa Mavi'ye dönülür */
export const duvarSil=id=>{if(duvarFoto(id)){T.duvar='mavi';sakla();uygula()}};

/** ekran: phone.js UYG'den çağrılır. adres: blob için sayfa kapanınca silinen adres */
export function telefonum(ic,{el,dug,adres}){
  const g=el('div','fgr dv'),hepsi=[],resim=(d,ad,bg)=>{const b=dug('',()=>{sec(d);isaret()});b.style.background=bg;b.append(el('span','',ad));b.setAttribute('aria-label',`Duvar kağıdı: ${ad}`);hepsi.push([b,d]);return b},isaret=()=>{for(const[b,d]of hepsi){b.classList.toggle('on',T.duvar===d);b.setAttribute('aria-pressed',T.duvar===d)}};
  for(const d in HAZIR){const[ad,r,renk]=HAZIR[d];g.append(resim(d,ad,r?`url(${dosya(d)}) center/cover`:renk))}
  const f=el('p','al','Kamerayla çektiğin fotoğraflar da burada çıkar.');ic.append(el('h3','','Duvar kağıdı'),g,f);isaret();
  fotolar().then(L=>{if(!g.isConnected||!L.length)return;f.remove();for(const q of L)g.append(resim('foto:'+q.id,q.yer,`url(${adres(q.blob)}) center/cover`));isaret()});
  for(const[k,bas,not]of[['mesaj','Bildirim sesi','Telefona mesaj gelince çalar.'],['davet','Zil sesi','Arkadaşın seni oyuna çağırınca çalar.']]){const B=TELEFON[k].map(([s,ad])=>{const b=dug('',()=>{T[k]=s;sakla();sesler();boya();snd.cal(k)},'sr');b.append(el('span','',ad),el('i'));return[b,s]}),boya=()=>{for(const[b,s]of B){const v=T[k]===s;b.classList.toggle('on',v);b.setAttribute('aria-pressed',v);b.lastChild.textContent=v?'Seçili':''}};
    ic.append(el('h3','',bas),...B.map(q=>q[0]),el('p','al',not));boya()}}
