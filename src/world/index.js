import {yeniBinalar} from './yeni.js';
import {kaynakEsya} from './kaynak-esya.js';
import {Parcalar,parcaVar,parcaYerleri,parcaYukle} from './parca.js';
import {Ground} from './ground.js';import {South} from './south.js';import {buildBuildings} from './buildings.js';import {Forest,Grass,buildHedges} from './trees.js';import {Sky} from './sky.js';import {buildProps} from './props.js';import {Yikim} from '../car/yikim.js';
import {buildSpots} from './spots.js';import {Colliders} from '../car/physics.js';import {planRooms} from './interiors.js';import {shoreSegs} from './ski.js';import {PHONE,asset,unzip} from '../device.js';import {Lite} from '../goruntu/lite.js';
import {camZemin} from './cam-zemin.js';
import {buildKiyi} from './kiyi.js';
import {Gobek,gobekZemin} from './gobek.js';
const tick=()=>new Promise(r=>setTimeout(r));
/** ikili dosya: içeriği aynı olan sıkıştırılmış kopyası indirilir, tarayıcı açamazsa aslı */
async function bin(n){return await unzip(`m/${n==='map.bin'?'map':'guney'}.z`)||null}
/** m/map.z içindeki yükseklikler satır ve sütun farkı olarak durur: yerine geri topla */
function heights(b,m){const[o,n]=m.H,nx=m.box[2]/m.cell+1,p=new Uint8Array(b,o,n*2).slice(),h=new Int16Array(b,o,n);for(let i=0;i<n;i++)h[i]=p[i]|p[n+i]<<8;for(let i=nx;i<n;i++)h[i]+=h[i-nx];for(let i=0;i<n;i++)if(i%nx)h[i]+=h[i-1];return b}
const raw=n=>fetch(n).then(r=>r.arrayBuffer());
export async function loadWorld(ren,scene,sky,progress=()=>{}){
  const w={};progress(.05,'Harita okunuyor');const img=new Image,ok=new Promise((y,n)=>{img.onload=y;img.onerror=()=>n(new Error('splat.png okunamadı'))});img.src=asset('splat.png'); // decode() arka plandaki sekmede hiç dönmeyebiliyor
  
  const[m,bin0,,far,sj,sb,yemek]=await Promise.all([fetch('campus.json').then(r=>r.json()),bin('map.bin').then(z=>z||raw('map.bin').then(b=>{b.raw=1;return b})),ok,fetch('outer.json').then(r=>r.json()),fetch('guney.json').then(r=>r.json()),bin('guney.bin').then(z=>z||raw('guney.bin')),unzip('m/yemek.z')]);if(!bin0.raw)heights(bin0,m);w.map=m;w.yemek=yemek;const col=w.col=new Colliders();
  const parca=parcaYukle();progress(.15,'Arazi oluşturuluyor');await tick();const G=w.ground=new Ground(m,bin0,img,far,new South(sj,sb)),gobek=gobekZemin(G,m);G.buildTerrain(scene);gobek();progress(.25,'Yollar döşeniyor');await tick();G.buildRoads(scene);G.buildWater(scene);await Promise.all([parca,yeniBinalar()]);const plan=planRooms(m,G);G.hollow(plan.holes);
  progress(.35,'Binalar inşa ediliyor');await tick();w.bld=await buildBuildings(scene,m,G,col,plan);for(const s of plan.segs(w.bld.segs))col.seg(...s);for(const l of G.lakes)l.P.forEach((p,i)=>{const q=l.P[(i+1)%l.P.length];if(l.big)for(const s of shoreSegs(p,q))col.seg(...s,{yumusak:1});else col.seg(p[0],p[1],q[0],q[1],{yumusak:1})});
  progress(.55,'Ağaçlar dikiliyor');await tick();w.forest=new Forest(scene,m,G);for(const t of w.forest.solid)col.circle(...t);buildHedges(scene,m,G);w.gobek=new Gobek(scene,G,col);w.grass=new Grass(scene,G);
  progress(.68,'Çizgiler, lambalar, çitler');await tick();scene.userData.yikim=new Yikim(col,G);w.spots=buildSpots(scene,m,G,col,w.bld);w.crowd=w.spots.crowd;w.rooms=w.spots.rooms;kaynakEsya(w,scene);w.kiyi=buildKiyi(scene,G);camZemin(scene);buildProps(scene,m,G,col,w.rooms.rooms);
  if(parcaVar('arac')||parcaVar('bitki')){const P=w.parca=new Parcalar(scene,G,parcaYerleri(m,G,col,w.forest.solid,scene.userData.npc)),K=scene.userData.parked,u=K.update;K.update=function(p,z){u.call(K,p,z);P.update(p,z)}} // park etmiş araçlarla aynı anda yenilenir
  w.crowd.col=col;w.crowd.yollar(m,col);
  progress(.75,'Gökyüzü yükleniyor');await tick();w.sky=new Sky(ren,scene);await w.sky.set(sky);w.lite=new Lite(ren,scene,w);if(PHONE)w.lite.pack();
  return w;
}
