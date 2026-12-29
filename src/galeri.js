// Araba galerisi: hangi araba kimde, alınca ne olur. Saf işlevler; s kayıttır (src/kayit.js), ekranı src/game/galeri.js
// Kilit yalnız Yarış ve Kampüs hayatı'nda vardır. Kayıt: 'arabalar' (alınanlar), 'araba' (o modda son seçilen)
import {ARABA,BASTA,fiyat} from './denge.js';
import {bakiye,islem} from './para.js';
export const SIRA=Object.keys(ARABA);
export const kilitliMod=s=>s.modu in BASTA;
/** kilitlerden önceki oyuncunun kullandığı arabalar onda kalır: parçası, kiri, hasarı ya da rekoru olan ve son bindiği */
const eski=(s,rotalar)=>SIRA.filter(k=>['tune_','dirt_','hasar_'].some(o=>s.get(o+k,null)!==null)||s.get('devam',null)?.car===k||rotalar.some(r=>s.get(`best_${r}_${k}`,null)!==null));
/** kilitlerin geldiği ilk açılışta bir kez yazılır; sonradan ödünç binilen araba sahiplik vermez */
export function galeriKur(s,rotalar){if(kilitliMod(s)&&!Array.isArray(s.get('arabalar',null)))s.set('arabalar',eski(s,rotalar).filter(k=>!BASTA[s.modu].includes(k)))}
export const sahip=(s,k)=>!kilitliMod(s)||BASTA[s.modu].includes(k)||s.get('arabalar',[]).includes(k);
export const garaj=s=>SIRA.filter(k=>sahip(s,k));
/** alınabildiyse true */
export function satinAl(s,k,ad){const f=fiyat(k,s.modu);if(!(k in ARABA)||sahip(s,k)||bakiye(s)<f)return false;s.set('arabalar',[...s.get('arabalar',[]),k]);islem(s,ad,-f);return true}
/** sıradaki hedef: alınmamış en ucuz araba; hepsi alındıysa null */
export function hedef(s){const k=SIRA.filter(k=>!sahip(s,k)).sort((a,b)=>fiyat(a,s.modu)-fiyat(b,s.modu))[0];return k?{k,f:fiyat(k,s.modu),eksik:Math.max(0,fiyat(k,s.modu)-bakiye(s))}:null}
/** modda binilecek araba: son seçilen, o kilitliyse eldekilerin en değerlisi */
export function binilecek(s,simdi){const k=s.get('araba',''),G=garaj(s);return k in ARABA&&sahip(s,k)?k:sahip(s,simdi)?simdi:G.sort((a,b)=>ARABA[b]-ARABA[a])[0]}
