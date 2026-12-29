// Blender'daki binayı oyuna aktarır. Rehber: blender/README.md
//   npm run bina coffy            blender/coffy.blend -> public/m/bina/coffy.z, sonra oyun binanın önünde açılır
//   npm run bina coffy fasshane   birden çok bina
//   npm run bina coffy -- --kuru  yazmadan yalnız denetle
// Blender kurulu yerinde aranır, başka yerdeyse BLENDER=yol. Yalnız adı verilen binaların dosyasına dokunur.
import {execFile,spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {basename,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {promisify} from 'node:util';
import {gunzipSync,gzipSync} from 'node:zlib';
import {MALZEME,adim,coz,yaz} from '../src/world/bina-oku.js';

const KOK=fileURLToPath(new URL('..',import.meta.url)),YER=join(KOK,'public/m/bina'),PORT=5199;
/** aktarmanın kaynağı: .blend ve varsa oyuna özel değişikliği */
export const ozet=ad=>{const h=createHash('sha256');for(const f of[ad+'.blend','oyun/'+ad+'.z'])if(existsSync(join(KOK,'blender',f)))h.update(readFileSync(join(KOK,'blender',f)));return h.digest('hex').slice(0,16)};
export const oku=yol=>{const b=gunzipSync(readFileSync(yol));return coz(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
/** dosyadaki k. binanın yüzleri ve camları, dünya ölçüsünde */
export function ac({J,V,C,F,bas},k=0){const b=J.b[k],{nv,nf,nc}=J,yuz=[],cam=[];let v=bas[k];
  for(let i=b.f[0];i<b.f[0]+b.f[1];i++){const P=[];for(let j=0;j<F[nf+i];j++,v++)P.push([b.c[0]+V[v]/50,b.c[1]+V[nv+v]/50,V[2*nv+v]/50]);yuz.push([J.mat[F[i]],P])}
  for(let i=b.g[0];i<b.g[0]+b.g[1];i++)cam.push([0,1,2,3,4,5,6].map(q=>C[q*nc+i]/[50,50,50,5000,100,100,100][q]+(q<2?b.c[q]:0)));return{b,yuz,cam}}

// ---- geometri
const carp=(M,[x,y,z])=>[0,1,2].map(i=>M[i][0]*x+M[i][1]*y+M[i][2]*z+M[i][3]);
const uz=(...a)=>Math.hypot(...a);
/** yüzün normali, boyu alanı kadar */
export const normal=P=>{let x=0,y=0,z=0;P.forEach((a,i)=>{const b=P[(i+1)%P.length];x+=a[1]*b[2]-a[2]*b[1];y+=a[2]*b[0]-a[0]*b[2];z+=a[0]*b[1]-a[1]*b[0]});return[x/2,y/2,z/2]};
const orta=P=>[0,1,2].map(k=>P.reduce((s,p)=>s+p[k],0)/P.length);
const kutu=P=>{const a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(const p of P)for(let k=0;k<p.length;k++){a[k]=Math.min(a[k],p[k]);b[k]=Math.max(b[k],p[k])}return[a,b]};
const icinde=(x,y,P)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if(a[1]>y!==b[1]>y&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])r=!r}return r};
/** noktanın çokgenin çizgisine uzaklığı */
const kenar=(c,T)=>Math.min(...T.map((p,i)=>{const q=T[(i+1)%T.length],u=[q[0]-p[0],q[1]-p[1]],k=Math.max(0,Math.min(1,((c[0]-p[0])*u[0]+(c[1]-p[1])*u[1])/(u[0]**2+u[1]**2||1)));return uz(p[0]+u[0]*k-c[0],p[1]+u[1]*k-c[1])}));
/** iki çokgenin ortak alanı / toplam alanı, yarım metrelik örneklerle */
function ortusme(A,B){const[a,b]=kutu(A),[c,d]=kutu(B);if(a[0]>d[0]||c[0]>b[0]||a[1]>d[1]||c[1]>b[1])return 0;let n=0,t=0;for(let x=Math.min(a[0],c[0])+.25;x<Math.max(b[0],d[0]);x+=.5)for(let y=Math.min(a[1],c[1])+.25;y<Math.max(b[1],d[1]);y+=.5){const i=icinde(x,y,A),j=icinde(x,y,B);n+=i&&j;t+=i||j}return t?n/t:0}
function kabuk(P){P=[...P].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const yari=Q=>{const h=[];for(const p of Q){while(h.length>1&&(h.at(-1)[0]-h.at(-2)[0])*(p[1]-h.at(-2)[1])-(h.at(-1)[1]-h.at(-2)[1])*(p[0]-h.at(-2)[0])<=.01)h.pop();h.push(p)}h.pop();return h};return[...yari(P),...yari(P.reverse())]}
/** Z yüzeyinin (x,y) noktasındaki kotu; üst üste gelirse alttaki (ust: üstteki), yoksa undefined */
function kot(Z,x,y,ust){let e;for(const[a,b,c]of Z){if(x<Math.min(a[0],b[0],c[0])-.01||x>Math.max(a[0],b[0],c[0])+.01)continue;const d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(Math.abs(d)<1e-9)continue;const u=((x-a[0])*(c[1]-a[1])-(y-a[1])*(c[0]-a[0]))/d,v=((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))/d;if(u<-1e-4||v<-1e-4||u+v>1.0001)continue;const z=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]);if(e===undefined||(ust?z>e:z<e))e=z}return e}
/** oyunun bastığı zemin: yol ve kaplama arazinin yarım metre üstünde olabilir (SUSAM, Coffy) */
const yerKotu=(s,p)=>{const a=kot(s.zemin,...p),k=kot(s.kaplama||[],...p,true);return a===undefined?k:k===undefined?a:Math.max(a,k)};

