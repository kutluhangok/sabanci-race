// İnsanlar: eklemli tek örgü, duruş ve dans ekran kartında hesaplanır. Yaklaşan araçtan kaçarlar.
import * as THREE from 'three';
import {U,VIEW,patch,rng,clamp,yukle} from '../core.js';
import {PHONE} from '../device.js';
import {Oyuncular} from './hero.js';
import {A,FL,yedek} from './durus.js';
import {yogun} from '../saat.js';
export {A,FL};
const YAYA=PHONE?40:150; // ders arasında yollarda en çok kaç kişi yürür ("Hızlı" ayarında 60)
/** ayrıntı kademeleri (m²): yakın, orta, uzak, görünme sınırı. En uzaktakiler en sade modelle çizilir; gölge DS'ye kadar */
const Y0=PHONE?16:196,Y1=PHONE?200:441,YU=PHONE?500:1156,YE=PHONE?1600:3600,Y2=PHONE?16900:78400,DS=900,DH=PHONE?225:900; // DH: oyuncuların ayrıntılı modeli

// kemikler: 0 kalça 1 gövde 2 baş 3/4 sol kol 5/6 sağ kol 7/8 sol bacak 9/10 sağ bacak
// malzeme: 0 ten 1 üst 2 alt 3 saç 4 ayakkabı 5 koyu aksesuar 6 beyaz 7 kol (uzun kolluysa üst, değilse ten) 8 vurgu rengi
// grup (isteğe bağlı parça): 0 hep 1 kısa saç 2 uzun saç 3 şapka 4 gözlük 5 kapüşon 6 bardak 7 çapraz çanta 8 etek 9 kulaklık 10 sırt çantası 11 topuz 12 mont
export const HELD=FL.CUP|FL.CAN|FL.SAND|FL.PIZZA|FL.SIMIT|FL.BURGER|FL.PAD|FL.BAGP;
/** iki elle oyun kolu tutuşu: omuz ileri, omuz yana, dirsek, ön kol içe, ön kol burulma, bilek */
const OYUN=[.27,-.04,1.06,.41,.04,.45];
const GOVDE=[[.86,.128,.176],[.90,.142,.190],[1.0,.140,.186],[1.12,.136,.184],[1.24,.140,.188],[1.33,.140,.194],[1.40,.124,.176],[1.45,.096,.136],[1.485,.066,.082],[1.50,.056,.064]],
  UST=[[1.13,.044,.044,0,.232],[1.20,.053,.052,0,.228],[1.30,.056,.053,0,.216],[1.38,.058,.052,0,.193],[1.43,.048,.044,0,.170],[1.465,.022,.024,0,.140]];
/** halka dizisine yaklaşık uzaklık (içi eksi) */
const uzak=(R,x,y,z)=>{const n=R.length-1,Y=Math.min(R[n][0],Math.max(R[0][0],y));let i=0;while(i<n-1&&Y>R[i+1][0])i++;const a=R[i],b=R[i+1],t=(Y-a[0])/(b[0]-a[0]),l=k=>(a[k]||0)+((b[k]||0)-(a[k]||0))*t,rx=l(1),rz=l(2),d=(Math.hypot((x-l(3))/rx,(z-l(4))/rz)-1)*Math.min(rx,rz),h=Math.abs(y-Y);return h?Math.hypot(Math.max(d,0),h):d};
/** gövde ile iki üst kolun yumuşak birleşimi: ek yeri çukur kalmaz */
const birlesik=(x,y,z)=>{const a=uzak(GOVDE,x,y,z),b=uzak(UST,x,y,Math.abs(z)),k=.055,h=clamp(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)};
/** omuzları gövdeye kaynatır: önce noktaları ortak yüzeye iter, N verilirse yönleri o yüzeyden okur. L: [baş, son, yan] */
function kaynak(P,L,N){const e=.004;for(const[a,b,yan]of L)for(let i=a;i<b;i+=3){const x=P[i],y=P[i+1],z=P[i+2],w=clamp((y-1.17)/.06,0,1);if(!w||y>1.482)continue;
  let gx=birlesik(x+e,y,z)-birlesik(x-e,y,z),gy=birlesik(x,y+e,z)-birlesik(x,y-e,z),gz=birlesik(x,y,z+e)-birlesik(x,y,z-e);const m=Math.hypot(gx,gy,gz)||1;gx/=m;gy/=m;gz/=m;
  if(N){const u=[N[i]*(1-w)+gx*w,N[i+1]*(1-w)+gy*w,N[i+2]*(1-w)+gz*w],n=Math.hypot(...u)||1;for(let k=0;k<3;k++)N[i+k]=u[k]/n}
  else{const o=yan?uzak(GOVDE,x,y,z):uzak(UST,x,y,Math.abs(z));if(o<-.012)continue;const d=Math.min(.016,Math.max(0,-birlesik(x,y,z)))*w;P[i]+=gx*d;P[i+1]+=gy*d;P[i+2]+=gz*d}}}
