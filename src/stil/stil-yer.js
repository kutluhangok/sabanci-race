// Drift bölgeleri ve hız kameraları: yerleri, sınırları ve kuralları. Koordinatlar x doğu, y kuzey (metre), yol çizgisinden alındı.
// Yalnız hesap; işaretleri stil-efekt.js çizer. Yeni yer: listeye satır ekle, kimliği (id) sonradan değiştirme, rekor onunla saklanır
import {kayma} from './kayma.js';
/** p: yolun ortası, iki ucu kapıdır. Göbek gibi alanlarda p yerine c merkez ve R yarıçap. s: bir, iki, üç ok için gereken puan */
export const BOLGE=[
  {id:'gobek',ad:'Göbek',c:[-188.8,87.3],R:36,sure:25,s:[500,1300,2400]},
  {id:'golyolu',ad:'Göl üstü',s:[350,900,1600],p:[[-215.6,582.2],[-225,574.8],[-232.3,565.3],[-236.8,554.4],[-235,542.5],[-231.2,531.2],[-220.8,527.1],[-209,529.7],[-197.1,530.6],[-185.1,530.8],[-173.1,530.2],[-161.4,527.8],[-152.6,520.3],[-151.3,508.4],[-152.1,496.5]]},
  {id:'orman',ad:'Orman',s:[350,900,1600],p:[[621.6,438.7],[618.6,450.2],[624.9,459.6],[636.4,462.7],[647.8,466.6],[659.1,470.5],[670.1,475.1],[680,481.8],[682.9,493.2],[681.6,505.1],[678.9,516.8],[676.3,528.5],[673.6,540.2],[670.2,551.7],[664.6,562.3]]},
  {id:'kuzey',ad:'Kuzey virajları',s:[350,900,1600],p:[[150.6,737],[138.9,738.7],[127.1,736.6],[115.5,733.5],[104,730.1],[92.7,725.9],[81.5,721.8],[69.8,719.2],[58.7,714.8],[47.4,711],[36.9,715.5],[29.1,724.7],[19.5,731.6],[7.7,731.6],[-3.6,727.7]]},
  {id:'kule',ad:'Kule yokuşu',s:[300,750,1400],p:[[-60,254.8],[-58.1,242.9],[-55.6,231.2],[-49.2,221.1],[-45.8,209.6],[-43.3,197.9],[-41.5,186.1],[-46.1,175.4],[-55.4,167.8],[-65,160.6],[-74.6,153.4],[-84.2,146.3],[-93.8,139.1],[-103.4,131.9],[-113,124.7]]}];
/** x, y, yolun yönü, w yarım genişlik; s: km/s */
export const KAMERA=[
  {id:'sunum',ad:'SUNUM düzlüğü',x:66.2,y:-274.5,a:-2.955,w:4.5,s:[80,115,150]},
  {id:'orta',ad:'Orta yol',x:-9.5,y:111.6,a:.074,w:4.5,s:[70,100,130]},
  {id:'bati',ad:'Batı yolu',x:-491,y:-66,a:1.971,w:4.6,s:[90,130,170]},
  {id:'dogu',ad:'Orman girişi',x:350.8,y:-171.3,a:.917,w:3,s:[80,110,140]}];
export const okSay=(s,v)=>s.filter(q=>v>=q).length;
/** yolun üstündeki yer: u baştan metre (uçların dışında eksi ya da boydan büyük), v yana uzaklık, L boy */
export function yerel(P,x,y){let b=null,bd=1e9,L=0;const n=P.length-1;for(let i=0;i<n;i++){const[ax,ay]=P[i],dx=P[i+1][0]-ax,dy=P[i+1][1]-ay,l=Math.hypot(dx,dy),t0=((x-ax)*dx+(y-ay)*dy)/(l*l),t=Math.max(i?0:-9,Math.min(i<n-1?1:9,t0)),d=Math.hypot(ax+dx*t-x,ay+dy*t-y);if(d<bd){bd=d;b={u:L+t*l,v:d}}L+=l}b.L=L;return b}
export class Yerler{
  /** olay(ad, veri): 'gir' 'bitti' 'cikti' 'kamera' */
  constructor(olay){this.olay=olay||(()=>{});this.B=BOLGE.map(b=>({b,ic:undefined}));this.K=KAMERA.map(k=>({k,u:undefined,w:0}));this.on=null}
  sifir(){for(const q of this.B)q.ic=undefined;for(const q of this.K)q.u=undefined;this.on=null}
  adim(dt,p){const x=p.x,y=-p.z;
    // bölge: dışarıdan içeri girince başlar, öbür uçtan çıkınca ya da süre dolunca biter
    for(const q of this.B){const b=q.b;let ic,dis;if(b.c){const d=Math.hypot(x-b.c[0],y-b.c[1]);ic=d<b.R;dis=d>b.R+5}else{if(Math.abs(x-b.p[0][0])>420||Math.abs(y-b.p[0][1])>420){q.ic=false;continue}const l=yerel(b.p,x,y);ic=l.u>=0&&l.u<=l.L&&l.v<9;dis=l.u<0||l.u>l.L||l.v>15;q.v=l.v}
      if(ic&&q.ic===false&&!this.on&&p.speed>5){this.on={q,b,p:0,t:0,bos:0};this.olay('gir',b)}
      if(ic||dis)q.ic=ic;
      const o=this.on;if(o?.q===q){o.t+=dt;o.p+=kayma(p,dt,true);o.bos=p.speed<2?o.bos+dt:0;if(o.bos>2.5||dis&&!b.c&&q.v>15){this.on=null;this.olay('cikti',b)}else if(dis||b.sure&&o.t>b.sure){this.on=null;this.olay('bitti',{b,puan:Math.round(o.p),ok:okSay(b.s,o.p)})}}}
    for(const q of this.K){const k=q.k,dx=x-k.x,dy=y-k.y;q.w-=dt;if(Math.abs(dx)>40||Math.abs(dy)>40){q.u=undefined;continue}const c=Math.cos(k.a),s=Math.sin(k.a),u=dx*c+dy*s,v=-dx*s+dy*c,o=q.u;q.u=u;if(o===undefined||o*u>0||Math.abs(v)>k.w+1.5||q.w>0||p.speed<8)continue;q.w=4;const h=Math.round(p.speed*3.6);this.olay('kamera',{k,hiz:h,ok:okSay(k.s,h)})}}
}
