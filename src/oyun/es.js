// Aynı odadaki arkadaşa karşı oyun: rakip seçme, davet, kabul ve oyun içi iletiler. Aktarıcı iletileri yalnız iki oyuncu arasında taşır.
import {el} from './oyun.js';import {PHONE,say} from '../device.js';
export const OY=['kafa','penalti','tavla','basket'];
const AD={kafa:'kafa topuna',penalti:'penaltı atışlarına',tavla:'tavlaya',basket:'basketbola'},BAS={kafa:'Kafa topu',penalti:'Penaltılar',tavla:'Tavla',basket:'Basketbol'},SURE=20;
/** rakip seçme ve bekleme ekranı */
export class Kim{
  constructor(O,a){this.O=O;this.a=a}
  start(){const O=this.O,{es,id}=this.a;this.L=[['Bilgisayar',()=>es.mini(id,{...this.a.arg,bot:1})],...[...es.net.peers.values()].slice(0,3).map(p=>[p.n,()=>this.cagir(p)])];const w=el('div','kc');w.style.gridTemplateColumns=`repeat(${this.L.length},1fr)`;this.L.forEach(([n,f],i)=>{const b=el('button','');b.append(el('i','',PHONE?i?'arkadaşın':'tek başına':String(i+1)),el('span','',n));b.onclick=f;w.append(b)});O.sheet(O.head(BAS[id]),el('h2','','Kime karşı?'),w)}
  cagir(p){const{es,id,arg}=this.a;if(es.gel?.i===p.i&&es.gel.id===id){/* o da beni aynı oyuna çağırmış */this.O.close(true);es.kabul();return}this.b=p;this.t=SURE;es.bek={i:p.i,id,arg};es.yolla(p.i,'davet',[OY.indexOf(id),arg?.gi??0]);this.br=el('i');const bar=el('div','bar');bar.append(this.br);this.O.sheet(this.O.head('Davet gönderildi'),el('h2','',p.n+' bekleniyor'),el('p','','Kabul edince oyun kendiliğinden başlar.'),bar)}
  key(c,b){if(!b||this.b)return;const m=/^(?:Digit|Numpad)([1-4])$/.exec(c);if(m)this.L[m[1]-1]?.[1]()}
  step(dt){if(!this.b)return;this.t-=dt;this.br.style.width=Math.max(0,this.t/SURE*100)+'%';if(this.t<=0){this.O.close();this.O.ui.msg('Cevap gelmedi',this.b.n+' daveti görmemiş olabilir',2.4)}}
  stop(){const es=this.a.es;if(this.b&&es.bek){es.yolla(this.b.i,'iptal');es.bek=null}}
}
export class Es{
  /** c: {net, oyun, mini, uygun(): şu an oynayabilir mi, in(): arabadan in, veri(id,i): oyunun haritadaki yeri, yaris: skor yarışı (skor-yaris.js)} */
  constructor(c){Object.assign(this,c);this.bek=null;this.gel=null;const e=this.e=el('div');e.id='dvl';e.hidden=true;e.append(el('b'),el('span'),el('button','go','Kabul et'),el('button','','Şimdi olmaz'));c.oyun.ui.q('#mg').after(e);e.children[2].onclick=()=>this.kabul();e.children[3].onclick=()=>this.ret('ret');if(!PHONE){e.children[2].hidden=e.children[3].hidden=true}
    addEventListener('keydown',v=>{if(this.gel&&v.code==='KeyY'&&!/INPUT/.test(v.target.tagName)){v.preventDefault();this.kabul()}})}
  yolla(to,k,d=[]){this.net.send({t:'mg',to,k,d})}
  ad(i){return this.net.peers.get(i)?.n||'Arkadaşın'}
  sor(id,arg){this.oyun.open('kim',{es:this,id,arg})}
  kapat(){clearTimeout(this.tm);this.gel=null;this.e.hidden=true}
  ret(k){const g=this.gel;if(g)g.ret?g.ret():this.yolla(g.i,k);this.kapat()}
  /** davet kutusunu göster; cevap gelmezse kendiliğinden kapanır */
  goster(g,yazi){this.gel=g;this.e.children[0].textContent=this.ad(g.i);this.e.children[1].textContent=yazi+say('. Kabul: Y','');this.e.hidden=false;this.oyun.snd.cal('davet');this.tm=setTimeout(()=>this.kapat(),(SURE-1)*1000)}
  kabul(){const g=this.gel;if(!g)return;if(g.kabul){this.kapat();g.kabul();return}if(this.sonuc(g.i))this.oyun.close(true);if(!this.uygun()){this.oyun.ui.msg('Önce elindekini bitir','',1.6);return}if(!this.in()){this.oyun.ui.msg('Önce arabayı durdur','Sonra yeniden kabul et',2);return}this.kapat();this.yolla(g.i,'kabul');this.ac(g.i,g.id,this.veri(g.id,g.gi),0)}
  /** onunla oynadığım oyun bitti, sonuç ekranındayım: "Tekrar" daveti buraya gelir */
  sonuc(i){const O=this.oyun;return!!(O.on&&O.res&&O.arg?.ag?.i===i)}
  ac(i,id,arg,ev){const ag={i,ev,n:this.ad(i),yolla:(k,d)=>this.yolla(i,k,d)};this.oyun.gizle=i;this.mini(id,{...arg,bot:0,ag})}
  /** gelen ileti */
  al(m){const O=this.oyun,{i,k,d}=m;if(this.yaris?.al(m))return;if(O.on&&O.g?.ileti&&!O.res&&k!=='davet'){O.g.ileti(i,k,d);return}if(k==='davet'){const id=OY[d[0]],b=this.bek;if(!id)return;if(b?.i===i&&b.id===id){/* ikimiz aynı anda çağırdık: küçük yerdeki ev sahibi olur */const ev=this.net.slot<i?1:0;this.bek=null;O.close(true);this.ac(i,id,ev||id!=='penalti'?b.arg:this.veri(id,d[1]|0),ev);return}if(!this.uygun()&&!this.sonuc(i)||this.gel){this.yolla(i,'mesgul');return}this.goster({i,id,gi:d[1]|0},`seni ${AD[id]} çağırıyor`);return}
    if(k==='iptal'){if(this.gel?.i===i)this.kapat();return}
    if(this.bek?.i===i&&(k==='kabul'||k==='ret'||k==='mesgul')){const b=this.bek;this.bek=null;O.close(true);if(k==='kabul')this.ac(i,b.id,b.arg,1);else O.ui.msg(k==='ret'?this.ad(i)+' şimdi oynamıyor':this.ad(i)+' meşgul','Biraz sonra yeniden dene',2.4);return}
    if(O.on&&O.arg?.ag?.i===i){if(k==='cik'){if(!O.res)this.gitti(i)}else if(!O.res)O.g.ag?.(k,d)}}
  /** rakip oyunun ortasında ayrıldı */
  gitti(i){const O=this.oyun;this.yaris?.gitti(i);if(this.gel?.i===i)this.kapat();if(this.bek?.i===i){this.bek=null;O.close();return}if(O.on&&O.arg?.ag?.i===i&&!O.res){O.arg.ag.bitti=1;O.close();O.ui.msg(this.ad(i)+' oyundan çıktı','Bu sayılmaz',2.4)}}
}
