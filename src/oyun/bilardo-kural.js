// Bilardo: top fiziği, 8 top kuralları ve bilgisayarın vuruşu. Ekran ve ses yok; tools/test-bilardo.mjs sınar.
// Masa düzlemi: x uzun kenar, y kısa kenar, orta (0,0), metre. Top 0 beyaz, 1-7 düz, 8 siyah, 9-15 çizgili.
export const HX=1.27,HY=.635,R=.028575,AX=.078,AY=.070;
/** cepler: x, y, yakalama yarıçapı */
export const CEP=[[-HX-.022,-HY-.022,.062],[HX+.022,-HY-.022,.062],[HX+.022,HY+.022,.062],[-HX-.022,HY+.022,.062],[0,-HY-.040,.056],[0,HY+.040,.056]];
/** bant burunları ve cep ağızları: [ax,ay,bx,by] */
export const BANT=(()=>{const L=[];for(const s of[-1,1]){for(const t of[-1,1]){L.push([t*AY,s*HY,t*(HX-AX),s*HY],[t*AY,s*HY,t*(AY-.012),s*(HY+.06)],[t*(HX-AX),s*HY,t*(HX-AX+.05),s*(HY+.055)],[s*HX,t*(HY-AX),s*(HX+.055),t*(HY-AX+.05)])}L.push([s*HX,-(HY-AX),s*HX,HY-AX])}return L})();
const G=9.81,KAY=.20,YUV=.0105,ES=.95,EB=.78,DT=1/900;
export const tur=i=>i===8?'s':i<8?0:1;
const top=(i,x,y)=>({i,x,y,vx:0,vy:0,wx:0,wy:0,on:true});
/** üçgen dizilim: siyah ortada, arka köşelerde bir düz bir çizgili */
export function diz(r=Math.random){const d=[1,2,3,4,5,6,7].sort(()=>r()-.5),c=[9,10,11,12,13,14,15].sort(()=>r()-.5),Y=Array(15).fill(0);Y[4]=8;const ters=r()<.5;Y[10]=ters?c.pop():d.pop();Y[14]=ters?d.pop():c.pop();const K=[...d,...c].sort(()=>r()-.5);for(let i=0;i<15;i++)if(!Y[i])Y[i]=K.pop();const B=[top(0,-HX/2,0)];let k=0;for(let s=0;s<5;s++)for(let j=0;j<=s;j++){const n=Y[k++];B[n]=top(n,HX/2+s*(R*1.7421),(j-s/2)*R*2.012)}return B}
export const duruyor=B=>B.every(b=>!b.on||!b.vx&&!b.vy&&!b.wx&&!b.wy);
/** beyaza vur: açı, hız (m/s), dik: +1 üstten (takip), -1 alttan (çekme) */
export function vur(B,a,v,dik=0){const b=B[0];b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v;b.wx=b.vx*dik*1.1;b.wy=b.vy*dik*1.1;return{ilk:null,bant:false,giren:[]}}
/** dt kadar ilerlet; O: vuruş kaydı; ses(tür, hız) */
export function adim(B,dt,O,ses){let n=Math.max(1,Math.round(dt/DT));const h=dt/n;while(n--){
  for(const b of B){if(!b.on)continue;const kx=b.vx-b.wx,ky=b.vy-b.wy,k=Math.hypot(kx,ky);if(k>.012){const d=Math.min(KAY*G*h,k/3.5);b.vx-=kx/k*d;b.vy-=ky/k*d;b.wx+=kx/k*d*2.5;b.wy+=ky/k*d*2.5}else{const v=Math.hypot(b.vx,b.vy);if(v){const y=Math.max(0,v-YUV*G*h)/v;b.vx*=y;b.vy*=y;if(v<.006)b.vx=b.vy=0}b.wx=b.vx;b.wy=b.vy}b.x+=b.vx*h;b.y+=b.vy*h}
  for(let i=0;i<16;i++){const a=B[i];if(!a.on)continue;const ha=a.vx||a.vy;for(let j=i+1;j<16;j++){const b=B[j];if(!b.on||!ha&&!b.vx&&!b.vy)continue;const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;if(d2>=4*R*R||d2<1e-12)continue;const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,s=(2*R-d)/2;a.x-=nx*s;a.y-=ny*s;b.x+=nx*s;b.y+=ny*s;const u=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(u<=0)continue;const p=u*(1+ES)/2;a.vx-=p*nx;a.vy-=p*ny;b.vx+=p*nx;b.vy+=p*ny;if(O&&i===0&&O.ilk===null)O.ilk=j;ses?.('top',u)}}
  for(const b of B){if(!b.on||!b.vx&&!b.vy)continue;let d=0;if(Math.abs(b.x)>HX-.12||Math.abs(b.y)>HY-.05){for(const c of CEP)if((b.x-c[0])**2+(b.y-c[1])**2<c[2]*c[2]){b.on=false;b.vx=b.vy=b.wx=b.wy=0;b.cep=c;O?.giren.push(b.i);ses?.('cep',1);d=1;break}if(d)continue;
      for(const s of BANT){const sx=s[2]-s[0],sy=s[3]-s[1],t=Math.max(0,Math.min(1,((b.x-s[0])*sx+(b.y-s[1])*sy)/(sx*sx+sy*sy))),dx=b.x-s[0]-sx*t,dy=b.y-s[1]-sy*t,q=Math.hypot(dx,dy);if(q>=R||q<1e-9)continue;const nx=dx/q,ny=dy/q,v=b.vx*nx+b.vy*ny;b.x+=nx*(R-q);b.y+=ny*(R-q);if(v>=0)continue;b.vx-=(1+EB)*v*nx;b.vy-=(1+EB)*v*ny;const w=b.wx*nx+b.wy*ny;b.wx-=1.35*w*nx;b.wy-=1.35*w*ny;b.vx*=.985;b.vy*=.985;if(O&&O.ilk!==null)O.bant=true;ses?.('bant',-v)}
      // güvenlik: köşeden kaçan top en yakın cebe düşer
      if(Math.abs(b.x)>HX+.09||Math.abs(b.y)>HY+.11){b.on=false;b.vx=b.vy=b.wx=b.wy=0;b.cep=CEP.reduce((a,c)=>Math.hypot(c[0]-b.x,c[1]-b.y)<Math.hypot(a[0]-b.x,a[1]-b.y)?c:a);O?.giren.push(b.i);ses?.('cep',1)}}}}}
