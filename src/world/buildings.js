// Kampüs binaları: ayak izinden cephe, pencere, saçak ve çatı üretimi
import {modelPerdesi} from './perde.js';
import {sucoolCevre,susimit,SIMIT} from './kiosks.js';
import * as THREE from 'three';
import {U,patch,Geo,rng,clamp,segDist} from '../core.js';
import {LM,POST,extras,Signs} from './landmarks.js';
import {PHONE,asset} from '../device.js';
import {terasta} from './ic/fman.js';
import {yeniBinalar} from './yeni.js';

export const L={stone:0,brick:1,plaster:2,roof:3,flat:4};
const WHITE=[.93,.91,.87],TERRA=[.47,.17,.11];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
function clip(P,a,b){const o=[],s=p=>cross(sub(b,a),sub(p,a));for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],d=s(p),e=s(q);if(d>=-1e-6)o.push(p);if((d>1e-6&&e<-1e-6)||(d<-1e-6&&e>1e-6)){const t=d/(d-e);o.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}return o}
const area=P=>{let a=0;for(let i=0;i<P.length;i++)a+=cross(P[i],P[(i+1)%P.length]);return a/2};
export function clean(P){const o=[];for(const p of P)if(!o.length||Math.hypot(p[0]-o[o.length-1][0],p[1]-o[o.length-1][1])>.15)o.push(p);while(o.length>1&&Math.hypot(o[0][0]-o[o.length-1][0],o[0][1]-o[o.length-1][1])<.15)o.pop();
  return o.filter((p,i)=>{const a=o[(i+o.length-1)%o.length],b=o[(i+1)%o.length],u=sub(p,a),v=sub(b,p);return Math.abs(cross(u,v))>.02*Math.hypot(...u)*Math.hypot(...v)})}
export function convex(P,d=0){P=clean(P);if(P.length<3||area(P)<4)return[];
  for(let i=0;i<P.length;i++){const a=P[(i+P.length-1)%P.length],b=P[i],c=P[(i+1)%P.length],u=sub(b,a),v=sub(c,b);if(cross(u,v)<-.14*Math.hypot(...u)*Math.hypot(...v)){if(d>5)return[P];return[...convex(clip(P,a,b),d+1),...convex(clip(P,b,c),d+1)]}}return[P]}
function offset(P,e){return P.map((p,i)=>{const a=P[(i+P.length-1)%P.length],c=P[(i+1)%P.length];const u=sub(p,a),v=sub(c,p),lu=Math.hypot(...u),lv=Math.hypot(...v),n1=[u[1]/lu,-u[0]/lu],n2=[v[1]/lv,-v[0]/lv],k=1+n1[0]*n2[0]+n1[1]*n2[1];return[p[0]+(n1[0]+n2[0])*e/Math.max(k,.3),p[1]+(n1[1]+n2[1])*e/Math.max(k,.3)]})}

