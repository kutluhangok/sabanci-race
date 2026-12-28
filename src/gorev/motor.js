// Görev motoru: görevler veridir (liste.js), bu dosya onları sırayla oynatır, süreyi sayar, ödülü verir ve ilerlemeyi saklar.
// Üç şey yürür: takip edilen görev, arka plan görevleri (arka: olayla biter, öbürleriyle yan yana durur) ve süreli kısa iş (is.js). Kısa iş sürerken görev bekler.
// Yalnız hesap: ekran, harita ve tuş yok (src/gorev/oyunda.js bağlar), tools/test.mjs de bunu dener. Kayıt: store 'gorev'
import {ara} from '../devam.js';
import {GUNLUK,tekrarla} from '../denge.js';
import {islem} from '../para.js';
import {GRUP,gun,gunSec,gunlukMu} from './gunluk.js';
import {KazNobeti,TUR} from './is.js';
export const TIP=['git','konus','tasi','yaris','oyun','foto'],ARKA=['yaris','foto'];
/** görevin türü defterdeki yerini belirler; yazılmazsa yan görevdir */
export const GTUR={ana:'Ana hikâye',yan:'Yan görev',gunluk:'Günlük görev'};
const SIK=3; // süre en geç kaç saniyede bir kayda yazılır
const nesne=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
/** adımın hedefleri: taşımada alınan ve bırakılan yer, öbürlerinde adımın kendisi */
const hedefler=a=>a.tip==='tasi'?[a.al,a.ver]:[a];

