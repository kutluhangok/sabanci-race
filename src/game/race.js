// Yarış kuralları: tur, sıralama, bitiş, hayalet araç
import {turMadalya,yarisPara} from './galeri.js';
import {haftaBitti,haftaSonuc} from './hafta.js';
import {gorevYaris} from '../gorev/oyunda.js';
import {Driver,HUY} from '../car/ai.js';
import {elenen,hakemKarar,kapi} from '../eleme.js';
import {buildCar} from '../car/model.js';
import {wrapDiff,lerp} from '../core.js';
import {COLORS,GECIKME} from '../net.js';
import {fmt} from '../ui.js';
import {oyun} from './minigames.js';
import {LAPS,rk} from './route.js';
import {scene,S,D,M,opt,snd,ui,store,net,skor,DEV,Q,E} from './state.js';

export function mkGhost(d){const v=buildCar({kind:'coupe',ghost:true});v.group.userData.dyn=1;v.group.traverse(o=>o.userData.dyn=1);scene.add(v.group);S.ghost={v,d}}

// --- yarış kuralları
export function progress(e,dt){const c=e.p.t;if(c.i<0||c.dist>40){return}let d=wrapDiff(c.s,e.s,D.T.L);if(Math.abs(d)>70)return;e.s=c.s;e.prog+=d;e.dir=d;
  if(e.done)return;if(e.hero&&!e.ate&&M.routes[opt.route].half&&e.prog>M.routes[opt.route].half*D.T.L){e.ate=1;const r=M.routes[opt.route],o=order();snd.cal('gecis');ui.msg(r.eat,r.eat2,3);S.half=S.raceT}const L=Math.floor(e.prog/D.T.L);if(e.prog>=0&&e.started===undefined)e.started=1;
  if(L+1>e.laps&&e.prog>=0){if(e.laps>0){const t=S.raceT-e.lapT;e.times.push(t);if(e.hero)lapDone(t)}e.lapT=S.raceT;e.laps=L+1;if(e.hero&&opt.mode==='time')D.ghostRec=[];if(opt.mode==='race'&&e.laps>LAPS()){e.done=true;e.total=S.raceT;if(!e.ai)e.ai=new Driver(e.p,D.T,D.line,.7,9);if(e.hero)finish()}}}
/** Eleme (S.ele: başlayan araç sayısı, 0 klasik yarış): sıradaki kapı ve oyuncuya uzaklığı */
const yaris=()=>S.cars.filter(e=>!e.elendi&&(!e.net||e.prog>-1e3||e.done));
export function elemeKapi(){const n=S.ele,L=yaris(),k=Math.min(n-1,Math.max(1,n-L.length+1));return{k,son:n-1,m:Math.max(0,kapi(k,n,LAPS()*D.T.L)-S.me.prog)}}
/** odada kararı tek kişi verir, herkes aynı sonucu görsün: kurucu; o yarıştan çıktıysa yarışta kalan en küçük numara */
const hakem=()=>{if(net.host)return true;const Y=S.cars.filter(e=>e.net&&e.st?.race>0).map(e=>e.net.i),k=net.L.find(q=>q.h)?.i;return!Y.includes(k)&&Y.every(i=>i>net.slot)};
/** her adımda: kapıda sona kalanı ele */
export function elemeAdim(){if(!S.ele||S.state!=='race'&&S.state!=='finish')return;const L=yaris();
  if(!net.play){const e=elenen(L,S.ele,LAPS()*D.T.L);if(e)ele(e,L.length)}
  else{if(S.eleK?.n!==L.length)S.eleK={n:L.length,K:new Map()};/* defteri herkes tutar: hakem değişirse yenisi hazırdır */const e=hakemKarar(L,S.ele,LAPS()*D.T.L,S.raceT,S.eleK.K,(GECIKME+Math.min(400,net.rtt))/1e3,net.yanit+.2);
    if(e&&hakem()&&(S.eleG!==L.length||S.raceT-S.eleZ>.6)){S.eleG=L.length;S.eleZ=S.raceT;net.send({t:'ele',i:e.net?e.net.i:net.slot})}}
  if(S.sonB&&S.fin>2.5)sonuc(true);/* karar gelmedi: kalanlar yarıştan çıkmış ya da yolda duruyor */
  if(S.state==='race'&&!S.me.elendi&&L.length>1&&S.t>2){const{k,m}=elemeKapi();if(m<260&&m>30&&S.eleU!==k&&L.every(e=>e===S.me||e.prog>S.me.prog)){S.eleU=k;ui.msg('Sonuncusun!',`Kapıya ${Math.round(m/10)*10} m`,2);snd.cal('uyari')}}}
/** p: kaçıncı oldu. Elenen rakip yavaşlayıp sağdan gider */
export function ele(e,p){if(!e||e.elendi)return;e.elendi=p;if(!e.done)e.total=S.raceT;e.done=true;if(e===S.me){if(S.state!=='race'){if(S.sonB)sonuc(true);return}e.ai??=new Driver(e.p,D.T,D.line,.6,9,HUY.sakin);snd.cal('kaybet');finish();return}
  if(!e.net)e.ai=new Driver(e.p,D.T,D.line,.55,9,HUY.sakin);if(S.state==='race'&&p>2){snd.cal('gecis');ui.msg(e.name+' elendi',`${p-1} araç kaldı`,2.2)}if(S.sonB&&yaris().length<2)sonuc(true);if(S.results)showResults()}
