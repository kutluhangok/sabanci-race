// Yarış rotası: merkez çizgisi, yarış çizgisi, bariyerler
import {racingLine} from '../car/ai.js';
import {Colliders} from '../car/physics.js';
import {buildRouteProps} from '../world/props.js';
import {Track} from '../world/track.js';
import {M,G,opt,D,isFree,scene} from './state.js';

// rota: merkez çizgisi, yarış çizgisi ve rotaya özel bariyerler
const RT=[];let rgrp=null;
export function route(i){if(!RT[i]){const t=new Track(M.routes[i]),l=racingLine(t);l.soft=new Float32Array(t.n);for(let k=0;k<t.n;k++)l.soft[k]=G.surface(t.x[k],t.z[k],0,{}).m===3?.78:1;RT[i]={T:t,line:l}}return RT[i]}
export function useRoute(){const r=route(opt.route);D.T=r.T;D.line=r.line;const k=isFree()?'free':String(opt.route);if(k===D.rkey)return;D.rkey=k;if(rgrp){scene.remove(rgrp);rgrp.traverse(o=>{o.geometry?.dispose()})}rgrp=null;scene.userData.yikim.grupSil('rota');D.rcol=new Colliders();if(k!=='free')rgrp=buildRouteProps(scene,M,D.T,G,D.rcol);D.shadowsDirty=true}
export const LAPS=()=>M.routes[opt.route].laps||opt.laps; // yemek yarışları tek tur: gidiş ve dönüş
export const rk=()=>M.routes[opt.route].n.toLowerCase().replace(/[^a-zçğıöşü]+/g,'')+'_'+opt.car;
