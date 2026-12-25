// Kayıt yedeği: dosyayı public/hata.js yazar, burada okunur ve denetlenir. Saf hesap, tools/test.mjs dener.
export const EN=6e6;
const AD=/^[^\p{C}<>]{1,120}$/u;
/** dosya metni → {tarih, kayit:{ad: JSON metni}}; bozuksa oyuncuya söylenecek yazıyla hata atar */
export function oku(t){if(typeof t!=='string'||t.length>EN)throw new Error('Bu dosya kayıt için fazla büyük');let o;try{o=JSON.parse(t)}catch{throw new Error('Bu dosya bir kayıt dosyası değil')}
  if(o?.oyun!=='sabanci-race'||!o.kayit||typeof o.kayit!=='object'||Array.isArray(o.kayit))throw new Error('Bu dosya bir kayıt dosyası değil');if(o.surum!==1)throw new Error('Bu kayıt daha yeni bir oyundan. Önce sayfayı yenile');
  const k={};for(const a of Object.keys(o.kayit)){const v=o.kayit[a];if(!AD.test(a)||typeof v!=='string')throw new Error('Kayıt dosyası bozuk');try{JSON.parse(v)}catch{throw new Error('Kayıt dosyası bozuk')}k[a]=v}
  if(!Object.keys(k).length)throw new Error('Bu dosyada kayıt yok');return{tarih:typeof o.tarih==='string'&&!isNaN(Date.parse(o.tarih))?new Date(o.tarih):null,kayit:k}}
/** kayıtları değiştir; yer yetmezse eskisi geri konur */
export function koy(d,kayit,on='sr_'){const eski={};for(let i=0;i<d.length;i++){const a=d.key(i);if(a.startsWith(on))eski[a]=d.getItem(a)}
  const sil=()=>{const L=[];for(let i=0;i<d.length;i++)if(d.key(i).startsWith(on))L.push(d.key(i));L.forEach(a=>d.removeItem(a))};
  try{sil();for(const a in kayit)d.setItem(on+a,kayit[a])}catch(e){sil();for(const a in eski)d.setItem(a,eski[a]);throw new Error('Tarayıcıda yer yok, eski kayıtların duruyor')}}
