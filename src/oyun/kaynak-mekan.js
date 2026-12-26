// Saklı kaynakların E ile açılan yerleri ve Gizli göl'deki laptoptan gelen mırıltı
import {A} from '../world/people.js';
/** h: {oyun(ad,veri), mesgul(), snd} */
export function kaynaklar(w,h){const acts=w.spots.acts,Y=w.kaynak,ok=()=>!h.mesgul(),ac=(id,son)=>h.oyun('kaynak',{id,son});
  for(const[id,t]of[['odak','masadaki videoya bak'],['bilinc','terk edilmiş laptopa bak'],['wiki','masadaki laptopa bak'],['psikoz','sehpadaki dergiyi oku'],['neuro','posteri oku'],['bolluk','sehpadaki dergiyi oku'],['rastgele','yarım çekilmiş kitaba bak']]){const{x,y,h:q,r}=Y[id];acts.add({x,y,h:q,r,t,ok,fn:()=>ac(id)})}
  {const{x,y,h:q,r,otur:o}=Y.cin;acts.add({x,y,h:q,r,t:'boş yere otur, dersi dinle',ok,fn:({foot})=>{foot.x=o.x;foot.z=-o.y;foot.yaw=-o.a;foot.pitch=0;foot.play(A.SIT,3600,-o.a);foot.y=q;foot.put();ac('cin')}})}
  // teleskop: önce video, kapanınca eskisi gibi manzaradan bir söz
  const T=acts.L.find(a=>a.t==='teleskoba bak'),laf=T.fn;T.ok=ok;T.fn=c=>ac('robot',()=>laf(c));
  murmur(w.spots.E.tick,Y.bilinc,h.snd)}
/** konuşmaya benzeyen boğuk ses: iki rezonans, hece hece açılıp kapanır; kelime yok, yaklaşınca duyulur */
function murmur(tick,{ses:[x,y]},snd){let q=null,t=0,ara=0;const R=16;
  tick.push((dt,cam)=>{const d=Math.hypot(cam.position.x-x,cam.position.z+y);if(d>R||!snd.on){if(q){q.o.stop(snd.ctx.currentTime+.3);q.g.gain.setTargetAtTime(0,snd.ctx.currentTime,.06);q=null}return}
    const c=snd.ctx,n=c.currentTime;if(!q){const o=c.createOscillator(),a=c.createBiquadFilter(),b=c.createBiquadFilter(),l=c.createBiquadFilter(),h=c.createGain(),g=c.createGain(),p=c.createStereoPanner();o.type='sawtooth';o.frequency.value=112;for(const[f,k,v]of[[a,560,5],[b,1350,7]]){f.type='bandpass';f.frequency.value=k;f.Q.value=v;o.connect(f).connect(h)}h.gain.value=0;l.type='lowpass';l.frequency.value=1700;g.gain.value=0;h.connect(l).connect(g).connect(p).connect(snd.efk);o.start();q={o,a,b,h,g,p}}
    q.g.gain.setTargetAtTime(.75*(1-d/R)**2,n,.15);{const e=cam.matrixWorld.elements,D=Math.max(d,1);q.p.pan.setTargetAtTime(Math.max(-.8,Math.min(.8,((x-cam.position.x)*e[0]+(-y-cam.position.z)*e[2])/D)),n,.1)}
    if((t-=dt)>0)return;if(--ara<=0){ara=5+Math.random()*9|0;t=.35+Math.random()*.7;q.h.gain.setTargetAtTime(0,n,.05);return}
    t=.11+Math.random()*.13;q.o.frequency.setTargetAtTime(98+Math.random()*30,n,.05);q.a.frequency.setTargetAtTime(330+Math.random()*420,n,.03);q.b.frequency.setTargetAtTime(950+Math.random()*950,n,.03);q.h.gain.setTargetAtTime(.5+Math.random()*.5,n,.018);q.h.gain.setTargetAtTime(.10,n+t*.6,.03)})}
