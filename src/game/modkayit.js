// Hangi modun kaydı açık: ekran ya da oyun değişince seçilir (src/kayit.js store.mod). Odada kayıt oyuncunun kendisinindir ve odanın kimliğiyle durur
import {D,net,opt,store} from './state.js';
/** odadaki kayıt: Kampüs hayatı seçiliyse yalnız bu odanın kaydı, değilse Sandbox */
const oda=()=>opt.odaKayit?'oda-'+(net.oda||'genel'):'sandbox';
/** menüdeki ekran (anamenu.js): kayıt değiştiyse true */
export function ekranKayit(e){if(e==='ana')return false;return sec(e==='oda'?oda():e)}
/** oyun kurulurken. Odada Sandbox gezilirken açılan yarış Yarış'a, Kampüs hayatı içinden açılan yarış yine Kampüs hayatı'na yazılır */
export function oyunKayit(){const yaris=opt.mode==='race'||opt.mode==='time';return sec(net.play||D.mod==='oda'?yaris&&!opt.odaKayit?'yaris':oda():D.mod||(yaris?'yaris':'hayat'))}
/** araba her kayıtta başka parçalı olabilir: odadakiler de yenisini görür */
function sec(m){const once=store.modu;store.mod(m);if(net.on){const t=store.get('tune_'+opt.car,'');if(t!==(net.m||''))net.hi(undefined,undefined,undefined,t)}return once!==m}
