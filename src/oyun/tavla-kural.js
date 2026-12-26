// Tavla kuralları ve bilgisayar oyuncusu. Ekran yok, yalnız saf işlevler (tools/test-tavla.mjs dener).
// Durum: [benim, onun]. Her dizi oyuncunun kendi hanesiyle sayılır: 1-6 kendi evi, 24 en uzak, 25 kırık, 0 toplanan. Rakibin k hanesi bana göre 25-k'dır.
export const YON=25;
export const yeni=()=>[0,1].map(()=>{const a=new Array(26).fill(0);a[24]=2;a[13]=5;a[8]=3;a[6]=5;return a});
export const kopya=s=>[s[0].slice(),s[1].slice()];
export const zarlar=(a,b)=>a===b?[a,a,a,a]:[a,b];
/** bütün taşlar oynanınca gidilecek toplam hane */
export const kalan=a=>a.reduce((t,n,i)=>t+n*i,0);
/** p oyuncusu f hanesindeki taşı z kadar oynayabilir mi */
export function olur(s,p,f,z){const a=s[p];if(!a[f]||a[25]&&f!==25)return false;const t=f-z;if(t>0)return s[1-p][25-t]<2;for(let i=7;i<26;i++)if(a[i])return false;if(t<0)for(let i=f+1;i<7;i++)if(a[i])return false;return true}
/** oyna; dönen: [yeni durum, kırdı mı] */
export function oyna(s,p,f,z){const n=kopya(s),t=Math.max(0,f-z);let k=false;n[p][f]--;n[p][t]++;if(t>0&&n[1-p][25-t]===1){n[1-p][25-t]=0;n[1-p][25]++;k=true}return[n,k]}
const siz=(Z,z)=>{const i=Z.indexOf(z);return[...Z.slice(0,i),...Z.slice(i+1)]},tek=Z=>[...new Set(Z)];
/** eldeki zarlardan en çok kaçı oynanabilir */
export function derin(s,p,Z){let m=0;for(const z of tek(Z))for(let f=25;f>0;f--)if(olur(s,p,f,z)){const d=1+(Z.length>1?derin(oyna(s,p,f,z)[0],p,siz(Z,z)):0);if(d>m)m=d;if(m===Z.length)return m}return m}
/** kurala uygun tek adımlar [hane, zar]: oynanabilen en çok zar oynanır; yalnız biri oynanabiliyorsa büyüğü */
export function adimlar(s,p,Z){const D=derin(s,p,Z),L=[];if(!D)return L;for(const z of tek(Z))for(let f=25;f>0;f--)if(olur(s,p,f,z)&&1+(D>1?derin(oyna(s,p,f,z)[0],p,siz(Z,z)):0)===D)L.push([f,z]);if(D===1&&Z.length===2&&Z[0]!==Z[1]){const b=Math.max(...L.map(q=>q[1]));return L.filter(q=>q[1]===b)}return L}
/** kazanan: 0, 1 ya da -1; mars: kaybeden hiç taş toplayamadı */
export const bitti=s=>s[0][0]===15?0:s[1][0]===15?1:-1;
export const mars=s=>{const k=bitti(s);return k>=0&&s[1-k][0]===0};

// --- bilgisayar: turun bütün sonuçlarını dolaşır, konumu puanlar
const VUR=[0,11,12,14,15,15,17,6,6,5,3,2,3]; // 36 atıştan kaçı bu uzaklığı tutturur
function puan(s,p){const a=s[p],b=s[1-p];if(a[0]===15)return 1e6;let t=(kalan(b)-kalan(a))+a[0]*3;let en=25,on=25;while(en>0&&!a[en])en--;while(on>0&&!b[on])on--;
  if(en+on<=25){for(let i=1;i<7;i++)if(!a[i])t-=1.2;return t} // taşlar geçişti, artık yarış
  let ev=0,oev=0;for(let i=1;i<7;i++){if(a[i]>1)ev++;if(b[i]>1)oev++}t+=b[25]*(7+ev*4.5);let dizi=0;
  for(let k=1;k<25;k++){const n=a[k];if(n>1){t+=k===5||k===4?6:k===7||k===6?5:k===8||k===3?3:k>17&&k<23?4:k<3?1:1.5;dizi++;t+=dizi>2?dizi*1.6:0;if(n>3)t-=(n-3)*1.3}else dizi=0;
    if(n===1){let kac=1;for(let c=26-k;c<26;c++)if(b[c]&&c-(25-k)<13)kac*=1-VUR[c-(25-k)]/36;t-=(1-kac)*((25-k)*.95+4+oev*4)}}
  return t-a[24]*1.4-a[25]*(8+oev*4)}
/** en iyi tur: [[hane, zar], ...]; ses: 0 kusursuz, büyüdükçe dalgın */
export function dusun(s,p,Z,ses=0,rnd=Math.random){const G=new Map();const gez=(q,Y,yol)=>{const L=adimlar(q,p,Y);if(!L.length){const k=q[0].join()+'|'+q[1].join();if(!G.has(k))G.set(k,[q,yol]);return}for(const[f,z]of L){const n=oyna(q,p,f,z)[0],y=siz(Y,z),k=n[0].join()+'|'+n[1].join()+'/'+y.length;if(gor.has(k)&&Z[0]===Z[1])continue;gor.add(k);gez(n,y,[...yol,[f,z]])}},gor=new Set();gez(s,Z,[]);
  let en=null,ep=-1e9;for(const[q,yol]of G.values()){const v=puan(q,p)+(rnd()+rnd()-1)*ses;if(v>ep){ep=v;en=yol}}return en||[]}
/** zarın tavladaki adı */
const AD=['','yek','dü','se','cihar','penç','şeş'],CIFT=['','Hep yek','Dubara','Dü se','Dört cihar','Dü beş','Dü şeş'],OZEL={65:'Şeş beş',32:'Seba-i dü',21:'Yek ü dü'};
export function zarAdi(a,b){if(a===b)return CIFT[a];const x=Math.max(a,b),y=Math.min(a,b),q=OZEL[x*10+y];if(q)return q;const s=AD[x]+(y===1?' ü yek':y===2?' ü dü':y===3?' ü se':' ü '+AD[y]);return s[0].toLocaleUpperCase('tr')+s.slice(1)}