export class Gorevler{
  is=null;nobet=new KazNobeti();
  /** liste: görevler; isler: kısa işler; store: kayıt; yer(hedef): {x, y, r, R: yerin kendi yarıçapı} ya da null; durum(): {para, kredi, yer: Set} başlama koşulları için; olay(ad, bilgi): ekrana haber;
   *  dunya: işlerin baktığı şeyler {kisi, uzaklik, oda, araba, ayak, kazlar, mesgul}; not(iş, puan): transkripte yazar; saat(): şimdiki an (ms), günün görevleri buna bakar; gunluk(): bu modda günün görevleri var mı */
  constructor({liste,isler=[],store,yer,durum=()=>({}),olay=()=>{},dunya={},not=()=>({}),saat=Date.now,gunluk=()=>true}){Object.assign(this,{store,yer,durum,olay,dunya,not,saat,gunluk,liste});this.T=new Map(liste.map(g=>[g.id,g]));this.I=new Map(isler.map(g=>[g.id,g]));this.oku()}
  /** kayıttan; mod değişince yeniden çağrılır */
  oku(){this.n=-1;this.bek=0;
    // K = {s: takip edilen, L: {görev: {a: adım, f: 1 yük alındı, t: kalan sn, v: başlarken verilenler}}, B: {görev: kaç kez bitti}, G: günün kaydı {no, b: bitenler, h: 1 üçünün ödülü verildi, m: 1 bildirildi}}. Listede artık olmayan görevin kaydı silinmez, yalnız görünmez
    const o=this.store.get('gorev',null),L={},B={};if(nesne(o?.L))for(const id in o.L){const q=o.L[id],g=this.T.get(id);if(!nesne(q))continue;if(!g){L[id]=q;continue}
        const a=g.adim.find(a=>a.id===q.a)||g.adim[0],ayni=a.id===q.a,f=ayni&&a.tip==='tasi'&&q.f===1?1:0;L[id]={a:a.id,f};if(nesne(q.v))L[id].v=q.v;if(this.sureli(a,f))L[id].t=ayni?ara(q.t,Math.min(5,a.sure),a.sure,a.sure):a.sure}
    if(nesne(o?.B))for(const id in o.B)if(o.B[id]>=1)B[id]=Math.floor(o.B[id]);
    const G=nesne(o?.G)&&Number.isInteger(o.G.no)?{no:o.G.no,b:Array.isArray(o.G.b)?o.G.b.filter(b=>typeof b==='string'):[],h:o.G.h===1?1:0,m:o.G.m===1?1:0}:null;
    // önceki günden kalan günlük görev açılışta düşer; oynarken gece yarısı geçerse sürer
    const bu=this.bugun().L;for(const id in L)if(this.T.has(id)&&gunlukMu(this.T.get(id))&&!bu.includes(id))delete L[id];
    this.K={s:typeof o?.s==='string'&&L[o.s]&&this.T.has(o.s)&&!this.T.get(o.s).arka?o.s:null,L,B,...G&&{G}};this.K.s??=this.acik()[0]?.id??null}
  /** bugün: {no, bit, L: görev kimlikleri} */
  bugun(){const g=gun(this.saat());if(!this.gunluk())return{...g,L:[]};if(this.gs?.no!==g.no)this.gs={...g,L:gunSec(g.no,this.liste)};return this.gs}
  /** bugünün kaydı; gün değişince boş başlar */
  get gunK(){const{no}=this.bugun();return this.K.G?.no===no?this.K.G:this.K.G={no,b:[],h:0,m:0}}
  /** günde bir kez true: yeni görevler oyuncuya haber verilsin */
  gunHaber(){const k=this.gunK;if(k.m||!this.bugun().L.length)return false;k.m=1;this.kaydet();return true}
  sureli(a,f){return a.sure>0&&(a.tip!=='tasi'||f===1)}
  /** gecici görev kayda girmez: sayfa yenilenince ortada kalmasın */
  kaydet(){this.bek=0;const L={};for(const id in this.K.L)if(!this.T.get(id)?.gecici)L[id]=this.K.L[id];this.store.set('gorev',{...this.K,L})}
  /** başlamış görevler; arka plandakiler ayrı */
  acik(){return Object.keys(this.K.L).map(id=>this.T.get(id)).filter(g=>g&&!g.arka)}
  /** açık arka plan görevleri; tip verilirse yalnız o türdekiler */
  arkada(tip){return Object.keys(this.K.L).map(id=>this.T.get(id)).filter(g=>g?.arka&&(!tip||g.adim[0].tip===tip))}
  /** takip edilen görev, adımı ve kaydı; yoksa null. Yalnız bu görev ilerler, öbürleri kaldığı yerde bekler */
  get gorev(){return this.T.get(this.K.s)||null}
  get q(){return this.K.L[this.K.s]||null}
  get adim(){const q=this.q;return q&&this.gorev.adim.find(a=>a.id===q.a)||null}
  get hedef(){const a=this.adim;return a&&(a.tip==='tasi'?this.q.f?a.ver:a.al:a)}
  /** kalan süre {t, top}; adım süresizse null */
  get sure(){const a=this.adim;return a&&this.sureli(a,this.q.f)?{t:this.q.t,top:a.sure}:null}
  /** şimdi başlanabilir mi: sürmüyor, daha önce bitmemiş (ya da tekrarlanır) ve koşulları tutuyor */
  alinir(id){const g=this.T.get(id),k=g?.kosul||{};if(!g||this.K.L[id]||(gunlukMu(g)?!this.bugun().L.includes(id)||this.gunK.b.includes(id):this.K.B[id]&&!g.tekrar))return false;const d=this.durum();
    return(k.bitti||[]).every(b=>this.K.B[b])&&(k.yer||[]).every(y=>d.yer?.has(y))&&(d.para||0)>=(k.para||0)&&(d.kredi||0)>=(k.kredi||0)}
  /** v: adımın başlarken belli olan alanları ({yer, rota...}); yalnız arka plan görevinde */
  basla(id,v){if(this.K.L[id]&&this.T.has(id))return this.sec(id);if(!this.alinir(id))return false;const g=this.T.get(id);if(g.arka){this.K.L[id]={a:g.adim[0].id,f:0,v:{...v}};this.kaydet();this.olay('basladi',{g,v});return true}this.K.L[id]={};this.K.s=id;this.koy(g.adim[0]);this.olay('basladi',{g,a:this.adim});return true}
  sec(id){if(!this.K.L[id]||!this.T.has(id)||this.T.get(id).arka)return false;if(this.K.s===id)return true;this.sus();this.K.s=id;this.kaydet();this.olay('secildi',{g:this.gorev,a:this.adim});return true}
  birak(id=this.K.s){const g=this.T.get(id);if(!g||!this.K.L[id])return false;this.sil(id);this.kaydet();this.olay('birakildi',{g});return true}
  sil(id){if(!this.T.get(id).arka)this.sus();delete this.K.L[id];if(this.K.s===id)this.K.s=this.acik()[0]?.id??null}
  /** adımın başı */
  koy(a){this.sus();const q=this.q;q.a=a.id;q.f=0;delete q.t;if(this.sureli(a,0))q.t=a.sure;this.kaydet()}
  /** hedef tamam: yük alındıysa bırakılacak yere, değilse sonraki adıma geç */
  ilerle(){const g=this.gorev,a=this.adim,q=this.q;if(!a)return;this.sus();
    if(a.tip==='tasi'&&!q.f){q.f=1;if(a.sure>0)q.t=a.sure;this.kaydet();this.olay('alindi',{g,a});return}
    const y=g.adim[g.adim.indexOf(a)+1];if(y){this.koy(y);this.olay('adim',{g,a:y,once:a});return}
    this.bitir(g)}
  /** ödül ve bittiği aynı anda yazılır: sayfa yenilenince görev geri gelip ikinci kez para vermez */
  bitir(g){const id=g.id,G=gunlukMu(g)?this.gunK:null,para=G?G.b.includes(id)?0:GUNLUK.para:g.odul?.para||0,{v}=this.K.L[id];this.sil(id);this.K.B[id]=(this.K.B[id]||0)+1;if(para){islem(this.store,g.ad,para);tekrarla(this.store,id)}
    let hepsi=0;if(G){if(!G.b.includes(id))G.b.push(id);if(!G.h&&this.bugun().L.every(b=>G.b.includes(b))){G.h=1;hepsi=GUNLUK.hepsi;islem(this.store,'Günün üç görevi',hepsi)}}
    this.kaydet();this.olay('bitti',{g,para,v,hepsi})}
  /** mini oyun, sınav ya da kısa iş bitti, transkripte puan yazıldı. Takip edilen "oyun" adımı ilerler; günün tek adımlı oyun görevi alınmamış olsa da sayılır */
  oyunBitti(oyun,puan){const tut=a=>a?.tip==='oyun'&&a.oyun===oyun&&puan>=(a.puan||60),g=this.gorev,a=this.adim;
    for(const id of this.bugun().L){const q=this.T.get(id);if(q===g||q.adim.length>1||!tut(q.adim[0])||!this.K.L[id]&&!this.alinir(id))continue;this.K.L[id]??={a:q.adim[0].id,f:0};this.bitir(q)}
    if(tut(a)){this.ilerle();return true}if(a?.tip==='oyun'&&a.oyun===oyun)this.olay('azPuan',{g,a,puan});return false}
  /** süre doldu ya da ışınlandı: adımda yazan yere (olmazsa), yoksa aynı adımın başına dön */
  olmadi(neden='sure'){const g=this.gorev,a=this.adim;if(!a)return;this.koy(g.adim.find(q=>q.id===a.olmazsa)||a);this.olay('olmadi',{g,a:this.adim,neden})}
  sus(){if(this.n<0)return;this.n=-1;this.olay('sustu')}
  /** p: {x, y (kuzey), yaya, hiz} */
  step(dt,p){const a=this.adim,q=this.q;if(!a)return;if(this.sureli(a,q.f)){q.t-=dt;if(q.t<=0){this.olmadi();return}if((this.bek+=dt)>SIK)this.kaydet()}
    const h=this.hedef,y=a.tip==='yaris'&&!h.kim||a.tip==='oyun'?null:this.yer(h);if(!y)return;const d=Math.hypot(p.x-y.x,p.y-y.y);if(h.kim||a.tip==='yaris'){if(d>y.r+2)this.sus();return}
    if(d<y.r&&this.uygun(p)&&(a.tip!=='tasi'||p.hiz<4.5))this.ilerle()}
  uygun(p){const n=this.adim?.nasil;return!n||n==='yaya'===!!p.yaya}
  /** hedefteki kişiyle E: sözler sırayla söylenir, sonuncudan sonra adım biter. Yarış adımında söz bitince true döner: yarış başlasın */
  kullan(){const h=this.hedef;if(!h)return false;const S=h.soz||[];if(++this.n<S.length){this.olay('soz',{kim:h.kim,yazi:S[this.n],son:this.n===S.length-1});return false}
    if(this.adim.tip==='yaris'){this.sus();return true}this.ilerle();return false}
  /** yarış bitti; takip edilen adım bu yarışı bekliyorsa true. Arka plandaki yarış görevi tek denemeliktir: kaybedince de kapanır */
  yarisBitti(pos,rota){for(const g of this.arkada('yaris')){const{v}=this.K.L[g.id],a={...g.adim[0],...v};if(a.rota&&a.rota!==rota)continue;if(pos<=(a.sira||99))this.bitir(g);else{this.sil(g.id);this.kaydet();this.olay('kaybetti',{g,v,pos})}}
    const a=this.adim;if(a?.tip!=='yaris'||a.rota&&a.rota!==rota)return false;if(pos<=(a.sira||99))this.ilerle();else this.olay('gecemedi',{g:this.gorev,a,pos});return true}
  /** fotoğraf çekildi. p: {x, y, yon: bakış (dünya açısı), on: ön kamera}. null: bu kareyi bekleyen yok; {neden: 'kamera' yanlış kamera, 'kadraj' yer karede yok, yoksa iş tamam} */
  foto(p){for(const g of this.arkada('foto')){const{v}=this.K.L[g.id],a={...g.adim[0],...v},y=this.yer(a);if(!y)continue;const dx=y.x-p.x,dy=y.y-p.y,d=Math.hypot(dx,dy),R=y.R??y.r;if(d>R+(p.on?10:45))continue;
      if(!!a.on!==!!p.on)return{g,v,neden:'kamera'};if(!p.on&&d>R*.6&&(dx*Math.cos(p.yon)-dy*Math.sin(p.yon))/(d||1)<.8)return{g,v,neden:'kadraj'};this.bitir(g);return{g,v}}return null}