/** nişan: a açısıyla giden beyazın ilk değeceği yer: {x,y,i,ox,oy (topun gideceği yön),bx,by (beyazın sapması)} */
export function nisan(B,a,x=B[0].x,y=B[0].y){const c=Math.cos(a),s=Math.sin(a);let t=9,i=-1;for(const b of B){if(!b.on||!b.i)continue;const dx=b.x-x,dy=b.y-y,u=dx*c+dy*s,q=dx*dx+dy*dy-u*u;if(u<=0||q>=4*R*R)continue;const k=u-Math.sqrt(4*R*R-q);if(k>=-1e-4&&k<t){t=k;i=b.i}}
  const w=Math.min(c>0?(HX-R-x)/c:c<0?(-HX+R-x)/c:9,s>0?(HY-R-y)/s:s<0?(-HY+R-y)/s:9);if(i<0||w<t){return{x:x+c*w,y:y+s*w,i:-1}}const X=x+c*t,Y=y+s*t,b=B[i],ox=(b.x-X)/(2*R),oy=(b.y-Y)/(2*R),d=c*ox+s*oy;return{x:X,y:Y,i,ox,oy,bx:c-ox*d,by:s-oy*d}}
/** iki nokta arasında top geçebilir mi (yok: sayılmayanlar) */
export function acik(B,x0,y0,x1,y1,yok=[]){const l=Math.hypot(x1-x0,y1-y0)||1e-6,c=(x1-x0)/l,s=(y1-y0)/l;return B.every(b=>{if(!b.on||yok.includes(b.i))return true;const dx=b.x-x0,dy=b.y-y0,u=Math.max(0,Math.min(l,dx*c+dy*s));return Math.hypot(dx-c*u,dy-s*u)>2*R*.99})}
export const bos=(B,x,y)=>Math.abs(x)<=HX-R&&Math.abs(y)<=HY-R&&B.every(b=>!b.on||!b.i||Math.hypot(b.x-x,b.y-y)>2*R+.001);

