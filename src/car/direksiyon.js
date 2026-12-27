// Direksiyon simidinin açısı: tekerleğin açısını izler, sıçramaz (çizimi arac-ici.js'te)
/** tam kırışta simidin dönüşü (radyan). Gerçekte iki tura yakındır, tuşla o kadar dönmesi göze çılgınca gelir */
export const TAM=2.6;
const KIRIS=.62,YAY=9; // tekerleğin en çok kırıldığı açı: physics.js; YAY büyüdükçe simit daha çabuk yetişir
/** hızlıyken tekerlek az kırılır: küçük açılar da görünsün diye doğrusaldan biraz yukarıda */
export const hedefAci=st=>{const k=Math.min(1,Math.abs(st)/KIRIS);return k?Math.sign(st)*TAM*Math.pow(k,.8):0};
/** s: {a: açı, h: hız}. Kritik sönümlü yay, kare hızından bağımsız */
export function simitAdim(s,st,dt){if(!(dt>0)||!Number.isFinite(st))return s;const q=hedefAci(st),x=Math.max(-TAM,Math.min(TAM,s.a-q)),k=(s.h+YAY*x)*dt,e=Math.exp(-YAY*dt),b=q+(x+k)*e;
  s.a=Math.max(-TAM,Math.min(TAM,b));s.h=(s.h-YAY*k)*e;return s}
