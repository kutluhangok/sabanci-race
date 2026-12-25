// Oyuncunun ayarları: ses düzeyleri, tuş atama, titreşim. Oyunun geri kalanı asıl tuş kodlarını görür, çeviri burada yapılır
export const AY={ses:{ana:.8,motor:1,muzik:1,efekt:1},titresim:1,tus:{}};
let depo=null;
/** ses kanalları: anahtar, ad */
export const SESLER=[['ana','Genel'],['motor','Motor'],['muzik','Müzik ve radyo'],['efekt','Efektler']];
/** değiştirilebilen tuşlar: asıl kod, ne yaptığı. Oklar, Esc ve 1-4 sabittir */
export const TUSLAR=[['KeyW','Gaz, ileri yürü'],['KeyS','Fren, geri yürü'],['KeyA','Sola'],['KeyD','Sağa'],['Space','El freni, zıpla'],['ShiftLeft','Koş'],['KeyE','Etkileşim'],['KeyF','Arabaya bin, in'],['KeyT','Arabayı getir'],['KeyG','Hareket tekerleği'],['KeyV','Kamera'],['KeyC','Arkaya bak'],['KeyR','Yola dön'],['KeyQ','Radyo'],['KeyH','Korna'],['KeyM','Harita'],['KeyB','Çanta'],['KeyX','Telefon, araç ekranı'],['KeyN','Sesi aç, kapat']];
const SABIT=/^(Escape|Enter|NumpadEnter|Arrow\w+|Digit[1-4]|Tab|F\d+|Meta\w+|Alt\w+|Control\w+)$/;
let REV=new Map();
const kur=()=>{REV=new Map(Object.entries(AY.tus).map(([a,f])=>[f,a]))};
export function ayarYukle(store){depo=store;const o=store.get('ayar',{})||{};for(const[k]of SESLER){const v=+o.ses?.[k];if(Number.isFinite(v))AY.ses[k]=Math.min(1,Math.max(0,v))}if(o.titresim===0)AY.titresim=0;for(const[k]of TUSLAR){const f=o.tus?.[k];if(typeof f==='string'&&f!==k&&!SABIT.test(f))AY.tus[k]=f}kur()}
export const ayarSakla=()=>depo?.set('ayar',AY);
/** klavyeden gelen kodu oyunun bildiği koda çevirir; başka işe verilmiş tuşun eski işi çalışmaz */
export const kod=c=>REV.get(c)??(AY.tus[c]?'':c);
/** işe tuş ver. Tuş başka bir işteyse iki iş yer değiştirir. Verilemiyorsa false */
export function tusVer(is,f){if(SABIT.test(f))return false;const eski=AY.tus[is]||is,o=TUSLAR.map(t=>t[0]).find(k=>k!==is&&(AY.tus[k]||k)===f);const koy=(k,v)=>{if(v===k)delete AY.tus[k];else AY.tus[k]=v};koy(is,f);if(o)koy(o,eski);kur();ayarSakla();return true}
export function tusSifirla(){AY.tus={};kur();ayarSakla()}
const AD={Space:'Boşluk',ShiftLeft:'Shift',ShiftRight:'Sağ Shift',Backspace:'Sil',CapsLock:'Caps',Comma:',',Period:'.',Slash:'/',Semicolon:';',Quote:"'",BracketLeft:'[',BracketRight:']',Backslash:'\\',Minus:'-',Equal:'=',Backquote:'`',IntlBackslash:'<'};
/** tuşun ekranda görünen adı */
export const tusAd=f=>AD[f]||f.replace(/^Key|^Digit/,'').replace(/^Numpad/,'Num ');
export const isTus=is=>tusAd(AY.tus[is]||is);
/** "E: kahve al" gibi yazılardaki harfi oyuncunun seçtiği tuşa çevirir */
export const tusYaz=t=>typeof t!=='string'||!Object.keys(AY.tus).length?t:t.replace(/(^|[\s·(])([EFTMRQNVCBX]): /g,(_,a,h)=>a+isTus('Key'+h)+': ');
