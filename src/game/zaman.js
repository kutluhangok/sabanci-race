// Zaman akışı: gezintide saat işler, gökler birbirine karışarak değişir. Yalnız saat birden atlarsa (odaya katılmak, gerçek saat) ekran kısa süre kararır
import {GECIS,GUN,ILK,SABIT,agir,gercek,gok,mod24,ortak,sirada} from '../saat.js';
import {applySky,gokSayi} from './quality.js';
import {D,S,opt,post,w,ui,net} from './state.js';
export const AKIS=[[0,'Sabit'],[1,'Oyun saati'],[2,'Gerçek saat']];
let s=ILK.day,fade=1,yon=0;
/** gök menüden seçilince ya da oyun başlayınca: saat göğe uymuyorsa o göğün saatine alınır */
export function zamanSifirla(){if(agir(s)!==opt.sky)s=ILK[opt.sky]??ILK.day;if(w.sky.B&&!akar()){w.sky.set(opt.sky).then(()=>{gokSayi();w.sky.bakeFar(w.forest)})}}
const akar=()=>opt.akis&&opt.mode==='free';
export const zaman=()=>({s,fade,m:w.sky.m});
/** ekrandaki saat; akış kapalıysa null */
export const saat=()=>akar()?s:null;
async function gec(){D.don=true;try{opt.sky=agir(s);await applySky();ui.sync()}catch(x){console.warn('gök değişmedi',x);opt.sky=w.sky.name}finally{D.don=false;yon=1;D.last=performance.now();post.first=true;w.forest.last=null}}
export function zamanAdim(dt){w.crowd.saat=opt.mode!=='free'||S.state==='menu'?null:akar()?s:SABIT[opt.sky]??SABIT.day;if(yon){fade=Math.min(1,Math.max(0,fade+yon*dt*1.8));post.fin.uniforms.fade.value=fade;if(yon<0&&fade<=0){yon=0;gec();return}if(yon>0&&fade>=1)yon=0}
  if(!akar()||S.state!=='race'||yon<0)return;
  s=opt.akis===2?gercek():net.play?ortak(Date.now()):mod24(s+dt*24/GUN);
  const g=gok(s),K=w.sky,n=sirada(s);K.akar=true;
  // sıradaki göğün dosyası yaklaşık bir dakika önceden arka planda hazırlanır
  if(n.kalan<.9)K.yukle(n.g[3]).catch(()=>{});
  let a=K.A?.name,b=K.B?.name,h; // h: gidilecek oran
  if(!K.B){if(a===g.a&&!g.b)return;if(g.b&&(a===g.a||a===g.b)){b=g.b;K.m=a===g.a?0:1;a=g.a;h=g.m}else{const q=GECIS.find(q=>q[2]===a&&q[3]===g.a);if(!q){atla();return}b=g.a;K.m=0;h=1}}
  else if(g.b===b&&g.a===a)h=g.m;else h=g.a===a&&!g.b?0:1; // geçiş bitti ya da saat ilerledi: yarım kalan önce tamamlanır
  const A=K.cache[K.key(a)],B=K.cache[K.key(b)];if(!A||!B){K.yukle(a).catch(()=>{});K.yukle(b).catch(()=>{});return}
  const m=K.m+Math.max(-dt/4,Math.min(dt/4,h-K.m));
  if(m>=1&&h===1&&!K.dilim&&K.taraf===B)K.saf(B);else if(m<=0&&h===0&&!K.dilim&&K.taraf===A)K.saf(A);else K.karis(A,B,Math.min(.9999,Math.max(.0001,m)),w.forest);
  gokSayi();if(K.name!==opt.sky){opt.sky=K.name;ui.sync();w.crowd.last=null;const q=GECIS.find(q=>q[2]===a&&q[3]===b);if(q&&K.name===b)ui.msg(q[4],'',2.2)}}
// gökyüzü inmeden kararmaz: inmezse ekran sürekli kararıp açılırdı
const atla=()=>{const K=w.sky,g=agir(s);if(!K.cache[K.key(g)]){K.yukle(g).catch(()=>{});return}if(!yon&&!S.map&&!S.tune&&!D.MG&&!D.S_ex)yon=-1};
/** denemek için saati ayarla */
export const zamanAtla=v=>{s=mod24(v??s+sirada(s).kalan)};
