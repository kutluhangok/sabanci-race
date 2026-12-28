// Arda: Öğrenci Birliği'nin siyah duvarına yaslanır, sigara içer, elinde güller vardır, yanına gidilince konuşur. Oyunda adı yazmaz.
// Oyuncuların ayrıntılı modeliyle çizilir (p.look), duruşu işlemcide hesaplanır. Uzaktan kalabalığın sade modeli görünür.
import {A} from './durus.js';
import {DURUS,EK,ayak,v3} from '../karakter/anim.js';
import {ilk,giydir} from '../karakter/karakter.js';
const{TX,TY,HX,HY,GL,GR,RX,PL,AL,AR,WL,WR}=EK,{sin,cos,PI}=Math;
const SOZ=[
  ['Naber? Hoş geldin Öğrenci Birliği’ne.','Bu duvar benim yerim, bütün kampüs önümden geçiyor.','Takıl biraz, acelen yoksa.'],
  ['Arkada stüdyo var, sete geç bir şeyler çal.','Hardgroove açarsan buradan kafa sallarım, söz.'],
  ['Dün gece göl tarafında tur attım, arabanın lastikleri bitti.','Virajı geç değil, erken al. Benden duymuş olma.'],
  ['Ders mi? Bugün devamsızlık hakkımı kullanıyorum.','Finalde görüşürüz artık.'],
  ['Güvenliği gördün mü dışarıda?','Korna çalma derim, bu aralar sinirliler.'],
  ['Mete yine yarışa mı çağırdı?','Onu düzlükte değil, frende geçersin.']];
const GORUNUM={ten:0,sac:0,sacR:1,sakal:2,yapi:0,boy:2,ust:1,ustR:16,desen:12,desenR:2,alt:6,altR:3,ayak:0,serit:3,corap:3};

const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mx=(a,b,k)=>a+(b-a)*k;
/** sağ kol iki uç arasında gider gelir: [omuz ileri, yana, dirsek], [bilek içe, yana, ileri]. Sigaranın ucu ağza değecek biçimde çözüldü */
const ASAGI=[[.30,.10,.92],[.35,-.45,.05]],AGIZ=[[1.137,-.36,2.044],[.751,-.692,-.178]];
DURUS[A.LEAN]=(X,t)=>{const s=ss(.70,.95,sin(t*.5)),s1=sin(t*1.1),s2=sin(t*.37+1);
  X[RX]=-.012;X[PL]=0;X[TX]=.20+.01*s1;X[TY]=.03*s2;X[HX]=mx(-.15+.03*s1,.03,s);X[HY]=.35*s2*(1-s);
  ayak(X,0,.13);X[14]=.62;X[15]=-1.80;X[33]=1.18-PI/2; // sol ayak yerde, sağ ayağın tabanı duvarda
  v3(X,AL,.12,.20,.30);X[GL]=.022;X[GR]=.6;for(const[i,k]of[[AR,0],[WR,1]])v3(X,i,...ASAGI[k].map((v,j)=>mx(v,AGIZ[k][j],s)))};

/** elindekiler, yalnız onun örgüsüne girer (grup 28: parmaklarla kıvrılmaz). Sağ elde sigara işaret ve orta parmağın arasında, sol elde beyaz güller */
function esya(k){const P=[.0245,.806],kag=[.80,.78,.72],yap=[.10,.22,.08],gul=[.86,.84,.78];
  k.al(6,24,[.86,.85,.82],.8,28).boru([[...P,.203],[...P,.241],[...P,.279]],v=>[mx(.0032,.0062,v),mx(.0032,.0062,v)],8);
  k.al(6,24,[.30,.09,.03],.9,28).boru([[...P,.279],[...P,.282],[...P,.285]],.0055,8);
  const o=[-.02,.822,-.200],d=[.62,-.72,-.30],at=(t,u=0,v=0)=>[o[0]+d[0]*t+u,o[1]+d[1]*t+v*.8,o[2]+d[2]*t+v*.6];
  const r=[[-.09,.030],[-.03,.012],[.02,.013],[.13,.050],[.20,.078]],yar=v=>{const t=v*4,i=Math.min(3,t|0);return mx(r[i][1],r[i+1][1],t-i)};
  k.al(4,24,kag,.9,28).boru(r.map(q=>at(q[0])),v=>[yar(v),yar(v)],14);
  k.al(4,24,yap,.8,28);for(let i=0;i<9;i++){const a=i/9*2*PI,u=cos(a),v=sin(a);k.boru([at(.15,u*.04,v*.04),at(.195,u*.066,v*.066),at(.225,u*.088,v*.088)],w=>[.014*sin(PI*Math.min(1,w*.9+.1))+.001,.003],6)}
  k.al(4,24,gul,.85,28);for(const[u,v]of[[.030,.022],[-.034,.010],[.004,-.036]])k.boru([.18,.205,.232,.25].map(t=>at(t,u,v)),w=>{const q=.040*Math.sqrt(sin(PI*(.12+.72*w)));return[q,q]},12)}

/** f: ön salonun çerçevesi. Rastgele sayı çekmez, öbür mekânların insanları yer değiştirmez */
export function ardaKur(E,f,R){const C=E.C,r0=C.r,b0=C.bal,u=4.4,q=f.at(u,4.76),a=f.at(u,4.0);C.r=()=>.5;
  const p=C.avatar({an:A.LEAN,h:R.y,fem:0,room:R});C.r=r0;C.bal=b0;giydir(p,{...ilk(),...GORUNUM});p.esya=esya;p.hide=false;
  p.x=p.hx=q[0];p.z=p.hz=-q[1];p.y=R.y;p.a=p.ca=f.a-PI/2;
  let sira=0,mesgul=false;E.acts.add({x:a[0],y:a[1],h:R.y,r:1.5,t:'Konuş',ok:()=>!mesgul,fn:({foot,ui})=>{mesgul=true;const L=SOZ[sira++%SOZ.length];let i=0;foot.a=Math.atan2(p.z-foot.z,p.x-foot.x);
    const adim=()=>{if(i>=L.length||!foot.on||Math.hypot(foot.x-p.x,foot.z-p.z)>4){mesgul=false;ui.say(null);return}ui.say('',L[i++]);setTimeout(adim,3000)};adim()}})}
