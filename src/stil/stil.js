// Stil puanı: drift, kıl payı geçiş, hız ve uçuş bir zincire eklenir; zincir sakin sürünce hesaba geçer, çarpınca yanar.
// Yalnız hesap: ekran, ses ve kayıt bilmez, görüntüsüz denenir (tools/test.mjs). Görünüşü stil-efekt.js, oyuna bağlayan game/stil.js
import {kayma} from './kayma.js';
/** hamle türleri: renk halkada ve tanelerde (doğrusal ışık), css yazıda */
export const TUR={drift:{ad:'Drift',renk:[1,.34,.01],css:'#ff9d1f'},kil:{ad:'Kıl payı',renk:[.01,.72,.60],css:'#2fe3cf'},hiz:{ad:'Yüksek hız',renk:[1,.05,.07],css:'#ff5a55'},hava:{ad:'Uçuş',renk:[.36,.86,.02],css:'#b4ee3a'}};
/** zincir bankaya geçince söylenen söz: en az kaç puan */
export const DERECE=[[9000,'Efsane'],[4000,'Şov'],[1600,'Güzel'],[500,'Temiz'],[0,'']];
/** bekle: son hamleden sonra zincirin yaşadığı süre (sn); kopar: zinciri yakan çarpma hızı (m/sn); hizli: yüksek hız sınırı (m/sn) */
export const KURAL={bekle:3.2,kopar:2.4,hizli:30.6,carpan:6};
const GOVDE=.95,BOY=2.2;
export class Stil{
  /** olay(ad, veri): 'hamle' 'kat' 'banka' 'koptu' */
  constructor(olay){this.olay=olay||(()=>{});this.iz=new WeakMap();this.toplam=0;this.sifir()}
  sifir(){this.puan=0;this.carpan=1;this.kalan=0;this.pay={drift:0,kil:0,hiz:0,hava:0};this.turler=new Set();this.n=0;this.son=null;this.d=null;this.h=0;this.u=0;this.akt=0;this.park=new Set()}
  /** zincirin parçası: tur başına puan payı 0-1, halkanın renkleri buradan */
  paylar(){const t=Object.values(this.pay).reduce((a,b)=>a+b,0)||1;return Object.keys(this.pay).map(k=>this.pay[k]/t)}
  ekle(tur,p){this.puan+=p;this.pay[tur]+=p;this.kalan=KURAL.bekle;this.akt=.25;this.son=tur}
  /** hamle bitti sayılır: çeşit çarpanı bir, tekrar çeyrek artırır */
  hamle(tur,ad,ek={}){const once=this.carpan,yeni=!this.turler.has(tur);this.turler.add(tur);this.n++;if(this.n>1)this.carpan=Math.min(KURAL.carpan,this.carpan+(yeni?1:.25));this.olay('hamle',{tur,ad,...ek});if(Math.floor(this.carpan)>Math.floor(once))this.olay('kat',{carpan:this.carpan,tur})}
  /** p: oyuncunun aracı; yakin: giden araçlar {x,z,psi,wvx,wvz}, duran: park etmiş olanlar {x,z,psi} */
  adim(dt,p,yakin=[],duran=[]){this.akt=Math.max(0,this.akt-dt);
    // drift
    const k=kayma(p,dt,true);if(k>0){const d=this.d??={t:0,b:0,p:0,a:0,ad:0};d.t+=dt;d.b=0;d.p+=k;const a=Math.atan2(Math.abs(p.vy),Math.abs(p.vx));d.a=Math.max(d.a,a);if(d.t>.35)this.ekle('drift',k*.8);const s=d.t>5?3:d.t>2.4?2:d.t>.7?1:0;if(s>d.ad){d.ad=s;if(s===1)this.hamle('drift','Drift',{aci:Math.round(d.a*57.3)});else this.hamle('drift',s===2?'Uzun drift':'Bitmeyen drift',{aci:Math.round(d.a*57.3)})}}else if(this.d&&(this.d.b+=dt)>.4)this.d=null;
    // yüksek hız: her iki saniyesi bir hamle
    if(p.speed>KURAL.hizli&&!p.air){this.h+=dt;if(this.h>.6)this.ekle('hiz',dt*(p.speed-KURAL.hizli+4)*14);if(this.h>2){this.h=.61;this.hamle('hiz','Yüksek hız',{kmh:Math.round(p.speed*3.6)})}}else this.h=0;
    // uçuş
    if(p.air&&p.speed>8)this.u+=dt;else{if(this.u>.42){this.ekle('hava',this.u*420);this.hamle('hava','Uçuş',{sn:this.u})}this.u=0}
    this.kil(p,yakin);this.kil(p,duran,true);
    if(this.puan>0&&!(k>0)&&(this.kalan-=dt)<=0)this.banka()}
  /** yanından geçilen araçla aradaki boşluk 90 cm'den azsa ve dokunulmadıysa */
  kil(p,L,park=false){const c=Math.cos(p.psi),s=Math.sin(p.psi);for(const o of L){const dx=o.x-p.x,dz=o.z-p.z;if(Math.abs(dx)>16||Math.abs(dz)>16){this.iz.delete(o);continue}
      const u=dx*c+dz*s,v=-dx*s+dz*c,once=this.iz.get(o);this.iz.set(o,u);if(once===undefined||once<=0||u>0)continue;
      const g=Math.abs((o.psi??0)-p.psi),en=GOVDE*2+(BOY-GOVDE)*Math.abs(Math.sin(g)),bos=Math.abs(v)-en,bagil=Math.hypot((o.wvx||0)-p.wvx,(o.wvz||0)-p.wvz);
      if(bos<-.25||bos>.9||p.speed<9||bagil<8||park&&(bagil<13||this.park.has(o)))continue;if(park)this.park.add(o);
      const yak=1-Math.max(0,bos)/.9;this.ekle('kil',(140+260*yak)*Math.min(1.6,bagil/18));this.hamle('kil','Kıl payı',{cm:Math.max(1,Math.round(bos*100)),yan:Math.sign(v)||1})}}
  banka(){const p=Math.round(this.puan*this.carpan);if(p>=60){this.toplam+=p;const pay=this.paylar(),c=this.carpan,n=this.n;this.sifir();this.olay('banka',{puan:p,derece:DERECE.find(d=>p>=d[0])[1],pay,carpan:c,n})}else this.sifir()}
  /** h: çarpma hızı (m/sn) */
  carp(h){if(h<KURAL.kopar||this.puan<=0)return;const p=Math.round(this.puan*this.carpan),pay=this.paylar();this.sifir();if(p>=60)this.olay('koptu',{puan:p,pay})}
}
