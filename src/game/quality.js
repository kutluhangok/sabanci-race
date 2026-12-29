// Kalite, çözünürlük, gölgelendirici derleme ve kareyi çizme
import {swapTextures} from '../core.js';
import {PHONE,dosyaBoyu} from '../device.js';
import {DynRes} from '../goruntu/dynres.js';
import {ISIK} from '../goruntu/isik.js';
import {Ayna,AYNAK} from '../goruntu/ayna.js';
import {butce} from '../goruntu/parcacik-kural.js';
import {ren,QUAL,opt,D,post,cam,w,scene,lamp,smoke,S,foot,cube,skids} from './state.js';
import * as THREE from 'three';

export const dyn=PHONE?{ok:false,scale:1,reset(){},begin(){},end(){}}:new DynRes(ren);
export const AD={f:0,s:1,t:0}; // uyarlanabilir çözünürlük: denemeden önceki kare süresi ve ölçek
export function fit(){const q=QUAL[opt.quality],p=Math.min(devicePixelRatio,q.px,Math.sqrt((PHONE?q.mx:q.mp*1e6)/(innerWidth*innerHeight)))*(dyn.ok?1:D.scale); // mp: en çok kaç milyon piksel çizilir
  D.RW=Math.max(320,Math.round(innerWidth*p));D.RH=Math.max(200,Math.round(innerHeight*p));ren.setSize(D.RW,D.RH,false);post.samples=q.ms;post.komsu=opt.quality>0;post.setSize(Math.round(D.RW*dyn.scale),Math.round(D.RH*dyn.scale),D.RW,D.RH);dyn.reset();cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',fit);
/** Ölçek kareden sonra değişirse tuval silinir ve ekrana bir kare siyah gider. Bu yüzden yeni boy bir sonraki çizimin başında uygulanır */
let boyut=false;export const sigdir=()=>{boyut=true};

/** suda düzlemsel yansıma; telefonda yok */
export const ayna=PHONE?null:new Ayna(ren,w.ground.lakes);
/** ışık efektleri: hüzme, lens çizgisi, yansıma */
export const isikAyar=()=>{ayna?.ayar(AYNAK[opt.isik?opt.quality:0]);post.isik.k=ISIK[opt.isik?opt.quality:0];post.isik.derle(post)};
export function applyQuality(){const q=QUAL[opt.quality];w.sky.setHaze(opt.haze);D.scale=1;dyn.st={i:0};AD.f=AD.t=0;D.lowered=0;w.grass.mesh.geometry.instanceCount=26000*q.grass|0;w.gobek.kalite(q.grass);smoke.kur(butce(opt.quality,PHONE));const sh=w.sky.sun.shadow;if(sh.mapSize.x!==q.sm){sh.mapSize.set(q.sm,q.sm);sh.map?.dispose();sh.map=null}sh.camera.far=q.far;D.tier=0;w.lite.far=q.li;w.lite.sabit(q.sb);w.crowd.k=q.ki*q.ki;w.crowd.last=null;scene.userData.parked.ar=q.ar;scene.userData.parked.update(cam.position,true);fit();isikAyar();w.forest.last=null}
/** masaüstünde kalite değişti: oyun açık kalır, dokular ve gökyüzü arkada inip yerinde değişir */
export async function refresh(){if(PHONE)return;const q=opt.quality;dosyaBoyu(q);await Promise.all([w.sky.set(opt.sky),swapTextures(ren,()=>opt.quality===q)]).catch(e=>console.warn('kalite dosyaları inmedi',e))}
/** bütün gölgelendiriciler yükleme ekranında, tarayıcının izin verdiği kadar paralel derlenir; yoksa ilk saniyeler donar */
export async function derle(){post.first=true;ren.setRenderTarget(post.rt);const p=ren.compileAsync(scene,cam);ren.setRenderTarget(null);await Promise.race([p,new Promise(r=>setTimeout(r,20000))]).catch(()=>{})}
/** göğe bağlı öbür sayılar: farlar, sıcak renk, duman, festivalin gece hâli */
let gn;export function gokSayi(){const K=w.sky.K,n=w.sky.name==='night';lamp.intensity=K.far;post.fin.uniforms.warm.value=K.warm;smoke.renk(...K.duman);if(gn!==n){gn=n;w.spots.night?.(n)}}
export async function applySky(){if(w.sky.name!==opt.sky||w.sky.B)await w.sky.set(opt.sky);gokSayi();const im=n=>performance.mark('acilis:'+n);if(!PHONE){im('gölgelendirici');await derle()}im('uzak gölge');D.shadowsDirty=false;w.sky.bakeFar(w.forest);w.crowd.last=null}
/** "Hızlı"da sabit gölgeler hazır haritadan gelir: itilen araç, devrilen ağaç ya da yıkılan eşya durunca harita bir kez, en sık 3 saniyede bir yenilenir */
let gt=0,gk='0|0|0';export function golgeYenile(){if(PHONE||!w.lite.sb||w.sky.dilim)return;const p=scene.userData.parked.park,y=scene.userData.yikim,k=p.yer+'|'+w.forest.down.length+'|'+y.yer;if(k===gk||D.time-gt<3||y.oynak||p.A.length||p.H.length||w.forest.moving)return;gk=k;gt=D.time;w.sky.bakeFar(w.forest)}
/** telefon: 30 karenin altına inince önce çözünürlük, sonra çim ve uzaktaki ayrıntılar azalır */
export function adapt(real){if(real>.25)return;/* mod değişince ve tek tük takılmalarda acele etme */if(S.ast!==S.state){S.ast=S.state;S.adj=-2.5;D.frameAvg=Math.min(D.frameAvg,22)}D.frameAvg+=(Math.min(real,.07)*1000-D.frameAvg)*.04;if((S.adj=(S.adj||0)+real)<1.8)return;const q=QUAL[opt.quality];
  if(D.frameAvg>28){if(D.scale>.66){D.scale=Math.max(.64,D.scale*.87);sigdir()}else if(D.tier<3){D.tier++;w.grass.mesh.geometry.instanceCount=D.tier>1?0:13000*q.grass|0;w.lite.far*=.78;if(D.tier>1)w.sky.sun.shadow.camera.far=18;if(D.tier>2){post.samples=0;post.setSize(D.RW,D.RH)}}else return;D.lowered=D.time;S.adj=0}
  else if(D.frameAvg<20&&D.scale<1&&!D.tier&&D.time-D.lowered>14){D.scale=Math.min(1,D.scale*1.08);S.adj=0;D.lowered=D.time;sigdir()}}
/** kampüsün bütün örgülerini ve dokularını oyun başlamadan ekran kartına yükler: yeni bir yere girince takılmaz */
export function warm(){const fc=[],vs=[];scene.traverseVisible(o=>{if(o.isMesh&&o.frustumCulled){o.frustumCulled=false;fc.push(o)}});w.ground.terrain.children.forEach(o=>{if(!o.visible){o.visible=true;vs.push(o);if(o.frustumCulled){o.frustumCulled=false;fc.push(o)}}});const t=new THREE.WebGLRenderTarget(64,64,{type:THREE.HalfFloatType,samples:post.samples}),au=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;ren.setRenderTarget(t);ren.render(scene,cam);ren.setRenderTarget(null);ren.shadowMap.autoUpdate=au;t.dispose();fc.forEach(o=>o.frustumCulled=true);vs.forEach(o=>o.visible=false)}
export function render(dt){if(boyut){boyut=false;fit()}ren.info.reset();{const cf=QUAL[opt.quality].cube;if(cf&&(post.first||(S.cf=(S.cf||0)+1)%cf===0)&&(!foot.on||post.first||S.me.v.group.position.distanceToSquared(cam.position)<900))cube.update(scene,S.me.v.group.position,[S.me.v.group,w.grass.mesh,skids.mesh,...(S.ghost?[S.ghost.v.group]:[])],post.first?6:1)}w.sky.sun.shadow.needsUpdate=true;post.fin.uniforms.ex.value=w.sky.K.exp;post.blur=S.state==='menu'||foot.on&&!S.pas||S.tune?0:1;if(ayna){ayna.ciz(scene,cam,post.w,post.h,[w.grass.mesh,skids.mesh,w.hava.damla],w.lite.L,post.first);ayna.ana=true}post.render(scene,cam,dt,D.time);if(ayna)ayna.ana=false}