// ---- hangi yüz oyuna gider
const sade=s=>s?.replace(/\.\d{3}$/,''); // Blender kopyaya .001 ekler
const SINIF=v=>/^M_(\w+?)_/.exec(v+'_')?.[1];
/** oyunda başka bir binanın içinde ya da duvarına değiyor mu */
const baskaBinada=(p,kendi)=>harita().B.some((q,i)=>i!==kendi&&(icinde(p[0],p[1],q.o)||kenar(p,q.o)<.3));
/** bir nesnenin yüzleri -> yuz ve cam listesine */
function parca(o,g,{yuz,cam,altlik,not,sira}){
  const M=o.M,ters=M[0][0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1])-M[0][1]*(M[1][0]*M[2][2]-M[1][2]*M[2][0])+M[0][2]*(M[1][0]*M[2][1]-M[1][1]*M[2][0])<0;
  const D=g.V.map(p=>carp(M,p)),al=f=>{const P=f.map(i=>D[i]);return ters?P.reverse():P},mat=m=>{const a=sade(g.mat[m]);if(!a?.startsWith('DC_')||!MALZEME[a.slice(3)]){const k=a?`"${a}" malzemesi`:'malzemesi olmayan yüz';(not.malzeme[k]??=new Set).add(o.ad);return'Koyu'}return a.slice(3)};
  const tur=o.ana?null:SINIF(o.veri),F=g.F.map(([m,f])=>[mat(m),f]);
  const atla=o.veri.startsWith('Yazi')?'yazı (tabelaları oyun çiziyor)':tur==='tente'?'tente (oyundaki tabelaları örtüyor)':tur==='bank'&&D.some(p=>baskaBinada(p,sira))?'bank (oyunda yerinde başka bir bina var)':'';
  if(atla){not.atla[atla]=(not.atla[atla]||0)+1;return}
  const camlar=F.filter(q=>q[0]==='Cam');
  if((tur==='pencere'||tur==='kapi'||tur==='loca')&&camlar.length){
    if(Math.abs(M[2][0])+Math.abs(M[2][1])>.02)not.uyar.push(`${o.ad} eğik duruyor, camı düz çizilir`);
    // oyunun kendi camı çerçeveyi, bölmeleri, yansımayı ve gece ışığını çizer: yalnız yeri, boyu ve bölme eni gider
    const[a,b]=kutu(camlar.flatMap(q=>q[1].map(i=>g.V[i]))),pay=tur==='kapi'?.08:.07,ox=uz(M[0][0],M[1][0],M[2][0]),oz=uz(M[0][2],M[1][2],M[2][2]);
    const w=(b[0]-a[0]+2*pay)*ox,h=(b[2]-a[2]+2*pay)*oz,p=carp(M,[(a[0]+b[0])/2,0,a[2]-pay]),n=tur==='pencere'&&+/^M_pencere_[\d.]+_[\d.]+_(\d+)/.exec(o.veri)?.[1]||Math.max(1,Math.round(w));
    cam.push([...p,Math.atan2(ters?-M[1][0]:M[1][0],ters?-M[0][0]:M[0][0]),w,h,w/n]);
    const L=f=>{const q=normal(f.map(i=>g.V[i])),l=uz(...q)||1;return q.map(x=>x/l)};
    if(tur==='pencere'){for(const[m,f]of F)if(m==='Denizlik'){const q=L(f);if(q[1]<-.9||q[2]>.9)yuz.push([m,al(f)])}if(F.some(q=>q[0]==='Denizlik'))altlik.push(carp(M,[0,-.11,0]))}
    if(tur==='loca')korkuluk(F.filter(q=>q[0]==='Korkuluk'),g,L,M,ters,al,yuz);
    for(const[m,f]of F)if(!['Cam','Dograma','Celik','Denizlik','Korkuluk'].includes(m))yuz.push([m,al(f)]);
    return}
  for(const[m,f]of F)yuz.push([m,al(f),o.ana]);
}
/** loca korkuluğu: küpeştenin görünen üç yüzü, çubuklar seyrek ve yalnız önden (uzaktan aynı durur, yüz sayısı sekizde bire iner) */
function korkuluk(F,g,L,M,ters,al,yuz){
  const at=g.V.map((_,i)=>i),bul=i=>at[i]===i?i:at[i]=bul(at[i]),yer=new Map;g.V.forEach((p,i)=>{const k=p.map(x=>x.toFixed(3)).join();yer.has(k)?at[bul(i)]=bul(yer.get(k)):yer.set(k,i)});
  for(const[,f]of F)for(const i of f)at[bul(i)]=bul(f[0]);const S=new Map;for(const q of F){const k=bul(q[1][0]);S.has(k)?S.get(k).push(q):S.set(k,[q])}
  const cubuk=[];for(const q of S.values()){const[a,b]=kutu(q.flatMap(r=>r[1].map(i=>g.V[i])));if(b[0]-a[0]<.06&&b[1]-a[1]<.06&&b[2]-a[2]>.5)cubuk.push([a,b,q]);else for(const[m,f]of q){const n=L(f);if(n[1]<-.9||Math.abs(n[2])>.9)yuz.push([m,al(f)])}}
  if(cubuk.length<4){for(const[,,q]of cubuk)for(const[m,f]of q)yuz.push([m,al(f)]);return}
  const[a,b]=kutu(cubuk.flatMap(q=>[q[0],q[1]])),x0=Math.min(a[0],...F.flatMap(q=>q[1].map(i=>g.V[i][0]))),x1=-x0>b[0]?-x0:b[0],n=Math.max(2,Math.floor((x1-x0)/.36+1e-6)),e=.04;
  for(let i=0;i<n;i++){const x=x0+i*(x1-x0-e)/(n-1),P=[[x,a[1],a[2]],[x+e,a[1],a[2]],[x+e,a[1],b[2]],[x,a[1],b[2]]].map(p=>carp(M,p));yuz.push(['Korkuluk',ters?P.reverse():P])}
}
export function yuzler(s,ana,sira){
  const not={malzeme:{},atla:{},uyar:[]},yuz=[],cam=[],altlik=[];for(const o of s.nesne)parca({...o,ana:o===ana},s.orgu[o.orgu],{yuz,cam,altlik,not,sira});
  // denizliğin altında kalan duvar yüzü ve dosyanın 2 cm'lik adımında alanı sıfırlanan ince yüzler görünmez
  const Y=yuz.filter(([,P,govde])=>{if(uz(...normal(P.map(p=>p.map(x=>adim(x)/50))))<1e-3)return false;const n=normal(P);if(!govde||n[2]/uz(...n)<.9)return true;const c=orta(P);return!altlik.some(a=>uz(a[0]-c[0],a[1]-c[1],a[2]-c[2])<.06)}).map(q=>[q[0],q[1]]);
  return{yuz:Y,cam,not};
}

