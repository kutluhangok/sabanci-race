// Klavye, oyun kolu ve dokunmatikten gelen direksiyonu yumuşatır. Yalnız oyuncunun arabasında; yapay zekâ kendi değerini doğrudan yazar
import {clamp,lerp,smooth} from '../core.js';
/** Tuş hızlı sürüşte önce ILK payına çabuk, kalanına yavaş döner: kısa dokunuş küçük düzeltme olur, ilk tepki gecikmez.
 *  Süreler ortadan tam kırmaya göre, sn. yavas: park hızında; kay: araba kayarken karşı direksiyon; topla: bırakınca ve ters tuşta; cubuk: oyun kolu ve dokunmatik */
export const ILK=.4,SURE={ilk:.05,son:.6,yavas:.1,kay:.12,topla:.04,cubuk:.12};
const git=(a,b,d)=>a+clamp(b-a,-d,d);
export class Direksiyon{
  constructor(){this.sifirla()}
  sifirla(){this.t=this.c=0}
  /** g: {tus, kol, dok} her biri -1..1; p: araç (speed, beta). Yeni direksiyon değerini verir */
  adim(dt,{tus=0,kol=0,dok=0},p){
    let k=dt;
    // önce eski yönü topla, artan süreyle yeni yöne dön: ters tuş ortada beklemez
    if(this.t&&this.t*tus<=0){const n=git(this.t,0,k/SURE.topla);k-=Math.abs(n-this.t)*SURE.topla;this.t=n}
    if(tus&&k>0){const h=smooth(5,30,p.speed),kay=smooth(.08,.22,tus*p.beta),ilk=lerp(1,ILK,h*(1-kay));
      // ILK payı tek uzun adımda aşılmasın: kare hızı düşükken de aynı eğri
      const a=Math.abs(this.t),c=Math.min(k,Math.max(0,ilk-a)/(ilk/SURE.ilk)),son=Math.max((1-ILK)/SURE.son,(1-h)/SURE.yavas,kay/SURE.kay);
      this.t=git(this.t,tus,c*ilk/SURE.ilk+(k-c)*son)}
    this.c=git(this.c,clamp(kol+dok,-1,1),dt/SURE.cubuk);
    return clamp(this.t+this.c,-1,1)}
}
