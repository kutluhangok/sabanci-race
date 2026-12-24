import {Ground} from './ground.js';import {South} from './south.js';import {buildBuildings} from './buildings.js';import {Forest,Grass,buildHedges} from './trees.js';import {Sky} from './sky.js';import {buildProps} from './props.js';import {buildSpots} from './spots.js';import {Colliders} from '../car/physics.js';import {planRooms} from './interiors.js';import {shoreSegs} from '../ski.js';
const tick=()=>new Promise(r=>setTimeout(r));
export async function loadWorld(ren,scene,sky,progress=()=>{}){
  const w={};progress(.05,'Harita okunuyor');const img=new Image,ok=new Promise((y,n)=>{img.onload=y;img.onerror=()=>n(new Error('splat.png okunamadı'))});img.src='splat.png'; // decode() arka plandaki sekmede hiç dönmeyebiliyor
  
  const[m,bin,,far,sj,sb]=await Promise.all([fetch('campus.json').then(r=>r.json()),fetch('map.bin').then(r=>r.arrayBuffer()),ok,fetch('outer.json').then(r=>r.json()),fetch('guney.json').then(r=>r.json()),fetch('guney.bin').then(r=>r.arrayBuffer())]);w.map=m;const col=w.col=new Colliders();
  progress(.15,'Arazi oluşturuluyor');await tick();const G=w.ground=new Ground(m,bin,img,far,new South(sj,sb));G.buildTerrain(scene);progress(.25,'Yollar döşeniyor');await tick();G.buildRoads(scene);G.buildWater(scene);const plan=planRooms(m,G);G.hollow(plan.holes);
  progress(.35,'Binalar inşa ediliyor');await tick();w.bld=await buildBuildings(scene,m,G,col,plan);for(const s of plan.segs(w.bld.segs))col.seg(...s);for(const l of G.lakes)l.P.forEach((p,i)=>{const q=l.P[(i+1)%l.P.length];if(l.big)for(const s of shoreSegs(p,q))col.seg(...s);else col.seg(p[0],p[1],q[0],q[1])});
  progress(.55,'Ağaçlar dikiliyor');await tick();w.forest=new Forest(scene,m,G);for(const t of w.forest.solid)col.circle(...t);buildHedges(scene,m,G);w.grass=new Grass(scene,G);
  progress(.68,'Çizgiler, lambalar, çitler');await tick();w.spots=buildSpots(scene,m,G,col,w.bld);w.crowd=w.spots.crowd;w.rooms=w.spots.rooms;buildProps(scene,m,G,col);
  const[cx,cy,R]=m.roundabout;for(let i=0;i<20;i++){const a=i/20*6.2832,b=(i+1)/20*6.2832,q=R-7.4;col.seg(cx+Math.cos(a)*q,-cy+Math.sin(a)*q,cx+Math.cos(b)*q,-cy+Math.sin(b)*q)}
  progress(.75,'Gökyüzü yükleniyor');await tick();w.sky=new Sky(ren,scene);await w.sky.set(sky);
  return w;
}