// ---- bina oyunda hangisi
let _h;const harita=()=>_h??=(()=>{const osm=JSON.parse(readFileSync(join(KOK,'data/raw/osm.json'),'utf8')).elements,N=new Map,W=new Map,R=new Map;for(const e of osm)(e.type==='node'?N:e.type==='way'?W:R).set(e.id,e);return{N,W,R,B:JSON.parse(readFileSync(join(KOK,'public/campus.json'),'utf8')).buildings,eski:oku(join(KOK,'public/m/bina.z'))}})();
/** OSM numarası -> oyunun metre ölçüsünde taban (tools/build-map.py xy ile aynı) */
function taban(id){const{N,W,R}=harita(),r=R.get(id),w=W.get(r?r.members.find(m=>m.role==='outer')?.ref:id);if(!w)return null;const K=111320*Math.cos(40.8915*Math.PI/180);return w.nodes.filter(n=>N.has(n)).map(n=>[(N.get(n).lon-29.3785)*K,(N.get(n).lat-40.8915)*110950])}
/** oyunun başka yerde çizdiği, bina dosyasıyla değişmeyen yapılar */
const AYRI={339364925:'araba yıkama çatısı oyunda ayrı çiziliyor (src/world/landmarks.js)'};
/** özel kodla çizilen yapılar: kendi dosyası gelince o kod çalışmaz, tabelası ve eşyası elle taşınmalı */
const OZEL=['sport','show','pizza','rotunda','fasshane','greenhouse'],OZELAD=['Sabanci Simit'];
function esles(s,ana){
  const{B,eski}=harita();
  if(ana.kat==='Merdiven')throw new Error('merdivenler oyuna bina dosyasından değil harita dosyasından gelir (public/campus.json, "stair")');
  if(ana.kat==='Catili_yol'){const D=ana.dunya,[a,b]=kutu(D),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];const k=eski.J.b.map((q,i)=>[q.b===-1?uz(q.c[0]-m[0],q.c[1]-m[1]):1e9,i]).sort((x,y)=>x[0]-y[0])[0];if(k[0]>8)throw new Error('oyunda bu yerde çatılı yol yok');return{b:-1,eski:k[1],ad:'çatılı yol'}}
  const id=+ana.osm;if(AYRI[id])throw new Error(AYRI[id]);
  if(!(id>0))return{b:-2,ad:'oyunda karşılığı yok, yeni yapı olarak eklenir'};
  const T=taban(id),ad=harita().W.get(id)?.tags?.name;if(!T)throw new Error(`osm_id ${ana.osm} haritada bulunamadı, "${ana.ad}" nesnesindeki değer değişmiş olabilir`);
  // tabanı elle verilen bina OSM'deki şekline benzemez (tools/build-map.py, Coffy): adından tanınır
  const k=B.map((q,i)=>[ortusme(T,q.o)||0,i]).sort((x,y)=>y[0]-x[0])[0];if(k[0]<.3&&ad){const i=B.findIndex(q=>q.n===ad&&T.some(p=>kenar(p,q.o)<15));if(i>=0)k.splice(0,2,1,i)}if(k[0]<.3)throw new Error(`osm_id ${ana.osm} oyundaki hiçbir binaya oturmuyor`);
  const q=B[k[1]],e=eski.J.b.findIndex(x=>x.b===k[1]);return{b:k[1],eski:e,ad:q.n||'',oyun:q,ozel:e<0&&(OZEL.includes(q.s)||OZELAD.includes(q.n))};
}

