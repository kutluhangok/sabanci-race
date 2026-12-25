// Park etmiş araçlar: çarpılınca ya da itilince yerinden oynar. Duranların maliyeti yoktur; fizik yalnız oynayanlar için çalışır.
// Uyanan araç iki sabit daireyi bırakıp gerçek bir Car olur (el freni çekili), durunca yeni yerinde yeniden sabitlenir.
import * as THREE from 'three';
import {Car} from './physics.js';
import {hasarKur,hasarSoguma,hasarTop} from './hasar.js';
const KG={hatch:1180,sedan:1390,suv:1720,super:1480,coupe:1390},EN=10; // EN: aynı anda en çok kaç araç oynar
/** üstünde insan, müzik ya da ışık duran araçlar yerinden oynamaz */
const SABIT=new Set(['party','duster']);
const E=new THREE.Euler(0,0,0,'YZX'),Q=new THREE.Quaternion(),P=new THREE.Vector3(),BIR=new THREE.Vector3(1,1,1),UZ=[1.05,-1.05],O={};
export class Park{
  /** L: {kind,m,x,z,psi}; ciz: örnekleri çizen (model.js parkedCars) */
  constructor(col,G,L,ciz){this.col=col;this.G=G;this.L=L;this.ciz=ciz;this.A=[];this.H=[];this.hasar=true;this.uyandi=null;this.durdu=null;this.yer=0; // yer: kaç kez bir araç yeni yerine oturdu (hazır gölge haritası için)
   
    L.forEach((l,i)=>{l.i=i;l.m0=l.m.clone();l.ilk=[l.x,l.z,l.psi];this.daire(l)});
    col.onPark=(l,car)=>!!car.step&&this.uyandir(l,car)}
  daire(l){const c=Math.cos(l.psi),s=Math.sin(l.psi);l.o=UZ.map(o=>this.col.circle(l.x+c*o,l.z+s*o,.86,undefined,SABIT.has(l.kind)?undefined:{park:l}))}
  bosalt(l){for(const o of l.o||[])this.col.sil(o);l.o=null}
  uyandir(l,car){if(l.p)return true;const h=this.H.indexOf(l);if(h>=0)this.H.splice(h,1);if(this.A.length>=EN)return false;this.bosalt(l);
    const p=l.p=new Car(l.sp??={m:KG[l.kind]||1300,hp:0,tq:0,mu:.92,front:.57,drag:.42,red:6000,gears:[3.4],fd:3.8,bal:0},this.G);p.place(l.x,l.z,l.psi);p.in.hb=1;p.itil=.12;p.park=l;l.t=0;if(this.hasar)hasarKur(p);if(l.has)p.has?.set(l.has);
    this.A.push(l);this.uyandi?.(p,car);return true}
  /** fizik adımı (240 Hz) */
  adim(dt){for(const l of this.A){const p=l.p;p.step(dt);this.col.resolve(p);hasarSoguma(p,dt)}}
  /** her karede bir: çizimi güncelle, duranı sabitle */
  kare(dt){for(let i=this.H.length-1;i>=0;i--)this.kay(this.H[i],dt);for(let i=this.A.length-1;i>=0;i--){const l=this.A[i],p=l.p;this.yaz(l,p);l.t=p.speed<.06&&Math.abs(p.r)<.05&&!p.itil&&!p.air?l.t+dt:0;if(l.t>.5)this.yatir(l)}}
  yaz(l,p){l.x=p.x;l.z=p.z;l.psi=p.psi;if(p.has&&hasarTop(p.has)>.01)l.has=p.has;E.set(-Math.atan(p.gr),-p.psi,Math.atan(p.gp));l.m.compose(P.set(p.x,p.y,p.z),Q.setFromEuler(E),BIR);this.ciz?.tazele(l)}
  yatir(l){const i=this.A.indexOf(l);if(i>=0)this.A.splice(i,1);const p=l.p;l.p=null;l.oynadi=1;this.yer++;this.daire(l);if(p)this.durdu?.(l)}
  /** arkadaşın ittiği araç: verilen yere yumuşakça kayar. Aracı biz oynatıyorsak bizimki geçerlidir */
  koy(i,x,z,psi){const l=this.L[i];if(!l||l.p||SABIT.has(l.kind)||![x,z,psi].every(Number.isFinite))return;l.hd=[x,z,psi];l.oynadi=1;if(!this.H.includes(l)){this.H.push(l);this.bosalt(l)}}
  kay(l,dt){const h=l.hd,k=1-Math.exp(-dt*9),d=Math.hypot(h[0]-l.x,h[1]-l.z),a=Math.atan2(Math.sin(h[2]-l.psi),Math.cos(h[2]-l.psi)),son=d<.02&&Math.abs(a)<.01||d>30,q=son?1:k;l.x+=(h[0]-l.x)*q;l.z+=(h[1]-l.z)*q;l.psi+=a*q;
    const c=Math.cos(l.psi),s=Math.sin(l.psi),y=(u,v)=>this.G.surface(l.x+c*u-s*v,l.z+s*u+c*v,-1,O).y,f=(y(1.3,-.8)+y(1.3,.8))/2,r=(y(-1.3,-.8)+y(-1.3,.8))/2;E.set(-Math.atan((y(0,.8)-y(0,-.8))/1.6),-l.psi,Math.atan((f-r)/2.6));l.m.compose(P.set(l.x,(f+r)/2,l.z),Q.setFromEuler(E),BIR);this.ciz?.tazele(l);
    if(son){this.yer++;this.H.splice(this.H.indexOf(l),1);this.daire(l)}}
  /** ağa gidecek satır: sıra, x, z, yön */
  satir=l=>[l.i,Math.round(l.x*100)/100,Math.round(l.z*100)/100,Math.round(l.psi*1000)/1000];
  /** yeni oyun: herkes ilk yerine */
  sifirla(){for(const l of this.L){if(!l.p&&!l.oynadi&&!l.has)continue;if(l.p){this.A.splice(this.A.indexOf(l),1);l.p=null}else this.bosalt(l);const h=this.H.indexOf(l);if(h>=0)this.H.splice(h,1);if(l.oynadi)this.yer++;l.oynadi=0;l.has=null;[l.x,l.z,l.psi]=l.ilk;l.m.copy(l.m0);this.daire(l);this.ciz?.tazele(l)}}
}
