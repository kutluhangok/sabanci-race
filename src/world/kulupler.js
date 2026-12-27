// Kulüp köşeleri: Circus (ip cambazları), merdiven yanındaki çimde oturanlar, SuModa (drip check çemberi), SuGastro (FMAN G098'de mantı atölyesi).
// spots.js, kalabalık kurulmadan hemen önce bir kez çağırır.
import * as THREE from 'three';
import {Geo} from '../core.js';
import {IPAGAC} from './trees.js';
import {YEDEK} from './durus.js';
import {DURUS,SURER,EK,HAREKET,ayak,v3} from '../karakter/anim.js';
import {HAZIR,giydir} from '../karakter/karakter.js';
import {A,FL as PF} from './people.js';
import {Signs} from './landmarks.js';
import {im} from './ic/ortak.js';
import {FMANF} from './ic/fman.js';
import {cospace} from './cospace.js';
import {bilardoMasa} from './bilardo-masa.js';
import {cer,levha,yazi,ayri} from './yapi.js';
const FL=4,TAU=Math.PI*2,NO=PF.BAG|PF.PACK|PF.SKIRT|PF.PUFF,SIYAH=[.05,.05,.055,FL],GRI=[.55,.56,.58,FL],KIR=[.72,.07,.05,FL];
export const SUMODA={x:36,y:2};
export function kulupler(E){const{C,col,acts}=E,W=new Geo;circus(E,W);yamac(E);sumoda(E,W);const m=new THREE.Mesh(W.build(),E.mats.w);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;E.scene.add(m);sugastro(E);cospace(E);bilardoMasa(E)}

// ------------------------------------------------------------------ CIRCUS
/** ip: uzunluk, yön ve yardımcılar; oyuncu (src/oyun/ip.js) ipteyken cambaz iner. u: birinci ağaçtan ikinciye metre */
export const IP={h:.98,oyuncu:null,yuk:4,alkis:0};
/** ipte yürüyüş: kollar iki yana açık, ayaklar aynı çizgide. p.yol yürünen metre, p.ev denge -1..1 */
A.IP=[32,33,34,35,36,37,38,39,40].find(n=>!Object.values(A).includes(n));YEDEK[A.IP]=A.WALK;SURER.add(A.IP);
DURUS[A.IP]=(X,t,b,S,p)=>{const e=p.ev||0,A3=.42,n=Math.sin(t*2.3),m=Math.sin(t*3.7+1);X.fill(0);X[EK.RX]=-.045;X[EK.RZ]=.30*e;X[EK.TZ]=-.34*e+.02*n;X[EK.TX]=-.03;X[EK.HX]=-.16;X[EK.HZ]=-.10*e;
  for(const i of[0,1]){const g=(i?-1:1)*e;v3(X,i?EK.AR:EK.AL,.10+.10*(i?n:m),1.36+.42*g+.05*(i?m:n),.16+.10*Math.abs(e));X[i?EK.WR:EK.WL]=.1;X[i?EK.GR:EK.GL]=.03;
    const k=(p.yol||0)/(2*A3)+i*.5,q=k-Math.floor(k),y=q<.62?0:Math.sin((q-.62)/.38*Math.PI),x=q<.62?.21-.42*q/.62:-.21+.42*(q-.62)/.38;ayak(X,i,x,.09*y,-.25*y);X[EK.YN+i]=-.075+.10*y}};
