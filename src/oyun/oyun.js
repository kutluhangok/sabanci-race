// Mini oyunların ortak çatısı: panel, tuşlar, sonuç ekranı ve hepsini toplayan transkript.
// Bir oyun: {start(), step(dt), key(kod,bas), stop()} ; bitince this.O.finish({s, satır}) çağırır.
import {tl} from '../para.js';
import {PHONE,say} from '../device.js';
export const el=(t,c,x)=>{const q=document.createElement(t);if(c)q.className=c;if(x!==undefined)q.textContent=x;return q};
export const mix=(a,r=Math.random)=>a.map(v=>[r(),v]).sort((p,q)=>p[0]-q[0]).map(v=>v[1]);
export const pick=(a,r=Math.random)=>a[r()*a.length|0];
const G=[[93,'A',4],[86,'A-',3.7],[80,'B+',3.3],[74,'B',3],[67,'B-',2.7],[60,'C',2],[0,'F',0]];
export const harf=s=>G.find(g=>s>=g[0]);
/** transkriptteki dersler: kimlik, kod, ad, kredi, bulunmadan önce görünen ipucu, haritadaki yer */
export const DERS=[
 ['sinav','FIN 101','Final sınavı',4,'Arka sırada boş bir yer var.','FENS'],
 ['kayit','REG 100','Ders kaydı',3,'SuCourse açılıyor, kontenjan 2, bekleyen 400.','Bilgi Merkezi'],
 ['kahve','BAR 115','Barista vardiyası',3,'Tezgâhın öbür tarafı hiç boş kalmaz.','Starbucks'],
 ['tepsi','YMK 105','Tepsi taşıma',2,'Dört kap, bir tepsi, yüz kişi.','Yemekhane'],
 ['kafa','PS 120','Kafa topu',3,'Merdiveni çık, kolu al.','Piazza'],
 ['penalti','FUT 130','Penaltılar',3,'On bir adım, bir kaleci.','Halı saha'],
 ['dans','DNS 140','Dans kapışması',3,'Ekip hep orada, sıra sana gelsin.','Gösteri Merkezi'],
 ['balik','BIO 110','Balık tutma',2,'Kazların bildiği bir balkon var.','Göl balkonu'],
 ['yer','LIB 210','Yer kapma',3,'Final haftası, tek boş masa, üstünde birinin montu.','Bilgi Merkezi'],
 ['proje','PROJ 201','Grup projesi',3,'Teslime on iki saat var, biri ortada yok.','Küçükev'],
 ['kaz','ZOO 201','Kaz kaçışı',2,'Fazla yaklaşma.','Göl'],
 ['yetis','YET 151','Derse yetişme',3,'Alarm çalmamış.','B2 Yurdu'],
 ['kurye','KUR 160','Kuryelik',3,'Paket hazır, bahşiş sana kalır.','Köpüklü'],
 ['drift','DRF 202','Drift',3,'Lastik kokusunu takip et.','Containerlar'],
 ['yaris','RACE 210','Kampüs yarışı',4,'Üç rakip, bir şerit.',null],
 // seçmeliler: ortalamaya girer, mezuniyet için gerekmez (yedinci 1); sekizinci 1: gizli, oynanana kadar ana menüdeki listede yazmaz
 ['tavla','TAV 117','Tavla',2,'Çaylar masada, karşı sandalye dolu.','FASSHANE',1],
 ['basket','BSK 130','Basketbol',3,'Büyük salonda bir top sekiyor.','Spor Merkezi',1],
 ['gym','GYM 101','Gym',2,'Göle bakan salonun dibinde boş bir sehpa var.','Spor Merkezi',1],
 ['panel','IES 110','Salonun oyunu',2,'Büyük salonda bu kez slayt yok.','FMAN',1,1],
 ['drip','MOD 150','Drip check',2,'Çimlerde on kişi seni bekliyor, kombinine bakacaklar.','SuModa',1,1],
 ['manti','GAS 120','Mantı atölyesi',2,'FMAN\'da bir derslik un içinde.','FMAN',1,1],
 ['ip','CRC 140','İp cambazlığı',2,'İki ağacın arasında biri yere basmadan yürüyor.','Circus',1,1]];