/** Değişmemiş bina oyunda birebir aynı dursun diye: 2 cm'lik iki adımın tam ortasına düşen köşe eski dosyadaki komşusuna oturur,
 *  camlar eski sırasını korur (oyun perdeyi ve gece ışığını camın sırasından seçer, b.r ilk camın eski sırası) */
function oturt({yuz,cam},eski){
  const c=[...eski.b.c,0],K=new Set;for(const[m,P]of eski.yuz)for(const p of P)K.add(m+p.map((x,j)=>Math.round((x-c[j])*50)));
  const Y=yuz.map(([m,P])=>[m,P.map(p=>{const S=p.map((x,j)=>{const a=(x-c[j])*50,k=adim(x-c[j]);return Math.abs(Math.abs(a-Math.trunc(a))-.5)<.02?[k,k-1]:[k]});if(S.every(q=>q.length<2))return p;for(const x of S[0])for(const y of S[1])for(const z of S[2])if(K.has(m+[x,y,z]))return[x/50+c[0],y/50+c[1],z/50];return p})]);
  const dolu=new Set,C=cam.map(q=>{const i=eski.cam.findIndex((e,k)=>!dolu.has(k)&&uz(e[0]-q[0],e[1]-q[1],e[2]-q[2])<.03&&Math.abs(e[4]-q[4])+Math.abs(e[5]-q[5])+Math.abs(e[6]-q[6])<.03&&Math.cos(e[3]-q[3])>.9999);if(i<0)return[1e9,q];dolu.add(i);return[i,eski.cam[i]]}).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
  return{yuz:Y,cam:C}}
