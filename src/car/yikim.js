// Yıkılan eşyalar: direk, levha, bariyer, bank, çöp kutusu, tel çit. Çarpma enerjisi yetmezse eşya durur ya da eğilir, yeterse dibinden
// kopar ve serbest cisim olarak savrulur. Ayaktakilerin maliyeti yoktur: hesap yalnız yıkılanlar için, çizim eşyanın kendi örneğiyle yapılır.
import * as THREE from 'three';
import {clamp} from '../core.js';
import {darbe} from './hasar.js';
const V3=THREE.Vector3,Y=new V3(0,1,0),kutu=(x,y,z)=>{const L=[];for(const a of[-1,0,1])for(const b of[0,1])for(const c of[-1,1]){L.push([a*x/2,b*y,c*z/2]);if(!a)L.push([c*x/2,b*y,0])}return L};
/** E: dibinden koparan enerji (J), dur: bunun altında kımıldamaz, egil: kopmadan en çok ne kadar eğilir (radyan), m: kütle, com: ağırlık merkezi,
 *  B: eylemsizlik kutusu (m), N: yere ve arabaya değen noktalar, goc: arabadaki göçüğün katı, hava: hava direnci (1/m). Eksenler: x kol ya da en, y yukarı, dipten ölçülür */
export const TUR={
  lamba:{E:8e4,dur:2.2e4,egil:.62,m:90,com:[.25,3.3,0],B:[.9,6.8,.5],goc:1.3,metal:1,N:[[.15,0,.15],[-.15,0,.15],[.15,0,-.15],[-.15,0,-.15],[0,1.4,0],[0,2.8,0],[0,4.2,0],[0,5.6,0],[0,6.75,0],[1.8,6.62,.13],[1.8,6.62,-.13],[.9,6.72,0]]},
  kure:{hava:.006,E:2.8e4,dur:7e3,egil:.55,m:42,com:[0,1.7,0],B:[.5,3.9,.5],goc:1.2,metal:1,N:[[.1,0,.1],[-.1,0,.1],[.1,0,-.1],[-.1,0,-.1],[0,1.2,0],[0,2.4,0],[.23,3.86,0],[-.23,3.86,0],[0,3.86,.23],[0,3.86,-.23],[0,4.09,0]]},
  kamera:{E:1.4e4,dur:3e3,egil:.5,m:34,com:[0,1.8,0],B:[.5,3.3,.5],goc:1.1,metal:1,N:[[.06,0,.06],[-.06,0,-.06],[.06,0,-.06],[-.06,0,.06],[0,1.5,0],[.21,2.9,.17],[-.21,2.9,-.17],[.21,3.3,-.17],[-.21,3.3,.17]]},
  levha:{hava:.05,E:2200,dur:300,egil:.7,m:13,com:[0,.85,0],B:[1.2,1.3,.35],goc:.6,metal:1,N:[[.04,0,.04],[-.04,0,-.04],[.75,.8,0],[-.75,.8,0],[.75,1.5,0],[-.75,1.5,0]]},
  bank:{hava:.008,E:3500,dur:700,m:62,com:[0,.42,0],B:[1.7,.7,.5],goc:.8,N:kutu(1.7,.88,.5)},
  cop:{hava:.012,E:900,dur:120,m:26,com:[0,.4,0],B:[.44,.86,.44],goc:.5,metal:1,N:kutu(.44,.86,.44)},
  bariyer:{hava:.005,E:0,dur:0,m:130,com:[0,.32,0],B:[.5,.8,1.4],goc:.7,N:kutu(.5,.8,1.4)},
  kutu:{hava:.008,E:15e3,dur:3500,m:75,com:[0,.5,0],B:[.44,1.15,.44],goc:1,metal:1,N:kutu(.44,1.15,.44)},
  baba:{hava:.012,E:4e3,dur:900,m:12,com:[0,.42,0],B:[.14,.84,.14],goc:.7,metal:1,N:kutu(.14,.84,.14)},
  dur:{hava:.03,E:4500,dur:900,egil:.6,m:24,com:[0,1.7,0],B:[.2,1.9,1.4],goc:.8,metal:1,N:[[.04,0,.04],[-.04,0,-.04],[0,1.2,0],[0,1.6,.78],[0,1.6,-.78],[0,2.6,.78],[0,2.6,-.78]]},
  cit:{E:7e3,dur:1200,m:35,goc:.6,mentese:1}};