function circus(E,W){const{C,scene,acts}=E,[[ax,ay],[bx,by]]=IPAGAC,L=Math.hypot(bx-ax,by-ay),dx=(bx-ax)/L,dy=(by-ay)/L,h0=Math.max(E.sf(ax,ay),E.sf(bx,by))+IP.h;
  Object.assign(IP,{L,yon:Math.atan2(dy,dx),at:(u,v=0)=>[ax+dx*u-dy*v,ay+dy*u+dx*v],zemin:p=>E.sf(...p),/** ipin u noktasındaki kotu, yük k noktasındayken */kot:(u,k)=>{const s=.20*4*k*(L-k)/(L*L);return h0-s*(u<k?u/Math.max(.01,k):(L-u)/Math.max(.01,L-k))}});
  // ağaç koruyucuları ve gergi kolu
  for(const[u,s]of[[0,1],[L,-1]]){const p=IP.at(u),f=cer(W,p[0],p[1],IP.yon,h0);f.sil(0,-.16,0,.16,.27,.27,[.12,.13,.15,FL],14);f.sil(0,-.035,0,.035,.285,.285,[.95,.45,.06,FL],14);if(s>0)f.box(.42,0,0,.26,.09,.08,[.55,.56,.58,FL])}
  // altında iki minder
  for(const u of[L*.36,L*.64]){const p=IP.at(u);cer(W,p[0],p[1],IP.yon+.03,E.sf(...p)).box(0,.05,0,2.6,.10,1.7,u<L/2?[.10,.24,.52,FL]:[.62,.08,.07,FL])}
  // ip: yükün iki yanında iki düz parça
  const mt=new THREE.MeshStandardMaterial({color:0xff7a12,roughness:.6}),geo=new THREE.BoxGeometry(1,.014,.055),T=[0,1].map(()=>{const m=new THREE.Mesh(geo,mt);m.castShadow=true;m.userData.dyn=1;scene.add(m);return m});
  const ger=k=>{IP.yk=k;const N=[[0,h0],[k,IP.kot(k,k)],[L,h0]];T.forEach((m,i)=>{const[a,ya]=N[i],[b,yb]=N[i+1],p=IP.at((a+b)/2);m.position.set(p[0],(ya+yb)/2-.008,-p[1]);m.rotation.set(0,IP.yon,Math.atan2(yb-ya,b-a));m.scale.x=Math.max(.01,Math.hypot(b-a,yb-ya))})};ger(4);
  // beş kişi: biri ipte, biri inişte bekler, biri yanında yürür gibi durur, ikisi çimde oturur
  const N0=NO|PF.CAP|PF.HOOD|PF.GLASS|PF.CUP;let c;ayri(C,5150,()=>{c=C.avatar({no:N0});giydir(c,HAZIR[3]);
    const k=(u,v,w,o)=>{const p=IP.at(u,v);return C.add(p[0],p[1],IP.yon+w,{fixed:1,no:N0,...o})};k(L+.9,1.5,Math.PI+.3,{an:A.CROSS,fem:0,top:0x9c1f12,bot:0x15161a});k(L*.55,2.3,-Math.PI/2,{an:A.IDLE,fem:1,top:0xc9722b,bot:0x15161a});k(L*.30,3.5,-1.2,{an:A.GROUND,fem:1,top:0xe9e6dc,bot:0x2b2c30});k(L*.30+1.05,3.7,-1.75,{an:A.GROUND,fem:0,top:0x2e4b3c,bot:0x2a3546})});
  let u=3,y=1,d=0,t=0,yol=0;E.tick.push((dt,cam)=>{const uz=Math.hypot(cam.position.x-ax,cam.position.z+ay)>110,O=IP.oyuncu;if(IP.alkis>0)IP.alkis-=dt;
    if(O){if(IP.yk!==IP.yuk)ger(IP.yuk);const p=IP.at(O.uc?-.5:L+.5,-1.2);c.hide=uz;c.x=c.hx=p[0];c.z=c.hz=-p[1];c.y=E.sf(...p);c.a=c.ca=IP.yon+(O.uc?0:Math.PI);c.an=A.IDLE;c.hr=IP.alkis>0?ALKIS:0;c.hiz=0;C.dirty=true;d=0;return}
    if(c.hide!==uz){c.hide=uz;C.dirty=true}if(uz||!dt)return;dt=Math.min(dt,.1);t+=dt;c.hr=0;
    // karşıya geçer, uçta durur, döner
    if(d>0){d-=dt;if(d<=0)y=-y}else{const v=.36*(.75+.25*Math.sin(t*1.7));u+=y*v*dt;yol+=v*dt;if(y>0?u>L-.9:u<.9)d=2.6}
    const p=IP.at(u);ger(u);c.x=c.hx=p[0];c.z=c.hz=-p[1];c.y=IP.kot(u,u);c.a=c.ca=IP.yon+(y<0?Math.PI:0);c.an=A.IP;c.hiz=0;c.yol=yol;c.ev=.34*Math.sin(t*1.1)*Math.sin(t*.37+1)+.10*Math.sin(t*2.9);C.dirty=true});
  E.sounds.push({x:IP.at(L/2)[0],y:IP.at(L/2)[1],k:null,n:5})}
const ALKIS=HAREKET.findIndex(h=>h[1]==='alkis')+1;

