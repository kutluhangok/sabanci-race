// Arabadan çıkan parçacıkların kuralları: ne, ne zaman, ne kadar. Çizim parcacik.js, oyuna bağlantı src/game/parcaciklar.js
// Hiçbir dosyayı içe aktarmaz, npm test düz Node'da dener. Yüzeyler ground.js'teki gibi: 0 asfalt, 1 kaldırım/taş, 2 çim, 3 toprak
const k01=v=>v<0?0:v>1?1:v;
/** buhar: jetskinin serpintisi ve yıkamanın köpüğü */
export const TUR={buhar:0,duman:1,toz:2,su:3,ot:4,yaprak:5,kivilcim:6};
/** ömür, saniye */
export const OMUR={buhar:1.18,duman:3.5,toz:2.6,su:.8,ot:.9,yaprak:1.8,kivilcim:.45};
/** ayrı havuzda durup keskin çizilenler: kıvılcım yağmuru driftin dumanını silmesin */
export const SERT=new Set(['ot','yaprak','kivilcim']);
const BUTCE=[[[260,80,.5],[640,160,1],[960,240,1.25]],[[140,40,.35],[180,60,.45],[240,80,.6]]];
/** aynı anda yaşayabilecek yumuşak ve sert parça sayısı; oran: çıkış sıklığının çarpanı */
export const butce=(kalite,telefon)=>{const[yumusak,sert,oran]=BUTCE[telefon?1:0][kalite];return{yumusak,sert,oran}};
/** bir tekerden çıkanlar: [tür, saniyede adet, yoğunluk]. m yüzey, hiz m/sn, islak 0-1, arka: arka teker mi */
export function tekerden({m,slip,hiz,islak,hava,arka}){const L=[];if(hava)return L;
  if(m<2){if(slip>.75)L.push(['duman',14,(.24+.28*k01((slip-.75)/1.75))*(1-.8*islak)]);
    if(islak>.35&&hiz>6)L.push(['su',Math.min(24,hiz*.6)*(arka?1:.6),.34*islak])}
  else if(m===2){if(hiz>7){L.push(['ot',Math.min(12,hiz*.5)*(slip>.5?2:1),1]);if(islak<.5)L.push(['toz',5,.20])}}
  else if(hiz>4)L.push(['toz',14*(1-.8*islak),.46]);
  return L}
/** yüzeye dik v m/sn'lik vuruşta çıkan kıvılcım */
export const vurusAdet=v=>v<2.5?0:Math.min(36,Math.max(4,Math.round((v-2.5)*4)));
/** yüzey boyunca vt m/sn sürterken saniyede çıkan kıvılcım */
export const surtmeHizi=vt=>vt<=5?0:Math.min(60,(vt-5)*5);
const YER=[[1.9,-.7],[1.9,.7],[0,-.9],[0,.9],[-1.9,-.7],[-1.9,.7]];
/** ağdaki arabada en çok artan hasar bölgesinin yeri: [ileri, sağa]; artış yoksa null. Bölge sırası src/car/hasar.js */
export function hasarNokta(eski,yeni){let i=-1,en=.05;for(let k=0;k<6;k++){const a=yeni[k]-eski[k];if(a>en){en=a;i=k}}return i<0?null:YER[i]}