/** "Carpisma" nesnesinin duvar parçaları -> kapalı halkalar, büyüğü (binanın çevresi) başta */
export function halkalar(D){
  const yakin=(a,b)=>uz(a[0]-b[0],a[1]-b[1])<.03,kalan=[...D],H=[];
  while(kalan.length){const[a,b]=kalan.shift(),h=[a];let u=b;while(!yakin(u,a)){const i=kalan.findIndex(q=>yakin(q[0],u));if(i<0)throw new Error(`"Carpisma" çizgisi (${u.map(x=>x.toFixed(1)).join(', ')}) noktasında açık: her halka kapanmalı, yüzler dışarı bakmalı`);h.push(kalan[i][0]);u=kalan.splice(i,1)[0][1]}H.push(h)}
  const cevre=h=>h.reduce((s,p,i)=>{const q=h[(i+1)%h.length];return s+uz(q[0]-p[0],q[1]-p[1])},0);return H.sort((a,b)=>cevre(b)-cevre(a));
}
/** okunan .blend -> {dosya, rapor} */
export function kur(s,ozelle){
  if(s.hata)throw new Error(s.hata);
  const analar=s.nesne.filter(o=>!o.ust&&o.kat);if(analar.length!==1)throw new Error(analar.length?`birden çok ana gövde var: ${analar.map(o=>o.ad).join(', ')}`:'ana gövde bulunamadı: "kat" ve "osm_id" özellikli nesne silinmiş ya da gizlenmiş');
  const ana=analar[0],M=ana.M;if([0,1,2].some(i=>[0,1,2].some(j=>Math.abs(M[i][j]-(i===j?1:0))>1e-3)))throw new Error(`"${ana.ad}" döndürülmüş ya da ölçeklenmiş. Dönüş 0, ölçek 1 olmalı`);
  ana.dunya=s.orgu[ana.orgu].V.map(p=>carp(M,p));
  const e=esles(s,ana),eski=e.eski>=0?ac(harita().eski,e.eski):null,ham=yuzler(s,ana,e.b),{not}=ham;if(ozelle&&eski)ozelYaz(s.ad,ham,eski);
  const oz=oyunaOzel(s.ad,ham),{yuz,cam}=eski?oturt(oz,eski):oz,hata=Object.entries(not.malzeme).map(([k,v])=>`${k}: ${[...v].slice(0,4).join(', ')}${v.size>4?` ve ${v.size-4} nesne daha`:''}`);
  if(hata.length)throw new Error(`oyunun tanımadığı malzeme var.\n    ${hata.join('\n    ')}\n    Kullanılabilenler: ${Object.keys(MALZEME).map(m=>'DC_'+m).join(', ')}`);
  if(!yuz.length)throw new Error('aktarılacak yüz yok');
  // taban, zemin kotu ve çarpışma: bina oyunda zaten Blender'dansa oradaki bilgi sürer, taban şekli değişmez
  let b;const D=ana.dunya,[a,z]=kutu(D);
  if(eski){const{f,g,...k}=eski.b;b={...k,r:g[0]};
    // haritadaki taban ya da zemin sonradan değiştiyse (tools/build-map.py; zeminde ana nesnenin `zemin` özelliği söyler) köşeler ve kotları yeniden alınır
    if(e.oyun&&(ana.zemin||!b.P.every(p=>kenar(p,e.oyun.o)<.2))){const Q=e.oyun.o.map(p=>[p,yerKotu(s,p)]).filter(q=>q[1]!==undefined);if(Q.length){b.P=Q.map(q=>q[0]);b.y=Q.map(q=>+q[1].toFixed(2))}}
    // çatılı yolda köşe yerine sütunlar durur: ana nesnede `zemin` varsa yerleri de dosyadaki "M_kolon" nesnelerinden alınır
    if(b.b===-1&&ana.zemin){const Q=s.nesne.filter(o=>o.ad.startsWith('M_kolon')).map(o=>{const[p,r]=kutu(s.orgu[o.orgu].V.map(v=>carp(o.M,v)));return[+((p[0]+r[0])/2).toFixed(2),+((p[1]+r[1])/2).toFixed(2)]}).map(p=>[p,yerKotu(s,p)]).filter(q=>q[1]!==undefined);if(Q.length){b.P=Q.map(q=>q[0]);b.y=Q.map(q=>+q[1].toFixed(2))}}}
  else{
    const alt=a[2]+1.5,P=(e.oyun?e.oyun.o:kabuk(D.filter(p=>p[2]<alt))).map(p=>[+p[0].toFixed(2),+p[1].toFixed(2)]),Q=P.map(p=>[p,yerKotu(s,p)]).filter(q=>q[1]!==undefined);
    if(!Q.length)throw new Error('binanın altında "Zemin Arazi" bulunamadı, yüksekliği bilinemiyor');
    b={b:e.b,p:'kendi',c:[+((a[0]+z[0])/2).toFixed(1),+((a[1]+z[1])/2).toFixed(1)],P:Q.map(q=>q[0]),y:Q.map(q=>+q[1].toFixed(2))};
    if(e.oyun){const t=duvarUstu(ana,yuz,e.oyun.o);if(t)b.t=t}
  }
  if(e.oyun){const[c,d]=kutu(e.oyun.o),u=uz((a[0]+z[0]-c[0]-d[0])/2,(a[1]+z[1]-c[1]-d[1])/2);if(u>12)throw new Error(`bina yerinden ${u.toFixed(0)} m kaymış. Blender'da yeri değişmemeli, oyundaki duvarlar eski yerinde kalır`);if(u>4)not.uyar.push(`gövdenin ortası oyundaki tabandan ${u.toFixed(1)} m uzakta: bina kaymış olabilir`)}
  if(s.carpisma?.length)b.ic=halkalar(s.carpisma);
  if(ana.tabela)b.t=+ana.tabela;
  const ic=yaz({surum:1,kaynak:ozet(s.ad),b,yuz,cam}),dosya=gzipSync(ic,{level:9});dosya[9]=255; // işletim sistemi baytı sabit: aynı bina her bilgisayarda aynı başlığı verir
  const ucgen=yuz.reduce((n,q)=>n+q[1].length-2,0)+cam.length*2,blend=s.nesne.reduce((n,o)=>n+s.orgu[o.orgu].F.reduce((k,f)=>k+f[1].length-2,0),0);
  return{dosya,ic,b,rapor:{e,not,ozel:oz.ozel,ucgen,ham:blend,cam:cam.length,yuz:yuz.length,fark:eski&&fark({yuz,cam,c:b.c},eski),...(eski?{once:eski.yuz.reduce((n,q)=>n+q[1].length-2,0)+eski.cam.length*2}:{}),bak:bakis(b,cam,z[2]-a[2])},disari:s.disari,gizli:s.gizli};
}
/** tabelanın asılacağı yükseklik: taban çizgisindeki dik yüzlerin en üstü */
function duvarUstu(ana,yuz,T){let t=0;for(const[,P]of yuz){const n=normal(P),l=uz(...n);if(l<2||Math.abs(n[2])/l>.1)continue;const c=orta(P);if(kenar(c,T)>1)continue;t=Math.max(t,...P.map(p=>p[2]))}return t?+t.toFixed(1):undefined}
/** iki binanın aynı yüz ve camlarını eşler (en çok `pay` metre oynayan aynı sayılır) -> karşılığı olmayanlar {a, b}, girdinin biçiminde {yuz, cam} */
function esle(A,B,pay=.05){
  const L=q=>[...q.yuz.map(y=>({y,m:y[0]+y[1].length,k:kutu(y[1]).flat()})),...q.cam.map(c=>({c,m:'cam',k:[c[0],c[1],c[2],c[0]+Math.cos(c[3])*c[4],c[1]+Math.sin(c[3])*c[4],c[2]+c[5]]}))].sort((p,q)=>p.k[0]-q.k[0]);
  const X=L(A),Y=L(B),dolu=new Set,b=[];let i0=0;
  for(const e of Y){while(i0<X.length&&X[i0].k[0]<e.k[0]-pay)i0++;let r=-1,rd=pay;for(let i=i0;i<X.length&&X[i].k[0]<=e.k[0]+pay;i++){if(dolu.has(i)||X[i].m!==e.m)continue;const u=Math.max(...e.k.map((v,j)=>Math.abs(v-X[i].k[j])));if(u<rd){rd=u;r=i}}r<0?b.push(e):dolu.add(r)}
  const ayir=Q=>({yuz:Q.filter(q=>q.y).map(q=>q.y),cam:Q.filter(q=>q.c).map(q=>q.c)});return{a:ayir(X.filter((_,i)=>!dolu.has(i))),b:ayir(b)}}
