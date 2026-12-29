// E tuşuyla kullanılan yerler. Bir yer: {x,y (kuzey), h? (zemin kotu), r, car? (1: yalnız arabada, 2: ikisinde de), items:[[ad,eşya]] ya da t+fn, ok?, on? (1: çakışınca öne geçer)}
export class Acts{
  constructor(){this.L=[];this.cur=null}
  add(a){a.r??=2.2;a.i=0;this.L.push(a);return a}
  /** konuma en uygun yer; car: oyuncu arabada mı */
  find(x,y,h,car){let b=null,bs=1e9;for(const a of this.L){if((a.car||0)!==2&&!!a.car!==car)continue;const d=Math.hypot(a.x-x,a.y-y);if(d>a.r||a.h!==undefined&&Math.abs(a.h-h)>1.5||a.ok&&!a.ok())continue;const s=d/a.r-(a.on||0);if(s<bs){bs=s;b=a}}return this.cur=b}
  label(a){if(!a)return'';if(a.items)return'E: '+(a.n?a.n+', alışveriş':'alışveriş');return'E: '+(typeof a.t==='function'?a.t():a.t)}
}
