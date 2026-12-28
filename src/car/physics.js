// Yarı simülasyon araç fiziği: 4 lastik, yük transferi, birleşik kayma, vites kutusu
import {clamp,lerp,smooth} from '../core.js';
import {darbe} from './hasar.js';
const G=9.81;
/** hava: yolun tutuşu (1 kuru). Yağmur src/world/hava.js içinden değiştirir */
export const HAVA={mu:1};
export const SPECS={
  sahmeran:{name:'Şahmeran',desc:'Dengeli ve güçlü. Galerinin en üst rafı.',color:0xa50d12,m:1390,hp:395,tq:470,mu:1.17,front:.52,drag:.40,red:7400,gears:[3.35,2.25,1.66,1.29,1.03,.84],fd:3.55,bal:0},
  poyraz:{name:'Poyraz',desc:'Düzlükte çok hızlı, virajda ağır.',color:0x0b3f9c,m:1510,hp:470,tq:590,mu:1.15,front:.54,drag:.37,red:6900,gears:[3.1,2.1,1.56,1.21,.97,.79],fd:3.45,bal:-.02},
  karaca:{name:'Karaca',desc:'Hafif ve çevik. Virajda kazanır.',color:0xd98a00,m:1230,hp:335,tq:390,mu:1.215,front:.50,drag:.42,red:8200,gears:[3.5,2.4,1.8,1.42,1.15,.95],fd:3.75,bal:.015},
  // kampüste görülen günlük araçlar: ölçüler ve güçler fabrika verilerine yakın tutuldu, oyundaki güç bunun PAY katıdır. on: önden çekişli
  p308:{kind:'p308',on:1,name:'Peugeot 308 GT',yr:2023,desc:'2023 · zeytin yeşili · hatchback',color:0x5c6237,m:1420,hp:131,tq:300,mu:1.03,front:.60,drag:.39,red:5200,gears:[3.9,2.25,1.45,1.05,.82,.66],fd:3.6,bal:-.01},
  b320:{kind:'b320',name:'BMW 320 ED',yr:2015,desc:'2015 · gri · sedan',color:0x74787c,m:1495,hp:163,tq:380,mu:1.05,front:.51,drag:.36,red:5000,gears:[4.1,2.35,1.55,1.12,.84,.67],fd:3.2,bal:0},
  kalos:{kind:'kalos',on:1,name:'Chevrolet Kalos Sedan',yr:2004,desc:'2004 · bordo · sedan',color:0x5d0f1c,m:1080,hp:94,tq:130,mu:.95,front:.60,drag:.42,red:6400,gears:[3.55,1.95,1.36,1.03,.82,.70],fd:4.1,bal:-.02},
  corsa:{kind:'corsa',on:1,name:'Opel Corsa',yr:2025,desc:'2025 · nar çiçeği · hatchback',color:0xe0341f,m:1230,hp:130,tq:230,mu:1.02,front:.60,drag:.38,red:6200,gears:[3.7,2.1,1.42,1.06,.85,.70],fd:3.9,bal:-.01},
  i20:{kind:'i20',on:1,name:'Hyundai i20',yr:2022,desc:'2022 · kırmızı · hatchback',color:0xb80d14,m:1165,hp:100,tq:172,mu:1.00,front:.60,drag:.39,red:6300,gears:[3.6,2.0,1.38,1.04,.84,.70],fd:4.0,bal:-.01},
  jetta:{kind:'jetta',on:1,name:'Volkswagen Jetta',yr:2015,desc:'2015 · beyaz · sedan',color:0xf2f3f2,m:1345,hp:125,tq:220,mu:1.00,front:.59,drag:.38,red:6100,gears:[3.75,2.1,1.42,1.06,.84,.70],fd:3.8,bal:-.01},
  byd:{kind:'byd',on:1,name:'BYD Seal U DM-i',yr:2025,desc:'2025 · koyu gri · SUV',color:0x5a6066,m:1940,hp:218,tq:300,mu:1.02,front:.56,drag:.44,red:6800,gears:[3.5,2.2,1.55,1.18,.94,.78],fd:3.8,bal:-.02},
  qashqai:{kind:'qashqai',on:1,name:'Nissan Qashqai',yr:2025,desc:'2025 · koyu gri · SUV',color:0x4a4e53,m:1430,hp:158,tq:270,mu:1.01,front:.59,drag:.43,red:6100,gears:[3.7,2.15,1.46,1.09,.86,.71],fd:3.9,bal:-.02},
  vitara:{kind:'vitara',name:'Suzuki Vitara',yr:2004,desc:'2004 · siyah · arazi aracı',color:0x0b0b0d,m:1330,hp:128,tq:182,mu:.96,front:.54,drag:.52,red:6500,gears:[3.8,2.2,1.5,1.12,.90,.76],fd:4.2,bal:-.02},
  b216:{kind:'b216',on:1,name:'BMW 216i',yr:2023,desc:'2023 · siyah · Gran Coupé',color:0x111216,m:1420,hp:122,tq:230,mu:1.04,front:.58,drag:.37,red:6300,gears:[3.7,2.1,1.44,1.08,.85,.69],fd:3.8,bal:-.01},
  city:{kind:'city',on:1,name:'Honda City',yr:2023,desc:'2023 · meteor gri · sedan',color:0x50545f,m:1150,hp:121,tq:145,mu:1.00,front:.61,drag:.36,red:6600,gears:[3.65,2.05,1.40,1.05,.85,.70],fd:4.2,bal:-.01},
};
/** gerçek arabalara oyun payı (docs/raporlar/gercek-arabalar-guc.md): üstteki tablo fabrika değeridir, oyunda güç ve tork guc katı, tutunma tut fazlasıdır. guc:1, tut:0 fabrika hâline döndürür */
export const PAY={guc:1.25,tut:.04};
for(const s of Object.values(SPECS))if(s.kind){s.fab={hp:s.hp,tq:s.tq,mu:s.mu};s.hp=Math.round(s.hp*PAY.guc);s.tq=Math.round(s.tq*PAY.guc);s.mu=+(s.mu+PAY.tut).toFixed(3)}
/** oyuncunun arabası kendi çekişiyle sürer. Rakipler ve trafik hep arkadan iter: yapay zekânın dengesi buna göre kuruldu */
export const oyuncuCekisi=c=>{c.onden=!!c.sp.on};
/** oyuncuda yüksek hız dengesi (docs/raporlar/158-donus-dalgalanmasi.md). pay: yolun tutabildiği dönüşün kaç katına izin var; guc: fazlasını sönümleme gücü; v: devreye girdiği hız aralığı (m/s); kay: viraja kırarken kayma yardımının açıldığı açı aralığı (radyan) */
const DENGE={pay:1.1,guc:8,v:[18,30],kay:[.12,.26]};
const DACI=.60; // yardımın tuttuğu kayma açısı (radyan), tam direksiyonda
const WB=2.69,TR=1.60,HCG=.47,RW=.345;
export class Car{
  constructor(spec,ground){this.sp=spec;this.g=ground;this.x=this.z=this.y=0;this.psi=0;this.speed=0;this.beta=0;this.vx=this.vy=this.r=0;this.vv=0;this.steer=0;this.thr=0;this.brk=0;this.hb=0;this.in={thr:0,brk:0,steer:0,hb:0};
    this.gear=1;this.rpm=1000;this.shift=0;this.ax=this.ay=0;this.pitch=this.roll=0;this.pv=this.rv=0;this.gp=this.gr=0;this.hint=-1;this.load=1;this.sv=0;this.slip=[0,0,0,0];this.surf=[0,0,0,0];this.spin=0;this.fspin=0;this.assist=true;this.easy=false;this.kay=0;/* drift gösterisinde arka tutuş gevşer */this.onden=false;/* çekiş önde: oyuncuCekisi */this.denge=false;/* yüksek hızda savrulmayı sönümler, yalnız oyuncuda */this.destek=false;this.kd=0;/* el freniyle başlayan kaymada aynı kolaylık: driftDestek */this.hit=0;this.air=false;
    this.itil=0;/* başka araç iterken saniye: durma kilidi açılır */this.has=null;this.hasN=0;/* görsel hasar, src/car/hasar.js */this.a=WB*(1-spec.front);this.b=WB*spec.front;this.Iz=spec.m*1.62;this.q=[{},{},{},{}];this.c={};this.t={s:0,d:0,i:-1};this.T=null;this.tcAct=0}
  /** aynı yerde başka araba: garajda değiştirince */
  donat(spec){this.sp=spec;this.a=WB*(1-spec.front);this.b=WB*spec.front;this.Iz=spec.m*1.62;this.gear=1}
  track(){if(!this.T)return;const t=this.T.find(this.x,this.z,this.hint,this.t);this.hint=t?t.i:-1;if(!t)this.t.i=-1}
  place(x,z,psi){this.x=x;this.z=z;this.psi=psi;this.vx=this.vy=this.r=this.vv=this.sv=this.steer=0;this.lm=undefined;this.load=1;this.air=false;this.gear=1;this.kd=0;const o=this.g.surface(x,z,-1,this.c);this.track();this.y=o.y;this.gp=this.gr=0;this.pitch=this.roll=this.pv=this.rv=0;for(let i=0;i<4;i++)this.wheelY(i)}
  wheelY(i){const c=Math.cos(this.psi),s=Math.sin(this.psi),lx=i<2?this.a:-this.b,lz=i%2?TR/2:-TR/2,x=this.x+c*lx-s*lz,z=this.z+s*lx+c*lz;const q=this.g.surface(x,z,this.hint,this.q[i]);q.x=x;q.z=z;return q}
  /** el freniyle kayma başlayınca açılır, kayılan yönü (±1) kd'de tutar. Gaz ya da direksiyon bırakılınca, ters kırınca ve araba toparlanınca kapanır */
  driftDestek(beta,sp){const I=this.in;if(!this.kd){if(I.hb&&sp>7&&this.vx>0&&!this.air&&Math.abs(beta)>.09&&I.steer*beta<0)this.kd=Math.sign(beta)}else if(sp<6||this.vx<0||this.air||beta*this.kd<.07||!I.hb&&I.thr<.3)this.kd=0}
  torque(rpm){const t=rpm/this.sp.red;const c=t<.55?lerp(.62,1,smooth(.08,.55,t)):t<.8?1:lerp(1,.80,smooth(.8,1.02,t));return Math.min(this.sp.tq*c,this.sp.hp*7127/Math.max(rpm,800)*1.02)}
  step(dt){
    const S=this.sp,I=this.in,sp=Math.hypot(this.vx,this.vy);
    this.thr+=clamp(I.thr-this.thr,-dt*9,dt*5);this.brk+=clamp(I.brk-this.brk,-dt*12,dt*7);this.hb=I.hb;
    const beta=sp>4?Math.atan2(this.vy,Math.abs(this.vx)+.5):0;
    // hıza duyarlı direksiyon + hafif karşı direksiyon desteği
    const dm=Math.min(.60,Math.atan(WB*S.mu*HAVA.mu*G*1.12/Math.max(sp*sp,16))+.095);let st=I.steer*dm;if(this.assist&&sp>7&&this.vx>0){
      // oyuncu viraja kırarken yardım ancak araba koparken açılır, yoksa tekerleği virajın dışına çevirir
      const ic=this.denge&&!this.hb&&!this.kay&&!this.kd?Math.max(0,-I.steer*Math.sign(beta)):0;st+=clamp(beta*.62,-.32,.32)*smooth(lerp(.04,DENGE.kay[0],ic),lerp(.16,DENGE.kay[1],ic),Math.abs(beta))}
    st=clamp(st,-.62,.62);const rate=dt*(Math.abs(st)<Math.abs(this.steer)?5.2:lerp(3.6,1.9,smooth(10,45,sp)));this.steer+=clamp(st-this.steer,-rate,rate);
    if(this.destek)this.driftDestek(beta,sp);const kay=this.kay||this.kd;
    // zemin
    let hF=0,hR=0,hL=0,hRt=0,mean=0;for(let i=0;i<4;i++){const q=this.wheelY(i),h=q.y;this.surf[i]=q.m;mean+=h/4;if(i<2)hF+=h/2;else hR+=h/2;if(i%2)hRt+=h/2;else hL+=h/2}
    this.track();
    const tp=(hF-hR)/WB,tr=(hRt-hL)/TR;this.gp+=(tp-this.gp)*Math.min(1,dt*16);this.gr+=(tr-this.gr)*Math.min(1,dt*16);
    // dikey hareket
    // süspansiyon kaldırım gibi basamakları yutar; yalnız gerçek tepeler aracı havalandırır
    const nv=clamp((mean-(this.lm??mean))/dt,-16,16);this.lm=mean;const pv=this.sv;this.sv+=(nv-this.sv)*Math.min(1,dt*11);const acc=clamp((this.sv-pv)/dt,-20,40);
    this.vv-=G*dt;let ny=this.y+this.vv*dt;const gy=mean;
    if(ny<=gy+.004||(!this.air&&ny-gy<.05&&this.vv-this.sv<1.1)){this.load+=(clamp(1+acc/G*.35,.3,1.8)-this.load)*Math.min(1,dt*10);this.vv=clamp(this.sv,-14,8);ny=lerp(Math.max(ny,gy-.16),gy,Math.min(1,dt*30));this.air=false}
    else{this.air=ny-gy>.09;this.load+=((this.air?0:.75)-this.load)*Math.min(1,dt*18)}
    this.y=ny;
    // yükler
    const W=S.m*G*this.load+sp*sp*.55,tL=S.m*this.ax*HCG/WB/2,Fz=[];const latF=S.m*this.ay*HCG/TR;
    for(let i=0;i<4;i++){const f=i<2;Fz[i]=Math.max(60,W*(f?this.b:this.a)/WB/2-(f?1:-1)*tL-(i%2?1:-1)*latF*(f?.55:.45))}
    // motor
    const gr=this.vx<-.5&&this.brk>.1&&this.gear===0?S.gears[0]:S.gears[Math.max(0,this.gear-1)],wr=Math.abs(this.vx)/RW*gr*S.fd*9.549;
    const target=Math.max(950+this.thr*(this.vx<6?2000:0),wr*(1+.05*this.tcAct));this.rpm+=(Math.min(target,S.red*1.02)-this.rpm)*Math.min(1,dt*(this.shift>0?9:18));this.shift=Math.max(0,this.shift-dt);
    if(this.shift<=0&&this.gear>0){if(wr>S.red*.965&&this.gear<S.gears.length&&this.thr>.2){this.gear++;this.shift=.16;this.shifted=1}else if(this.gear>1){const lower=wr/gr*S.gears[this.gear-2];if(lower<S.red*(this.thr>.6?.74:.56)){this.gear--;this.shift=.12;this.shifted=-1}}}
    let drive=0,brake=this.brk;
    if(this.vx<1.2&&this.brk>.2&&this.thr<.1){this.gear=0}else if(this.gear===0&&(this.thr>.1||this.vx>1)){this.gear=1}
    if(this.gear===0){drive=-this.brk*5200*(this.vx>-9?1:0);brake=this.thr}
    else drive=this.shift>.04?0:this.torque(this.rpm)*this.thr*gr*S.fd/RW*.86*(wr>S.red*1.01?0:1);
    const eb=this.thr<.05&&this.gear>0?-Math.sign(this.vx)*Math.min(Math.abs(this.vx)*220,900+wr*.10):0;
    // lastikler
    let Fx=0,Fy=0,Mz=0;const cs=Math.cos(this.steer),sn=Math.sin(this.steer);let act=0,gripS=0;const ez=this.easy;
    for(let i=0;i<4;i++){
      const f=i<2,cek=f===this.onden,lx=f?this.a:-this.b,lz=i%2?TR/2:-TR/2,su=this.surf[i];const mu=S.mu*HAVA.mu*(su===0?1:su===1?.93:su===3?(ez?.88:.80):ez?.90:.72)*(1-.05*(Fz[i]/(S.m*G/4)-1))*(f?1-S.bal:(1.05+S.bal)*(kay?.90:1));const cap=mu*Fz[i];
      let ux=this.vx-this.r*lz,uy=this.vy+this.r*lx;if(f){const t=ux*cs+uy*sn;uy=-ux*sn+uy*cs;ux=t}
      const al=Math.atan2(uy,Math.max(Math.abs(ux),2.2)),B=su===2?(ez?9.8:8.4):su===3?(ez?9.4:8.2):f?10.8:12.4,C=1.36;let fy=-cap*Math.sin(C*Math.atan(B*al)); // boylamsal/yanal birleşik
      const hb=!f&&this.hb;let fx=0;
      if(cek)fx+=(drive+eb)/2;const bf=(brake+(this.hb&&f&&sp<7&&!this.itil?.7:0))*S.m*G*1.18*(f?.31:.19);if(bf>0)fx-=Math.sign(ux)*Math.min(bf,Math.abs(ux)*S.m*.25/dt*.5);
      const lat=Math.min(.999,Math.abs(fy)/cap),room=Math.sqrt(1-lat*lat)*cap;let want=Math.abs(fx),lim=this.assist?Math.max(room*.97,cap*(fx*this.vx>0?kay&&sp>9?.60:.34:.62)):cap;if(want>lim){act+=(want-lim)/cap*(fx>0&&cek?1:0);fx=Math.sign(fx)*lim}
      if(hb){fx=-Math.sign(ux)*Math.min(cap*.62,Math.abs(ux)*S.m*.25/dt*.5);fy*=.52}
      else{const u=Math.min(.995,Math.abs(fx)/cap);fy*=Math.sqrt(1-u*u)}
      if(su===2)fx-=clamp(ux,-1,1)*Fz[i]*(ez?.026:.05);else if(su===3)fx-=clamp(ux,-1,1)*Fz[i]*.028;else fx-=clamp(ux,-1,1)*Fz[i]*.012;
      this.slip[i]=(Math.max(0,Math.abs(al)-.10)*4+(hb?.8:0)+Math.max(0,want/cap-1.15)*.35*(sp<14||fx<0?1:.3))*Math.min(1,sp/4+(cek?this.thr*.5:0));gripS+=this.slip[i];
      const X=f?fx*cs-fy*sn:fx,Y=f?fx*sn+fy*cs:fy;Fx+=X;Fy+=Y;Mz+=X*-lz+Y*lx;
    }
    this.tcAct+=(Math.min(1,act)-this.tcAct)*Math.min(1,dt*12);
    Fx-=S.drag*this.vx*Math.abs(this.vx)+S.m*G*this.gp;Fy-=S.m*G*this.gr*.85;
    // drift gösterisi: direksiyon kayma açısını ister, gaz açıyı ve hızı ayakta tutar
    if(kay&&sp>5&&this.vx>0&&!this.air){const k=smooth(5,10,sp)*(.35+.65*this.thr),bt=(this.kay?-I.steer*.66:this.kd*Math.max(0,-I.steer*this.kd)*DACI)*k,rd=this.ay/Math.max(sp,6)+(beta-bt)*3.4;Mz-=(this.r-rd)*S.m*3.2*k;const g=S.m*G*S.mu*lerp(.80,.10,smooth(9,21,sp))*Math.abs(Math.sin(beta))*this.thr;Fx+=g*Math.cos(beta);Fy+=g*Math.sin(beta)}
    else if(this.assist&&sp>8&&!this.hb&&Math.abs(beta)>.13){const rt=clamp(this.vx*Math.tan(this.steer)/WB,-S.mu*G/sp,S.mu*G/sp);Mz-=(this.r-rt)*S.m*1.5*smooth(.13,.32,Math.abs(beta))}
    // araba yolun tutabildiğinden hızlı dönüyorsa fazlası sönümlenir: arka savrulup geri gelmez, dönüş dalgalanmaz
    if(this.denge&&!kay&&!this.hb&&this.vx>0){const enc=S.mu*HAVA.mu*G/Math.max(sp,8)*DENGE.pay;Mz-=(this.r-clamp(this.r,-enc,enc))*S.m*DENGE.guc*smooth(...DENGE.v,sp)}
    if(this.air){Fx=Fy=0;Mz*=.05}
    const ax=Fx/S.m,ay=Fy/S.m;this.ax+=(ax-this.ax)*Math.min(1,dt*22);this.ay+=(ay-this.ay)*Math.min(1,dt*22);
    this.vx+=(ax+this.vy*this.r)*dt;this.vy+=(ay-this.vx*this.r)*dt;this.r+=Mz/this.Iz*dt;this.r*=1-dt*.25;
    // duran araç: el freni ya da pedala basılmadan yokuşta kıpırdamaz
    // Başka bir araç itiyorsa kilit açılır, yoksa itilen araç her adımda yeniden sıfırlanır ve duvar gibi durur
    this.itil=Math.max(0,this.itil-dt);if(!this.itil&&!this.air&&(this.hb&&sp<1||sp<.5&&this.thr<.04&&this.brk<.04))this.vx=this.vy=this.r=0;
    if(sp<2.5){const k=Math.min(1,dt*7);this.vy*=1-k;this.r+=(this.vx*Math.tan(this.steer)/WB-this.r)*k;if(this.thr<.05&&this.brk<.05&&!this.itil&&Math.abs(this.vx)<.35)this.vx*=1-Math.min(1,dt*8)}
    const c=Math.cos(this.psi),s=Math.sin(this.psi);this.x+=(c*this.vx-s*this.vy)*dt;this.z+=(s*this.vx+c*this.vy)*dt;this.psi+=this.r*dt;
    // gövde salınımı (görsel)
    const pt=-this.ax*.0052,rt=this.ay*.0062;this.pv+=((pt-this.pitch)*120-this.pv*13)*dt;this.pitch+=this.pv*dt;this.rv+=((rt-this.roll)*110-this.rv*12)*dt;this.roll+=this.rv*dt;
    const pat=1+this.tcAct*.6;this.spin+=this.vx/RW*dt*(this.onden?1:pat)*(this.hb?0:1);this.fspin+=this.vx/RW*dt*(this.onden?pat:1);this.speed=sp;this.beta=beta;this.hit=Math.max(0,this.hit-dt*3);
  }
  get wvx(){return Math.cos(this.psi)*this.vx-Math.sin(this.psi)*this.vy} get wvz(){return Math.sin(this.psi)*this.vx+Math.cos(this.psi)*this.vy}
  setW(wx,wz){const c=Math.cos(this.psi),s=Math.sin(this.psi);this.vx=c*wx+s*wz;this.vy=-s*wx+c*wz}
  /** bu araç dokunduğunu itiyor mu: pedala basılı ya da gerçekten gidiyor */
  get zor(){return this.thr>.03||this.brk>.03&&this.gear===0||this.speed>.1}
  /** (px,pz) temas noktasında n yönünde darbe */
  impulse(px,pz,nx,nz,jn,jt=0){const m=this.sp.m;let wx=this.wvx+(nx*jn-nz*jt)/m,wz=this.wvz+(nz*jn+nx*jt)/m;const rx=px-this.x,rz=pz-this.z,fx=nx*jn-nz*jt,fz=nz*jn+nx*jt;this.r=clamp(this.r+(rx*fz-rz*fx)/(this.Iz*1.4),-4,4);this.setW(wx,wz)}
}
/** Sabit engeller: doğru parçaları ve daireler. y0-y1: yalnız bu kotlar arasında; yk: kamerayı bu kota kadar keser; low: kamerayı kesmez; yumusak: çarpınca kıvılcım çıkmaz (görünmez sınır, göl kıyısı, çit bitkisi) */
export class Colliders{
  constructor(){this.h=new Map();this.C=10}
  put(x,z,o){const k=Math.floor(x/this.C)*7919+Math.floor(z/this.C);let l=this.h.get(k);if(!l)this.h.set(k,l=[]);if(!l.includes(o))l.push(o)}
  seg(a,b,c,d,x){const o={s:1,a,b,c,d,...x},n=Math.ceil(Math.hypot(c-a,d-b)/4)+1;for(let i=0;i<=n;i++)this.put(a+(c-a)*i/n,b+(d-b)*i/n,o);return o}
  circle(x,z,r,tree,q){const o={x,z,r,tree,...q};this.put(x,z,o);return o}
  sil(o){const c=l=>{const i=l?l.indexOf(o):-1;if(i>=0)l.splice(i,1)};if(o.s)this.h.forEach(c);else c(this.h.get(Math.floor(o.x/this.C)*7919+Math.floor(o.z/this.C)))}
  /** silinen engeli yerine koy */
  geri(o){if(!o.s){this.put(o.x,o.z,o);return}const n=Math.ceil(Math.hypot(o.c-o.a,o.d-o.b)/4)+1;for(let i=0;i<=n;i++)this.put(o.a+(o.c-o.a)*i/n,o.b+(o.d-o.b)*i/n,o)}
  /** yürüyen kişi: yarıçapı R olan daire */
  walk(p,R=.3){for(let k=0;k<2;k++){const X=Math.floor(p.x/this.C),Z=Math.floor(p.z/this.C);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const o of this.h.get((X+i)*7919+Z+j)||[]){if(o.car||o.cars||o.tree&&(o.tree.f||o.tree.k==='bush')||o.y1!==undefined&&(p.y>o.y1||p.y+1.5<o.y0))continue;let px,pz,r=0;
      if(o.s){const dx=o.c-o.a,dz=o.d-o.b,t=clamp(((p.x-o.a)*dx+(p.z-o.b)*dz)/(dx*dx+dz*dz||1),0,1);px=o.a+dx*t;pz=o.b+dz*t}else{px=o.x;pz=o.z;r=o.r*(o.tree?.6:1)}
      const nx=p.x-px,nz=p.z-pz,d=Math.hypot(nx,nz),pen=R+r-d;if(pen>0&&d>1e-4){p.x+=nx/d*pen;p.z+=nz/d*pen}}}}
  /** a'dan b'ye giden doğrunun duvara çarptığı oran (0..1) */
  ray(ax,az,bx,bz,y){let t=1;const seen=new Set(),n=Math.ceil(Math.hypot(bx-ax,bz-az)/5)+1;for(let k=0;k<=n;k++){const X=Math.floor((ax+(bx-ax)*k/n)/this.C),Z=Math.floor((az+(bz-az)*k/n)/this.C);for(const o of this.h.get(X*7919+Z)||[]){if(!o.s||o.car||o.low||seen.has(o)||o.y1!==undefined&&(y>(o.yk??o.y1)||y<o.y0))continue;seen.add(o);const rx=bx-ax,rz=bz-az,sx=o.c-o.a,sz=o.d-o.b,q=rx*sz-rz*sx;if(Math.abs(q)<1e-9)continue;const u=((o.a-ax)*sz-(o.b-az)*sx)/q,v=((o.a-ax)*rz-(o.b-az)*rx)/q;if(u>0&&u<t&&v>=0&&v<=1)t=u}}return t}
  /** temas(car,x,z,vn,vt): ağaç dışındaki her çarpmanın yeri, yüzeye dik ve yüzey boyunca hızı. Sürüşü değiştirmez */
  resolve(car,temas){let hit=0;const c=Math.cos(car.psi),s=Math.sin(car.psi);
    for(const lx of[1.42,.1,-1.32]){const R=.93,x=car.x+c*lx,z=car.z+s*lx,seen=new Set();for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const o of this.h.get(Math.floor(x/this.C+i)*7919+Math.floor(z/this.C+j))||[]){if(seen.has(o))continue;seen.add(o);let px,pz,r=0;
      if(o.s){const dx=o.c-o.a,dz=o.d-o.b,t=clamp(((x-o.a)*dx+(z-o.b)*dz)/(dx*dx+dz*dz||1),0,1);px=o.a+dx*t;pz=o.b+dz*t}else{px=o.x;pz=o.z;r=o.r}
      if(o.tree&&o.tree.f||o.ped||o.y1!==undefined&&(car.y>o.y1||car.y+1.2<o.y0))continue;let nx=x-px,nz=z-pz;const d=Math.hypot(nx,nz),pen=R+r-d;if(pen<=0||d<1e-4)continue;
      // park etmiş araç: ilk temasta sabit engel olmaktan çıkar, sonrası carVsCar'ın işi
      if(o.park&&this.onPark?.(o.park,car))continue;
      // direk, levha, bariyer: yeterince sert vurulunca yıkılır (yikim.js)
      if(o.yik&&this.onYik?.(o.yik,car,nx/d,nz/d,x,z))continue;
      // ağaç: kırılıp devrilir, araç yalnızca hafif yavaşlar
      if(o.tree&&car.speed>1.6){const b=o.tree.k==='bush',k=b?.985:.90,side=(-s*nx+c*nz)>0?-1:1;const wx=car.wvx,wz=car.wvz;this.onTree?.(o.tree,car,wx,wz,side,b);car.setW(wx*k,wz*k);car.r+=side*(b?.02:.10);if(!b){car.hit=Math.max(car.hit,.35);darbe(car,o.x,o.z,car.speed*.32)}continue}nx/=d;nz/=d;car.x+=nx*pen;car.z+=nz*pen;
      const qx=x-nx*R,qz=z-nz*R,vx=car.wvx-car.r*(qz-car.z),vz=car.wvz+car.r*(qx-car.x),vn=vx*nx+vz*nz;if(vn<0){const vt=-vx*nz+vz*nx,m=car.sp.m*.72,jn=-vn*1.22*m,jt=clamp(-vt*m*.5,-jn*.32,jn*.32);car.impulse(qx,qz,nx,nz,jn,jt);hit=Math.max(hit,-vn);if(!o.yumusak)temas?.(car,qx,qz,-vn,Math.abs(vt));if(vn<-1.8)darbe(car,qx,qz,-vn)}}}
    if(hit>1)car.hit=Math.max(car.hit,Math.min(1,hit/12));return hit}
}
export function carVsCar(A,B,temas){
  if((A.x-B.x)**2+(A.z-B.z)**2>30||Math.abs(A.y-B.y)>2.4)return 0;let hit=0;for(const la of[1.35,0,-1.3])for(const lb of[1.35,0,-1.3]){const ax=A.x+Math.cos(A.psi)*la,az=A.z+Math.sin(A.psi)*la,bx=B.x+Math.cos(B.psi)*lb,bz=B.z+Math.sin(B.psi)*lb;let nx=ax-bx,nz=az-bz;const d=Math.hypot(nx,nz),pen=1.88-d;if(pen<=0||d<1e-4)continue;nx/=d;nz/=d;A.x+=nx*pen*.5;A.z+=nz*pen*.5;B.x-=nx*pen*.5;B.z-=nz*pen*.5;
    // itme sayılması için gaz ya da gerçek hareket gerekir; zincirde zayıflayarak yayılır. Yoksa yokuşta birbirine dayanıp duranlar hiç kilitlenmez, yavaşça kayar
    const it=A.zor||B.zor?.12:Math.max(A.itil,B.itil)-.01;if(it>0){A.itil=Math.max(A.itil,it);B.itil=Math.max(B.itil,it)}const px=(ax+bx)/2,pz=(az+bz)/2,ux=(A.wvx-A.r*(pz-A.z))-(B.wvx-B.r*(pz-B.z)),uz=(A.wvz+A.r*(px-A.x))-(B.wvz+B.r*(px-B.x)),rv=ux*nx+uz*nz;if(rv<0){temas?.(A,px,pz,-rv,Math.abs(uz*nx-ux*nz));const j=-rv*1.2/(1/A.sp.m+1/B.sp.m)*.62;A.impulse(px,pz,nx,nz,j,0,B);B.impulse(px,pz,-nx,-nz,j,0,A);hit=Math.max(hit,-rv);if(rv<-1.8){darbe(A,px,pz,-rv);darbe(B,px,pz,-rv)}}}
  if(hit>1){A.hit=Math.max(A.hit,Math.min(1,hit/10));B.hit=Math.max(B.hit,Math.min(1,hit/10))}return hit}
