// Dinlenen anlatımlar: FENS'teki kuantum dersi (MIT OpenCourseWare ses kaydı) ve FMAN 1099 paneli (cihazın Türkçe sesiyle okunur)
import {silent} from './audio.js';
const PITCH={'Moderatör':1.02,'Stüdyo kurucusu':.78,'Oyun tasarımcısı':1.22,'Sanat yönetmeni':.92,'Öğrenci':1.32};
export class Lecture{
  constructor(w,ui,snd){Object.assign(this,{w,ui,snd,on:null,held:false})}
  /** telefon: ders sesi indikten sonra çalabilsin diye aynı <audio> ilk dokunuşta sessiz bir kayıtla açılır */
  bless(){if(this.pre)return;const a=this.pre=silent();a.play().catch(()=>{if(this.pre===a&&!this.a)this.pre=null});try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch{}}
  /** yayanın bulunduğu yerdeki anlatım */
  here(f){if(!f.on||f.ride)return null;const L=this.w.spots.lec,r=this.w.rooms.at(f.x,-f.z,f.y);for(const k in L)if(L[k].room===r&&(!L[k].in||L[k].in(f.x,-f.z)))return k;return null}
  label(f){const k=this.here(f);return!k?'':this.on===k?'E: dinlemeyi bırak':k==='kuantum'?'E: dersi dinle':'E: paneli dinle'}
  toggle(f){const k=this.here(f);if(this.on)this.stop();else if(k)this.start(k)}
  start(k){if(this.on===k)return;this.stop();this.on=k;k==='kuantum'?this.quantum():this.panel()}
  stop(end){if(!this.on)return;this.on=null;this.ui.say(null);this.a?.pause();this.u=null;try{speechSynthesis?.cancel()}catch{}if(end)this.ui.msg(end,'',2.2)}
  async quantum(){const u=this.ui;u.msg('Quantum Physics I','Prof. Allan Adams · MIT OpenCourseWare',3.2);
    try{if(!this.a){this.busy??=Promise.all([fetch('ders/kuantum.m4a').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}),fetch('ders/kuantum.json').then(r=>r.json())]);const[b,j]=await this.busy;const url=URL.createObjectURL(new Blob([b],{type:'audio/mp4'})),a=this.pre||new Audio(url);if(this.pre)a.src=url;a.preload='auto';this.cap=j.c;const s=this.snd;if(s.ctx){this.g=s.ctx.createGain();s.ctx.createMediaElementSource(a).connect(this.g).connect(s.out);this.g.gain.value=1.25}a.onended=()=>{if(this.on==='kuantum'){a.currentTime=0;this.stop('Ders bitti')}};this.a=a}
      if(this.on==='kuantum'&&!this.held)await this.a.play()}
    catch(e){if(e?.name==='AbortError')return;this.busy=null;if(this.on==='kuantum'){this.stop();u.msg('Ders açılamadı','Biraz sonra tekrar dene',2.4)}}}
  voice(){if(!('speechSynthesis'in window))return null;const L=speechSynthesis.getVoices().filter(v=>/^tr/i.test(v.lang)&&v.localService);return L[0]||null}
  /** panel: satırlar sırayla okunur; Türkçe ses yoksa altyazı kendi hızında akar */
  panel(){const L=this.w.spots.lec.panel.L;this.i??=0;const next=()=>{if(this.on!=='panel')return;const l=L[this.i%L.length];this.ui.say(...l);const v=this.mute>1?null:this.voice(),need=2.4+l[1].length*.055;this.t=null;if(!v||!this.snd.vol){this.t=2.4+l[1].length*.055;return}
      const u=this.u=new SpeechSynthesisUtterance(l[1]);u.voice=v;u.lang=v.lang;u.pitch=PITCH[l[0]]??1.1;u.rate=1.02;u.volume=Math.min(1,this.snd.vol*1.15);let began=0;u.onstart=()=>began=performance.now();const go=()=>{if(this.u===u&&this.on==='panel'){const el=(performance.now()-(began||performance.now()))/1000;if(el<l[1].length*.022){this.mute=(this.mute||0)+1;this.u=null;this.t=need-el;return}this.mute=0;this.i++;this.gap=setTimeout(next,380)}};u.onend=go;u.onerror=()=>{if(this.u===u&&this.on==='panel')this.t=2.4+l[1].length*.055};this.wd=setTimeout(()=>{if(!began&&this.u===u&&this.on==='panel'&&!this.held){this.u=null;speechSynthesis.cancel();this.t=2+l[1].length*.055}},3500);speechSynthesis.speak(u)};
    this.next=next;clearTimeout(this.gap);next()}
  hold(v){if(v===this.held)return;this.held=v;if(!this.on)return;if(this.on==='kuantum'){v?this.a?.pause():this.a?.play().catch(()=>{})}else try{v?speechSynthesis.pause():speechSynthesis.resume()}catch{}}
  update(dt,f){if(!this.on)return;if(this.here(f)!==this.on){this.stop();return}
    if(this.on==='kuantum'){if(!this.a||!this.cap)return;const t=this.a.currentTime;let c=null;for(const q of this.cap){if(q[0]>t+.05)break;c=q}if(c&&t<c[1]+1.6)this.ui.say('Quantum Physics I',c[2]);else this.ui.say(null)}
    else if(this.t!=null&&(this.t-=dt)<=0){this.t=null;this.i++;this.next()}}
}
