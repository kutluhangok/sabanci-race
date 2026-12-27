// Saklı kaynakların kampüsteki eşyaları: laptoplar, dergiler, poster, kitap, çalışma masası.
// index.js mekânlar kurulduktan sonra bir kez çağırır; kimsenin rastgele dizisine dokunmaz. Yerleri src/oyun/kaynak-mekan.js kullanır.
import * as THREE from 'three';
import {Geo,canvasTex} from '../core.js';
import {im} from './ic/ortak.js';
import {FMANF} from './ic/fman.js';
const GRI=[.60,.61,.63,8],SIYAH=[.03,.03,.035,8],MESE=[.62,.43,.25,6],CELIK=[.62,.63,.64,8],KAGIT=[.93,.92,.87,7],LAC=[.07,.14,.34,7],F='"Avenir Next","Helvetica Neue",Arial';
const V=new THREE.Vector3(),yon=t=>t+Math.PI/2; // t: nesnenin baktığı yön (x doğu, y kuzey), three'deki dönüşü
/** x doğu, y kuzey, h kot, t bakılan yön */
const yer=(x,y,h,t,tilt=0)=>new THREE.Matrix4().makeTranslation(x,h,-y).multiply(new THREE.Matrix4().makeRotationY(yon(t))).multiply(new THREE.Matrix4().makeRotationX(tilt));
/** m içinde duran kutu: yerel x sağ, y yukarı, z öne */
function kutu(G,m,x,y,z,sx,sy,sz,c){const p=(a,b,d)=>V.set(x+a*sx/2,y+b*sy/2,z+d*sz/2).applyMatrix4(m).toArray(),n=(a,b,d)=>V.set(a,b,d).transformDirection(m).toArray(),q=(P,N,w,h)=>G.quad(...P,N,[[0,0],[w,0],[w,h],[0,h]],c);
  q([p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1)],n(0,0,1),sx,sy);q([p(1,-1,-1),p(-1,-1,-1),p(-1,1,-1),p(1,1,-1)],n(0,0,-1),sx,sy);q([p(1,-1,1),p(1,-1,-1),p(1,1,-1),p(1,1,1)],n(1,0,0),sz,sy);
  q([p(-1,-1,-1),p(-1,-1,1),p(-1,1,1),p(-1,1,-1)],n(-1,0,0),sz,sy);q([p(-1,1,1),p(1,1,1),p(1,1,-1),p(-1,1,-1)],n(0,1,0),sx,sz);q([p(-1,-1,-1),p(1,-1,-1),p(1,-1,1),p(-1,-1,1)],n(0,-1,0),sx,sz)}