  // --- kısa işler. Aynı anda bir tane sürer; kaydı görevlerde değil, kaldığın yer kaydında durur (isSakla)
  isBasla(id){const g=this.I.get(id);if(!g)return false;this.isBirak();const q=new TUR[g.tur](g,this);if(!q.hazir())return false;this.sus();this.is=q;this.olay('isBasladi',{is:q});q.basla();return true}
  isKapat(k){const q=this.is;this.is=null;q.kapan();if(q.g.ara)this.nobet.bek=q.g.ara[k];return q}
  /** neden: ekrana yazılacak sebep; yoksa sessizce bırakılır */
  isBirak(neden){if(!this.is)return false;this.olay('isBirakildi',{is:this.isKapat(0),neden});return true}
  isBitti(puan){const q=this.isKapat(1),k=this.not(q.g.id,puan);if(q.para){islem(this.store,q.g.ad,q.para);tekrarla(this.store,q.g.id)}this.olay('isBitti',{is:q,puan,k})}
  isStep(dt){if(this.nobet.bek>0)this.nobet.bek-=dt;if(this.is)this.is.step(dt);else if(this.nobet.step(dt,this.dunya))this.isBasla('kaz')}
  isSakla(){return this.is?.sakla()??null}
  /** kayıttaki işi kaldığı adımdan sürdür; bozuksa ya da artık olmayan bir yere aitse false */
  isYukle(o){const g=this.I.get(o?.id),q=g&&new TUR[g.tur](g,this);if(!q?.yukle?.(o))return false;this.isBirak();this.is=q;q.surdur(o);this.olay('isYuklendi',{is:q});return true}
}

