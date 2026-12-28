// Araba galerisinin oyuna bağlantısı: menüdeki kilit ve satın alma, garajda araba değiştirme, kazanılan paranın ekrana yazılması
import '../css/galeri.css';
import {kisa} from '../skor.js';
import {SPECS} from '../car/physics.js';
import {DERS_ODUL,MADALYA_AD,SURE,dersOdul,fiyat,kazan,madalya,madalyaOdul,yarisOdul} from '../denge.js';
import {SIRA,binilecek,galeriKur,garaj,hedef,kilitliMod,sahip,satinAl} from '../galeri.js';
import {bakiye,islem,tl} from '../para.js';
import {fmt} from '../ui.js';
import {ligPuan} from './lig.js';
import {LAPS} from './route.js';
import {D,DEV,M,Q,S,net,opt,snd,store,ui} from './state.js';
const el=(t,c,x)=>{const q=document.createElement(t);if(c)q.className=c;if(x!==undefined)q.textContent=x;return q};
/** odada bütün arabalar herkese açık; ?dev'de adresten verilen araba da */
const uzak=()=>net.play||opt.mode==='net',sabit=()=>DEV&&Q.has('car'),acik=()=>uzak()||!kilitliMod(store)||sabit();
export const kilitli=k=>!acik()&&!sahip(store,k);
/** mod açılınca: kilit kaydını kur, o modda son binilen arabaya geç (Sandbox'ta kilit yok, araba yine hatırlanır). Araba değiştiyse true */
export function galeriMod(){if(uzak()||!kilitliMod(store)&&!store.serbest)return false;galeriKur(store,M.routes.map(r=>kisa(r.n)));if(D.hafta||sabit())return false;const k=binilecek(store,opt.car),d=k!==opt.car;opt.car=k;return d}
/** oyuncu araba seçti: kilitli arabaya bakmak seçim sayılmaz */
export const galeriSecti=()=>{if(!uzak()&&!sabit()&&(store.serbest||kilitliMod(store))&&sahip(store,opt.car))store.set('araba',opt.car)};
const kalan=()=>{const h=hedef(store);return h?h.eksik?`${SPECS[h.k].name} için ${tl(h.eksik)} kaldı`:`${SPECS[h.k].name} alabilirsin: ${tl(h.f)}`:'Bütün arabalar senin'};

/** fiyat, kilit ve satın alma düğmesi; alindi(): satın alınınca. Araba zaten oyuncununsa yalnız bakiye */
export function kilitKart(k,alindi){const L=[],f=fiyat(k,store.modu),e=f-bakiye(store),s=el('p','gb');s.append(el('span','','Bakiyen'),el('b','',tl(bakiye(store))));L.push(s);if(!kilitli(k))return L;
  const p=el('p','gb kl');p.append(el('span','','Kilitli'),el('b','',tl(f)));L.push(p);if(e>0)L.push(el('p','hint',`${tl(e)} eksik`));else{const b=el('button','go','Satın al');b.id='glA';b.onclick=()=>{if(!satinAl(store,k,SPECS[k].name))return;store.set('araba',k);snd.cal('odul');ui.msg('Hayırlı olsun',`${SPECS[k].name} artık senin`,3);alindi()};L.push(b)}return L}
/** hazırlık ekranındaki araba paneli: ui.sync çağırır */
export function galeriMenu(){const g=ui.q('#gal'),e=ui.q('#menu').dataset.e,go=ui.q('#go');if(!g)return;const v=(e==='hazirlik'||e==='hayat')&&!acik();g.hidden=!v;go.disabled=e==='hazirlik'&&kilitli(opt.car);if(go.disabled)go.textContent='Bu araba kilitli';if(v)g.replaceChildren(...kilitKart(opt.car,()=>ui.sync()))}
/** kataloğun üstündeki satır: para, garaj ve sıradaki hedef */
export function garajSatiri(){const g=ui.q('#ktG');if(!g)return;g.replaceChildren(el('b','',tl(bakiye(store))),el('span','',`Garajın ${garaj(store).length} / ${SIRA.length}`),el('span','',kalan()))}

/** rotadaki madalya: kart yazısı */
export function madalyaYazi(r){const S=SURE[kisa(r.n)];if(!S)return'';const m=store.get('madalya',{})[kisa(r.n)]|0;return m>2?'Altın madalyan var':`${m?MADALYA_AD[m-1]+' madalya. ':''}${MADALYA_AD[m]} için ${fmt(S[m])}`}
/** tur bitti: yeni madalya varsa öde ve söyle. Ödünç arabayla (haftanın yarışı) ve odada verilmez */
export function turMadalya(t){if(D.hafta||net.play||Q.has('auto')||!kilitliMod(store))return null;const r=kisa(M.routes[opt.route].n),K=store.get('madalya',{}),e=K[r]|0,m=madalya(r,t);if(m<=e)return null;store.set('madalya',{...K,[r]:m});const o=madalyaOdul(e,m);islem(store,`${MADALYA_AD[m-1]} madalya`,o);snd.cal('odul');return[`${MADALYA_AD[m-1]} madalya!`,`${fmt(t)}, +${tl(o)}`]}
/** yarış bitti: para, sonuç yazısından sonra söylenir. m: koşulan yol */
export function yarisPara(p){if(D.hafta||Q.has('auto')||net.play&&S.cars.length<2&&!(S.klasik?.L.length>1))return;const lp=ligPuan(p);if(!kilitliMod(store)&&!store.modu.startsWith('oda-'))return;
  const o=kazan(store,'Yarış ödülü','yaris-'+opt.route,yarisOdul(LAPS()*D.T.L,p,net.play?1:opt.diff));if(o)setTimeout(()=>{if(S.state==='finish'){ui.msg(`+${tl(o)}`,[lp,kilitliMod(store)&&!net.play?kalan():''].filter(Boolean).join(' · ')||'Yarış ödülü',3);snd.cal('para')}},3100)}
/** ders ya da mini oyun notu: Kampüs hayatı'nda para verir. Kuryelik ve yarış kendi parasını öder. Ödenen tutar */
export function dersPara(id,ad,s,gecti){if(id==='kurye'||id==='yaris'||store.modu==='mini'||store.modu==='yaris'||store.serbest)return 0;const b=gecti?DERS_ODUL.burs:0,o=kazan(store,ad,'ders-'+id,dersOdul(s,false));if(b)islem(store,ad+' bursu',b);return o+b}

/** galeride bir sonraki ya da önceki araba */
export const komsu=(k,y)=>SIRA[(SIRA.indexOf(k)+y+SIRA.length)%SIRA.length];