// ------------------------------------------------------------------ YAMAÇ
/** Üniversite Merkezi'nden çimlere inen merdivenin yanındaki eğim: her zaman ikişer üçer oturup çimleri izleyen gruplar */
function yamac(E){const{C}=E,G=[[70.5,-20.6,3],[77.5,-18.6,2],[74.6,-15.4,3],[73.4,.6,3],[78.4,3.4,2]];
  ayri(C,731,r=>{for(const[x,y,n]of G){const a=Math.PI+(r()-.5)*.24,s=.78+.12*r();for(let i=0;i<n;i++){const v=(i-(n-1)/2)*s,q=(i%2?.16:-.04)+(r()-.5)*.12,X=x-Math.sin(a)*v+Math.cos(a)*q,Y=y+Math.cos(a)*v+Math.sin(a)*q,/* ortaya doğru döner: konuşurken birbirini görür */ic=-Math.sign(v)*(.22+.24*r());
    C.add(X,Y,a+ic,{an:A.GROUND,h:Math.min(E.sf(X,Y),E.sf(X+Math.cos(a)*.35,Y+Math.sin(a)*.35)+.10)+.02,fixed:1,no:PF.SKIRT|PF.BAG|PF.PACK|PF.CUP})}}});
  E.sounds.push({x:75,y:-17,k:null,n:8})}

// ------------------------------------------------------------------ SUMODA
/** on kişi gevşek bir çemberde bekler; mini oyun başlayınca yaklaşırlar (src/oyun/drip.js) */
function sumoda(E,W){const{C,col,scene}=E,{x,y}=SUMODA,R=3.5,D=SUMODA.halka=[];ayri(C,2718,r=>{for(let i=0;i<10;i++){const t=.31+i/10*TAU,p=[x+Math.cos(t)*R,y+Math.sin(t)*R],q=C.add(p[0],p[1],t+Math.PI,{an:[A.PHONE,A.CROSS,A.IDLE,A.DRINK,A.CROSS][i%5],drip:1,fixed:1,fem:i%2?0:1,no:PF.BAG|PF.PACK});q.t0=t;q.an1=q.an;D.push(q)}});SUMODA.R=R;
  // ayna, askı ve tabela: çemberin dışında
  const a=Math.PI/2+.31+TAU*.05,k=[x+Math.cos(a)*5.6,y+Math.sin(a)*5.6],f=cer(W,k[0],k[1],a+Math.PI,E.sf(...k));for(const v of[-1.1,1.1]){f.box(0,.80,v,.04,1.6,.04,GRI);f.box(0,.03,v,.5,.05,.05,GRI)}f.box(0,1.6,0,.04,.04,2.24,GRI);const RK=[[.72,.07,.05],[.9,.88,.82],[.08,.10,.22],[.55,.60,.24],[.9,.66,.12],[.35,.16,.40],[.12,.12,.13],[.18,.45,.62]];for(let i=0;i<13;i++)f.box(.0,1.18-.05*(i%3),-.95+i*.158,.40,.72+.1*(i%3),.05,[...RK[i*3%8],FL],.08*Math.sin(i*2.1));for(const v of[-1.1,0,1.1]){const p=f.at(0,v);col.circle(p[0],-p[1],.3)}
  const s=f.at(.0,1.95);W.box(s[0],f.h+.95,-s[1],.05,1.9,.05,0,SIYAH);levha(scene,f.at(.05,1.95),f.h+1.55,a+Math.PI,1.25,.78,768,(g,w,h)=>{g.fillStyle='#f4f1ea';g.fillRect(0,0,w,h);yazi(g,'SuModa',w/2,h*.36,h*.36,'#111',800,'center');yazi(g,'drip check',w/2,h*.72,h*.20,'#b3123a',700,'center')},.12);levha(scene,f.at(.01,1.95),f.h+1.55,a,1.25,.78,128,(g,w,h)=>{g.fillStyle='#e4e0d6';g.fillRect(0,0,w,h)},.05);col.circle(s[0],-s[1],.12);E.sounds.push({x,y,k:'house',v:.34,R:7,n:10})}