/** görev listesindeki yazım hataları (npm test): yerler ve rotalar oyundaki adların kümesi */
export function denetle(liste,yerler,rotalar,oyunlar){const K=[],id=new Set(liste.map(g=>g.id));if(id.size!==liste.length)K.push('aynı kimlikte iki görev');
  for(const g of liste){const k=t=>K.push(`${g.id}: ${t}`),A=g.adim||[],no=new Map(A.map((a,i)=>[a.id,i]));if(!g.id||!g.ad)k('id ya da ad yok');if(g.tur&&!GTUR[g.tur])k('görev türü yok: '+g.tur);if(g.arka&&!(A.length===1&&ARKA.includes(A[0].tip)))k('arka plan görevi tek adımdır: '+ARKA.join(' ya da '));if(!g.arka&&A.some(a=>a.tip==='foto'))k('foto yalnız arka plan görevinde olur');if(!A.length)k('adım yok');if(no.size!==A.length||no.has(undefined))k('adım kimlikleri eksik ya da aynı');
    if(gunlukMu(g)&&(!GRUP[g.grup]||g.odul||g.arka))k('günlük görevde grup gerekir, ödülü denge.js verir');if(g.odul&&!(Number.isInteger(g.odul.para)&&g.odul.para>0))k('ödül pozitif tam sayı değil');for(const b of g.kosul?.bitti||[])if(!id.has(b)||b===g.id)k(`koşulda olmayan görev: ${b}`);for(const y of g.kosul?.yer||[])if(!yerler.has(y))k(`koşulda olmayan yer: ${y}`);
    A.forEach((a,i)=>{const h=t=>k(`${a.id}: ${t}`);if(!TIP.includes(a.tip)){h('adım türü yok: '+a.tip);return}if(a.tip==='tasi'&&!(a.al&&a.ver&&a.esya)){h('taşımada esya, al ve ver gerekir');return}
      if(a.sure!==undefined&&!(a.sure>0))h('süre pozitif değil');if(a.sure&&(a.tip==='yaris'||a.tip==='oyun'))h('yarış ve oyun adımına süre konmaz');if(a.tip==='oyun'&&!oyunlar?.has(a.oyun))h('olmayan oyun: '+a.oyun);if(a.puan!==undefined&&!(a.puan>0&&a.puan<=100))h('puan 1-100 arası olur');if(a.olmazsa&&!(no.get(a.olmazsa)<=i))h(`olmazsa önceki bir adım değil: ${a.olmazsa}`);if(a.nasil&&!['yaya','araba'].includes(a.nasil))h('nasil yaya ya da araba olur');
      if(a.tip==='yaris'&&a.rota&&!rotalar.has(a.rota))h(`olmayan rota: ${a.rota}`);if(a.tip==='konus'&&!(a.kim&&a.soz?.length))h('konuşmada kim ve soz gerekir');
      for(const q of hedefler(a)){if(!q.yaz)h('ekranda görünecek yaz eksik');if(q.soz&&!q.kim)h('sözü söyleyen kim yok');const n=Number.isFinite(q.x)&&Number.isFinite(q.y);if(g.arka)continue;/* yeri başlarken verilir */if(q.yer?!yerler.has(q.yer)&&!n:!n&&!(a.tip==='yaris'&&!q.kim))h(q.yer?`olmayan yer: ${q.yer}`:'yer yok')}})}
  return K}
