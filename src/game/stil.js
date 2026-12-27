// Stil puanını oyuna bağlar: hangi durumda işler, çevredeki araçlar, ses, titreşim, kayıt (store 'stil') ve yol işaretleri
import {PHONE} from '../device.js';
import {Stil} from '../stil/stil.js';
import {StilEfekt} from '../stil/stil-efekt.js';
import {BOLGE,KAMERA,Yerler,okSay} from '../stil/stil-yer.js';
import {titre} from './kol.js';
import {motor} from '../gorev/calisan.js';
import {D,G,S,cam,foot,opt,park,scene,ski,snd,store,ui,w,wOut} from './state.js';
const eski=store.get('stil',{}),kayit={en:+eski?.en||0,b:eski?.b&&typeof eski.b==='object'?eski.b:{}},sakla=()=>store.set('stil',kayit);
let efekt=null,acik=false;
export const stil=new Stil((ad,v)=>{if(ad==='hamle'){efekt.hamle(v);v.tur==='kil'?snd.cal('stilKil'):snd.cal('stilTemas',{perde:1+(stil.carpan-1)*.16});titre(v.tur==='kil'?.3:.14,90)}
  else if(ad==='kat')efekt.kat();else if(ad==='banka'){const r=v.puan>kayit.en;if(r){kayit.en=v.puan;sakla()}efekt.banka(v,r&&v.puan>=500);snd.cal('stilBanka',{siddet:v.puan>=500?1:.5,perde:v.derece==='Efsane'?1.19:v.derece==='Şov'?1.09:1})}
  else if(ad==='koptu'){efekt.koptu(v);snd.cal('stilKoptu')}});
const okK=(s,v)=>s.map((q,i)=>{const a=i?s[i-1]:0;return(v-a)/(q-a)}),sayi=v=>Math.round(v).toLocaleString('tr');
export const yerler=new Yerler((ad,v)=>{if(ad==='gir'){efekt.bant(v.ad,[0,0,0],'0');snd.cal('dikkat')}else if(ad==='cikti'){efekt.bant(v.ad,[0,0,0],'Bölgeden çıktın',1.6);snd.cal('hata')}
  else{const b=v.b||v.k,y=v.b?v.puan:v.hiz,r=y>(kayit.b[b.id]||0);if(r&&y>0){kayit.b[b.id]=y;sakla()}efekt.bant(b.ad,okK(b.s,y),(v.b?sayi(y):y+' km/s')+(r&&v.ok?' · rekor':''),3,true);if(v.k){efekt.flas();snd.cal('flas')}else snd.cal(v.ok?'odul':'olur')}});
/** haritadaki işaretler: ad ve en iyi derece */
export const stilHar=()=>[...BOLGE.map(b=>[b,...(b.c||b.p[b.p.length>>1]),'drift']),...KAMERA.map(k=>[k,k.x,k.y,'hız'])].map(([b,x,y,t])=>({x,y,ad:b.ad,yeni:t,h:kayit.b[b.id]?`${t} ${okSay(b.s,kayit.b[b.id])}/3`:null}));
export const stilKayit=()=>kayit;
/** çarpma: sim.js her sert temasta bildirir */
export const stilCarp=h=>{if(acik)stil.carp(h)};
export function stilSifir(){stil.sifir();yerler.sifir();efekt?.sifir()}
export function stilAdim(dt){const me=S.me,gez=opt.mode==='free',iyi=!!opt.stil&&!!me&&(S.state==='race'||S.state==='finish')&&!foot.on&&!S.pas&&!ski.on&&!S.wash&&!S.tune&&!D.MG&&!D.S_ex;
  if(!iyi){if(acik){acik=false;if(S.state!=='menu'&&stil.puan)stil.banka();stilSifir()}if(efekt)efekt.i.gr.visible=!!opt.stil&&gez&&S.state==='race';return}
  efekt??=new StilEfekt(scene,ui,(x,z)=>G.surface(x,z,-1,wOut).y,PHONE);acik=true;if(D.paused||S.pz)return;const p=me.p,on=S.state==='race'&&!me.done&&!motor.is;
  if(on){const L=[];for(const e of S.cars)if(e!==me)L.push(e.p);const R=[];for(const l of park.L)if(!l.p&&Math.abs(l.x-p.x)<16&&Math.abs(l.z-p.z)<16)R.push(l);stil.adim(Math.min(dt,.1),p,L,R);if(gez){yerler.adim(dt,p);const o=yerler.on;if(o)efekt.bant(o.b.ad,okK(o.b.s,o.p),sayi(o.p))}}else if(stil.puan)stil.banka();
  efekt.adim(dt,{st:stil,e:me,cam,gece:w.sky.K.far>0?1:0,yuk:D.RH*1.25,ic:opt.cam>0,gez})}