// --- kurallar. D: {sira 0|1, grup:[null|0|1, ...], acilis, elde, bitti: null|{kazanan,neden}}
export const oyunYeni=(sira=0)=>({sira,grup:[null,null],acilis:true,elde:false,bitti:null});
export const kalan=(B,g)=>B.filter(b=>b.on&&b.i&&b.i!==8&&tur(b.i)===g).length;
/** oyuncunun ilk değebileceği toplar */
export function hedefler(B,D,o=D.sira){const g=D.grup[o],L=B.filter(b=>b.on&&b.i);if(g===null)return L.filter(b=>b.i!==8);const M=L.filter(b=>b.i!==8&&tur(b.i)===g);return M.length?M:L.filter(b=>b.i===8)}
const yerlestir=(B,i,x0)=>{let x=x0,y=0;for(let k=0;k<80;k++){if(B.every(b=>!b.on||b.i===i||Math.hypot(b.x-x,b.y-y)>2*R+.001))break;x+=x0>0?(k<30?R*.7:-R*.7):R*.7}Object.assign(B[i],top(i,Math.max(-HX+R,Math.min(HX-R,x)),y))};
/** vuruş bitti: once = vuruştan önce hedef olabilen toplar. Dönen {faul, devam, yazi}; D güncellenir */
export function sonuc(B,D,O,once){const o=D.sira,k=1-o,g=D.grup[o],beyaz=O.giren.includes(0),renk=O.giren.filter(i=>i&&i!==8),sekiz=O.giren.includes(8);let faul=null;if(beyaz)faul='Beyaz girdi';else if(O.ilk===null)faul='Hiçbir topa değmedi';else if(!D.acilis&&!once.includes(O.ilk))faul=O.ilk===8?'Önce siyaha değdi':'Önce rakibin topuna değdi';else if(!O.bant&&!O.giren.length)faul='Hiçbir top banda değmedi';
  const ac=D.acilis;D.acilis=false;if(sekiz){if(ac)yerlestir(B,8,HX/2);else{const hak=once.length===1&&once[0]===8;D.bitti=hak&&!faul?{kazanan:o,neden:'Siyah cepte'}:{kazanan:k,neden:hak?'Siyah girdi ama faul oldu':'Siyah erken girdi'};return{faul,devam:false,yazi:D.bitti.neden}}}
  let yazi='';if(!faul&&!ac&&g===null&&renk.length){const t=tur(renk[0]);D.grup[o]=t;D.grup[k]=1-t;yazi=(t?'Çizgililer':'Düzler')}
  if(faul){D.sira=k;D.elde=true;if(!B[0].on)B[0].on=false;return{faul,devam:false,yazi:faul}}
  D.elde=false;const kendi=renk.filter(i=>D.grup[o]===null||tur(i)===D.grup[o]).length>0||ac&&sekiz;if(!kendi)D.sira=k;return{faul:null,devam:kendi,yazi}}

// --- bilgisayar
/** en iyi vuruş: {a,v,dik,p}. hata: nişan sapması (radyan) */
export function dusun(B,D,hata=.02,r=Math.random){const b=B[0],H=hedefler(B,D),sap=()=>(r()+r()+r()-1.5)*hata*1.15;if(D.acilis)return{a:Math.atan2(0-b.y,HX/2-b.x)+sap()*.4,v:7.2+r()*.8,dik:0,p:1};let en=null;
  for(const h of H)for(const c of CEP){const tx=c[0]*(c[0]?.985:1),ty=c[1]*.975,l=Math.hypot(tx-h.x,ty-h.y),ox=(tx-h.x)/l,oy=(ty-h.y)/l,gx=h.x-ox*2*R,gy=h.y-oy*2*R;if(Math.abs(gx)>HX-R||Math.abs(gy)>HY-R)continue;const d=Math.hypot(gx-b.x,gy-b.y)||1e-6,k=((gx-b.x)*ox+(gy-b.y)*oy)/d;if(k<.26)continue;if(!c[0]&&Math.abs(oy)<.42)continue;if(!acik(B,b.x,b.y,gx,gy,[0,h.i])||!acik(B,h.x,h.y,tx,ty,[0,h.i]))continue;const p=k*k/(.35+d*.55+l*.75);if(!en||p>en.p)en={p,a:Math.atan2(gy-b.y,gx-b.x),v:Math.min(5.5,1.15+(l*1.1+d*.55)/Math.max(.35,k)),dik:r()<.3?-.4:0}}
  if(!en){for(const h of H){const a=Math.atan2(h.y-b.y,h.x-b.x);for(const q of[0,.02,-.02,.04,-.04]){const n=nisan(B,a+q);if(n.i===h.i){const d=Math.hypot(h.x-b.x,h.y-b.y);if(!en||d<en.d)en={p:.05,d,a:a+q,v:2.4,dik:0};break}}}}
  // bir bantla: hedefin aynadaki yerine
  if(!en)for(const h of H)for(const[mx,my]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=mx?mx*2*(HX-R)-h.x:h.x,Y=my?my*2*(HY-R)-h.y:h.y,a=Math.atan2(Y-b.y,X-b.x),n=nisan(B,a);if(n.i>=0)continue;if(!acik(B,n.x,n.y,h.x,h.y,[0,h.i]))continue;en={p:.02,a,v:3.4,dik:0};break}
  en??={p:0,a:r()*6.283,v:3,dik:0};return{...en,a:en.a+sap()}}
/** beyaz eldeyken bilgisayarın koyacağı yer */
export function koy(B,D,r=Math.random){let en=null;for(let k=0;k<70;k++){const x=(r()*2-1)*(HX-.12),y=(r()*2-1)*(HY-.12);if(!bos(B,x,y))continue;B[0].x=x;B[0].y=y;const p=dusun(B,D,0,()=>.5).p;if(!en||p>en.p)en={x,y,p}}return en?[en.x,en.y]:[-HX/2,0]}
