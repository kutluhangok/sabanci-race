// Basketbol: top, çember ve pota fiziği. Sahanın yerel ekseni: x sağ, d potadan sahaya uzaklık, h yerden yükseklik (metre). Ekran yok.
export const CR=.23,CH=3.05,TR=.12,G=9.81; // çember yarıçapı ve yüksekliği, top yarıçapı
export const PANO={d:-.385,x:.9,h0:2.9,h1:3.95}; // panonun ön yüzü
export const UCLUK=6.6; // saha çizgisiyle aynı
export const YES=.50,TUT=.80; // şutta en iyi bırakma anı ve topun kendiliğinden çıktığı an (sn)
export const uclukMu=(x,d)=>d<0?Math.abs(x)>UCLUK:Math.hypot(x,d)>UCLUK;
/** (x,d,h) noktasından çembere kusursuz atış; guc ve yan: hata (oran, radyan) */
export function atis(b,x,d,h,guc=0,yan=0){const L=Math.max(.35,Math.hypot(x,d)),t=Math.min(1.24,.86+.34*Math.max(0,1-L/4.2)+.05*Math.max(0,2-L)),dh=CH-h,v=Math.sqrt(G*L*L/(2*Math.cos(t)**2*Math.max(.05,L*Math.tan(t)-dh)))*(1+guc),a=Math.atan2(-d,-x)+yan;b.x=x;b.d=d;b.h=h;b.vx=v*Math.cos(t)*Math.cos(a);b.vd=v*Math.cos(t)*Math.sin(a);b.vh=v*Math.sin(t)}
/** bir adım; dönen: 0 yok, 1 yer, 2 çember, 3 pano, 4 basket */
export function adim(b,dt){let o=0;const h0=b.h;b.vh-=G*dt;b.x+=b.vx*dt;b.d+=b.vd*dt;b.h+=b.vh*dt;
  const L=Math.hypot(b.x,b.d);
  if(h0>=CH&&b.h<CH&&L<CR-.02)o=4;
  if(o===4||b.file>0){/* file topu tutar, aşağı bırakır */if(o===4)b.file=.22;b.file-=dt;b.vx*=1-9*dt;b.vd*=1-9*dt;b.vh=Math.max(b.vh,-3.2)}
  else if(L>1e-4){const ux=b.x/L,ud=b.d/L,e=L-CR,k=b.h-CH,m=Math.hypot(e,k),R=TR+.009;if(m<R&&m>1e-5){const n=[ux*e/m,ud*e/m,k/m],v=b.vx*n[0]+b.vd*n[1]+b.vh*n[2];b.x+=n[0]*(R-m);b.d+=n[1]*(R-m);b.h+=n[2]*(R-m);if(v<0){const q=1.52*v;b.vx-=q*n[0];b.vd-=q*n[1];b.vh-=q*n[2];if(v<-.35)o=2}}}
  // pano ve arkası
  if(Math.abs(b.x)<PANO.x+TR*.5&&b.h>PANO.h0-TR*.5&&b.h<PANO.h1+TR*.5&&b.d<PANO.d+TR&&b.d>PANO.d-.17){if(b.d>PANO.d-.03){b.d=PANO.d+TR;if(b.vd<0){b.vd*=-.68;o=o||3}}else{b.d=PANO.d-.17;if(b.vd>0)b.vd*=-.5}}
  if(b.h<TR){b.h=TR;if(b.vh<0){if(b.vh<-.9)o=o||1;b.vh*=-.74;if(b.vh<.5)b.vh=0;b.vx*=.93;b.vd*=.93}}
  return o}
export const gauss=(r=Math.random)=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.2832*r());
/** bırakma hatası (sn, eksi erken) ve savunma baskısı (0..1) -> atış hatası */
export function hata(e,baski,r=Math.random){const a=Math.max(0,Math.abs(e)-.04);return{guc:Math.sign(e)*a*.24+gauss(r)*(.0024+.019*baski),yan:gauss(r)*(.0032+a*.07+.018*baski)}}
/** deneme: atış girer mi */
export function girer(x,d,h,e,baski,r){const b={},q=hata(e,baski,r);atis(b,x,d,h,q.guc,q.yan);for(let i=0;i<720;i++){const o=adim(b,1/240);if(o===4)return true;if(o===1)return false}return false}
