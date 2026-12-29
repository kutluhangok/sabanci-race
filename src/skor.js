// Skor tablosu istemcisi. Sunucu adresi derlerken VITE_ODA (oda, skor ve lig aynı sunucu) ya da yalnız skor için VITE_SKOR ile verilir; verilmezse oyunu açan sunucunun /skor adresi denenir.
// Sunucu yoksa oyun bu tarayıcıdaki rekorları gösterir
import {STATIK,UZAK} from './net.js';
export const kisa=n=>String(n).toLowerCase().replace(/[^a-zçğıöşü]+/g,'');
const taban=()=>import.meta.env?.VITE_SKOR||(UZAK?UZAK+'/skor':'')||new URL('skor',new URL('.',location.href)).href;
const HZ=20,ADIM=4,OLCEK=[10,10,10,500,200,200]; // hayalet saniyede 20 örnek; ağa 5 örnek ve tam sayı gider
const kisaAci=a=>Math.atan2(Math.sin(a),Math.cos(a));
/** hayalet kaydını (örnek başına 7 sayı) kısa metne çevir */
export function sikistir(p){const n=Math.floor(p.length/7),m=Math.floor((n-1)/ADIM)+1,A=new Int16Array(m*6);for(let i=0;i<m;i++)for(let k=0;k<6;k++){let v=p[i*ADIM*7+k];if(k===3)v=kisaAci(v);A[i*6+k]=Math.max(-32768,Math.min(32767,Math.round(v*OLCEK[k])))}const b=new Uint8Array(A.buffer);let s='';for(let i=0;i<b.length;i+=4096)s+=String.fromCharCode(...b.subarray(i,i+4096));return btoa(s)}
export function ac(h){const s=atob(h),b=new Uint8Array(s.length);for(let i=0;i<b.length;i++)b[i]=s.charCodeAt(i);const A=new Int16Array(b.buffer,0,Math.floor(b.length/12)*6),m=A.length/6,p=[];let on=0;const q=(i,k)=>A[i*6+k]/OLCEK[k];
  for(let i=0;i+1<m;i++){const d=kisaAci(q(i+1,3)-q(i,3));if(!i)on=q(0,3);for(let j=0;j<ADIM;j++){const f=j/ADIM;for(let k=0;k<6;k++)p.push(k===3?on+d*f:q(i,k)+(q(i+1,k)-q(i,k))*f);p.push(0)}on+=d}return p}
export class Skor{
  constructor(store){this.s=store;this.durum='';this.giden=new Set()}
  /** bu tarayıcının gizli kimliği: aynı kişinin kaydı üstüne yazılsın diye; sunucu yalnız özetini saklar */
  get kim(){let k=this.s.get('kim','');if(!/^[a-z0-9]{24}$/.test(k)){k=[...crypto.getRandomValues(new Uint8Array(24))].map(b=>'abcdefghijklmnopqrstuvwxyz0123456789'[b%36]).join('');this.s.set('kim',k)}return k}
  get yerelMod(){return STATIK&&!import.meta.env?.VITE_SKOR}
  get acik(){return !this.yerelMod&&this.s.get('paylas',0)===1&&!!this.s.get('name','')}
  async iste(q,o){const c=new AbortController(),t=setTimeout(()=>c.abort(),7000);try{const r=await fetch(taban()+q,{...o,cache:'no-store',signal:c.signal});if(!/json/.test(r.headers.get('content-type')||''))throw new Error('sunucu yok');const j=await r.json();if(!r.ok)throw new Error(j.hata||r.status);this.durum='var';return j}finally{clearTimeout(t)}}
  /** tablo; sunucuya ulaşılamazsa null */
  async tablo(ad){if(this.yerelMod)return null;await this.dene(kisa(ad));try{return(await this.iste(`?r=${encodeURIComponent(kisa(ad))}&k=${this.kim}`)).L}catch{this.durum='yok';return null}}
  async hayalet(ad,sira){const j=await this.iste(`?r=${encodeURIComponent(kisa(ad))}&h=${sira}`);return{t:j.t,p:ac(j.h),n:j.n,c:j.c}}
  /** tur gönder: yalnız oyuncu paylaşımı açtıysa. Sıra ya da null */
  async yolla({rota,car,tune,t,p}){
    if(!this.acik)return null;
    const r=kisa(rota),B=this.s.get('skorBekle',{});
    // Tabloda kişi başına tek süre var. Ağ yokken de her rota için en iyisini tut.
    if(!Number.isFinite(B[r]?.t)||t<B[r].t){
      B[r]={r,c:car,m:tune||'',t,h:p&&p.length<7*HZ*600?sikistir(p):''};
      this.s.set('skorBekle',B);
    }
    return this.dene(r);
  }
  bekliyor(ad){return !!this.s.get('skorBekle',{})[kisa(ad)]}
  kapat(){this.son=null;this.s.set('paylas',0);this.s.set('skorBekle',null)}
  async tekrar(){if(this.acik)for(const r of Object.keys(this.s.get('skorBekle',{})))await this.dene(r)}
  async dene(r){
    const q=this.s.get('skorBekle',{})[r];
    if(!this.acik||!q||this.giden.has(r))return null;
    this.giden.add(r);
    try{
      const body=JSON.stringify({...q,n:this.s.get('name',''),k:this.kim});
      const j=await this.iste('',{method:'POST',headers:{'content-type':'application/json'},body});
      if(!Number.isInteger(j.sira))return null;
      const B=this.s.get('skorBekle',{});
      if(B[r]?.t===q.t){delete B[r];this.s.set('skorBekle',B)}
      return j.sira||null;
    }catch{this.durum='yok';return null}
    finally{
      this.giden.delete(r);
      // Yanıt beklerken daha hızlı bir tur geldiyse onu da ilet.
      if(this.s.get('skorBekle',{})[r]?.t<q.t)this.dene(r);
    }
  }
  /** bu tarayıcıdaki rekorlar, araç başına */
  yerel(ad,arac){return arac.map(c=>({c,t:this.s.get('best_'+kisa(ad)+'_'+c,null)})).filter(e=>e.t).sort((a,b)=>a.t-b.t)}
}
