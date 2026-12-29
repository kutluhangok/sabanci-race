// Sabancı Motorsports garajının yeri ve ölçüleri. Hiçbir çizim dosyasını içe aktarmaz: npm test de okur
import {lerp,smooth} from '../core.js';
export const GAR={x:-275,y:388,a:.29,w:9.6,v0:-2.4,v1:4.7};
const c=Math.cos(GAR.a),s=Math.sin(GAR.a),BU=-.7,BV=.9;
export const garAt=(u,v)=>[GAR.x+u*c-v*s,GAR.y+u*s+v*c];
/** araç kapısının iki kenarı (u) */
export const KAPI=[-3.05,2.05];
/** aracın garajdaki yeri: burnu kapıya bakar */
export const BAY=(()=>{const p=garAt(BU,BV);return{x:p[0],z:-p[1],psi:-(GAR.a-Math.PI/2)}})();
// kameranın durabileceği en uç yerler: yanlarda rafların, arkada panonun, önde duvarın berisi
const YAN=GAR.w/2-.65,ARKA=GAR.v1-.4,ON=GAR.v0+.3;
/** modifiye kamerası: BAY'deki araçtan o açısında (0 burnu, artınca sol duvara döner) en çok R uzağa giderken durması gereken yer.
 *  Önde duvarda durur, kapının açıklığından dışarı çıkabilir; ikisinin arası yumuşak geçer ki dönerken sıçramasın */
export function garUzak(o,R){const du=-Math.sin(o),dv=-Math.cos(o);let r=R;if(Math.abs(du)>1e-6)r=Math.min(r,((du<0?-YAN:YAN)-BU)/du);if(dv>1e-6)r=Math.min(r,(ARKA-BV)/dv);else if(dv<-1e-6){const k=(ON-BV)/dv,u=BU+du*k;if(k<r)r=lerp(k,r,smooth(.5,.9,Math.min(u-KAPI[0],KAPI[1]-u)))}return r}
