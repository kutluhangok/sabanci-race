// Bisiklet ve kaykay sürüşü: saf hesap, ekran bilmez. Walker (walk.js) her adımda çağırır, duruş binek-durus.js'te, çizim game/binek.js'te.
const cl=(x,a,b)=>x<a?a:x>b?b:x;
/** v: gazla ve koşarak (Shift) hız, ust: yokuş aşağı en çok (m/s); gaz, fren, sur: ivmeler; don: en hızlı dönüş (rad/sn), yan: dönüşte yanal ivme sınırı; cim: çim ve toprakta hız çarpanı; inis: bu hızın altında inilir */
export const TUR={
  bisiklet:{ad:'Bisiklet',e:'bisiklete',den:'bisikletten',v:[5.4,7.8],ust:12,gaz:2.6,fren:6.5,sur:.09,don:2.1,yan:5.2,cim:.55,inis:3.4,y:0},
  kaykay:{ad:'Kaykay',e:'kaykaya',den:'kaykaydan',v:[4.6,6.6],ust:10,gaz:2.3,fren:5,sur:.12,don:2.5,yan:4.4,cim:.28,inis:3.4,y:.105}};
/** bir kaldırımı çıkar, merdiveni ve duvarı çıkmaz */
export const BASAMAK=.30;
/** b: {tur,v,a,it}; k: {f,s,turn,run}; m: zemin (0 asfalt, 1 taş, 2 çim, 3 toprak); egim: ileri yönde yükselme oranı. Hız v eksi olmaz: geri gidilmez, S frendir */
export function sur(b,k,m,egim,dt){const T=TUR[b.tur],f=cl(k.f||0,-1,1),s=cl((k.s||0)+(k.turn||0),-1,1),yer=m>1?T.cim:1,hedef=T.v[k.run?1:0]*yer*Math.max(0,f)*cl(1-egim*3,.45,1);
  // yokuş: iniş hızlandırır, çıkış yavaşlatır (%8 yokuşta dörtte bir)
  let i=-9.8*cl(egim,-.35,.35)*.42;if(f>0&&b.v<hedef)i=Math.max(i,-T.gaz*.5)+T.gaz*Math.max(.5,f);
  i-=b.v*T.sur*(m>1?3:f>0&&b.v<=hedef?0:1);if(f<0)i-=T.fren*-f;
  const o=b.v;b.v=cl(b.v+i*dt,0,T.ust);if(f>0&&o<=hedef&&b.v>hedef&&egim>-.03)b.v=hedef;if(f<=0&&b.v<.25&&Math.abs(egim)<.12)b.v=0;
  // çok yavaşken de ayakla döndürülür
  const w=s*Math.min(T.don,T.yan/Math.max(b.v,.1))*(b.v<.4?.6:1);b.r=(b.r||0)+(w-(b.r||0))*(1-Math.exp(-dt*9));b.a+=b.r*dt;
  // kaykay: hız düşünce ayakla itilir, dolunca kayılır
  b.gaz=f>0&&b.v>.1&&b.v<=hedef+.05;b.it=f>0&&hedef>.5&&(b.it?b.v<hedef*.97:b.v<hedef*.8);return b}
/** arkadaşın bindiği araç: aynı türden, sahipsiz, bindiği noktaya en yakın olan. yer(b): aracın durduğu nokta, binilemeyecekse null */
export function sahipSec(L,tur,x,z,uzak,yer=b=>b){let s=null,sd=uzak;for(const b of L){if(b.tur!==tur||b.sahip)continue;const y=yer(b);if(!y)continue;const d=Math.hypot(y.x-x,y.z-z);if(d<=sd){sd=d;s=b}}return s}
/** saniyede kaç pedal turu */
export const kadans=v=>v<.15?0:.55+v*.13;
