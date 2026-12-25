// FMAN'ın gizli üst katı: borsa salonu. FMAN 1099'un girişindeki asansörle çıkılır, güney cephesi boydan boya camdır
import {clean} from './buildings.js';
import {A,FL as PF} from './people.js';
const FL=4,T0=14,T1=34;
export function planFman(m,G,{cut,fin,nearEdge}){const P=clean(m.buildings.find(b=>b.n==='FMAN').o),e=nearEdge(P,29.6,13.9),h=P.map(p=>G.h(p[0],-p[1])),mn=Math.min(...h),mx=Math.max(...h);
  // kat yüksekliği buildings.js'teki 'academic' ile aynı hesap: 3. kat (4,2 m x 2)
  const R={name:'FMAN üst kat',H:3.3,shop:1,doors:[],e,t:(T0+T1)/2,y:mn+(mx-mn)*.3-.2+8.4+.06};R.P=[e.at(T0,.3),e.at(T1,.3),e.at(T1,12),e.at(T0,12)];R.front=[[e,T0+.3,T1-.3]];cut(R,e,T0+.3,T1-.3,3.2,0);fin('fmanust',R)}
/** kişiyi kata bırak; a haritadaki bakış yönü */
const kat=(foot,[x,y],h,a)=>{Object.assign(foot,{x,z:-y,y:h,vx:0,vz:0,vy:0,air:0,cy:undefined,d:undefined,yaw:-a,a:-a});foot.put()};
/** duvardaki asansör kapısı; duvar +v yönündeyse s=1, -u yönündeyse s=0 */
const kapi=(f,u,v,s,K)=>{const b=(du,z,dv,w,h,d,c)=>s?f.box(u+du,z,v-dv,w,h,d,c):f.box(u+dv,z,v+du,d,h,w,c);b(0,1.12,.02,1.76,2.24,.05,K.BLK);for(const q of[-1,1])b(q*.39,1.06,.06,.76,2.10,.05,K.STEEL);b(1.12,1.15,.05,.14,.24,.05,K.BLK);b(1.12,1.19,.08,.05,.05,.02,[1,.62,.2,9])};
const LAF=['Kulenin balkonunda biri el sallıyor.','Göl kenarında ördekler sıraya girmiş.','FENS camında hâlâ ışık var. Lab raporu bitmemiş.','Opet yönünde kırmızı bir araba, belli ki acelesi var.','Çeşmeli meydanda biri kahvesini döktü. Görmemiş gibi yap.'];
export function buildFman(E,rooms,K){const U=rooms.fmanust,{shop,sofa,plant,art,buy,espresso,chair,OAK,STEEL,BLK,WHT,pick}=K,NAVY=[.05,.09,.18,7];let L=null;
  shop('fmanust',{floor:[.34,.22,.14,1],wall:[.80,.78,.73,0],ceil:[.86,.85,.82,10],front:{cl:[.07,.07,.075,FL],bc:[.07,.07,.075,FL],base:.12,step:2.4},n:12,fill(S,f,R){R.D=60;L=f;
    kapi(f,-7.5,11.94,1,K);f.sign('ZEMİN KAT',-7.5,11.93,2.5,0,-1,1.3,.22,{bg:'#14202c',em:.7});
    // borsa panosu ve işlem masaları
    f.box(1.2,1.95,11.9,9.2,2.0,.10,BLK);f.sign('',1.2,11.84,1.95,0,-1,9,1.85,{bg:'#07110d',lines:[['SU BORSASI',1.05,'#ffd23a'],['KAHVE  ▲ 4,2      SİMİT  ▲ 1,8      ÇAN EĞRİSİ  ▲ 7,1',.72,'#7dffa8'],['FİNAL NOTU  ▼ 12,4      OTOPARK  ▼ 9,6',.72,'#ff9b85'],['UYKU  işlem sırası kapalı',.6,'#c9d6f0']],em:1.1});
    for(const u of[-2.4,1.2,4.8]){f.box(u,.74,8.9,2.6,.05,.85,OAK);for(const s of[-1,1])f.box(u+s*1.2,.36,8.9,.05,.72,.75,BLK);f.solid(u-1.3,8.45,u+1.3,9.35,{y0:R.y-1,y1:R.y+1.3});f.shade(u,8.9,3,1.6);for(const s of[-.62,0,.62]){f.box(u+s,1.12,9.05,.56,.36,.03,BLK);f.box(u+s,1.12,9.03,.52,.32,.01,pick([[.10,.55,.30,9],[.12,.30,.62,9],[.60,.16,.10,9]]));f.box(u+s,.86,9.07,.05,.2,.05,BLK)}chair(f,u,8.1,Math.PI/2,NAVY,STEEL)}
    f.man(-2.4,8.1,Math.PI/2,{an:A.SIT});f.man(4.8,8.1,Math.PI/2,{an:A.SITCUP});f.man(2.6,7.3,Math.PI/2,{an:A.CROSS});
    // cam önü: halı, koltuklar, teleskop
    f.box(.4,.012,2.7,9.5,.02,2.9,[.13,.17,.30,3]);for(const u of[-2.4,.6,3.6]){sofa(f,u,3.0,-Math.PI/2,2.2,NAVY);if(u!==.6){f.man(u+.5,3.0,-Math.PI/2,{an:u<0?A.SITCUP:A.SIT})}
      const p=f.at(u-.4,2.5),s=f.at(u-.4,2.96);E.acts.add({x:p[0],y:p[1],h:R.y,r:1.1,t:'otur ve manzaraya bak',fn:({foot})=>{const a=f.a-Math.PI/2;foot.x=s[0];foot.z=-s[1];foot.yaw=-a;foot.play(A.SIT,3600,-a);foot.y=R.y;foot.put()}})}
    for(const a of[0,2.1,4.2])f.box(-6.4+Math.cos(a)*.2,.55,1.6+Math.sin(a)*.2,.04,1.1,.04,OAK);f.box(-6.4,1.22,1.5,.13,.13,.95,[.75,.55,.20,8]);f.box(-6.4,1.22,2.05,.08,.08,.2,BLK);f.circ(-6.4,1.6,.35);{const p=f.at(-6.4,2.5);E.acts.add({x:p[0],y:p[1],h:R.y,r:1.2,t:'teleskoba bak',fn:({ui,snd})=>{snd.beep(880,.05);ui.msg('Teleskop',pick(LAF),2.8)}})}
    // kahve köşesi
    f.box(9.35,.52,6.2,.75,1.04,3.6,OAK);f.box(9.35,1.06,6.2,.82,.05,3.7,[.12,.12,.13,2]);f.solid(8.95,4.4,9.75,8,{y0:R.y-1,y1:R.y+1.3});espresso(f,9.35,6.9);for(let i=0;i<4;i++)f.box(9.3,1.13,4.9+i*.24,.08,.09,.08,WHT);buy(f,8.4,6.2,'Borsa salonu',[['Kahve',PF.CUP],['Sandviç',PF.SAND]],1.6);
    art(S,f,-9.7,6.2,1.7,1,0,1.7,1.2,4);art(S,f,-9.7,8.8,1.7,1,0,1.2,1.5,11);plant(f,-9,1.1,1.4);plant(f,9,1.1,1.4);plant(f,-4.9,11.2,1.2);
    for(const u of[-6,-2,2,6])for(const v of[2.7,6,9.4])f.box(u,R.H-.03,v,.9,.04,.16,[1,.90,.74,9])}});
  // zemin kattaki kapı: levha bakımda der, düğme yine de çalışır
  const R=rooms.fman,d=R.doors[0],at=(u,v)=>d.e.at(d.t+u,v);
  {const p=at(-7.7,4.15);E.acts.add({x:p[0],y:p[1],h:R.y,r:1.3,t:'asansöre bin',fn:({foot,snd})=>{snd.beep(990,.12);kat(foot,L.at(-7.5,10.7),U.y,L.a-Math.PI/2)}})}
  {const p=L.at(-7.5,10.9);E.acts.add({x:p[0],y:p[1],h:U.y,r:1.4,t:'aşağı in',fn:({foot,snd})=>{snd.beep(660,.12);kat(foot,at(-7.3,4.15),R.y,d.e.ang)}})}}
/** FMAN 1099 girişindeki kapı; o odanın çizimi sırasında çağrılır */
export const fmanKapi=(f,hu,K)=>{kapi(f,-hu+.02,4.15,0,K);f.sign('ASANSÖR BAKIMDA',-hu+.03,4.15,2.5,1,0,1.5,.22,{bg:'#7a1d12',em:.7})};
