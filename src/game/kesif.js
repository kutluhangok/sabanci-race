// Kampüs turunun oyundaki yüzü: sıradaki daveti telefona yollar, yolu atar, durak bitince kutlar. Sıra ve yazılar src/kesif.js'te.
// Kayıt: store 'tur' {s: açık durak, g: "Bugün olmaz" denenler, h: kutlanan halka}. Yalnız Sandbox'ta ve tek başına
import {bitti,durak,durum,siradaki} from '../kesif.js';
import {DERS} from '../oyun/oyun.js';
import {PLACES} from '../world/landmarks.js';
import {KISI,bildir,gelsin,kisi,sakla} from './mesaj.js';
import {oyun} from './minigames.js';
import {cepAc} from './phone.js';
import {gpsTo} from './roam.js';
import {D,S,seen,snd,store,ui,w} from './state.js';

const ILK=6,ARA=14,HATIRLAT=240;let bek=ILK,hat=HATIRLAT;
const v=()=>({karne:oyun.karne.L,gorulen:seen});
const oku=()=>{const o=store.get('tur',null)||{};return{s:typeof o.s==='string'&&durak(o.s)?o.s:null,g:Array.isArray(o.g)?o.g.filter(durak):[],h:+o.h||0}};
export const durakAd=a=>a.tip==='oyun'?DERS.find(d=>d[0]===a.ne)[2]:a.ne;
/** durağın yeri; birkaç yerde oynanan oyunda davette adı geçene (DERS'teki yer) en yakın olan */
export function durakYer(a){const q=PLACES.find(p=>p[0]===(a.tip==='yer'?a.ne:DERS.find(d=>d[0]===a.ne)[5])),u=o=>Math.hypot(o.x-q[1],o.y-q[2]);return a.tip==='yer'?{x:q[1],y:q[2]}:w.oyunlar.filter(o=>o.id===a.ne).sort((o,z)=>u(o)-u(z))[0]}
/** telefondaki Neler var ve harita için: durum, açık durak */
export const turDurum=()=>store.serbest?{...durum(v()),acik:durak(oku().s)}:null;
/** haritada daveti gelmiş oyun da görünür */
export const davetli=id=>store.serbest&&oku().s==='oyun_'+id;

export function turGit(a){const y=durakYer(a);if(a.tip==='yer')gpsTo(PLACES.findIndex(p=>p[0]===a.ne));else if(y){gpsTo(null,y.x,y.y);if(S.gps)S.gps.n=durakAd(a)}}
/** mesajdaki "Yolu at": teklif açık kalır, yol yeniden istenebilir */
export function turKabul(t){cepAc(false);const a=durak(t.id);if(a)turGit(a)}
/** "Bugün olmaz": durak sona kalır, sıradaki gelir */
export function turGec(t){const K=oku();K.g=[...K.g.filter(i=>i!==t.id),t.id];K.s=null;store.set('tur',K);bek=ARA}

function bitir(K,a){const q=kisi(a.kim),d=durum(v());if(q.t?.tip==='tur')q.t=null;if(S.gps&&S.gps.n===durakAd(a))gpsTo(null);K.s=null;K.g=K.g.filter(i=>i!==a.id);const yeni=d.halka>K.h;K.h=Math.max(K.h,d.halka);store.set('tur',K);sakla();gelsin(a.kim,a.cevap);
  ui.msg(yeni?d.unvan:`${durakAd(a)} tamam`,yeni?d.n===d.top?'Kampüs turu bitti, her yer senin':`Yeni unvanın. Kampüs turu ${d.n}/${d.top}`:`Kampüs turu ${d.n}/${d.top}`,yeni?5:3);snd.cal(yeni?'kazan':'kesif');bek=ARA}
function ac(K,a){K.s=a.id;store.set('tur',K);kisi(a.kim).t={tip:'tur',id:a.id};gelsin(a.kim,a.davet);hat=HATIRLAT}
/** mesajStep çağırır: oyun, iş ya da sınav sürerken hiç gelmez. true: tur sürüyor, başka öneri gelmesin */
export function turStep(dt){const K=oku(),a=durak(K.s);if(D.rehberde)return true;
  if(a){if(bitti(a,v())){bitir(K,a);return true}
    // başka bir öneri ya da yarım kalmış kayıt daveti düşürdüyse yerine konur
    const q=kisi(a.kim);if(q.t?.tip!=='tur'||q.t.id!==a.id){q.t={tip:'tur',id:a.id};sakla()}
    // yola çıkmamış oyuncuya bir kez hatırlatılır
    if(hat>0&&!S.gps&&(hat-=dt)<=0)bildir(KISI[a.kim][0],a.davet,'Mesajlar');return true}
  const y=siradaki(v(),K.g);if(!y)return false;if((bek-=dt)<=0)ac(K,y);return true}
store.modda(()=>{bek=ILK;hat=HATIRLAT});
