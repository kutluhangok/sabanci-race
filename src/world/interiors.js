// İçine girilen binalar. Her mekân ic/ içinde kendi dosyasındadır ve iki işlev verir:
//   plan(m,G,T)       binalar çizilmeden önce: zemin, kapı boşluğu, araziden oyulacak yer
//   insa(E,rooms,K)   iç malzeme, mobilya, kişiler; K ortak eşyalardır (ic/esya.js)
// Yeni mekân: ic/ içine dosya, buradaki iki listeye birer ad.
import {U,lerp,clamp,inPoly} from '../core.js';
import {clean,convex} from './buildings.js';
import {esyalar} from './ic/esya.js';
import * as bilgi from './ic/bilgi-merkezi.js';
import * as yemekhane from './ic/uc-yemekhane.js';
import * as starbucks from './ic/uc-starbucks.js';
import * as kucukev from './ic/uc-kucukev.js';
import * as piazza from './ic/piazza.js';
import * as kopuklu from './ic/kopuklu.js';
import * as subway from './ic/subway.js';
import * as pizza from './ic/pizza-bulls.js';
import * as fasshane from './ic/fasshane.js';
import * as spor from './ic/spor-merkezi.js';
import * as gosteri from './ic/gosteri-merkezi.js';
import * as tekel from './ic/su-tekel.js';
import * as ucKuzey from './ic/uc-kuzey.js';
import * as susam from './ic/susam.js';
import * as b2 from './ic/b2-yurdu.js';
import * as fens from './ic/fens.js';
import * as fassIci from './ic/fass-ici.js';
import * as mcdonalds from './ic/mcdonalds.js';
import * as gurme from './ic/akademi-gurme.js';
import * as medline from './ic/medline.js';
import * as muzikus from './ic/hangar-muzikus.js';
import * as dans from './ic/hangar-dans.js';
import * as birlik from './ic/uc-ogrenci-birligi.js';
import * as fman from './ic/fman.js';

/** plan sırası: üst üste binen zeminlerde sonra gelen öne geçer */
const PLAN=[bilgi,yemekhane,starbucks,kucukev,piazza,kopuklu,subway,pizza,fasshane,spor,gosteri,tekel,ucKuzey,susam,b2,fens,mcdonalds,gurme,medline,muzikus,dans,birlik,fman,fassIci];
/** inşa sırası: mekânlar tek rastgele diziyi paylaşır, sıra değişirse sonrakilerin insanları ve eşyaları da değişir. Yeni mekânı sona ekle */
const INSA=[bilgi,yemekhane,gosteri,spor,starbucks,kucukev,piazza,kopuklu,subway,pizza,fasshane,tekel,ucKuzey,susam,mcdonalds,gurme,medline,muzikus,dans,birlik,fman,fens,b2,fassIci];

