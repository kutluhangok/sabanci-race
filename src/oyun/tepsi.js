// Yemekhanede tepsi taşıma: kalabalığın içinden masaya kadar dört kabı dökmeden götür. Düz tuval, kampüs çizilmez. Kurallar tepsi-kural.js'te
import {el,pick} from './oyun.js';import {PHONE,say} from '../device.js';
import {Denge,SURE,TUTUN,YOL} from './tepsi-kural.js';
const W=960,H=440,M=74,cx=W/2,clamp=(v,a,b)=>v<a?a:v>b?b:v,YAZI='"Avenir Next Condensed",Arial'; // M: bir metre kaç piksel
const TEN=['#f0c7a4','#dba37a','#c48a5e','#8f5d3c'],SAC=['#2a2320','#4a3222','#7a5230','#b98a4a','#1c1c22'],UST=['#2f6db0','#8a3d33','#5b8433','#e0d1b0','#4a4c55','#c97a9c','#b9654f','#5a5c86'],ALT=['#2b3150','#4a4c55','#4a3d36','#6b6c74'];
const kisiYap=()=>({ten:pick(TEN),sac:pick(SAC),ust:pick(UST),alt:pick(ALT),bic:Math.random()*4|0,boy:.92+Math.random()*.16,p:Math.random()*6});
export class Tepsi{
  constructor(O){this.O=O;this.full=true}
  start(){const O=this.O,d=this.d=new Denge(O.tohum(1));this.i={};this.cek=0;this.acc=0;this.tik=0;this.sars=0;this.alk=0;this.kac=0;this.yz=null;this.leke=[];this.V=d.K.map(()=>({k:0,r:0}));
    this.H=Array.from({length:18},(_,i)=>({...kisiYap(),x:3+i*3.6+Math.random(),v:Math.random()<.45?-(.25+Math.random()*.5):0,tep:Math.random()<.3}));
    const c=this.c=document.createElement('canvas'),k=this.k=PHONE?1.5:2;c.width=W*k;c.height=H*k;c.style.touchAction='none';this.g=c.getContext('2d');O.root.append(c);
    // parmakla ya da fareyle sürükle: ne kadar çekersen el o kadar bastırır
    let id=null,x0=0;const bit=e=>{if(e.pointerId===id){id=null;this.cek=0}};c.addEventListener('pointerdown',e=>{e.preventDefault();id=e.pointerId;x0=e.clientX;try{c.setPointerCapture(id)}catch{}});c.addEventListener('pointermove',e=>{if(e.pointerId===id)this.cek=clamp((e.clientX-x0)/56,-1,1)});for(const n of['pointerup','pointercancel','lostpointercapture'])c.addEventListener(n,bit);
    if(PHONE){const p=el('div','pd');p.append(O.btn('Sola','KeyA'),O.btn('Sağa','KeyD'),el('span'),O.btn('Hızlan','KeyW','go'));O.root.append(p,O.quit())}else O.root.append(el('p','ip','A D ya da fareyle sürükle: tepsiyi dengele · W: hızlan · Esc: çık'));this.ciz()}
  key(c,b){const m={KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r',KeyW:'u',ArrowUp:'u',Space:'u'}[c];if(m)this.i[m]=b}
  step(dt){this.acc+=Math.min(dt,.05);while(this.acc>=1/120){this.acc-=1/120;this.sub(1/120)}if(!this.O.res)this.ciz()}
  soyle(m,t=1.3,alt=''){this.yz={m,t,alt}}
  sub(dt){const d=this.d,S=this.O.snd,i=this.i;
    if(d.bit){if(this.bitis===undefined)return;d.T+=dt;this.gor(dt);if((this.bitis+=dt)>(d.bit.v?1.15:.9)){this.bitis=undefined;this.son()}return}
    for(const[ad,q]of d.adim(dt,(i.r?1:0)-(i.l?1:0)+this.cek,i.u)){
      if(ad==='adim')S.foot?.(0,.22);
      else if(ad==='geliyor'){this.kim=kisiYap();this.gel=(this.gel||0)+1;S.cal('dikkat',{siddet:.55})}
      else if(ad==='carpti'){this.sars=.35;S.hit?.(.12)}
      else if(ad==='yari'){this.soyle('Yarısı bitti, kalabalık artıyor',1.6);S.cal('gecis')}
      else if(ad==='kurtuldu'){this.kac++;this.soyle(pick(['Kurtardın','Son anda','Az kalsın']),.9);S.cal('olur')}
      else if(ad==='dustu'){Object.assign(this.V[d.K.indexOf(q)],{y:0,x:q.yer*172+this.V[d.K.indexOf(q)].k,vy:-160,s:q.s});this.soyle(pick([q.ad+' gitti','Bütün yemekhane alkışlıyor','Kaşık hâlâ duruyor']),1.4);S.cal('kirildi');if(this.alk<=0)S.cal('alkis');this.alk=1.7}
      else if(ad==='bitti'){this.bitis=0;if(d.bit.v)S.cal('onay')}}
    // kap kaymaya yaklaştıkça tabaklar tıkırdar
    if(d.risk>.72&&(this.tik-=dt)<0){this.tik=.13-.05*Math.min(1,d.risk-.72);S.cal('tabak',{siddet:clamp((d.risk-.6)*1.6,.2,1),perde:.88+Math.random()*.3})}
    this.gor(dt)}
  /** yalnız görünen hareketler: kayan ve düşen kaplar, yürüyenler, sarsıntı */
  gor(dt){const d=this.d;this.sars=Math.max(0,this.sars-dt);this.alk=Math.max(0,this.alk-dt);if(this.yz&&(this.yz.t-=dt)<0)this.yz=null;for(const p of this.H)p.x+=p.v*dt;
    d.K.forEach((q,n)=>{const v=this.V[n];if(!q.d){v.k+=((q.u>0?Math.sign(d.a)*Math.min(1,q.u/TUTUN)*30:0)-v.k)*Math.min(1,dt*14);return}if(v.yer)return;v.y+=v.vy*dt;v.vy+=1500*dt;v.r+=dt*7*v.s;v.x+=v.s*150*dt;if(v.y>62){v.yer=1;this.leke.push({x:d.x+v.x/M,n:q.ad})}})}
  son(){const d=this.d,n=d.bit.n,v=d.bit.v,c=!d.K[0].d;this.O.finish({s:d.puan(),h:!v?(n?'Masa kapıldı':'Tepsi bomboş'):n===4?(d.cor>.9?'Tek damla dökülmedi':'Dört kap da sağlam'):n>1?'Masaya ulaştın':'Bari ekmek var',p:[v?`${n} kap sağlam${c?`, çorbanın yüzde ${Math.round(d.cor*100)} kadarı yerinde`:', çorba yerde'}.`:`Masaya ${Math.max(1,Math.ceil(YOL-d.x))} metre kalmıştı.`,v?`${Math.round(SURE-d.t)} saniye sürdü${this.kac?`, ${this.kac} kez son anda kurtardın`:''}.`:'Sıraya yeniden gir.']})}
  // ---- çizim
  kutu(x,y,w,h,r,c){const g=this.g;g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
  elips(x,y,a,b,c){const g=this.g;g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()}
  /** x,y: ayakların yeri, s: boy katı. o: yuru adım fazı, alkis, sirt arkası dönük, canta, tepsi */
  kisi(x,y,s,p,o={}){const g=this.g,T=this.d.T,z=s*p.boy;g.save();g.translate(x,y);g.scale(z,z);const f=o.yuru?Math.sin(T*8+p.p):0,b=Math.abs(f)*2,kol=(X,a,B)=>{g.strokeStyle=p.ust;g.lineWidth=11;g.lineCap='round';g.beginPath();g.moveTo(X,-88);g.lineTo(a,B);g.stroke();this.elips(a,B,5.500,5.500,p.ten)};
    this.elips(0,2,30,6,'rgba(43,49,80,.20)');g.lineCap='round';g.strokeStyle=p.alt;g.lineWidth=13;for(const k of[-1,1]){g.beginPath();g.moveTo(k*8,-46);g.lineTo(k*8+k*f*9,-5);g.stroke();this.elips(k*8+k*f*9+2,-2,9,4,'#2b2a30')}
    g.translate(0,-b);if(o.canta&&!o.sirt)this.kutu(-30,-104,60,56,14,'#8a3d33');const e=o.alkis?Math.sin(T*22+p.p)*5:0;if(!o.alkis&&!o.tepsi){kol(-20,-25-f*7,-54);kol(20,25-f*7,-54)}
    if(p.bic===1&&!o.sirt)this.kutu(-19,-134,38,46,[17,17,8,8],p.sac);this.kutu(-22,-102,44,62,13,p.ust);this.kutu(-22,-60,44,20,[0,0,9,9],'rgba(43,49,80,.14)');if(o.alkis){kol(-20,-5-e,-84);kol(20,5+e,-84)}if(o.tepsi){kol(-20,-15,-70);kol(20,15,-70);this.kutu(-24,-76,48,5,2,'#8f3a2a');this.elips(-8,-79,9,3,'#fff');this.kutu(6,-90,8,14,2,'#f7f9fb')}
    this.kutu(-6,-112,12,14,4,p.ten);this.elips(0,-122,16,18,p.ten);g.fillStyle=p.sac;g.beginPath();if(o.sirt)g.ellipse(0,-124,17,18,0,0,7);else g.ellipse(0,-127,17,15,0,Math.PI*.98,Math.PI*2.02);g.fill();if(p.bic===2)this.elips(0,-144,8,7,p.sac);if(p.bic===3&&!o.sirt){this.kutu(-18,-139,36,10,[9,9,0,0],p.alt);this.kutu(0,-131,25,4,2,p.alt)}
    if(!o.sirt){this.elips(-6,-121,1.900,2.400,'#2b2a30');this.elips(6,-121,1.900,2.400,'#2b2a30');if(o.alkis)this.elips(0,-112,4,3,'#8a3d33')}if(o.canta&&o.sirt)this.kutu(-27,-104,54,60,14,'#8a3d33'),this.kutu(-17,-78,34,26,7,'#a95444');g.restore()}
  salon(z){const g=this.g,d=g.createLinearGradient(0,0,0,300);d.addColorStop(0,'#d9cfbd');d.addColorStop(1,'#efe6d3');g.fillStyle=d;g.fillRect(0,0,W,300);const f=g.createLinearGradient(0,300,0,H);f.addColorStop(0,'#b9ab95');f.addColorStop(1,'#d3c6b0');g.fillStyle=f;g.fillRect(0,300,W,H-300);
    for(let i=-1;i<6;i++){const x=i*230-(z*.5)%230;g.save();g.beginPath();g.roundRect(x+46,44,150,166,[14,14,0,0]);g.clip();const s=g.createLinearGradient(0,44,0,210);s.addColorStop(0,'#6fa3cf');s.addColorStop(1,'#dfe9ee');g.fillStyle=s;g.fillRect(x+46,44,150,166);this.elips(x+80,196,52,40,'#77a03f');this.elips(x+168,204,60,44,'#5b8433');g.restore();
      g.fillStyle='#8a7a6a';for(const q of[95,145])g.fillRect(x+q,44,4,166);g.fillRect(x+46,112,150,4);for(let k=0;k<7;k++){g.fillStyle=k%2?'#e0d1b0':'#a95444';g.fillRect(x-14,k*43,34,43)}g.fillStyle='rgba(43,49,80,.10)';g.fillRect(x+12,0,8,300)}
    // arkada yemek yiyenler
    for(let i=-1;i<7;i++){const n=i+Math.floor(z*.68/210),x=i*210-(z*.68)%210,c=UST[((n*5)%8+8)%8],e=UST[((n*3+2)%8+8)%8],t=SAC[((n*7)%5+5)%5];for(const[k,u]of[[34,c],[96,e]]){const b=Math.sin(this.d.T*1.7+n+k)*1.5;this.kutu(x+k-14,232,28,40,9,u);this.elips(x+k,222+b,11,12,TEN[((n+k)%4+4)%4]);this.elips(x+k,216+b,11.500,8,t)}this.kutu(x+4,264,124,8,3,'#8a7a6a');this.kutu(x+22,272,6,26,0,'#6b6c74');this.kutu(x+104,272,6,26,0,'#6b6c74');this.elips(x+34,263,9,2.500,'#fff');this.elips(x+96,263,9,2.500,'#fff')}
    g.strokeStyle='rgba(74,61,54,.16)';g.lineWidth=2;for(let i=-1;i<9;i++){const x=i*130-z%130;g.beginPath();g.moveTo(x+60,300);g.lineTo(x-40,H);g.stroke()}for(const y of[318,348,394]){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}}
  ciz(){const g=this.g,d=this.d,z=d.x*M,T=d.T,o=d.ol;g.setTransform(this.k,0,0,this.k,0,0);g.textBaseline='middle';this.salon(z);
    for(const l of this.leke){const x=cx+(l.x-d.x)*M;if(x<-80||x>W+80)continue;this.elips(x,418,44,8,{Çorba:'#ffb46b',Pilav:'#ffe3b0',Ayran:'#f6f1e6',Tatlı:'#8a4b20'}[l.n]);this.elips(x+20,414,9,3,'#fff')}
    for(const p of this.H){const x=cx+(p.x-d.x)*M*.82+20;if(x>-60&&x<W+60)this.kisi(x,324,.94,p,{yuru:p.v!==0,alkis:this.alk>0,tepsi:p.tep})}
    const mx=cx+(YOL-d.x)*M;if(mx<W+200){this.elips(mx,372,170,9,'rgba(43,49,80,.18)');this.kutu(mx-158,316,8,54,2,'#6b6c74');this.kutu(mx+150,316,8,54,2,'#6b6c74');this.kutu(mx-176,304,352,14,5,'#a3573f');this.kutu(mx-176,304,352,4,2,'#ba7859');if(!d.bit){g.font='800 24px '+YAZI;g.textAlign='center';this.kutu(mx-66,252,132,34,8,'#5b8433');g.fillStyle='#fff';g.fillText('BOŞ MASA',mx,270)}}
    // çarpacak olan, ittiği yönün tersinden gelir
    if(o){const p=clamp(1-o.t/1.1,0,1),ger=o.v?-o.t*260:0;if(o.tur==='islak'){const x=cx+(o.t>0?o.t:o.t*1.2)*1.62*M;this.elips(x,412,92,13,'rgba(111,163,207,.75)');this.elips(x-20,409,34,4,'rgba(255,255,255,.6)');g.fillStyle='#FFD3A0';g.beginPath();g.moveTo(x+96,352);g.lineTo(x+122,410);g.lineTo(x+70,410);g.fill();g.fillStyle='#2b2a30';g.font='800 26px '+YAZI;g.textAlign='center';g.fillText('!',x+96,392)}
      else this.kisi(cx-o.y*(226+(1-p*p)*380+ger),500,2.05,this.kim,{yuru:o.t>0,sirt:o.tur!=='kisi',canta:o.tur==='canta'})}
    this.tepsi(T);this.gosterge(o)}
  tepsi(T){const g=this.g,d=this.d,b=d.bit?.v?clamp(this.bitis/.75,0,1):0,y=b*b*(3-2*b),r=d.risk,sal=this.sars>0?Math.sin(T*70)*7*this.sars/.35:0,tit=!d.bit&&r>.72?Math.min(2.2,(r-.72)*5):0;g.save();g.translate(cx+sal,362+Math.sin(d.faz)*2.5*(1-y)-y*66);g.rotate(d.a*(1-y));g.scale(1-.12*y,1-.12*y);
    if(y<.98)for(const s of[-1,1]){g.globalAlpha=1-y;g.strokeStyle='#2b3f8a';g.lineWidth=40;g.lineCap='round';g.beginPath();g.moveTo(s*196,112);g.lineTo(s*172,44);g.stroke();this.elips(s*164,16,22,22,'#dba37a');g.globalAlpha=1}
    this.kutu(-172,-8,344,20,9,'#8a3d33');this.kutu(-160,-8,320,5,2,'#b9654f');
    d.K.forEach((q,n)=>{if(q.d)return;const v=this.V[n],x=q.yer*172+v.k;g.save();g.translate(x+Math.sin(T*61+n*2)*tit,-8-Math.abs(Math.sin(T*47+n))*tit*.7);g.rotate(q.u>0?d.a*.35:0);this.kap(q.ad);g.restore();if(q.u>.04){g.save();g.translate(x,-78);g.rotate(-d.a);this.elips(0,0,15,15,'#fff');g.strokeStyle='#d63a2a';g.lineWidth=5;g.beginPath();g.arc(0,0,15,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(1-q.u/TUTUN,0,1));g.stroke();g.fillStyle='#d63a2a';g.font='800 20px '+YAZI;g.textAlign='center';g.fillText('!',0,1);g.restore()}});g.restore();
    d.K.forEach((q,n)=>{const v=this.V[n];if(!q.d||v.yer)return;g.save();g.translate(cx+v.x,350+v.y);g.rotate(v.r);this.kap(q.ad);g.restore()})}
  gosterge(o){const g=this.g,d=this.d,bw=340,A=clamp(d.a/.6,-1,1),L=d.kalan.map(q=>q.sinir),kr=Math.min(...L,.6)/.6,r=d.risk,uy=!d.bit&&r>.72;
    if(uy){const q=g.createRadialGradient(cx,H/2,H*.55,cx,H/2,W*.62);q.addColorStop(0,'rgba(214,58,42,0)');q.addColorStop(1,`rgba(214,58,42,${(.34*clamp((r-.72)*2.2,0,1)).toFixed(3)})`);g.fillStyle=q;g.fillRect(0,0,W,H)}
    this.kutu(cx-bw/2-12,14,bw+24,34,9,uy&&Math.sin(d.T*24)>0?'rgba(138,34,24,.92)':'rgba(43,49,80,.86)');this.kutu(cx-bw/2,26,bw,10,3,'#d63a2a');this.kutu(cx-bw/2*kr,26,bw*kr,10,3,'#ffb46b');this.kutu(cx-bw/2*kr*.72,26,bw*kr*.72,10,3,'#77a03f');g.fillStyle='rgba(255,255,255,.85)';for(const s of L)for(const k of[-1,1])g.fillRect(cx+k*s/.6*bw/2-1,23,2,16);this.kutu(cx+A*bw/2-5,20,10,22,4,'#fff');
    const kal=Math.max(0,Math.ceil(YOL-d.x)),sn=Math.max(0,Math.ceil(d.t)),et=(t,x,al,c='#2b3150')=>{g.font='800 24px '+YAZI;const w=g.measureText(t).width+22;this.kutu(al==='left'?x-11:x-w+11,16,w,32,8,'rgba(255,255,255,.78)');g.textAlign=al;g.fillStyle=c;g.fillText(t,x,33)};et(kal+' m',28,'left');et(sn+' sn',W-28,'right',d.t<10?'#c8281a':'#2b3150');
    this.kutu(28,56,120,5,2,'rgba(43,49,80,.25)');this.kutu(28,56,120*d.zor,5,2,'#5b8433');
    const gir=d.gir>0,uyari=o&&!o.v,m=gir?'Tepsiyi masaya götür':uyari?o.n:this.yz?.m,alt=gir?say('A ve D ile dengede tut, W ile hızlan','Parmağını tepside kaydır ya da düğmelere bas'):uyari&&this.gel<4?(o.y<0?say('D ile karşıla','Sağa bas'):say('A ile karşıla','Sola bas')):'';if(!m)return;
    g.textAlign='center';g.font='800 32px '+YAZI;const w1=g.measureText(m).width;g.font='700 20px '+YAZI;const w=Math.max(w1,alt?g.measureText(alt).width:0)+44,h=alt?76:50;this.kutu(cx-w/2,74,w,h,10,'rgba(43,49,80,.90)');g.fillStyle='#fff';g.font='800 32px '+YAZI;g.fillText(m,cx,100);if(alt){g.font='700 20px '+YAZI;g.fillStyle='#ffe3b0';g.fillText(alt,cx,130)}
    if(uyari){const s=o.y,y=74+h/2;g.fillStyle='#FFD3A0';g.beginPath();g.moveTo(cx+s*(w/2+52),y);g.lineTo(cx+s*(w/2+14),y-20);g.lineTo(cx+s*(w/2+14),y+20);g.fill()}}
  kap(n){const g=this.g;if(n==='Çorba'){const c=this.d.cor;g.fillStyle='#fff';g.beginPath();g.moveTo(-30,-26);g.lineTo(30,-26);g.quadraticCurveTo(24,0,12,0);g.lineTo(-12,0);g.quadraticCurveTo(-24,0,-30,-26);g.fill();g.save();g.translate(0,-22+(1-c)*9);g.rotate(-this.d.a*.8);this.elips(0,0,25*(.6+.4*c),4.500,'#e08a2e');g.restore()}
    else if(n==='Pilav'){this.kutu(-30,-8,60,8,4,'#fff');g.fillStyle='#f0d99a';g.beginPath();g.arc(0,-8,21,Math.PI,0);g.fill();this.elips(-6,-20,2.500,1.500,'#c9973f');this.elips(7,-16,2.500,1.500,'#c9973f')}
    else if(n==='Ayran'){g.fillStyle='#f7f9fb';g.beginPath();g.moveTo(-15,-46);g.lineTo(15,-46);g.lineTo(11,0);g.lineTo(-11,0);g.fill();g.fillStyle='#2f6db0';g.fillRect(-13,-30,26,13);this.elips(0,-46,14,3,'#fff')}
    else{this.kutu(-24,-7,48,7,3,'#fff');this.kutu(-16,-23,32,16,3,'#8a4b20');this.kutu(-16,-23,32,5,2,'#a8642f');g.fillStyle='#7fbf4d';g.fillRect(-8,-26,16,4)}}
}