const inP=(x,y,P)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])r=!r}return r};
export async function buildBuildings(scene,m,ground,col,plan){
  const[mats,yeni]=await Promise.all([materials(),yeniBinalar()]);
  const cells=new Map(),R=rng(42),segs=[],signs=new Signs(scene);
  const cell=(x,y)=>{const k=Math.floor(x/170)+','+Math.floor(y/170);let c=cells.get(k);if(!c)cells.set(k,c={w:new Geo,g:new Geo});return c};
  const V=(x,h,y)=>[x,h,-y];
  Object.assign(LM,{susimit});for(const[sira,b]of m.buildings.entries()){
    if(yeni.has(sira)&&b.n==='Sabanci Simit'){/* oyun bunu başka tabana çizer; kendi dosyası gelince haritadaki tabanda durur */}else if(b.n==='Sabanci Simit'){b.s='susimit';b.o=SIMIT.o}else if(b.n==='Hangar')b.l=1;
    const P=clean(b.o);if(P.length<3)continue;
    const cx=P.reduce((s,p)=>s+p[0],0)/P.length,cy=P.reduce((s,p)=>s+p[1],0)/P.length,C=cell(cx,cy),W=C.w,G=C.g;
    const far=b.f===1&&Math.hypot(cx+390,cy-1140)>170;
    const gh=p=>ground.h(p[0],-p[1]);const hs=P.map(gh),mx=Math.max(...hs),mn=Math.min(...hs);
    const rings=[P,...b.h.map(clean)];
    if(yeni.has(sira)||!['canopy','amphi','opetroof','rotunda','fasshane'].includes(b.s)){const I=yeni.get(sira)?.bilgi;for(const r of b.n==='FMAN'?[]/* duvarları ic/fman.js örer */:I?.ic||rings)for(let i=0;i<r.length;i++){const a=r[i],c=r[(i+1)%r.length];segs.push([a[0],-a[1],c[0],-c[1]])}for(const[x,y,r=.8]of I?.ayak||[])col.circle(x,-y,r)/* revakın altına girilir: duvar içeride, sütunlar engel */
      if(b.n==='FMAN')for(const r of(I?.ic||[]).slice(1))r.forEach((a,i)=>{const c=r[(i+1)%r.length];col.seg(a[0],-a[1],c[0],-c[1],{y0:10,y1:29.8})})/* revak ayakları; üstlerindeki terasta yürünür */}
    let st=b.s==='library'?'academic':b.s==='shop'?'apt':b.s;const fh=st==='academic'?4.2:st==='dorm'?3.05:st==='industrial'?4.5:st==='apt'||st==='shop'?3.05:3.2;
    const base=mn+Math.min(mx-mn,st==='academic'?(mx-mn)*.3:(mx-mn)*.6)-.2,top=base+fh*b.l;
    const wall=(a,c,fn)=>{const u=sub(c,a),len=Math.hypot(...u);u[0]/=len;u[1]/=len;const n=[u[1],-u[0]],N=[n[0],0,-n[1]];
      const Q=(t,h,o)=>V(a[0]+u[0]*t+n[0]*o,h,a[1]+u[1]*t+n[1]*o);
      const rect=(t0,t1,h0,h1,o,layer,col)=>{if(t1-t0<.01||h1-h0<.01)return;W.quad(Q(t0,h0,o),Q(t1,h0,o),Q(t1,h1,o),Q(t0,h1,o),N,[[t0,h0-base],[t1,h0-base],[t1,h1-base],[t0,h1-base]],[...col,layer])};
      const ledge=(t0,t1,h,o0,o1,up,layer,col)=>{const y=up?1:-1,q=up?[Q(t0,h,o1),Q(t1,h,o1),Q(t1,h,o0),Q(t0,h,o0)]:[Q(t0,h,o0),Q(t1,h,o0),Q(t1,h,o1),Q(t0,h,o1)];W.quad(...q,[0,y,0],[[t0,0],[t1,0],[t1,o1-o0],[t0,o1-o0]],[...col,layer])};
      const side=(t,h0,h1,o0,o1,right,layer,col)=>{const s=right?1:-1,q=right?[Q(t,h0,o1),Q(t,h0,o0),Q(t,h1,o0),Q(t,h1,o1)]:[Q(t,h0,o0),Q(t,h0,o1),Q(t,h1,o1),Q(t,h1,o0)];W.quad(...q,[u[0]*s,0,-u[1]*s],[[0,h0-base],[o1-o0,h0-base],[o1-o0,h1-base],[0,h1-base]],[...col,layer])};
      const band=(t0,t1,h0,h1,o,layer,col)=>{rect(t0,t1,h0,h1,o,layer,col);ledge(t0,t1,h1,0,o,true,layer,col);ledge(t0,t1,h0,0,o,false,layer,col)};
      // çatı korkuluğunun içe bakan yüzü: yoksa yukarıdan bakınca kenar havada tel gibi görünür
      const ic=(h0,h1,layer,col)=>W.quad(Q(len,h0,0),Q(0,h0,0),Q(0,h1,0),Q(len,h1,0),[-N[0],0,-N[2]],[[0,0],[len,0],[len,h1-h0],[0,h1-h0]],[...col,layer]);
      const glass=(t0,t1,h0,h1,o,pane,dark=0)=>{const w=t1-t0,h=h1-h0;const r=R();G.quad(Q(t0,h0,o),Q(t1,h0,o),Q(t1,h1,o),Q(t0,h1,o),N,[[0,0],[w,0],[w,h],[0,h]],[w,h,r,pane+dark*10])};
      const gmin=Math.min(gh(a),gh(c)),yer=(t0,t1)=>{let m=-1e9;for(let i=0;i<4;i++){const t=(t0+(t1-t0)*i/3)/len;m=Math.max(m,gh([a[0]+(c[0]-a[0])*t+n[0]*.5,a[1]+(c[1]-a[1])*t+n[1]*.5]))}return m};fn({len,rect,ledge,side,band,glass,ic,gmin,yer,Q,n,u})};
    // çatıya konan şeyin yeri: nokta binanın içinde ve kenardan d uzakta değilse en yakın uygun nokta (L ve U planlarda ağırlık merkezi avluya düşer)
    const ust=(q,d)=>{const ok=p=>inP(p[0],p[1],P)&&!rings.slice(1).some(h=>inP(p[0],p[1],h))&&rings.every(r=>r.every((a,i)=>segDist(p[0],p[1],a,r[(i+1)%r.length])>=d));if(ok(q))return q;for(let r=1;r<60;r+=1)for(let k=0;k<16;k++){const p=[q[0]+r*Math.cos(k*.3927),q[1]+r*Math.sin(k*.3927)];if(ok(p))return p}return null};
    const floorsFrom=gmin=>{let k=0;while(base+k*fh>gmin-.4&&k>-4)k--;return k};

    const ctx={m,onRoad:(x,y,d)=>m.roads.some(R=>R.k!==9&&R.p.some((p,i)=>i&&Math.abs(p[0]-x)<60&&segDist(x,y,R.p[i-1],p)<d)),b,P,cx,cy,W,G,V,wall:(a,c,f)=>wall(a,c,f),flat,hipRoof,cone,gh,mn,mx,base,top,R,signs,col,rings,convex,ground,area,dome,solar};
    if(yeni.has(sira)){const i0=W.i.length,t=yeni.get(sira)({W,G,gh}),pe=b.n!=='FMAN'&&modelPerdesi(W,i0,yeni.get(sira).bilgi?.ic||[P]);if(pe)(m.perde??=[]).push(pe);if(st==='uc'&&t)m.ucN=t-.9; // terastaki sohbet (spots.js)
      if(st==='rotunda')LM.rotunda(ctx);POST(t?{...ctx,top:t-1.2}:ctx);continue}
    if(LM[st]){LM[st](ctx);if(st==='uc')POST(ctx);continue}
    if(b.n!=='FMAN'&&['academic','dorm','generic','house','apt'].includes(st))(m.perde??=[]).push({P:P.map(p=>[p[0],-p[1]]),ust:top}); // dolu duvarlı: arkasındaki ağaçlar çizilmez (perde.js)
    if(st==='academic'){
      const S=[1,.985,.94];
      for(const r of rings)for(let i=0;i<r.length;i++)wall(r[i],r[(i+1)%r.length],w=>{
        const k0=floorsFrom(w.gmin),nb=Math.max(1,Math.round(w.len/6.4)),bw=w.len/nb,pil=w.len<4?0:.62;
        for(let k=k0;k<b.l;k++){const y=base+k*fh;
          if(w.len<3){w.rect(0,w.len,y,y+fh,0,L.stone,S);continue}
          for(let j=0;j<nb;j++){const t0=j*bw+pil,t1=(j+1)*bw-pil,h0=y+(k>0?1.05:.7),h1=y+3.25,blank=nb>2&&((i*7+j*3+k)%11===0)||h1-w.yer(t0,t1)<1.6;/* pencere toprağa gömülecekse duvar */
            const gf=k<=0,ly=gf?L.brick:L.stone,lc=gf?[1,1,1]:S;w.rect(t0,t1,y,blank?y+3.25:h0,0,ly,lc);
            if(!blank){w.glass(t0,t1,h0,h1,-.28,1.35);w.ledge(t0,t1,h0,-.28,.06,true,L.stone,S);w.ledge(t0,t1,h1,-.28,0,false,L.flat,[.6,.6,.58]);w.side(t0,h0,h1,-.28,0,true,ly,lc);w.side(t1,h0,h1,-.28,0,false,ly,lc)}
            w.rect(t0,t1,y+3.25,y+fh,.05,L.stone,S);w.ledge(t0,t1,y+3.25,0,.05,false,L.stone,S)}
          for(let j=0;j<=nb;j++){const c=j*bw,o=.3,p0=Math.max(-o,c-pil),p1=Math.min(w.len+o,c+pil);w.rect(p0,p1,y,y+fh,o,L.stone,S);if(p0>0)w.side(p0,y,y+fh,0,o,false,L.stone,S);if(p1<w.len)w.side(p1,y,y+fh,0,o,true,L.stone,S)}}
        w.band(-.3,w.len+.3,top,top+.95,.34,L.stone,[1.02,1,.96]);w.band(-.42,w.len+.42,top+.95,top+1.12,.46,L.flat,[.83,.81,.76]);w.ic(top,top+1.12,L.stone,[1.02,1,.96])});
      // SL'nin kuzey yüzü: otoparka bakan çizgili taş kolonlar ve kiriş (Street View)
      if(b.n==='SL')wall([-49.3,63.4],[-118.6,43.3],w=>{const h=w.gmin+5.6,T=[1.02,1,.95];for(let t=.5;t<=w.len;t+=6.86){const y=w.gmin-1;w.rect(t-.5,t+.5,y,h-1.3,.5,L.stone,T);w.side(t-.5,y,h-1.3,-.5,.5,false,L.stone,T);w.side(t+.5,y,h-1.3,-.5,.5,true,L.stone,T);w.rect(t+.5,t+.72,y,h-1.3,.3,L.brick,[1,1,1]);w.side(t+.72,y,h-1.3,-.3,.3,true,L.brick,[1,1,1]);w.rect(t-.72,t-.5,y,h-1.3,.3,L.brick,[1,1,1]);w.side(t-.72,y,h-1.3,-.3,.3,false,L.brick,[1,1,1])}
        w.rect(-.2,w.len+.7,h-1.3,h,.6,L.stone,T);w.ledge(-.2,w.len+.7,h,-.6,.6,true,L.flat,[.8,.78,.73]);w.ledge(-.2,w.len+.7,h-1.3,-.6,.6,false,L.flat,[.7,.68,.64]);w.side(-.2,h-1.3,h,-.6,.6,false,L.stone,T);w.side(w.len+.7,h-1.3,h,-.6,.6,true,L.stone,T)});
      flat(P,b.h,top+.15,[.44,.43,.41]);
      solar(P,b.h,top+.2);for(let i=0;i<Math.min(9,area(P)/260);i++){const t=R()*P.length|0,p=P[t],q=ust([p[0]+(cx-p[0])*(.12+.16*R()),p[1]+(cy-p[1])*(.12+.16*R())],2.8)||[p[0],p[1]];const bos=b.n==='FMAN'&&terasta(P,...q);if(i%3===0){if(!bos)cone(q[0],q[1],2.1,top+.2,3.3,[.13,.16,.19],[.20,.24,.28],.9);continue}const bu=2+3*R(),bv=1.6+2*R(),ba=R()*.4;if(!bos)W.box(q[0],top+1,-q[1],bu,1.7,bv,ba,[.62,.63,.64,L.flat])}
    }else if(st==='dorm'||st==='generic'||st==='house'||st==='apt'){
      const apt=st==='apt',hip=st==='dorm'||(st!=='generic'&&(!apt||R()<.45))||(st==='generic'&&area(P)<500&&b.n!=='SuCool'&&b.n!=='Coffy'),wc=st==='dorm'?WHITE:apt?[[.86,.79,.68],[.80,.78,.75],[.88,.84,.76],[.74,.66,.58],[.80,.72,.55],[.83,.80,.80]][R()*6|0]:st==='house'?[[.86,.78,.66],[.82,.80,.76],[.78,.68,.58]][R()*3|0]:[.80,.78,.74],str=st==='dorm'?TERRA:[.6,.58,.54];
      // yurtlar: beyaz sıva, her katta ince bordo şerit, en kısa cephede açık merdiven kulesi; tuğla zemin kat yalnız lojman bloklarında
      const blok=st==='dorm'&&/Lojman$|^B13/.test(b.n);let kule=-1;if(st==='dorm'&&b.l===4&&!blok){let d=1e9;P.forEach((p,i)=>{const q=P[(i+1)%P.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l>7.5&&l<17&&l<d){d=l;kule=i}})}
      wall_(rings);
      function wall_(rs){for(const r of rs)for(let i=0;i<r.length;i++)wall(r[i],r[(i+1)%r.length],w=>{
        const k0=floorsFrom(w.gmin),nb=Math.max(1,Math.floor(w.len/(st==='dorm'?4.3:3.9))),bw=w.len/nb,WC=wc,mer=i===kule&&r===rings[0],m0=w.len/2-2.3,m1=w.len/2+2.3;
        for(let k=k0;k<b.l;k++){const y=base+k*fh,br=blok&&k<1,ly=br?L.brick:L.plaster,wc=br?[1,1,1]:WC;if(br&&w.len>1&&!far){w.band(-.02,w.len+.02,y+.72,y+.86,.04,L.flat,[.92,.90,.86]);w.band(-.02,w.len+.02,y+2.46,y+2.72,.05,L.flat,[.92,.90,.86])}
          if(mer){w.rect(0,m0,y,y+fh,0,ly,wc);w.rect(m1,w.len,y,y+fh,0,ly,wc);w.rect(m0,m1,y,y+fh,-1.1,L.plaster,[.42,.41,.40]);w.side(m0,y,y+fh,-1.1,0,true,ly,wc);w.side(m1,y,y+fh,-1.1,0,false,ly,wc);w.ledge(m0,m1,y+.02,-1.1,0,true,L.flat,[.6,.59,.57]);w.ledge(m0,m1,y-.16,-1.1,0,false,L.flat,[.7,.69,.66]);w.band(m0,m1,y-.16,y+1.02,.06,ly,wc)}
          else if(w.len<3||far){w.rect(0,w.len,y,y+fh,0,ly,wc);if(far&&w.len>5)w.glass(.8,w.len-.8,y+1,y+2.2,.02,1.3);}
          else for(let j=0;j<nb;j++){const c=(j+.5)*bw,ww=Math.min(bw-.9,st==='dorm'?((j+i)%4===1?1.05:1.95):(j+i)%3===1?1.5:2.55)/2,t0=j*bw,t1=t0+bw,a=c-ww,d=c+ww,h0=y+.95,h1=y+2.35;
            if(ww<.4||((i*5+j*3)%7===6&&nb>3)||h0<w.yer(a,d)+.3){w.rect(t0,t1,y,y+fh,0,ly,wc);continue}
            w.rect(t0,t1,y,h0,0,ly,wc);w.rect(t0,t1,h1,y+fh,0,ly,wc);w.rect(t0,a,h0,h1,0,ly,wc);w.rect(d,t1,h0,h1,0,ly,wc);
            w.glass(a,d,h0,h1,st==='dorm'?-.12:-.2,.98);if(apt&&k>(b.n==='SU TEKEL'?1:0)&&w.len>9&&(j+i)%3===0){const o=1.15,q=[a-.35,d+.35];w.band(q[0],q[1],y+.02,y+.16,o,L.flat,[.8,.79,.76]);w.glass(q[0],q[1],y+.16,y+1.05,o-.03,1.2);w.side(q[0],y+.16,y+1.05,0,o-.03,false,L.flat,[.35,.45,.55]);w.side(q[1],y+.16,y+1.05,0,o-.03,true,L.flat,[.35,.45,.55])};w.ledge(a,d,h0,-.2,.05,true,L.flat,[.8,.78,.74]);w.ledge(a,d,h1,-.2,0,false,ly,wc);w.side(a,h0,h1,-.2,0,true,ly,wc);w.side(d,h0,h1,-.2,0,false,ly,wc)}
          if(!far&&!br&&!mer)w.band(-.05,w.len+.05,y+(st==='dorm'?-.06:.02),y+.2,.05,L.flat,apt?[.9,.89,.86]:str)}
        if(st==='dorm'&&!blok&&!far)w.band(-.09,w.len+.09,base+k0*fh-.3,Math.min(Math.max(w.gmin,base-.3)+.45,w.gmin+.95),.09,L.brick,[.9,.85,.82]);
        if(!hip){w.band(-.1,w.len+.1,top,top+.7,.1,L.plaster,wc);w.ic(top,top+.7,L.plaster,wc)}})}
      if(hip&&!b.h.length){for(const q of convex(P))hipRoof(q,top,.95,.40);if(st==='dorm'){for(let i=0;i<2;i++){const e=i?P[0]:P[P.length>>1],q=ust([e[0]+(cx-e[0])*.3,e[1]+(cy-e[1])*.3],.8);if(q)W.box(q[0],top+2.6,-q[1],.9,3.2,.7,.3,[...WHITE,L.plaster])}}}
      else{flat(P,b.h,top+.1,[.5,.49,.47]);if(apt){const q=ust([cx,cy],2),a=R()*3;if(q)W.box(q[0],top+1.1,-q[1],2.4,2,2.8,a,[...wc,L.plaster])}}
    }else if(st==='industrial'){
      const g=.55+.3*R(),c=[g,g*(.97+.05*R()),g*(.95+.1*R())];
      for(let i=0;i<P.length;i++)wall(P[i],P[(i+1)%P.length],w=>{w.rect(0,w.len,mn-1,top+.8,0,L.plaster,c);w.rect(0,w.len,top+.2,top+.8,.04,L.flat,[.35,.4,.45]);w.ic(top+.2,top+.8,L.plaster,c);if(w.len>12)w.glass(2,w.len-2,top-2.2,top-1,.03,3)});flat(P,b.h,top+.3,R()<.5?[.78,.78,.77]:[.60,.61,.62]);if(area(P)>1500)solar(P,b.h,top+.32,R()<.6);
    }else if(st==='canopy'){const h=mx+4.6;flat(P,[],h+.45,[.75,.76,.78]);const Q=[...P].reverse();W.poly(Q.map(p=>V(p[0],h,p[1])),[0,-1,0],p=>[p[0],p[2]],[.6,.6,.6,L.flat]);
      for(let i=0;i<P.length;i++)wall(P[i],P[(i+1)%P.length],w=>w.rect(0,w.len,h,h+.5,0,L.flat,[.8,.2,.12]));for(const p of P)W.box(p[0]*.9+cx*.1,(h+gh(p))/2,-(p[1]*.9+cy*.1),.35,h-gh(p)+.4,.35,0,[.8,.8,.8,L.flat]);
    }

    // simge yapılar (konum ve çaplar uydu görünümünden ölçüldü)
        if(b.s==='library'){cone(-113.5,-151.5,16.8,top+1.1,.9,[.8,.8,.78],null,16.2);cone(-113.5,-151.5,16.2,top+2,6.2,[.88,.89,.88],[.30,.42,.50],2.2);cone(-113.5,-151.5,2.6,top+8.1,.9,[.7,.72,.74])}
    POST(ctx);
    if(b.n==='FMAN'){turret(39,95,5.6,base,top+3.4)}
    if(st==='academic'&&!b.n&&Math.hypot(cx+172,cy-29)<12){const x=-173,y=41;for(let k=0;k<9;k++){const s=21-k*1.9;W.box(x,top+.6+k*.72,-y,s,.74,s,-.28,[.90,.88,.83,L.plaster])}W.box(x,top+7,-y,3.4,.5,3.4,-.28,[.5,.56,.6,L.flat])}
    function flat(P,holes,h,col){const s=P.map(p=>new THREE.Vector2(...p)),H=holes.map(r=>clean(r).map(p=>new THREE.Vector2(...p)));const T=THREE.ShapeUtils.triangulateShape(s,H),all=[...s,...H.flat()],k=W.count;for(const p of all)W.vert(p.x,h,-p.y,0,1,0,p.x,p.y,[...col,L.plaster]);for(const t of T)W.i.push(k+t[0],k+t[1],k+t[2])}
    function hipRoof(Q,h,over,sl){const E=offset(Q,over),n=E.length,ed=E.map((a,i)=>{const c=E[(i+1)%n],u=sub(c,a),l=Math.hypot(...u);return{a,u:[u[0]/l,u[1]/l],n:[u[1]/l,-u[0]/l],l}});
      const D=(e,p)=>-(p[0]-e.a[0])*e.n[0]-(p[1]-e.a[1])*e.n[1];
      W.poly([...E].reverse().map(p=>V(p[0],h-.02,p[1])),[0,-1,0],p=>[p[0],p[2]],[.88,.86,.82,L.flat]);
      ed.forEach((e,i)=>{let F=E;ed.forEach((g,j)=>{if(i===j)return;const o=[];const f=p=>D(g,p)-D(e,p);for(let k=0;k<F.length;k++){const p=F[k],q=F[(k+1)%F.length],d1=f(p),d2=f(q);if(d1>=-1e-6)o.push(p);if((d1>1e-6&&d2<-1e-6)||(d1<-1e-6&&d2>1e-6)){const t=d1/(d1-d2);o.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}F=o});
        const c=E[(i+1)%n];const l=Math.hypot(sl,1),N=[e.n[0]*sl/l,1/l,-e.n[1]*sl/l];
        W.quad(V(e.a[0],h-.02,e.a[1]),V(c[0],h-.02,c[1]),V(c[0],h+.2,c[1]),V(e.a[0],h+.2,e.a[1]),[e.n[0],0,-e.n[1]],[[0,0],[1,0],[1,1],[0,1]],[.86,.84,.8,L.flat]);
        if(F.length>2)W.poly(F.map(p=>V(p[0],h+.2+D(e,p)*sl,p[1])),N,p=>{const q=[p[0],-p[2]];return[(q[0]-e.a[0])*e.u[0]+(q[1]-e.a[1])*e.u[1],D(e,q)*l]},[1,1,1,L.roof])})}
    function dome(x,y,r,h,H){const n=40,R=(r*r+H*H)/(2*H),m=8;for(let ring=0;ring<m;ring++)for(let a=0;a<n;a++){const f=(k,q)=>{const rr=r*(1-k/m*.94),hh=Math.sqrt(R*R-rr*rr)-(R-H),t=q/n*Math.PI*2;return{p:V(x+rr*Math.cos(t),h+1.6+hh,y+rr*Math.sin(t)),n:[rr*Math.cos(t)/R,Math.sqrt(1-(rr/R)**2),-rr*Math.sin(t)/R]}};const A=f(ring,a),B=f(ring,a+1),D=f(ring+1,a+1),E=f(ring+1,a),k=W.count,c=ring>m-3?[.10,.12,.14]:(a%2?[.50,.52,.55]:[.68,.70,.73]);[A,B,D,E].forEach(q=>W.vert(...q.p,...q.n,q.p[0],q.p[2],[...c,L.flat]));W.i.push(k,k+1,k+2,k,k+2,k+3)}
      for(let a=0;a<n;a++){const t0=a/n*Math.PI*2,t1=(a+1)/n*Math.PI*2,p=[x+r*Math.cos(t0),y+r*Math.sin(t0)],q=[x+r*Math.cos(t1),y+r*Math.sin(t1)],tm=(t0+t1)/2,N=[Math.cos(tm),0,-Math.sin(tm)],w=Math.hypot(q[0]-p[0],q[1]-p[1]);G.quad(V(p[0],h-1,p[1]),V(q[0],h-1,q[1]),V(q[0],h+1.7,q[1]),V(p[0],h+1.7,p[1]),N,[[0,0],[w,0],[w,2.7],[0,2.7]],[w,2.7,R_(a),1.3])}
      W.box(x,h+1.6+H+.6,-y,3,1.4,3,.4,[.7,.71,.73,L.flat])}
    function R_(a){return(Math.sin(a*91.7)*43758.5)%1*.5+.5}
    function turret(x,y,r,h0,h1){const n=24;for(let a=0;a<n;a++){const t0=a/n*6.2832,t1=(a+1)/n*6.2832,p=[x+r*Math.cos(t0),y+r*Math.sin(t0)],q=[x+r*Math.cos(t1),y+r*Math.sin(t1)],w=Math.hypot(q[0]-p[0],q[1]-p[1]),tm=(t0+t1)/2,N=[Math.cos(tm),0,-Math.sin(tm)];
      W.quad(V(p[0],h0-2,p[1]),V(q[0],h0-2,q[1]),V(q[0],h1,q[1]),V(p[0],h1,p[1]),N,[[a*w,0],[a*w+w,0],[a*w+w,h1-h0],[a*w,h1-h0]],[1,.985,.94,a%3?L.brick:L.stone]);if(a%3)G.quad(V(p[0]*1.0+N[0]*.04,h1-3,p[1]-N[2]*.04),V(q[0]+N[0]*.04,h1-3,q[1]-N[2]*.04),V(q[0]+N[0]*.04,h1-.8,q[1]-N[2]*.04),V(p[0]+N[0]*.04,h1-.8,p[1]-N[2]*.04),N,[[0,0],[w,0],[w,2.2],[0,2.2]],[w,2.2,R_(a),1.3])}cone(x,y,r+.8,h1,2.6,[.5,.52,.54])}
    function cone(x,y,r,h,H,c,c2,r1=0){const n=32;for(let a=0;a<n;a++){const t0=a/n*6.2832,t1=(a+1)/n*6.2832,tm=(t0+t1)/2,l=Math.hypot(H,r-r1),N=[Math.cos(tm)*H/l,(r-r1)/l,-Math.sin(tm)*H/l],k=W.count,cc=c2&&a%2?c2:c;for(const[t,rr,hh]of[[t0,r,h],[t1,r,h],[t1,r1,h+H],[t0,r1,h+H]])W.vert(x+rr*Math.cos(t),hh,-(y+rr*Math.sin(t)),...N,rr,hh,[...cc,L.flat]);W.i.push(k,k+1,k+2,k,k+2,k+3)}}
    function solar(P,holes,h,on=true){if(!on)return;let bi=0,bl=0;for(let i=0;i<P.length;i++){const u=sub(P[(i+1)%P.length],P[i]),l=Math.hypot(...u);if(l>bl){bl=l;bi=i}}const u=sub(P[(bi+1)%P.length],P[bi]);u[0]/=bl;u[1]/=bl;const v=[-u[1],u[0]],xs=P.map(p=>p[0]*u[0]+p[1]*u[1]),ys=P.map(p=>p[0]*v[0]+p[1]*v[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
      const ok=(x,y)=>inP(x,y,P)&&!holes.some(q=>inP(x,y,q)),sx=5.2,sy=3.1,A=Math.atan2(u[1],u[0]);for(let a=x0+3;a<x1-3;a+=sx+.5)for(let c=y0+3;c<y1-3;c+=sy+1.1){if(Math.floor((a-x0)/28)%4===3||Math.floor((c-y0)/17)%3===2)continue;const X=(s,t)=>[(a+s)*u[0]+(c+t)*v[0],(a+s)*u[1]+(c+t)*v[1]];const Q=[X(0,0),X(sx,0),X(sx,sy),X(0,sy)],Z=[X(-1.6,-1.6),X(sx+1.6,-1.6),X(sx+1.6,sy+1.6),X(-1.6,sy+1.6)];if(!Z.every(q=>ok(...q)))continue;W.quad(V(Q[0][0],h+.12,Q[0][1]),V(Q[1][0],h+.12,Q[1][1]),V(Q[2][0],h+.5,Q[2][1]),V(Q[3][0],h+.5,Q[3][1]),[-v[0]*.12,.99,v[1]*.12],[[0,0],[1,0],[1,1],[0,1]],[.035,.05,.10,L.flat])}}
  }
  // haritada olmayan, yalnız Blender'dan gelen yapılar
  for(const{kur,P,c,ic}of yeni.ek||[]){const C=cell(...c);kur({W:C.w,G:C.g,gh:p=>ground.h(p[0],-p[1])});for(const r of ic||[P])r.forEach((a,i)=>{const q=r[(i+1)%r.length];segs.push([a[0],-a[1],q[0],-q[1]])})}
  const EX={w:new Geo,g:new Geo};extras({W:EX.w,G:EX.g,V,signs,col,ground,R,scene,m,gecit:yeni.gecit});sucoolCevre({W:EX.w,ground,signs,col});cells.set('ex',EX);
  if(plan)for(const c of cells.values()){c.w.carve(plan.cuts);c.g.carve(plan.cuts)}
  let tris=0;
  for(const c of cells.values()){for(const k of['w','g']){if(!c[k].count)continue;const me=new THREE.Mesh(c[k].build(),mats[k]);me.castShadow=k==='w';me.receiveShadow=true;me.matrixAutoUpdate=false;scene.add(me);tris+=c[k].i.length/3}}
  console.info('bina üçgeni',tris);
  return{segs,mats,signs,plan};
}

async function materials(){
  const S=PHONE?512:1024,names=['stone','brick','plaster','roof'],load=u=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=asset(u)});
  const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true});
  const mk=async(suf,srgb,fill)=>{const d=new Uint8Array(S*S*4*5);const ims=await Promise.all(names.map(n=>load(`textures/${n}_${suf}.webp`)));ims.forEach((im,i)=>{g.drawImage(im,0,0,S,S);d.set(g.getImageData(0,0,S,S).data,i*S*S*4)});for(let k=4*S*S*4;k<d.length;k+=4){d[k]=fill[0];d[k+1]=fill[1];d[k+2]=fill[2];d[k+3]=255}
    const t=new THREE.DataArrayTexture(d,S,S,5);t.format=THREE.RGBAFormat;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=PHONE?4:8;if(PHONE)t.onUpdate=()=>{t.image.data=null};t.needsUpdate=true;return t};
  const[dif,nor]=await Promise.all([mk('diff',true,[255,255,255]),mk('nor',false,[128,128,255])]).catch(async()=>[await mk('diff',true,[255,255,255]),await mk('nor',false,[128,128,255])]);
  const w=patch(new THREE.MeshStandardMaterial({roughness:.85}),{key:'wall',uniforms:{tD:{value:dif},tN:{value:nor}},
    v:[['#include <common>','#include <common>\nattribute vec4 color; varying vec4 vC; varying vec2 vQ; varying vec3 vW,vWN;'],['#include <begin_vertex>','#include <begin_vertex>\nvC=color; vQ=uv; vW=position; vWN=normal;']],
    f:[['#include <common>','#include <common>\nprecision highp sampler2DArray; varying vec4 vC; varying vec2 vQ; varying vec3 vW,vWN; uniform sampler2DArray tD,tN; uniform sampler2D tNoise; vec3 gNm; float gL;'],
     ['#include <map_fragment>',`float lay=floor(vC.a+.5); gL=lay; vec2 q=vQ/(lay<.5?2.4:lay<1.5?1.7:lay<2.5?3.2:2.1);
       vec4 t=texture(tD,vec3(q,lay)); gNm=texture(tN,vec3(q,lay)).xyz*2.-1.; vec3 c=t.rgb;
       float n1=texture2D(tNoise,vec2(vW.x+vW.z,vW.y)/27.).r,n2=texture2D(tNoise,vec2(vW.x-vW.z,vW.y*.35)/7.).r;
       if(lay<.5){ c=mix(vec3(dot(c,vec3(.33))),c,.40); c=mix(vec3(.95,.905,.82),c*1.9,.34); float y=mod(vQ.y,1.05),fw=fwidth(vQ.y); float st=1.-smoothstep(.085-fw,.085+fw,abs(y-.525)); st*=step(abs(vWN.y),.5); c=mix(c,vec3(.36,.12,.075)*(.8+.4*n2),st*.92*(1.-smoothstep(.16,.6,fw)));c=mix(c,mix(c,vec3(.36,.12,.075),.15),smoothstep(.16,.6,fw)*step(abs(vWN.y),.5)); }
       else if(lay<1.5){ c=mix(c,vec3(.33,.125,.085),.35)*vec3(1.52,1.27,1.22); }
       else if(lay<2.5){ c=mix(vec3(1.),c/.42,.35); }
       else if(lay<3.5){ c*=vec3(1.05,.88,.8)*1.15; }
       c*=vC.rgb; c*=mix(.80,1.1,n1)*mix(.92,1.05,n2); if(abs(vWN.y)<.5&&lay<2.5) c*=mix(.80,1.,smoothstep(0.,1.3,vQ.y+n2*.7)+step(vQ.y,-.4));
       diffuseColor.rgb=c;`],
     ['#include <roughnessmap_fragment>','float roughnessFactor=gL<.5?.7:gL>3.5?.5:.88;'],
     ['#include <normal_fragment_maps>',`{ vec3 up=abs(vWN.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.); vec3 T=normalize(cross(up,vWN)),B=cross(vWN,T); float k=(gL>2.5?1.1:.7)*exp(-length(vViewPosition)/60.); normal=normalize(normal+(viewMatrix*vec4((T*gNm.x+B*gNm.y)*k,0.)).xyz); }`]]});
  const gl=patch(new THREE.MeshPhysicalMaterial({roughness:.06,ior:2.0,color:0xffffff}),{key:'glass',
    v:[['#include <common>','#include <common>\nattribute vec4 color; flat varying vec4 vC; varying vec2 vQ; varying vec3 vW;'],['#include <begin_vertex>','#include <begin_vertex>\nvC=color; vQ=uv; vW=position;']],
    f:[['#include <common>','#include <common>\nflat varying vec4 vC; varying vec2 vQ; varying vec3 vW; uniform float uLit; uniform sampler2D tNoise; float gF; vec3 gE;'],
     ['#include <map_fragment>',`float dark=step(5.,vC.a),pane=vC.a-dark*10.; float np=max(1.,floor(vC.x/pane+.5)),pw=vC.x/np; vec2 fw=fwidth(vQ);
       float px=mod(vQ.x,pw); float ex=min(px,pw-px),ey=min(vQ.y,vC.y-vQ.y); float tr=vC.y>1.6?abs(vQ.y-vC.y*.68):9.;
       float fr=1.-smoothstep(.045-fw.x,.045+fw.x,ex); fr=max(fr,1.-smoothstep(.06-fw.y,.06+fw.y,ey)); fr=max(fr,1.-smoothstep(.03-fw.y,.03+fw.y,tr)); gF=fr;
       float id=floor(vQ.x/pw)+vC.z*97.; float r=fract(sin(id*12.9)*4375.5),r2=fract(sin(id*78.2)*1375.5);
       float bl=step(.42,r)*smoothstep(-fw.y,fw.y,vQ.y-vC.y*(.25+.7*r2)); vec3 inn=mix(vec3(.012,.015,.018),vec3(.24,.23,.21)*(.9+.1*sin(vQ.y*88.)*(1.-smoothstep(.02,.05,fw.y))),bl*.8);
       vec3 frame=mix(vec3(.80,.80,.78),vec3(.16,.14,.13),dark);
       diffuseColor.rgb=mix(inn,frame,fr); float on=step(1.-uLit*.42,fract(r*7.7+vC.z)); gE=vec3(1.,.62,.28)*(.35+.65*vQ.y/vC.y)*on*(1.-fr)*(.6+.8*r2)*1.6*(1.-.45*bl);`],
     ['#include <roughnessmap_fragment>','float roughnessFactor=mix(.05,.5,gF);'],
     ['#include <normal_fragment_maps>','{float k=.012*(1.-gF); vec2 nn=texture2D(tNoise,vec2(vW.x+vW.z,vW.y)/5.+vC.z).rg-.5; normal=normalize(normal+vec3(nn*k*2.,0.));}'],
     ['#include <emissivemap_fragment>','totalEmissiveRadiance+=gE;']]});
  return{w,g:gl};
}
