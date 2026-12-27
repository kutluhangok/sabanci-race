// Güney yolu üzerinde kendi başına duran dükkânlar (McDonald's, Akademi Gurme): dikdörtgen plan ve dış kabuk
import {edge,inset} from './ortak.js';
const FL=4;

/** bağımsız dikdörtgen yapının planı */
export const stand=(G,{door,fin},id,name,c,a,w,d,H,off,F)=>{const u=[Math.cos(a),Math.sin(a)],v=[-Math.sin(a),Math.cos(a)],at=(p,q)=>[c[0]+u[0]*p+v[0]*(q+off),c[1]+u[1]*p+v[1]*(q+off)];const O=[at(w/2,d/2),at(-w/2,d/2),at(-w/2,-d/2),at(w/2,-d/2)],e=edge(O,0),R={name,H,shop:1,O};R.y=Math.max(...O.map(p=>G.surface(p[0],-p[1],0,{}).y))+.07;door(R,e,F.door,F.dw||2.4,2.55,{ramp:2.2});R.front=F.front.map(([i,x,y])=>[edge(O,i),x,y]);R.P=inset(O,.3);R.e=e;fin(id,R)};

/** dış duvar, pencere, dışarıdaki kişi ve kurye motoru */
export function bagimsiz(E,{r}){
  const{col}=E;
  /** bağımsız yapının dış duvarları; ön açıklıklar boş kalır */
  const hull=(S,R,top,cl,z1=R.H-.1)=>{for(let i=0;i<4;i++){const e=edge(R.O,i),f=S.fr(...e.at(0),e.ang),F=R.front.filter(q=>q[0].a[0]===e.a[0]&&q[0].a[1]===e.a[1]).map(q=>[q[1],q[2]]).sort((a,b)=>a[0]-b[0]),w=(a,b,y0,y1)=>b-a>.02&&f.out((a+b)/2,(y0+y1)/2,.13,b-a,y1-y0,.26,cl);let c=0;for(const[a,b]of F){w(c,a,-1,top);w(a,b,z1,top);w(a,b,-1,.02);c=b}w(c,e.l,-1,top);f.out(e.l/2,top+.06,.16,e.l+.12,.14,.5,[.16,.16,.17,FL])}
    const f=S.fr(...edge(R.O,0).at(0),edge(R.O,0).ang),w=edge(R.O,0).l,d=edge(R.O,1).l;f.out(w/2,top-.35,d/2,w-.3,.12,d-.3,[.42,.42,.41,FL]);return{f,w,d}};
  const win=(S,f,u0,u1,z0,z1,v,side=-1)=>{const a=side<0?[u0,u1]:[u1,u0],P=(u,z)=>{const p=f.at(u,v);return[p[0],f.h+z,-p[1]]},n=f.n(0,side),w=u1-u0,h=z1-z0;S.og.quad(P(a[0],z0),P(a[1],z0),P(a[1],z1),P(a[0],z1),[n[0],0,-n[1]],[[0,0],[w,0],[w,h],[0,h]],[w,h,r(),1.3])};
  const out=(f,u,v,da,o)=>{const p=f.at(u,v);E.C.add(p[0],p[1],f.a+da,o)};
  const scooter=(S,f,u,v,a,c)=>{const p=f.at(u,v),g=S.fr(p[0],p[1],f.a+a,E.ground.surface(p[0],-p[1],0,{}).y);const D=[.05,.05,.055,FL];for(const x of[-.55,.62])for(let k=0;k<4;k++)g.out(x,.24,0,.46,.13,.12,D,0);for(const x of[-.55,.62]){g.out(x,.24,0,.32,.40,.10,D);g.out(x,.24,0,.40,.32,.10,D)}g.out(0,.33,0,.62,.08,.30,c);g.out(-.42,.55,0,.62,.34,.30,c);g.out(-.38,.78,0,.66,.10,.30,D);g.out(.52,.68,0,.10,.80,.34,c);g.out(.56,1.08,0,.07,.07,.66,D);g.out(.62,.98,0,.10,.16,.20,[1,.95,.8,FL]);g.out(-.78,1.06,0,.50,.50,.50,c);col.circle(p[0],-p[1],.5)};
  return{hull,win,out,scooter}}