export function personGeo(q){
  const P=[],B=[],I=[],seg=q?7:14;
  const loft=(R,bone,mat,grp=0,o={})=>{ // R: [y,rx,rz,cx,cz]
    if(q>2){if(grp===4||grp===7||grp===9)return;if(R.length>4)R=q>3?[R[0],R[R.length*.55|0],R[R.length-1]]:[R[0],R[R.length*.4|0],R[R.length*.75|0],R[R.length-1]]} // en sade: az halka, küçük aksesuar yok
    const k=P.length/3,n=q>1?4:o.seg||seg,pw=o.pw||1;for(const r of R)for(let i=0;i<n;i++){const a=i/n*6.28318,c=Math.cos(a),s=Math.sin(a),e=v=>Math.sign(v)*Math.pow(Math.abs(v),pw);P.push((r[3]||0)+e(c)*r[1],r[0],(r[4]||0)+e(s)*r[2]);B.push(bone,mat,grp)}
    const up=R[R.length-1][0]>R[0][0];for(let j=0;j+1<R.length;j++)for(let i=0;i<n;i++){const a=k+j*n+i,b=k+j*n+(i+1)%n,c=a+n,d=b+n;up?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c)}
    if(q>3)return; // 60 m ötede uç kapakları görünmez
    for(const[j,f]of[[0,!up],[R.length-1,up]]){const r=R[j],c=P.length/3;P.push(r[3]||0,r[0],r[4]||0);B.push(bone,mat,grp);for(let i=0;i<n;i++){const a=k+j*n+i,b=k+j*n+(i+1)%n;f?I.push(c,b,a):I.push(c,a,b)}}};
  const box=(x,y,z,a,b,c,bone,mat,grp)=>loft([[y-b/2,a/2*1.42,c/2*1.42,x,z],[y+b/2,a/2*1.42,c/2*1.42,x,z]],bone,mat,grp,{seg:4,pw:1});
  // eldekiler sağ elin kendi ekseninde kurulur: x başparmak yanı (ön kol yatayken yukarı), -y parmak ucu, -z avuç içi
  const kut=(x0,x1,y0,y1,z0,z1,mat,grp,f=p=>p)=>{if(q>3)return;const c=[x0,x1],d=[y0,y1],e=[z0,z1];for(const[a,b,h]of[[0,1,2],[1,2,0],[2,0,1]])for(const u of[0,1]){const k=P.length/3;for(const[m,n]of[[0,0],[1,0],[1,1],[0,1]]){const v=[0,0,0];v[a]=m;v[b]=n;v[h]=u;P.push(...f([c[v[0]],d[v[1]],e[v[2]]]));B.push(6,mat,grp)}u?I.push(k,k+1,k+2,k,k+2,k+3):I.push(k,k+2,k+1,k,k+3,k+2)}};
  const dik=(R,mat,grp,o)=>{const k=P.length/3;loft(R.map(([h,a,z])=>[h,a,a,-.850,z]),6,mat,grp,o);for(let i=k*3;i<P.length;i+=3){const x=P[i];P[i]=P[i+1];P[i+1]=-x}};
  const T=L=>q?L.filter((_,i)=>i%(q+1)===0||i===L.length-1):L;
  // gövde: bol kesim üst
  loft(T(GOVDE),1,1);const ust=P.length;if(!q)loft([[1.484,.063,.071,.001],[1.497,.064,.070,.002],[1.509,.060,.064,.004],[1.512,.050,.052,.006]],1,1,0,{seg:14}); // yaka
  loft([[1.44,.052,.054,.004],[1.50,.050,.050,.010],[1.57,.050,.050,.016]],2,0,0,{seg:q?5:10});
  // baş
  loft(T([[1.525,.030,.030,.040],[1.540,.055,.044,.030],[1.565,.076,.058,.020],[1.60,.088,.068,.012],[1.645,.096,.075,.004],[1.69,.098,.078,0],[1.73,.090,.073,-.004],[1.765,.064,.054,-.006],[1.782,.030,.026,-.006]]),2,0);
  if(!q){loft([[1.612,.010,.012,.100],[1.622,.020,.015,.100],[1.650,.012,.008,.097],[1.668,.006,.006,.092]],2,0,0,{seg:6});for(const s of[1,-1])loft([[1.615,.012,.006,.0,s*.076],[1.640,.020,.010,-.002,s*.080],[1.668,.018,.008,-.004,s*.080],[1.676,.006,.004,-.004,s*.078]],2,0,0,{seg:6})}
  // saç
  const cap=(g,m,k,lo)=>loft(T([[lo,.080*k,.074*k,-.024],[1.645,.094*k,.081*k,-.022],[1.69,.103*k,.085*k,-.010],[1.735,.101*k,.082*k,-.004],[1.772,.078*k,.064*k,-.004],[1.80,.036*k,.032*k,-.004]]),2,m,g);
  const gen=q?1.055:1;cap(1,3,gen,1.60);cap(2,3,1.04,1.58);cap(11,3,gen,1.60); // sade modelde köşe az: kafa saçın içinden çıkmasın
  loft(T([[1.34,.030,.070,-.105],[1.42,.040,.092,-.098],[1.52,.046,.094,-.070],[1.62,.056,.094,-.046],[1.70,.060,.088,-.030],[1.74,.050,.070,-.028]]),2,3,2);
  loft([[1.745,.028,.028,-.088],[1.775,.046,.046,-.092],[1.81,.044,.044,-.088],[1.835,.020,.020,-.084]],2,3,11,{seg:q?5:9});
  // şapka
  loft([[1.695,.106,.088,-.002],[1.735,.106,.087,-.004],[1.785,.080,.068,-.004],[1.808,.030,.028,-.004]],2,8,3);loft([[1.700,.062,.070,.112],[1.712,.060,.068,.110]],2,8,3);
  if(!q){loft([[1.640,.014,.082,.088],[1.672,.016,.084,.088]],2,5,4,{pw:.6})}
  loft([[1.40,.060,.105,-.105],[1.46,.075,.118,-.095],[1.52,.052,.096,-.070],[1.55,.030,.070,-.055]],1,1,5,{seg:q?6:11});
  // kulaklık
  if(!q)for(const s of[1,-1])loft([[1.605,.024,.016,-.002,s*.086],[1.645,.038,.022,-.002,s*.090],[1.685,.024,.016,-.002,s*.086]],2,5,9,{seg:8});loft([[1.690,.017,.100,-.004],[1.755,.018,.098,-.004],[1.800,.018,.078,-.004],[1.818,.017,.046,-.004]],2,5,9,{seg:8});
  // kollar
  const omuz=[[0,ust,0]];
  for(const s of[-1,1]){const b=s<0?3:5;
    const k0=P.length;loft(T(UST.map(([y,a,c,x,z])=>[y,a,c,x,s*z])),b,1,0,{seg:q?5:10});omuz.push([k0,P.length,s]);
    loft([[.905,.034,.034,.004,s*.240],[.95,.041,.041,.004,s*.239],[1.06,.044,.045,.002,s*.236],[1.15,.047,.047,0,s*.232],[1.175,.030,.030,0,s*.232]],b+1,7,0,{seg:q?5:10});
    if(q)loft([[.805,.014,.010,.018,s*.238],[.83,.030,.017,.014,s*.239],[.87,.036,.020,.010,s*.240],[.91,.028,.025,.006,s*.240]],b+1,0,0,{seg:4});
    else{loft([[.838,.030,.012,.009,s*.239],[.850,.034,.015,.009,s*.239],[.872,.034,.017,.008,s*.240],[.912,.026,.022,.006,s*.240]],b+1,0,0,{seg:8}); // avuç; parmaklar 27, başparmak 26: tutarken kapanır
      for(const[x,y]of[[-.015,.797],[.001,.787],[.017,.785],[.032,.793]])loft([[y,.004,.004,x,s*.234],[y+.008,.0072,.0072,x,s*.236],[.820,.0082,.0082,x,s*.238],[.836,.0085,.0085,x,s*.239],[.852,.0085,.0085,x,s*.239]],b+1,0,27,{seg:5});
      loft([[.834,.004,.004,.047,s*.225],[.842,.0085,.0085,.047,s*.226],[.866,.0095,.0095,.043,s*.231],[.892,.010,.010,.026,s*.237]],b+1,0,26,{seg:5})}}
  // bardak (sağ el), çapraz çanta, sırt çantası
  dik([[-.045,.026,.196],[.060,.034,.196]],6,6,{seg:q?5:12});if(!q)dik([[.060,.036,.196],[.066,.036,.196],[.072,.032,.196]],5,6,{seg:12});
  if(!q){const n=14,k=P.length/3;for(let i=0;i<=n;i++){const t=i/n*6.283,c=Math.cos(t),y=1.20+c*.235,z=-c*.13-.01,x=Math.sin(t)*.150;P.push(x,y+.014,z,x,y-.014,z);B.push(1,5,7,1,5,7)}for(let i=0;i<n;i++){const v=k+i*2;I.push(v,v+1,v+2,v+1,v+3,v+2,v,v+2,v+1,v+1,v+2,v+3)}}
  box(.02,.95,.205,.17,.13,.06,1,5,7);box(-.175,1.22,0,.12,.36,.27,1,8,10);
  // mont
  loft(T([[.90,.155,.205],[.93,.172,.222],[1.03,.176,.225],[1.06,.166,.216],[1.09,.178,.226],[1.19,.180,.230],[1.22,.168,.220],[1.25,.180,.232],[1.35,.172,.232],[1.42,.142,.205],[1.49,.100,.110],[1.53,.092,.096]]),1,1,12);
  // eldeki yiyecek ve içecekler (yalnız yakın model)
  if(!q){dik([[-.050,.022,.196],[-.042,.029,.196],[.056,.029,.196],[.064,.023,.196]],11,17,{seg:12});
    for(const[x,h,m,o]of[[-.029,.018,9,0],[-.011,.008,14,.003],[-.003,.008,13,-.001],[.005,.007,14,.002],[.012,.018,9,0]])kut(x,x+h,.814-o,.886+o,.098-o,.224,m,18);
    {const uc=(x0,x1,w,z0,m)=>{const k=P.length/3;for(const x of[x0,x1])P.push(x,.850-w,.214,x,.850+w,.214,x,.850,z0);for(let i=0;i<6;i++)B.push(6,m,19);I.push(k,k+1,k+2,k+3,k+5,k+4);for(let i=0;i<3;i++){const a=k+i,b=k+(i+1)%3;I.push(a,a+3,b,b,a+3,b+3)}};uc(-.005,.004,.050,.070,9);uc(.004,.0075,.044,.084,10);kut(-.007,.013,.800,.900,.208,.228,9,19)}
    {const n=20,m=8,k=P.length/3;for(let i=0;i<n;i++)for(let j=0;j<m;j++){const t=i/n*6.2832,u=j/m*6.2832,R=.050+.0135*Math.cos(u),d=Math.sin(t)*R,h=.0135*Math.sin(u);P.push(Math.cos(t)*R,.8325-.35*d+.94*h,.169-.94*d-.35*h);B.push(6,9,20)}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=k+i*m+j,b=k+i*m+(j+1)%m,c=k+(i+1)%n*m+j,d=k+(i+1)%n*m+(j+1)%m;I.push(a,b,c,b,d,c)}}
    for(const[R,m]of[[[[-.030,.044],[-.026,.049],[-.011,.050]],9],[[[-.011,.053],[-.006,.053]],14],[[[-.006,.050],[.006,.050]],13],[[[.006,.051],[.018,.050],[.029,.040],[.034,.022]],9]])dik(R.map(([h,a])=>[h,a,.180]),m,21,{seg:16});
    {const ro=(u,v,a)=>[u*Math.cos(a)-v*Math.sin(a),u*Math.sin(a)+v*Math.cos(a)],[a1,a2,a3,a4,a5,a6]=OYUN,g=([x,y,z])=>{let t; // oyun kolu iki elin ortasında durur: dünyadaki yerinden sağ ele geri taşınır (pose sırasının tersi)
      [x,t]=ro(x,y-1.41,-a1);y=t+1.41;[y,t]=ro(y-1.41,z-.175,a2);y+=1.41;z=t+.175;[t,x]=ro(z-.232,x,-a4);z=t+.232;[x,t]=ro(x,y-1.155,-a3);y=t+1.155;[t,x]=ro(z-.24,x-.004,-a5);z=t+.24;x+=.004;[x,t]=ro(x-.004,y-.905,-a6);return[x+.004,t+.905,z]};
      kut(.318,.385,1.098,1.128,-.056,.056,13,22,g);for(const s of[-1,1]){kut(.268,.372,1.088,1.124,s<0?-.074:.040,s<0?-.040:.074,13,22,g);kut(.330,.344,1.126,1.138,s*.030-.007,s*.030+.007,5,22,g)}}
    loft([[.440,.085,.050,0,.246],[.455,.100,.060,0,.246],[.700,.104,.056,0,.246],[.712,.100,.052,0,.246]],6,12,23,{seg:4,pw:.45});for(const x of[-.050,.044])kut(x,x+.006,.706,.852,.211,.221,12,23);kut(-.050,.050,.848,.854,.211,.221,12,23)}
  // telefon: grup 25, yalnız telefona bakma duruşunda görünür
  if(!q){kut(-.029,.041,.762,.905,.2145,.2225,5,25);kut(-.026,.038,.766,.901,.2138,.2146,15,25)}
  // kalça, bacaklar
  loft([[.80,.108,.150],[.88,.128,.172],[.96,.126,.170],[1.02,.115,.160]],0,2);
  loft(T([[.52,.225,.235],[.62,.215,.228],[.80,.165,.200],[.95,.130,.176],[1.02,.116,.162]]),0,2,8);
  for(const s of[-1,1]){const b=s<0?7:9,z=s*.092;
    loft(T([[.475,.062,.062,0,z*1.06],[.56,.071,.072,0,z*1.05],[.70,.082,.082,0,z*1.03],[.84,.092,.086,0,z],[.93,.088,.078,0,z]]),b,2,0,{seg:q?6:12});
    loft(T([[.075,.064,.062,-.004,z*1.12],[.12,.066,.064,-.004,z*1.12],[.25,.062,.062,-.006,z*1.1],[.38,.064,.063,-.004,z*1.08],[.50,.064,.064,0,z*1.06],[.535,.044,.046,0,z*1.06]]),b+1,2,0,{seg:q?6:12});
    loft([[.0,.142,.052,.046,z*1.14],[.030,.148,.055,.046,z*1.14],[.062,.130,.053,.036,z*1.14],[.095,.086,.050,.006,z*1.13],[.125,.058,.046,-.010,z*1.12]],b+1,4,0,{seg:q?6:12,pw:.8})}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aB',new THREE.Float32BufferAttribute(B,3));g.setIndex(I);kaynak(P,omuz);g.computeVertexNormals();kaynak(P,omuz,g.attributes.normal.array);return g;
}
export const COMMON=`attribute vec3 aB; attribute vec4 aS,aC; uniform float uTime,uBeat; varying vec3 vP; varying vec4 vS; flat varying vec4 vCol; flat varying float vM;
 /* kadın bedeni: dar omuz ve bel, belirgin kalça, ince kol */
 /* aS.w kesri: 0 saça göre, .2 erkek, .4 kadın; üstüne .03, .06, .09: şapka ve çanta siyah, beyaz, kırmızı */
float eZ=0.; // kadında ön kol ve el bu kadar içeride
 void fem(inout vec3 p){int g=int(aS.z);float cn=fract(aS.w+.001);if(cn>.1?cn<.3:(g>>2&1)==0&&(g>>11&1)==0)return;float b=aB.x;if(b<1.5||b>6.5&&p.y>.92){float y=p.y,w=smoothstep(.94,1.10,y)*(1.-smoothstep(1.10,1.28,y));p.z*=mix(1.05,.91,smoothstep(.95,1.12,y))*(1.-.08*w);p.x*=1.-.07*w;p.x+=.018*smoothstep(1.20,1.27,y)*(1.-smoothstep(1.27,1.36,y))*step(.02,p.x);}else if(b>6.5){float w=smoothstep(.78,.92,p.y);p.z*=mix(1.,1.05,w);} else if(b>2.5&&b<6.5){float s=b<4.5?-1.:1.,o=p.z*s;if(b<4.5&&b>3.5||b>5.5){eZ=.0216;bool el=p.y<.912||aB.z>5.5;p.z=s*(el?o-eZ:.2184+(o-.24)*.80);}else p.z=s*(.212+(o-.232)*.80);}}
 /* kısa kollu: kol ağzı dirseğin üstünde biter, ten onun içinden başlar */
 void kisa(inout vec3 p){ if((int(aS.z)>>13&1)==1||aB.z>.5||aB.x<2.5||aB.x>6.5)return; float s=aB.x<4.5?-1.:1.,k=1.; if(aB.y<1.5&&aB.y>.5&&p.y<1.16){p.y=1.196;k=1.16;} else if(aB.y>6.5&&aB.y<7.5&&p.y>1.16){p.y=1.225;k=1.42;} p.x*=k;p.z=s*.231+(p.z-s*.231)*k; }
 /* saç: kişinin sayısına göre biçim. Kısa saç: kırpık, yana taranmış, kıvırcık, öne düşen. Uzun saçın boyu ve dalgası değişir */
 void sac(inout vec3 p,inout vec3 n){ if(aB.y<2.5||aB.y>3.5)return; float h=fract(aS.y*61.7),k=fract(aS.y*17.3)<.5?-1.:1.,on=smoothstep(-.03,.07,p.x),ust=smoothstep(1.665,1.76,p.y); int g=int(aB.z+.5);
  if((int(aS.z)&520)!=0){if(g!=2||p.y>1.60)return;}
  if(g==1){ if(h<.30){p.x=mix(p.x,p.x*.985,1.-ust);p.z*=mix(.985,1.,ust);p.y-=.008*ust;}
   else if(h<.58){float t=smoothstep(-.06,.06,p.z*k);p.y+=ust*(.003+.013*t);p.x+=ust*on*.016;p.z+=k*.010*ust*t;p.y-=(1.-ust)*on*.020*t;}
   else if(h<.78){float b=sin(p.x*71.+h*40.)*sin(p.y*83.+1.)*sin(p.z*67.+h*90.);p+=n*(.011+.011*b)*smoothstep(1.60,1.66,p.y);}
   else {p.x+=on*(1.-ust)*.010*smoothstep(1.655,1.685,p.y);p.y+=.006*ust;} }
  else if(g==2){ if(p.y<1.60&&p.x<-.02){float u=1.60-p.y;p.y=1.60-u*(h<.30?.42:h<.70?1.:1.28);if(fract(h*9.7)>.5){p.z+=.008*sin(p.y*58.);p.x-=.006*cos(p.y*58.);}} } }
 vec2 rt(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(v.x*c-v.y*s,v.x*s+v.y*c);}
 bool has(float g){return g<.5||g>23.5||(int(aS.z)>>int(g+.5)&1)==1;}
 void jz(inout vec3 p,inout vec3 n,vec3 o,float a){p-=o;p.xy=rt(p.xy,a);p+=o;n.xy=rt(n.xy,a);}
 void jx(inout vec3 p,inout vec3 n,vec3 o,float a){p-=o;p.yz=rt(p.yz,a);p+=o;n.yz=rt(n.yz,a);}
 void jy(inout vec3 p,inout vec3 n,vec3 o,float a){p-=o;p.zx=rt(p.zx,a);p+=o;n.zx=rt(n.zx,a);}
 /* yumuşak eklemler: açı eklemin çevresinde yüksekliğe göre dağılır, kumaş kırılmadan bükülür. Bacak, kalça ve üstün eteği aynı kuralı kullanır, birbirinin içinden çıkmaz.
    s: hangi bacak; iç dikişte (z=0) iki bacağın ortalaması alınır */
 void bacak(inout vec3 p,inout vec3 n,float s,vec2 L,vec2 R,float yl,float yr,vec2 bu){
  float y=p.y,m=.5*(1.-smoothstep(0.,.06,abs(p.z)))*smoothstep(.775,.835,y),f=smoothstep(-.07,.07,p.x);
  vec2 q=s<0.?mix(L,R,m):mix(R,L,m); float w=1.-smoothstep(mix(.80,.865,f),mix(1.0,.985,f),y);
  jz(p,n,vec3(0.,.505,0.),q.y*(1.-smoothstep(.435,.575,y)));
  jy(p,n,vec3(0.,0.,s*.092),s*(s<0.?bu.x:bu.y)*w*(1.-2.*m)); jz(p,n,vec3(0.,.915,0.),q.x*w); jx(p,n,vec3(0.,.915,s*.092),-s*(s<0.?yl:yr)*w*(1.-2.*m));}
 float bel(float y){return smoothstep(.93,1.07,y);}
 float dirsek(float y){return 1.-smoothstep(1.095,1.215,y);}
 attribute vec4 aK;
 void pose(inout vec3 p,inout vec3 n){ // aK: başın döneceği yön, ne kadar baktığı, tepki (artı el sallama, eksi alkış), irkilme
  float ctx=floor(aS.x/32.+.001),an=aS.x-ctx*32.,ph=aS.y,b=aB.x,env=1.,gy=0.; /*DONDUR*/
  if(ctx>2.5&&ph>=1.){ // sohbet: sırayla biri konuşur, ötekiler ona bakar; arada hep birlikte gülerler
   float g=floor(ph),i=mod(g,8.),m=floor(mod(g,64.)/8.),G=floor(g/64.),u=uTime/5.5+G*.377,sl=floor(u),f=u-sl,h=fract(sin(sl*12.9898+G*78.233)*43758.5453),k=min(floor(h*m),m-1.);ph-=g;
   env=smoothstep(0.,.09,f)*(1.-smoothstep(.91,1.,f)); float o=fract(ph*5.1+sl*.37);
   if(fract(h*7.3)>.74)an=27.;else if(abs(k-i)<.5)an=26.;else{gy=3.14159*mod(k-i+m,m)/m-1.5708;an=(int(aS.z)>>6&1)==1?(o>.55?1.:28.):o<.35?12.:28.;}}
  else if(ctx>.5){ // ortama göre döngü: herkes 8-15 sn'de bir başka harekete geçer, arada sakin duruşa iner (sıçrama olmaz)
   float u=uTime/(8.+7.*fract(ph*23.7))+ph*57.,sl=floor(u),f=u-sl,h=fract(sin(sl*12.9898+ph*78.233)*43758.5453); bool cup=(int(aS.z)>>6&1)==1;
   env=smoothstep(0.,.07,f)*(1.-smoothstep(.93,1.,f));
   if(ctx<1.5)an=h<.30?4.:h<.48?5.:h<.70?6.:h<.80?14.:0.;            // sahne önü: zıpla, eller, salın, el salla, dinlen
   else if(ctx<2.5)an=h<.24?6.:h<.32?5.:h<.62?0.:cup?1.:h<.80?12.:8.; // arkalar: çoğu durur, içer, telefona bakar
   else an=h<.45?0.:cup?1.:h<.75?12.:8.;}                              // sohbet
  if(aB.z>24.5&&aB.z<25.5&&(an<7.5||an>8.5)){p=vec3(0.,-9.,0.);return;}
  float t=uTime*(.8+.4*fract(ph*3.7))+ph*40.,bt=(uBeat+floor(ph*3.)*.0+(fract(ph*7.)-.5)*.16)*3.14159;
  float s1=sin(t*.7),s2=sin(t*1.13+2.),s3=sin(t*2.6+ph*9.),hb=.5-.5*cos(bt*2.),sb=sin(bt),big=.75+.5*fract(ph*5.3);
  // [gövde eğim, dön, yan] [baş eğim, dön] [omuz ileri, omuz yana, dirsek]x2 [kalça, diz]x2 [kök y, kök yan, kök dön]
  vec3 T=vec3(.02+.015*s1,.10*s2,.025*s1); vec2 H=vec2(.05*s3,.28*s2); vec3 AL=vec3(.06,.10,.25),AR=vec3(.06,.10,.25); vec2 LL=vec2(0.),LR=vec2(0.); vec3 RO=vec3(0.,.02*s1,0.);
  vec3 WL=vec3(0.),WR=vec3(0.); // ön kol içe, burulma, bilek
  vec3 T0=T,AL0=AL,AR0=AR,RO0=RO; vec2 H0=H;
  float talk=smoothstep(.1,.7,sin(t*.43+ph*20.));
  if(an<.5){float yn=fract(ph*6.13)<.5?-1.:1.;AL=fract(ph*8.9)<.35?vec3(-.05,.10,.9):vec3(.02+.02*s1,.05,.20);AR=mix(vec3(.03,.05,.24),vec3(.45+.15*s3,.14,1.35+.35*s3),talk);T.z+=.035*yn;RO.y+=.022*yn;H.y+=.06*yn;if(yn<0.)LR=vec2(.16,-.30);else LL=vec2(.16,-.30);}
  else if(an<1.5){float sip=smoothstep(.75,.95,sin(t*.31+ph*11.));AR=mix(vec3(.50,.10,1.35),vec3(1.05,.18,2.05),sip);AL=vec3(.1,.12,.35+.6*talk*(.6+.4*s3));LL=vec2(.05,-.10);}
  else if(an<3.5){RO.y=0.;RO.x=-.44;LL=vec2(1.42,-1.42);LR=vec2(1.42+.05*s1,-1.42);T.x=-.10+.10*talk;AL=vec3(.55,.08,.75);AR=vec3(.55+.3*talk,.10,.75+.5*talk*(.6+.4*s3));if(an>2.5){float sip=smoothstep(.7,.95,sin(t*.33+ph*11.));AR=mix(vec3(.75,.06,.85),vec3(1.05,.16,2.05),sip);}}
  else if(an<4.5){RO.x=-.055*hb*big;RO.y=.05*sb;RO.z=.16*sb;T=vec3(.10+.10*hb,-.22*sb,.05*sb);H=vec2(.12-.26*hb,.12*sb);AL=vec3(.55+.35*sb,.28,1.35+.4*hb);AR=vec3(.55-.35*sb,.28,1.35+.4*hb);LL=vec2(.26*hb*big+.12*max(0.,sb),-.52*hb*big-.3*max(0.,sb));LR=vec2(.26*hb*big+.12*max(0.,-sb),-.52*hb*big-.3*max(0.,-sb));}
  else if(an<5.5){float j=abs(sin(bt))*big;RO.x=.11*j-.05*(1.-j);T=vec3(-.04,.10*sb,.06*sb);H=vec2(.22,.1*sb);AL=vec3(2.65+.22*sb,.18,.35+.3*hb);AR=vec3(2.65-.22*sb,.18,.35+.3*hb);LL=vec2(.18*(1.-j),-.36*(1.-j));LR=LL;}
  else if(an<6.5){RO.x=-.03*hb;RO.y=.10*sb;RO.z=.30*sb;T=vec3(.03,.18*sb,-.14*sb);H=vec2(.05-.12*hb,-.2*sb);AL=vec3(.25,.35+.15*sb,1.0);AR=vec3(2.35+.4*hb,.22,.95-.7*hb);LL=vec2(.14*max(0.,sb),-.34*max(0.,sb));LR=vec2(.14*max(0.,-sb),-.34*max(0.,-sb));}
  else if(an<7.5){float up=step(.55,sin(uBeat*.0982+1.));RO.x=-.04*hb;T=vec3(-.16+.05*hb,.06*sb,0.);H=vec2(-.12-.18*hb,.18*s2);AL=vec3(.85+.06*s3,.12,.75);AR=mix(vec3(.85-.06*s3,.12,.75),vec3(2.7,.15,.25+.35*hb),up);LL=vec2(.1*hb,-.2*hb);LR=LL;}
  else if(an<8.5){H=vec2(-.42,.03*s1);AR=vec3(.44+.02*s1,-.06,1.75);WR=vec3(.78,-1.05,.60);AL=vec3(-.04,.13,.40);LR=vec2(.04,-.08);}
  else if(an<9.5){float w=uTime*11.+ph*6.,a=sin(w);RO.x=.05*abs(cos(w));T=vec3(-.18,.18*a,0.);H=vec2(.1,0.);AL=vec3(.65*a-.15,.10,1.25);AR=vec3(-.65*a-.15,.10,1.25);float kd=cos(w+.3);LL=vec2(-.62*a+.14,-.25-1.15*max(0.,-kd));LR=vec2(.62*a+.14,-.25-1.15*max(0.,kd));}
  else if(an<10.5){RO.x=-.44;RO.y=0.;LL=vec2(1.42,-1.25+.22*sin(t*1.7));LR=vec2(1.42,-1.25+.22*sin(t*1.7+2.));T.x=-.08+.06*s1;AL=vec3(-.35,.22,.25);AR=mix(vec3(-.35,.22,.25),vec3(.7,.12,1.5+.3*s3),talk);}
  else if(an<11.5){T=vec3(-.14,.12*s2,0.);H=vec2(-.18+.12*s1,.2*s2);AL=vec3(.75+.18*s3,.10,.95+.2*s2);AR=vec3(.80-.20*s3,.10,.95-.2*s3);}
  else if(an<12.5){AL=vec3(.42,-.05,1.75);AR=vec3(.42,-.05,1.65);LL=vec2(.06,-.12);H.y*=1.2;}
  else if(an<13.5){float y1=fract(ph*13.7),y2=fract(ph*9.1),w=uTime*(5.8+1.7*y1)+ph*6.,a=sin(w),A=.34+.08*y2,kl=.16+.34*fract(ph*5.9);RO.x=.016*abs(cos(w))-.012;RO.y=(.008+.012*y2)*a;T=vec3(-.02-.05*y1,(.05+.09*y2)*a,.02*a);H=vec2(.03-.08*step(.8,y2),.12*s1);AL=vec3(kl*a,.08,.28+.12*a);AR=vec3(-kl*a,.08,.28-.12*a);if(fract(ph*3.3)>.72)AL=vec3(-.12+.05*a,.12,.66);LL=vec2(-A*a+.10,-.26-.24*cos(w));LR=vec2(A*a+.10,-.26+.24*cos(w));}
  else if(an<14.5){float a=sin(uTime*8.);T=vec3(.03,.05*a,.03);H=vec2(.05,.05*a);AR=vec3(2.35,.30+.12*a,.65+.40*a);AL=vec3(-.05,.14,.5);LR=vec2(.05,-.10);}
  else if(an>15.5&&an<16.5){AL=AR=vec3(.27,-.04,1.06);WL=WR=vec3(.41,.04,.45);H=vec2(-.10+.04*s1,.05*s2);LR=vec2(.05,-.10);}
  else if(an>16.5&&an<17.5){ // sahne koreografisi: herkes aynı sayıda; mr: aynadaki kopya
   float mr=ph>=1.?-1.:1.,c8=mod(uBeat,16.),k=smoothstep(7.6,8.,c8)-smoothstep(15.6,16.,c8),q=mr*sin(uBeat*3.14159),r=mr*sin(uBeat*1.5708),h2=.5-.5*cos(uBeat*6.28318);
   RO.x=-.05*h2;RO.y=.09*q;RO.z=mix(.25*r,-.55*r,k);T=vec3(.04-.10*h2,.22*r,.10*q);H=vec2(.10,.25*r);
   AL=mix(vec3(1.35+.9*max(0.,r),1.05-.4*max(0.,r),.35),vec3(2.5+.35*q,.35+.3*r,.35),k);AR=mix(vec3(1.35+.9*max(0.,-r),1.05-.4*max(0.,-r),.35),vec3(2.5-.35*q,.35-.3*r,.35),k);
   LL=vec2(.10+.42*max(0.,q),-.22-.75*max(0.,q));LR=vec2(.10+.42*max(0.,-q),-.22-.75*max(0.,-q));}
  else if(an>17.5&&an<18.5){float mr=ph>=1.?-1.:1.,q=mr*sin(uBeat*3.14159),r=mr*sin(uBeat*1.5708),h2=.5-.5*cos(uBeat*6.28318);RO.x=-.12-.05*h2;RO.y=.12*r;RO.z=.35*r;T=vec3(-.22-.08*h2,.35*r,.08*q);H=vec2(-.05+.18*h2,-.3*r);AL=vec3(.7+.8*r,.55,1.4-.5*q);AR=vec3(.7-.8*r,.55,1.4+.5*q);LL=vec2(.50+.2*q,-.85-.25*q);LR=vec2(.50-.2*q,-.85+.25*q);}
  else if(an>18.5&&an<19.5){RO.x=-.30;T=vec3(-1.02,0.,0.);H=vec2(.80,.1*s2);AL=vec3(1.0,.2,1.0);AR=vec3(1.02,.02,.05);LL=vec2(.95,-1.45);LR=vec2(1.05,-1.30);}
  else if(an>19.5&&an<20.5){float w=fract(uTime*.22+ph),f=smoothstep(.55,.66,w)-smoothstep(.75,.95,w);T=vec3(-.04-.22*f,mix(-.45,.45,f),0.);AR=mix(vec3(1.5,1.1,1.9),vec3(1.7,.1,.25),f);AL=mix(vec3(1.35,.2,.3),vec3(-.2,.3,.9),f);LL=vec2(.28,-.20);LR=vec2(-.22,-.12);}
  else if(an>20.5&&an<21.5){AR=vec3(1.45+.30*s3,.15+.2*s2,.35+.2*s1);AL=vec3(-.05,.14,.9);T.x=-.05;}
  else if(an>22.5&&an<23.5){RO.x=-.44;RO.y=0.;RO.z=0.;T=vec3(-.20+.02*s3,.03*s1,0.);H=vec2(.16,.10*s2);AL=vec3(1.18,.14,.20);AR=AL;LL=vec2(1.12,-1.48);LR=LL;}
  else if(an>25.5&&an<26.5){float a=sin(t*2.3),c=sin(t*3.1+1.),d=sin(t*.9);H=vec2(.04*c,.42*d);T.y=.14*d;AR=vec3(.48+.22*a,.14,1.38+.30*c);AL=mix(AL,vec3(.38-.20*c,.14,1.25+.28*a),step(.4,fract(ph*4.3)));WR=vec3(-.22,.3,0.);LR=vec2(.05,-.10);}
  else if(an>26.5&&an<27.5){float q=sin(uTime*13.+ph*9.),e=step(.5,fract(ph*4.));T=vec3(mix(.07,-.20,e)+.018*q,.10*s1,0.);H=vec2(mix(.16,-.04,e)+.045*q,.25*s2);RO.x=.007*q;AR=mix(vec3(.30,-.10,1.45),AR,step(.6,fract(ph*8.)));LL=vec2(.06,-.12);}
  else if(an>27.5&&an<28.5){H.x=-.03+.075*sin(t*5.)*smoothstep(.1,.5,sin(t*.8+ph*7.));AR=fract(ph*6.7)<.4?vec3(-.10,.12,.62):vec3(.05,.10,.28);LL=vec2(.05,-.10);}
  else if(an>28.5){float k=fract(ph),kos=step(1.,ph),a=0.;RO=vec3(0.);T=vec3(0.);H=vec2(0.); // spor (rakip): şut, top sürme, savunma. k evre, ph>=1 koşuyor
   if(an<29.5){float u=smoothstep(.12,.9,k);a=.55*(1.-smoothstep(.05,.45,k));T.x=-.16*(1.-u);H.x=.14;AR=mix(vec3(.70,-.02,1.80),vec3(2.70,.02,.20),u);AL=mix(vec3(.70,-.02,1.80),vec3(2.42,.08,.62),u);LL=LR=vec2(a,-2.*a);}
   else{bool sr=an<30.5;float w=uTime*(sr?11.:15.),q=sin(w)*kos*(sr?1.:.34),c=cos(w)*kos*(sr?.5:.12);a=mix(sr?.34:.52,.12,sr?kos:0.);float e=sr?.35*kos:0.;LL=vec2(a-.72*q,-2.*a-e-c);LR=vec2(a+.72*q,-2.*a-e+c);
    if(sr){float u=abs(k-.5)*2.;T=vec3(-.24,.10*q,0.);H.x=.16;AR=vec3(.42,.10,.42+.72*u);AL=vec3(.35,.38,1.15);}else{T=vec3(-.26,0.,0.);H.x=.20;AL=AR=vec3(.95,.95,.75);}}
   RO.x=-.83*(1.-cos(a));}
  else if(an>24.5){H=vec2(.03,-.10+.04*s1);T.y=.10;AR=vec3(1.38,.20,.22);WR=vec3(.15,-.4,0.);AL=vec3(.75+.05*s3,.30,2.05);LR=vec2(.05,-.10);} // özçekim: sağ kol kamerada
  else if(an>23.5){float v=fract(ph*5.7);RO.x=-.815;RO.y=0.;RO.z=0.;if(v<.38){LL=vec2(2.18,-1.58);LR=vec2(2.12+.04*s1,-1.50);T.x=-.12+.08*talk;AL=vec3(.85,-.02,.75);AR=mix(vec3(.85,-.02,.75),vec3(.9,.25,1.5+.3*s3),talk);}else if(v<.72){LL=vec2(1.52,-.06);LR=vec2(2.10,-1.46);T=vec3(.26+.03*s1,.10*s2,0.);H=vec2(-.10,.30*s2);AL=vec3(-.78,.22,.06);AR=mix(vec3(-.74,.22,.06),vec3(.75,.15,1.7),smoothstep(.6,.9,sin(t*.37+ph*9.)));}else{LL=vec2(1.55,-.10);LR=vec2(1.52,-.05);T=vec3(.34,.08*s2,0.);H=vec2(-.18,.25*s2);AL=vec3(-.90,.24,.04);AR=AL;}}
  else if(an>21.5){AL=vec3(.02,.14,.12);AR=AL;H=vec2(.12,.2*s2);}
  else {T=vec3(-.10,0.,0.);AL=vec3(.7,.55,.9);AR=vec3(.5,.55,.9);LL=vec2(.75,-1.05);LR=vec2(-.15,-.60);}
  if(env<1.){T=mix(T0,T,env);AL=mix(AL0,AL,env);AR=mix(AR0,AR,env);RO=mix(RO0,RO,env);H=mix(H0,H,env);LL*=env;LR*=env;WR*=env;WL*=env;}
  if(gy!=0.){H.y=mix(H.y,clamp(gy*.72,-1.05,1.05),env);T.y+=.22*gy*env;}
  if(aK.y>0.){H=mix(H,vec2(.03,.76*aK.x),aK.y);T.y=mix(T.y,.24*aK.x,aK.y);}
  if(aK.z!=0.||aK.w>0.){bool dolu=(int(aS.z)&12451904)!=0; float w=abs(aK.z); // eli doluysa öteki elini kullanır
   if(aK.z>0.){float a=sin(uTime*8.+ph*9.); vec3 W=vec3(2.35,.30+.12*a,.65+.40*a);if(dolu)AL=mix(AL,W,w);else{AR=mix(AR,W,w);WR*=1.-w;}}
   else if(w>0.&&!dolu){float a=.62+.17*sin(uTime*24.+ph*9.);AL=mix(AL,vec3(.55,-.02,1.35),w);AR=mix(AR,vec3(.55,-.02,1.35),w);WL=WR=mix(WR,vec3(a,0.,0.),w);if(an>11.5&&an<12.5)an=0.;}
   float r=aK.w; if(r>0.){T.x+=.12*r;H.x-=.10*r;AL=mix(AL,vec3(.75,.42,1.75),r);if(!dolu)AR=mix(AR,vec3(.75,.42,1.75),r);if(RO.x>-.2){RO.x-=.045*r;LL+=vec2(.30,-.60)*r;LR+=vec2(.30,-.60)*r;}}}
  // elde bir şey varken sağ kol: dik tutar, arada ağza götürür; parmaklar gr yarıçapında kapanır
  int fi=int(aS.z); bool cu=(fi&131136)!=0,fo=(fi&3932160)!=0; float gr=0.,gl=0.;
  if(cu||fo){gr=cu?.042:(fi>>20&1)==1?.022:(fi>>21&1)==1?.058:.046;
   if(an<6.5||an>8.5&&an<10.5||an>12.5&&an<15.5||an>25.5){float s=0.; if(an>.5&&an<1.5||an>2.5&&an<3.5)s=smoothstep(.75,.95,sin(t*.31+ph*11.))*env;
    if(an>13.5&&an<14.5)AL=AR; float oy=an>3.5&&an<6.5?.10*hb:an>8.5&&an<9.5||an>12.5&&an<13.5?.05*sin(uTime*(an<10.?22.:11.6+3.4*fract(ph*13.7))):.02*s3;
    AR=mix(vec3(.08,.07,1.44+oy),cu?vec3(1.33,-.12,1.94):vec3(1.32,-.12,1.71),s);WR=mix(vec3(.30,-.09,.07-oy),cu?vec3(.68,-.34,-.60):vec3(.71,-1.31,-.42),s);H=mix(H,vec2(cu?.10:-.12,0.),s);}}
  else if((fi>>23&1)==1)gr=.022; if(an>7.5&&an<8.5)gr=.125*step(.5,env); if((fi>>22&1)==1&&an>15.5&&an<16.5)gr=gl=.040;
  if(b>3.5&&b<4.5||b>5.5&&b<6.5){float sd=b<4.5?-1.:1.,R=b<4.5?gl:gr,ez=.238-eZ; vec3 w=b<4.5?WL:WR; bool es=aB.z>5.5&&aB.z<25.5; float y0=p.y;
   if(R>0.){ if(aB.z>26.5){float a=min((.850-p.y)/R,2.7),o=p.z*sd-ez; if(a>0.){p.y=.850-(R+o)*sin(a);p.z=sd*(ez-R+(R+o)*cos(a));n.yz=rt(n.yz,sd*a);}}
    else if(aB.z>25.5){float a=R>.1?.35:1.30;jx(p,n,vec3(0.,.888,sd*(ez-.002)),sd*a);if(R<.1){p.y+=min(R-.042,.008);p.x-=.018;}} }
   if(dot(w,w)>0.){jz(p,n,vec3(.004,.905,0.),w.z*(es?1.:1.-smoothstep(.900,.945,y0)));jy(p,n,vec3(.004,0.,sd*(.24-eZ)),sd*w.y*(es?1.:1.-smoothstep(.92,1.13,y0)));}}
  if(b>2.5&&b<6.5){float sd=b<4.5?-1.:1.; vec3 q=sd<0.?AL:AR; float up=mod(b-3.,2.)>.5&&aB.z>5.5?1.:dirsek(p.y);
   if(up>0.){jz(p,n,vec3(0.,1.155,sd*.232),q.z*up);jy(p,n,vec3(0.,1.155,sd*.232),sd*up*((sd<0.?WL.x:WR.x)+(an>11.5&&an<12.5?1.15:0.)));}
   jx(p,n,vec3(0.,1.41,sd*.175),-sd*q.y);jz(p,n,vec3(0.,1.41,sd*.175),q.x);}
  if(b>1.5&&b<2.5){jy(p,n,vec3(0.,1.5,0.),H.y);jz(p,n,vec3(0.,1.52,0.),H.x);}
  bool kum=b<1.5&&(aB.z<.5||aB.z>11.5&&aB.z<12.5),etk=aB.z>7.5&&aB.z<8.5; float y1=p.y; if(kum&&y1<1.)bacak(p,n,p.z<0.?-1.:1.,LL,LR,0.,0.,vec2(0.));
  if(b<6.5){float t=kum||etk?bel(y1):1.; if(t>0.){jx(p,n,vec3(0.,1.,0.),T.z*t);jy(p,n,vec3(0.),T.y*t);jz(p,n,vec3(0.,.98,0.),T.x*t);}}
  if(b>6.5){float sd=b<8.5?-1.:1.; if(an>28.5&&p.y<.14)jz(p,n,vec3(0.,.09,sd*.1),-(sd<0.?LL.x+LL.y:LR.x+LR.y)*.92); bacak(p,n,sd,LL,LR,0.,0.,vec2(0.));
   if(an>1.5&&an<3.5||an>9.5&&an<10.5||an>23.5&&an<24.5)jy(p,n,vec3(0.,.9,0.),-sd*.10); if(an>22.5&&an<23.5)jx(p,n,vec3(0.,.915,sd*.092),-sd*.34);
   if(b<8.5&&an>3.5&&an<6.5||b>8.5&&an>3.5&&an<6.5)p.z-=RO.y*clamp((.9-p.y)/.9,0.,1.);}
  bool et=aB.z>7.5&&aB.z<8.5||aB.z>23.5&&aB.z<24.5; if(et){float k=clamp((.95-p.y)/.45,0.,1.),a=mix(LL.x,LR.x,smoothstep(-.10,.10,p.z)); if(abs(a)<1.)p.x+=k*(.45*sin(a)+sign(p.x)*.05*abs(a));} /* adımda etek bacakla gider */
  if(et&&(an>1.5&&an<3.5||an>9.5&&an<10.5)){float k=clamp((.95-p.y)/.45,0.,1.);p.x+=k*.42;p.y=mix(p.y,.93+n.y*.05,k*.75);}
  jy(p,n,vec3(0.),RO.z);p.y+=RO.x;p.z+=RO.y; if(an>21.5&&an<22.5){p.xy=rt(p.xy,1.5708);n.xy=rt(n.xy,1.5708);p.x+=.86;p.y+=.13;}
 }`;
