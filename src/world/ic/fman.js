// FMAN: bodrum, zemin, 1. ve 2. kat; kat planlarındaki düzenle. Ölçüler binanın kendi eksenlerinde metre: u doğuya, v kuzeye, başlangıç güneybatı köşe.
// Her kat ayrı bir oda (fmanb, fman, fman1, fmanust) ve yalnız kameranın olduğu kat çizilir. İçinde olmayan yerler koridorda kapalı kapıdır.
// Katlar arası: üç kapalı merdiven, avludaki dönen kule, sekizgendeki çelik merdiven ve iki asansör. Avlu ile revaklar bu dosyada kazılıp örülür.
import * as THREE from 'three';
import {clean} from '../buildings.js';
import {A,FL as PF} from '../people.js';
import {inPoly,clamp,lerp,tex} from '../../core.js';
import {prism,taper} from '../landmarks.js';
import {RB} from './ortak.js';
const FL=4,OX=-5.4,OY=2.8,ANG=Math.atan2(22.3,70.1),CA=Math.cos(ANG),SA=Math.sin(ANG);/** binanın kendi çerçevesi */export const FMANF={x:OX,y:OY,a:ANG};
const W2=(u,v)=>[OX+u*CA-v*SA,OY+u*SA+v*CA],F=(x,y)=>[(x-OX)*CA+(y-OY)*SA,-(x-OX)*SA+(y-OY)*CA];
/** kat kotları: bodrum, zemin, 1, 2 */
const Z=[17.8,22,26.2,30.62],HH=[3.5,3.4,3.25,3.25];
const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
/** dış duvarın iç hattı (revaklar dışarıda), avlu ve üst katın duvarı */
const IC=[[9.1,69.2],[3.3,69.3],[3.2,9],[9,9],[9,3.2],[64.5,3.2],[64.2,9],[73.2,9],[72.6,26],[74.6,28.6],[76.2,34.3],[76.6,39.3],[75.9,45],[72,53.3],[71,65.7],[75.5,69.6],[76.3,78.6],[70.3,81.6],[64.7,81.1],[60.9,76.8],[9.2,78.1]],AV=[20,24.65,51.85,58];
const S8=[68.2,73.4],SEK=(r,n=8,o=Math.PI/8)=>Array.from({length:n},(_,k)=>[S8[0]+r*Math.cos(o+k*2*Math.PI/n),S8[1]+r*Math.sin(o+k*2*Math.PI/n)]);
const avluda=(u,v)=>u>AV[0]&&u<AV[2]&&v>AV[1]&&v<AV[3],icte=(u,v)=>inPoly(u,v,IC)&&!avluda(u,v),ustte=(u,v)=>inPoly(u,v,SEK(6.4))||u>6.5&&u<67&&v>6.5&&v<70.6&&!(u>18&&u<53.8&&v>22.7&&v<60)&&!(u<20.4&&v>51.2);
/** oditoryum: yaylar C çevresinde, sahne batıda (zemin kat), en üst sıra 1. katta */
const OC=[47,40.4],OD=[[55.4,32.9],[57.4,32.9],[66.4,25.2],[71.2,25.2],[73.2,29.5],[74.4,35],[74.6,40.4],[74.1,45.6],[71.4,52],[70.4,55.6],[66.4,55.6],[57.4,47.9],[55.4,47.9]],OR0=15.6,ODR=1.02,ON=10,OZ=(u,v)=>.42*clamp(Math.floor((Math.hypot(u-OC[0],v-OC[1])-OR0)/ODR)+1,0,ON);
/** merdivenler [u0,v0,u1,v1, kapı +u ucunda mı, katlar] */
const CO=[[9.4,16.4,16.9,20,1,[0,1,2,3]],[9.4,54.7,16.9,58.3,1,[0,1,2]],[55.3,17,62.8,20.6,0,[1,2,3]]];
/** avlu: 17,8'deki alandan doğuya altı kavisli set, kuzeyde düz merdiven */
const SET=(k,v)=>28.6+k*2.9+2.4*(1-((v-40)/13)**2),AM=[53.2,56.2],avluY=(u,v)=>{if(v>AM[0])return Z[0]+4.2*clamp((u-34.6)/9.4,0,1);let k=0;while(k<6&&u>SET(k,v))k++;return Z[0]+.7*k};
const IN=[66.3,73,1.4,4.9]; // güneydoğudaki iniş merdiveni
/** arabanın ve boşta kalanın bastığı zemin; üst katlar 'decks' içinde */
const taban=(x,y)=>{const[u,v]=F(x,y);if(avluda(u,v))return avluY(u,v);if(u>4.1&&u<20.1&&v>12.8&&v<63.2||u>.7&&u<4.2&&v>25.9&&v<31.5)return Z[0];if(u>IN[0]&&v<9)return v>IN[2]&&v<IN[3]?Z[1]+4.2*clamp((u-IN[0])/(IN[1]-IN[0]),0,1):26.3;return Z[1]};
// kapı önleri: [u,v,genişlik,duvar yönü 'u'|'v']
const DIS=[[3.3,27.4,3,'v'],[3.3,65.4,2.6,'v'],[47.8,3.2,3.2,'u']];
export function plan(m,G,{Z:ZN,holes,rooms,cuts}){const o=clean(m.buildings.find(b=>b.n==='FMAN').o),f=(u,v)=>W2(u,v),c0=f(38,39);
  const oda=(id,k,ek)=>rooms[id]={id,name:'FMAN',y:Z[k],H:HH[k],shop:1,yk:1,doors:[],t:0,e:{at:(a,b)=>[a,b]},P:IC.map(p=>f(...p)),cx:c0[0],cy:c0[1],R:58,D:40,...ek};
  // yükseklik verilmezse (ışınlanma) zemin kat; doğu girişi 1. katta olduğu için 1099 lobisi hariç
  const lobi=(x,y)=>{const[u,v]=F(x,y);return u>55.1&&u<71.3&&v>55.9&&v<67.1};
  const Kr=(h,a,b)=>h===undefined?a===21:h>=a&&h<b,e={a:f(3.3,0),u:[-SA,CA],n:[-CA,-SA],ang:ANG+Math.PI/2,l:78,at:(t,v=0)=>f(3.3+v,t)};
  // odalar sırayla sorulur: önce oditoryum
  const yan=(u,v,n)=>{const s={v:{n:[-CA,-SA],u:[-SA,CA]},e:{n:[CA,SA],u:[SA,-CA]}}[n],c=f(u,v);return{t:0,w:3,h:2.6,c,n:s.n,u:s.u,ramp:2,e:{a:c,b:c,l:3,u:s.u,n:s.n,ang:Math.atan2(s.u[1],s.u[0]),at:(t,d=0)=>[c[0]+s.u[0]*t-s.n[0]*d,c[1]+s.u[1]*t-s.n[1]*d]}}};
  oda('odit',1,{name:'FMAN Oditoryum',H:7.5,cx:f(65,40.4)[0],cy:f(65,40.4)[1],R:16,D:20,icinde:(x,y,h)=>{const q=F(x,y);return h!==undefined&&h>21&&h<29.9&&inPoly(q[0],q[1],OD)},kapi:[yan(71.6,58,'e')]});
  oda('fman',1,{icinde:(x,y,h)=>Kr(h,21,25.4)&&icte(...F(x,y))&&!(h===undefined&&lobi(x,y)),kapi:[yan(3.3,27.4,'v')]});
  oda('fman1',2,{icinde:(x,y,h)=>(h===undefined?lobi(x,y):Kr(h,25.4,29.9))&&icte(...F(x,y))});
  oda('fmanust',3,{name:'FMAN üst kat',icinde:(x,y,h)=>h>=29.9&&ustte(...F(x,y))});
  oda('fmanb',0,{icinde:(x,y,h)=>{const q=F(x,y);return h<21&&q[0]>.4&&q[0]<20&&q[1]>12&&q[1]<64}});
  ZN.unshift({P:o,y:taban});{const q=o.map(p=>new THREE.Vector2(...p));for(const t of THREE.ShapeUtils.triangulateShape(q,[]))holes.push({P:t.map(i=>o[i]),y0:-1e3,y1:1e3})}/* dış hat çok girintili: convex() köşede arazi bırakıyordu */
  const oy=(a,b,c,d,y0,y1)=>cuts.push({P:[f(a,b),f(c,b),f(c,d),f(a,d)],y0,y1}),z=Z;
  for(const[u,v,w,y]of DIS)y==='v'?oy(u-.7,v-w/2-.6,u+1,v+w/2+.6,z[1]-.6,z[1]+3.2):oy(u-w/2-1.4,v-.7,u+w/2+1.4,v+1,z[1]-.6,z[1]+3.2);
  oy(70.3,55.9,73.2,60.6,z[2]-1.4,z[2]+3.1);oy(19.4,27.6,20.7,30.4,z[0]-.6,z[0]+2.6);oy(51.2,44.6,52.6,47.4,z[1]-.6,z[1]+2.7);for(const k of[1,2])oy(51.2,36,52.6,38.8,z[k]-.3,z[k]+2.7);
  oy(19.3,5.8,38,7.4,z[3]+.1,z[3]+3.15);oy(11.1,50.4,13.3,52,z[3]+.1,z[3]+3.1);oy(19.7,64.7,21.2,66.8,z[3]+.1,z[3]+3.1);oy(61.2,63.2,66.9,71.4,z[3]-.3,z[3]+3.3)}
/** panel salonunda konuşulanlar */
const LAF=['Kulenin balkonunda biri el sallıyor.','Göl kenarında ördekler sıraya girmiş.','FENS camında hâlâ ışık var. Lab raporu bitmemiş.','Opet yönünde kırmızı bir araba, belli ki acelesi var.','Çeşmeli meydanda biri kahvesini döktü. Görmemiş gibi yap.'];
const kat=(foot,[x,y],h,a)=>{Object.assign(foot,{x,z:-y,y:h,vx:0,vz:0,vy:0,air:0,cy:undefined,d:undefined,yaw:-a,a:-a});foot.put()};

