// Teke tek basketbol, yarı saha: oyuncular, top, kurallar ve bilgisayar rakip. Ekran yok; çizimi basket.js yapar.
// Arkadaşa karşı maçı ev sahibi oynatır: konuk tuşlarını yollar (uz), gelen durumu uygular (uygula) ve arayı tahmin eder (tah). İki tarafta da P[0] kişinin kendisidir.
import {G,TR,YES,TUT,atis,adim,hata,gauss,uclukMu} from './basket-fizik.js';
export const HEDEF=11,SURE=150;
const SAAT=14,EN=7.2,ON=-1.3,AR=12.1,hyp=Math.hypot,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const kisi=(x,d)=>({x,d,vx:0,vd:0,h:0,vh:0,yx:0,yd:-1,sh:null,don:0,cal:0,bas:false,ser:0});
export class Mac{
  constructor(lv=0,rnd=Math.random,insan=false){this.lv=lv;/* ikinci oyuncunun tuşları; yapay rakipte null */this.uz=insan?{x:0,d:0,sut:false,cal:false,sh:0}:null;this.r=rnd;this.P=[kisi(0,8.6),kisi(0,6.4)];this.S=[0,0];this.t=SURE;this.b={x:0,d:8,h:1,vx:0,vd:0,vh:0,file:0};this.E=[];this.ds=0;this.bit=false;this.basla(0,1.2)}
  olay(t,o={}){this.E.push({t,...o})}
  /** i oyuncusu üçlüğün dışından başlar */
  basla(i,w=.8){const a=this.P[i],s=this.P[1-i];for(const p of this.P)Object.assign(p,{vx:0,vd:0,h:0,vh:0,sh:null,don:0,ser:0});a.x=0;a.d=8.6;s.x=0;s.d=6.5;a.yx=0;a.yd=-1;s.yx=0;s.yd=1;this.huc=i;this.tut=i;this.temiz=true;this.saat=SAAT;this.w=w;this.b.file=0;this.plan=null;this.say=0}
  al(i){const p=this.P[i];this.tut=i;this.b.file=0;if(i!==this.huc){this.huc=i;this.temiz=uclukMu(p.x,p.d);this.saat=SAAT;this.plan=null;if(!this.temiz)this.olay('cikar',{i})}else this.saat=Math.max(this.saat,8);this.olay('al',{i})}
  /** topun çembere göre baskısı: savunmacı yakında ve öndeyse 0..1 */
  baski(i){const p=this.P[i],o=this.P[1-i],dx=o.x-p.x,dd=o.d-p.d,m=hyp(dx,dd)||1,L=hyp(p.x,p.d)||1,on=(-p.x*dx-p.d*dd)/L/m;return{m,on,v:on>.15&&m<1.9?clamp(1-(m-.75)/1.15,0,1)*(o.h>.12?1:.5):0}}
  birak(i){const p=this.P[i],o=this.P[1-i],b=this.b,e=p.sh-YES,k=this.baski(i),h=2.08+p.h;p.sh=null;this.tut=-1;this.son=i;this.serb=false;this.uc=p.uc;this.say=1;b.file=0;if(k.m<1.2&&k.on>.3&&o.h>.16&&this.r()<.45){const a=this.r()*6.28;Object.assign(b,{x:p.x+(o.x-p.x)*.5,d:p.d+(o.d-p.d)*.5,h,vx:Math.cos(a)*2.6,vd:1.2+Math.sin(a)*2.2,vh:1.6});this.serb=true;this.say=0;this.olay('blok',{i:1-i});return}const q=hata(e,k.v,this.r);atis(b,p.x,p.d,h,q.guc,q.yan);this.olay('sut',{i,e})}
  /** g: {x: sağ, d: potaya doğru, sut: basılı mı, cal: basıldı mı} */
  oyuncu(i,g,dt){const p=this.P[i],o=this.P[1-i],top=this.tut===i,ilk=g.sut&&!p.bas;p.bas=!!g.sut;p.don=Math.max(0,p.don-dt);p.cal=Math.max(0,p.cal-dt);const yer=p.h<=0&&p.vh<=0;let sp=i&&!this.uz?(top?3.75+.12*this.lv:4.15+.14*this.lv):top?4.3:4.8;if(p.don>0)sp*=.25;
    let mx=g.x||0,md=-(g.d||0);const m=hyp(mx,md);if(m>1){mx/=m;md/=m}
    if(p.sh!==null){mx*=.12;md*=.12;p.sh+=dt;/* konuk ne kadar bastığını kendi ölçer: gecikme şutunu bozmaz */const uz=i&&this.uz;if(uz&&!g.sut)p.sh=clamp(uz.sh,0,TUT);if(p.sh>.17&&!p.zip){p.zip=true;p.vh=3.05;p.h=.001}if(!g.sut&&p.sh<=.17){p.sh=null;p.don=0;this.olay('fake',{i})}else if(p.sh>=(uz?TUT+.5:TUT)||!g.sut){p.sh=Math.min(p.sh,TUT);this.birak(i)}}
    else if(ilk&&yer){if(top){if(this.temiz){p.sh=0;p.zip=false;p.uc=uclukMu(p.x,p.d);this.olay('hazir',{i})}else this.olay('cikar',{i})}else{p.vh=3.35;p.h=.001}}
    if(g.cal&&!top&&this.tut===1-i&&p.cal<=0){p.cal=.95;if(hyp(o.x-p.x,o.d-p.d)<1.3&&o.sh===null){if(this.r()<(i&&!this.uz?.10+.03*this.lv:.28)){this.al(i);this.olay('cal',{i})}else p.don=.42}else p.don=.25}
    const k=1-Math.exp(-dt*(p.h>0?1.6:10));p.vx+=(mx*sp-p.vx)*k;p.vd+=(md*sp-p.vd)*k;p.x=clamp(p.x+p.vx*dt,-EN,EN);p.d=clamp(p.d+p.vd*dt,ON,AR);if(p.h>0||p.vh>0){p.vh-=G*dt;p.h+=p.vh*dt;if(p.h<=0){p.h=0;p.vh=0;if(i===0)this.olay('yere')}}
    // yüz: top elindeyken gidişe ya da potaya, savunurken topa
    let fx,fd;if(top||this.tut<0&&this.son===i&&p.h>0){const hz=hyp(p.vx,p.vd);if(p.sh===null&&hz>1.2&&this.tut===i){fx=p.vx;fd=p.vd}else{fx=-p.x;fd=-p.d}}else{const q=this.tut<0?this.b:o;fx=q.x-p.x;fd=q.d-p.d}const f=hyp(fx,fd)||1,z=1-Math.exp(-dt*12);p.yx+=(fx/f-p.yx)*z;p.yd+=(fd/f-p.yd)*z}
  step(dt,g){if(this.bit)return;const b=this.b,P=this.P;if(this.w>0){this.w-=dt;P[0].bas=!!g.sut;this.eldeki(dt);return}
    if(this.sayi>0){this.sayi-=dt;adim(b,dt);for(const p of P){p.vx*=.95;p.vd*=.95;if(p.h>0){p.vh-=G*dt;p.h=Math.max(0,p.h+p.vh*dt)}}if(this.sayi<=0){if(Math.max(...this.S)>=HEDEF||this.t<=0&&this.S[0]!==this.S[1]){this.bit=true;return}this.basla(1-this.son)}return}
    this.t=Math.max(0,this.t-dt);const h=this.uz||this.bot(dt);this.oyuncu(0,g,dt);this.oyuncu(1,h,dt);if(this.uz)this.uz.cal=false;
    const dx=P[1].x-P[0].x,dd=P[1].d-P[0].d,m=hyp(dx,dd)||.01;if(m<.74){const q=(.74-m)/2,ux=dx/m,ud=dd/m;for(const[p,s]of[[P[0],-1],[P[1],1]]){p.x=clamp(p.x+ux*q*s,-EN,EN);p.d=clamp(p.d+ud*q*s,ON,AR)}const t=this.P[this.huc];t.vx*=.94;t.vd*=.94}
    if(this.tut>=0){const p=P[this.tut];if(!this.temiz&&uclukMu(p.x,p.d)){this.temiz=true;this.olay('temiz',{i:this.tut})}this.saat-=dt;if(this.saat<=0&&p.sh===null){this.olay('saat',{i:this.tut});this.son=this.tut;if(this.t<=0&&this.S[0]!==this.S[1]){this.bit=true;return}this.basla(1-this.tut);return}if(this.t<=0&&this.S[0]!==this.S[1]&&p.sh===null){this.bit=true;return}this.eldeki(dt);return}
    // top havada ya da yerde
    const o=adim(b,dt);if(o===4&&this.say){const n=this.uc?3:2;this.S[this.son]+=n;this.sayi=1.25;this.say=0;this.olay('sayi',{i:this.son,n});return}if(o){this.serb=true;this.olay('sek',{o,v:Math.min(1,hyp(b.vx,b.vd,b.vh)/7)})}
    if(this.serb&&!(b.file>0)){let y=-1,ym=.66;P.forEach((p,i)=>{const q=hyp(p.x-b.x,p.d-b.d);if(q<ym&&b.h<2.2+p.h&&p.don<=0){ym=q;y=i}});if(y>=0){this.say=0;this.al(y);return}}
    if(Math.abs(b.x)>7.7||b.d<-2.2||b.d>13||(this.bos=(this.bos||0)+dt)>7){this.bos=0;this.olay('dis',{i:this.son});this.basla(1-this.son)}}
  /** eldeki top: sürerken yerden seker, şutta yukarı kalkar */
  eldeki(dt){const i=this.tut,p=this.P[i],b=this.b;if(!p)return;this.bos=0;const hz=hyp(p.vx,p.vd),rx=-p.yd,rd=p.yx; // sağ el
    if(p.sh!==null){const k=clamp((p.sh-.08)/.34,0,1);b.x=p.x+p.yx*.24+rx*.10*(1-k);b.d=p.d+p.yd*.24+rd*.10*(1-k);b.h=1.18+.98*k+p.h;b.vx=b.vd=b.vh=0;this.ds=0;return}
    const o=this.ds;this.ds=(this.ds+dt*(hz>1?2.05:1.65))%1;if(o<.5&&this.ds>=.5)this.olay('surme',{i});b.x=p.x+rx*.34+p.yx*.26;b.d=p.d+rd*.34+p.yd*.26;const u=Math.abs(this.ds-.5)*2;b.h=TR+.80*(1-(1-u)**2);b.vx=p.vx;b.vd=p.vd;b.vh=0}
  // --- ağ
  /** konuğun tuşları: [x, d, şut basılı mı, kaçıncı çalma, şuta kaç sn bastı] */
  tus(d){const u=this.uz;if(!u||d.length<5)return;u.x=clamp(d[0],-1,1);u.d=clamp(d[1],-1,1);u.sut=d[2]>0;u.sh=clamp(d[4],0,TUT);if(d[3]!==(this.calN??0)){this.calN=d[3];u.cal=true}}
  /** ev sahibinin durumu, 24 sayı */
  paket(){const q=v=>Math.round(v*1000)/1000,[a,c]=this.P,b=this.b;return[this.S[0],this.S[1],q(this.t),q(Math.max(this.w,0)),this.tut,(this.temiz?1:0)|(this.huc?2:0)|(this.bit?4:0)|(this.sayi>0?8:0),q(this.saat),q(c.x),q(c.d),q(c.vx),q(c.vd),q(c.h),q(c.vh),c.sh===null?-1:q(c.sh),q(a.x),q(a.d),q(a.h),a.sh===null?-1:q(a.sh),q(b.x),q(b.d),q(b.h),q(b.vx),q(b.vd),q(b.vh)]}
  /** konuk: durumu kendi gözünden uygula */
  uygula(d){const[p,o]=this.P,b=this.b,yk=(q,x,y,k)=>{const e=hyp(x-q.x,y-q.d),u=e>1.6?1:k;q.x+=(x-q.x)*u;q.d+=(y-q.d)*u},ters=i=>i<0?i:1-i;this.S=[d[1],d[0]];this.t=d[2];this.w=d[3];const tut=ters(d[4]);if(tut!==this.tut){this.ds=0;if(tut!==0){p.sh=null;p.bek=0}}this.tut=tut;this.temiz=!!(d[5]&1);this.huc=d[5]&2?0:1;this.sayi=d[5]&8?1:0;this.saat=d[6];
    yk(p,d[7],d[8],this.w>0?1:.14);if(this.w>0){p.vx=d[9];p.vd=d[10];p.sh=null;p.bek=0}if(p.sh===null&&!(p.bek>0)){p.h+=(d[11]-p.h)*.4;p.vh=d[12]}
    o.vx=(d[14]-(o.x0??d[14]))/(this.ara||.034);o.vd=(d[15]-(o.d0??d[15]))/(this.ara||.034);o.x0=d[14];o.d0=d[15];if(hyp(o.vx,o.vd)>7)o.vx=o.vd=0;yk(o,d[14],d[15],.5);o.h=d[16];o.sh=d[17]<0?null:d[17];
    if(tut<0){const e=hyp(d[18]-b.x,d[19]-b.d,d[20]-b.h),u=e>.8?1:.5;b.x+=(d[18]-b.x)*u;b.d+=(d[19]-b.d)*u;b.h+=(d[20]-b.h)*u;b.vx=d[21];b.vd=d[22];b.vh=d[23]}if(d[5]&4)this.bit=true}
  /** konuk: iki ileti arası; sayı, top kapma ve süre ev sahibinden gelir. Dönen: şut bırakıldıysa kaç sn basıldığı */
  tah(dt,g){const[p,o]=this.P;let sh=null;if(this.bit)return sh;if(this.w>0){this.w-=dt;p.bas=!!g.sut;this.eldeki(dt);return sh}const top=this.tut===0,ilk=g.sut&&!p.bas;p.bas=!!g.sut;p.bek=Math.max(0,(p.bek||0)-dt);let mx=g.x||0,md=-(g.d||0);const m=hyp(mx,md);if(m>1){mx/=m;md/=m}
    if(p.sh!==null){mx*=.12;md*=.12;p.sh+=dt;if(p.sh>.17&&!p.zip){p.zip=true;p.vh=3.05;p.h=.001}if(!g.sut||p.sh>=TUT){sh=Math.min(p.sh,TUT);p.sh=null;p.bek=.5}}else if(ilk&&p.h<=0&&!(p.bek>0)&&!(this.sayi>0)){if(top){if(this.temiz){p.sh=0;p.zip=false}}else{p.vh=3.35;p.h=.001;p.bek=.3}}
    if(!(this.sayi>0)){const k=1-Math.exp(-dt*(p.h>0?1.6:10)),sp=top?4.3:4.8;p.vx+=(mx*sp-p.vx)*k;p.vd+=(md*sp-p.vd)*k}else{p.vx*=.95;p.vd*=.95}for(const q of[p,o]){q.x=clamp(q.x+q.vx*dt,-EN,EN);q.d=clamp(q.d+q.vd*dt,ON,AR)}if(p.h>0||p.vh>0){p.vh-=G*dt;p.h+=p.vh*dt;if(p.h<=0){p.h=0;p.vh=0}}if(o.sh!==null)o.sh+=dt;
    this.P.forEach((q,i)=>{const t=this.tut===i,r=this.P[1-i];let fx,fd;if(t){const hz=hyp(q.vx,q.vd);if(q.sh===null&&hz>1.2){fx=q.vx;fd=q.vd}else{fx=-q.x;fd=-q.d}}else{const z=this.tut<0?this.b:r;fx=z.x-q.x;fd=z.d-q.d}const f=hyp(fx,fd)||1,z=1-Math.exp(-dt*12);q.yx+=(fx/f-q.yx)*z;q.yd+=(fd/f-q.yd)*z});
    if(this.tut>=0)this.eldeki(dt);else adim(this.b,dt);this.t=Math.max(0,this.t-(this.sayi>0?0:dt));this.saat-=dt;return sh}
  // --- bilgisayar
  bot(dt){const me=this.P[1],o=this.P[0],b=this.b,g={x:0,d:0,sut:false,cal:false},r=this.r,yon=(x,d,k=.25)=>{const a=x-me.x,c=d-me.d,m=hyp(a,c);if(m>.05){const q=Math.min(1,m/k);g.x=a/m*q;g.d=-c/m*q}return m};
    if(this.tut===1){if(me.sh!==null){g.sut=me.sh<this.bt;return g}const dd=hyp(o.x-me.x,o.d-me.d);if(!this.temiz){const a=Math.atan2(me.x,Math.max(.8,me.d));yon(Math.sin(a)*7.3,Math.cos(a)*7.3)}else{if(!this.plan){const q=r(),s=r()<.5?-1:1;this.plan=q<.44?{n:'dal',x:s*.5,d:.9}:q<.76?{n:'orta',x:s*(.5+r()*2.8),d:2.6+r()*2.2}:{n:'uc',x:s*Math.sin(r()*1.05)*7.05,d:0};if(this.plan.n==='uc')this.plan.d=Math.sqrt(Math.max(0,7.05**2-this.plan.x**2));this.kay=0}
        const L=yon(this.plan.x,this.plan.d),hk=hyp(me.x,me.d);const on=dd<1.6&&((o.x-me.x)*g.x-(o.d-me.d)*g.d)/dd>.35;if(on&&this.kay<=0){this.kay=.55+r()*.4;this.ks=r()<.5?-1:1}if(this.kay>0){this.kay-=dt;const x=g.x,y=g.d;g.x=x*.45-y*this.ks*.9;g.d=y*.45+x*this.ks*.9}
        const acik=dd>1.9&&hk<7.3&&r()<dt*(1.2+.3*this.lv);if(L<.4||this.plan.n==='dal'&&hk<1.7||this.saat<3.4&&hk<8||acik){this.bt=clamp(YES+gauss(r)*(.095-.012*this.lv),.2,TUT+.1);g.sut=true}}return g}
    if(this.tut===0){const L=hyp(o.x,o.d)||1,ar=o.sh!==null?.78:clamp(.95+L*.06,.95,1.5)-.05*this.lv;yon(o.x-o.x/L*ar,o.d-o.d/L*ar,.35);if(o.sh!==null){if(this.tp===undefined)this.tp=.2+r()*.22-.02*this.lv+(r()<.36-.05*this.lv?9:0);if(o.sh>this.tp&&hyp(o.x-me.x,o.d-me.d)<1.8&&me.h<=0)g.sut=true}else this.tp=undefined;if(hyp(o.x-me.x,o.d-me.d)<1.15&&r()<dt*(.55+.12*this.lv))g.cal=true;return g}
    // sahipsiz top: düşeceği yere
    const T=clamp((b.vh+Math.sqrt(Math.max(0,b.vh*b.vh+2*G*(b.h-1.6))))/G,0,.9);if(this.serb)yon(b.x+b.vx*T,b.d+b.vd*T);else{const s=Math.sign(b.x||.5);yon(s*.6,1.5,.6)}if(this.serb&&me.h<=0&&b.h>2.3&&b.h<3&&b.vh<0&&hyp(b.x-me.x,b.d-me.d)<.8&&r()<.2)g.sut=true;return g}
}
