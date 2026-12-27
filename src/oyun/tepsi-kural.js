// Tepsi taşımanın kuralları: denge, çarpanlar, düşen kaplar, puan. Ekran ve ses yok; npm test sanal oyuncularla dener.
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const YOL=62,SURE=45;
/** ad, tepsideki yer (-1..1), kaymaya başladığı eğim (radyan) */
export const KAP=[['Çorba',-.56,.40],['Pilav',-.19,.52],['Ayran',.20,.36],['Tatlı',.57,.47]];
/** yazı, gücü, ekranda ne göründüğü */
export const OLAY=[['Pardon!',.95,'kisi'],['Sırtında kocaman çanta var',1.15,'canta'],['Arkadaşının omzuna vurdu',1.05,'kisi'],['Biri geri geri geliyor',1.1,'geri'],['Yer ıslakmış',1.2,'islak']];
/** ayar: [yolun başında, sonunda]. dev: eğimin kendini büyütmesi, sal: adımın sallaması, guc: çarpmanın gücü, ara: iki çarpma arası sn */
export const AYAR={dev:[1,2.2],sal:[.40,.95],guc:[.45,.70],ara:[3.3,1.9]};
export const EL=3.4,SURTUN=1.9; // elin gücü, sallanmanın sönmesi
export const TUTUN=.50; // sınırı aşan kap bu kadar saniye kayar, sonra düşer: kurtarmak için pay
export class Denge{
  constructor(r=Math.random){Object.assign(this,{r,x:0,v:0,a:0,w:0,t:SURE,T:0,faz:0,gir:1.4,cor:1,ol:null,ne:2.6,son:null,bit:null,yari:false,teh:0});this.K=KAP.map(([ad,yer,sinir])=>({ad,yer,sinir,u:0,d:0}))}
  /** 0 yolun başı, 1 sonu: kalabalık arttıkça zorlaşır */
  get zor(){return clamp(this.x/YOL,0,1)}
  get kalan(){return this.K.filter(q=>!q.d)}
  /** 0-1: ilk düşecek kabın sınırına ne kadar yakın; 1 ve üstünde kap kayıyor */
  get risk(){const L=this.kalan;return L.length?Math.abs(this.a)/Math.min(...L.map(q=>q.sinir)):0}
  /** el: -1 sola, 1 sağa (parmakla ara değer de olur), hizli: hızlan. Dönüş: bu adımda olanlar [ad, ayrıntı] */
  adim(dt,el=0,hizli=false){const E=[],q=(k,z=this.zor)=>AYAR[k][0]+(AYAR[k][1]-AYAR[k][0])*z;if(this.bit)return E;this.T+=dt;if(this.gir>0){this.gir-=dt;return E}
    this.t-=dt;this.v+=((hizli?2.5:1.62)-this.v)*dt*3;this.x+=this.v*dt;const h=this.v/1.62,f=this.faz;this.faz+=dt*7.4*h;if(Math.floor(f/Math.PI)!==Math.floor(this.faz/Math.PI))E.push(['adim']);
    if(!this.yari&&this.x>YOL/2){this.yari=true;E.push(['yari'])}
    // ters sarkaç: eğim kendini büyütür, adım ve kalabalık iter
    const s=q('sal')*h,k=this.a*q('dev')+Math.sin(this.faz)*.55*s+Math.sin(this.T*2.3)*.45*s-this.w*SURTUN+clamp(el,-1,1)*EL;
    if(this.ol){const o=this.ol;o.t-=dt;if(o.t<=0&&!o.v){o.v=1;this.w+=o.y*o.g;E.push(['carpti',o])}if(o.t<-.6)this.ol=null}
    else if((this.ne-=dt)<0&&this.x<YOL-4){const o=OLAY[this.r()*OLAY.length|0];this.ol={n:o[0],g:o[1]*q('guc')*(.85+.15*h),tur:o[2],y:this.r()<.5?-1:1,t:1.1};this.ne=q('ara')*(.75+this.r()*.5);E.push(['geliyor',this.ol])}
    this.w+=k*dt;this.a=clamp(this.a+this.w*dt,-.75,.75);if(Math.abs(this.a)>=.75)this.w*=-.2;const A=Math.abs(this.a);if(A>.17&&!this.K[0].d)this.cor=Math.max(0,this.cor-dt*(A-.17)*1.6);
    for(const p of this.K){if(p.d)continue;p.u=A>p.sinir?p.u+dt:Math.max(0,p.u-dt*2);if(p.u>TUTUN){p.d=1;p.s=Math.sign(this.a);E.push(['dustu',p])}}
    // tehlikeden dönüş: kap kaymaya başlamıştı, düşmeden toparlandı
    const n=this.kalan,c=Math.max(0,...n.map(p=>p.u));if(c>.12)this.teh=1;else if(this.teh&&c===0&&this.risk<.55){this.teh=0;E.push(['kurtuldu'])}if(E.some(e=>e[0]==='dustu'))this.teh=0;
    if(this.x>=YOL||this.t<=0||!n.length){this.bit={v:this.x>=YOL,n:n.length};E.push(['bitti'])}return E}
  /** kap başına 20, dökülmeyen çorba 8, çabukluk 12; masaya varmadan bitti ise en çok 38 */
  puan(){const n=this.kalan.length,v=this.x>=YOL;return v?n*20+(this.K[0].d?0:this.cor*8)+clamp((this.t-1)/14,0,1)*12:Math.min(38,this.x/YOL*30+n*2)}
}
