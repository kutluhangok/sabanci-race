// Boş yer bulma ve yola alma
import {G,w,col,S,nav,ski,foot,post,opt,camD,skids,D} from './state.js';

// --- serbest gezinti
/** araç burada hiçbir engele değmeden durabilir mi (duvar, park etmiş araç, ağaç, bina içi) */
const pr={sp:{m:1},speed:0,r:0,wvx:0,wvz:0,hit:0,impulse(){},setW(){}},fO={};
export function fits(x,z,a){if(G.c(x,z)&(32|128)||w.rooms.at(x,-z))return false;pr.x=x;pr.z=z;pr.psi=a;pr.y=G.surface(x,z,-1,fO).y;col.resolve(pr);if(Math.hypot(pr.x-x,pr.z-z)>.02)return false;return!S.cars.some(e=>e!==S.me&&Math.hypot(e.p.x-x,e.p.z-z)<5.5)}
/** en yakın güvenli yol noktası: yer boş olmalı ve en az bir yöne 9 m gidilebilmeli */
export function safeSpot(x,y,psi=null){const L=[];for(const R of[70,260,4e3]){L.length=0;for(const[i,j]of nav.E){if(!nav.ok(i))continue;const p=nav.N[i],q=nav.N[j],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(l/3)),g=Math.atan2(q[1]-p[1],q[0]-p[0]);for(let k=0;k<=n;k++){const X=p[0]+(q[0]-p[0])*k/n,Y=p[1]+(q[1]-p[1])*k/n,d=Math.hypot(X-x,Y-y);if(d<R)L.push([d,X,Y,g])}}L.sort((a,b)=>a[0]-b[0]);
    for(const[,X,Y,g]of L){let a=-g;if(psi!==null&&Math.cos(a-psi)<0)a+=Math.PI;const c=Math.cos(a),s=Math.sin(a);for(const o of[1.6,0]){const u=X-s*o,v=-Y+c*o;if(o&&G.dA(u,v)>-.9||!fits(u,v,a))continue;const go=k=>[3,6,9].every(d=>fits(u+c*d*k,v+s*d*k,a));if(go(1))return[u,v,a];if(go(-1))return[u,v,a+Math.PI]}}}return null}
export function onRoad(e,x,y,psi=null){const q=safeSpot(x,y,psi);if(q)e.p.place(...q)}
export function respawn(e=S.me){if(S.wash||S.tune||S.pas)return;if(ski.on){ski.reset();ski.mount(foot);post.first=true;return}if(foot.on&&e===S.me){if(!foot.exit(e.p)){onRoad(e,e.p.x,-e.p.z,e.p.psi);foot.exit(e.p)}post.first=true;return}if(opt.mode==='free'){onRoad(e,e.p.x,-e.p.z,e.p.psi);post.first=true;S.cy=undefined;S.stk=0;camD.set(Math.cos(e.p.psi),0,Math.sin(e.p.psi));skids.last.clear();return}const s=e.s,p=D.T.pos(s,D.line.o[((Math.floor(s/D.T.step)%D.T.n)+D.T.n)%D.T.n]);e.p.place(p.x,p.z,Math.atan2(p.tz,p.tx));post.first=true;if(e.hero){camD.set(p.tx,0,p.tz);skids.last.clear()}}