const adet=q=>q.yuz.length+q.cam.length;
/** oyundaki hâliyle karşılaştırma */
export function fark(yeni,eski){const{a,b}=esle(yeni,eski);return{eklenen:adet(a),cikan:adet(b)}}

// ---- oyuna özel değişiklikler: blender/oyun/<ad>.z
// Bazı binalar oyunda bilerek gerçeğinden farklıdır (FMAN'ın terası, Üniversite Merkezi kuzey binasının kapalı sundurması). Blender dosyası gerçekteki gibi kalır,
// fark burada durur ve her aktarmada yeniden uygulanır. '-' ile başlayan malzeme: .blend'den çıkarılacak yüz; camCik: çıkarılacak camlar
const OYUN=ad=>join(KOK,'blender/oyun',ad+'.z');
/** aktarılan bina + oyuna özel değişiklik; kayip: çıkarılacaktı ama .blend'de artık bulunmayan parça sayısı (o bölge elle değişmiş) */
function oyunaOzel(ad,q){
  if(!existsSync(OYUN(ad)))return{...q,ozel:null};const D=oku(OYUN(ad)),{yuz,cam}=ac(D),ek=yuz.filter(y=>y[0][0]!=='-'),cik={yuz:yuz.filter(y=>y[0][0]==='-').map(([m,P])=>[m.slice(1),P]),cam:D.J.camCik};
  const{a,b}=esle(q,cik);return{yuz:[...a.yuz,...ek],cam:[...a.cam,...cam],ozel:{ek:ek.length+cam.length,cik:adet(cik),kayip:adet(b)}}}