/** resimli yüz; em: kendi ışığı */
function yuz(g,m,x,y,z,w,h,px,ciz,em=0){const t=canvasTex(px,Math.round(px*h/w),ciz),q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:em?.35:.75,emissive:0xffffff,emissiveMap:t,emissiveIntensity:em}));q.matrix.copy(m).multiply(new THREE.Matrix4().makeTranslation(x,y,z));q.matrixAutoUpdate=false;q.receiveShadow=!em;g.add(q);return q}
const yazi=(g,t,x,y,s,c='#fff',k=600)=>{g.fillStyle=c;g.font=`${k} ${s}px ${F}`;g.textBaseline='middle';g.fillText(t,x,y)};
/** açık laptop: m masanın üstü, kullanıcı +z'de */
function laptop(G,g,x,y,h,t,ciz,em=.9,c=GRI){const m=yer(x,y,h,t);kutu(G,m,0,.009,0,.33,.018,.23,c);kutu(G,m,0,.0185,-.02,.28,.003,.11,SIYAH);kutu(G,m,0,.0188,.075,.10,.002,.06,[.45,.46,.48,8]);const e=m.clone().multiply(new THREE.Matrix4().makeTranslation(0,.016,-.112)).multiply(new THREE.Matrix4().makeRotationX(-.30));kutu(G,e,0,.108,-.004,.33,.216,.008,c);kutu(G,e,0,.108,.001,.322,.208,.003,SIYAH);return yuz(g,e,0,.110,.0032,.306,.188,512,ciz,em)}
/** duraklatılmış oynatıcı */
const oynatici=(ust,alt,a='#101418',b='#2a3b52')=>(g,W,H)=>{const r=g.createLinearGradient(0,0,W,H);r.addColorStop(0,a);r.addColorStop(1,b);g.fillStyle=r;g.fillRect(0,0,W,H);yazi(g,ust,W*.05,H*.12,H*.075);yazi(g,alt,W*.05,H*.215,H*.052,'#c3ccd6',500);g.fillStyle='rgba(255,255,255,.92)';g.beginPath();g.arc(W/2,H*.53,H*.15,0,7);g.fill();g.fillStyle='#14181d';g.beginPath();g.moveTo(W/2-H*.045,H*.455);g.lineTo(W/2+H*.08,H*.53);g.lineTo(W/2-H*.045,H*.605);g.fill();g.fillStyle='rgba(255,255,255,.3)';g.fillRect(W*.05,H*.88,W*.9,H*.018);g.fillStyle='#e0402c';g.fillRect(W*.05,H*.88,W*.31,H*.018)};
/** kapalı dergi: kapağı yukarıda, okuyan +z'de */
function dergi(G,g,x,y,h,t,ciz){const m=yer(x,y,h,t);kutu(G,m,0,.004,0,.215,.008,.28,KAGIT);yuz(g,m.clone().multiply(new THREE.Matrix4().makeRotationX(-Math.PI/2)),0,0,.0095,.215,.28,384,ciz,.05)}
const kapak=(ad,bas,a,b,ink='#fff')=>(g,W,H)=>{g.fillStyle=a;g.fillRect(0,0,W,H);yazi(g,ad,W*.07,H*.09,W*(ad.length>8?.082:.10),ink,800);g.fillStyle=ink;g.fillRect(W*.07,H*.15,W*.86,2);b(g,W,H);bas.forEach((s,i)=>yazi(g,s,W*.07,H*(.80+i*.075),W*.082,ink,700))};

