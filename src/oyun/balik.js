// Gölde balık tutma: at, bekle, vur, çek. Çekerken tek kural var: balık yorulunca sar, direnince bırak. İlk balık hiç kaçmaz.
import {el,pick} from './oyun.js';import {PHONE,say} from '../device.js';
/** ad, değer, ağırlık, zorluk (0..1), söz */
export const AV=[['Sazan',12,20,.35,'Göldeki en eski öğrenci.'],['Kızılkanat',10,20,.3,'Küçük ama kendinden emin.'],['Turna',26,6,.85,'Bu nasıl bu göle girdi?'],['Koi',22,7,.6,'Rektörlük bunun peşine düşer.'],['Tek terlik',5,12,.15,'Eşi hâlâ yurtta.'],['Öğrenci kartı',9,10,.2,'Kapıda kalan biri var.'],['Kablosuz kulaklık',14,8,.3,'Sol teki. Hep sol teki.'],['Islak ders notu',7,12,.15,'Yarısı okunuyor, yine de sınavda işe yarar.'],['2014 model telefon',16,6,.4,'Şarjı yüzde 34.'],['Yemekhane tepsisi',8,9,.45,'Çok ağır geldi.'],['Kayıp USB',18,5,.25,'İçinde "tez_son_SON_v7" var.'],['Altın kep püskülü',34,2.500,.9,'Mezuniyetten uçup gelmiş.']];
const W=640,H=360,SU=132,clamp=(v,a,b)=>v<a?a:v>b?b:v,F=(g,n,b=800)=>{g.font=b+' '+n+'px "Avenir Next Condensed",Arial'};
const ADIM=[['bos','1 At'],['bek','2 Bekle'],['vur','3 Vur'],['cek','4 Çek']];
export class Balik{
  constructor(O){this.O=O;this.free=true}
  start(){const O=this.O;this.t=60;this.pt=0;this.L=[];this.T=0;this.kol=new Set(O.store.get('gol',[]));this.f='bos';this.bas=false;this.dir=0;this.ger=0;this.yol=0;this.don=0;this.m='';this.mt=0;this.ilk=true;const c=this.c=document.createElement('canvas');c.width=W*1.5;c.height=H*1.5;this.g=c.getContext('2d');O.root.append(c);if(PHONE)O.root.append(O.btn('Olta','Space','go olta'),O.quit());else O.root.append(el('p','ip','Tek tuş: Boşluk ya da fare · Esc: çık'));c.onpointerdown=e=>{e.preventDefault();this.key('Space',true)};this.up=()=>this.key('Space',false);addEventListener('pointerup',this.up)}
  stop(){removeEventListener('pointerup',this.up)}
  sec(){if(this.ilk)return AV[0];let r=Math.random()*AV.reduce((a,v)=>a+v[2],0);for(const v of AV)if((r-=v[2])<=0)return v;return AV[0]}
  not(m,t=1.5){this.m=m;this.mt=t}
  /** oltayı suya bırak: şamandıra bir süre sonra batar */
  at(){this.f='bek';this.w=this.ilk?2:1.2+Math.random()*2.6;this.at_=.45;this.O.snd.foot?.(3,.5)}
  key(c,b){if(c!=='Space'&&c!=='KeyE'&&c!=='Enter')return;this.bas=b;if(!b)return;if(this.f==='bos')this.at();else if(this.f==='bek')this.not('Daha batmadı');else if(this.f==='vur'){this.f='cek';this.v=this.sec();this.ger=0;this.yol=0;this.dir=0;this.faz=0;this.ft=this.ilk?2.6:1.3;this.mt=0;this.O.snd.beep(740,.08)}}
  step(dt){this.T+=dt;if(!this.ilk)this.t-=dt;this.mt-=dt;if(this.at_>0)this.at_-=dt;
    if(this.f==='bek'){if((this.w-=dt)<=0){this.f='vur';this.w=this.ilk?1e9:1.15;this.O.snd.beep(980,.12)}}
    else if(this.f==='vur'){if((this.w-=dt)<=0){this.not('Yemi alıp gitti');this.O.snd.beep(230,.15);this.at()}}
    else if(this.f==='cek'){const z=this.v[3];/* faz 0: yoruldu, sar · 1: direniyor, bırak */if((this.ft-=dt)<=0){this.faz^=1;this.ft=this.faz?.8+z*.8+Math.random()*.4:1.5-z*.5+Math.random()*.7;this.tol=.38;if(this.faz)this.O.snd.beep(300,.07)}if(this.tol>0)this.tol-=dt;
      if(this.bas){this.yol+=dt*(this.faz?.04:.46-.17*z);if(this.faz&&!(this.tol>0))this.ger+=dt*(this.ilk?.45:.95+z*.7);else if(!this.faz)this.ger-=dt*.25}else{this.ger-=dt*.9;this.yol-=dt*(this.faz?.05+z*.05:.015)}
      if(this.ilk)this.ger=Math.min(this.ger,.93);this.ger=clamp(this.ger,0,1);this.yol=clamp(this.yol,0,1);if(this.ger>=1){this.f='bos';this.not('İp koptu: direnirken sardın',2);this.O.snd.beep(190,.25)}else if(this.yol>=1)this.tut()}
    this.ciz();if(this.t<=0&&this.f!=='cek'||this.t<-8)this.son()}
  tut(){const v=this.v,nw=!this.kol.has(v[0]);this.kol.add(v[0]);this.O.store.set('gol',[...this.kol]);this.L.push(v[0]);this.pt+=v[1]+(nw?5:0);this.f='bos';this.not(v[0]+(nw?', koleksiyona girdi':'')+(this.ilk?'. Süre şimdi başladı':''),2.4);this.ilk=false;this.O.ui.msg(v[0],v[4],2);this.O.snd.beep(880,.1);setTimeout(()=>this.O.snd.beep(1320,.16),110)}
  son(){const n=this.L.length,C=new Map();for(const a of this.L)C.set(a,(C.get(a)||0)+1);this.O.finish({s:Math.min(100,this.pt*.82),h:n?`${n} şey çıkardın`:'Göl kazandı',p:[n?[...C].map(([a,k])=>k>1?`${k} ${a.toLocaleLowerCase('tr')}`:a.toLocaleLowerCase('tr')).join(', ')+'.':'Kazlar bile güldü.',`Göl koleksiyonu ${this.kol.size} / ${AV.length}`]})}
  /** ekrandaki tek satırlık yönerge: [yazı, renk] */
  yonerge(){const t=say('BOŞLUK','OLTA');if(this.f==='bos')return[t+'\''+say('a','ya')+' bas: oltayı at','#ffd84a'];if(this.f==='bek')return['Bekle, şamandıra batınca bas','#dfe8ee'];if(this.f==='vur')return['ŞİMDİ BAS!','#ffd84a'];return this.faz?['BIRAK, balık direniyor','#ff6a5e']:['BASILI TUT, yoruldu','#3ddc7a']}
  ciz(){const g=this.g,T=this.T,cek=this.f==='cek',vur=this.f==='vur',far=470,near=214,bx=cek?far-this.yol*(far-near):far,at=this.at_>0?1-this.at_/.45:1,X=this.f==='bek'&&at<1?186+(bx-186)*at:bx,by=SU+Math.sin(T*2.1)*2.5+(vur?17+Math.sin(T*24)*3:0)+(cek?6+(this.faz?Math.sin(T*26)*5:0):0)-(at<1?Math.sin(at*Math.PI)*70:0);g.setTransform(1.5,0,0,1.5,0,0);g.clearRect(0,0,W,H);g.save();g.beginPath();g.roundRect(0,0,W,H,14);g.clip();g.fillStyle='rgba(10,16,24,.82)';g.fillRect(0,0,W,H);
    const q=g.createLinearGradient(0,SU,0,H);q.addColorStop(0,'#26789a');q.addColorStop(1,'#08263a');g.fillStyle=q;g.beginPath();g.moveTo(0,H);g.lineTo(0,SU);for(let x=0;x<=W;x+=14)g.lineTo(x,SU+Math.sin(x*.045+T*1.7)*2.6);g.lineTo(W,H);g.fill();
    const bal=(x,y,s,c,y_=1)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,17*s,7*s,0,0,7);g.fill();g.beginPath();g.moveTo(x+14*s*y_,y);g.lineTo(x+27*s*y_,y-8*s);g.lineTo(x+27*s*y_,y+8*s);g.fill()};
    for(let i=0;i<3;i++)bal((i*213+T*(14+i*5))%(W+80)-40,214+i*18,.8,'rgba(4,18,30,.45)',-1);
    g.fillStyle='#6b4a2c';g.fillRect(0,SU-24,108,12);for(const x of[20,84])g.fillRect(x,SU-14,9,86);const uz=cek?this.ger*18+(this.faz?Math.sin(T*30)*2:4):0,tx=186,ty=46+uz;g.strokeStyle='#d9b27a';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(66,SU-32);g.quadraticCurveTo(130,62-uz*.3,tx,ty);g.stroke();
    if(this.f!=='bos'){g.strokeStyle=cek&&this.ger>.6?'#ff6a5e':'rgba(255,255,255,.8)';g.lineWidth=1.8;g.beginPath();g.moveTo(tx,ty);g.quadraticCurveTo((tx+X)/2,(ty+by)/2+(cek?(this.bas?4:34):34),X,by-9);g.stroke();
      if(cek||vur){const s=cek?1.15:.9;g.strokeStyle='rgba(255,255,255,.45)';g.beginPath();g.moveTo(X,by);g.lineTo(X+6,by+40);g.stroke();bal(X+20,by+44,s,cek?(this.faz?'#ff8a6e':'#8fe0b0'):'#0b2a3c');if(vur||this.faz){g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=2;for(const r of[15,26]){g.beginPath();g.ellipse(X,SU+2,r+4*Math.sin(T*18),4,0,0,7);g.stroke()}}}
      g.fillStyle='#fff';g.beginPath();g.arc(X,by,10,0,7);g.fill();g.fillStyle='#e0402c';g.beginPath();g.arc(X,by,10,Math.PI,0);g.fill();if(vur){g.fillStyle='#ffd84a';g.textAlign='center';F(g,54);g.fillText('!',X,by-34)}}
    // adım şeridi
    g.textBaseline='middle';g.textAlign='center';ADIM.forEach(([k,n],i)=>{const on=k===this.f,x=16+i*88;g.fillStyle=on?'#ffd84a':'rgba(255,255,255,.14)';g.beginPath();g.roundRect(x,12,82,28,6);g.fill();g.fillStyle=on?'#14181d':'#cfd8df';F(g,18,700);g.fillText(n,x+41,27)});g.textAlign='right';F(g,21);g.fillStyle=this.t<10?'#ff6a5e':'#ffd84a';g.fillText(this.ilk?'Deneme':Math.max(0,Math.ceil(this.t))+' sn',W-(PHONE?18:18),26);g.fillStyle='#fff';g.fillText(this.L.length+' av',W-18,52);
    // yönerge ve ip gerginliği
    g.textAlign='center';const[m,r]=this.yonerge();if(cek||vur){g.fillStyle=r;g.beginPath();g.roundRect(W/2-190,254,380,52,10);g.fill();g.fillStyle='#10161c'}else g.fillStyle=r;F(g,cek||vur?31:28);g.fillText(m,W/2,281);
    if(cek){g.textAlign='left';F(g,17,700);g.fillStyle='#fff';g.fillText('İp',W/2-190,330);g.fillStyle='rgba(255,255,255,.2)';g.beginPath();g.roundRect(W/2-166,323,356,14,7);g.fill();g.fillStyle=this.ger>.6?'#ff5a4a':'#ffd84a';g.beginPath();g.roundRect(W/2-166,323,Math.max(14,356*this.ger),14,7);g.fill()}else if(this.mt>0){F(g,20,700);g.fillStyle='#fff';g.fillText(this.m,W/2,328)}g.restore()}
}
