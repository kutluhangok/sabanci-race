// Yaya: arabadan inince yürüme, koşma, zıplama, hareketler ve kamera
import {clamp,lerp,U} from '../core.js';
import {A,FL,HELD} from '../world/people.js';import {oku,giydir,HAZIR} from './karakter.js';import {HAREKET,DANS,ALCAK,ISIRSN,adimHiz} from './anim.js';
import './binek-durus.js';import {BASAMAK,TUR,kadans,sur} from './binek.js';
import {D0} from '../world/ic/uc-yemekhane.js';
/** akış modunda türe göre dönüşümlü hareketler */
export const FLOW={studyo:[A.HIPHOP,A.DANCE,A.HIPHOP],hiphop:[A.HIPHOP,A.BOUNCE,A.HIPHOP,A.DANCE],party:[A.DANCE,A.SWAY,A.HANDS,A.SWAY],tiesto:[A.BOUNCE,A.HANDS,A.DANCE,A.HANDS],gunduz:[A.SWAY,A.DANCE,A.BOUNCE],caz:[A.SWAY,A.DANCE],muzikus:[A.SWAY],klasik:[A.SWAY],baile:[A.DANCE,A.HIPHOP,A.BOUNCE],house:[A.SWAY,A.BOUNCE,A.DANCE],any:[A.BOUNCE,A.SWAY,A.BOUNCE,A.HANDS]};
const TAU=Math.PI*2,wrap=a=>a-TAU*Math.round(a/TAU),O={};
/** elde yenip içilenler: kaç lokmada biter */
const LOKMA=k=>k===FL.CUP?6:k===FL.CAN||k===FL.BURGER||k===FL.PIZZA?5:k&(FL.SAND|FL.SIMIT)?4:0;
/** oyuncu görünüşleri (sıra numarasına göre) */
const NO=FL.SKIRT|FL.BAG|FL.PUFF|FL.CUP|FL.STRIPE|FL.CHAIN|FL.LONG|FL.BUN;
export const avatar=(crowd,i)=>giyin(crowd.avatar({no:NO}),i);
/** kişiye oyuncunun karakterini giydir; t karakter metni, yoksa sırasına göre hazır görünüm */
export function giyin(p,i,t){giydir(p,oku(t)||HAZIR[Math.max(0,i|0)%4]);p.b0=p.f;return p}
export class Walker{
  constructor(w){this.w=w;this.p=avatar(w.crowd,0);this.on=false;this.first=false;this.x=this.z=this.y=0;this.yaw=0;this.pitch=.12;this.a=0;this.vx=this.vz=this.vy=0;this.dist=3.1;this.ph=0;this.em=0;this.look=9;this.item=null;this.base=this.p.f}
  get speed(){return Math.hypot(this.vx,this.vz)}
  look2(i,t){giyin(this.p,i,t);this.base=this.p.f}
  /** eline al: k eşya biti, n adı; act: oynanacak hareket ve süresi */
  give(n,k,sec=55,kal=LOKMA(k)){this.item={n,k,t:sec,kal};this.em=0;this.hep=false;this.isT=9}
  /** bir lokma ya da yudum; hep: bitene kadar sürdür */
  isir(hep){const q=this.item;if(!this.on||!q||!(q.kal>0)||this.cep||this.speed>3.1||this.air||this.pl)return false;if(hep)this.hep=true;if(this.isT<ISIRSN+.1)return false;this.em=0;this.isT=0;this.isN=(this.isN|0)+1;return true}
  /** yiyecek içecek etkisi: koşu çarpanı ve süresi; güçlü olan kalır */
  hiz(k,sec,ek){if(!(this.hzT>0)||k>=this.hz){this.hzT=ek&&this.hzT>0&&k===this.hz?Math.min(ek,this.hzT+sec):sec;this.hz=k}}
  play(an,sec,a){this.pl={an,t:sec};if(a!==undefined)this.a=a;this.vx=this.vz=0;this.em=0}
  /** müziğin akışına gir: k tür anahtarı; yürüyünce biter */
  flow(k){this.fl=k?{sb:k==='studyo',L:FLOW[k]||FLOW.any,b:Math.floor(U.uBeat.value/8)}:null;this.pl=null;this.em=0;this.vx=this.vz=0;this.look=9}
  /** aracın yanında boş yer bul; yoksa false */
  exit(car){const c=Math.cos(car.psi),s=Math.sin(car.psi),col=this.w.col,G=this.w.ground;let best=null;for(const[u,v]of[[.25,-1.5],[.25,1.5],[-2.9,0],[2.9,0]]){const q={x:car.x+c*u-s*v,z:car.z+s*u+c*v,y:car.y},x0=q.x,z0=q.z;col.walk(q);this.w.rooms.walk(q);const d=Math.hypot(q.x-x0,q.z-z0),y=G.foot(q.x,q.z,car.y+.3,O);if(col.ray(car.x,car.z,q.x,q.z,car.y+.5)<1||Math.abs(y-car.y)>.9)continue;if(!best||d<best.d-.15)best={d,x:q.x,z:q.z,y}}
    if(!best)return false;Object.assign(this,{on:true,x:best.x,z:best.z,y:best.y,vx:0,vz:0,vy:0,a:Math.atan2(best.z-car.z,best.x-car.x),yaw:car.psi,pitch:.12,em:0,look:9,cy:undefined,d:undefined,air:0});this.put();return true}
  /** bisiklet ya da kaykay (game/binek.js): b {tur,x,z,y,a,v}; inince bindiği araç durduğu yerde kalır */
  bin(b){this.bk=b;b.v=0;b.r=0;b.it=b.gaz=false;Object.assign(this,{x:b.x,z:b.z,a:b.a,yaw:b.a,vx:0,vz:0,em:0,item:null,look:9});this.pl=this.fl=null;this.hep=false;this.put()}
  inBin(){const b=this.bk;if(!b)return;this.bk=null;b.v=0;b.it=b.gaz=false;this.vx=this.vz=0;const c=Math.cos(b.a),s=Math.sin(b.a),q={x:this.x+s*.55,z:this.z-c*.55,y:this.y};this.w.col.walk(q);if(!this.w.rooms.at(q.x,-q.z,this.y)&&this.w.col.ray(this.x,this.z,q.x,q.z,this.y+.5)>=1&&Math.abs(this.w.ground.foot(q.x,q.z,this.y,O)-this.y)<.5){this.x=q.x;this.z=q.z}this.put()}
  /** sürerken hız ve yön: yürüyüşün hız hesabının yerine geçer */
  binHiz(dt,k){const b=this.bk,G=this.w.ground,c=Math.cos(b.a),s=Math.sin(b.a),g=(G.foot(this.x+c*.6,this.z+s*.6,this.y,O)-G.foot(this.x-c*.6,this.z-s*.6,this.y,O))/1.2;G.foot(this.x,this.z,this.y,O);sur(b,k,O.m,this.air?0:Math.abs(g)>.4?0:g,dt);b.a=wrap(b.a);this.a=b.a;this.vx=Math.cos(b.a)*b.v;this.vz=Math.sin(b.a)*b.v;if(this.look>1.4)this.yaw=wrap(this.yaw+wrap(this.a-this.yaw)*(1-Math.exp(-dt*2.6)));if(b.tur==='bisiklet'&&b.gaz)this.ph+=dt*2*kadans(b.v);b.don=(b.don||0)+b.v*dt/.33}
  leave(){this.inBin();this.on=false;if(this.ride){this.ride.on=false;this.ride=null}this.pl=null;this.fl=null;this.p.hide=true;this.w.crowd.dirty=true}
  turn(dx,dy){this.yaw=wrap(this.yaw+dx);this.pitch=clamp(this.pitch+dy,-1.05,1.15);this.look=0}
  emote(i){if(!this.on||this.bk||this.air||this.pl)return;const h=HAREKET[i-1];if(!h||this.em===i&&!h[2]){this.em=0;return}this.em=i;this.emT=h[2]||1e9;this.hs=(this.hs|0)+1;this.fl=null;this.hep=false;if(h[3])this.vx=this.vz=0;if(h[1]==='salla'||i>=DANS)this.w.crowd.tepki(h[1]==='salla'?0:1,this.x,this.z,9,this.y)}
  /** k: {f,s: ileri/yan -1..1, run, jump, turn}; cars: engel olacak araçlar */
  step(dt,k,cars,snd){if(this.ride)return;const n=Math.ceil(dt/.017);for(let i=0;i<n;i++)this.sub(dt/n,k,cars,snd);this.put()}
  sub(dt,k,cars,snd){const{col,rooms,ground:G,crowd}=this.w;this.look+=dt;if(this.hzT>0)this.hzT-=dt;if(k.turn)this.turn(k.turn*dt*2.1,0);
    const bk=this.bk;if(bk){k={...k,jump:false};this.binHiz(dt,k)}
    let f=bk?0:k.f,s=bk?0:k.s;const m=Math.hypot(f,s);if(m>1){f/=m;s/=m}const c=Math.cos(this.yaw),q=Math.sin(this.yaw),sp=k.run?5.6*(this.hzT>0?this.hz:1):2.0,tx=(c*f-q*s)*sp,tz=(q*f+c*s)*sp;if(this.em&&(this.emT-=dt)<=0)this.em=0;this.isT=(this.isT??9)+dt;if(this.hep&&this.isT>ISIRSN+.35)this.isir();if(this.item?.kal>0&&this.isT>=.52&&this.isT-dt<.52){this.item.kal--;this.lokma?.(this.item,LOKMA(this.item.k));if(!this.item.kal){this.bit=.75;this.hep=false}}if(this.bit>0&&(this.bit-=dt)<=0&&this.item&&this.item.kal===0)this.item=null;if(m>.1){if(this.em&&HAREKET[this.em-1][3])this.em=0;this.pl=null;this.fl=null;if(this.item?.k===FL.PAD)this.item=null}if(this.pl&&(this.pl.t-=dt)<=0)this.pl=null;if(this.item&&!LOKMA(this.item.k)&&(this.item.t-=dt)<=0){this.done?.(this.item);this.item=null}
    const g=1-Math.exp(-dt*(this.air?2.2:11));if(!bk){this.vx+=(tx-this.vx)*g;this.vz+=(tz-this.vz)*g}const v=this.speed;
    if(m>.1){const d=wrap(Math.atan2(tz,tx)-this.a);this.a=wrap(this.a+d*(1-Math.exp(-dt*11)));if(this.look>1.4&&f>=0)this.yaw=wrap(this.yaw+wrap(this.a-this.yaw)*(1-Math.exp(-dt*.9)))}
    const x0=this.x,z0=this.z;this.x+=this.vx*dt;this.z+=this.vz*dt;
    if(this.pl&&(this.pl.an===A.LIE||this.pl.an===A.SIT)&&this.speed<.3){this.x=x0;this.z=z0;return}
    // araçlar
    for(const p of cars){const dx=this.x-p.x,dz=this.z-p.z;if(dx*dx+dz*dz>16||Math.abs(this.y-p.y)>1.7)continue;const C=Math.cos(p.psi),S=Math.sin(p.psi),a=dx*C+dz*S,b=-dx*S+dz*C,L=2.28,W=1.18;if(Math.abs(a)<L&&Math.abs(b)<W){const ex=L-Math.abs(a),ey=W-Math.abs(b);let nx,nz;if(ey<ex){const t=Math.sign(b)||1;nx=-S*t;nz=C*t;this.x+=nx*ey;this.z+=nz*ey}else{const t=Math.sign(a)||1;nx=C*t;nz=S*t;this.x+=nx*ex;this.z+=nz*ex}
        const r=(p.wvx-this.vx)*nx+(p.wvz-this.vz)*nz;if(p.speed>2.5&&r>0){this.vx+=nx*r*.9+p.wvx*.35;this.vz+=nz*r*.9+p.wvz*.35;const l=this.speed;if(l>9){this.vx*=9/l;this.vz*=9/l}this.vy=Math.min(4,1+r*.3);this.air=1;this.y+=.03;snd?.hit(.35)}}}
    rooms.walk(this);crowd.push(this);col.walk(this);
    if(bk&&rooms.at(this.x,-this.z,this.y)&&!rooms.at(x0,-z0,this.y)){this.x=x0;this.z=z0;bk.v=0;this.engel?.('oda')}
    let h=G.foot(this.x,this.z,this.y,O);if(h>this.y+(bk?BASAMAK:.66)){this.x=x0;this.z=z0;this.vx*=.2;this.vz*=.2;h=G.foot(x0,z0,this.y,O);if(bk){if(bk.v>1)snd?.hit(.12);bk.v=0;this.engel?.('basamak')}}this.m=O.m;
    // duvara sürten ya da çarpan binek gerçekten aldığı yol kadar hızlıdır
    if(bk&&v>.3){const d=((this.x-x0)*this.vx+(this.z-z0)*this.vz)/v/dt;if(d<v*.9){if(v-d>3)snd?.hit(Math.min(.35,v*.04));bk.v=Math.max(0,d)}}
    if(k.jump&&!this.air&&!this.pl){this.vy=4.3;this.air=1;this.y+=.02;this.em=0}
    if(this.air||this.y>h+.34){this.air=1;this.vy-=11.5*dt;this.y+=this.vy*dt;if(this.y<=h&&this.vy<=0){this.y=h;this.air=0;if(this.vy<-3)snd?.foot(this.m,1);this.vy=0}}else{this.y+=(h-this.y)*(1-Math.exp(-dt*18));this.vy=0}
    if(!bk&&!this.air&&v>.5){const o=this.ph;this.ph+=dt*2*adimHiz(v);if((this.ph|0)!==(o|0))snd?.foot(G.foot&&O.m,v>3?.8:.45)}}
  put(){if(this.ride)return;const p=this.p,v=this.speed,h=this.em?HAREKET[this.em-1]:null;p.x=p.hx=this.x;p.z=p.hz=this.z;p.y=this.y+(this.pl?.an===A.LIE?.66:this.bk?TUR[this.bk.tur].y:0);p.a=p.ca=-this.a;
    const b=this.bk;if(b)Object.assign(b,{x:this.x,z:this.z,y:this.y});
    p.an=b?b.tur==='bisiklet'?A.BISIKLET:b.it&&!this.cep?A.ITIS:A.KAYKAY:this.air&&this.vy>-6?A.JUMP:v>3.1?A.RUN:v>.35?A.WALK:this.foto===2&&!this.pl?A.SELFIE:this.cep&&!this.pl?A.PHONE:this.pl?this.pl.an:this.fl?this.fl.L[Math.abs(Math.floor(U.uBeat.value/8)-this.fl.b)%this.fl.L.length]:h?h[4]:this.item?this.item.k===FL.PAD?A.PLAY:this.item.k===FL.BAGP?A.IDLE:A.DRINK:A.IDLE;
    // anim.js'in okudukları: hız, adım, hareket, telefon, lokma, bakış
    p.hiz=v;p.adim=this.ph/2;p.hr=this.pl||this.cep||this.foto===2||this.air?0:this.em;p.hs=this.hs|0;p.tel=!!this.cep&&!this.pl&&this.foto!==2;p.isir=this.isN|0;const L=LOKMA(this.item?.k);p.kal=L?this.item.kal/L:undefined;p.bak=[-this.yaw,this.pitch];
    p.f=(this.base&~HELD)|(this.cep||h&&h[3]?0:this.item?.k||0);p.ind=!!this.w.rooms?.at(this.x,-this.z,this.y);p.hide=!this.on||this.first&&this.foto!==2||this.foto===1||this.pl?.an===A.SIT;this.w.crowd.dirty=true}
  camera(cam,dt){if(this.ride){this.ride.camera(cam,dt,this);return}const{col,rooms,ground:G}=this.w,cp=Math.cos(this.pitch),sn=Math.sin(this.pitch),fx=Math.cos(this.yaw),fz=Math.sin(this.yaw),R=rooms.at(this.x,-this.z,this.y);this.cy=this.cy===undefined||Math.abs(this.cy-this.y)>2?this.y:lerp(this.cy,this.y,1-Math.exp(-dt*14));
    const st=this.em?ALCAK[HAREKET[this.em-1][1]]||0:this.pl?.an===A.SIT?-.42:this.pl?.an===A.LIE?-.55:0,sit=this.sit=lerp(this.sit??st,st,1-Math.exp(-dt*6));if(this.fl&&!this.fl.sb&&this.look>1.2)this.yaw=wrap(this.yaw+dt*.2);if(this.first||this.pl?.an===A.SIT){const b=this.speed>.4&&!this.air?Math.sin(this.ph*Math.PI*2)*.018:0;cam.position.set(this.x+fx*.09,this.cy+1.62+sit+b,this.z+fz*.09);cam.lookAt(cam.position.x+fx*cp,cam.position.y-sn,cam.position.z+fz*cp);cam.fov=72}
    else{const hx=this.x-fz*.32,hz=this.z+fx*.32,k0=col.ray(this.x,this.z,hx,hz,this.y+.9),px=lerp(this.x,hx,k0*.8),pz=lerp(this.z,hz,k0*.8),want=(R?2.5:this.bk?3.9:3.2)*(this.speed>3?1.12:1),bx=px-fx*cp*(want+.3),bz=pz-fz*cp*(want+.3),t=col.ray(px,pz,bx,bz,this.y+1.4),d=Math.max(.55,Math.min(want,(want+.3)*t-.3));this.d=this.d===undefined||d<this.d?d:lerp(this.d,d,1-Math.exp(-dt*4));
      let x=px-fx*cp*this.d,z=pz-fz*cp*this.d,y=this.cy+1.58+sit+sn*this.d;if(R&&R.shop){const l=(R.lv||[]).filter(q=>this.cy-R.y>q-.9).pop()||0;y=Math.min(y,R.yk&&this.cy-R.y>.4?this.cy+2.3/* merdivende */:R.y+l+(l?2.45:R.H-.2))}else if(R)y=Math.min(y,this.cy+(R.id==='dine'&&this.cy<R.y+1&&Math.hypot(x-D0[0],-z-D0[1])>15?2.35:3.3));y=Math.max(y,(R?this.cy:G.foot(x,z,this.cy,O))+.22);cam.position.set(x,y,z);cam.lookAt(px+fx*3,this.cy+1.50+sit-sn*3/Math.max(cp,.3),pz+fz*3);const b=U.uBeat.value;cam.fov=62-(this.fl?2.2*Math.exp(-(b-Math.floor(b))*4):0)}
    cam.updateProjectionMatrix()}
}
