// Cihaz: telefon ya da tablet mi? Masaüstünde PHONE false kalır ve hiçbir ayar değişmez.
// Denemek için adrese ?mobil (telefon gibi) ya da ?masaustu eklenir.
import {store} from './kayit.js';
const Q=new URLSearchParams(globalThis.location?.search||''),ua=globalThis.navigator?.userAgent||'',mq=q=>!!globalThis.matchMedia?.(q).matches;
/** iPadOS kendini Mac diye tanıtır; dokunma noktası olan Mac yoktur */
export const IOS=/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1;
export const PHONE=Q.has('mobil')||!Q.has('masaustu')&&(IOS||/Android/i.test(ua)||mq('(hover:none) and (pointer:coarse)'));
/** ana ekrandan açılmış mı (tarayıcı çubuğu yok) */
export const APP=!!globalThis.navigator?.standalone||mq('(display-mode:standalone)')||mq('(display-mode:fullscreen)');
/** dosya boyu. small: küçük doku ve gökyüzü (telefonda hep, masaüstünde "Hızlı"); orta: zemin dokularının 1024'lük hâli ("Dengeli"). Kalite değişince game/quality.js günceller. */
export const FILES={small:PHONE,orta:false};
export const dosyaBoyu=q=>{FILES.small=PHONE||q===0;FILES.orta=!FILES.small&&q!==2};
{let q=1;try{q=+(Q.get('quality')??store.get('opt',{}).quality??1)}catch{}dosyaBoyu(q)}
/** dosyanın küçültülmüş ya da asıl adı. Zemin türü haritası (splat) sürüşü etkilediği için masaüstünde hep aslıdır. */
export const asset=p=>FILES.small&&p.startsWith('textures/')?'m/t/'+p.slice(9):FILES.orta&&/^textures\/(grass|asphalt)_/.test(p)?'textures/orta/'+p.slice(9):PHONE&&p==='splat.png'?'m/splat.webp':p;
/** aynı cümlenin tuşlu (masaüstü) ve dokunmatik (telefon) hâli */
export const say=(desk,touch)=>PHONE?touch:desk;
/** gzip'li dosya; tarayıcı açamıyorsa null */
export async function unzip(url){if(typeof DecompressionStream==='undefined')return null;try{const r=await fetch(url);if(!r.ok||!r.body)return null;return await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}catch{return null}}