export function insa(E,rooms,K){
  const{art,buy,pick,jig,r,EMP,OAK,STEEL,BLK,WHT}=K,{col,ground}=E,
    // ortak eşyaların engeli bütün katlara işler: burada yalnız kendi katını tutsun
    kf=f=>({...f,circ:(a,b,q,x)=>f.circ(a,b,q,{y0:f.h-.4,y1:f.h+1.5,...x}),solid:(a,b,c,d,x)=>f.solid(a,b,c,d,{y0:f.h-.4,y1:f.h+1.5,...x})}),sofa=(f,...a)=>K.sofa(kf(f),...a),plant=(f,...a)=>K.plant(kf(f),...a),espresso=(f,...a)=>K.espresso(kf(f),...a),gh=(u,v)=>{const p=W2(u,v);return ground.h(p[0],-p[1])};
  const KREM=[.90,.88,.83,0],TAS=[.70,.68,.63,2],HALI=[.16,.20,.29,3],GRI=[.40,.41,.43,3],PARKE=[.52,.36,.22,1],TAV=[.90,.90,.88,10],LIT=[1,.97,.90,9],KAPI=[.50,.31,.17,6],LAC=[.10,.17,.34,0],MASA=[.86,.84,.78,0],KOLTUK=[.12,.24,.42,7],SAN=[.46,.46,.45,0],NAVY=[.05,.09,.18,7],CLF=[.07,.07,.075,4];
  const seg=(a,b,x)=>{const p=W2(...a),q=W2(...b);col.seg(p[0],-p[1],q[0],-q[1],x)};
  const dek=(P,y,del)=>{const w=P.map(p=>W2(...p)),X=w.map(p=>p[0]),Y=w.map(p=>p[1]),g=typeof y==='function'?y:()=>y;ground.decks.push({b:[Math.min(...X),Math.max(...X),Math.min(...Y),Math.max(...Y)],in:(a,b)=>{const q=F(a,b);return inPoly(q[0],q[1],P)&&!(del&&del(q[0],q[1]))},y:(a,b)=>g(...F(a,b))})};
  const kur=(R)=>{R.lv=[];const S=new RB(E,R);S.ramps=()=>{};R.rot=ANG;return S},cerceve=(S,h)=>S.fr(OX,OY,ANG,h);

  // ================================================================ kat örücü
  /** odalar: {P, z?, d: zemin, c: duvar, t: tavan yok mu, H}; bos: [u,v,w,h] duvar boşlukları (kapılar ve koridor ağızları) */
  // pencere ve kapı açıklığının dört yanı cepheye kadar kapanır, yoksa iki duvarın arasından haritanın altı görünür
  const CEPHE=k=>{const h=P=>P.map((a,i)=>[a,P[(i+1)%P.length]]),av=h(rect(...AV));return k===0?av:k<3?[...h(IC),...av]:[...h([[20.4,70.6],[20.4,51.2],[6.5,51.2],[6.5,6.5],[67,6.5],[67,70.6]]),...h(rect(18,22.7,53.8,60)),...h(SEK(6.4))]};
  const uzak=(E_,p,n)=>{let b=0;for(const[a,c]of E_){const ex=c[0]-a[0],ey=c[1]-a[1],q=n[0]*ey-n[1]*ex;if(Math.abs(q)<1e-6)continue;const s=((a[0]-p[0])*ey-(a[1]-p[1])*ex)/q,t=((a[0]-p[0])*n[1]-(a[1]-p[1])*n[0])/q;if(t>-.002&&t<1.002&&s>.02&&s<2.3&&(!b||s<b))b=s}return b};
  // odaların kapatmadığı aralıklar (çift duvar arası, camın önü, köşeler): tavan hizasında aşağı, döşeme hizasında yukarı bakan kapak; yoksa gökyüzü ya da haritanın altı görünür
  function kapak(k,S,L,H0){const c=.4,DIS_=k===3?[[20.4,70.6],[20.4,51.2],[6.5,51.2],[6.5,6.5],[67,6.5],[67,70.6]]:IC,ek=k===3?SEK(6.4):null,IN2=(P,u,v)=>inPoly(u,v,P),kose=[[-.2,-.2],[.2,-.2],[.2,.2],[-.2,.2]],AVP=k===3?rect(18,22.7,53.8,60):rect(...AV),MER=CO.filter(q=>q[5].includes(k)).map(q=>rect(q[0]-.1,q[1]-.1,q[2]+.1,q[3]+.1));
    const icte=(u,v)=>(IN2(DIS_,u,v)||ek&&IN2(ek,u,v))&&!IN2(AVP,u,v);
    for(const ust of[1,0]){const DE=[...MER,...L.flatMap(o=>ust?[...(o.ta||(o.H||H0)>H0+.02?[o.P]:[]),...(o.tdelik||[])]:[...(o.zy?[o.P]:[]),...(o.delik||[])])];if(k===1||k===2)DE.push(OD);const y=ust?H0+.03:-.03,col=ust?TAV:[.45,.44,.42,2];
      for(let v=3.2;v<82;v+=c){let u0=null;for(let u=2.8;u<78;u+=c){const m=[u+.2,v+.2],K4=kose.map(q=>[m[0]+q[0],m[1]+q[1]]),dolu=K4.every(q=>icte(...q))&&!L.some(o=>K4.every(q=>IN2(o.P,...q)))&&!DE.some(D=>K4.some(q=>IN2(D,...q)));if(dolu&&u0===null)u0=u;if(!dolu&&u0!==null){S.slab([[u0,v],[u,v],[u,v+c],[u0,v+c]].map(q=>W2(...q)),y,col,!ust);u0=null}}}}}
  function katKur(k,id,L,bos){const CE=CEPHE(k);const R=rooms[id];R.L=L;const S=kur(R),f=cerceve(S),y=Z[k],w=S.w,H0=HH[k],PEN=[['u',3.55],['v',3.45],['v',76.5],['u',19.75],['v',24.4],['u',52.1],['v',58.3],...(k===3?[['u',6.75],['v',6.75],['u',66.7],['v',70.3],['v',22.45],['u',54.05],['v',60.25]]:[])];
    for(const o of L){const P=o.P,H=o.H||H0,dv=o.c||KREM,wp=P.map(p=>W2(...p));if(!o.zy)S.slab(wp,0,o.d||TAS,true,(o.delik||[]).map(q=>q.map(p=>W2(...p))));if(!o.ta)S.slab(wp,H,o.tc||TAV,false,(o.tdelik||[]).map(q=>q.map(p=>W2(...p))));
      P.forEach((a,i)=>{const b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l],at=(t,o2=0)=>[a[0]+d[0]*t-d[1]*o2,a[1]+d[1]*t+d[0]*o2],O=[];if(o.ac?.includes(i))return;
        for(const[u,v,bw,bh=2.25]of bos){const t=(u-a[0])*d[0]+(v-a[1])*d[1],n=Math.abs(-(u-a[0])*d[1]+(v-a[1])*d[0]);if(n<.45&&t>-bw/2+.05&&t<l+bw/2-.05)O.push([Math.max(0,t-bw/2),Math.min(l,t+bw/2),0,bh,1])}
        const eks=Math.abs(d[0])<.02?'u':Math.abs(d[1])<.02?'v':0,yer=eks==='u'?a[0]:a[1];
        if(!o.kor&&eks&&l>2&&PEN.some(q=>q[0]===eks&&Math.abs(q[1]-yer)<.05)){const n=Math.max(1,Math.round(l/3.7));for(let j=0;j<n;j++){const m=(j+.5)*l/n,ww=Math.min(2.5,l/n-.7);if(!O.some(q=>q[0]<m+ww/2+.15&&q[1]>m-ww/2-.15))O.push([m-ww/2,m+ww/2,1,Math.min(2.8,H-.3),0])}}
        for(const g of O){(R.OP??=[]).push([at(g[0]),at(g[1]),g[2],g[3]]);const n=[d[1],-d[0]],s0=uzak(CE,at(g[0]+.03),n),s1=uzak(CE,at(g[1]-.03),n);if(!s0||!s1)continue;const i0=at(g[0]),i1=at(g[1]),o0=at(g[0],.01-s0),o1=at(g[1],.01-s1),ust=Math.min(g[3],H);f.quad(w,o0,i0,g[2],ust,dv);f.quad(w,i1,o1,g[2],ust,dv);const T=[o0,o1,i1,i0].map(p=>W2(...p));S.slab(T,g[2]+(g[4]?.004:0),g[4]?TAS:[.86,.85,.82,0]);S.slab(T,ust,dv,false)}
        O.sort((p,q)=>p[0]-q[0]);let c=0;const q=(t0,t1,z0,z1)=>{if(t1-t0<.01||z1-z0<.01)return;f.quad(w,at(t1),at(t0),z0,z1,dv);if(z0<.01)f.quad(w,at(t1,.012),at(t0,.012),0,.11,[.20,.19,.18,2]);if(z0<.01&&o.kus)f.quad(w,at(t1,.01),at(t0,.01),.11,1.0,o.kus)};
        const cs=(t0,t1)=>t1-t0>.04&&seg(at(t0),at(t1),{y0:y-.4,y1:y+H});
        for(const g of O){q(c,g[0],0,H);q(g[0],g[1],0,g[2]);q(g[0],g[1],g[3],H);if(g[4])cs(c,g[0]);else{cs(c,g[1]);const mu=at((g[0]+g[1])/2),A2=Math.atan2(d[1],d[0]),fw=g[1]-g[0];for(const zz of[g[2],g[3]])f.box(mu[0],zz,mu[1],fw,.06,.14,[.82,.82,.81,8],A2);for(let j=0;j<=2;j++){const p=at(lerp(g[0],g[1],j/2));f.box(p[0],(g[2]+g[3])/2,p[1],.05,g[3]-g[2],.12,[.82,.82,.81,8],A2)}}c=Math.max(c,g[1])}
        q(c,l,0,H);cs(c,l)});
      if(!o.isiksiz&&!o.ta){const X=P.map(p=>p[0]),Y=P.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),nx=Math.max(1,Math.round((x1-x0)/3.8)),ny=Math.max(1,Math.round((y1-y0)/3.8)),dik=y1-y0>x1-x0;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const u=lerp(x0,x1,(i+.5)/nx),v=lerp(y0,y1,(j+.5)/ny);if(inPoly(u,v,P)&&!(o.tdelik||[]).some(q=>inPoly(u,v,q)))f.box(u,H-.025,v,dik?.24:1.3,.04,dik?1.3:.24,LIT)}}}
    /** gerçek kapı: kasa, eşik, açık kanat ve oda adı. y: duvarın yönü, s: kanadın açıldığı taraf */
    const kapi=(u,v,yon,bw,s,ad,o={})=>{const T=.34,h=o.h||2.25,q=(a,z,b,sa,sh,sb,c)=>yon==='u'?f.box(u+a,z,v+b,sa,sh,sb,c):f.box(u+b,z,v+a,sb,sh,sa,c);q(0,.004,0,bw,.03,T+.1,[.45,.43,.40,2]);for(const e of[-1,1])q(e*bw/2,h/2,0,.07,h,T,STEEL);q(0,h+.03,0,bw+.14,.07,T,STEEL);
      if(!o.acik){const n=bw>1.7?2:1,kw=bw/n-.05;for(let i=0;i<n;i++){const e=n>1&&i?1:-1;q(e*(bw/2-.02),h/2,s*(kw/2+.12),.045,h-.04,kw,o.c||KAPI);q(e*(bw/2-.06),1.05,s*(kw+.02),.05,.05,.14,STEEL)}}
      if(ad){const e=o.y||-1;yon==='u'?f.sign(ad,u+bw/2+.55,v-s*T*.55,1.7,0,-s,Math.max(.5,ad.length*.105),.24,{bg:'#0e2b52',em:.4}):f.sign(ad,u-s*T*.55,v+bw/2+.55,1.7,-s,0,Math.max(.5,ad.length*.105),.24,{bg:'#0e2b52',em:.4})}};
    /** kapalı kapı: duvarda kanat ve numara; n: koridora bakan yön */
    const kk=(u,v,nu,nv,ad,c=KAPI)=>{const q=(a,z,b,sa,sh,sb,cl)=>nv?f.box(u+a,z,v+b*nv,sa,sh,sb,cl):f.box(u+b*nu,z,v+a,sb,sh,sa,cl);q(0,1.05,.02,.94,2.1,.05,c);for(const e of[-.51,.51])q(e,1.07,.02,.07,2.14,.09,STEEL);q(0,2.15,.02,1.09,.07,.09,STEEL);q(.36,1.02,.07,.13,.03,.05,STEEL);if(ad)f.sign(ad,nv?u+.92:u+nu*.03,nv?v+nv*.03:v+.92,1.62,nu,nv,Math.max(.36,ad.length*.10),.18,{bg:'#0e2b52',em:.3})};
    /** koridor boyunca kapalı kapılar: a'dan b'ye, no başlangıç numarası, atla: [t0,t1] aralıkları */
    const sira=(a,b,nu,nv,adim,no,on='',atla=[])=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.floor(l/adim);for(let i=0;i<n;i++){const t=(i+.5)*l/n;if(atla.some(q=>t>q[0]-.8&&t<q[1]+.8))continue;kk(lerp(a[0],b[0],t/l),lerp(a[1],b[1],t/l),nu,nv,on+(no+i*2))}};
    for(const c of CO)if(c[5].includes(k))kapi(c[4]?16.95:55.2,(c[1]+c[3])/2,'v',1.4,1,'',{acik:1});
    kapak(k,S,L,H0);
    return{S,f,R,kapi,kk,sira,y}}
  // ortak eşyalar -----------------------------------------------------------
  /** hafif sandalye: tekerlekli, 4 parça; a: bakış yönü */
  const san=(f,u,v,a,c=SAN,h=0)=>{const x=Math.cos(a),s=Math.sin(a);f.box(u,h+.46,v,.46,.07,.46,c,a);f.box(u-x*.23,h+.80,v-s*.23,.06,.46,.42,c,a);f.box(u,h+.24,v,.06,.40,.06,STEEL);f.box(u,h+.05,v,.46,.04,.46,BLK,a+.78)};
  const cember=(f,cu,cv,rd,n)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2;san(f,cu+Math.cos(a)*(rd+.38),cv+Math.sin(a)*(rd+.38),a+Math.PI)}};
  const yuvarlak=(f,u,v,n=5,rd=.72,dol=.22)=>{const p=f.at(u,v);prism(f.G,p[0],p[1],f.h+.72,f.h+.76,rd,rd,16,0,MASA);f.box(u,.37,v,.09,.70,.09,STEEL);f.box(u,.03,v,.62,.04,.62,BLK,.4);f.circ(u,v,rd*.9,{y0:f.h-.4,y1:f.h+1.2,low:1});f.shade(u,v,rd*3,rd*3);cember(f,u,v,rd,n);for(let i=0;i<n;i++)if(r()<dol){const a=i/n*Math.PI*2;f.man(u+Math.cos(a)*(rd+.38),v+Math.sin(a)*(rd+.38),a+Math.PI,{an:r()<.25?A.SITCUP:A.SIT,no:PF.BAG|PF.PACK})}};
  /** uzun toplantı masası; e: 'u' ya da 'v' boyunca */
  const uzun=(f,u,v,l,d,e,n,dol=.22,c=OAK)=>{e==='u'?f.box(u,.74,v,l,.05,d,c):f.box(u,.74,v,d,.05,l,c);for(const s of[-1,1])e==='u'?f.box(u+s*(l/2-.5),.36,v,.10,.72,d*.6,BLK):f.box(u,.36,v+s*(l/2-.5),d*.6,.72,.10,BLK);const hu=e==='u'?l/2:d/2,hv=e==='u'?d/2:l/2;f.solid(u-hu,v-hv,u+hu,v+hv,{low:1,y0:f.h-.4,y1:f.h+1});f.shade(u,v,hu*2+1.4,hv*2+1.4);for(let i=0;i<n;i++)for(const s of[-1,1]){const t=-l/2+(i+.5)*l/n,o=d/2+.36,x=e==='u'?u+t:u+s*o,y=e==='u'?v+s*o:v+t,a=e==='u'?-s*Math.PI/2:s>0?Math.PI:0;san(f,x,y,a);if(r()<dol)f.man(x,y,a,{an:r()<.3?A.SITCUP:A.SIT,no:PF.BAG|PF.PACK})}};
  /** duvar tahtası: beyaz pano ya da ekran */
  const tahta=(f,u,v,nu,nv,w,L,o={})=>{nu?f.box(u+nu*.02,1.75,v,.04,1.35,w+.12,STEEL):f.box(u,1.75,v+nv*.02,w+.12,1.35,.04,STEEL);f.sign('',u+nu*.045,v+nv*.045,1.75,nu,nv,w,1.23,o.yesil?{bg:'#24503a',fg:'#eef3ea',lines:L.map((l,i)=>[l[0],l[1],i?'#ffdf9e':'#f4f7ef']),em:.2}:{bg:'#f4f5f2',fg:'#1d2b3a',lines:L,em:.25,...o})};
  /** kavisli derslik: merkez (cu,cv) tahtanın önü, a: öğrencilerin baktığı yön */
  const amfi=(S,f,cu,cv,a,R0,n,dr,ya,dol=.22)=>{const y=f.h;for(let i=0;i<n;i++){const rr=R0+i*dr,m=Math.max(4,Math.round(2*ya*rr/.98)),da=2*ya/m;for(let j=0;j<m;j++){const t=a+Math.PI-ya+(j+.5)*da;if(n>3&&Math.abs(t-a-Math.PI)<da*.55&&m>7)continue;const x=Math.cos(t),s=Math.sin(t),u=cu+x*rr,v=cv+s*rr,q=[u+x*.52,v+s*.52];f.box(u,.74,v,.44,.04,.95,MASA,t);f.box(u-x*.16,.42,v-s*.16,.03,.62,.93,[.60,.43,.26,6],t);san(f,q[0],q[1],t+Math.PI);if(r()<dol){f.man(q[0],q[1],t+Math.PI,{an:A.SIT,no:PF.BAG|PF.PACK|PF.CAP});if(r()<.5){f.box(u-x*.08,.87,v-s*.08,.02,.21,.31,STEEL,t);f.box(u-x*.065,.87,v-s*.065,.01,.18,.28,[.5,.7,.95,9],t)}}}
      const bol=5;for(const[p0,p1]of n>3?[[-ya,-da*.6],[da*.6,ya]]:[[-ya,ya]])for(let k=0;k<bol;k++){const g=q=>{const t=a+Math.PI+lerp(p0,p1,q/bol);return[cu+Math.cos(t)*rr,cv+Math.sin(t)*rr]};f.wall(g(k),g(k+1),{low:1,y0:y-.4,y1:y+.9})}}};
  const kursu=(f,u,v,a)=>{const x=Math.cos(a),s=Math.sin(a);f.box(u,.55,v,.5,1.1,.62,OAK,a);f.box(u,1.12,v,.6,.04,.72,BLK,a);f.box(u+x*.05,1.26,v+s*.05,.03,.24,.34,STEEL,a);f.circ(u,v,.4,{y0:f.h-.4,y1:f.h+1.3,low:1})};
  const dolap=(f,u,v,su,sv,h=2,c=[.62,.63,.63,8])=>{f.box(u,h/2,v,su,h,sv,c);f.solid(u-su/2,v-sv/2,u+su/2,v+sv/2,{y0:f.h-.4,y1:f.h+h})};
  const kitap=(f,u,v,su,sv,h=2)=>{f.box(u,h/2,v,su,h,sv,[1,1,1,5]);f.box(u,h+.02,v,su+.04,.04,sv+.04,OAK);f.solid(u-su/2,v-sv/2,u+su/2,v+sv/2,{y0:f.h-.4,y1:f.h+h})};
  const masaL=(f,u,v,a)=>{const x=Math.cos(a),s=Math.sin(a);f.box(u,.74,v,.75,.04,1.7,OAK,a);f.box(u,.37,v,.6,.70,.05,OAK,a);f.box(u+x*.12,1.02,v+s*.12,.03,.34,.56,BLK,a);f.box(u+x*.10,1.02,v+s*.10,.01,.30,.52,[.35,.55,.85,9],a);f.box(u+x*.12,.82,v+s*.12,.05,.14,.10,BLK,a);san(f,u-x*.62,v-s*.62,a,BLK);f.circ(u,v,.7,{y0:f.h-.4,y1:f.h+1,low:1});f.shade(u,v,1.8,2.5)};
  /** cam bölme ya da vitrin: p-q arası, ka: [t,genişlik] kapı boşlukları; dışarıdan hep görünür */
  const vitrin=(S,f,p,q,H,ka=[],o={})=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),a=Math.atan2(q[1]-p[1],q[0]-p[0]),at=t=>[lerp(p[0],q[0],t/l),lerp(p[1],q[1],t/l)],y={y0:f.h-.4,y1:f.h+H},O=o.ic?f.box:f.out,C=o.ic?[.07,.07,.075,8]:CLF;let c=0;
    for(const[t,w]of[...ka,[l+1,0]]){const e=Math.min(l,t-w/2);if(e-c>.1){const n=Math.max(1,Math.round((e-c)/1.7));for(let i=0;i<=n;i++){const m=at(lerp(c,e,i/n));O(m[0],H/2,m[1],.07,H,.12,C,a)}const m=at((c+e)/2);O(m[0],.12,m[1],e-c,.24,.13,C,a);f.glass(m[0],(H+.24)/2,m[1],e-c,H-.24,.012,[1,1,1,0],a);f.wall(at(c),at(e),y)}
      if(w){const m=at(t);O(m[0],2.55,m[1],w,.10,.14,C,a);if(H>2.7)f.glass(m[0],(H+2.6)/2,m[1],w,H-2.6,.012,[1,1,1,0],a);for(const s of[-1,1]){const k=at(t+s*(w/2-.03));O(k[0],1.3,k[1],.07,2.6,.14,C,a);const n=[-(q[1]-p[1])/l,(q[0]-p[0])/l],g=o.g||.5;f.glass(k[0]+n[0]*g,1.25,k[1]+n[1]*g,.9,2.4,.015,[1,1,1,0],a+Math.PI/2)}if(!o.ic){const g=at(t-w/2),h=at(t+w/2);seg(g,h,{car:1,y0:f.h-2,y1:f.h+3})}}c=t+w/2}
    const m=at(l/2);O(m[0],H+.04,m[1],l,.12,.16,C,a)};

  // ================================================================ BODRUM
  {const L=[{P:rect(16.95,13.2,19.75,62.8),kor:0},{P:rect(4.2,13.2,6.2,62.8)},{P:rect(6.2,13.2,16.95,15.4),ac:[1,3]},{P:rect(6.2,59.6,16.95,62.6),ac:[1,3]},
      {P:rect(6.4,24.9,16.7,39.6),d:HALI,kus:LAC},{P:rect(6.4,39.9,16.7,53.6),d:GRI},{P:rect(.8,26,4,31.4),d:PARKE,c:[.86,.90,.80,0]}],
    B=katKur(0,'fmanb',L,[[16.95,14.3,2.2,9],[6.2,14.3,2.2,9],[16.95,61.1,3,9],[6.2,61.1,3,9],[16.9,18.2,1.4],[16.9,56.5,1.4],[16.83,28,1.2],[16.83,37,1.2],[16.83,42.4,1.2],[4.1,28.7,1.1],[19.8,29,2.2,2.4]]),{f,S,R,kapi,kk,sira}=B;
    kapi(16.83,28,'v',1.2,-1,'L014');kapi(16.83,37,'v',1.2,-1);kapi(16.83,42.4,'v',1.2,-1,'L018');kapi(4.1,28.7,'v',1.1,-1,'L010 İŞLETME KULÜBÜ',{h:2.25});
    sira([4.2,13.6],[4.2,62.4],1,0,4.4,1,'L0',[[10.8,18.6]]);sira([6.2,40.4],[6.2,53.4],-1,0,5,50,'L0');kk(6.2,18,-1,0,'WC');kk(16.95,22,1,0,'WC');kk(12,59.6,0,1,'TELEKOM');kk(8.6,62.6,0,-1,'MEKANİK',[.45,.47,.48,8]);kk(18.3,62.8,0,-1,'MEKANİK',[.45,.47,.48,8]);kk(9,15.4,0,-1,'DEPO');
    // aktif öğrenme dersliği: 12 yuvarlak masa
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)yuvarlak(f,8.3+j*3.2,26.9+i*3.55,6,.78,.28);tahta(f,6.42,29.6,1,0,3.2,[['AKTİF ÖĞRENME',1,'#0e2b52'],['Bugün: vaka analizi',.6,'#c2452d']]);tahta(f,6.42,35,1,0,3.2,[['A  B  C  D',1,'#2456a6'],['12 masa · 72 kişi',.55,'#333']]);f.man(13.1,28.7,2.6,{an:A.SERVE});
    // kavisli derslik
    amfi(S,f,16.4,46.7,0,3.6,5,1.32,.98,.18);tahta(f,16.68,46.7,-1,0,4.4,[['PAZARLAMA 101',1,'#0e2b52'],['ürün · fiyat · yer · tutundurma',.55,'#333'],['4P',1.2,'#c2452d']],{yesil:1});kursu(f,14.9,49,Math.PI);f.man(15.2,45,Math.PI-.2,{an:A.SERVE,...EMP});
    // kulüp odası
    sofa(f,1.5,28.6,0,2.2,[.55,.16,.12,7]);f.box(2.6,.40,28.6,.6,.05,1,OAK);f.shade(2.6,28.6,1,1.4);masaL(f,3.1,30.5,Math.PI/2);f.sign('EKONOMİ VE İŞLETME KULÜBÜ',2.4,26.03,2.1,0,1,2.6,.5,{bg:'#2f6b3a',em:.4});f.man(1.55,28.2,0,{an:A.SITCUP});f.man(2.3,27,1.2,{an:A.IDLE});kitap(f,.98,30.6,.3,1.3,1.9);
    for(const v of[18.4,33,48.6]){f.box(19.4,.44,v,.42,.07,2.2,OAK);for(const q of[-.9,.9])f.box(19.4,.2,v+q,.38,.4,.07,BLK);f.shade(19.4,v,.8,2.7);f.solid(19.2,v-1.1,19.65,v+1.1,{low:1,y0:R.y-.4,y1:R.y+.8})}f.man(19.35,33.4,Math.PI,{an:A.SIT});f.man(18,25,1.5,{an:A.WALK});f.man(17.6,51,-1.4,{an:A.PHONE});
    for(const[v,k]of[[21,2],[44.6,5]])art(S,f,17,v,1.7,1,0,1.3,1,k);vitrin(S,f,[19.95,27.7],[19.95,30.3],2.45,[[1.3,2.2]],{g:-.5});S.done()}

  // ================================================================ ZEMİN KAT
  {const L=[{P:rect(17,9.4,19.75,63.9)},{P:rect(3.55,63.9,55.3,66.9)},{P:rect(19.75,13,44.4,15.6),ac:[3]},{P:[[44.4,3.45],[55.1,3.45],[55.1,24.4],[44.4,24.4]],d:[.74,.71,.65,2]},{P:rect(52.1,24.4,55.1,63.9),ac:[0,2]},
      {P:rect(3.55,23.6,16.95,31.2),d:[.74,.71,.65,2]},{P:rect(3.55,31.5,16.7,38.9),d:GRI},{P:rect(3.55,39.3,16.7,54.3),d:HALI,kus:LAC},{P:rect(20.4,67.1,33,76.5),d:PARKE},{P:rect(33.3,67.1,43.6,76.5),d:GRI},{P:rect(20.4,58.3,33.6,63.7),d:PARKE},{P:rect(27.6,15.8,42,24.4),d:GRI},
      {P:[[55.1,56.4],[65.6,56.4],[65.6,69.5],[59.4,69.5],[59.4,66.9],[55.1,66.9]]},{P:[[59.4,69.7],[70.7,69.7],[75,70.6],[75.9,78.3],[70.2,81.2],[64.9,80.7],[61.2,76.6],[59.4,76.5]],d:HALI,kus:LAC}],
    B=katKur(1,'fman',L,[[17,27.4,3.4,2.9],[17,65.4,2.9,9],[18.4,63.9,2.75,9],[19.75,14.3,2.6,9],[44.4,14.3,2.6,9],[53.6,24.4,3,9],[53.6,63.9,3,9],[55.1,58.5,4.2,9],[55.1,65.4,2.9,9],[16.9,18.2,1.4],[16.9,56.5,1.4],[55.2,18.8,1.4],
      [16.85,33.4,1.2],[16.85,41,1.2],[16.85,52.4,1.2],[26,67,1.8],[37,67,1.2],[27,63.8,1.8],[34,15.7,1.2],[62.5,69.6,1.8],[55.25,34.6,1.6],[55.25,46.2,1.6],[3.4,27.4,3,2.6],[3.4,65.4,2.6,2.6],[47.8,3.3,3.2,2.6],[51.9,46,2.4,2.4],[51.9,37.4,2.4,2.4]]),{f,S,R,kapi,kk,sira}=B;
    for(const[u,v,y,w,s,ad]of[[16.85,33.4,'v',1.2,-1,'G008'],[16.85,41,'v',1.2,-1,'G013'],[16.85,52.4,'v',1.2,-1],[26,67,'u',1.8,1,'LOUNGE'],[37,67,'u',1.2,1,'G041'],[27,63.8,'u',1.8,-1,'FİNANS CAFE'],[34,15.7,'u',1.2,1,'G098'],[62.5,69.6,'u',1.8,1,'G060'],[55.25,34.6,'v',1.6,1,'ODİTORYUM'],[55.25,46.2,'v',1.6,1]])kapi(u,v,y,w,s,ad);
    // ana batı girişi ve lobi
    vitrin(S,f,[3.4,25.3],[3.4,29.5],3.1,[[2.1,3]],{g:-.5});vitrin(S,f,[3.4,63.9],[3.4,66.9],3.1,[[1.5,2.6]],{g:-.5});vitrin(S,f,[44.6,3.3],[51,3.3],3.1,[[3.2,3.2]],{});vitrin(S,f,[51.95,44.7],[51.95,47.3],2.6,[[1.3,2.2]],{g:.5});
    vitrin(S,f,[7,23.65],[7,31.15],2.7,[[3.75,2.6]],{ic:1,g:-.5});f.box(12.6,.52,30.2,3.4,1.04,.7,KAPI);f.box(12.6,1.06,30.2,3.5,.05,.8,[.12,.12,.13,2]);f.solid(10.9,29.8,14.3,30.6,{y0:R.y-.4,y1:R.y+1.3});f.man(12.2,30.85,-Math.PI/2,{an:A.SERVE,...EMP});f.sign('DANIŞMA',12.6,29.83,.6,0,-1,1.7,.3,{fg:'#f2efe6'});f.sign('SABANCI YÖNETİM BİLİMLERİ',12.2,31.17,2.45,0,-1,5.4,.5,{bg:'#0e2b52',em:.6});
    for(const u of[9.3,12.6])sofa(f,u,24.4,Math.PI/2,2.4,KOLTUK);f.box(11,.4,26,1.6,.05,.7,OAK);f.shade(11,26,2.2,1.2);plant(f,16.2,24.3,1.4);plant(f,8,30.4,1.3);f.man(9,24.45,Math.PI/2,{an:A.SITCUP});f.man(14.2,26.9,2.2,{an:A.IDLE});f.man(13.5,27.6,-1,{an:A.DRINK});art(S,f,14.8,23.62,1.75,0,1,1.8,1.1,1);
    f.sign('',16.96,24.9,1.9,1,0,2.2,1.5,{bg:'#10151b',lines:[['KAT REHBERİ',.6,'#ffd23a'],['2  Üst kat · misafir odaları',.42,'#fff'],['1  Lobi 1099 · Oditoryum · Yemek',.42,'#fff'],['Z  Derslikler · Finans Cafe',.42,'#fff'],['-1 Aktif öğrenme dersliği',.42,'#fff']],em:.8});
    // bölmeli çalışma odası
    for(let i=0;i<4;i++)for(const s of[0,1]){const u=5.2+i*3.1,v=s?37.6:32.8;if(!s&&i===3)continue;yuvarlak(f,u,v,4,.5,.3);if(i<3)f.box(u+1.55,.8,v,.06,1.6,2.1,[.36,.44,.56,7])}
    // kavisli derslik G013
    amfi(S,f,16.6,46.8,0,4.6,5,1.35,.86,.18);tahta(f,16.68,46.8,-1,0,4.6,[['ACC 201',1.1,'#0e2b52'],['varlık = borç + özsermaye',.65,'#c2452d'],['ödev: 3. bölüm',.5,'#333']],{yesil:1});kursu(f,15.2,49.6,Math.PI);f.man(15.3,44.9,Math.PI,{an:A.SERVE,...EMP});
    // dinlenme odası
    for(const[u,v]of[[22.6,70],[25.6,74.6],[22.4,74.4]])yuvarlak(f,u,v,5,.7,.4);sofa(f,28.6,75.6,-Math.PI/2,2.4,[.52,.20,.14,7]);sofa(f,31.9,73,Math.PI,2.4,[.52,.20,.14,7]);sofa(f,28.8,71.2,Math.PI/2,2,KOLTUK);f.box(29.3,.4,73.4,1.5,.05,.9,OAK);f.box(29.3,.2,73.4,.9,.36,.5,BLK);f.shade(29.3,73.4,2.2,1.6);f.man(28.2,75.55,-Math.PI/2,{an:A.SITCUP});f.man(31.85,73.3,Math.PI,{an:A.SIT});dolap(f,32.6,69,.7,1.6,1,OAK);espresso(f,32.55,69);plant(f,21,68,1.4);plant(f,32.4,76,1.2);art(S,f,20.42,72,1.75,1,0,1.6,1.2,3);buy(f,31.6,69,'Dinlenme odası',[['Kahve',PF.CUP],['Bisküvi',PF.SAND]],1.5);
    // seminer odası: ikili sıralar
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){const u=36.2+j*2.7,v=69.6+i*2.3;f.box(u,.74,v,.55,.04,1.6,MASA);f.box(u-.18,.4,v,.03,.6,1.5,[.6,.43,.26,6]);f.solid(u-.27,v-.8,u+.27,v+.8,{low:1,y0:R.y-.4,y1:R.y+.9});f.shade(u+.2,v,1.5,2.1);for(const s of[-.4,.4]){san(f,u+.58,v+s,Math.PI);if(r()<.4)f.man(u+.58,v+s,Math.PI,{an:A.SIT,no:PF.BAG|PF.PACK})}}tahta(f,33.32,71.8,1,0,3.4,[['CHINA\'S NEW LEADERS',1,'#0e2b52'],['who was picked, and how?',.6,'#333']]);f.man(34.3,73.6,.2,{an:A.SERVE});
    // finans cafe: karşılıklı bilgisayar masaları, ekran bandı
    for(const v of[60.1]){uzun(f,27,v,10.6,1.5,'u',7,.42,MASA);for(let i=0;i<7;i++)for(const s of[-1,1]){const u=21.7+(i+.5)*10.6/7;f.box(u,1.02,v+s*.18,.52,.33,.03,BLK);f.box(u,1.02,v+s*.20,.48,.29,.01,pick([[.10,.50,.28,9],[.12,.30,.62,9],[.55,.16,.10,9]]));f.box(u,.82,v+s*.18,.05,.12,.05,BLK)}}f.box(27,2.55,58.36,9,.42,.05,BLK);f.sign('BIST  ▲ 0,8     USD  ▲ 0,2     ALTIN  ▼ 0,4     SUBRS  ▲ 7,1',27,58.40,2.55,0,1,8.8,.36,{bg:'#07110d',fg:'#7dffa8',em:1.1});plant(f,33,63,1.2);
    // seminer odası G098: altı yuvarlak masa
    for(let i=0;i<3;i++)for(const v of[18.2,21.9])yuvarlak(f,30.6+i*4.2,v,5,.76,.32);tahta(f,27.62,20.1,1,0,3.2,[['SuGastro: mantı atölyesi',.85,'#b3261e'],['un, su, tuz, yumurta; ince aç, küçük kes, sıkı kapat',.42,'#333']]);
    // güney lobi
    f.box(49.8,.016,12.6,5.6,.02,5.4,[.16,.24,.38,3]);sofa(f,49.8,10.5,Math.PI/2,2.6,KOLTUK);sofa(f,49.8,14.7,-Math.PI/2,2.6,KOLTUK);f.box(49.8,.4,12.6,1.8,.05,.9,OAK);f.box(49.8,.2,12.6,1.2,.36,.5,BLK);f.shade(49.8,12.6,2.4,1.5);f.man(49.2,14.65,-Math.PI/2,{an:A.SITCUP});plant(f,53.4,14.8,1.3);
    for(const v of[8,11.4])sofa(f,45.1,v,0,2.4,KOLTUK);f.man(45.15,8.4,0,{an:A.SIT});f.box(46.8,.4,9.7,.7,.05,1.5,OAK);f.shade(46.8,9.7,1.1,2);plant(f,45,5.4,1.4);plant(f,54.4,4.2,1.4);plant(f,54.4,23.6,1.2);f.box(49.4,.95,21.8,1.7,1.9,.9,WHT);f.glass(49.4,1.9,21.8,1.6,.02,.8,[1,1,1,0]);f.solid(48.5,21.3,50.3,22.3,{y0:R.y-.4,y1:R.y+1.9});f.sign('MEZUNLAR DUVARI',49.4,21.33,1.3,0,-1,1.5,.9,{bg:'#0e2b52',em:.5});f.man(50.6,17.6,2,{an:A.DRINK});f.man(49.7,18.4,-.9,{an:A.IDLE});f.man(48.4,9,1.6,{an:A.WALK});art(S,f,55.08,9.5,1.75,-1,0,2.2,1.3,4);
    sira([44.4,4.4],[44.4,12.4],1,0,4,80,'G0');sira([20.4,13],[44,13],0,1,3.8,84,'G1');sira([20.4,15.6],[27,15.6],0,-1,3.3,95,'G0');sira([17,9.8],[17,14],1,0,3.4,1,'G00');kk(17,21.8,1,0,'WC');sira([20.6,66.9],[21,66.9],0,-1,1,35,'G0');sira([44,66.9],[55,66.9],0,-1,3.6,45,'G0');sira([34.4,63.9],[52,63.9],0,1,4.2,50,'G0');sira([4.2,63.9],[16.6,63.9],0,1,4,15,'G0');sira([4.2,66.9],[19.6,66.9],0,-1,4.2,22,'G0');kk(55.1,22.4,-1,0,'WC');sira([55.1,48.8],[55.1,55.6],-1,0,3.2,66,'G0');sira([55.1,25],[55.1,32.6],-1,0,3.4,72,'G0');sira([56,56.4],[65,56.4],0,1,4.2,51,'G0');sira([65.6,57.4],[65.6,69],-1,0,4.4,56,'G0');
    // G060: sekizgenin altındaki derslik
    amfi(S,f,60.2,75,Math.PI,5,5,1.4,.72,.18);tahta(f,59.42,74.6,1,0,3.6,[['MAN 402',1.1,'#0e2b52'],['müzakere: önce dinle',.6,'#c2452d']],{yesil:1});kursu(f,61,72,0);f.man(60.9,76,.1,{an:A.SERVE,...EMP});
    f.man(18.6,36,1.55,{an:A.WALK});f.man(18,59.6,-1.5,{an:A.PHONE});f.man(30.5,14.5,.1,{an:A.WALK});f.man(53.2,30.4,1.6,{an:A.WALK});f.man(58.6,62.2,2,{an:A.CROSS});f.man(57.6,62.9,-1,{an:A.IDLE});for(const v of[36.5,44.8]){f.box(19.4,.44,v,.42,.07,2.2,OAK);f.box(19.4,.2,v,.3,.4,1.8,BLK);f.solid(19.2,v-1.1,19.65,v+1.1,{low:1,y0:R.y-.4,y1:R.y+.8})}f.man(19.35,37,Math.PI,{an:A.SITCUP});f.sign('ODİTORYUM',55.07,40.4,2.5,-1,0,3,.42,{bg:'#5a2a12',em:.6});for(const[v,k]of[[36.6,3],[46.8,7],[59.2,0]])art(S,f,17.01,v,1.75,1,0,1.7,1.2,k);for(const[v,k]of[[37.8,2],[43,6]])art(S,f,55.09,v,1.7,-1,0,1.4,1.2,k);S.done()}

  // ================================================================ 1. KAT
  {const DY=[[60.7,67.3],[71.2,67.3],[75.1,70.4],[75.9,78.3],[70.2,81.2],[64.9,80.7],[61.2,76.6],[60.7,76.4]],L=[{P:rect(17,9.6,19.75,63.9)},{P:rect(19.75,17,52.1,19.2),ac:[3]},{P:rect(52.1,9.6,55.1,63.9)},{P:rect(17,63.9,55.1,66.9)},{P:rect(7.5,9.6,9.3,63.7)},{P:rect(9.3,9.6,17,11.6),ac:[1,3]},{P:rect(9.3,61.6,17,63.6),ac:[1,3]},{P:rect(55.1,21.9,69.6,24.9),ac:[3]},{P:[[55.1,55.9],[71.3,55.9],[70.7,64.6],[70.4,67.1],[55.1,67.1]],d:[.74,.71,.65,2]},
      {P:DY,d:PARKE,tdelik:[SEK(2.15,24,0)]},{P:rect(29.6,58.3,43.6,63.7),d:HALI,kus:LAC},{P:rect(43.2,3.45,52,16.8),d:PARKE},{P:rect(3.55,30,7.3,34.6),d:GRI},{P:rect(24,3.45,34.6,16.8),d:GRI}],
    B=katKur(2,'fman1',L,[[19.75,18.1,2.2,9],[52.1,18.1,2.2,9],[17,10.6,2,9],[9.3,10.6,2,9],[17,62.6,2,9],[9.3,62.6,2,9],[18.4,63.9,2.75,9],[53.6,63.9,3,9],[55.1,23,2.3,9],[55.1,61.8,8.8,9],[55.1,65.4,3,9],[16.9,18.2,1.4],[16.9,56.5,1.4],[55.2,18.8,1.4],[68.6,25.05,1.6],[68.4,55.8,1.6],[65,67.2,3,2.6],[36.6,63.8,1.4],[47.4,16.9,1.2],[7.4,32.2,1.1],[29.4,16.9,1.2],[71.1,58,3,2.6],[51.9,37.4,2.4,2.4]]),{f,S,R,kapi,kk,sira}=B;
    for(const[u,v,y,w,s,ad]of[[68.6,25.05,'u',1.6,1,'ODİTORYUM 1110'],[68.4,55.78,'u',1.6,-1,'ODİTORYUM 1110'],[65,67.2,'u',3,1,'YEMEK SALONU'],[36.6,63.8,'u',1.4,-1,'1073'],[47.4,16.9,'u',1.2,-1,'DEKANLIK'],[7.4,32.2,'v',1.1,-1,'1181'],[29.4,16.9,'u',1.2,-1,'1053']])kapi(u,v,y,w,s,ad);
    // doğu girişi ve 1099 lobisi
    vitrin(S,f,[71.75,56.5],[71.35,60.4],3.05,[[1.6,3]],{g:.5});vitrin(S,f,[67.6,56.75],[67.6,60.4],2.7,[[1.7,2.4]],{ic:1,g:.5});vitrin(S,f,[67.6,60.4],[71.1,60.4],2.7,[],{ic:1});
    f.box(58.2,.53,57.8,3.6,1.06,.7,KAPI);f.box(58.2,1.08,57.8,3.7,.05,.8,[.12,.12,.13,2]);f.solid(56.4,57.4,60,58.2,{y0:R.y-.4,y1:R.y+1.3});f.man(57.6,57.1,Math.PI/2,{an:A.SERVE,...EMP});f.man(58.9,57.1,Math.PI/2,{an:A.SERVE,...EMP});f.sign('RESEPSİYON',58.2,58.17,.6,0,1,1.8,.3,{fg:'#f2efe6'});f.sign('LOBİ 1099',58.2,55.93,2.4,0,1,3,.5,{bg:'#0e2b52',em:.7});
    for(const v of[62.4,65.2])sofa(f,69.4,v,Math.PI,2.2,KOLTUK);f.box(67.9,.4,63.8,.7,.05,1.5,OAK);f.shade(67.9,63.8,1.1,2);plant(f,66.8,66.4,1.4);plant(f,55.9,57.4,1.2);f.man(69.35,62.1,Math.PI,{an:A.SITCUP});f.man(69.35,65.4,Math.PI,{an:A.SIT});f.man(62.8,61,.8,{an:A.DRINK});f.man(63.6,61.7,3.8,{an:A.IDLE});
    f.box(62.4,1.0,57.2,.10,2,1.5,BLK);f.sign('',62.47,57.2,1.05,1,0,1.4,1.9,{bg:'#0d1b3a',lines:[['IES',1.6,'#5fd0ff'],['PANEL',.9,'#ffffff'],['Salon bir oyun',.5,'#ffd23a'],['yapıyor, sen de gel',.5,'#ffd23a'],['oditoryum 1110',.4,'#c9d6f0']],em:.9});f.solid(62.3,56.7,62.5,58,{y0:R.y-.4,y1:R.y+2});
    f.box(65.6,.38,62.9,.8,.76,2.4,WHT);f.box(65.6,.77,62.9,.9,.04,2.5,[.05,.16,.55,7]);f.solid(65.2,61.7,66,64.1,{y0:R.y-.4,y1:R.y+1});for(let i=0;i<6;i++)f.box(65.6,.84,62+i*.34,.09,.12,.09,WHT);f.man(66.4,62.9,Math.PI,{an:A.SERVE});buy(f,64.8,62.9,'IES ikramı',[['Kahve',PF.CUP],['Poğaça',PF.SAND]],1.5);
    // sekizgen yemek salonu
    for(const[u,v]of[[63.4,79],[62.4,70.8]])uzun(f,u===63.4?66.6:62.6,u===63.4?79.2:71.4,u===63.4?5.6:4.2,.95,u===63.4?'u':'v',u===63.4?6:4,.4);for(const[u,v]of[[73.4,77],[73.2,72.2]])yuvarlak(f,u,v,4,.62,.5);
    {const c=[72.6,68.55];f.box(70.4,.52,68.1,3,1.04,.7,OAK);f.box(70.4,1.06,68.1,3.1,.05,.8,[.12,.12,.13,2]);f.solid(68.9,67.7,71.9,68.5,{y0:R.y-.4,y1:R.y+1.3});espresso(f,69.6,68.1);for(let i=0;i<4;i++)f.box(70.6+i*.3,1.14,68.1,.22,.10,.22,pick([[.72,.35,.12,7],[.85,.70,.45,7],[.45,.2,.1,7]]));f.man(70.9,67.62,Math.PI/2,{an:A.SERVE,...EMP,flags:PF.CAP});buy(f,70.4,69.2,'Yemek salonu',[['Çorba',PF.CUP],['Günün menüsü',PF.SAND],['Kahve',PF.CUP]],1.6)}
    // derslik 1073: U masa
    for(const v of[59.6,61.6])for(let i=0;i<8;i++){const u=33+i*1.15,s=v<61?-1:1;f.box(u,.74,v,1.13,.04,.5,MASA);san(f,u,v+s*.5,-s*Math.PI/2);if(r()<.35)f.man(u,v+s*.5,-s*Math.PI/2,{an:A.SIT,no:PF.BAG|PF.PACK})}for(let i=0;i<2;i++){f.box(42,.74,60.1+i*1,.5,.04,.98,MASA);san(f,42.5,60.1+i*1,Math.PI)}f.solid(32.4,59.35,41.7,59.85,{low:1,y0:R.y-.4,y1:R.y+.9});f.solid(32.4,61.35,41.7,61.85,{low:1,y0:R.y-.4,y1:R.y+.9});tahta(f,29.62,61,1,0,3,[['FİNANS',1,'#0e2b52'],['NBD = Σ C / (1+r)^t',.7,'#c2452d']],{yesil:1});f.man(31.2,61.6,0,{an:A.SERVE,...EMP});
    // dekanlık
    masaL(f,46,6.6,0);sofa(f,51.3,9,Math.PI,2.4,[.20,.13,.09,7]);sofa(f,49,14.6,-Math.PI/2,2.2,[.20,.13,.09,7]);f.box(49.3,.4,11.4,1.2,.05,.8,OAK);f.box(49.3,.018,11.4,4.2,.02,3.6,[.45,.12,.12,3]);f.shade(49.3,11.4,1.7,1.3);kitap(f,43.42,6.6,.36,3.6,2.1);kitap(f,43.42,11.2,.36,3,2.1);f.man(45.4,6.6,0,{an:A.SIT,...EMP,flags:PF.GLASS});plant(f,51.4,4.2,1.5);plant(f,44,16.2,1.2);art(S,f,51.98,12.6,1.75,-1,0,1.8,1.2,0);f.sign('DEKANLIK',47.4,3.5,2.5,0,1,1.6,.24,{bg:'#0e2b52',em:.3});
    // toplantı odaları
    uzun(f,5.4,32.3,2.8,1.1,'v',3,.35);uzun(f,29.3,8.6,6.4,1.4,'u',6,.4);tahta(f,34.58,9,-1,0,3,[['FAKÜLTE KURULU',.9,'#0e2b52'],['gündem: kahve makinesi',.6,'#c2452d']]);sofa(f,25,14.4,0,2.2,KOLTUK);plant(f,33.8,15.8,1.3);plant(f,24.7,4.2,1.3);
    // koridorlar: kapalı odalar
    sira([17,21],[17,53.6],1,0,3.4,14,'10');sira([7.5,12],[7.5,63],-1,0,3.4,1,'10',[[18.4,21.8]]);sira([9.3,21],[9.3,54],1,0,3.4,13,'10');sira([20.4,19.2],[51.6,19.2],0,-1,3.6,41,'11');sira([20.4,17],[43,17],0,1,3.6,40,'11',[[8,10.4]]);sira([20.4,63.9],[29.4,63.9],0,1,3,82,'10');sira([44,63.9],[52,63.9],0,1,3.4,62,'10');sira([20.4,66.9],[54,66.9],0,-1,3.6,60,'10');sira([55.1,25],[55.1,32],-1,0,3.2,14,'11');sira([55.1,48.8],[55.1,55.8],-1,0,3.2,3,'11');sira([56.4,21.9],[68.8,21.9],0,1,4,18,'11');kk(17,22.4,1,0,'WC');kk(60.4,24.9,0,-1,'WC');f.sign('1110 ODİTORYUM',55.07,40.4,2.3,-1,0,2.8,.36,{bg:'#5a2a12',em:.5});for(const[v,k]of[[35,3],[45.8,8]])art(S,f,55.09,v,1.7,-1,0,1.6,1.2,k);
    f.man(18.2,30,1.6,{an:A.WALK});f.man(34,18.3,.1,{an:A.WALK});f.man(53.4,50,-1.5,{an:A.PHONE});f.man(30,65.3,3.1,{an:A.WALK});f.man(8.4,40,1.5,{an:A.IDLE});for(const v of[28,46]){f.box(19.4,.44,v,.42,.07,2.2,OAK);f.box(19.4,.2,v,.3,.4,1.8,BLK);f.solid(19.2,v-1.1,19.65,v+1.1,{low:1,y0:R.y-.4,y1:R.y+.8})}S.done()}

  // ================================================================ 2. KAT: borsa salonu (gizli), lecture hall, misafir odaları, sekizgen
  {const RAMP=.72,L=[{P:rect(17,14,18.7,22.45),d:HALI},{P:rect(18.7,17,53.9,19.2),d:HALI,ac:[3]},{P:rect(53.9,17,55.1,22.45),d:HALI},{P:rect(55.1,20.8,60.5,22.45),d:HALI,ac:[3]},{P:rect(58.5,22.45,60.5,64.4),d:HALI,ac:[0,2]},{P:rect(20.65,64.4,60.5,66.9),d:HALI,delik:[]},{P:rect(11.2,20.3,17,22.45),d:HALI,ac:[1]},{P:rect(11.2,22.45,13.2,51),d:HALI,ac:[0]},
      {P:rect(18.95,6.75,38.25,16.8),d:[.34,.22,.14,1],c:[.80,.78,.73,0]},{P:rect(38.6,6.75,52.6,16.8),d:GRI},{P:rect(34,67.1,44,70.3),d:PARKE},{P:rect(6.75,30.6,11,34.2),d:PARKE,c:[.90,.86,.78,0]},{P:rect(60.7,40,66.7,47.6),d:PARKE,c:[.90,.86,.78,0]},
      {P:[[60.5,63.9],[63.6,63.9],[66.7,66.6],[62,69.6],[60.5,69.6]],d:HALI,ac:[2]},{P:SEK(6.1),d:PARKE,delik:[SEK(2.15,24,0)],ac:[4]}],
    B=katKur(3,'fmanust',L,[[18.7,18.1,2.2,9],[53.9,18.1,2.2,9],[55.1,21.6,1.6,9],[17,21.4,2.1,9],[60.5,65.7,2.4,9],[12.2,22.45,2,9],[59.5,22.45,2,9],[59.5,64.4,2,9],[16.9,18.2,1.4],[55.2,18.8,1.4],[24,16.9,1.6],[45.6,16.9,1.6],[39,67,1.6],[11.1,32.4,1],[60.6,42,1],[12.2,51.1,1.6,3],[20.5,65.7,1.7,3]]),{f,S,R,kapi,kk,sira}=B;
    for(const[u,v,y,w,s,ad]of[[24,16.9,'u',1.6,-1,'?'],[45.6,16.9,'u',1.6,-1,'2137'],[39,67,'u',1.6,1,'2054'],[11.1,32.4,'v',1,-1,'240'],[60.6,42,'v',1,1,'210']])kapi(u,v,y,w,s,ad);
    // terasa çıkan iki kısa basamak
    for(let i=0;i<4;i++){f.box(12.2,.09*(i+1),49.3+i*.4+.2,1.9,.18*(i+1),.42,PARKE);f.box(22.2-i*.4-.2,.09*(i+1),65.65,.42,.18*(i+1),2.4,PARKE)}vitrin(S,f,[11.3,51.15],[13.1,51.15],3,[[.9,1.5]],{g:.5});vitrin(S,f,[20.5,64.6],[20.5,66.8],3,[[1.1,1.6]],{g:-.5});f.sign('TERAS',13.16,48.4,2.3,-1,0,1.1,.26,{bg:'#0f5b3a',em:.8});f.sign('TERAS',24.6,64.44,2.3,0,1,1.1,.26,{bg:'#0f5b3a',em:.8});
    // borsa salonu; g: salonun ortası
    {const g=S.fr(...W2(28.6,6.45),ANG),KF=[.13,.17,.30,3];vitrin(S,f,[19.2,6.6],[38,6.6],3.05,[]);g.box(1.2,1.95,10.28,9.2,2.0,.10,BLK);g.sign('',1.2,10.22,1.95,0,-1,9,1.85,{bg:'#07110d',lines:[['SU BORSASI',1.05,'#ffd23a'],['KAHVE  ▲ 4,2      SİMİT  ▲ 1,8      ÇAN EĞRİSİ  ▲ 7,1',.72,'#7dffa8'],['FİNAL NOTU  ▼ 12,4      OTOPARK  ▼ 9,6',.72,'#ff9b85'],['UYKU  işlem sırası kapalı',.6,'#c9d6f0']],em:1.1});
      for(const u of[-1.4,2.2,5.8]){g.box(u,.74,7.6,2.6,.05,.85,OAK);for(const s of[-1,1])g.box(u+s*1.2,.36,7.6,.05,.72,.75,BLK);g.solid(u-1.3,7.15,u+1.3,8.05,{y0:R.y-.4,y1:R.y+1.3});g.shade(u,7.6,3,1.6);for(const s of[-.62,0,.62]){g.box(u+s,1.12,7.75,.56,.36,.03,BLK);g.box(u+s,1.12,7.73,.52,.32,.01,pick([[.10,.55,.30,9],[.12,.30,.62,9],[.60,.16,.10,9]]));g.box(u+s,.86,7.77,.05,.2,.05,BLK)}san(g,u,6.8,Math.PI/2,NAVY)}
      g.man(-1.4,6.8,Math.PI/2,{an:A.SIT});g.man(5.8,6.8,Math.PI/2,{an:A.SITCUP});g.man(3.9,5.9,Math.PI/2,{an:A.CROSS});g.box(.4,.012,2.5,9.5,.02,2.7,KF);for(const u of[-2.4,.6,3.6]){sofa(g,u,2.8,-Math.PI/2,2.2,NAVY);if(u!==.6)g.man(u+.5,2.8,-Math.PI/2,{an:u<0?A.SITCUP:A.SIT});const p=g.at(u-.4,2.3),s=g.at(u-.4,2.76);E.acts.add({x:p[0],y:p[1],h:R.y,r:1.1,t:'otur ve manzaraya bak',fn:({foot})=>{const a=g.a-Math.PI/2;foot.x=s[0];foot.z=-s[1];foot.yaw=-a;foot.play(A.SIT,3600,-a);foot.y=R.y;foot.put()}})}
      for(const a of[0,2.1,4.2])g.box(-6.4+Math.cos(a)*.2,.55,1.6+Math.sin(a)*.2,.04,1.1,.04,OAK);g.box(-6.4,1.22,1.5,.13,.13,.95,[.75,.55,.20,8]);g.circ(-6.4,1.6,.35,{y0:R.y-.4,y1:R.y+1.3});{const p=g.at(-6.4,2.5);E.acts.add({x:p[0],y:p[1],h:R.y,r:1.2,t:'teleskoba bak',fn:({ui,snd})=>{snd.cal('acil');ui.msg('Teleskop',pick(LAF),2.8)}})}
      g.box(9.2,.52,5.4,.75,1.04,3.2,OAK);g.box(9.2,1.06,5.4,.82,.05,3.3,[.12,.12,.13,2]);g.solid(8.8,3.8,9.6,7,{y0:R.y-.4,y1:R.y+1.3});espresso(g,9.2,6);buy(g,8.3,5.4,'Borsa salonu',[['Kahve',PF.CUP],['Sandviç',PF.SAND]],1.6);art(S,g,-9.63,4.6,1.7,1,0,1.7,1.2,4);plant(g,-9,1.1,1.4);plant(g,9,1.1,1.4)}
    // lecture hall
    amfi(S,f,45.6,7,-Math.PI/2,3.2,4,1.5,.98,.18);tahta(f,45.6,6.78,0,1,4.4,[['YÖNETİCİ PROGRAMI',.9,'#0e2b52'],['Karar verme · 2. gün',.6,'#333']]);kursu(f,48.6,8.2,Math.PI/2);f.man(44,8,Math.PI/2,{an:A.SERVE,...EMP});
    sofa(f,35,68.8,0,2,[.52,.20,.14,7]);sofa(f,43,68.8,Math.PI,2,[.52,.20,.14,7]);yuvarlak(f,39,69,4,.6,.4);f.man(35.05,69.1,0,{an:A.SITCUP});plant(f,41,69.8,1.1);
    // misafir odaları
    for(const[u,v,s]of[[8.85,32.4,-1],[63.7,43.8,1]]){const b=s>0?2.3:1.35;f.box(u+s*(s>0?1.9:1),.28,v+b-.35,2.0,.36,1.4,OAK);f.box(u+s*(s>0?1.9:1),.52,v+b-.35,1.95,.20,1.36,WHT);f.box(u+s*(s>0?1.5:.6),.64,v+b-.35,1.3,.06,1.42,s>0?[.15,.28,.45,7]:[.55,.16,.14,7]);f.box(u+s*(s>0?2.65:1.75),.68,v+b-.35,.34,.12,1,WHT);f.box(u+s*(s>0?2.93:2.03),.75,v+b-.35,.06,.9,1.5,OAK);f.solid(u+s*(s>0?.9:0),v+b-1.05,u+s*(s>0?2.95:2.05),v+b+.35,{low:1,y0:R.y-.4,y1:R.y+.8});f.shade(u+s*1.4,v+b-.35,2.6,1.9);f.box(u+s*1.2,.74,v-1.45,1.3,.04,.55,OAK);f.box(u+s*1.2,.37,v-1.45,1.2,.70,.05,OAK);san(f,u+s*1.2,v-.85,-Math.PI/2);f.box(u+s*1.5,.92,v-1.5,.14,.3,.14,[1,.85,.6,9]);dolap(f,u-s*.9,v+1.35,1.1,.55,2.1,OAK)}
    sofa(f,62.3,46.9,-Math.PI/2,1.8,KOLTUK);yuvarlak(f,62.6,44.6,3,.5,0);art(S,f,66.68,43.6,1.7,-1,0,1.4,1,5);
    // sekizgen dinlenme salonu
    for(const[u,v]of[[72.4,76.2],[72.3,70.4],[68.4,78.2]])yuvarlak(f,u,v,4,.55,.45);sofa(f,64.3,76.6,-.7,2,KOLTUK);plant(f,69.6,68.6,1.2);kitap(f,73.7,73.4,.36,2.2,1.4);
    sira([11.2,23.4],[11.2,49],1,0,3.65,234,'',[[7,11]]);sira([13.2,23.4],[13.2,49],-1,0,3.65,235,'');sira([58.5,23.4],[58.5,63.8],1*-1*-1,0,3.65,203,'');sira([60.5,23.4],[60.5,62.6],-1,0,3.65,202,'',[[16.4,24.6]]);sira([26,64.4],[58,64.4],0,1,3.65,219,'');sira([23,66.9],[60,66.9],0,-1,3.65,220,'',[[14.6,17.4],[32.6,36]]);sira([19.4,19.2],[53,19.2],0,-1,4.2,31,'21');kk(13.6,22.45,0,-1,'WC');
    f.man(12.4,38,1.5,{an:A.WALK});f.man(59.4,33,-1.5,{an:A.WALK});f.man(30,18,0,{an:A.PHONE});S.done()}

  // ================================================================ ODİTORYUM
  {const R=rooms.odit,S=kur(R),f=cerceve(S),PN=[.52,.34,.20,6],SE=[.10,.20,.38,7],ST=[.34,.13,.12,3],H=R.H,y=R.y;R.rot=ANG;const zt=t=>4.2,arc=(rr,n,h=.56)=>Array.from({length:n+1},(_,i)=>{const a=-h+2*h*i/n;return[OC[0]+Math.cos(a)*rr,OC[1]+Math.sin(a)*rr]});
    const kap=[[68.6,25.2,1.6,4.2],[68.4,55.6,1.6,4.2],[55.4,34.6,1.6,0],[55.4,46.2,1.6,0]];
    OD.forEach((a,i)=>{const b=OD[(i+1)%OD.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l],at=t=>[a[0]+d[0]*t,a[1]+d[1]*t];let c=0;const G=kap.map(([u,v,w,z])=>[(u-a[0])*d[0]+(v-a[1])*d[1],Math.abs(-(u-a[0])*d[1]+(v-a[1])*d[0]),w,z]).filter(q=>q[1]<.2&&q[0]>0&&q[0]<l).sort((p,q)=>p[0]-q[0]);
      const q=(t0,t1,z0,z1)=>{const n=Math.max(1,Math.round((t1-t0)/1.9));for(let k=0;k<n;k++)f.quad(S.w,at(lerp(t0,t1,(k+1)/n)),at(lerp(t0,t1,k/n)),z0,z1,(k+i)%2?PN:[.74,.66,.54,7])};
      for(const g of G){q(c,g[0]-g[2]/2,-.2,H);seg(at(c),at(g[0]-g[2]/2),{y0:y-1,y1:y+H});if(g[3])q(g[0]-g[2]/2,g[0]+g[2]/2,-.2,g[3]);q(g[0]-g[2]/2,g[0]+g[2]/2,g[3]+2.25,H);c=g[0]+g[2]/2}q(c,l,-.2,H);seg(at(c),at(l),{y0:y-1,y1:y+H})});
    S.slab(OD.map(p=>W2(...p)),0,ST);S.slab(OD.map(p=>W2(...p)),H,[.30,.28,.26,10],false);
    // basamaklar: her sıra bir yay; duvarla kesişen uçlar duvarın arkasında kalır, bu yüzden içeride kesilir
    const ic=(a,rr)=>{const u=OC[0]+Math.cos(a)*rr,v=OC[1]+Math.sin(a)*rr;return inPoly(u,v,OD)},uc=rr=>{let a=.2;while(a<.9&&ic(a,rr))a+=.01;let b=.2;while(b<.9&&ic(-b,rr))b+=.01;return[-b,a]};
    const V=(p,z)=>{const w=W2(...p);return[w[0],y+z,-w[1]]},pt=(a,rr)=>[OC[0]+Math.cos(a)*rr,OC[1]+Math.sin(a)*rr];
    for(let i=0;i<ON;i++){const r0=OR0+i*ODR,r1=i===ON-1?29:r0+ODR,z=.42*(i+1),[a0,a1]=uc(r0),n=16;for(let k=0;k<n;k++){const s=lerp(a0-.03,a1+.03,k/n),t=lerp(a0-.03,a1+.03,(k+1)/n);if(i<ON-1)S.w.quad(V(pt(s,r0),z),V(pt(s,r1),z),V(pt(t,r1),z),V(pt(t,r0),z),[0,1,0],[[0,0],[1,0],[1,1],[0,1]],ST);const N=f.n(-Math.cos((s+t)/2),-Math.sin((s+t)/2));S.w.quad(V(pt(t,r0),z-.42),V(pt(s,r0),z-.42),V(pt(s,r0),z),V(pt(t,r0),z),[N[0],0,-N[1]],[[0,0],[1,0],[1,.4],[0,.4]],[.24,.10,.10,3])}
      for(const a of[a0+.045,0,a1-.045]){const p=pt(a,r0+.03);f.box(p[0],z+.012,p[1],.05,.02,.9,[1,.85,.55,9],a)}}
    S.slab(OD.filter(p=>p[0]>66).concat([pt(.40,OR0+9*ODR),pt(.2,OR0+9*ODR),pt(0,OR0+9*ODR),pt(-.2,OR0+9*ODR),pt(-.40,OR0+9*ODR)]).map(p=>W2(...p)),4.2,ST);
    const seats=[];for(let i=0;i<ON-1;i++){const rr=OR0+i*ODR+.56,z=.42*(i+1),[a0,a1]=uc(rr-.5),da=.60/rr;for(const[s,e]of[[a0+1.35/rr,-.62/rr],[.62/rr,a1-1.35/rr]]){const n=Math.floor((e-s)/da);for(let k=0;k<n;k++)seats.push([pt(s+(k+.5)*(e-s)/n,rr),s+(k+.5)*(e-s)/n+Math.PI,z]);const p=pt(s,rr+.3),q=pt(e,rr+.3),m=pt((s+e)/2,rr+.3);for(const[g,h]of[[p,m],[m,q]])f.wall(g,h,{low:1,y0:y+z-.3,y1:y+z+1})}}
    R.seats=seats.length;for(const[p,a,z]of seats){const x=Math.cos(a),s=Math.sin(a);f.box(p[0],z+.30,p[1],.44,.24,.50,SE,a);f.box(p[0]-x*.25,z+.62,p[1]-s*.25,.08,.70,.52,SE,a)}
    const ek=f.at(55.62,40.4),EK={x:ek[0],y:ek[1],h:y+3.4,a:f.a};
    const free=seats.filter((_,i)=>i%4===1);/* seyirci yok: kalabalık salon oyunu kastırıyordu */
    for(const[p,a,z]of free){const s=f.at(...p),b=f.a+a;E.acts.add({x:s[0]+Math.cos(b)*.1,y:s[1]+Math.sin(b)*.1,h:y+z,r:.62,t:'otur, panele katıl',fn:({oyun})=>oyun('panel',{p:s,h:y+z,a:b,e:EK})})}
    // sahne
    const zs=.6,cv=40.4;f.box(57.4,zs/2,cv,3.6,zs,8.6,[.52,.34,.20,1]);f.box(59.4,.15,cv,.5,.3,8.6,[.46,.30,.18,1]);dek(rect(55.6,36.1,59.2,44.7),y+zs);dek(rect(59.15,36.1,59.65,44.7),y+.3);f.box(55.55,3.4,cv,.10,4.2,8.2,BLK);f.sign('',55.62,cv,3.4,1,0,7.9,4,{bg:'#0b1430',lines:[['IES PANEL',.8,'#5fd0ff'],['BU OYUNU',1.25,'#ffffff'],['SALON YAPIYOR',1.15,'#ffffff'],['yapay zekâ çizer, siz karar verirsiniz',.5,'#ffd23a']],em:1.1});
    const arm=(u,v,a,c)=>{const x=Math.cos(a),s=Math.sin(a),q=(p,w,z,sx,sy,sz)=>f.box(u+p*x-w*s,zs+z,v+p*s+w*x,sx,sy,sz,c,a);q(0,0,.23,.70,.40,.72);q(-.32,0,.58,.14,.60,.72);for(const e of[-1,1])q(0,e*.34,.46,.64,.28,.12);f.circ(u,v,.36,{y0:y-.4,y1:y+1.2})};
    [-3.2,-1.6,0,1.6,3.2].forEach((d,i)=>{const u=56.9-Math.abs(d)*-.12,a=-d*.13;arm(u,cv+d,a,[[.62,.12,.10,7],[.14,.30,.42,7],[.75,.60,.35,7],[.20,.36,.28,7],[.62,.12,.10,7]][i]);f.man(u+.05,cv+d,a,{an:i===2?A.SITCUP:A.SIT,up:zs+.02,fem:i%2,flags:i===4?PF.GLASS:0})});f.box(58.5,zs+.55,45-.9,.5,1.1,.6,PN);f.box(58.5,zs+1.14,44.1,.6,.05,.7,PN);f.man(60.6,35.4,0,{an:A.SERVE});
    // asma tavan kanatları ve ışıklar
    for(let i=0;i<5;i++){const rr=14+i*3,N=8;for(let k=0;k<N;k++){const a=lerp(-.42,.42,(k+.5)/N),p=pt(a,rr);if(inPoly(p[0],p[1],OD))f.box(p[0],H-.45,p[1],1.5,.06,rr*.105*.97,PN,a)}for(const a of[-.3,0,.3]){const p=pt(a,rr+1.45);if(inPoly(p[0],p[1],OD))f.box(p[0],H-.08,p[1],.3,.06,1.6,LIT,a)}}
    dek(OD,(u,v)=>y+OZ(u,v));{const p=pt(0,OR0+3*ODR),s=f.at(...p);E.acts.add({x:s[0],y:s[1],r:13,t:'panele katıl',ok:()=>true,fn:({oyun,foot})=>oyun('panel',{p:[foot.x,-foot.z],h:foot.y,a:f.a+Math.PI,e:EK})})}S.done()}

  // ================================================================ ortak: merdivenler, kule, avlu, revak
  const RM={id:'fmanort',y:Z[1],H:3.4,doors:[],P:IC.map(p=>W2(...p)),cx:rooms.fman.cx,cy:rooms.fman.cy,R:58,D:30,icinde:()=>false};rooms.fmanort=RM;const S=kur(RM),f=cerceve(S,0),w=S.w;
  // katların bastığı yerler: tek büyük döşeme, merdiven boşlukları açık
  const cek=(k,u,v)=>CO.some(c=>c[5].includes(k)&&c[5].includes(k-1)&&u>c[0]&&u<c[2]&&v>c[1]&&v<c[3]);
  dek(rect(3.2,8.9,20.1,69.3),Z[1],(u,v)=>cek(1,u,v));dek(rect(.4,25.7,3.3,31.7),Z[1]);dek(IC,Z[2],(u,v)=>avluda(u,v)||cek(2,u,v)||inPoly(u,v,OD));const kuyu=(u,v)=>Math.hypot(u-S8[0],v-S8[1])<2.05;
  dek([[6,6],[75.5,6],[75.5,80.5],[6,80.5]],Z[3],(u,v)=>!ustte(u,v)||cek(3,u,v)||kuyu(u,v)||u>11.2&&u<13.2&&v>49.3||u<22.2&&v>64.4&&v<66.9);
  dek(rect(11.1,49.3,13.3,52.8),(u,v)=>Z[3]+.72*clamp((v-49.3)/1.6,0,1));dek(rect(18.8,64.4,22.2,67),(u,v)=>Z[3]+.72*clamp((22.2-u)/1.6,0,1));
  // kapalı merdivenler: kapı ucunda sahanlık, iki kol, dipte ara sahanlık
  for(const[u0,v0,u1,v1,da,K_]of CO){const z0=Z[K_[0]],zt=Z[K_.at(-1)]+3.2,vm=(v0+v1)/2,X=s=>da?u1-s:u0+s,LN=u1-u0,s1=1.5,s2=LN-1.5,C1=[.88,.87,.83,0],BS=[.62,.60,.57,2],yan=(a,b,za,zb,c=C1)=>f.quad(w,b,a,za,zb,c);
    const P=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];P.forEach((a,i)=>{const b=P[(i+1)%4],kp=i===(da?1:3);if(!kp){yan(a,b,z0,zt);seg(a,b,{y0:z0-.4,y1:zt});return}const d=Math.sign(b[1]-a[1]),g0=[a[0],vm-d*.7],g1=[a[0],vm+d*.7];yan(a,g0,z0,zt);yan(g1,b,z0,zt);seg(a,g0,{y0:z0-.4,y1:zt});seg(g1,b,{y0:z0-.4,y1:zt});let c=z0;for(const k of K_){yan(g0,g1,c,Z[k]);if(Z[k]>c+.1)seg(g0,g1,{y0:c+.3,y1:Z[k]-1.7});c=Z[k]+2.25}yan(g0,g1,c,zt)});
    S.slab(P.map(p=>W2(...p)),zt-RM.y,[.92,.92,.90,0],false);
    K_.forEach((k,i)=>{const z=Z[k];f.box(X(s1/2),z-.1,vm,s1,.2,v1-v0,BS);f.box(da?u1+.1:u0-.1,z-.02,vm,.34,.05,1.4,[.45,.43,.40,2]);dek(rect(Math.min(X(-.35),X(s1)),v0,Math.max(X(-.35),X(s1)),v1),z);f.box(X(s1/2),z+(i<K_.length-1?Z[K_[i+1]]-z:3.2)-.24,vm,.24,.04,1.2,LIT);f.sign(['-1','Z','1','2'][k],X(.75),v1-.03,z+1.75,0,-1,.5,.5,{bg:'#0e2b52',em:.6});
      if(i===K_.length-1){f.box(X(s1),z+.5,(v0+vm)/2,.06,1,vm-v0,STEEL);seg([X(s1),v0],[X(s1),vm],{y0:z-.4,y1:z+1.3,low:1});return}
      const h=Z[K_[i+1]]-z,N=13,tr=(s2-s1)/N,q=h/2/N;for(let j=0;j<N;j++){const s=s1+(j+.5)*tr,a=z+q*(j+1),b=z+h/2+q*(j+1);f.box(X(s),a-.16,(v0+vm)/2-.04,tr+.02,.32,vm-v0-.1,BS);f.box(X(LN-s),b-.16,(v1+vm)/2+.04,tr+.02,.32,vm-v0-.1,BS)}f.box(X(LN-.75),z+h/2-.1,vm,1.5,.2,v1-v0,BS);
      const S_=u=>da?u1-u:u-u0,bir=rect(Math.min(X(s1),X(s2)),v0,Math.max(X(s1),X(s2)),vm),iki=rect(Math.min(X(s1),X(s2)),vm,Math.max(X(s1),X(s2)),v1);dek(bir,u=>z+h/2*clamp((S_(u)-s1)/(s2-s1),0,1));dek(iki,u=>z+h/2+h/2*clamp((s2-S_(u))/(s2-s1),0,1));dek(rect(Math.min(X(s2),X(LN)),v0,Math.max(X(s2),X(LN)),v1),z+h/2);
      if(!i){f.box(X(s1),z+1.1,(v1+vm)/2,.08,2.2,v1-vm,C1);seg([X(s1),vm],[X(s1),v1],{y0:z-.4,y1:z+1.6})}});
    f.box(X((s1+s2)/2),(z0+zt)/2,vm,s2-s1,zt-z0,.08,C1);seg([X(s1),vm],[X(s2),vm],{y0:z0-.4,y1:zt})}
  // asansörler: iki kabin, katlar arasında düğmeyle
  const AS=[{u:17,v:15.2,n:[1,0],k:[0,1,2,3]},{u:57.4,v:66.9,n:[0,-1],k:[1,2,3]}],AD=['-1. kat','zemin kat','1. kat','2. kat'];
  for(const a of AS)for(const k of a.k){const[nu,nv]=a.n,z=Z[k],v=k===2&&nv?67.1:a.v,q=(d,h,o,sw,sh,sd,c)=>nv?f.box(a.u+d,z+h,v+o*nv,sw,sh,sd,c):f.box(a.u+o*nu,z+h,v+d,sd,sh,sw,c);q(0,1.12,.03,1.76,2.24,.05,BLK);for(const s of[-1,1])q(s*.39,1.06,.07,.76,2.10,.05,STEEL);q(1.12,1.15,.05,.14,.24,.05,BLK);q(1.12,1.19,.08,.05,.05,.02,[1,.62,.2,9]);f.sign(['-1','Z','1','2'][k],a.u+nu*.09,v+nv*.09,z+2.42,nu,nv,.5,.26,{bg:'#14202c',em:.9});
    const i=a.k.indexOf(k);for(const[s,yon]of[[.55,1],[-.55,-1]]){const h=a.k[i+yon];if(h===undefined)continue;const p=W2(a.u+nu*.8+(nv?s:0),v+nv*.8+(nu?s:0));E.acts.add({x:p[0],y:p[1],h:z,r:.9,t:'asansör: '+AD[h],fn:({foot,snd})=>{snd.cal('adim',{perde:yon>0?1.5:1});const e=W2(a.u+nu*1.1,(h===2&&nv?67.1:a.v)+nv*1.1);kat(foot,e,Z[h],ANG+Math.atan2(nv,nu))}})}}
  // sekizgendeki çelik döner merdiven: 1 -> 2
  {const z=Z[2],h=Z[3]-z,sp=1.75*Math.PI,a0=-2.2,N=26,C=[.30,.32,.35,8],[cu,cv]=S8,p=W2(cu,cv),pt=(a,q)=>[cu+Math.cos(a)*q,cv+Math.sin(a)*q],yer=(u,v)=>{let a=Math.atan2(v-cv,u-cu)-a0;while(a<0)a+=2*Math.PI;while(a>=2*Math.PI)a-=2*Math.PI;return a};prism(w,p[0],p[1],z,Z[3]+1,.16,.16,12,0,C);f.circ(cu,cv,.34,{y0:z-.4,y1:Z[3]+1.4});
    for(let i=0;i<N;i++){const a=a0+(i+.5)*sp/N,t=pt(a,1.2);f.box(t[0],z+h*(i+1)/N-.03,t[1],1.7,.06,2.05*sp/N*.86+.06,OAK,a);const e=pt(a,2.02);f.box(e[0],z+h*(i+1)/N+.48,e[1],.03,.96,.03,C);const g=pt(a+sp/N/2,2.02),g0=pt(a-sp/N/2,2.02);if(i%2===0){const g1=pt(a+1.5*sp/N,2.02);if(i>3)seg(g0,g1,{y0:z+h*i/N-.2,y1:z+h*(i+1)/N+1.1,low:1})}f.box(e[0],z+h*(i+1)/N+.96,e[1],.05,.05,2.02*sp/N+.05,C,a)}
    dek(SEK(2.12,24,0),(u,v)=>{const a=yer(u,v);return a<=sp?z+h*a/sp:Z[3]},(u,v)=>{const a=yer(u,v);return a>6.2});const T=[pt(a0+sp,.2)];for(let i=0;i<=5;i++)T.push(pt(lerp(a0+sp,a0+2*Math.PI,i/5),2.2));S.slab(T.map(q=>W2(...q)),Z[3]-RM.y,PARKE);S.slab(T.map(q=>W2(...q)),Z[3]-RM.y-.25,C,false);
    // üst katta kuyu korkuluğu; ara sahanlığın önü açık
    for(let i=0;i<20;i++){const a=a0+i*sp/20,b=a0+(i+1)*sp/20,g=pt(a,2.22),k=pt(b,2.22),m=pt((a+b)/2,2.22);seg(g,k,{y0:Z[3]-.35,y1:Z[3]+1.2,low:1});f.box(m[0],Z[3]+1,m[1],.05,.05,2.22*sp/20+.03,C,(a+b)/2);f.box(m[0],Z[3]+.5,m[1],.03,1,.03,C)}seg(pt(a0+2*Math.PI-.02,.3),pt(a0+2*Math.PI-.02,2.2),{y0:Z[3]-.35,y1:Z[3]+1.2,low:1});
    // döşemeler arasındaki kesit
    for(let i=0;i<24;i++){const a=pt(i/24*2*Math.PI,2.15),b=pt((i+1)/24*2*Math.PI,2.15);f.quad(w,b,a,z+HH[2],Z[3]+.01,[.85,.84,.80,0])}}
  S.done();

  // ---- dışarıda hep görünenler: revak döşemesi, istinat duvarı, iniş merdiveni, avlu, kule
  const RD={id:'fmandis',y:0,H:3,doors:[],P:RM.P,cx:RM.cx,cy:RM.cy,R:58,D:200,icinde:()=>false};rooms.fmandis=RD;const D=kur(RD),g=cerceve(D,0),TS=[.66,.64,.60,2],TG=[.52,.20,.15,2],DU=[.93,.90,.82,0],BE=[.70,.69,.66,2],q4=(P,h,c,G=D.o)=>{const k=G.count;for(const p of P){const a=W2(...p),y=typeof h==='function'?h(...p):h;G.vert(a[0],y,-a[1],0,1,0,p[0],p[1],c)}G.i.push(k,k+1,k+2,k,k+2,k+3)};
  const yz=Z[1];for(const P of[rect(-.12,9,3.35,69.4),rect(-.12,-.12,9.1,9.1),rect(-.12,69.2,9.3,78.35),rect(9,-.12,IN[0],3.3),rect(64.3,3.3,IN[0],IN[3])])q4(P,yz,TS);
  for(const v of[15.6,23.5,31.3,39.2,47,54.9,62.7])g.out(1.6,yz+.004,v,3.3,.012,.3,TG);for(const u of[14.7,22,29.4,36.8,44.1,51.5,58.9])g.out(u,yz+.004,1.6,.3,.012,3.2,TG);
  g.out(-.12,yz-2.4,39.1,.16,4.78,78.4,BE);g.out(4.6,yz-3,78.36,9.4,5.98,.16,BE);g.out(4.4,yz-1.4,-.12,9,2.78,.16,BE);
  {const L=[9.2,.0];g.out(4.6,yz+1,78.3,7.4,.06,.08,CLF);for(let i=0;i<6;i++)g.out(1.2+i*1.4,yz+.5,78.3,.05,1,.05,CLF);seg([.9,78.3],[8.8,78.3],{y0:yz-1,y1:yz+1.2,low:1})}
  g.out(36.6,yz-.52,-.12,73,1,.14,BE);
  // dış kapıların kasası: cephedeki açıklık cam kapıdan geniş, aradan binanın içi görünmesin. [camın iki ucu, açıklığın iki ucu, cam ve açıklık yüksekliği, taban]
  for(const[p,q,p1,q1,h0,h1,y]of[[[3.32,63.9],[3.32,66.9],[3.32,63.4],[3.32,67.4],3.1,3.3,Z[1]],[[3.32,25.35],[3.32,29.45],[3.32,25.2],[3.32,29.6],3.1,3.3,Z[1]],[[44.75,3.22],[50.85,3.22],[44.6,3.22],[51,3.22],3.1,3.3,Z[1]],[[71.79,56.5],[71.39,60.4],[71.89,55.6],[71.33,60.85],3.05,3.25,Z[2]],
    [[19.98,27.75],[19.98,30.25],[19.98,27.45],[19.98,30.55],2.45,2.7,Z[0]],[[51.98,44.75],[51.98,47.25],[51.98,44.45],[51.98,47.55],2.6,2.8,Z[1]],[[11.33,51.2],[13.07,51.2],[10.95,51.2],[13.45,51.2],3,3.2,Z[3]],[[20.45,64.65],[20.45,66.75],[20.45,64.45],[20.45,66.95],3,3.2,Z[3]]]){const A=Math.atan2(q1[1]-p1[1],q1[0]-p1[0]),kut=(a,b,z0,z1)=>g.out((a[0]+b[0])/2,(z0+z1)/2+y,(a[1]+b[1])/2,Math.hypot(b[0]-a[0],b[1]-a[1])+.02,z1-z0,.34,[.80,.78,.73,0],A);kut(p1,p,-.1,h1);kut(q,q1,-.1,h1);kut(p1,q1,h0,h1+.02)}
  // çim yamaçtaki merdiven: revakın önündeki düzlükten Üniversite Merkezi tarafına; iki yanı alçak beton duvar (Street View)
  {const a=[57.6,-6.2],b=[75.4,-8.8],L=Math.hypot(b[0]-a[0],b[1]-a[1]),A2=Math.atan2(b[1]-a[1],b[0]-a[0]),q=(s,t)=>[a[0]+(b[0]-a[0])*s/L-Math.sin(A2)*t,a[1]+(b[1]-a[1])*s/L+Math.cos(A2)*t],h0=gh(...a)+.02,h1=gh(...b)+.05,N=Math.round(L/.42),t=L/N,w2=1.1,PR=[];{let m=h0;for(let i=0;i<=N;i++){m=Math.max(m,...[-1.3,0,1.3].map(k=>gh(...q(i*L/N,k))+.05));PR.push(m)}}const zem=s=>{const k=clamp(s/L,0,1)*N,i=Math.min(N-1,Math.floor(k));return lerp(PR[i],PR[i+1],k-i)};
    for(let i=0;i<N;i++){const p=q((i+.5)*t,0),h=PR[i+1];g.out(p[0],h-.45,p[1],t+.01,.9,w2*2,BE,A2);const e=q(i*t+.03,0);g.out(e[0],h+.003,e[1],.06,.01,w2*2,[.45,.44,.42,4],A2)}
    for(const s of[-1,1])for(let i=0;i<N;i++){const p=q((i+.5)*t,s*(w2+.17));g.out(p[0],PR[i+1]-.15,p[1],t+.01,1.0,.34,DU,A2)}
    dek([q(0,-w2),q(L,-w2),q(L,w2),q(0,w2)],(u,v)=>zem((u-a[0])*Math.cos(A2)+(v-a[1])*Math.sin(A2)));for(const s of[-1,1])seg(q(0,s*(w2+.17)),q(L,s*(w2+.17)),{low:1,y0:yz-1,y1:h1+.6})}
  // güneydeki istinat yalnız yamacın revaka dayandığı doğu ucunda: üstü araziyi izler, üstünde korkuluk
  const ust=(u,v)=>gh(u,v)+.14;for(let u=8.4;u<72.9;u+=1.6){const b=Math.min(73.5,u+1.6),m=(u+b)/2,h=Math.max(ust(u,-.5),ust(m,-.5),ust(b,-.5),yz+.12);if(h<yz+.3)continue;g.out(m,(h+yz-.6)/2,-.2,b-u+.01,h-yz+.6,.34,DU);g.out(m,h+.04,-.2,b-u+.01,.08,.46,[.80,.78,.73,4]);const y={y0:yz-1,y1:h+1.15,low:1};seg([u,-.1],[b,-.1],y);if(h>yz+.6){g.out(m,h+1.02,-.2,b-u+.01,.05,.06,CLF);g.out(m,h+.55,-.2,b-u+.01,.03,.03,CLF);g.out(u+.02,h+.55,-.2,.05,.98,.05,CLF)}}
  g.out(72.5,26.13,58.1,2.6,.16,3.8,TS);
  // iniş merdiveni ve iki yanındaki çiçeklik
  {const[a,b,c,d]=IN,N=25,t=(b-a)/N;for(let i=0;i<N;i++){const h=yz+4.2*(i+1)/N;g.out(a+(i+.5)*t,(h+yz-.6)/2,(c+d)/2,t+.01,h-yz+.6,d-c,BE);g.out(a+i*t+.02,h+.003,(c+d)/2,.05,.01,d-c,[.45,.44,.42,4])}q4(rect(b-.02,c,73.7,d),26.2,TS);for(const[v0,v1]of[[0,c],[d,9.1]]){const a0=v0?64.4:a;g.out((a0+73.6)/2,(26.35+yz-.6)/2,(v0+v1)/2,73.6-a0,4.95,v1-v0,DU);const k=v0?d:c;seg([a,k],[73.7,k],{y0:yz-1,y1:27.6,low:1});g.out((a+b)/2+.3,27.1,k+(v0?.1:-.1),b-a,.05,.05,CLF);for(let i=0;i<6;i++)g.out(a+.6+i*1.45,26.75,k+(v0?.1:-.1),.05,.75,.05,CLF)}seg([64.3,d],[a,d],{y0:yz-1,y1:27.6});seg([a,0],[a,c],{y0:yz-1,y1:27.6});seg([66.5,d],[66.5,9],{y0:25,y1:29})/* sahanlığa çatılı yoldan girilir; batı ucunda zemin 22'ye iner */}
  // avlu
  const CIM=new THREE.MeshStandardMaterial({map:tex('textures/grass_diff.webp'),roughness:1,color:0x9ad070}),Gc=new (S.w.constructor)(),vs=Array.from({length:17},(_,i)=>lerp(AV[1]+.05,AM[0]-.3,i/16)),[au0,av0,au1,av1]=AV;
  for(let i=0;i<16;i++){const a=vs[i],b=vs[i+1];q4([[au0,a],[SET(0,a),a],[SET(0,b),b],[au0,b]],Z[0],TS);for(let k=1;k<=6;k++){const l=v=>SET(k-1,v),h=v=>k===6?au1+.1:SET(k,v),y=Z[0]+.7*k,P=[[l(a),a],[h(a),a],[h(b),b],[l(b),b]];if(k===6)q4(P,y,TS);else{const c=Gc.count;for(const p of P){const x=W2(...p);Gc.vert(x[0],y-.03,-x[1],0,1,0,x[0]/2.6,x[1]/2.6,[1,1,1,0])}Gc.i.push(c,c+1,c+2,c,c+2,c+3)}
      const p=[l(a),a],q=[l(b),b],A2=Math.atan2(b-a,l(b)-l(a)),L=Math.hypot(b-a,l(b)-l(a)),m=[(p[0]+q[0])/2+.17,(a+b)/2];g.out(m[0],y-.4,m[1],L+.03,.86,.36,DU,A2);g.out(m[0]-.02,y+.05,m[1],L+.03,.07,.46,[.82,.80,.75,4],A2)}}
  {const N=26,a=34.6,t=9.4/N,vm=(AM[0]+AM[1])/2;q4([[au0,AM[0]-.35],[a,AM[0]-.35],[a,av1+.05],[au0,av1+.05]],Z[0]+.001,TS);q4([[a+9.35,AM[0]-.35],[au1+.1,AM[0]-.35],[au1+.1,av1+.05],[a+9.35,av1+.05]],Z[1]+.001,TS);for(let i=0;i<N;i++){const h=Z[0]+4.2*(i+1)/N;g.out(a+(i+.5)*t,(h+Z[0]-.4)/2,vm,t+.01,h-Z[0]+.4,AM[1]-AM[0],BE)}
    // merdivenin setlerle arası ve duvar dibindeki çiçeklik
    // set ucu: her setin yanı kendi hizasında kapanır; kuzeyde duvar dibi çiçeklik
    const yan=(u0,u1,v,d,h,ic)=>{g.out((u0+u1)/2,(h+Z[0]-.4)/2,v,u1-u0+.01,h-Z[0]+.4,d,DU);g.out((u0+u1)/2,h+.03,v,u1-u0+.06,.07,d+.10,[.82,.80,.75,4]);seg([u0,ic],[u1,ic],{y0:Z[0]-1,y1:h+.8,low:1})};
    for(let k=1;k<=6;k++){const u0=SET(k-1,AM[0]-.3)-(k===1?.2:0);yan(u0,k===6?a+9.8:SET(k,AM[0]-.3),AM[0]-.18,.36,Z[0]+.7*k+.22,AM[0])}for(let i=0;i<5;i++)yan(a+i*1.96,a+(i+1)*1.96,AM[1]+.9,1.75,Z[0]+4.2*(i+1)/5+.25,AM[1])}
  for(const[a,b]of[[av0-.1,27.75],[30.25,av1+.1]]){g.out(au0+.06,17.9,(a+b)/2,.2,1.5,b-a,BE)}for(const v of[av0+.02,av1-.02])g.out((au0+au1)/2,17.9,v,au1-au0,1.5,.2,BE);
  const cm=new THREE.Mesh(Gc.build(),CIM);cm.receiveShadow=true;cm.matrixAutoUpdate=false;D.g.add(cm);
  for(const[u,v]of[[24.4,36],[24.4,45]]){for(const s of[-1,1])g.out(u,Z[0]+.2,v+s*.8,.4,.4,.08,CLF);g.out(u,Z[0]+.45,v,.5,.07,2.2,[.45,.30,.18,FL]);const p=W2(u,v);col.circle(p[0],-p[1],.5,undefined,{y0:Z[0]-1,y1:Z[0]+1})}for(const[u,v,h,a,an]of[[24.4,36.4,0,Math.PI,A.SIT],[26,41,0,.4,A.DRINK],[26.9,41.6,0,3.4,A.IDLE],[48.6,49,4.2,2,A.PHONE],[49.4,29.6,4.2,1.2,A.CROSS]]){const p=W2(u,v);E.C.add(p[0],p[1],ANG+a,{an,h:Z[0]+h+(an===A.SIT?.07:0)})}
  // dış duvarın avluya ve revaka bakan, odası olmayan yerleri de engel
  const cev=(a,b,ka,y0,y1)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),at=t=>[lerp(a[0],b[0],t/l),lerp(a[1],b[1],t/l)];let c=0;for(const[t,w2]of[...ka,[l+1,1]]){const e=Math.min(l,t-w2/2);if(e>c)seg(at(c),at(e),{y0,y1});c=t+w2/2}};
  IC.forEach((a,i)=>{const b=IC[(i+1)%IC.length],W_=a[0]<3.4&&b[0]<3.4&&a[1]>60,S_=a[1]===3.2&&b[1]===3.2,E_=a[0]===72&&b[0]===71;cev(a,b,W_?[[69.3-65.4,2.5],[69.3-27.4,2.9]]:S_?[[47.8-9,3.1]]:[],20.9,E_?25.2:26);if(!E_)cev(a,b,[],26,31)});cev([72,53.3],[71,65.7],[[4.72,2.9]],25.3,31);
  cev([au0,av0],[au0,av1],[[29-av0,2.1]],16,20.6);cev([au0,av0],[au0,av1],[],21,31);cev([au1,av0],[au1,av1],[[37.4-av0,2.3],[46-av0,2.1]],16,24.6);cev([au1,av0],[au1,av1],[[37.4-av0,2.3]],26,31);cev([au0,av0],[au1,av0],[],16,31);cev([au0,av1],[au1,av1],[],16,31);
  // dönen kule: üç kol, doğu kenarında sahanlık; zemin ve 1. kattan camlı geçitle koridora bağlı
  {const T=.61,hc=3.2,[tu,tv]=[43.4,34],p0=W2(tu,tv),t=D.fr(p0[0],p0[1],ANG+T,0),ct=Math.cos(T),st=Math.sin(T),L2=(u,v)=>[(u-tu)*ct+(v-tv)*st,-(u-tu)*st+(v-tv)*ct],G2=(p,q)=>[tu+p*ct-q*st,tv+p*st+q*ct],BR=[1,1,1,1],top=30.1,z=Z[1],h=4.2;
    t.out(0,(z+17.2)/2-.1,0,hc*2,z-17.2,hc*2,BR);t.out(0,z-.06,0,hc*2,.12,hc*2,BE);for(const a of[-1,1])for(const b of[-1,1])t.out(a*(hc-.14),(z+top)/2,b*(hc-.14),.28,top-z,.28,CLF);for(const y of[z+.15,26.1,top-.1])for(const s of[-1,1]){t.out(0,y,s*hc,hc*2,.28,.16,CLF);t.out(-hc,y,s*0,.16,.28,hc*2,CLF);if(y>top-1||y<23)continue;t.out(hc,y,0,.16,.28,hc*2,CLF)}t.out(hc,top-.1,0,.16,.28,hc*2,CLF);
    for(const s of[-1,1]){t.glass(0,(z+top)/2,s*hc,hc*2-.3,top-z-.3,.014,[1,1,1,0]);for(const q of[-1.1,1.1])t.out(q,(z+top)/2,s*hc,.06,top-z,.08,CLF)}t.glass(-hc,(z+top)/2,0,.014,top-z-.3,hc*2-.3,[1,1,1,0]);for(const s of[-1,1])t.glass(hc,(z+top)/2,s*2.1,.014,top-z-.3,1.8,[1,1,1,0]);
    taper(D.o,p0[0],p0[1],top,top+1.9,hc*2+.8,hc*2+.8,.3,.3,ANG+T,[.55,.57,.58,4]);
    const kn=[[-hc,-hc],[hc,-hc],[hc,hc],[-hc,hc]],sg=(a,b,y)=>seg(G2(...a),G2(...b),y),ty={y0:16.5,y1:31};sg(kn[0],kn[1],ty);sg(kn[2],kn[3],ty);sg(kn[3],kn[0],ty);sg([hc,-hc],[hc,-1.15],ty);sg([hc,1.15],[hc,hc],ty);sg([hc,-1.15],[hc,1.15],{y0:16.5,y1:20.4});
    const m=1.55,N=8;for(const k of[0,1]){const y=z+h*k;if(k){t.out((m+hc)/2,y-.08,0,hc-m,.16,hc*2-.3,BE)}dek([[m,-hc],[hc+.1,-hc],[hc+.1,hc],[m,hc]].map(q=>G2(...q)),y)}
    const y1=z+h/3,y2=z+2*h/3;for(let i=0;i<N;i++){const e=2*m/N,a=(i+1)/N*h/3;t.out(m-(i+.5)*e,z+a-.12,(m+hc)/2,e+.02,.24,hc-m-.15,BE);t.out(-(m+hc)/2,y1+a-.12,m-(i+.5)*e,hc-m-.15,.24,e+.02,BE);t.out(-m+(i+.5)*e,y2+a-.12,-(m+hc)/2,e+.02,.24,hc-m-.15,BE)}t.out(-(m+hc)/2,y1-.08,(m+hc)/2,hc-m,.16,hc-m,BE);t.out(-(m+hc)/2,y2-.08,-(m+hc)/2,hc-m,.16,hc-m,BE);
    const R4=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]].map(q=>G2(...q));dek(R4(-m,m,m,hc),(u,v)=>z+h/3*clamp((m-L2(u,v)[0])/(2*m),0,1));dek(R4(-hc,m,-m,hc),y1);dek(R4(-hc,-m,-m,m),(u,v)=>y1+h/3*clamp((m-L2(u,v)[1])/(2*m),0,1));dek(R4(-hc,-hc,-m,-m),y2);dek(R4(-m,-hc,m,-m),(u,v)=>y2+h/3*clamp((L2(u,v)[0]+m)/(2*m),0,1));
    // ortadaki dolu göbek; üst sahanlıkta boşluğun önü
    t.out(0,(z+27.2)/2,0,m*2,27.2-z,m*2,[.93,.91,.87,2]);for(const[a,b]of[[[-m,-m],[m,-m]],[[m,-m],[m,m]],[[m,m],[-m,m]],[[-m,m],[-m,-m]]])sg(a,b,{y0:16.5,y1:27.4});t.out(m,26.7,(m+hc)/2,.06,1,hc-m,CLF);sg([m,m],[m,hc],{y0:25.9,y1:27.4,low:1});
    // geçit
    const A1=G2(hc,-1.15),B1=G2(hc,1.15),A3=[au1+.15,36.25],B3=[au1+.15,38.55];for(const k of[0,1]){const y=z+h*k,Q=[A1,A3,B3,B1],e=D.fr(OX,OY,ANG,y);dek([G2(hc-.3,-1.15),A3,B3,G2(hc-.3,1.15)],y);D.slab(Q.map(p=>W2(...p)),y,TS,true,[],ANG,D.o);D.slab(Q.map(p=>W2(...p)),y+2.75,[.8,.78,.74,4],false,[],ANG,D.o);D.slab(Q.map(p=>W2(...p)),y+2.95,[.55,.57,.58,4],true,[],ANG,D.o);for(const[a,b]of[[A1,A3],[B3,B1]]){vitrin(D,e,a,b,2.75,[]);const m2=[(a[0]+b[0])/2,(a[1]+b[1])/2];e.out(m2[0],-.25,m2[1],Math.hypot(a[0]-b[0],a[1]-b[1]),.5,.18,CLF,Math.atan2(b[1]-a[1],b[0]-a[0]))}}dek([[au1-.3,36.2],[52.6,36.2],[52.6,38.6],[au1-.3,38.6]],Z[2])}
  D.done();
  // görünürlük: içerideyken yalnız bulunulan kat; dışarıdan yalnız kapısı görünen katlar
  const katGor=(k,uz)=>(x,y,h)=>{if(Math.abs(x-RM.cx)>75||Math.abs(y-RM.cy)>75)return false;const[u,v]=F(x,y);if(h>Z[k]-1.3&&h<Z[k]+HH[k]+1.2&&u>-uz&&u<78+uz&&v>-uz&&v<82+uz)return true;return false};
  rooms.fmanb.gor=katGor(0,0);rooms.fman.gor=katGor(1,26);rooms.fman1.gor=(x,y,h)=>{const[u,v]=F(x,y);return h>Z[2]-1.3&&h<Z[2]+5&&u>0&&u<112&&v>0&&v<92};rooms.fmanust.gor=katGor(3,12);rooms.odit.gor=(x,y,h)=>{const[u,v]=F(x,y);return h>21&&h<30&&u>51.6&&u<78&&v>21&&v<60};RM.gor=(x,y,h)=>{const[u,v]=F(x,y);return u>-4&&u<80&&v>-4&&v<84};RD.gor=(x,y)=>Math.hypot(x-RM.cx,y-RM.cy)<230;
  for(const k of['fmanb','fman','fman1','fmanust','odit','fmanort'])rooms[k].g.traverse(o=>{o.castShadow=false})/* bina zaten gölge düşürür */}

