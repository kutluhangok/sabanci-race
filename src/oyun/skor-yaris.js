// Odadaki herkesle aynı oyun: lobi, ortak tohum (herkese aynı sorular, siparişler) ve yan yana skorlar. İletileri aktarıcının 'mg' yolundan gider.
import {el} from './oyun.js';import {say} from '../device.js';
/** birlikte oynanan oyunlar; iletide sıra numarası gider, yenisi sona eklenir */
export const SKOR=['sinav','kayit','kahve','tepsi','dans','balik','proje','gym','yer'];
const AD={sinav:'Final sınavı',kayit:'Ders kaydı',kahve:'Barista vardiyası',tepsi:'Tepsi taşıma',dans:'Dans kapışması',balik:'Balık tutma',proje:'Grup projesi',gym:'Gym',yer:'Yer kapma'};
const CEVAP=20,KAL=9;
/** aynı tohumdan her bilgisayarda aynı sayılar çıkar */
export const tohumlu=t=>{let a=t>>>0;return()=>{a=a+0x6D2B79F5>>>0;let x=Math.imul(a^a>>>15,1|a);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}};
/** skoru yüksek olan önde; ayrılan ve bitirmeyen sonda */
export const sirala=L=>[...L].sort((a,b)=>(b.s??-1)-(a.s??-1));
export class Yaris{
  /** c: {net, ui, baslat(id,yer), uygun(), in(): arabadan in, kapat(): açık sonuç ekranını kapat, lobi(veri): lobiyi aç, lobiKapa(), sor(kim,yazı,kabul,ret), sorKapa(kim), cal(ses)} */
  constructor(c){Object.assign(this,c);this.L=null;this.Y=null;this.e=null}
  yolla(i,k,d=[]){this.net.send({t:'mg',to:i,k,d})}
  ad(i){return this.net.peers.get(i)?.n||'Arkadaşın'}
  get odada(){return!!(this.net.play&&this.net.peers.size)}
  // --- lobi
  ac(id,yer=0){if(!this.suruyor)this.sil();this.L={id,yer,ev:1,P:new Map()};this.lobi(this.L)}
  cagir(){const L=this.L;if(!L?.ev||L.t)return;L.t=CEVAP;for(const p of this.net.peers.values()){L.P.set(p.i,'bek');this.yolla(p.i,'ldavet',[SKOR.indexOf(L.id),L.yer])}this.degis?.()}
  /** lobi kapandı */
  birak(){const L=this.L;this.L=null;if(!L)return;if(L.ev){for(const[i,d]of L.P)if(d!=='yok')this.yolla(i,'liptal')}else this.yolla(L.kim,'lret')}
  adim(dt){const L=this.L;if(L?.ev&&L.t>0){L.t-=dt;const D=[...L.P.values()];if(!D.includes('bek')||L.t<=0){if(D.includes('var'))this.basla();else{this.L=null;for(const[i,d]of L.P)if(d==='bek')this.yolla(i,'liptal');this.lobiKapa();this.ui.msg('Kimse gelmedi','Biraz sonra yeniden dene',2.4)}}}
    if(this.kal>0&&(this.kal-=dt)<=0)this.sil()}
  basla(){const L=this.L;if(!L?.ev)return;const V=[...L.P].filter(([,d])=>d==='var').map(([i])=>i);if(!V.length)return;const t=Math.random()*2**31|0;for(const[i,d]of L.P)if(d==='bek')this.yolla(i,'liptal');for(const i of V)this.yolla(i,'lbasla',[SKOR.indexOf(L.id),L.yer,t,this.net.slot,...V]);this.oyna(L.id,L.yer,t,[this.net.slot,...V])}
  oyna(id,yer,t,S){this.L=null;this.lobiKapa();this.Y={id,yer,t,S,ben:null,P:new Map(S.filter(i=>i!==this.net.slot).map(i=>[i,{i,n:this.ad(i),s:null,cik:0}]))};this.kal=0;this.ciz();if(!this.baslat(id,yer))this.kapandi()}
  // --- oyun
  get suruyor(){return!!this.Y&&this.Y.ben===null}
  /** oyunun rastgelesi: yarışta herkeste aynı, tek başına gerçekten rastgele. k: aynı oyunda birbirini kaydırmayacak ayrı diziler */
  tohum(k=0){return this.suruyor?tohumlu(this.Y.t+Math.imul(k+1,7919)):Math.random}
  /** birlikte aynı salonda oynananlar için: sıradaki ilk oyuncu ev sahibi */
  ag(id){const Y=this.Y;if(!this.suruyor||Y.id!==id)return null;return{ev:Y.S[0]===this.net.slot,ben:this.net.slot,evi:Y.S[0],S:Y.S,ad:i=>this.ad(i),var:i=>{const p=Y.P.get(i);return!!p&&!p.cik},yolla:(k,d,i)=>{for(const q of i===undefined?Y.P.values():[Y.P.get(i)])if(q&&!q.cik)this.yolla(q.i,k,d)}}}
  /** oyunun puanı belli oldu */
  bitti(id,s){const Y=this.Y;if(!this.suruyor||Y.id!==id)return;Y.ben=Math.max(0,Math.min(100,Math.round(s)));for(const p of Y.P.values())if(!p.cik)this.yolla(p.i,'lpuan',[Y.ben]);this.bak()}
  /** oyun ekranı kapandı */
  kapandi(){const Y=this.Y;if(!Y)return;if(Y.ben===null){for(const p of Y.P.values())if(!p.cik)this.yolla(p.i,'lcik');this.sil()}else if(this.tamam)this.kal=Math.min(this.kal||KAL,4)}
  get tamam(){return!!this.Y&&this.Y.ben!==null&&[...this.Y.P.values()].every(p=>p.cik||p.s!==null)}
  bak(){this.ciz();if(!this.tamam||this.Y.son)return;const Y=this.Y;Y.son=1;this.kal=KAL*4;const R=[...Y.P.values()].filter(p=>p.s!==null);if(!R.length){Y.yazi='Herkes ayrıldı';this.ciz();return}const en=Math.max(...R.map(p=>p.s)),K=R.filter(p=>p.s===en).map(p=>p.n);Y.yazi=Y.ben>en?'Sen kazandın':Y.ben===en?'Berabere':K.join(', ')+' kazandı';this.ciz();this.cal(Y.ben>=en?'kazan':'kaybet')}
  sil(){this.Y=null;this.kal=0;if(this.e){this.e.hidden=true;this.e.replaceChildren()}}
  rovans(){const{id,yer}=this.Y;this.sil();this.kapat();this.ac(id,yer);this.cagir()}
  ciz(){const Y=this.Y;if(!this.e){const e=this.e=el('div');e.id='yrs';this.ui.q('#mg').after(e)}const e=this.e,b=this.tamam;/* Yer kapma'da süreler zaten salonda yazıyor */e.hidden=Y.id==='yer'&&Y.ben===null;e.className=b?'son':'';const L=[{n:'Sen',s:Y.ben,ben:1},...Y.P.values()],r=b?sirala(L):L;e.replaceChildren(el('b','',Y.yazi||AD[Y.id]),...r.map(p=>{const q=el('div',(p.ben?'ben':'')+(b&&p.s!==null&&p.s===r[0].s?' en':''));q.append(el('span','',p.n),el('i','',p.s!==null?String(p.s):p.cik?'ayrıldı':'oynuyor'));return q}));if(b&&[...Y.P.values()].some(p=>!p.cik)){const v=el('button','','Rövanş');v.onclick=()=>this.rovans();e.append(v)}}
  // --- gelen iletiler
  /** true: ileti buraya aitti */
  al({i,k,d}){const L=this.L,Y=this.Y,id=SKOR[d[0]];switch(k){
    case'ldavet':if(!id||!(d[1]>=0))return true;if(!this.uygun()||this.suruyor||L||!this.sor(i,`seni yarışa çağırıyor: ${AD[id]}`,()=>{if(!this.uygun()||!this.in())return void this.yolla(i,'lret');this.sil();this.kapat();this.L={id,yer:d[1]|0,ev:0,kim:i,P:new Map()};this.lobi(this.L);this.yolla(i,'lkabul')},()=>this.yolla(i,'lret')))this.yolla(i,'lret');return true;
    case'lkabul':if(L?.ev&&L.P.has(i)){L.P.set(i,'var');this.degis?.()}else this.yolla(i,'liptal');return true;
    case'lret':if(L?.ev&&L.P.has(i)){L.P.set(i,'yok');this.degis?.()}return true;
    case'liptal':this.sorKapa(i);if(L&&!L.ev&&L.kim===i){this.L=null;this.lobiKapa();this.ui.msg('Yarış başlamadı',this.ad(i)+' vazgeçti',2.2)}return true;
    case'lbasla':{const S=d.slice(3);if(L&&!L.ev&&L.kim===i&&id===L.id&&S[0]===i&&S.length>1&&S.length<=4&&S.includes(this.net.slot))this.oyna(id,d[1]|0,d[2]|0,S);return true}
    case'lpuan':{const p=Y?.P.get(i);if(p&&p.s===null&&Number.isFinite(d[0])){p.s=Math.max(0,Math.min(100,Math.round(d[0])));this.bak()}return true}
    case'lcik':this.cikti(i);return true}
    return false}
  cikti(i){const p=this.Y?.P.get(i);if(p&&!p.cik&&p.s===null){p.cik=1;this.ayrildi?.(i);if(this.Y)this.bak()}}
  /** oyuncu odadan ayrıldı */
  gitti(i){const L=this.L;this.sorKapa(i);if(L?.ev&&L.P.has(i)){L.P.set(i,'yok');this.degis?.()}else if(L&&!L.ev&&L.kim===i){this.L=null;this.lobiKapa()}const p=this.Y?.P.get(i);if(p){if(p.s!==null)p.git=1;this.cikti(i)}}
}
/** lobi ekranı: tek başına ya da odadakilerle */
export class Lobi{
  constructor(O,a){this.O=O;this.y=a.yaris;this.L=a.L;this.tek=a.tek}
  start(){this.y.degis=()=>{if(this.O.g===this)this.ciz()};this.ciz()}
  stop(){this.y.degis=null;if(this.y.L===this.L)this.y.birak()}
  ciz(){const O=this.O,y=this.y,L=this.L,h=O.head(AD[L.id]);if(!L.ev){O.sheet(h,el('h2','','Hazırsın'),el('p','',y.ad(L.kim)+' başlatınca oyun açılır.'));return}
    if(!L.t){const w=el('div','kc');w.style.gridTemplateColumns='1fr 1fr';this.D=[this.tek,()=>y.cagir()];['Tek başına','Arkadaşlarla'].forEach((t,i)=>{const b=el('button','');b.append(el('i','',say(String(i+1),i?'yarış':'kendi rekorun')),el('span','',t));b.onclick=this.D[i];w.append(b)});O.sheet(h,el('h2','','Nasıl oynuyorsun?'),w,el('p','dim',L.id==='yer'?'Arkadaşların rakiplerin yerine aynı salona girer.':'Herkes aynı oyunu aynı anda oynar, sonunda puanlar yan yana gelir.'));return}
    const l=el('div','lbl');for(const[i,d]of L.P){const r=el('div',d);r.append(el('span','',y.ad(i)),el('i','',d==='var'?'hazır':d==='yok'?'gelmiyor':'bekleniyor'));l.append(r)}const b=el('button','go',say('Başla (Enter)','Başla'));b.disabled=![...L.P.values()].includes('var');b.onclick=()=>y.basla();O.sheet(h,el('h2','','Arkadaşlar çağrıldı'),l,b,el('p','dim','Herkes cevap verince kendiliğinden başlar.'))}
  key(c,b){if(!b)return;if(this.L.t){if(c==='Enter')this.y.basla();return}const m=/^(?:Digit|Numpad)([12])$/.exec(c);if(m&&this.L.ev)this.D[m[1]-1]()}
}
