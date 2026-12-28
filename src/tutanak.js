// Kampüs güvenliğinin kuralları: neye kızar, ne zaman yakalar, tutanak ne yazar. Yalnız hesap: ekran ve oyun durumu bilmez (tools/test.mjs dener).
// Aracı süren src/world/raid.js, oyuna bağlayan src/game/guvenlik.js, postayı gösteren src/game/phone.js
import {CEZA} from './denge.js';
export const SINIR=50; // km/s
/** suç: [tutanaktaki adı, şeritteki adı, görevlinin notu] */
export const SUC={
  hiz:['Hız sınırını aşmak','Hız yaptın',['Kampüste sınır 50. Burası pist değil.','Kazlar bile daha yavaş gidiyor.','“Derse yetişiyordum” dedi. Bugün dersi yokmuş.']],
  carpma:['Güvenlik aracına çarpmak','Güvenliğe çarptın',['Araç daha yeni yıkanmıştı.','“Fren tutmadı” dedi. Frenler gayet iyi.','Tamponu ben söktüm, ben takacağım.']],
  kapi:['Ana kapıyı kırmak','Kapıyı kırdın',['Kol bu ay kaçıncı kez değişiyor, sayamadık.','Kart okutmak iki saniye sürüyor.']],
  drift:['Tehlikeli sürüş','Gözünün önünde drift',['Güzeldi ama yasak.','Lastik izlerini kim silecek?']],
  korna:['Gereksiz korna','Kornayla kızdırdın',['Kafam şişti.','Kütüphanede sınava çalışanlar var.']],
  kacmak:['Dur ihtarına uymamak','Kaçtın',['Peşinden koşturdu.']]};

/** Güvenliğin siniri: 0 sakin, 1 peşine düşer. Görmediğine kızmaz, zamanla yatışır */
export class Sinir{
  constructor(){this.sifir()}
  sifir(){this.v=0;this.pay={hiz:0,drift:0,korna:0};this.uyardi=false;this.sus=0;this.enHiz=0}
  /** g: {gor: bizi görüyor mu, hiz: km/s, drift, korna}. Döner: null, 'uyari' ya da peşe düşüren suç */
  adim(dt,g){if(this.sus>0){this.sus-=dt;return null}const e={hiz:g.gor&&g.hiz>SINIR+4?.28+(g.hiz-SINIR)/55:0,drift:g.gor&&g.drift?.5:0,korna:g.gor&&g.korna?.4:0};let t=0;for(const k in e){this.pay[k]+=e[k]*dt;t+=e[k]}
    if(!t){this.v=Math.max(0,this.v-dt*.14);if(!this.v&&(this.uyardi||this.enHiz))this.sifir();return null}if(e.hiz)this.enHiz=Math.max(this.enHiz,g.hiz);
    this.v=Math.min(1,this.v+t*dt);if(this.v>=1){return this.neden()}if(this.v>.18&&!this.uyardi){this.uyardi=true;return'uyari'}return null}
  /** en çok neye kızdı */
  neden(){return Object.entries(this.pay).reduce((a,b)=>b[1]>a[1]?b:a)[0]}}

/** Kovalamaca. iz: 1 dibinde, 0 izini kaybettirdin; tut: 1 olunca yakalandın */
export class Kovalama{
  constructor(){this.iz=1;this.tut=0;this.t=0}
  /** d uzaklık (m), hiz oyuncunun hızı (m/s), gor güvenlik görüyor mu. Döner: null, 'yakaladi', 'kactin' */
  adim(dt,{d,hiz,gor}){this.t+=dt;
    // durana hemen, yavaş gidene yanında kaldıkça yetişir
    const y=d<9.5?hiz<2.5?1/1.2:hiz<12?1/4.5:1/9:0;this.tut=Math.min(1,Math.max(0,this.tut+(y||-.35)*dt));
    // gözden uzaklaşınca iz soğur, yeniden görünce ısınır; uzun sürerse güvenlik yorulur
    const yorgun=this.t>60,s=d>130?.26:d>55&&!gor?.15:d>85?.09:0;this.iz=Math.min(1,Math.max(0,this.iz+(s?-s*(yorgun?2:1):yorgun?-.04:gor?.22:.05)*dt));
    return this.tut>=1?'yakaladi':this.iz<=0?'kactin':null}}

const on=n=>Math.round(n/10)*10;
/** suçların cezası: {L:[[suç, ₺]], top}. suc: suç adları, hiz: ölçülen en yüksek hız */
export function cezaKes(suc,hiz=0){const L=[...new Set(suc)].filter(k=>SUC[k]).map(k=>[k,k==='hiz'?on(Math.min(CEZA.hizEn,CEZA.hiz+Math.max(0,hiz-SINIR)*CEZA.hizKm)):CEZA[k]]),top=Math.min(CEZA.en,L.reduce((a,q)=>a+q[1],0));return{L,top}}
/** kayıttan gelen postayı denetler; bozuk satır atılır */
export const EN_POSTA=15,postaOku=L=>(Array.isArray(L)?L:[]).filter(m=>m&&typeof m==='object'&&Number.isInteger(m.no)&&Array.isArray(m.L)&&m.L.length&&m.L.every(q=>Array.isArray(q)&&SUC[q[0]]&&Number.isFinite(q[1]))&&['plaka','yer','gun','saat','not'].every(k=>typeof m[k]==='string')&&['top','kesilen'].every(k=>Number.isFinite(m[k]))).slice(0,EN_POSTA);
