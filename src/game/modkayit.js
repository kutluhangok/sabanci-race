// Hangi modun kaydı açık: ekran ya da oyun değişince seçilir (src/kayit.js store.mod). Odada kayıt oyuncunun kendisinindir ve odanın kimliğiyle durur
import {galeriMod} from './galeri.js';
import {D,net,opt,store,w} from './state.js';
/** odadaki kayıt: Kampüs hayatı seçiliyse yalnız bu odanın kaydı, değilse Sandbox */
const oda=()=>opt.odaKayit?'oda-'+(net.oda||'genel'):'sandbox';
/** menüdeki ekran (anamenu.js): kayıt değiştiyse true */
export function ekranKayit(e){if(e==='ana')return false;const m=sec(e==='oda'?oda():e==='hazirlik'?'yaris':e),a=e!=='hazirlik'&&galeriMod();return m||a}
/** oyun kurulurken. Odada Sandbox gezilirken açılan yarış Yarış'a, Kampüs hayatı içinden açılan yarış yine Kampüs hayatı'na yazılır */
export function oyunKayit(){const yaris=opt.mode==='race'||opt.mode==='time',m=sec(net.play||D.mod==='oda'?yaris&&!opt.odaKayit?'yaris':oda():D.mod||(yaris?'yaris':'hayat'));galeriMod();havaMod(D.mod==='sandbox'&&!net.play);return m}
/** Sandbox'ın havası kendinindir: orada yağmur seçen oyuncunun yarışı ıslak yolda başlamasın. Çıkınca öbür modların havası (Ayarlar) geri gelir */
export function havaMod(sb){if(sb===!!D.havaEski)return;const h=opt.hava;if(sb){D.havaEski={hava:h};const k=store.get('hava',h);opt.hava=[0,1,2].includes(k)?k:h}else{opt.hava=D.havaEski.hava;D.havaEski=null}if(opt.hava!==h)w.hava.ayarla(opt.hava,true)}
/** araba her kayıtta başka parçalı olabilir: odadakiler de yenisini görür */
function sec(m){const once=store.modu;store.mod(m);if(net.on){const t=store.get('tune_'+opt.car,'');if(t!==(net.m||''))net.hi(undefined,undefined,undefined,t)}return once!==m}