/** eldeki yiyeceklerin renkleri (hero.js de kullanır) */
export const YEMEK=`if(mt>8.5){float nz=texture2D(tNoise,vP.xz*19.+vP.y*23.).b;c=mt<9.5?mix(vec3(.42,.19,.055),vec3(.62,.36,.13),nz)*(1.+.5*step(.86,nz)):mt<10.5?mix(vec3(.55,.05,.02),vec3(.80,.48,.10),step(.42,nz)):mt<11.5?(abs(vP.x-.007)<.022?vec3(.72,.05,.05):abs(vP.x-.007)<.046?vec3(.02,.08,.38):vec3(.62,.64,.68)):mt<12.5?vec3(.78,.76,.70)*(.8+.3*nz):mt<13.5?vec3(.03,.032,.04):mt<14.5?vec3(.12,.34,.07):mix(vec3(.10,.24,.62),vec3(.62,.72,.85),step(.5,fract((vP.y-.762)*36.))*step(-.018,vP.x)*step(vP.x,.030));gRo=mt>10.5&&mt<11.5||mt>14.5?.25:.6;}`;
export const unpack=`vec3 up3(float f){vec3 c=floor(mod(vec3(f/65536.,f/256.,f),256.))/255.;return c*c*(c*.305306+.682171)+c*.012523;}`;
// takılmayan parça (şapka, çanta...) için duruş hiç hesaplanmaz
export const BODY=`vec3 pP=position,pN=PN; if(has(aB.z)){kisa(pP); fem(pP); sac(pP,pN); pose(pP,pN);}else pP=vec3(0.,-9.,0.);`;
function material(){
  return patch(new THREE.MeshStandardMaterial({roughness:.85}),{key:'person',
    v:[['#include <common>','#include <common>\n'+COMMON],
       ['#include <beginnormal_vertex>',BODY.replace('PN','normal')+'\nvec3 objectNormal=pN; vP=position; vS=aS; vS.y=fract(aS.y); vCol=aC; vM=aB.y+aB.x*16.;'],['#include <begin_vertex>','vec3 transformed=pP;']],
    f:[['#include <common>','#include <common>\nvarying vec3 vP; varying vec4 vS; flat varying vec4 vCol; flat varying float vM; uniform sampler2D tNoise; uniform float uBeat,uLit; float gRo,gSac=0.,gKat=0.; vec2 kv2=vec2(0.); '+unpack],
     ['#include <map_fragment>',`float bone=floor(vM/16.+.01),mt=vM-bone*16.; int fl=int(vS.z+.5); float sd=vS.y;
      vec3 top=up3(vCol.x),bot=up3(vCol.y),hair=up3(vCol.z),skin=up3(vCol.w),c; gRo=.86;
      float w=texture2D(tNoise,vP.xy*3.1+vP.z*2.3+sd).r,w2=texture2D(tNoise,vP.zy*vec2(6.,2.2)+sd*3.).g;
      bool sl=(fl>>13&1)==1; if(mt>6.5&&mt<7.5) mt=sl?1.:0.;
      ${YEMEK}
      else if(mt<.5){c=skin;gRo=.55; if(bone>1.5&&bone<2.5&&vP.x>.03){ vec2 f=vec2(abs(vP.z),vP.y); float cn=fract(vS.w+.001),eye=1.-smoothstep(.0075,.0105,length((f-vec2(.032,1.660))*vec2(.72,1.3))); float iris=1.-smoothstep(.0052,.0068,length(f-vec2(.0315,1.6605)));
         float brow=(1.-smoothstep(.0028,.0050,abs(f.y-1.684+(f.x-.03)*.05+max(0.,f.x-.040)*.35)))*step(.014,f.x)*step(f.x,.052); float mo=(1.-smoothstep(.003,.0062,abs(f.y-1.587-f.x*.12)))*step(f.x,.024);
         float kp=(1.-smoothstep(.0010,.0030,abs(f.y-1.6655+pow((f.x-.032)*7.5,2.))))*step(abs(f.x-.032),.0145);c*=1.-.16*smoothstep(.022,.006,length((f-vec2(.032,1.664))*vec2(.8,1.2)));c=mix(c,skin*vec3(1.05,.72,.66),.22*smoothstep(.026,.006,length(f-vec2(.045,1.622))));c=mix(c,vec3(.66,.61,.56),eye);c=mix(c,vec3(.03,.018,.01),iris);c=mix(c,vec3(.035,.022,.018),kp*.9);c=mix(c,hair*.6,brow*.85);c=mix(c,skin*vec3(.62,.32,.30),mo*.9);c*=1.-.18*smoothstep(.02,.0,f.x)*smoothstep(1.612,1.604,f.y)*step(1.592,f.y);
         float bd=step(.72,fract(sd*17.))*(cn>.1?step(cn,.3):step(float(fl>>2&1),.5)*step(float(fl>>11&1),.5)); c=mix(c,hair*.8,bd*.72*smoothstep(1.605,1.585,f.y+f.x*-.35)*step(.5,1.-mo)); } }
      else if(mt<1.5){c=top; if((fl>>15&1)==1&&bone<6.5) c=mix(c,vec3(.8,.79,.75),step(.5,fract(vP.y*11.)));
        if((fl>>14&1)==1&&bone<1.5&&vP.x>.02){vec2 q=vec2(vP.z,vP.y-1.26)/vec2(.085,.062); float k=fract(sd*29.); float m=k<.33?step(length(q),1.)*step(.55,length(q)):k<.66?step(abs(q.y),.42)*step(abs(q.x),1.1)*step(.28,fract(q.x*2.6+q.y*.4)):step(abs(q.x)+abs(q.y),1.)*step(.3,abs(q.x+q.y)); vec3 pc=dot(top,vec3(.33))>.25?vec3(.02):vec3(.85); if(fract(sd*51.)>.6)pc=vec3(.75,.05,.04); c=mix(c,pc,m);}
        if((fl>>14&1)==1&&bone<1.5&&vP.x<-.02){vec2 q=vec2(vP.z,vP.y-1.24)/vec2(.12,.12); c=mix(c,dot(top,vec3(.33))>.25?vec3(.02):vec3(.85),step(abs(q.y),.8)*step(abs(q.x),1.)*step(.52,fract(q.y*2.5))*step(.22,fract(q.x*3.7+floor(q.y*2.5)*.37)));}
        if((fl>>16&1)==1&&bone<1.5&&vP.x>0.){float y=1.415-.9*vP.z*vP.z*-6.-.085; float ch=1.-smoothstep(.0035,.006,abs(vP.y-(1.335+7.5*vP.z*vP.z)));ch*=step(abs(vP.z),.095);c=mix(c,vec3(.75,.52,.14),ch);gRo=mix(gRo,.3,ch);}
        if((fl>>12&1)==1){c*=.72+.42*smoothstep(.0,.35,abs(fract(vP.y*9.2)-.5)*2.);gRo=.5;}
        c*=.70+.30*smoothstep(.2,.7,w)+.12*(w2-.5);}
      else if(mt<2.5){c=bot*(.74+.34*w)*(.9+.2*w2); if(abs(vP.z)>.155&&fract(sd*13.)>.7&&bone>6.5)c=mix(c,vec3(.8),.8*step(abs(fract((abs(vP.z))*60.)-.5),.25));}
      else if(mt<3.5){float a=atan(vP.z,vP.x+.05),h=fract(sd*61.7),k=fract(sd*17.3)<.5?-1.:1.,az=abs(vP.z);bool ks=(fl>>1&1)==1,kv=ks&&h>.58&&h<.78;
       gSac=kv?texture2D(tNoise,vP.xy*vec2(5.3,6.1)+vP.z*vec2(4.7,-3.9)).g-.5:texture2D(tNoise,vec2(a*2.9,vP.y*1.6)).g-.5;
       c=hair*(1.+1.5*gSac)*mix(.62,1.12,smoothstep(1.62,1.77,vP.y)); gRo=.62; if(ks&&h<.30)c=mix(c,skin*.55,.62*smoothstep(1.695,1.625,vP.y));
       if((fl>>3&1)==0&&vP.x>.02){ // alın çizgisi boyanır: çizginin altı ten
        float cz=!ks?((fl>>11&1)==1?1.738-3.2*vP.z*vP.z:h>.70?1.696:1.746-1.02*abs(vP.z-k*.016)):h<.30?1.727-2.*vP.z*vP.z:h<.58?1.728+k*.20*vP.z-2.6*vP.z*vP.z:kv?1.722-3.*vP.z*vP.z:1.703+k*.10*vP.z; if(ks)cz-=.075*smoothstep(.040,.068,az);
        float al=(1.-smoothstep(-.004,.003,vP.y-cz-gSac*(kv?.030:.020)))*smoothstep(.02,.045,vP.x)*(1.-smoothstep(.066,.074,az)); c=mix(c,skin*mix(.72,1.,smoothstep(0.,.022,cz-vP.y)),al); gSac*=1.-al; gRo=mix(gRo,.55,al);}}
      else if(mt<4.5){float wh=step(.45,fract(sd*23.));c=mix(vec3(.02),vec3(.72,.71,.68),wh); if(vP.y>.05&&fract(sd*37.)>.55)c=mix(c,fract(sd*41.)>.5?vec3(.55,.03,.03):vec3(.03,.12,.35),step(.45,fract(vP.x*9.)));if(vP.y<.028)c=vec3(.74);gRo=.6;}
      else if(mt<5.5){c=vec3(.012);gRo=.25;} else if(mt<6.5){c=vec3(.78,.77,.73);if(abs(vP.x-.008)<.022)c=vec3(.02,.20,.12);gRo=.5;} else {float cz=fract(vS.w+.001),bc=cz>.1?(floor((cz-(cz>.35?.4:.2))/.03+.4)-1.)*.4+.1:fract(sd*19.);c=bc<.4?vec3(.015):bc<.6?vec3(.7):cz>.1?vec3(.55,.03,.03):bot.gbr*.8+.02;}
      bool yakin=fwidth(vP.y)+fwidth(vP.x)<.016; // kumaş kıvrımı yalnız yakından seçilir
      // yakın temas gölgesi: çene altı, koltuk altı, bacak arası, kazak eteğinin altı
      if(mt<9.){float z=abs(vP.z),y=vP.y,g=1.; if(bone>1.5&&bone<2.5){if(mt<.5)g=mix(.58,1.,smoothstep(1.515,1.572,y+vP.x*.10));} else if(bone<1.5)g=mt<2.5&&mt>1.5?1.:1.-.26*smoothstep(.125,.185,z)*smoothstep(1.40,1.30,y)*smoothstep(.92,1.08,y);
       else if(bone<6.5)g=1.-.24*smoothstep(.235,.185,z)*smoothstep(1.385,1.29,y); else g=(1.-.34*smoothstep(.055,.015,z)*smoothstep(.45,.80,y))*(1.-.30*smoothstep(.80,.88,y)); c*=g; if(mt>.5&&mt<2.5){vec2 u=vec2(z*1.3+vP.x*.9,y*1.1)+sd*7.;if(yakin){gKat=1.;kv2=vec2(textureLod(tNoise,u,3.).r,textureLod(tNoise,u.yx*1.4,3.).g)-.5;}}}
      diffuseColor.rgb=c;`],
     ['#include <roughnessmap_fragment>','float roughnessFactor=gRo;'],
     ['#include <normal_fragment_maps>','#include <normal_fragment_maps>\n if(gKat>0.)normal=normalize(normal+vec3(kv2,0.)*.32); else if(gSac!=0.)normal=normalize(normal+vec3(gSac,gSac*.4,0.)*.9);'],
     ['#include <emissivemap_fragment>','if(vS.w>1.5) totalEmissiveRadiance+=diffuseColor.rgb*mix(.10,.62,uLit); else if(vS.w>.5){float bb=floor(uBeat/4.); vec3 lc=clamp(abs(fract(bb*.13+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.); totalEmissiveRadiance+=diffuseColor.rgb*mix(lc,vec3(1.),.25)*(.4+1.4*exp(-fract(uBeat)*3.))*mix(.05,.55,uLit);}']]});
}
export const depth=(ortak=COMMON,ek={},ad='personD')=>{const m=new THREE.MeshDepthMaterial();m.onBeforeCompile=s=>{for(const k in U)s.uniforms[k]=U[k];Object.assign(s.uniforms,ek);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+ortak).replace('#include <begin_vertex>',BODY.replace('PN','vec3(0.,1.,0.)')+'\nvec3 transformed=pP; vP=position; vS=aS; vCol=aC; vM=0.;')};m.customProgramCacheKey=()=>ad;return m};
const hex=h=>((h>>16)*65536+((h>>8&255)*256)+(h&255));
const SKIN=[0xf0c8a4,0xe5b48d,0xd9a47c,0xf3d2b4,0xc98f66,0xe9bd98,0xb67a52],HAIR=[0x1a120d,0x2b1b12,0x3d2717,0x0f0d0c,0x5a3a20,0x8a5f33,0xb08a52,0x241913];
const TOPS=[0x111214,0xe9e7e1,0x2c2f36,0x8c8f94,0x3a4a34,0x6b1d22,0x1c2f55,0xb9a98c,0x7a5c43,0xd8c9ad,0x47515e,0xa7b6c4,0x5b3b63,0xc7682b],BOTS=[0x15161a,0x2a3546,0x3d5170,0x6c86a6,0x4a4538,0x8f8468,0x23252a,0xc9c2b3,0x34392d];
const FTOP=[0xf4f1ea,0xd98fa6,0xb79ad6,0x9c1f3d,0x1f7f78,0xe3c46a,0x7fb0d8,0x0e0e10,0xe06a4c,0xcfe0c4];
const DTOP=[0x0c0c0e,0xf1efe9,0x101113,0x3b2a5c,0x9fd62e,0xe8462b,0x1a1b1f,0xcbbd9f,0x2e4b3c,0x7f8b99,0x5c0f16,0x224f8f],DBOT=[0x111113,0x2b2c30,0x6e6a58,0x3a3f33,0x9aa3ad,0xcfc8b8,0x1f2b3f];