function lapDone(t){const key='best_'+rk(),b=store.get(key,null),rec=!b||t<b;if(rec){store.set(key,t);S.best=t}
  if(!net.play&&!DEV&&!Q.has('auto')&&skor.acik&&(rec||skor.son!==key||skor.bekliyor(M.routes[opt.route].n))){skor.son=key;const r=M.routes[opt.route].n;skor.yolla({rota:r,car:opt.car,tune:D.hafta?'':store.get('tune_'+opt.car,''),t,p:opt.mode==='time'&&D.ghostRec.length>40?D.ghostRec.flat():null}).then(s=>{if(s)ui.msg('Kampüs sıralaması',`${r}: ${s}. sıradasın`,3)})}
  // hayalet rekordan ayrı tutulur: rekor yarışta kırılmış olabilir
  if(opt.mode==='time'&&D.ghostRec.length>40&&t<(store.get('ghost_'+rk(),null)?.t??1e9)){const d={t,p:D.ghostRec.flat().map(v=>+v.toFixed(2))};store.set('ghost_'+rk(),d);if(D.rakip){if(t<D.rakip.t)ui.msg(D.rakip.n+' geçildi!',fmt(t),3)}else if(S.ghost)S.ghost.d=d;else mkGhost(d)}
  const md=turMadalya(t);ui.msg(...md||[rec?'Yeni rekor tur!':'Tur tamamlandı',fmt(t)+(rec?'':'  (+'+(t-b).toFixed(2)+')')],md?3.2:2.4)}
// Dereceler araç listesinden bağımsızdır. Biten oyuncu menüye dönebilir.
export function bitisAl({at,L}){
  const k=S.klasik;
  if(!k||at!==k.at||!Array.isArray(L)||L.length<=k.L.length)return;
  k.L=L;
  if(!k.odendi&&S.state==='finish'&&L.some(q=>q.i===k.ben)){
    k.odendi=true;sonuc();
  }
  if(S.results)showResults();
}
export function order(){
  const k=S.klasik;
  if(k?.L.length){
    const bitti=new Set(k.L.map(q=>q.i));
    const ilk=k.L.map(q=>q.i===k.ben?S.me:{
      name:q.n,done:true,total:q.T,times:q.b?[q.b]:[],prog:D.T.L*LAPS(),
      renk:'#'+COLORS[q.i].toString(16).padStart(6,'0')
    });
    const diger=S.cars.filter(e=>!bitti.has(e.net?.i??k.ben)&&(!e.net||e.prog>-1e3));
    return ilk.concat(diger.sort((a,b)=>b.prog-a.prog));
  }
  return S.cars.filter(e=>!e.net||e.done||e.prog>-1e3).sort((a,b)=>(a.elendi||0)-(b.elendi||0)||(a.done&&b.done?a.total-b.total:a.done?-1:b.done?1:b.prog-a.prog))}
function finish(){S.map=false;ui.map(null);S.state='finish';S.fin=0;
  const bildirim={t:'fin',at:S.at,T:S.me.total,b:S.me.times.length?Math.min(...S.me.times):0};
  if(net.play)net.send(bildirim);
  if(S.klasik){S.klasik.bildirim=bildirim;ui.msg('BİTİŞ','Sıralama bekleniyor',1.5);return}
  if(S.ele&&net.play&&!S.me.elendi&&yaris().length>1){S.sonB=true;ui.msg('BİTİŞ','',1.5)}else sonuc()}
/** bitiş yazısı ve ödüller. Odada elemenin finalinde hakemin kararı beklenir ki yazı ile tablo ayrı şey söylemesin; bit: çizgiyi geçti */
function sonuc(bit=false){S.sonB=false;const o=order(),pos=o.indexOf(S.me)+1;if(opt.mode==='race'&&!Q.has('auto')&&store.modu!=='yaris')oyun.note('yaris',([100,84,70,48][pos-1]||40)-(net.play?0:[8,0,-6][opt.diff]||0));gorevYaris(pos);haftaBitti(pos,S.me.total);yarisPara(pos);{const e=S.me.elendi&&!bit;ui.msg(pos===1?'KAZANDIN!':e?'ELENDİN':pos+'. OLDUN',e?`${pos}. oldun`:'',3)}}
export function ghost(){const g=S.ghost;if(!g)return;const t=S.raceT-S.me.lapT,d=g.d.p,i=Math.floor(t*20),n=d.length/7;if(S.me.laps<1||i+1>=n){g.v.group.visible=false;return}g.v.group.visible=true;const f=t*20-i,a=i*7,b=a+7,q=k=>lerp(d[a+k],d[b+k],f);let da=d[b+3]-d[a+3];g.v.group.position.set(q(0),q(1),q(2));E.set(-q(5),-(d[a+3]+da*f),Math.atan(q(4)),'YZX');g.v.group.quaternion.setFromEuler(E)}
export function record(){if(opt.mode!=='time'||S.me.laps<1)return;const t=S.raceT-S.me.lapT,p=S.me.p;while(D.ghostRec.length<t*20)D.ghostRec.push([p.x,p.y,p.z,p.psi,p.gp,p.gr,0])}

export function showResults(){const o=order();const v0=D.T.L*LAPS();S.results=o.map((e,i)=>({n:e.name,me:e.hero,t:e.done&&!e.elendi?e.total:null,el:e.elendi?S.ele-e.elendi+1:0,gap:e.done?null:Math.max(0,(v0-e.prog)/45),best:e.times.length?Math.min(...e.times):null,color:e.renk??e.v.paint.color.getStyle()}));let lt=o[0].total;if(!net.play&&!S.ele)S.results.forEach(r=>{if(r.t===null){r.t=S.raceT+r.gap;r.est=true}});ui.results(S.results,net.play?net:null,haftaSonuc());
  if(S.klasik&&!S.klasik.odendi)ui.q('#res h2').textContent='Sıralama doğrulanamadı'}
