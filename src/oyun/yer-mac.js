// Yer kapma'nın kuralları: salon, sandalyeler, görevli, oyuncular ve yapay rakipler. Ekran yok; çizimi yer.js yapar.
// Arkadaşlarla: herkes kendi oyuncusunu yürütür, sandalyelere ev sahibi karar verir ve durumu yollar (paket/uygula).
export const W=960,H=540,HED=30,SURE=62,KISI=4;
export const M=[];for(let j=0;j<2;j++)for(let i=0;i<4;i++)M.push({x:112+i*216,y:142+j*214,w:150,h:62});
export const RENK=['#8a5a3c','#2d5f8a','#a33a3a','#3f7a5a','#6a4a8a','#c08a2a','#444b57','#b56a86'],TEN=['#f0c8a4','#d9a47c','#c98f66','#f3d2b4'],SAC=['#1a120d','#3d2717','#5a3a20','#b08a52'],UST=['#1459d9','#c2561f','#1f8a5b','#8a2f8f'];
const RK=[['Bora','#7a8a3a'],['Tuna','#5b2f92'],['Selin','#0f7a48',1]],clamp=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,DOLU=0,MONT=1,BOS=2,INS=3,BOT=7;
export class YerMac{
  /** adlar: oyuncular (ilki ev sahibi), ben: benim sıram, ev: kararları bu bilgisayar mı veriyor */
  constructor({r=Math.random,adlar=['Sen'],ben=0,ev=true}={}){this.r=r;this.ben=ben;this.ev=ev;this.t=SURE;this.T=0;this.gir=1.6;this.bit=false;this.E=[];this.ne=.4;this.g0={x:40,y:285,d:1};
    this.S=[];for(const m of M)for(const s of[-1,1])for(const k of[-1,1])this.S.push({x:m.x+m.w/2+k*40,y:m.y+m.h/2+s*50,s,d:'dolu',c:this.sec(RENK),ten:this.sec(TEN),sac:this.sec(SAC),t:0});
    this.P=adlar.map((n,i)=>({n,i,x:480+[0,-70,70,140][i],y:508,vx:0,vy:0,a:-1.57,c:UST[i],ten:TEN[i],sac:SAC[i],me:null,cal:0,kov:0,sus:0,kd:0,i_:{},h:null,var:true}));
    this.B=RK.slice(0,Math.max(0,KISI-this.P.length)).map(([n,c,uz],i)=>({n,c,uz,x:180+i*300,y:i%2?28:512,h:null,o:null,t:1+i*.4,a:0,ten:TEN[i],sac:SAC[i%2]}))}
  get p(){return this.P[this.ben]}
  sec(L){return L[this.r()*L.length|0]}
  olay(t,o={}){this.E.push({t,...o})}
  /** masaların etrafından dolaş */
  it(q,r=15){for(const m of M){const cx=clamp(q.x,m.x,m.x+m.w),cy=clamp(q.y,m.y,m.y+m.h),dx=q.x-cx,dy=q.y-cy,d=hyp(dx,dy);if(d<r&&d>.01){q.x+=dx/d*(r-d);q.y+=dy/d*(r-d)}}q.x=clamp(q.x,16,W-16);q.y=clamp(q.y,16,H-16)}
  git(q,x,y,v,dt){let tx=x,ty=y;/* koridordan git: önce sıra aralığına çık */const kor=[70,286,500,718,934],yk=[36,285,512];if(Math.abs(y-q.y)>60&&Math.abs(x-q.x)<400){const k=kor.reduce((a,b)=>Math.abs(b-q.x)+Math.abs(b-x)*.6<Math.abs(a-q.x)+Math.abs(a-x)*.6?b:a);if(Math.abs(q.x-k)>10&&!(yk.some(a=>Math.abs(a-q.y)<14)))ty=yk.reduce((a,b)=>Math.abs(b-q.y)<Math.abs(a-q.y)?b:a),tx=q.x;else if(Math.abs(q.x-k)>10){tx=k;ty=q.y}else tx=k}
    const dx=tx-q.x,dy=ty-q.y,d=hyp(dx,dy)||1,s=Math.min(d,v*dt);q.x+=dx/d*s;q.y+=dy/d*s;q.a=Math.atan2(dy,dx);this.it(q,14)}
  adim(dt){this.T+=dt;if(this.gir>0){this.gir-=dt;return}this.t-=dt;const g0=this.g0;
    // görevli orta koridorda gidip gelir
    g0.x+=g0.d*62*dt;if(g0.x>W-40||g0.x<40)g0.d*=-1;
    if(this.ev){this.salon(dt);this.rakip(dt)}
    this.yuru(this.p,dt);
    if(!this.ev){for(const q of this.P)if(q.me)q.cal+=dt;return}
    for(const q of this.P)if(q.var)this.otur(q,dt);
    if(this.t<=0||this.P.some(q=>q.cal>=HED))this.bit=true}
  // yerler: bazen biri kalkar; mont bırakan geri döner
  salon(dt){const r=this.r;if((this.ne-=dt)<0){const L=this.S.filter(s=>s.d==='dolu'),bos=this.S.filter(s=>s.d==='bos').length;if(L.length&&bos<2+(this.P.length>2?1:0)){const s=this.sec(L);s.d=r()<.45?'mont':'bos';s.t=s.d==='mont'?4.5+r()*4.5:6+r()*3;s.y0=this.T}this.ne=1.7+r()*1.2}
    for(const s of this.S){if(s.d==='mont'||s.d==='bos'){if((s.t-=dt)<=0)this.dol(s)}else if(s.d==='rakip'&&(s.t-=dt)<=0){s.b.o=null;s.b.t=.6;s.b=null;this.dol(s)}}}
  dol(s){s.d='dolu';s.c=this.sec(RENK);s.p=null}
  rakip(dt){const p=this.p;for(const b of this.B){if(b.o)continue;b.t-=dt;if(b.h&&b.h.d!=='bos')b.h=null;if(!b.h&&b.t<=0){const L=this.S.filter(s=>s.d==='bos'&&this.T-s.y0>.35&&!this.B.some(q=>q!==b&&q.h===s)).sort((u,v)=>hyp(u.x-b.x,u.y-b.y)-hyp(v.x-b.x,v.y-b.y));if(L[0])b.h=L[0];else b.t=.3}
      if(b.h){this.git(b,b.h.x,b.h.y,138,dt);if(hyp(b.h.x-b.x,b.h.y-b.y)<26){const s=b.h;s.d='rakip';s.b=b;s.t=6+this.r()*4;b.o=s;b.h=null;if(hyp(s.x-p.x,s.y-p.y)<130)this.olay('kapti',{n:b.n})}}else{b.x+=Math.sin(this.T*.8+b.n.length*2)*24*dt;this.it(b)}}}
  /** kendi oyuncum: yürü, koş, otururken yön verilirse kalk */
  yuru(p,dt){const i=p.i_;if(p.me){const s=p.me;if(i.l||i.r||i.u||i.d||p.h&&hyp(p.h.x-s.x,p.h.y-s.y)>46){this.kalk(p);this.olay('kalktim')}else if(p.h)p.h=null;if(p.me)return}
    if(p.sus>0)p.sus-=dt;if(!this.ev)p.kd-=dt;let x=(i.r?1:0)-(i.l?1:0),y=(i.d?1:0)-(i.u?1:0);if(p.h&&!x&&!y){const dx=p.h.x-p.x,dy=p.h.y-p.y,d=hyp(dx,dy);if(d>8){x=dx/d;y=dy/d}else p.h=null}const l=hyp(x,y)||1,v=p.sus>0?0:i.k?232:150,k=Math.min(1,dt*12);p.vx+=(x/l*v-p.vx)*k;p.vy+=(y/l*v-p.vy)*k;p.x+=p.vx*dt;p.y+=p.vy*dt;if(hyp(p.vx,p.vy)>20)p.a=Math.atan2(p.vy,p.vx);this.it(p);
    if(i.k&&p.sus<=0&&hyp(p.vx,p.vy)>180&&hyp(p.x-this.g0.x,p.y-this.g0.y)<120){p.sus=1.3;this.olay('sus')}}
  /** kendi isteğiyle kalktı: yer bir süre boş kalır */
  kalk(p){const s=p.me;if(!s)return;p.me=null;p.kd=this.ev?.5:.7;p.y=s.y+s.s*24;s.d='bos';s.p=null;s.t=5;s.y0=this.T}
  /** ev sahibi: oturanın süresi işler, sahibi gelince kalkar; boş yere değen oturur */
  otur(p,dt){if(p.me){const s=p.me;p.cal+=dt;if((s.kal-=dt)<=0){this.kov(p,s.mont);this.dol(s)}return}
    if((p.kd-=dt)>0)return;const s=this.S.find(s=>(s.d==='bos'||s.d==='mont')&&hyp(s.x-p.x,s.y-p.y)<27);if(!s)return;const mt=s.d==='mont';s.mont=mt;s.kal=mt?Math.max(1.2,s.t):4.8+this.r()*3.2;this.oturt(p,s)}
  oturt(p,s){p.mont=s.d==='mont';s.d='insan';s.p=p;p.me=s;p.x=s.x;p.y=s.y;p.vx=p.vy=0;p.h=null;if(p===this.p)this.olay('oturdum',{mont:p.mont});else if(hyp(s.x-this.p.x,s.y-this.p.y)<130)this.olay('kapti',{n:p.n})}
  kov(p,mont){const s=p.me;p.me=null;p.y=s.y+s.s*24;p.kov++;p.kd=.5;if(p===this.p)this.olay('kovuldum',{mont})}
  /** arkadaş ayrıldı: yeri boşalır */
  ayril(i){const p=this.P[i];if(!p?.var)return;if(p.me){if(this.ev){const s=p.me;s.d='bos';s.t=5;s.y0=this.T;s.p=null}p.me=null}p.var=false}
  /** puan: konuyu bitiren 86 ve üstü alır, erken bitirmek artırır */
  puan(p=this.p){return p.cal>=HED?86+clamp(this.t,0,14):p.cal/HED*84}
  // --- ağ
  /** ev sahibinin durumu: en çok 17 sayı. Sandalye başına 4 bit: 0 dolu, 1 mont, 2 boş, 3-6 oyuncu, 7-9 yapay rakip */
  paket(){const q=v=>Math.round(v*100)/100,K=[0,0,0,0];this.S.forEach((s,j)=>{const c=s.d==='mont'?MONT:s.d==='bos'?BOS:s.d==='insan'?INS+s.p.i:s.d==='rakip'?BOT+this.B.indexOf(s.b):DOLU;K[j>>3]+=c*16**(j&7)});return[this.bit?1:0,q(this.t),q(this.gir),q(this.g0.x),this.g0.d,...K,...[0,1,2,3].map(i=>q(this.P[i]?.cal||0)),...this.B.flatMap(b=>[Math.round(b.x),Math.round(b.y)])]}
  /** konuk: ev sahibinin durumunu uygula */
  uygula(d){if(this.ev||this.bit)return;const p=this.p;this.t=d[1];this.gir=d[2];if(Math.abs(this.g0.x-d[3])>12)this.g0.x=d[3];this.g0.d=d[4];
    const eski=p.me;let benim=null;this.S.forEach((s,j)=>{const c=Math.floor(d[5+(j>>3)]/16**(j&7))%16;if(c===INS+this.ben){benim=s;return}const n=c===MONT?'mont':c===BOS?'bos':c>=BOT?'rakip':c>=INS?'insan':'dolu',o=c>=INS&&c<BOT?this.P[c-INS]:null;if(s.d===n&&(s.p||null)===o&&n!=='rakip')return;if(s===p.me)return;if(s.p&&s.p!==o&&s.p.me===s)s.p.me=null;if(s.b&&s.b.o===s)s.b.o=null;s.p=s.b=null;if(n==='dolu'){if(s.d!=='dolu')this.dol(s)}else if(o){s.d='insan';s.p=o;o.me=s;o.x=s.x;o.y=s.y}else if(n==='rakip'){s.d=n;s.b=this.B[c-BOT]||null;if(s.b)s.b.o=s}else s.d=n});
    if(eski&&benim!==eski){this.kov(p,p.mont);this.dol(eski)}if(benim&&!p.me&&p.kd<=0)this.oturt(p,benim);
    this.P.forEach((q,i)=>{q.cal=d[9+i]||0});this.B.forEach((b,i)=>{const x=d[13+i*2],y=d[14+i*2];if(!Number.isFinite(x)||!Number.isFinite(y))return;if(hyp(x-b.x,y-b.y)>1)b.a=Math.atan2(y-b.y,x-b.x);b.hx=x;b.hy=y});if(d[0])this.bit=true}
  /** başka bir oyuncunun yeri: [x, y, yön] */
  yer(i,d){const q=this.P[i];if(!q||i===this.ben||!d.slice(0,3).every(Number.isFinite))return;q.hx=clamp(d[0],0,W);q.hy=clamp(d[1],0,H);q.a=d[2];if(!q.me&&this.ev&&hyp(q.hx-q.x,q.hy-q.y)>90){q.x=q.hx;q.y=q.hy}}
  /** uzaktakiler iki ileti arasında kayarak gider */
  kay(dt){const k=1-Math.exp(-dt*14);for(const q of[...this.P,...this.ev?[]:this.B])if(q!==this.p&&!q.me&&!q.o&&q.hx!==undefined){q.x+=(q.hx-q.x)*k;q.y+=(q.hy-q.y)*k}}
}