export function kaynakEsya(w,scene){const R=Object.fromEntries(w.rooms.rooms.map(r=>[r.id,r])),col=w.col,Y=w.kaynak={},
  /** odanın eşyası: tek çizim, oda görünmezken çizilmez */
  oda=(id,f)=>{const r=R[id],G=new Geo;f(G,r.g,r);if(G.count){const m=new THREE.Mesh(G.build(),im());m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;r.g.add(m)}},
  /** kapı çerçevesi: u duvar boyunca, v içeri */
  kapi=r=>{const d=r.doors[0],e=d.e,c=Math.cos(e.ang),s=Math.sin(e.ang),o=e.at(d.t,0);return{a:e.ang,at:(u,v)=>[o[0]+u*c-v*s,o[1]+u*s+v*c]}},
  kati=(x,y,r,h)=>col.circle(x,-y,r,undefined,{y0:h-.4,y1:h+1.1,low:1}),koy=(id,p,h,r)=>Y[id]={x:p[0],y:p[1],h,r};

  // Bilgi Merkezi: dipte tek kişilik masa ve en arka raflarda yarım çekilmiş kitap
  oda('ic',(G,g,r)=>{const P=r.P,a=P[1],b=P[2],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-u[1],u[0]],at=(t,v)=>[a[0]+u[0]*t+n[0]*v,a[1]+u[1]*t+n[1]*v],t=Math.atan2(n[1],n[0]),c=at(8.6,.52),m=yer(...c,r.y,t);
    kutu(G,m,0,.735,0,1.25,.035,.70,MESE);for(const s of[-1,1])kutu(G,m,s*.59,.36,0,.035,.72,.66,MESE);kutu(G,m,0,.98,-.335,1.25,.46,.025,LAC);for(const s of[-1,1])kutu(G,m,s*.61,.98,-.05,.025,.46,.58,LAC);
    kutu(G,m,-.44,.765,-.18,.13,.02,.13,SIYAH);kutu(G,m,-.44,.94,-.18,.014,.34,.014,CELIK);kutu(G,m,-.38,1.11,-.15,.20,.03,.09,SIYAH);kutu(G,m,-.38,1.093,-.15,.17,.006,.07,[1,.93,.78,9]);
    kutu(G,m,.36,.765,.10,.17,.022,.24,[.55,.12,.10,7]);kutu(G,m,.36,.787,.10,.15,.020,.21,[.12,.30,.24,7]);kutu(G,m,-.36,.758,.12,.075,.009,.155,SIYAH);kutu(G,m,.42,.80,-.20,.07,.10,.07,[.92,.92,.90,0]);
    laptop(G,g,...at(8.6,.50),r.y+.7525,t,oynatici('How to Avoid AI Brain Rot','17:12 / 55:38'));
    kutu(G,m,0,.45,.66,.42,.045,.42,LAC);kutu(G,m,0,.74,.86,.42,.38,.035,LAC);for(const s of[-.18,.18])for(const z of[.48,.84])kutu(G,m,s,.22,z,.03,.44,.03,CELIK);
    const k=c;col.circle(k[0],-k[1],.62,undefined,{y0:r.y-.4,y1:r.y+1.2});koy('odak',at(8.6,1.75),r.y,1.25);
    // kitap: rafın yüzünden 9 cm dışarıda, sırtı kırmızı
    const ax=.294,ku=-27.85,kv=-18.6,K=[-104+ku*Math.cos(ax)-kv*Math.sin(ax),-163+ku*Math.sin(ax)+kv*Math.cos(ax)],q=yer(K[0]+.275*Math.cos(ax),K[1]+.275*Math.sin(ax),r.y+1.29,ax);kutu(G,q,0,.13,0,.045,.255,.19,[.52,.05,.05,7]);kutu(G,q,0,.13,-.004,.036,.243,.186,KAGIT);for(const z of[.05,.21])kutu(G,q,0,z,.0955,.046,.008,.002,[.80,.62,.25,8]);yuz(g,q.clone().multiply(new THREE.Matrix4().makeRotationZ(Math.PI/2)),.13,0,.097,.14,.036,256,(g,W,H)=>{g.fillStyle='#850d0d';g.fillRect(0,0,W,H);g.textAlign='center';yazi(g,'RANDOM',W/2,H*.54,H*.56,'#f0cf7a',700);g.textAlign='left'});
    koy('rastgele',[K[0]+.95*Math.cos(ax),K[1]+.95*Math.sin(ax)],r.y,1.15)});

  // B2 005: kapıdan girince sağdaki masada açık laptop
  oda('b2',(G,g,r)=>{const f=kapi(r),dx=r.kutu[0]-f.at(0,0)[0],dy=r.kutu[1]-f.at(0,0)[1],c=Math.cos(f.a),s=Math.sin(f.a),u0=dx*c+dy*s,vb=-dx*s+dy*c+.75,hw=2.5-u0,u=-(hw-.62),p=f.at(u,vb-.62);
    laptop(G,g,...p,r.y+.761,f.a-Math.PI/2,(g,W,H)=>{g.fillStyle='#1e2227';g.fillRect(0,0,W,H);g.fillStyle='#14171b';g.fillRect(0,0,W*.30,H);yazi(g,'wiki',W*.04,H*.10,H*.07,'#ffd28a',700);['sources','summaries','concepts','people','log'].forEach((t,i)=>yazi(g,t+'.md',W*.04,H*(.24+i*.115),H*.055,i===2?'#ffffff':'#8d99a8',500));yazi(g,'# LLM Wiki',W*.35,H*.12,H*.09,'#ffffff',700);['The model writes,','you only read.','','add [[sources]] and','[[concepts]] update','themselves'].forEach((t,i)=>yazi(g,t,W*.35,H*(.30+i*.105),H*.06,t[0]==='['?'#7fb6ff':'#cfd6de',500))},.95,[.20,.21,.23,8]);
    koy('wiki',f.at(u,vb-1.45),r.y,.85)});

  // Sağlık Merkezi: bekleme sandalyelerinin önünde sehpa ve dergiler
  oda('med',(G,g,r)=>{const f=kapi(r),p=f.at(-5.75,2.7),m=yer(...p,r.y,f.a+Math.PI);kutu(G,m,0,.42,0,1.1,.035,.55,[.90,.91,.92,0]);for(const s of[-1,1])for(const z of[-1,1])kutu(G,m,s*.49,.20,z*.22,.035,.40,.035,CELIK);
    dergi(G,g,...f.at(-5.82,2.45),r.y+.4375,f.a-.2,kapak('MONITOR',['AI and','mental health'],'#24566b',(g,W,H)=>{g.strokeStyle='#e8f1f2';g.lineWidth=W*.018;g.lineCap='round';g.beginPath();g.arc(W*.5,H*.45,W*.23,.5,5.6);g.stroke();for(const[x,y,q]of[[.42,.40,.16],[.42,.46,.22],[.42,.52,.12]]){g.beginPath();g.moveTo(W*x,H*y);g.lineTo(W*(x+q),H*y);g.stroke()}}));
    dergi(G,g,...f.at(-5.68,2.98),r.y+.4375,f.a+.35,kapak('SLEEP',['Rest better'],'#c9b48a',(g,W,H)=>{g.fillStyle='#3a3222';g.beginPath();g.arc(W*.5,H*.45,W*.2,0,7);g.fill();g.fillStyle='#c9b48a';g.beginPath();g.arc(W*.58,H*.42,W*.17,0,7);g.fill()},'#3a3222'));
    kati(...p,.42,r.y);koy('psikoz',f.at(-5.0,2.55),r.y,1.35)});

  // FENS koridoru: konferans posteri. Çizim oyuna ait, projenin görselleri kopyalanmadı
  oda('fens',(G,g,r)=>{const f=kapi(r),m=yer(...f.at(-12.5,9.735),r.y+1.62,f.a-Math.PI/2);kutu(G,m,0,0,.008,1.04,1.44,.03,SIYAH);yuz(g,m,0,0,.0245,.98,1.38,1024,(g,W,H)=>{g.fillStyle='#f3f1ea';g.fillRect(0,0,W,H);g.fillStyle='#14233a';g.fillRect(0,0,W,H*.185);yazi(g,'NeuroSkill',W*.06,H*.075,W*.125,'#ffffff',800);yazi(g,'Can an agent read your state of mind?',W*.06,H*.145,W*.042,'#ffc46b',600);
      const k=(x,y,b,h,t,s,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(W*x,H*y,W*b,H*h,14);g.fill();yazi(g,t,W*(x+.03),H*(y+.037),W*.043,'#fff',700);s.forEach((q,i)=>yazi(g,q,W*(x+.03),H*(y+.076+i*.029),W*.029,'#eef3f8',500))},ok=(x,y,X,Y)=>{g.strokeStyle='#14233a';g.lineWidth=7;g.beginPath();g.moveTo(W*x,H*y);g.lineTo(W*X,H*Y);g.stroke();const a=Math.atan2(H*(Y-y),W*(X-x));for(const s of[-.5,.5]){g.beginPath();g.moveTo(W*X,H*Y);g.lineTo(W*X-26*Math.cos(a+s),H*Y-26*Math.sin(a+s));g.stroke()}};
      g.strokeStyle='#b0482c';g.lineWidth=4;for(let j=0;j<4;j++){g.beginPath();for(let i=0;i<=120;i++){const x=i/120,y=.245+j*.033+.011*Math.sin(x*(38+j*17)+j)*Math.sin(x*9+j*2);i?g.lineTo(W*(.06+x*.40),H*y):g.moveTo(W*(.06+x*.40),H*y)}g.stroke()}
      yazi(g,'Brain signals',W*.06,H*.385,W*.038,'#14233a',700);yazi(g,'non-invasive wearable',W*.06,H*.413,W*.029,'#4a5566',500);ok(.50,.30,.57,.30);k(.59,.225,.35,.165,'Index',['state of mind,','computed live and','on the device'],'#2456a6');ok(.765,.405,.765,.475);k(.59,.49,.35,.165,'Agent',['reads SKILL.md','and acts on it','(NeuroLoop)'],'#0f6b52');ok(.57,.57,.50,.57);
      g.fillStyle='#e2ddcf';g.beginPath();g.roundRect(W*.06,H*.49,W*.42,H*.165,14);g.fill();yazi(g,'# SKILL.md',W*.09,H*.525,W*.036,'#14233a',700);['if focus drops:','  answer briefly','  suggest a break'].forEach((t,i)=>yazi(g,t,W*.09,H*(.565+i*.03),W*.031,'#4a5566',500));
      ['Runs fully offline','Data stays on the edge','GPLv3 open source'].forEach((t,i)=>{g.fillStyle='#b0482c';g.fillRect(W*.06,H*(.722+i*.052),W*.022,W*.022);yazi(g,t,W*.105,H*(.73+i*.052),W*.042,'#14233a',600)});g.fillStyle='#14233a';g.fillRect(W*.06,H*.895,W*.88,3);yazi(g,'N. Kosmyna, E. Hauptmann, MIT Media Lab',W*.06,H*.925,W*.032,'#14233a',600);yazi(g,'arXiv 2603.03212',W*.06,H*.958,W*.030,'#4a5566',500)},.22);
    koy('neuro',f.at(-12.5,8.75),r.y,1.35)});

  // FMAN: 1099 lobisinin sehpasında dergi, G041'de açık ders
  const fm=(u,v)=>{const c=Math.cos(FMANF.a),s=Math.sin(FMANF.a);return[FMANF.x+u*c-v*s,FMANF.y+u*s+v*c]};
  oda('fman1',(G,g,r)=>{dergi(G,g,...fm(67.86,63.5),r.y+.4255,FMANF.a+Math.PI-.15,kapak('ABUNDANCE',['Who benefits','from AI?'],'#d8542b',(g,W,H)=>{for(let i=0;i<5;i++)for(let j=0;j<=i;j++){g.fillStyle=j===i?'#1b2230':'#f6e7d2';g.fillRect(W*(.14+i*.15),H*(.66-j*.075),W*.115,H*.062)}}));koy('bolluk',fm(67.1,63.5),r.y,1.2)});
  oda('fman',(G,g,r)=>{const m=yer(...fm(42.9,70.75),r.y,FMANF.a+Math.PI);kutu(G,m,0,.46,0,.46,.07,.46,LAC);kutu(G,m,0,.80,-.23,.42,.46,.06,LAC);kutu(G,m,0,.24,0,.06,.40,.06,CELIK);kutu(G,m,0,.05,0,.46,.04,.46,SIYAH);
    const t=yer(...fm(39.9,66.885),r.y+1.62,FMANF.a-Math.PI/2);yuz(g,t,0,0,.012,.62,.86,512,(g,W,H)=>{g.fillStyle='#8f1d1d';g.fillRect(0,0,W,H);yazi(g,'OPEN LECTURE',W*.08,H*.12,W*.105,'#ffd98a',800);g.fillStyle='#ffd98a';g.fillRect(W*.08,H*.19,W*.84,3);['China just','picked its','new leaders.','Did anyone','notice?'].forEach((s,i)=>yazi(g,s,W*.08,H*(.30+i*.105),W*.115,'#fff',700));yazi(g,'G041, everyone welcome',W*.08,H*.91,W*.066,'#ffe9c4',600)},.25);
    const p=fm(42.9,70.75);Y.cin={x:p[0],y:p[1],h:r.y,r:1.5,otur:{x:p[0],y:p[1],a:FMANF.a+Math.PI}}});

  // Gizli göl: çamın dibinde unutulmuş laptop. Karanlıkta ekranı uzaktan seçilir
  {const G=new Geo,g=new THREE.Group,x=-55.4,y=575.2,t=Math.atan2(-13,9),h=w.ground.surface(x,-y,0,{}).y,m=yer(x,y,h,t),A=(a,b)=>[x+Math.cos(t)*b-Math.sin(t)*-a,y+Math.sin(t)*b-Math.cos(t)*a];scene.add(g);
    const TA=[.42,.30,.19],KU=[.17,.21,.13];for(let i=0;i<4;i++)kutu(G,m,-.255+i*.17,.335,0,.155,.022,.44,TA);for(const z of[-.2,.2])for(const q of[.06,.17,.28])kutu(G,m,0,q,z,.66,.075,.02,TA);for(const s of[-.31,.31])kutu(G,m,s,.16,0,.035,.34,.38,[.34,.24,.15]); // ters çevrilmiş kasa
    const e=laptop(G,g,...A(.02,0),h+.346,t,oynatici('Hard Problem of Consciousness','battery 4%','#0d1524','#33517c'),1.0,[.48,.49,.51]);
    kutu(G,m,-.85,.20,-.12,.36,.40,.24,KU);kutu(G,m,-.85,.36,.02,.30,.10,.06,[.13,.16,.10]);kutu(G,m,-.85,.15,.03,.27,.19,.06,[.13,.16,.10]);kutu(G,m,-.85,.42,-.12,.08,.04,.03,[.10,.10,.10]); // sırt çantası
    kutu(G,m,.62,.12,.10,.075,.24,.075,[.55,.13,.09]);kutu(G,m,.62,.255,.10,.055,.04,.055,[.12,.12,.13]);for(const[a,b,q]of[[-.10,.09,.3],[.13,.02,1.2],[-.25,-.12,2.1],[.27,.14,.8]]){const l=yer(...A(a,b),h+.350+(Math.abs(a)<.15?.019:0),t+q);kutu(G,l,0,.001,0,.05,.003,.028,[.50,.33,.10])} // termos ve ekrana düşmüş yapraklar
    const b=new THREE.Mesh(G.build(),w.bld.mats.w);b.castShadow=b.receiveShadow=true;b.matrixAutoUpdate=false;g.add(b);kati(...A(0,0),.36,h);kati(...A(-.85,-.1),.22,h);
    // ekranın çevreye vurduğu soluk ışık: tek saydam düzlem, yalnız gece ve günbatımında
    const q=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.6),new THREE.MeshBasicMaterial({map:canvasTex(128,128,g=>{const r=g.createRadialGradient(64,64,2,64,64,64);r.addColorStop(0,'rgb(120,160,225)');r.addColorStop(.35,'rgb(38,56,92)');r.addColorStop(1,'rgb(0,0,0)');g.fillStyle=r;g.fillRect(0,0,128,128)}),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));const s=A(0,.05);q.position.set(s[0],h+.47,-s[1]);q.renderOrder=4;g.add(q);
    koy('bilinc',A(0,.95),h,1.9);Object.assign(Y.bilinc,{ses:[s[0],s[1]]});const E=w.spots.E;let k=0;E.nights.push(v=>{k=v?1:0;q.visible=!!v});E.tick.push((dt,cam)=>{const d=Math.hypot(cam.position.x-s[0],cam.position.z+s[1]);g.visible=d<(k?170:90);if(!g.visible||!k)return;q.quaternion.copy(cam.quaternion);const T=performance.now()/1000;q.material.opacity=k*(.62+.10*Math.sin(T*2.3)+.06*Math.sin(T*7.1));e.material.emissiveIntensity=1+.12*Math.sin(T*2.3)})}
}
