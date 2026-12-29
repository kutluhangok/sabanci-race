// İp cambazlığının dengesi: ekransız, tools/test.mjs de çalıştırır.
// d: denge (-1 sola düşer, 1 sağa düşer), v: denge hızı, x: yürünen yol (m)
export const YOL=.62,SINIR=1;
export class Denge{
  constructor(L,r=Math.random){this.L=L;this.r=r;this.x=0;this.d=(r()-.5)*.16;this.v=0;this.t=0;this.top=0;this.ru=0;this.rt=1.2;this.hiz=0}
  /** e: -1 sola yaslan, 1 sağa yaslan; yuru: ilerliyor mu. Döner: null, 'dus' ya da 'son' */
  adim(dt,e,yuru){this.t+=dt;if((this.rt-=dt)<=0){this.rt=.9+this.r()*1.5;this.ru=(this.r()-.5)*(2.1+1.5*this.x/this.L)}
    this.hiz+=((yuru?YOL:0)-this.hiz)*(1-Math.exp(-dt*5));const s=this.hiz/YOL;
    this.v+=(2.7*this.d+this.ru*(.55+.45*s)+.34*s*Math.sin(this.t*4.6)+e*3.5-1.15*this.v)*dt;this.d+=this.v*dt;this.x+=this.hiz*dt;this.top+=Math.abs(this.d)*dt;
    if(Math.abs(this.d)>=SINIR)return'dus';if(this.x>=this.L){this.x=this.L;return'son'}return null}
  /** 0-100: düşen yarıda kalır; karşıya geçende sallanma ve oyalanma kırar */
  puan(bitti){if(!bitti)return Math.round(54*this.x/this.L);const s=this.top/Math.max(.1,this.t),bos=Math.max(0,this.t-this.L/YOL-3);return Math.round(Math.max(60,Math.min(100,107-62*s-1.4*bos)))}
}