/** bugünkü .blend ile bina.z arasındaki farkı oyuna özel değişiklik olarak yazar (--oyuna-ozel). Var olanın üstüne yazmaz */
function ozelYaz(ad,q,eski){
  if(existsSync(OYUN(ad)))throw new Error(`blender/oyun/${ad}.z zaten var. Yenilemek için önce sil`);const{a,b}=esle(q,eski,.0125),{c}=eski.b;/* dosyanın adımı 2 cm: yuvarlama farkı 1 cm'yi geçmez */
  mkdirSync(join(KOK,'blender/oyun'),{recursive:true});const z=gzipSync(yaz({camCik:a.cam.map(k=>k.map(x=>+x.toFixed(4))),b:{b:eski.b.b,c},yuz:[...b.yuz,...a.yuz.map(([m,P])=>['-'+m,P])],cam:b.cam}),{level:9});z[9]=255;writeFileSync(OYUN(ad),z)}

/** oyunda binaya bakılacak yer: en geniş kapının önü; kapı yoksa güneyi, arada başka bina varsa önü açık ilk yön. [x,y, bakılan x,y] */
function bakis(b,cam,boy){const Y=Math.min(...cam.map(c=>c[2])),k=cam.filter(c=>c[2]<Y+1.5&&c[5]>2&&c[4]>=1.6).sort((p,q)=>q[4]-p[4])[0],r=Math.min(45,Math.max(13,boy*1.6)),m=k||b.c;
  const yer=n=>[m[0]+n[0]*r+n[1]*r*.35,m[1]+n[1]*r-n[0]*r*.35],acik=n=>{const p=yer(n);return!harita().B.some((q,i)=>i!==b.b&&[.25,.4,.55,.7,.85,1].some(u=>icinde(m[0]+(p[0]-m[0])*u,m[1]+(p[1]-m[1])*u,q.o)))};
  const n=k?[Math.sin(k[3]),-Math.cos(k[3])]:[0,1,-1,2,-2,3,-3,4].map(i=>[Math.sin(i*Math.PI/4),-Math.cos(i*Math.PI/4)]).find(acik)||[0,-1];return[...yer(n),m[0],m[1]].map(x=>+x.toFixed(1))}

// ---- Blender
/** Blender'ın yeri, yoksa undefined. Windows'ta birden çok sürüm varsa en yenisi */
export function blenderBul({platform=process.platform,env=process.env,var_=existsSync,liste=readdirSync}={}){
  const win=platform==='win32',ad=win?'blender.exe':'blender',ev=env.HOME||env.USERPROFILE||'',b=(...p)=>p.join('/'),A=[];
  if(platform==='darwin')A.push('/Applications/Blender.app/Contents/MacOS/Blender',b(ev,'Applications/Blender.app/Contents/MacOS/Blender'));
  if(win)for(const p of[b(env.ProgramFiles||'C:/Program Files','Blender Foundation'),b(env.ProgramFiles||'C:/Program Files','Steam/steamapps/common/Blender'),b(env['ProgramFiles(x86)']||'C:/Program Files (x86)','Steam/steamapps/common/Blender')])if(var_(p))A.push(b(p,ad),...liste(p).sort((x,y)=>y.localeCompare(x,'en',{numeric:true})).map(k=>b(p,k,ad)));
  A.push(...(env.PATH||env.Path||'').split(win?';':':').filter(Boolean).map(p=>b(p,ad)));if(platform==='linux')A.push('/snap/bin/blender','/var/lib/flatpak/exports/bin/org.blender.Blender',b(ev,'.local/share/flatpak/exports/bin/org.blender.Blender'));
  return A.find(p=>var_(p))}
function blender(){
  const e=process.env.BLENDER;if(e&&!existsSync(e))throw new Error('BLENDER ile verilen dosya yok: '+e);
  const y=e||blenderBul();if(!y)throw new Error('Blender bulunamadı. Kur (5.2 ya da yenisi) ya da yerini BLENDER ortam değişkeniyle göster');return y}
export async function blendOku(yollar){const g=mkdtempSync(join(tmpdir(),'sr-bina-')),c=join(g,'bina.json');
  try{const r=await promisify(execFile)(blender(),['-b','--factory-startup','--python-exit-code','1','--python',join(KOK,'tools/bina.py'),'--',c,...yollar],{maxBuffer:1<<28}).catch(e=>{throw new Error('Blender çalışmadı:\n'+String(e.stderr||e.stdout||e.message).slice(-1500))});
    if(!existsSync(c))throw new Error('Blender sonuç vermedi:\n'+r.stdout.slice(-1500));const s=JSON.parse(readFileSync(c,'utf8'));if(s.hata)throw new Error(s.hata);return s.bina}finally{rmSync(g,{recursive:true,force:true})}}