/** Binalar çizilmeden önce: odaların zemini, kapı boşlukları, araziden oyulacak yerler */
export function planRooms(m,G){
  const sf=(x,y)=>G.surface(x,-y,0,{}).y,B=(n,s)=>m.buildings.find(b=>n?b.n===n:b.s===s),Z=[],holes=[],cuts=[],rooms={};
  const out=(e,t,v)=>e.at(t,-v),near=(s,x,y)=>m.buildings.find(b=>b.s===s&&b.o.some(p=>Math.hypot(p[0]-x,p[1]-y)<2));
  const door=(R,e,t,w,h,{ramp=3.2,main=0}={})=>{const c=e.at(t),d={e,t,w,h,c,n:e.n,u:e.u,ramp};(R.doors??=[]).push(d);if(main)R.y=sf(...out(e,t,1.2))+.03;return d};
  const cut=(R,e,t0,t1,h,z0=-.6,dep=1.5)=>cuts.push({P:[e.at(t0,-1.35),e.at(t1,-1.35),e.at(t1,dep),e.at(t0,dep)],y0:R.y+z0,y1:R.y+h});
  const fin=(id,R)=>{rooms[id]=R;R.id=id;const xs=R.P.map(p=>p[0]),ys=R.P.map(p=>p[1]);R.cx=(Math.min(...xs)+Math.max(...xs))/2;R.cy=(Math.min(...ys)+Math.max(...ys))/2;R.R=Math.max(...R.P.map(p=>Math.hypot(p[0]-R.cx,p[1]-R.cy)));
    const fy=R.fy||(()=>R.y);Z.unshift({P:R.P,y:fy,room:R});for(const c of R.holes||convex(clean(R.P)))holes.push({P:c,y0:-1e3,y1:1e3});
    for(const d of R.doors){const g=sf(...d.e.at(d.t,-d.ramp)),q=[d.e.at(d.t-d.w/2,-d.ramp),d.e.at(d.t+d.w/2,-d.ramp),d.e.at(d.t+d.w/2,1.4),d.e.at(d.t-d.w/2,1.4)];d.g=g;d.P=q;d.y=(x,y)=>{const v=(x-d.c[0])*d.n[0]+(y-d.c[1])*d.n[1];return lerp(R.y,g,clamp((v-.15)/(d.ramp-.15),0,1))};Z.push({P:q,y:d.y});holes.push({P:q,y0:-1e3,y1:1e3})}return R};
  const T={B,near,sf,door,cut,fin,Z,holes,cuts,rooms};for(const q of PLAN)q.plan(m,G,T);
  G.setZones(Z);
  // engel çizgilerinde kapı boşlukları
  const segs=S=>S.flatMap(([a,b,c,d])=>{let L=[[0,1]];const cu=rooms.dine.solid&&!rooms.dine.yeni?[{P:[[90,-10.4],[106,-10.4],[106,-5],[90,-5]]}]:[];for(const R of Object.values(rooms))for(const q of R.doors){const h=q.w/2-.05;cu.push({P:[q.e.at(q.t-h,-1.3),q.e.at(q.t+h,-1.3),q.e.at(q.t+h,1.6),q.e.at(q.t-h,1.6)]})}
    for(const q of cu){if(Math.hypot(q.P[0][0]-a,-q.P[0][1]-b)>120&&Math.hypot(q.P[0][0]-c,-q.P[0][1]-d)>120)continue;let t0=0,t1=1;for(let i=0;i<4;i++){const p=q.P[i],n=q.P[(i+1)%4],f=(x,z)=>(n[0]-p[0])*(-z-p[1])-(n[1]-p[1])*(x-p[0]),A=f(a,b),C=f(c,d);if(A<0&&C<0){t0=1;t1=0;break}if(A<0)t0=Math.max(t0,A/(A-C));else if(C<0)t1=Math.min(t1,A/(A-C))}if(t0>=t1)continue;L=L.flatMap(([x,y])=>t1<=x||t0>=y?[[x,y]]:[[x,t0],[t1,y]].filter(k=>k[1]-k[0]>.002))}
    return L.map(([x,y])=>[a+(c-a)*x,b+(d-b)*x,a+(c-a)*y,b+(d-b)*y])});
  return{rooms,cuts,holes,segs}}

export function buildInteriors(E,plan){ // E: {scene,mats,col,C,ground,sounds}
  const{rooms}=plan,{C}=E,K=esyalar(E,rooms);for(const q of INSA)q.insa(E,rooms,K);
  const list=Object.values(rooms); // FMAN katlarını inşada ekler

  // --- çalışma zamanı
  const near=(R,x,y,h)=>R.gor?R.gor(x,y,h):Math.hypot(x-R.cx,y-R.cy)<R.R+R.D;
  return{rooms:list,plan,
    /** kişinin/aracın içinde bulunduğu oda; h (ayak yüksekliği) çok katlı binada katı seçer */
    at(x,y,h){for(const R of list)if(R.icinde?Math.abs(x-R.cx)<60&&Math.abs(y-R.cy)<60&&R.icinde(x,y,h):Math.abs(x-R.cx)<R.R&&Math.abs(y-R.cy)<R.R&&inPoly(x,y,R.P))return R;return null},
    walk(p){for(const R of list)if(R.loose&&R.on)R.loose.walk(p)},
    reset(){for(const R of list)R.loose?.reset()},
    update(dt,cam,cars){let h=0;for(const R of list){const on=near(R,cam.x,-cam.z,cam.y);if(on!==R.on){R.on=on;R.g.visible=on;if(R.dark)R.dark.visible=!on;C.last=null}if(R.loose&&dt&&cars.length)h+=R.loose.step(dt,cars)}E.dark.color.setHex(U.uLit.value>.5?0x6b4a26:0x1a1915);return h}};
}