/** kimin gelip gideceği saate bağlı yerler (saat.js YOGUN): oda adı -> yer */
const ODA={dine:'yemek',mcd:'lokanta',pizza:'lokanta',subway:'lokanta',piazza:'lokanta',ak:'lokanta',kopuklu:'lokanta',sbux:'kahve',kev:'kahve',fens:'ders',fass:'ders',fassic:'ders',fman:'ders',fman1:'ders',fmanb:'ders',fmanust:'ders',ic:'kutuphane',b2:'yurt',sport:'spor'};
/** açık havada [x, y, yarıçap, yer]; yeri boş olanlar etkinlik ve görevli, saate bakmaz. Hiçbirine girmeyen "meydan" sayılır */
const ACIK=[[-72,-26,130],[-354,103,75],[12,350,130],[-292,376,42],[-487,351,40],[73,-9,22],[-286,137,60],[-300,-360,70],[5,-345,50],[65,180,45],[-380,-222,40],[-367,-177,30],[-275,387,30],[359,9,30],[-238,344,60],
  [158,-14,22,'kahve'],[31,-143,30,'kahve'],[-282,357,40,'kahve'],[148,-37,16,'kahve'],[78,25,14,'kahve'],[-91.8,-124.2,14,'kahve'],[1946,-1248,60,'lokanta'],[12,-2944,60,'lokanta'],[-320,240,40,'spor']];
