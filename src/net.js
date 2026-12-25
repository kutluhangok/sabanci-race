// Birlikte oynayanlar (aynı Wi‑Fi ya da internet odası): bağlantı, durum gönderme, ara değerleme
import {clamp,lerp} from './core.js';
const RATE=1/20,DELAY=110,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),r2=v=>Math.round(v*100)/100,r3=v=>Math.round(v*1000)/1000;
/** internet odalarının sunucusu: derlerken VITE_ODA ile verilir. Boşsa yalnız Wi‑Fi odası vardır (tools/oda.mjs) */
export const UZAK=(import.meta.env?.VITE_ODA||'').replace(/\/*$/,'');
export const COLORS=[0xb01116,0x1450b4,0xdfa400,0x0f6b3a];
/** durum dizisi: 0 zaman, 1-3 konum, 4 yön, 5-6 hız, 7 dönüş, 8 direksiyon, 9 devir, 10 gaz, 11 fren, 12-13 eğim, 14-15 yatma, 16 yaya mı, 17-19 yaya konumu, 20 yaya yönü, 21 hareket, 22 yarışta mı, 23 ilerleme, 24 tur, 25 bindiği (0 yok, 1-4 o sıradaki oyuncunun arabası, 10 jetski), 26 korna, 27 hasar (altı rakam) */
export class Net{
  constructor(){this.ws=null;this.on=false;this.slot=-1;this.L=[];this.peers=new Map();this.off=0;this.rtt=1e9;this.t=0;this.pt=0;this.cb={};this.links=[];this.err='';this.info={};this.jet='';this.jetK='';this.yeni=false;this.don=-1e9;this.key=(location.hash.slice(1).match(/^[A-Za-z]{4,5}$/)||[''])[0].toUpperCase()}
  get host(){return this.L.some(p=>p.i===this.slot&&p.h)}
  get hostName(){return this.L.find(p=>p.h)?.n||''}
  now(){return Date.now()+this.off}
  /** oda bilgisi: davet bağlantısı, kod, Wi‑Fi'ya açılma durumu */
  async look(){if(UZAK){this.info={ok:1,uzak:1,code:this.on?this.key:''};const u=new URL(location.href);u.hash=this.key;u.search='';this.links=this.on?[u.href]:[];return this.info}try{const r=await fetch(new URL('mp-info',new URL('.',location.href)),{cache:'no-store'});const o=r.ok&&(r.headers.get('content-type')||'').includes('json')?await r.json():null;this.info=o||{};this.links=o?.links||[];return o}catch{this.info={};return null}}
  /** "Odayı Wi‑Fi'ya aç" ('1'), "Odayı internete aç" ('net') ve kapatma ('kapat'): sunucu işi yapar, bitene kadar durum izlenir */
  async share(ne='1'){await fetch(new URL('mp-open',new URL('.',location.href)),{method:'POST',headers:{'x-oda':ne}}).catch(()=>{});for(let i=0;i<90;i++){await this.look();this.cb.list?.();if(this.info.st!=='derleniyor'&&this.info.net?.st!=='hazirlaniyor')return;await new Promise(r=>setTimeout(r,900))}}
  async open(name,car,pl,m=''){this.name=name;this.car=car;this.pl=pl;this.m=m;if(this.ws||this.bek){this.hi();return this.on||this.soz}this.err='';this.bek=true;return this.soz=this.bagla().finally(()=>this.bek=false)}
  async bagla(){const base=new URL('.',location.href);const info=await this.look();if(!info?.ok){this.err='sunucu';this.cb.list?.();return false}if(UZAK&&!this.key&&!this.yeni){this.err='sec';this.cb.list?.();return false}if(info.need&&!this.key){this.err='kod';this.cb.list?.();return false}
    return new Promise(res=>{const u=new URL('mp',UZAK?UZAK+'/':base);u.protocol=u.protocol==='https:'?'wss:':'ws:';if(this.yeni)u.searchParams.set('yeni','1');else if(this.key)u.searchParams.set('k',this.key);if(!this.yeni&&this.jet&&this.jetK===this.key)u.searchParams.set('j',this.jet);this.yeni=false;this.bit=res;const ws=this.ws=new WebSocket(u),zm=setTimeout(()=>{if(this.ws===ws&&!this.on)ws.close()},75000);this.cb.list?.();ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}this.msg(m)};ws.onerror=()=>{};ws.onclose=()=>{clearTimeout(zm);if(this.ws!==ws){res(false);return}const was=this.on;this.ws=null;this.on=false;this.L=[];for(const p of[...this.peers.values()])this.gone(p);if(!this.err)this.err=was?'koptu':info.need?'yanlis':'sunucu';this.cb.list?.();if(was)this.cb.lost?.();res(false)}})}
  /** odadan çık; internet odasında başka oda seçilebilir */
  cik(){this.close();this.key='';this.err=UZAK?'sec':'';if(location.hash)history.replaceState(null,'',location.pathname+location.search);this.cb.list?.()}
  close(){const w=this.ws;this.ws=null;this.jet='';this.yeni=false;this.on=false;this.L=[];this.slot=-1;this.err='';for(const p of[...this.peers.values()])this.gone(p);w?.close()}
  hi(name,car,pl,m){if(m!==undefined)this.m=m;if(name!==undefined)this.name=name;if(car)this.car=car;if(pl)this.pl=pl;this.send({t:'hi',n:this.name,c:this.car,pl:this.pl,m:this.m||'',g:this.g||''})}
  send(o){if(this.ws?.readyState===1&&this.ws.bufferedAmount<65536)this.ws.send(JSON.stringify(o))}
  ping(){this.send({t:'p',c:Date.now()})}
  gone(p){this.peers.delete(p.i);this.cb.leave?.(p)}
  msg(m){if(m.t==='you'){this.slot=m.i;this.jet=m.j||'';if(UZAK)this.key=m.k||this.key;this.jetK=this.key;this.on=true;if(UZAK)this.look();this.hi();this.ping();this.bit?.(true)}
    else if(m.t==='full'||m.t==='yok'||m.t==='mesgul'){this.err=m.t==='full'?'dolu':m.t;this.on=false;const w=this.ws;this.ws=null;w?.close();this.bit?.(false);this.cb.list?.()}
    else if(m.t==='p'){const n=Date.now(),rt=n-m.c;if(rt<this.rtt+4){this.rtt=Math.min(rt,this.rtt);this.off=m.s-(m.c+n)/2}}
    else if(m.t==='list'&&Array.isArray(m.L)){this.L=m.L;for(const p of[...this.peers.values()])if(!m.L.some(q=>q.i===p.i))this.gone(p);for(const q of m.L){const p=this.peers.get(q.i);if(p){p.n=q.n;if(p.c!==q.c||p.pl!==q.pl||p.m!==q.m||p.g!==q.g){p.g=q.g;p.c=q.c;p.pl=q.pl;p.m=q.m;this.cb.car?.(p)}}}this.cb.list?.()}
    else if(m.t==='s'&&m.i!==this.slot&&m.d?.length>=25){let p=this.peers.get(m.i);if(!p){const q=this.L.find(q=>q.i===m.i);if(!q||m.d[22]<0)return;p={i:m.i,n:q.n,c:q.c,pl:q.pl,m:q.m,g:q.g,B:[],lag:1e12,last:0};this.peers.set(m.i,p);this.push(p,m.d);this.cb.join?.(p);return}this.push(p,m.d)}
    else this.cb[m.t]?.(m)}
  push(p,d){if(d[22]<0){this.gone(p);return}const n=performance.now(),B=p.B;p.last=n;const lag=n-d[0];p.lag=lag<p.lag||lag>p.lag+3000?lag:p.lag+(lag-p.lag)*.004;if(B.length&&d[0]<=B.at(-1)[0]){if(B.at(-1)[0]-d[0]>2000)B.length=0;else return}B.push(d);if(B.length>24)B.shift()}
  /** durumu saniyede 20 kez yolla */
  tick(dt,make){this.t+=dt;this.pt+=dt;if(this.pt>3){this.pt=0;this.ping()}if(!this.on||this.t<RATE)return;this.t%=RATE;const d=make();if(d)this.send({t:'s',d:[Math.round(performance.now()),...d.map((v,i)=>i===3||i===6||i===7||i>9&&i<15||i===19?r3(+v||0):r2(+v||0))]})}
  /** oyuncunun şu an gösterilecek durumu */
  sample(p,o=p.o??={}){const B=p.B,n=B.length;if(!n)return null;const t=performance.now()-p.lag-DELAY;let i=n-1;while(i>0&&B[i][0]>t)i--;const a=B[i],b=B[Math.min(n-1,i+1)],w=b[0]-a[0],k=w>0?clamp((t-a[0])/w,0,1):0,q=j=>lerp(a[j],b[j],k),jump=Math.hypot(b[1]-a[1],b[2]-a[2])>25,ex=i===n-1?clamp((t-a[0])/1000,0,.25):0;
    const z=jump&&k<1?j=>a[j]:q;o.x=z(1)+a[5]*ex;o.z=z(2)+a[6]*ex;o.y=z(3);o.psi=a[4]+wrap(b[4]-a[4])*(jump?0:k)+a[7]*ex;o.vx=q(5);o.vz=q(6);o.r=q(7);o.steer=q(8);o.rpm=q(9);o.thr=q(10);o.brk=q(11);o.gp=q(12);o.gr=q(13);o.pitch=q(14);o.roll=q(15);const f=(k<.5?a:b);o.foot=f[16];const fj=Math.hypot(b[17]-a[17],b[18]-a[18])>6;o.fx=fj?f[17]:q(17);o.fz=fj?f[18]:q(18);o.fy=fj?f[19]:q(19);o.fa=a[20]+wrap(b[20]-a[20])*k;o.an=f[21]|0;o.race=f[22];o.prog=q(23);o.laps=f[24]|0;o.ride=f[25]|0;o.kor=f[26]|0;o.has=f[27]|0;o.kod=f[28]|0;o.bak=f[29];o.old=performance.now()-p.last;return o}
}