const SURE=150,ENGEC=180,EN=90; // yerine dönüş (sn): görünmüyorsa SURE'de, görünüyorsa ENGEC'te; EN: aynı anda en çok kaç eşya yıkık durur
const SIFIR=new THREE.Matrix4().makeScale(0,0,0),BIR=new V3(1,1,1),r=new V3(),n=new V3(),J=new V3(),t1=new V3(),t2=new V3(),pv=new V3(),QT=new THREE.Quaternion(),Q0=new THREE.Quaternion(),M1=new THREE.Matrix4(),M2=new THREE.Matrix4(),O={};

/** dibinden kopmuş, serbest savrulan cisim */
class Govde{
  constructor(T,x,y,z,q){this.T=T;this.q=q.clone();this.p=new V3(...T.com).applyQuaternion(q).add(t1.set(x,y,z));this.v=new V3;this.w=new V3;const[a,b,c]=T.B,k=T.m/12;this.I=new V3(1/(k*(b*b+c*c)),1/(k*(a*a+c*c)),1/(k*(a*a+b*b)));this.N=T.N.map(q=>new V3(...q).sub(t2.set(...T.com)));this.uy=0}
  /** dünya ekseninde ters eylemsizlik çarpımı */
  Ii(u){return u.applyQuaternion(QT.copy(this.q).conjugate()).multiply(this.I).applyQuaternion(this.q)}
  /** r noktasında d yönünde birim itmeye karşılık hız */
  k(r,d){return 1/this.T.m+t2.crossVectors(this.Ii(t1.crossVectors(r,d)),r).dot(d)}
  it(r,J){this.v.addScaledVector(J,1/this.T.m);this.w.add(this.Ii(t1.crossVectors(r,J)))}
  hiz(r,o){return o.crossVectors(this.w,r).add(this.v)}
  adim(h,G,cars,vur){const{p,q,v,w}=this,yer=p.y;v.y-=9.81*h;v.multiplyScalar(1-Math.min(.5,(this.T.hava||.002)*v.length()*h));w.multiplyScalar(1-.35*h);p.addScaledVector(v,h);{const l=w.length();if(l>1e-5){if(l>26)w.multiplyScalar(26/l);q.premultiply(QT.setFromAxisAngle(t1.copy(w).normalize(),Math.min(l,26)*h)).normalize()}}
    // kopmuş uzun direk dibinin üstünde dengede kalamaz: hangi yana yatmışsa oraya devrilir
    if(this.T.com[1]>.8){t1.set(0,1,0).applyQuaternion(q);if(t1.y>.8){const l=Math.hypot(t1.x,t1.z),a=l>.03?t1.x/l:this.dx,b=l>.03?t1.z/l:this.dz;w.x+=b*1.6*h;w.z-=a*1.6*h;this.uy=0}}
    const D=[];for(const s of this.N){const R=s.clone().applyQuaternion(q),y=G.surface(p.x+R.x,p.z+R.z,0,O).y,d=y-p.y-R.y;if(d>0)D.push({R,b:Math.min(2,Math.max(0,d-.01)*14),j:0,v0:this.hiz(R,pv).y})}
    if(D.length){for(let i=0;i<5;i++)for(const c of D){const u=this.hiz(c.R,pv),hedef=Math.max(c.b,c.v0<-1.2?-c.v0*.24:0),j0=c.j;c.j=Math.max(0,j0+(hedef-u.y)/this.k(c.R,Y));this.it(c.R,J.set(0,c.j-j0,0));
        this.hiz(c.R,u);const s=Math.hypot(u.x,u.z);if(s>1e-4){n.set(-u.x/s,0,-u.z/s);this.it(c.R,J.copy(n).multiplyScalar(Math.min(s/this.k(c.R,n)*.6,c.j*.5/2)))}}
      const e=Math.min(...D.map(c=>c.v0));if(e<-1.6)vur?.(-e);w.multiplyScalar(1-2.2*h);v.multiplyScalar(1-.5*h);if(p.y<yer-1)p.y=yer}
    for(const c of cars)this.araba(c,h);
    this.uy=D.length&&!(this.T.com[1]>.8&&t1.set(0,1,0).applyQuaternion(q).y>.8)&&v.lengthSq()+w.lengthSq()*.4<.05?this.uy+h:0}
  /** arabanın gövdesine giren noktalar dışarı itilir: öndeki sürüklenir, tavana düşen üstünden kayar */
  araba(c,h){const p=this.p,dx=p.x-c.x,dz=p.z-c.z;if(dx*dx+dz*dz>64||Math.abs(p.y-c.y)>5)return;const C=Math.cos(c.psi),S=Math.sin(c.psi),M=c.sp?.m||1400;
    for(const s of this.N){r.copy(s).applyQuaternion(this.q);const X=dx+r.x,Z=dz+r.z,l=X*C+Z*S,e=Z*C-X*S,y=p.y+r.y-c.y,H=l>.95?.86:l<-1.55?1.0:1.36;if(Math.abs(l)>2.15||Math.abs(e)>.92||y<.24||y>H)continue;
      const L=[2.15-l,2.15+l,.92-e,.92+e,H-y],i=L.indexOf(Math.min(...L)),d=L[i];i<2?n.set(i?-C:C,0,i?-S:S):i<4?n.set(i===2?-S:S,0,i===2?C:-C):n.set(0,1,0);
      const u=this.hiz(r,pv);u.x-=c.wvx-c.r*Z;u.z-=c.wvz+c.r*X;const vn=u.dot(n),b=Math.min(2.5,d*10);if(vn>b)continue;const k=this.k(r,n)+1/M,j=(b-vn)/k;this.it(r,J.copy(n).multiplyScalar(j));
      if(i<4&&!c.uzak&&c.setW&&vn<0){const q=-vn/k/M;c.setW(c.wvx-n.x*q,c.wvz-n.z*q)}
      u.addScaledVector(n,-vn);const s2=u.length();if(s2>.05)this.it(r,J.copy(u).multiplyScalar(-Math.min(s2*.5/(this.k(r,n)||1),j*(i<4?.25:.08))/s2))}}
}
export class Yikim{
  constructor(col,G){this.col=col;this.G=G;this.L=[];this.A=[];this.acc=0;this.yer=0;this.acik=true;this.olay=null;this.yay=null;this.isik=null;this.hazir(col)} // yer: kaç kez bir eşya durdu ya da düzeldi (hazır gölge haritası için)
  hazir(col){col.onYik=(o,car,nx,nz,x,z)=>this.carpti(o,car,nx,nz,x,z);return col}
  /** o: {tur, x,y,z: dibi, a: yönü, P: [[örnekli örgü, sıra] ya da [örgü]], olunca(yıkık mı, vx, vz), yedek: ışığı sönük örnekler, c: çarpışma, grup, H: çitin boyu, en: çitin eni} */
  ekle(o){const c=o.c;o.col??=this.col;if(c)c.yik=o;o.M0=(o.P||[]).map(([me,i])=>{if(i===undefined){me.updateMatrix();me.matrixAutoUpdate=false;me.userData.dyn=1;return me.matrix.clone()}const M=new THREE.Matrix4();me.getMatrixAt(i,M);if(!me.userData.yikPay){me.userData.yikPay=1;if(!me.boundingSphere)me.computeBoundingSphere();me.boundingSphere.radius+=45}return M});this.L.push(o);return o}
  grupSil(g){for(const o of[...this.A])if(o.grup===g)this.duzelt(o);this.L=this.L.filter(o=>o.grup!==g)}
  /** Colliders.resolve çağırır. true: eşya arabayı artık durdurmaz */
  carpti(o,car,nx,nz,cx,cz){if(o.f||car.uzak)return true;if(!this.acik||!car.step)return false;const T=TUR[o.tur],R=.93,x=cx-nx*R,z=cz-nz*R,ux=car.wvx-car.r*(z-car.z),uz=car.wvz+car.r*(x-car.x),hz=Math.hypot(ux,uz),ko=-(ux*nx+uz*nz)/(hz||1),v=hz*Math.min(1,ko*1.35); // tampon düzdür: köşeye yakın vurunca da neredeyse bütün hız işler
    if(v<.25)return false;
    const M=car.sp.m,H=o.H?o.H/3:1,W=.5*M*v*v,kal=T.E*H-(o.yor||0);if(W<kal){if(W>T.dur&&T.egil){o.yor=(o.yor||0)+W*.7;this.eg(o,-nx,-nz,T.egil*W/T.E,v);this.olay?.('egildi',o,{car,v});this.yay?.(o)}return false}
    {const a=nx*.35-ux/hz*.65,b=nz*.35-uz/hz*.65,l=Math.hypot(a,b);nx=a/l;nz=b/l}
    const v1=Math.sqrt(v*v-2*kal/M);let dv=v-v1;if(T.mentese)this.yatis(o,-nx,-nz,v1),dv+=v1*T.m*.4/M;else dv+=this.kop(o,x,z,-nx,-nz,v1,M)/M;
    car.impulse(x,z,nx,nz,dv*M);car.hit=Math.max(car.hit,Math.min(1,.08+dv/7));darbe(car,x,z,dv*T.goc+Math.min(1.2,v*.05));this.olay?.('koptu',o,{car,v,dv,x,z});this.yay?.(o);return true}
  basla(o){if(!this.A.includes(o)){if(this.A.length>=EN)this.duzelt(this.A[0]);this.A.push(o)}o.t=0}
  /** kopmadan eğil */
  eg(o,dx,dz,a,v=0){this.basla(o);o.e??={a:0,w:0,h:0};Object.assign(o.e,{dx,dz});o.e.h=Math.min(1.1,o.e.h+a);o.e.w+=v*.12;o.e.d=0}
  kaldir(o){if(o.c)o.col.sil(o.c);o.olunca?.(true,o.vx,o.vz)}
  poz(o){Q0.setFromAxisAngle(Y,o.a||0);if(o.e)Q0.premultiply(QT.setFromAxisAngle(t1.set(o.e.dz,0,-o.e.dx),o.e.a));return Q0}
  /** dibinden kop: (dx,dz) yönünde v hızıyla, M kütleli arabanın tamponundan. Arabaya binen itmeyi verir */
  kop(o,x,z,dx,dz,v,M=1400){const T=TUR[o.tur];this.basla(o);const g=new Govde(T,o.x,o.y+.02,o.z,this.poz(o));o.f=g;g.dx=dx;g.dz=dz;o.vx=dx*v;o.vz=dz*v;this.kaldir(o);r.set(x-g.p.x,o.y+Math.min(.5,T.com[1]*1.1)-g.p.y,z-g.p.z);n.set(dx,.04,dz).normalize();const j=1.22*v/(1/M+g.k(r,n));g.it(r,J.copy(n).multiplyScalar(j));
    // hiçbir vuruş tam ortadan değildir: eşya biraz yana kaçar ve döner
    const y=Math.sin(o.x*12.9+o.z*78.2)*.5+(z*dx-x*dz-(o.z*dx-o.x*dz))*2,k=(y<0?-1:1)*(.05+.07*Math.min(1,Math.abs(y)))*g.v.length();g.v.x-=dz*k;g.v.z+=dx*k;g.w.y+=k*.8;return j}
  /** çit parçası dibinden yatar */
  yatis(o,dx,dz,v){this.basla(o);const nx=Math.sin(o.a),nz=Math.cos(o.a),s=dx*nx+dz*nz<0?-1:1;o.vx=dx*v;o.vz=dz*v;const L=o.H*.8,g=this.G.surface(o.x+nx*s*L,o.z+nz*s*L,0,O).y-o.y;o.f={men:1,dx:nx*s,dz:nz*s,a:.06,w:Math.min(9,v/(o.H*.55)),max:Math.PI/2-Math.atan2(g+.05,L),n:0};this.kaldir(o)}
  /** arkadaşın yıktığı: yas saniye önce, (dx,dz) yönünde v hızıyla. v eksi ise o kadar eğilmiş */
  uzak(x,z,dx,dz,v,yas){if(![x,z,dx,dz,v,yas].every(Number.isFinite)||yas>SURE-5)return;const o=this.L.find(o=>Math.abs(o.x-x)<.3&&Math.abs(o.z-z)<.3);if(!o||o.f)return;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;v=clamp(v,-1.1,70);const T=TUR[o.tur];
    if(v<0){if(!T.egil)return;this.eg(o,dx,dz,-v-(o.e?.h||0));o.t=yas;return}
    if(T.mentese){this.yatis(o,dx,dz,v);if(yas>3)Object.assign(o.f,{a:o.f.max,w:0,n:9})}else{this.kop(o,o.x-dx*.2,o.z-dz*.2,dx,dz,v);if(yas>3)this.yatir(o,dx,dz)}
    if(yas<=3)this.olay?.('koptu',o,{car:null,v,dv:0,x:o.x,z:o.z});else if(o.yedek){o.yan=0;this.isik?.(o,0)}o.t=Math.max(0,yas);this.ciz(o)}
  /** çoktan yıkılmış eşya: benzetmeden yere koy */
  yatir(o,dx,dz){const g=o.f,T=g.T,uzun=T.com[1]>.8;if(uzun)g.q.premultiply(QT.setFromAxisAngle(t1.set(dz,0,-dx),1.52));g.p.x+=dx*(uzun?T.com[1]:1.6);g.p.z+=dz*(uzun?T.com[1]:1.6);g.p.y=this.G.surface(g.p.x,g.p.z,0,O).y+(uzun?.16:T.com[1]);g.v.set(0,0,0);g.w.set(0,0,0);g.dur=1}
  /** ağa gidecek satır: ilk yeri, yönü, hızı, kaç saniye önce */
  satir=o=>{const y=q=>Math.round(q*100)/100,v=Math.hypot(o.vx,o.vz);return o.f?[y(o.x),y(o.z),y(o.vx/(v||1)),y(o.vz/(v||1)),y(v),y(o.t)]:[y(o.x),y(o.z),y(o.e.dx),y(o.e.dz),-Math.max(.01,y(o.e.h)),y(o.t)]};
  /** fizik adımı (240 Hz gelir, 120 Hz çalışır) */
  adim(dt,cars=[]){if(!this.A.length)return;this.acc+=dt;const h=1/120;while(this.acc>=h-1e-9){this.acc-=h;for(const o of this.A){const f=o.f;if(!f){const e=o.e;if(e.d)continue;e.w+=((e.h-e.a)*260-e.w*11)*h;e.a+=e.w*h;if(Math.abs(e.w)<.01&&Math.abs(e.h-e.a)<.002){e.d=1;this.yer++}}
        else if(f.men)this.menAdim(o,h,cars);else if(!f.dur){f.adim(h,this.G,cars,v=>{if(o.t-(o.ses??-1)>.12){o.ses=o.t;this.olay?.('dustu',o,{v,x:f.p.x,z:f.p.z})}});if(f.uy>.45||o.t>14&&f.uy>0){f.dur=1;this.yer++}}}}}
  menAdim(o,h,cars){const f=o.f;if(f.n>3)return;f.w+=(1.5*9.81/o.H*Math.sin(f.a)-f.w*.3)*h;f.a+=f.w*h;
    // tampon çiti önüne katar: araba telin içinden geçmez
    for(const c of cars){const X=c.x-o.x,Z=c.z-o.z;if(X*X+Z*Z>90||Math.abs(c.y-o.y)>3)continue;const s=X*f.dx+Z*f.dz,y=X*f.dz-Z*f.dx,ce=Math.abs(Math.cos(c.psi)*f.dx+Math.sin(c.psi)*f.dz),on=s+2.1*ce+.9*Math.sqrt(Math.max(0,1-ce*ce));if(Math.abs(y)>o.en/2+1||on<0||s>o.H+2)continue;const a=Math.min(f.max,Math.atan2(on,.62));if(a>f.a){f.a=a;f.w=Math.max(f.w,1.5)}}
    if(f.a>=f.max){f.a=f.max;if(!f.n)this.olay?.('dustu',o,{v:f.w*o.H*.5,x:o.x+f.dx*o.H/2,z:o.z+f.dz*o.H/2});f.n++;f.w*=-.16;if(f.n>3||Math.abs(f.w)<.15){f.n=9;f.w=0;this.yer++}}}
  /** her karede bir. cars: duranı uyandırabilecek araçlar; gorunur(x,z), yakin(x,z): yerine dönebilir mi */
  kare(dt,{cars=[],gorunur,yakin}={}){for(const o of[...this.A]){o.t+=dt;const f=o.f;
      if(f?.dur)for(const c of cars)if(c.speed>.4&&(c.x-f.p.x)**2+(c.z-f.p.z)**2<49&&this.degdi(f,c)){f.dur=0;f.uy=0;break}
      if(o.t>SURE&&(o.t>ENGEC||!gorunur?.(o.x,o.z)&&!(f?.p&&gorunur?.(f.p.x,f.p.z)))&&!yakin?.(o.x,o.z)){this.duzelt(o);continue}
      // kopan lambanın ampulü birkaç kez kırpışıp söner
      if(o.yedek&&f){const y=o.t<.75&&(o.t<.07||Math.sin(o.t*61+o.x)*Math.sin(o.t*23)>.25)?1:0;if(y!==(o.yan??1)){o.yan=y;this.isik?.(o,y*.7)}}
      if(f?!f.dur&&!(f.n>3)||!o.cz:!o.e.d||!o.cz)this.ciz(o),o.cz=f?!!f.dur||f.n>3:!!o.e.d}}
  degdi(f,c){const C=Math.cos(c.psi),S=Math.sin(c.psi);for(const s of f.N){r.copy(s).applyQuaternion(f.q).add(f.p);const X=r.x-c.x,Z=r.z-c.z,y=r.y-c.y;if(Math.abs(X*C+Z*S)<2.2&&Math.abs(Z*C-X*S)<.96&&y>.24&&y<1.36)return true}return false}
  /** eşyanın örneklerini bugünkü yerine taşı */
  ciz(o){const f=o.f;if(f?.men){Q0.setFromAxisAngle(t1.set(f.dz,0,-f.dx),f.a);M1.compose(t2.set(o.x,o.y+.03,o.z),Q0,BIR).multiply(M2.makeTranslation(-o.x,-o.y,-o.z))}
    else if(f){M1.compose(f.p,f.q,BIR);t1.set(...f.T.com);M1.multiply(M2.makeTranslation(-t1.x,-t1.y,-t1.z)).multiply(M2.makeRotationY(-(o.a||0))).multiply(M2.makeTranslation(-o.x,-o.y,-o.z))}
    else{const e=o.e;Q0.setFromAxisAngle(t1.set(e.dz,0,-e.dx),e.a);M1.compose(t2.set(o.x,o.y,o.z),Q0,BIR).multiply(M2.makeTranslation(-o.x,-o.y,-o.z))}
    const son=o.yedek&&f&&o.yan===0;if(son&&o.yi===undefined){const y=o.yedek.userData.bos??=Array.from({length:o.yedek.count},(_,i)=>i);o.yi=y.pop()}
    (o.P||[]).forEach(([me,i],k)=>{M2.multiplyMatrices(M1,o.M0[k]);if(son&&o.yi!==undefined){yazM(o.yedek,o.yi,M2);yazM(me,i,SIFIR)}else yazM(me,i,M2)})}
  duzelt(o){const i=this.A.indexOf(o);if(i>=0)this.A.splice(i,1);const f=o.f;o.f=o.e=null;o.yor=0;o.cz=0;o.ses=undefined;if(f){if(o.c)o.col.geri(o.c);o.olunca?.(false)}(o.P||[]).forEach(([me,i],k)=>yazM(me,i,o.M0[k]));if(o.yi!==undefined){yazM(o.yedek,o.yi,SIFIR);o.yedek.userData.bos.push(o.yi);o.yi=undefined}if(o.yedek&&f)this.isik?.(o,1);o.yan=undefined;this.yer++}
  sifirla(){for(const o of[...this.A])this.duzelt(o);this.acc=0}
  /** hâlâ hareket eden var mı */
  get oynak(){return this.A.some(o=>o.f?!o.f.dur&&!(o.f.n>3):!o.e.d)}
}
const yazM=(me,i,M)=>{if(i===undefined){me.matrix.copy(M);me.matrixWorldNeedsUpdate=true;return}me.setMatrixAt(i,M);const a=me.instanceMatrix;a.addUpdateRange(i*16,16);a.needsUpdate=true};