/** çatı terası; Spot yardımcıları spots.js'ten gelir. Kapıları 2. kat koridorlarının ucunda */
const TU=26,TV=19.2;
/** çatıdaki bacalar terasa denk gelmesin (buildings.js) */
export const terasta=(P,x,y)=>{const[u,v]=F(x,y);return u<TV+3&&v>78.4-TU-3};
export function buildTeras(E,rooms,S,bench){const a=W2(0,78.4),ang=ANG-Math.PI/2,h=31.34,f=S.fr(a[0],a[1],ang,h),{C,col,ground}=E,lim={y0:h-.6,y1:h+3},W=[[.42,.28,.17,FL],[.46,.31,.19,FL],[.39,.26,.16,FL]],GRI=[.80,.78,.73,2],BLK=[.035,.035,.04,FL];
  // döşeme korkuluk duvarının üstüyle aynı hizada: kenarlar açık kalır
  const n=32,g=TV/n;for(let i=0;i<n;i++)f.box(TU/2,-.05,(i+.5)*g,TU,.10,g-.025,W[(i*7)%3]);f.box(TU/2,-.16,TV/2,TU,.10,TV,BLK);f.box(TU+.03,-.55,TV/2,.08,1.1,TV,GRI);f.box(TU/2,-.55,TV+.03,TU,1.1,.08,GRI);
  // kapı önündeki iki küçük köprü
  f.box(TU+.6,-.05,12.2,1.3,.10,2.2,W[1]);f.box(12.7,-.05,TV+.65,2.4,.10,1.4,W[1]);
  const q=[f.at(0,0),f.at(TU,0),f.at(TU,TV),f.at(0,TV)],xs=q.map(p=>p[0]),ys=q.map(p=>p[1]);ground.decks.push({b:[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)],in:(x,y)=>{const[u,v]=F(x,y);return u>=0&&u<=TV&&v<=78.4&&v>=78.4-TU},y:()=>h});
  const seg=(p,r)=>{const A=f.at(...p),B=f.at(...r);col.seg(A[0],-A[1],B[0],-B[1],{...lim,low:1})};for(const[p,r]of[[[.55,.1],[TU-.1,.1]],[[TU-.1,.1],[TU-.1,11.2]],[[TU-.1,11.2],[TU+1.2,11.2]],[[TU-.1,13.2],[TU+1.2,13.2]],[[TU-.1,13.2],[TU-.1,TV-.1]],[[TU-.1,TV-.1],[13.85,TV-.1]],[[13.85,TV-.1],[13.85,TV+1.3]],[[11.55,TV-.1],[11.55,TV+1.3]],[[11.55,TV-.1],[.55,TV-.1]],[[.55,TV-.1],[.55,.1]]])seg(p,r);
  // bank ve iki arkadaş: yüzleri göle
  const L=ground.lakes.filter(l=>l.big).map(l=>{const m=l.P.reduce((o,p)=>[o[0]+p[0]/l.P.length,o[1]-p[1]/l.P.length],[0,0]);return[m,Math.hypot(m[0]-a[0],m[1]-a[1])]}).sort((p,r)=>p[1]-r[1])[0][0],B=f.at(2.3,1.9),w=Math.atan2(L[1]-B[1],L[0]-B[0]),b=bench(S,B[0],B[1],w,{h});col.circle(B[0],-B[1],.75,undefined,lim);
  for(const[v,da,an]of[[-.40,.32,A.SITCUP],[.40,-.32,A.SIT]]){const p=b.at(.02,v);C.add(p[0],p[1],w+da,{an,h:h+.05,fixed:1})}
  // iç kenarda alçak saksılar, akşam yanan yer lambaları
  for(const u of[4.5,17.5,21.5]){f.box(u,.25,TV-.7,2.6,.5,.7,GRI);for(let i=0;i<9;i++)f.box(u-1.1+i*.275,.62+.10*Math.sin(i*2.3),TV-.7+.12*Math.sin(i*4.1),.26,.36,.40,[.10+.03*(i%3),.26+.04*(i%2),.09,FL],i);seg([u-1.3,TV-1.05],[u+1.3,TV-1.05])}for(let i=0;i<6;i++)for(const v of[.35,TV-.25])f.lit(2.5+i*4.2,.02,v,.22,.03,.10,[1,.78,.42,4])}
