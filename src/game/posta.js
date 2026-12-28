// Telefondaki Posta: şimdilik yalnız güvenliğin tutanakları. Kayıt: store 'posta', yenisi başta. Bildirimi guvenlik.js çıkarır, sayfayı phone.js açar
import {tl} from '../para.js';
import {SUC,EN_POSTA,postaOku} from '../tutanak.js';
import {store} from './state.js';
let L=[];const yukle=()=>{L=postaOku(store.get('posta',[]))},sakla=()=>store.set('posta',L);yukle();store.modda(yukle);
export const postalar=()=>L,okunmamisPosta=()=>L.reduce((a,m)=>a+(m.y?1:0),0);
export function postaEkle(m){L=[{...m,y:1},...L].slice(0,EN_POSTA);sakla()}
export const konu=m=>`Tutanak: ${SUC[m.L[0][0]][0]}`;
const no=m=>String(m.no).padStart(4,'0');
let acik=null;
export const postaKapat=()=>{const v=acik!==null;acik=null;return v};
/** phone.js çağırır; el ve dug onun yardımcıları */
export function posta(ic,tik,{el,dug,yenile}){const m=L.find(q=>q.no===acik);
  if(!m){acik=null;if(!L.length)ic.append(el('p','al','Posta kutun boş. Güvenlikle aran iyi demek ki.'));for(const q of L){const b=dug('',()=>{acik=q.no;yenile()},'sr ks'),a=el('i','av','G'),s=el('span','','Kampüs Güvenliği');a.style.background='#16233f';s.append(el('small','',konu(q)));b.append(a,s);if(q.y)b.append(el('em','rz','1'));ic.append(b)}const n=L.length,o=okunmamisPosta();tik(()=>{if(L.length!==n||okunmamisPosta()!==o)yenile()});return}
  if(m.y){m.y=0;sakla()}ic.append(el('p','al',`Kampüs Güvenliği, ${m.gun} ${m.saat}`));
  const k=el('div','ttn'),bas=el('div','tb'),satir=(a,b,c='')=>{const r=el('div','ts '+c);r.append(el('span','',a),el('b','',b));k.append(r)};bas.append(el('b','','TUTANAK'),el('span','',`No ${no(m)}`));k.append(bas);
  satir('Plaka',m.plaka);satir('Yer',m.yer);if(m.hiz)satir('Ölçülen hız',`${m.hiz} km/s`);k.append(el('hr'));for(const[s,t]of m.L)satir(SUC[s][0],tl(t));satir('Toplam ceza',tl(m.top),'tt');
  k.append(el('p','','Görevlinin notu: '+m.not),el('i','dmg','İŞLENDİ'));ic.append(k,el('p','al',m.serbest?'Serbest modda para sınırsız, ceza kesilmedi.':m.kesilen<m.top?`Hesabında ${tl(m.kesilen)} vardı, o kadarı kesildi. Kalanı silindi.`:`${tl(m.kesilen)} hesabından kesildi.`))}
