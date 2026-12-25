// Görsel hasar: araç başına altı bölge (0-1). Sürüşü değiştirmez; göçüğü ekran kartı bu altı sayıdan çizer (model.js).
// Bölgeler: 0 ön sol, 1 ön sağ, 2 sol yan, 3 sağ yan, 4 arka sol, 5 arka sağ
export const BOLGE=6;
const k01=v=>v<0?0:v>1?1:v;
/** araca hasar kaydı ver; metin varsa oradan doldur */
export function hasarKur(car,s=''){car.has=hasarOku(s);car.hasN++;return car}
/** kayıt ve ağ biçimi: altı rakam. Hasarsızsa boş metin */
export const hasarYaz=h=>h&&h.some(v=>v>.05)?[...h].map(v=>Math.round(k01(v)*9)).join(''):'';
export function hasarOku(s){const h=new Float32Array(BOLGE);if(/^\d{6}$/.test(s))for(let i=0;i<BOLGE;i++)h[i]=+s[i]/9;return h}
export const hasarTop=h=>h?h.reduce((a,v)=>a+v,0)/BOLGE:0;
/** (px,pz) temas noktasında v m/sn'lik darbe. Aynı çarpışmanın ardışık adımları birbirine eklenmez, en serti sayılır */
export function darbe(car,px,pz,v){const h=car.has;if(!h||car.uzak||!(v>1.8))return; // ağdaki araç hasarını kendi bildirir
  const c=Math.cos(car.psi),s=Math.sin(car.psi),dx=px-car.x,dz=pz-car.z,l=dx*c+dz*s,e=-dx*s+dz*c,g=k01((v-1.6)/13);
  const on=k01((l-.35)/1.1),ar=k01((-l-.35)/1.1),yan=k01(1-Math.max(on,ar)*1.15),sag=k01(.5+e*.62),W=[on*(1-sag),on*sag,yan*(e<0?1:.0),yan*(e<0?.0:1),ar*(1-sag),ar*sag];
  const t=car.hasT||(car.hasT=new Float32Array(BOLGE));let y=false;
  for(let i=0;i<BOLGE;i++){const a=g*Math.min(1,W[i]*1.5);if(a<.02||a<=t[i])continue;const n=k01(Math.max(h[i],a)+(h[i]>.02?a*.22:0)*(t[i]?0:1));t[i]=a;if(n>h[i]+.004){h[i]=n;y=true}}
  car.hasS=.35;if(y)car.hasN++}
/** çarpışma bitince bir sonrakine hazırla */
export function hasarSoguma(car,dt){if(!car.hasS)return;car.hasS=Math.max(0,car.hasS-dt);if(!car.hasS)car.hasT?.fill(0)}