const genis=w=>Math.min(w,7)**1.3;
/** kavşakta sıradaki nokta: geniş yol daha çok seçilir */
const sec=S=>{let t=0;for(const q of S)t+=genis(q.w);t*=Math.random();for(const q of S)if((t-=genis(q.w))<=0)return q;return S[0]};
// kalabalıkta ayrıntı basamaklarının uzaklığı (m², Dengeli): festival ve parti, Gösteri Merkezi. Salona güneş girmediği için orada gölge de çizilmez
const PARTI=[36,144,576,2000],SALON=[25,64,225,625];
export class Crowd{
  constructor(scene,ground){this.g=ground;this.s=scene;this.L=[];this.r=rng(404);this.bal=0;this.Yr=[];this.ilg=new Set()}
  /** x,y kuzey; a bakış yönü; o: {an, h (sabit kot), up (kot farkı), drip, fixed, flags, top, bot} */
  add(x,y,a,o={}){const r=this.r,rf=r(),fem=o.fem??(o.no&FL.LONG||(o.flags||0)&FL.SHORT?false:rf<.5-this.bal*.25),drip=o.drip,pk=l=>l[r()*l.length|0];let f=0;if(o.fem===undefined&&!(o.no&FL.LONG))this.bal+=fem?1:-1; // yan yana duranlarda da denge korunur
    f|=fem?(r()<.78?FL.LONG:FL.BUN):FL.SHORT;if(r()<(fem?(drip?.14:.05):drip?.45:.15)){f|=FL.CAP;if(f&FL.BUN)f=f&~FL.BUN|FL.LONG}if(r()<(drip?(fem?.38:.6):.12))f|=FL.GLASS;const warm=r();if(warm<(drip?(fem?.10:.22):.10))f|=FL.PUFF|FL.SLEEVE;else if(warm<(drip?(fem?.30:.62):fem?.26:.42))f|=FL.HOOD|FL.SLEEVE;else if(warm<.72)f|=FL.SLEEVE;
    if(r()<(drip?.75:.32))f|=FL.PRINT;else if(r()<.10)f|=FL.STRIPE;if(drip&&r()<.6)f|=FL.CHAIN;if(r()<(drip?.4:.14))f|=FL.BAG;else if(!drip&&!o.party&&r()<.14)f|=FL.PACK;if(fem&&!drip&&r()<.22)f|=FL.SKIRT;
    const an=o.an??A.IDLE;if(an===A.DRINK||an===A.SITCUP||o.cup)f|=FL.CUP;if(an===A.DJ)f|=FL.PHONES;f|=o.flags||0;f&=~(o.no||0);
    const y0=o.h??this.g.surface(x,-y,0,{}).y+(o.up||0),sc=(fem?.945:1.015)*(.965+.07*r()),p={hx:x,hz:-y,x,z:-y,y:y0,a,an,ph:r(),f,sc,w:(fem?.93:1.02)*(.96+.1*r()),lit:o.lit?1:0,room:o.room,tag:o.tag,deep:o.deep,fix:!!o.fixed,h:o.h,up:o.up||0,ca:a,run:0,an0:an,ctx:o.loop??(o.party&&!o.fixed?[A.BOUNCE,A.HANDS,A.SWAY,A.DANCE].includes(an)?1:[A.IDLE,A.DRINK,A.CROSS,A.PHONE].includes(an)?2:0:0),
      c:[hex(o.top??pk(fem&&r()<.5?FTOP:drip?DTOP:TOPS)),hex(o.bot??pk(drip?DBOT:BOTS)),hex(pk(HAIR)),hex(pk(SKIN))]};if(o.party)p.par=1;if(!o.seyrek||!this.eksik())this.L.push(p);return p}
  /** seyrek kalabalık: on kişiden üçü hiç konmaz. Zar yine atılır, kampüsün geri kalanındaki insanlar değişmez */
  eksik(){this.ek=(this.ek||0)+1;return this.ek*.6180339887%1<.3}
  /** daire hâlinde sohbet eden grup */
  ring(x,y,n,R,o={}){const L=[],a0=this.r()*6.28;for(let i=0;i<n;i++){const a=a0+i/n*6.283+(this.r()-.5)*.25,q=R*(.92+.16*this.r()),k=this.r();L.push(this.add(x+Math.cos(a)*q,y+Math.sin(a)*q,a+Math.PI+(this.r()-.5)*.3,{an:o.an??(k<.42?A.IDLE:k<.72?A.DRINK:k<.86?A.CROSS:A.PHONE),...o,loop:3,...(o.an?{}:{an:k<.42?A.IDLE:k<.72?A.DRINK:k<.86?A.CROSS:A.PHONE})}))}
    if(n>1&&n<8){this.ng=(this.ng||0)+1;L.forEach((p,i)=>{p.grp=this.ng*64+n*8+i})}return L}
  /** oyuncular: konumu her kare dışarıdan verilen kişi */
  avatar(o){const p=this.add(0,0,0,{h:0,an:A.IDLE,...o,fixed:true});this.L.pop();this.L.unshift(p);p.dyn=1;p.sira=(this.ns=(this.ns??-1)+1)%32;p.hide=true;return p}
  /** yürüyen oyuncuyu insanların içinden geçirme */
  push(w){const gx=Math.floor(w.x/20),gz=Math.floor(w.z/20);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const p of this.idx.get((gx+i)+','+(gz+j))||[]){const dx=w.x-p.x,dz=w.z-p.z,d=dx*dx+dz*dz;if(d>.2||d<1e-6||p.hide||p.yok||Math.abs(p.y-w.y)>1.2)continue;const l=Math.sqrt(d),k=(.447-l)*.5;w.x+=dx/l*k;w.z+=dz/l*k}
    for(const p of this.Yr){const dx=w.x-p.x,dz=w.z-p.z,d=dx*dx+dz*dz;if(p.hide||d>.2||d<1e-6||Math.abs(p.y-w.y)>1.2)continue;const l=Math.sqrt(d),k=(.447-l)*.5;w.x+=dx/l*k;w.z+=dz/l*k}}
  k=1; // ayrıntı mesafesi çarpanı (karesi), kaliteden gelir
  near=0; // giriş ekranında kameranın dibindekiler çizilmez
  build(){this.H=new Oyuncular(this.s);const N=this.L.length+12+YAYA,mat=material(),dm=depth();const mk=(q,cap,golge)=>{const g=personGeo(q),s=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4),c=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);g.setAttribute('aS',s);g.setAttribute('aC',c);const k=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);g.setAttribute('aK',k);const me=new THREE.InstancedMesh(g,mat,cap);me.frustumCulled=false;me.castShadow=!!golge;me.receiveShadow=!golge;if(golge){me.n=0;me.onBeforeShadow=()=>{me.count=me.n};me.onAfterShadow=()=>{me.count=0}}me.customDepthMaterial=dm;me.userData.dyn=1;me.count=0;this.s.add(me);return{me,s,c,k,cap}};
    this.B=[mk(0,Math.min(N,44)),mk(1,N),mk(2,N),mk(3,N),mk(4,N)];
    this.Sh=[mk(3,Math.min(N,44),1),mk(4,N,1)]; // yalnız gölge haritasına çizilen sade modeller: yakın, uzak
    
    this.idx=new Map();for(const p of this.L){if(p.mv)continue;const k=Math.floor(p.hx/20)+','+Math.floor(p.hz/20);let l=this.idx.get(k);if(!l)this.idx.set(k,l=[]);l.push(p)}this.act=new Set();console.info('insan',N-8,'üçgen',this.B.map(b=>b.me.geometry.index.count/3).join('/'))}
  /** herkesin yerini ve sırasını bir kez belirler: doluluk sıra/kişi sayısının altına inince gider. Birlikte oturan ve konuşanların sırası yakındır, masalar birlikte boşalır */
  yerle(){const K=new Map(),h=(a,b,c=0)=>{const x=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return x-Math.floor(x)};this.Sa=[];
    for(const p of this.L){if(p.dyn||p.mv||p.hide||p.an===A.SERVE||p.an===A.DJ||p.an===A.LIE)continue;let y=p.room?ODA[p.room.id]:null,k=p.room?.id;if(!p.room){let b=null,m=1;for(const q of ACIK){const d=Math.hypot(p.hx-q[0],-p.hz-q[1])/q[2];if(d<m){m=d;b=q}}y=b?b[3]:'meydan';k=y+(b?b[0]:'')}if(!y)continue;
      p.yer=y;p.es=p.grp?h(p.grp>>6,3):h(Math.round(p.hx/2.6),Math.round(p.hz/2.6),Math.round(p.y))*.7+p.ph*.3;this.Sa.push(p);let l=K.get(k);if(!l)K.set(k,l=[]);l.push(p)}
    for(const l of K.values()){l.sort((a,b)=>a.es-b.es);l.forEach((p,i)=>p.es=(i+.5)/l.length)}}
  saat=null; // oyundaki saat; boşsa (yarış, menü) herkes yerinde
  si=0;
  /** gelenler ve gidenler: yalnız bakılmayan yerde değişir, saat birden atladıysa hepsi hemen */
  saatle(){if(!this.Sa)this.yerle();const s=this.saat,o=this.so,L=this.Sa,at=s===null?o!==null:o===null||o===undefined||Math.abs((s-o+36)%24-12)>.2;this.so=s;this.at=at;if(s===null){if(at){for(const p of L)p.yok=false;this.dirty=true}return}
    const Y={},n=at?L.length:Math.min(L.length,60);for(let i=0;i<n;i++){const p=L[this.si=(this.si+1)%L.length],yok=p.es>(Y[p.yer]??=yogun(p.yer,s));if(yok===!!p.yok||!at&&!(p.room&&!p.room.on)&&VIEW.see(p.x,p.z,4))continue;p.yok=yok}if(at)this.dirty=true}
  /** araca yer aç: kimseye çarpılmaz */
  dodge(cars,dt){const near=new Set(this.act);for(const c of cars){if(c.speed<.4&&!c.kor&&!this.act.size)continue;const gx=Math.floor(c.x/20),gz=Math.floor(c.z/20);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const p of this.idx.get((gx+i)+','+(gz+j))||[])near.add(p)}
    if(cars.length)for(const p of this.Yr)if(!p.hide&&cars.some(c=>(c.speed>.4||c.kor)&&(c.x-p.x)**2+(c.z-p.z)**2<576))near.add(p);
    let mv=false;for(const p of near){if(p.fix||p.yok)continue;let vx=0,vz=0,flee=false;for(const c of cars){let dx=p.x-c.x,dz=p.z-c.z;const D=Math.hypot(dx,dz);if(D>24||Math.abs(p.y-c.y)>2.6)continue;const cs=Math.cos(c.psi),sn=Math.sin(c.psi),sp=c.speed,mx=sp>1.5?c.wvx/sp:cs,mz=sp>1.5?c.wvz/sp:sn,al=dx*mx+dz*mz,la=-dx*mz+dz*mx;
        if((sp>.8||c.kor)&&al>-2.5&&al<(c.kor?17:4.5)+sp*1.05&&Math.abs(la)<(c.kor?2.7:2.3)){const s=la>=0?1:-1,ttc=Math.max(.12,(al-2.4)/Math.max(sp,1)),v=clamp((2.45-Math.abs(la))/ttc*1.5,3.2,16);vx+=-mz*s*v;vz+=mx*s*v;flee=true}
        const lx=dx*cs+dz*sn,lz=-dx*sn+dz*cs;if(Math.abs(lx)<2.62&&Math.abs(lz)<1.32){const s=lz>=0?1:-1,o=1.34*s-lz;p.x+=-sn*o;p.z+=cs*o;flee=true}}
      if(flee){p.run=1.1;p.x+=vx*dt;p.z+=vz*dt;if(vx||vz)p.ca=Math.atan2(-vz,vx);this.act.add(p);mv=true;if(p.mv){p.a=p.ca;p.hx=p.x;p.hz=p.z}}
      else if(p.mv){if((p.run-=dt)<=0)this.act.delete(p);mv=true}
      else if(this.act.has(p)){p.run-=dt;if(p.run<=0){const dx=p.hx-p.x,dz=p.hz-p.z,d=Math.hypot(dx,dz);if(d<.08){p.x=p.hx;p.z=p.hz;p.ca=p.a;this.act.delete(p)}else if(!cars.some(c=>Math.hypot(c.x-p.hx,c.z-p.hz)<5.5)){const v=Math.min(d,yuruHiz(p.ph)*dt);p.x+=dx/d*v;p.z+=dz/d*v;p.ca=Math.atan2(-dz,dx);p.walk=1}else p.walk=0}mv=true}
      const mvn=p.x!==p.hx||p.z!==p.hz;if(mvn)p.y=this.g.surface(p.x,p.z,0,PO).y;else p.y=p.h??this.g.surface(p.x,p.z,0,PO).y+p.up}
    return mv}
  update(dt,cam,cars){if(!this.B)return;this.saatle();this.H.canlandir(this.L,dt);let mv=this.dodge(cars,dt);const az=this.gez(dt,cam),bk=this.bakin(dt);if((az||bk)&&++this.ts>24)mv=true;if(!mv&&!this.wasMv&&!this.dirty&&this.last&&this.yaw===VIEW.yaw&&Math.hypot(cam.x-this.last.x,cam.z-this.last.z)<2.5){if(az||bk)this.tazele();return}this.ts=0;this.yaw=VIEW.yaw;this.wasMv=mv;this.dirty=false;this.last={x:cam.x,z:cam.z};this.fill(cam.x,cam.z)}
  ts=0;
  /** yalnız yürüyenleri ve tepki verenleri yerinde yeniler; binlerce kişi her kare taranmaz */
  tazele(){const T=new Set,n=this.dn;if(!n)return;const y=p=>{if(p.dk!==n||p.hide)return;this.put(p.db,p.di,p);T.add(p.db);if(p.dg){this.put(p.dg,p.dj,p);T.add(p.dg)}};for(const p of this.Yr)y(p);for(const p of this.ilg)if(!p.mv)y(p);
    for(const b of T){const k=b.me.n??b.me.count;for(const a of[b.me.instanceMatrix,b.s,b.k])yukle(a,k)}}
  put(b,i,p){const e=b.me.instanceMatrix.array,o=i*16,away=p.x!==p.hx||p.z!==p.hz,a=away?p.ca:p.a,c=Math.cos(a)*p.sc*p.w,s=Math.sin(a)*p.sc*p.w;
    e[o]=c;e[o+1]=0;e[o+2]=-s;e[o+3]=0;e[o+4]=0;e[o+5]=p.sc;e[o+6]=0;e[o+7]=0;e[o+8]=s;e[o+9]=0;e[o+10]=c;e[o+11]=0;e[o+12]=p.x;e[o+13]=p.y;e[o+14]=p.z;e[o+15]=1;
    const S=b.s.array,C=b.c.array,k=i*4;S[k]=p.mv?(p.run>0?A.RUN:p.bek>0?p.dur:A.WALK):away?(p.run>0?A.RUN:p.walk?A.WALK:A.IDLE):p.an===p.an0&&!p.dyn?p.an+p.ctx*32:yedek(p.an);S[k+1]=p.grp&&!away&&p.an===p.an0?p.ph+p.grp:p.ph;if(b.k){const K=b.k.array,t=p.tp;K[k]=p.by||0;K[k+1]=p.bk||0;K[k+2]=t&&t.k<2?(t.k?-1:1)*t.w:0;K[k+3]=t&&t.k===2?t.w:0}S[k+2]=p.f;S[k+3]=(p.lit||(p.room||p.ind?2:0))+(p.bd||0);C[k]=p.c[0];C[k+1]=p.c[1];C[k+2]=p.c[2];C[k+3]=p.c[3]}
  fill(cx,cz){const dn=this.dn=(this.dn||0)+1, n=[0,0,0,0,0],g=[0,0],K=this.k,D0=Y0*K,D1=Y1*K,DU=YU*K,DE=YE*K,m=Math.max(K,.81)/.81,D2=Y2*Math.min(K,1),BB=this.B,SS=this.Sh;this.H.bas();for(const p of this.L){const d=(p.x-cx)**2+(p.z-cz)**2;if(p.hide||p.yok||p.room&&!p.room.on||d>D2||p.deep&&p.room!==this.here||d<this.near&&!p.dyn||!VIEW.see(p.x,p.z,30))continue;if(p.look&&d<DH&&this.H.koy(this,p))continue;const Z=p.room?.dolu?SALON:p.par?PARTI:null,q=d<(Z?Math.min(D0,Z[0]*m):D0)&&n[0]<BB[0].cap?0:d<(Z?Math.min(D1,Z[1]*m):p.deep?Math.min(240,D1):D1)?1:d<(Z?Math.min(DU,Z[2]*m):DU)?2:d<(Z?Math.min(DE,Z[3]*m):DE)?3:4;p.dk=dn;p.db=BB[q];p.di=n[q];p.dg=null;this.put(BB[q],n[q]++,p);if(d<DS&&!p.room?.dolu){const k=d<D0&&g[0]<SS[0].cap?0:1;p.dg=SS[k];p.dj=g[k];this.put(SS[k],g[k]++,p)}}
    this.H.bitir();SS.forEach((b,q)=>{b.me.n=g[q];b.me.visible=g[q]>0;for(const a of[b.me.instanceMatrix,b.s,b.c,b.k])yukle(a,g[q])});
    BB.forEach((b,q)=>{b.me.count=n[q];b.me.visible=n[q]>0;for(const a of[b.me.instanceMatrix,b.s,b.c,b.k])yukle(a,n[q])})}
  /** kampüste dolaşanlar: yaya yollarının ağı üzerinde yürürler, hep oyuncunun çevresinde tutulurlar.
   *  col: önü kapalı yol parçaları ağa alınmaz */
  yollar(m,col){const K=new Map(),V=[],Kn=[],G=this.g,C=m.campus,ic=(x,y)=>{let k=false;for(let i=0,j=C.length-1;i<C.length;j=i++){const[a,b]=C[i],[c,d]=C[j];if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)k=!k}return k};
    const dug=(x,y)=>{const k=Math.round(x*2)+','+Math.round(y*2);let v=K.get(k);if(!v){K.set(k,v={x,z:-y,n:[],w:9});V.push(v)}return v};
    const bag=(a,b,w)=>{if(a===b||a.n.includes(b))return;const L=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(L)||1;for(let i=0;i<=n;i++){const q={x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n};q.y=G.foot(q.x,q.z,1e3,PO);const x=q.x,z=q.z;col.walk(q,.34);if(Math.hypot(q.x-x,q.z-z)>.05)return}a.n.push(b);b.n.push(a);a.w=Math.min(a.w,w);b.w=Math.min(b.w,w);Kn.push([a,b,w])};
    const U=[];for(const f of m.foot){let o=null;f.p.forEach(([x,y],i)=>{if(!ic(x,y)){o=null;return}const v=dug(x,y);if(i===0||i===f.p.length-1)U.push([v,f.w]);if(o)bag(o,v,f.w);o=v})}
    for(const[v,w]of U){let e=null,d=16;for(const q of V)if(q!==v&&!v.n.includes(q)){const k=(q.x-v.x)**2+(q.z-v.z)**2;if(k<d){d=k;e=q}}if(e)bag(v,e,w)} // ucu başka yola değen yollar
    const gor=new Set();this.V=[];for(const v of V){if(gor.has(v))continue;const L=[v];gor.add(v);let u=0;for(let i=0;i<L.length;i++)for(const q of L[i].n){u+=Math.hypot(q.x-L[i].x,q.z-L[i].z)/2;if(!gor.has(q)){gor.add(q);L.push(q)}}if(u>70)this.V.push(...L)}
    if(!this.V.length)return;{const S=new Set(this.V);let t=0;this.Kn=Kn.filter(k=>S.has(k[0])).map(([a,b,w])=>[a,b,t+=Math.hypot(b.x-a.x,b.z-a.z)*genis(w)]);this.Kt=t} // uzun ve geniş yol daha çok yürünür
    for(let i=0;i<YAYA;i++){const p=this.add(0,0,0,{h:0,no:FL.CUP,cup:this.r()<.2});p.no=i;p.mv=1;p.hide=true;p.bek=0;p.h=undefined;this.Yr.push(p)}}
  /** görünmeyen bir noktada yeniden başlat */
  koyYeni(p,cam){for(let i=0;i<14;i++){const h=Math.random()*this.Kt,K=this.Kn;let l=0,r=K.length-1;while(l<r){const m=l+r>>1;K[m][2]<h?l=m+1:r=m}const[a,b]=K[l],t=Math.random(),v={x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t},d=Math.hypot(v.x-cam.x,v.z-cam.z);if(d<(p.yeni?25:35)||d>125||!p.yeni&&d<88&&VIEW.see(v.x,v.z,20))continue;
      [p.o,p.u]=Math.random()<.5?[a,b]:[b,a];p.x=p.hx=v.x;p.z=p.hz=v.z;p.a=p.ca=Math.atan2(v.z-p.u.z,p.u.x-v.x);p.y=this.g.foot(p.x,p.z,1e3,PO);p.hide=false;p.bek=0;p.run=0;p.tp=null;p.bk=0;p.yeni=0;return}p.hide=true}
  gez(dt,cam){if(!this.Yr.length)return false;let yak=false;const n=this.saat===null?(PHONE?10:26)*(U.uLit.value>.5?.5:1):Math.min(YAYA*yogun('yol',this.saat),this.k<.5?60:YAYA),H=this.hedef;if(!this.gz0){this.gz0=1;for(const p of this.Yr)p.yeni=1}
    for(const p of this.Yr){const D=p.hide?1e9:(p.x-cam.x)**2+(p.z-cam.z)**2;if(p.no>=n&&(this.at||D>8000||!VIEW.see(p.x,p.z,4))){p.hide=true;continue}if(D>18500){this.koyYeni(p,cam);continue}if(D<2500)yak=true;if(p.run>0)continue;
      if(p.bek>0){p.bek-=dt;continue}
      const u=p.u,ux=u.x-p.o.x,uz=u.z-p.o.z,L=Math.hypot(ux,uz)||1,of=Math.min(1.05,u.w*.24)*(.7+.5*p.ph),tx=u.x-uz/L*of,tz=u.z+ux/L*of,dx=tx-p.x,dz=tz-p.z; // yolun sağından
      if(Math.hypot(dx,dz)<.55||(dx*ux+dz*uz)/L<.15){const S=u.n.filter(q=>q!==p.o);p.u=S.length?sec(S):p.o;p.o=u;if(Math.random()<(S.length?.012:.5)){p.bek=3+Math.random()*5;p.dur=p.f&FL.CUP?A.DRINK:Math.random()<.6?A.PHONE:A.IDLE}continue}
      let e=Math.atan2(-dz,dx)-p.a;e=Math.atan2(Math.sin(e),Math.cos(e));if(H){const hx=H.x-p.x,hz=H.z-p.z,d=Math.hypot(hx,hz);if(d<2.2&&d>.01){const k=Math.atan2(-hz,hx)-p.a,q=Math.atan2(Math.sin(k),Math.cos(k));if(Math.abs(q)<.8)e+=(q>0?-1:1)*(1-d/2.2)*1.3}} // oyuncunun yanından dolanır
      p.a+=Math.max(-3.2*dt,Math.min(3.2*dt,e));p.ca=p.a;const v=yuruHiz(p.ph)*dt*(Math.abs(e)>1.2?.35:1);p.x+=Math.cos(p.a)*v;p.z-=Math.sin(p.a)*v;if(D<3600){this.push(p);this.col?.walk(p,.25)}p.hx=p.x;p.hz=p.z;const y=this.g.foot(p.x,p.z,p.y,PO);p.y+=(y-p.y)*Math.min(1,dt*12)}
    return yak||(this.gk=(this.gk||0)+1)%3===0}
  /** çevredekiler: f her birine, R metre içinde */
  yakin(x,z,R,f){const gx=Math.floor(x/20),gz=Math.floor(z/20),r=Math.ceil(R/20);const bak=p=>{if(!p.hide&&!p.yok&&!(p.room&&!p.room.on)&&(p.x-x)**2+(p.z-z)**2<R*R)f(p,Math.hypot(p.x-x,p.z-z))};for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)for(const p of this.idx.get((gx+i)+','+(gz+j))||[])bak(p);for(const p of this.Yr)bak(p)}
  /** k: 0 el sallamaya karşılık, 1 alkış, 2 irkilme (korna, çarpma) */
  tepki(k,x,z,R,y=0){if(!this.idx)return;this.yakin(x,z,R,(p,d)=>{if(p.dyn||p.tp||!SAKIN.has(p.an)||p.ctx===1||Math.abs(p.y-y)>3)return;if(k<2&&Math.random()>(k?.55:1.15-d/R*.6))return;p.tp={k,t:k===2?-d*.012:-.25-Math.random()*.7,w:0};if(p.mv&&k<2)p.bek=Math.max(p.bek,3.2),p.dur=A.IDLE;p.ilgi=k===2?1.6:3.4;p.ix=x;p.iz=z;this.ilg.add(p)})}
  /** baş çevirme ve tepkiler: yanından geçen oyuncuya bir süre bakar, sonra kendi işine döner */
  bakin(dt){const H=this.hedef;if(H)this.yakin(H.x,H.z,5.5,p=>{if(!p.dyn&&SAKIN.has(p.an)&&p.ctx!==1)this.ilg.add(p)});if(!this.ilg.size)return false;
    for(const p of this.ilg){const t=p.tp;if(t){t.t+=dt;const s=t.t,y=(a,b)=>{const k=Math.max(0,Math.min(1,(s-a)/(b-a)));return k*k*(3-2*k)};t.w=t.k===2?y(0,.09)*(1-y(.35,1)):y(0,.35)*(1-y(t.k?2.6:1.9,t.k?3:2.35));if(s>3.1)p.tp=null}
      let x=p.ix,z=p.iz,ok=(p.ilgi=(p.ilgi||0)-dt)>0;if(!ok&&H){const d=Math.hypot(H.x-p.x,H.z-p.z);if(d<5.5&&Math.abs(H.y-p.y)<2.5){p.bt=(p.bt||0)+dt;ok=p.bt%(8+7*p.ph)<2.2+1.6*p.ph;x=H.x;z=H.z}else p.bt=0}
      let e=0;if(ok){e=Math.atan2(p.z-z,x-p.x)-(p.x!==p.hx||p.z!==p.hz?p.ca:p.a);e=Math.atan2(Math.sin(e),Math.cos(e));if(Math.abs(e)>2)ok=false}
      const g=1-Math.exp(-dt*5);p.bk=(p.bk||0)+((ok?1:0)-(p.bk||0))*g;if(ok)p.by=(p.by||0)+(Math.max(-1.25,Math.min(1.25,e))-(p.by||0))*g;
      if(!ok&&p.bk<.01&&!p.tp&&!(H&&Math.hypot(H.x-p.x,H.z-p.z)<6)){p.bk=0;p.by=0;p.bt=0;this.ilg.delete(p)}}
    return true}
}
const PO={};
/** başını çevirip tepki verebilecek duruşlar */
const SAKIN=new Set([A.IDLE,A.DRINK,A.SIT,A.SITCUP,A.PHONE,A.CROSS,A.WALK]);
/** kalabalığın yürüme hızı (m/sn): gölgelendiricideki adım boyu ve temposuyla aynı, ayak kaymaz */
export const yuruHiz=ph=>{const f=x=>x-Math.floor(x);return .63*Math.sin(.34+.08*f(ph*9.1))*(5.8+1.7*f(ph*13.7))};