// ---- komut
const sayi=n=>n.toLocaleString('tr-TR');
function yazdir(ad,r,boy,kuru){const{e,not,fark:f}=r.rapor,q=r.rapor;
  console.log(`\n  ${ad} ${kuru?'denetlendi, yazılmadı':`-> public/m/bina/${ad}.z (${sayi(Math.ceil(boy/1024))} KB)`}`);
  console.log(`    ${e.b>=0?`oyundaki bina ${e.b}${e.ad?' ('+e.ad+')':''}`:e.ad}`);
  console.log(`    ${sayi(q.ucgen)} üçgen${q.once?`, eskiden ${sayi(q.once)}`:''} (Blender'da ${sayi(q.ham)}), ${q.cam} cam`);
  if(f)console.log(f.eklenen||f.cikan?`    bina.z içindeki hâlinden farklı: ${sayi(f.eklenen)} yüz yeni, ${sayi(f.cikan)} yüz artık yok`:'    bina.z içindeki hâliyle aynı');
  else if(e.b>=0)console.log('    ilk kez aktarıldı: oyunun kendi çizdiği cephenin yerine geçer');
  if(e.ozel)console.log("    DİKKAT: bu yapıyı oyun özel kodla çiziyordu (src/world/landmarks.js). Oradaki tabela, eşya ve ek çarpışma artık çizilmez, duvarları taban çizgisinden çarpışır. Oyunda denetle");
  if(q.ozel){console.log(`    oyuna özel değişiklik uygulandı (blender/oyun/${ad}.z): ${sayi(q.ozel.ek)} yüz eklendi, ${sayi(q.ozel.cik-q.ozel.kayip)} çıkarıldı`);
    if(q.ozel.kayip)console.log(`    DİKKAT: oyunda farklı duran bölge Blender'da da değişmiş (${sayi(q.ozel.kayip)} yüz bulunamadı). Üst üste binen ya da havada kalan parça var mı, oyunda bak`)}
  for(const[k,n]of Object.entries(not.atla))console.log(`    alınmadı: ${n} ${k}`);
  if(r.gizli.length)console.log(`    alınmadı: gizli ${r.gizli.slice(0,5).join(', ')}${r.gizli.length>5?` ve ${r.gizli.length-5} nesne`:''}`);
  if(r.disari.length)console.log(`    DİKKAT: "Bina" koleksiyonunun dışında, alınmadı: ${r.disari.slice(0,5).join(', ')}`);
  for(const u of not.uyar.slice(0,5))console.log('    DİKKAT: '+u)}
async function ana(){
  const A=process.argv.slice(2),kuru=A.includes('--kuru'),kapali=A.includes('--acma'),ozelle=A.includes('--oyuna-ozel'),D=readdirSync(join(KOK,'blender')).filter(f=>f.endsWith('.blend')).map(f=>f.slice(0,-6)),ad=[...new Set(A.filter(a=>!a.startsWith('--')).map(a=>basename(a).replace(/\.blend$/,'').toLowerCase()))];
  if(!ad.length){console.log('Kullanım: npm run bina <ad>   örnek: npm run bina coffy\n\nBinalar:\n  '+D.join(', '));process.exit(1)}
  const yok=ad.filter(a=>!D.includes(a));if(yok.length){for(const y of yok){const b=D.filter(d=>d.includes(y)||y.includes(d));console.error(`blender/${y}.blend yok.${b.length?' Bunlardan biri mi: '+b.join(', '):''}`)}process.exit(1)}
  console.log(`Blender okuyor: ${ad.join(', ')}`);const S=await blendOku(ad.map(a=>join(KOK,'blender',a+'.blend')));let kotu=0,bak;
  for(const s of S)try{const r=kur(s,ozelle);if(!kuru){mkdirSync(YER,{recursive:true});writeFileSync(join(YER,s.ad+'.z'),r.dosya)}yazdir(s.ad,r,r.dosya.length,kuru);bak??=r.rapor.bak}catch(e){kotu++;console.error(`\n  ${s.ad} AKTARILMADI: ${e.message}`)}
  if(kuru||!bak)process.exit(kotu?1:0);
  const url=`http://localhost:${PORT}/?dev&bak=${bak.join()}`,acik=await fetch(`http://localhost:${PORT}/`).then(r=>r.ok,()=>false);
  if(acik||kapali||process.env.CI){console.log(`\n  ${acik?'Oyun açık, sayfa kendiliğinden yenilenir. ':''}Binanın önü: ${url}`);process.exit(kotu?1:0)}
  console.log(`\n  Oyun binanın önünde açılıyor: ${url}\n  Blender'da değiştirip kaydettikçe komutu başka bir pencerede yinele, sayfa kendiliğinden yenilenir. Kapatmak için Ctrl+C.\n`);
  spawn(process.execPath,[join(KOK,'node_modules/vite/bin/vite.js'),'--port',String(PORT),'--strictPort','--open',`/?dev&bak=${bak.join()}`],{cwd:KOK,stdio:'inherit'}).on('exit',k=>process.exit(k??0));
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href)await ana().catch(e=>{console.error(e.message);process.exit(1)});