// ------------------------------------------------------------------ SUGASTRO
/** G098: altı yuvarlak masada hamur, önde ocaklı tezgâh ve ustası. Masalar ve oturanlar odanın kendi düzeninden */
function sugastro(E){const R=E.rooms.rooms.find(r=>r.id==='fman'),G=new Geo,f=cer(G,FMANF.x,FMANF.y,FMANF.a,R.y),UN=[.95,.94,.90,0],HAMUR=[.91,.82,.63,0],AHSAP=[.62,.43,.25,6],CELIK=[.70,.71,.73,8],BEYAZ=[.93,.93,.92,0],{C,col}=E;
  for(let i=0;i<3;i++)for(const v of[18.2,21.9]){const u=30.6+i*4.2,z=.762,k=i*2+(v>20?1:0);f.sil(u,z,v,z+.012,.40,.40,AHSAP,20);f.sil(u,z+.012,v,z+.018,.30,.33,UN,14);f.sil(u-.05,z+.018,v+.04,z+.026,.20,.20,HAMUR,18);for(let j=0;j<9;j++){const t=j*.7+k,q=.47+.05*(j%2);f.box(u+Math.cos(t)*q,z+.012,v+Math.sin(t)*q,.035,.028,.035,HAMUR,t)}f.sil(u+.24,z,v-.34,z+.07,.07,.11,CELIK,12);f.sil(u+.24,z+.06,v-.34,z+.072,.085,.09,[.42,.17,.10,7],12);const t=k*.9;f.box(u-.12,z+.045,v-.18,.44,.045,.045,AHSAP,t);for(const s of[-1,1])f.box(u-.12+Math.cos(t)*s*.26,z+.045,v-.18+Math.sin(t)*s*.26,.09,.025,.025,[.45,.28,.14,6],t)}
  // ön tezgâh: ocak, tencere, kapatılmış mantı tepsisi
  const tu=28.72,tv=20.05;f.box(tu,.44,tv,.52,.88,2.2,BEYAZ);f.box(tu,.90,tv,.58,.04,2.3,CELIK);f.box(tu,.925,tv-.62,.40,.012,.44,[.03,.03,.035,8]);f.sil(tu,.93,tv-.62,1.13,.15,.16,CELIK,18);f.sil(tu,1.12,tv-.62,1.135,.145,.145,[.90,.86,.76,8],18);for(const s of[-1,1])f.box(tu,1.07,tv-.62+s*.18,.05,.03,.05,[.05,.05,.05,8]);f.box(tu,.935,tv+.42,.42,.02,.80,[.30,.31,.33,8]);for(let i=0;i<5;i++)for(let j=0;j<10;j++){const a=f.at(tu-.16+i*.08,tv+.08+j*.075);G.box(a[0],R.y+.955,-a[1],.034,.026,.034,f.a+.78,HAMUR)}f.sil(tu+.12,.92,tv+.95,1.08,.045,.045,[.55,.10,.05,7],10);f.sil(tu-.08,.92,tv+.98,1.02,.09,.12,[.96,.96,.94,0],14);
  const m=new THREE.Mesh(G.build(),im());m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;R.g.add(m);
  {const a=f.at(tu-.29,tv-1.15),b=f.at(tu+.29,tv-1.15),c=f.at(tu+.29,tv+1.15),d=f.at(tu-.29,tv+1.15),y={y0:R.y-.4,y1:R.y+1.2,low:1};for(const[p,q]of[[a,b],[b,c],[c,d],[d,a]])col.seg(p[0],-p[1],q[0],-q[1],y)}
  ayri(C,808,()=>{const p=f.at(tu-.62,tv+.15);C.add(p[0],p[1],f.a,{an:A.SERVE,h:R.y,room:R,fixed:1,fem:1,top:0xf2f0ea,bot:0x15161a,no:NO|PF.CUP|PF.PRINT|PF.STRIPE,flags:PF.CAP});for(const[u,v,w]of[[32.75,19.2,.6],[36.9,20.9,-2.2]]){const q=f.at(u,v);C.add(q[0],q[1],f.a+w,{an:w>0?A.SERVE:A.IDLE,h:R.y,room:R,fixed:1,no:NO|PF.CUP,top:0xf2f0ea})}});
  const S=new Signs(R.g),n=(u,v)=>[u*Math.cos(f.a)-v*Math.sin(f.a),u*Math.sin(f.a)+v*Math.cos(f.a)],w=f.at(34.9,15.56);S.add('',[w[0],R.y+1.45,w[1]],n(0,-1),.66,.94,{bg:'#f3e9d6',lines:[['SuGastro',1,'#b3261e'],['mantı atölyesi',.55,'#2a2a2a'],['içeride, şimdi',.45,'#6a5a48']],em:.35});
  const o=f.at(tu+.72,tv);SUGASTRO.x=o[0];SUGASTRO.y=o[1];SUGASTRO.h=R.y}
export const SUGASTRO={};