export const ZORUNLU=DERS.filter(d=>!d[6]);
export class Karne{
  constructor(store){this.s=store}
  get L(){return this.s.get('karne',{})}
  /** sonucu yaz; ilk geçiş, rekor ya da mezuniyet olduysa söyler */
  add(id,s){s=Math.max(0,Math.min(100,Math.round(s)));const L=this.L,o=L[id]||{s:-1,n:0},was=this.mezun,rek=s>o.s;L[id]={s:Math.max(o.s,s),n:o.n+1};this.s.set('karne',L);return{rek:rek&&o.n>0,ilk:o.n===0,gecti:o.s<60&&s>=60,en:L[id].s,mezun:!was&&this.mezun}}
  get gpa(){let k=0,p=0;const L=this.L;for(const d of DERS){const q=L[d[0]];if(!q)continue;k+=d[3];p+=d[3]*harf(q.s)[2]}return k?p/k:null}
  get kredi(){const L=this.L;return ZORUNLU.reduce((a,d)=>a+(L[d[0]]&&L[d[0]].s>=60?d[3]:0),0)}
  get top(){return ZORUNLU.reduce((a,d)=>a+d[3],0)}
  get mezun(){if(this.s.serbest)return false;const L=this.L;return ZORUNLU.every(d=>L[d[0]]?.s>=60)}
  unvan(){const g=this.gpa;if(this.mezun)return g>=3.5?'Yüksek onurla mezun':g>=3?'Onurla mezun':'Mezun';return g===null?'Kaydın açık, ders almadın':g>=3.5?'Yüksek onur listesi':g>=3?'Onur listesi':g>=2?'Yolunda':'Sınamalı öğrenci'}
}
export class Oyun{
  /** c: {ui,snd,store,lock,unlock,...}: oyunların kullandığı her şey */
  constructor(c){Object.assign(this,c);this.on=false;this.full=false;this.K={};this.karne=new Karne(c.store);this.root=c.ui.q('#mg');this.g=null;/* içeriğin rastgelesi: arkadaşlarla yarışta herkeste aynı (skor-yaris.js) */this.tohum??=()=>Math.random;this.root.addEventListener('contextmenu',e=>e.preventDefault())}
  add(id,C){this.K[id]=C}
  /** oyunu aç; full: oyun ekranı kapladığı için arkadaki kampüs çizilmez */
  open(id,arg){if(this.on)this.close(true);const g=this.g=new this.K[id](this,arg);this.id=id;this.arg=arg;this.on=true;this.res=null;this.full=!!g.full;this.root.hidden=false;this.root.className='g-'+id+(g.full?' full':'')+(g.free?' free':'');this.unlock();this.root.replaceChildren();g.start();return g}
  close(sil){if(!this.on)return;const g=this.g,ag=this.arg?.ag;this.on=false;this.full=false;this.g=null;g.stop?.();if(ag){if(!this.res&&!ag.bitti)ag.yolla('cik',[]);this.gizle=-1}this.root.hidden=true;this.root.replaceChildren();this.after?.(sil)}
  again(){const{id,arg}=this;if(arg?.ag){this.close(true);this.yine?.(id,arg);return}this.res=null;this.g?.stop?.(1);this.g=null;this.on=false;this.open(id,arg)}
  step(dt){if(this.on&&!this.res)this.g.step?.(dt)}
  /** true dönerse tuş oyuna gitti */
  key(e,down){if(!this.on)return false;const c=e.code;if(c==='KeyN')return false;if(down&&!e.repeat){if(c==='Escape'){this.close();return true}if(this.res){if(c==='KeyE'||c==='Enter')this.again();else if(c==='KeyF')this.close();return true}}if(!this.res&&!(e.repeat&&down))this.g.key?.(c,down);return true}
  /** ekrandaki düğme: parmakla da fareyle de basılı tutulabilir */
  btn(t,code,c=''){const b=el('button',c,t);const d=v=>{v.preventDefault();v.stopPropagation();b.classList.add('dn');try{b.setPointerCapture(v.pointerId)}catch{}this.g?.key?.(code,true)},u=()=>{if(b.classList.contains('dn')){b.classList.remove('dn');this.g?.key?.(code,false)}};b.addEventListener('pointerdown',d);for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,u);return b}
  quit(){const b=el('button','mgx','Çık');b.onclick=()=>this.close();return b}
  sheet(...L){const s=el('div','sheet');s.append(...L);this.root.replaceChildren(s);return s}
  head(t,r=''){const h=el('div','mgh'),q=el('span','mgr',r);h.append(el('b','',t),q);if(PHONE)h.append(this.quit());h.r=q;return h}
  /** sonuç: s puan, h başlık, p açıklama satırları */
  finish({s,h,p=[]}){const k=this.karne.add(this.id,s),pr=this.odul?.(this.id,s,k.gecti)||0,g=harf(s),ok=s>=60;this.res=1;this.full=false;this.root.classList.remove('full','free');const st=el('div','xg '+(ok?'ok':'no'),g[1]),w=el('div','xk'),a=el('button','go',say('Tekrar (E)','Tekrar')),b=el('button','',say('Çık (Esc)','Çık'));a.onclick=()=>this.again();b.onclick=()=>this.close();w.append(a,b);
    this.sheet(st,el('h2','',h||(ok?'Geçtin':'Kaldın')),...p.map(x=>el('p','',x)),...pr?[el('p','',`+${tl(pr)}${k.gecti?', burs dahil':''}`)]:[],el('p','dim',`${Math.round(s)} puan`+(k.rek?', yeni rekorun':k.ilk?'':`, en iyin ${k.en}`)+`. GPA ${this.karne.gpa.toFixed(2).replace('.',',')}`),w);this.root.firstElementChild.classList.add('son');
    this.snd.cal(ok?'kazan':'kaybet');if(k.mezun)setTimeout(()=>this.mezun(),900)}
  /** görev ve yarış gibi panelsiz sonuçlar */
  note(id,s){const k=this.karne.add(id,s);k.para=this.odul?.(id,s,k.gecti)||0;if(k.mezun)setTimeout(()=>this.mezun(),2600);return{...k,h:harf(s)[1]}}
  konfeti(){const d=el('div','kep');for(let i=0;i<70;i++){const s=el('i');s.style.cssText=`left:${Math.random()*100}%;background:hsl(${Math.random()*360} 85% 60%);animation-delay:${(Math.random()*1.6).toFixed(2)}s;animation-duration:${(2.6+Math.random()*2).toFixed(2)}s`;d.append(s)}document.body.append(d);setTimeout(()=>d.remove(),7000)}
  mezun(){this.konfeti();this.ui.msg('MEZUN OLDUN!','Tören Amfi Tiyatro\'da, seni bekliyorlar',6);this.mz?.();this.snd.cal('mezun')}
}
/** transkript sayfası; git(yer): haritada yol tarifi */
export function transkript(root,k,{seen,git,kapat}){const L=k.L,s=el('div','sheet trs'),h=el('div','mgh');h.append(el('b','','Transkript'),el('span','mgr',k.unvan()));const x=el('button','mgx','Kapat');x.onclick=kapat;h.append(x);const t=el('div','trl');
  for(const[id,kod,ad,kr,ip,yer,sec]of DERS){const q=L[id],gor=q||yer===null||seen.has(yer),r=el('div','trr'+(q?q.s>=60?' ok':' no':''));r.append(el('span','kod',gor?kod:'???'),el('b','',gor?ad:'?'),el('span','ip',(sec?'Seçmeli. ':'')+(q?`${q.s} puan, ${q.n} kez`:ip)),el('span','kr',kr+' kr'),el('i','',q?harf(q.s)[1]:'–'));if(gor&&yer&&git){const b=el('button','','Yol tarifi');b.onclick=()=>git(yer);r.append(b)}else r.append(el('span'));t.append(r)}
  const g=k.gpa,f=el('div','trf');f.append(el('span','',`Tamamlanan ${k.kredi} / ${k.top} kredi`),el('b','','GPA '+(g===null?'–':g.toFixed(2).replace('.',','))));s.append(h,t,f);root.className='karne';root.hidden=false;root.replaceChildren(s)}
