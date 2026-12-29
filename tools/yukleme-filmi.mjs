// Yükleme ekranının filmini oyundan çeker: src/css/acilis/gece.webm, gece.mp4, gece.webp. Kampüs değişince yeniden çalıştır.
//   node tools/yukleme-filmi.mjs deneme   (her plandan bir kare, geçici klasöre)
//   node tools/yukleme-filmi.mjs          (hepsi, 5 dakika kadar; ffmpeg ister. Chrome başka yerdeyse CHROME=yol)
// Gök, duvar ışıkları ve renk yalnız bu film içindir, oyunun gecesi değişmez. Kareler büyük çizilip küçültülür, görüntü net kalır.
import {spawn,spawnSync} from 'node:child_process';
import {existsSync,mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';
/** bina: duvarına ışık vurulan binaların campus.json sırası */
const AYAR={W:2560,bina:[0,1,2,8,23,24,25],ufuk:[.6,.8],gok:.55,guc:17,ay:.28,poz:1.12,parla:.12},N=150;
/** planlar; a başta, b sonda: kameranın x, y ve yerden yüksekliği, baktığı yerin x, y ve yüksekliği, görüş açısı */
const PLAN=[
  {a:[4,-26,20,24,-112,3,54],b:[8,-38,17,26,-120,4,54]}, // FASS ve FENS
  {a:[-262,300,4,-28,34,9,25],b:[-250,303,4.6,-20,34,9,25],bina:[15,0,8,2,23],ara:14}, // gölün karşısından okul
  {a:[-61,-61,7,-116,-148,9,57],b:[-63.5,-66.5,6.5,-117,-149,9,57]}, // Bilgi Merkezi
];
/** tarayıcıda çalışır */
async function sahne(o){const G=window.G,T=G.THREE,{VIEW}=await import('/src/core.js'),post=G.post,ren=G.ren,sc=G.scene,cam=G.cam,g=G.w.ground;
G.D.paused=true;document.querySelector('#ui').style.display='none';G.S.me.v.group.visible=false;
const W=o.W,H=Math.round(W*9/16);ren.setPixelRatio(1);ren.setSize(W,H,false);G.D.RW=W;G.D.RH=H;post.samples=4;post.setSize(W,H,W,H);cam.aspect=W/H;Object.defineProperty(post,'blur',{get:()=>0,set(){}});
// son işlem: daha geniş parlama, daha az kumlanma ve köşe kararması
const f=post.fin,EN=64;f.uniforms.iL={value:Array.from({length:EN},()=>new T.Vector4)};f.uniforms.iN={value:Array.from({length:EN},()=>new T.Vector2)};f.uniforms.iS={value:0};f.uniforms.iV={value:new T.Matrix4()};
f.fragmentShader=f.fragmentShader.replace('void main(){vec4 c0=texture2D(t,vUv);vec3 c=c0.rgb;',`uniform vec4 iL[${EN}];uniform vec2 iN[${EN}];uniform int iS;uniform mat4 iV;
// duvar dibindeki sıcak ışıklar: duvarı aşağıdan yukarı yıkar, yere havuz bırakır. Yüzeyin kendi rengini çarpar
vec3 yika(vec3 c){float d=texture2D(td,vUv).r;if(d>=1.)return c;vec4 w=iV*vec4(vec3(vUv,d)*2.-1.,1.);vec3 P=w.xyz/w.w;float s=0.;for(int i=0;i<${EN};i++){if(i>=iS)break;vec3 q=P-iL[i].xyz;vec2 n=iN[i];float a=dot(q.xz,n),b=dot(q.xz,vec2(-n.y,n.x)),h=q.y;if(abs(b)>16.||a>14.||a<-7.||h>22.)continue;float g=2.2+max(h,0.)*.42;float o=a<0.?exp(-a*a*.03):exp(-a*a*.028);s+=exp(-b*b/(g*g))*o*(h>0.?1./(1.+h*h*.022):exp(-h*h*.12))*iL[i].w;}
 float l=max(c.r,max(c.g,c.b));return c+min(c,vec3(.16))*vec3(1.,.47,.18)*s*(1.-smoothstep(.25,.8,l));}
void main(){vec4 c0=texture2D(t,vUv);c0.rgb=yika(c0.rgb);vec3 c=c0.rgb;`).replace('rgb*.055','rgb*'+(o.parla??.10)).replace('-.5)*.016','-.5)*.006').replace('*.62;','*.40;').replace('gl_FragColor=vec4(c*fade,1.)',`float L=dot(c,vec3(.2126,.7152,.0722));c+=vec3(.020,.006,.034)*(1.-smoothstep(0.,.45,L));c=mix(vec3(L),c,1.10);gl_FragColor=vec4(c*fade,1.)`);f.needsUpdate=true;
// gök: lacivertten mora, ufukta şeftali; ince yıldızlar ve hafif samanyolu
const SH=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:0},px:{value:W}},vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',fragmentShader:`varying vec3 d;uniform float t,px;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
float yil(vec3 v,float N,float esik){vec3 p=v*N,i=floor(p);float r=h(i);if(r<esik)return 0.;vec3 c=i+.25+.5*vec3(h(i+3.1),h(i+7.7),h(i+1.3));float q=length(cross(v,normalize(c)))*N;float m=pow((r-esik)/(1.-esik),3.);float w=.045+.05*m;return exp(-q*q/(w*w))*(.18+1.6*m)*(.85+.15*sin(t*(1.+3.*h(i+9.))+r*90.));}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec2 az=normalize(vec2(v.x,v.z)+1e-5);float yon=.5+.5*dot(az,normalize(vec2(${(o.ufuk||[.3,.9]).join()})));
vec3 c=mix(vec3(.060,.075,.190),vec3(.014,.020,.070),smoothstep(.05,.75,y));c=mix(vec3(.105,.070,.200),c,smoothstep(.0,.26,y));vec3 uf=mix(vec3(.10,.055,.15),vec3(.34,.14,.19),yon);c=mix(uf,c,smoothstep(-.03,.13+.05*yon,y));
float b=fb(v*2.4+vec3(t*.004,0.,0.)),bu=smoothstep(.50,.80,fb(vec3(v.xz/(y+.22)*1.1+t*.003,3.)))*smoothstep(.03,.16,y);
vec3 s=vec3(0.);s+=yil(v,130.,.982)*vec3(1.,.95,.88);s+=yil(v,220.,.975)*vec3(.80,.88,1.)*.55;
float sm=exp(-pow(dot(v,normalize(vec3(.55,.42,-.72)))*3.2,2.))*b;c+=vec3(.060,.055,.115)*sm*smoothstep(.12,.5,y);
c+=s*4.2*smoothstep(.04,.26,y)*(1.-bu*.85)*(1.+sm);c=mix(c,mix(vec3(.075,.065,.16),vec3(.20,.11,.18),yon*(1.-smoothstep(.0,.40,y))),bu*.55);
gl_FragColor=vec4(c*${o.gok??1.6},1.);}`});
sc.traverse(o=>{if(o.name==='hale'){const m=o.material;m.blending=T.CustomBlending;m.blendSrc=T.OneFactor;m.blendDst=T.OneFactor;m.blendSrcAlpha=T.ZeroFactor;m.blendDstAlpha=T.OneFactor;m.needsUpdate=true}});
sc.traverse(o=>{if(o.name!=='hale'&&(o.geometry?.attributes.aP&&o.geometry.attributes.aD||o.material?.blending===T.AdditiveBlending))o.layers.set(31)});
const kub=new T.Mesh(new T.IcosahedronGeometry(1,5),SH);kub.frustumCulled=false;kub.renderOrder=-10;sc.add(kub);sc.background=null;
// bina ışıkları: dış duvarlar boyunca, kameraya bakan yüzlerde
const C=await(await fetch('/campus.json')).json(),IS=[];const ic=(P,x,y)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
const isik=(k,bak,bina=o.bina,ara=o.ara||9)=>{IS.length=0;const A=[];for(const b of bina){const P=C.buildings[b].o;P.forEach((p,j)=>{const q=P[(j+1)%P.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<5)return;const n=Math.max(1,Math.round(L/ara));let nx=(q[1]-p[1])/L,ny=-(q[0]-p[0])/L;const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;if(ic(P,mx+nx,my+ny)){nx=-nx;ny=-ny}for(let i=0;i<n;i++){const u=(i+.5)/n,x=p[0]+(q[0]-p[0])*u+nx*2.1,y=p[1]+(q[1]-p[1])*u+ny*2.1,dx=k[0]-x,dy=k[1]-y,d=Math.hypot(dx,dy);const bx=bak[0]-k[0],by=bak[1]-k[1],on=-(dx*bx+dy*by)/(d*Math.hypot(bx,by));if((dx*nx+dy*ny)/d<.02||on<.55)continue;A.push([d,x,y,nx,-ny])}})}
A.sort((a,b)=>a[0]-b[0]);A.slice(0,EN).forEach(([d,x,y,nx,nz],i)=>{f.uniforms.iL.value[i].set(x,g.h(x,-y)+.4,-y,o.guc||9);f.uniforms.iN.value[i].set(nx,nz);IS.push(i)});f.uniforms.iS.value=IS.length;return A.length};
const ay=new T.HemisphereLight(0x6d74d8,0x3a2a3a,o.ay??.35);sc.add(ay);
const kur=(K,u=0)=>{const a=K.a,b=K.b||K.a,m=i=>a[i]+(b[i]-a[i])*u;const x=m(0),y=m(1);K.y0??=g.h(a[0],-a[1]);K.y1??=g.h(a[3],-a[4]);cam.position.set(x,K.y0+m(2),-y);cam.fov=m(6);cam.lookAt(m(3),K.y1+m(5),-m(4));cam.updateProjectionMatrix();cam.updateMatrixWorld();VIEW.set(cam,true);G.U.uCam.value.copy(cam.position);SH.uniforms.t.value=G.D.time};
const hazir=()=>{const L=g;L.lod(cam.position);G.w.lite?.update(cam,true);sc.userData.parked.update(cam.position,true);G.w.forest.update(cam,true);G.w.rooms.update(0,cam.position,[]);G.w.spots.update(0,cam,[]);G.w.crowd.last=null;G.w.crowd.update(0,cam.position,[])};
G.w.sky.K.exp*=o.poz||1;
return window.GE={kur,isik,hazir,IS,ciz(dt=1/30){G.D.time+=dt;G.U.uTime.value=G.D.time;post.fin.uniforms.ex.value=G.w.sky.K.exp;f.uniforms.iV.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).invert();G.w.sky.sun.shadow.needsUpdate=true;post.render(sc,cam,dt,G.D.time)},al(k=.95){return ren.domElement.toDataURL('image/jpeg',k)}}}
const KOK=fileURLToPath(new URL('..',import.meta.url)),W=t=>new Promise(r=>setTimeout(r,t)),yol=[process.env.CHROME,'/usr/bin/google-chrome','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p=>p&&existsSync(p));
if(!yol){console.error('Chrome bulunamadı. CHROME=yol ile göster.');process.exit(1)}
const v=await createServer({root:KOK,logLevel:'error',server:{port:0,host:'127.0.0.1',hmr:false,watch:null}});await v.listen();
const prof=mkdtempSync(join(tmpdir(),'sr-film-')),P=spawn(yol,['--headless=new','--remote-debugging-port=0','--user-data-dir='+prof,'--window-size=1280,720','--enable-gpu','--mute-audio','--no-first-run','about:blank']);
const son=async k=>{P.kill();await v.close().catch(()=>{});await W(500);try{rmSync(prof,{recursive:true,force:true,maxRetries:4,retryDelay:300})}catch{}process.exit(k)};setTimeout(()=>{console.error('Süre doldu');son(1)},600e3);
const s=new WebSocket(await new Promise(r=>{let b='';P.stderr.on('data',d=>{const m=(b+=d).match(/ws:\/\/\S+/);if(m)r(m[0])})}));await new Promise(r=>s.onopen=r);
let n=0;const B=new Map();s.onmessage=e=>{const m=JSON.parse(e.data),q=B.get(m.id);if(q){B.delete(m.id);m.error?q[1](new Error(m.error.message)):q[0](m.result)}};const c=(method,params={},sessionId)=>new Promise((r,x)=>{const id=++n;B.set(id,[r,x]);s.send(JSON.stringify({id,method,params,sessionId}))});
const{targetId}=await c('Target.createTarget',{url:'about:blank'}),{sessionId:S}=await c('Target.attachToTarget',{targetId,flatten:true});await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false},S);await c('Page.addScriptToEvaluateOnNewDocument',{source:"localStorage.sr_oneri=1;localStorage.sr_opt=JSON.stringify({arac:2,quality:2,hava:0,akis:0,mode:'free',sky:'night'})"},S);await c('Page.enable',{},S);await c('Page.navigate',{url:`http://127.0.0.1:${v.httpServer.address().port}/?dev&quality=2`},S);
const js=async t=>{const r=await c('Runtime.evaluate',{expression:t,awaitPromise:true,returnByValue:true,userGesture:true},S);if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description);return r.result.value};
for(let i=0;i<400&&!await js('!!window.READY').catch(()=>0);i++)await W(250);
const DENE=process.argv[2]==='deneme',K=mkdtempSync(join(tmpdir(),'sr-kare-')),D=join(KOK,'src/css/acilis'),yaz=(f,d)=>writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));
const ff=(...a)=>{const r=spawnSync('ffmpeg',['-loglevel','error','-y',...a],{stdio:['ignore','inherit','inherit']});if(r.status)throw new Error(r.error?.message||'ffmpeg hata verdi')};
try{await js('G.start()');await W(1000);await js(`(${sahne})(${JSON.stringify(AYAR)}).then(()=>1)`);
  for(const[i,p]of PLAN.entries()){await js(`(()=>{const p=window.PL=${JSON.stringify(p)};GE.kur(p,.5);GE.isik(p.a,[p.a[3],p.a[4]],p.bina,p.ara);GE.hazir();G.post.first=true;GE.ciz();GE.ciz()})()`);
    const kare=u=>js(`(()=>{GE.kur(PL,${u});GE.ciz();return GE.al(.95)})()`);if(DENE){const f=join(K,`plan${i+1}.jpg`);yaz(f,await kare(.5));console.log(f);continue}
    mkdirSync(join(K,''+i));for(let k=0;k<N;k++)yaz(join(K,''+i,String(k).padStart(3,'0')+'.jpg'),await kare(k/(N-1)));console.log('plan',i+1)}
  if(!DENE){mkdirSync(D,{recursive:true});const o='scale=1920:1080:flags=lanczos,settb=1/30',x='xfade=duration=0.8:offset=',ana=join(K,'ana.mp4');
    // üç plan birbirine erir, sonuncusu başa bağlanır
    ff(...PLAN.flatMap((_,i)=>['-framerate','30','-i',join(K,''+i,'%03d.jpg')]),'-filter_complex',`[0]${o},split[a][z];[1]${o}[b];[2]${o}[c];[a][b]${x}4.2[p];[p][c]${x}8.4[q];[q][z]${x}12.6,trim=0.8:13.4,setpts=PTS-STARTPTS,format=yuv420p`,'-c:v','libx264','-preset','veryfast','-crf','8','-r','30',ana);
    ff('-i',ana,'-an','-c:v','libsvtav1','-preset','5','-crf','43','-g','390',join(D,'gece.webm'));
    ff('-i',ana,'-an','-vf','scale=1280:-2:flags=lanczos','-c:v','libx264','-preset','slow','-crf','29','-movflags','+faststart',join(D,'gece.mp4'));
    ff('-i',ana,'-frames:v','1','-vf','scale=1600:-2','-c:v','libwebp','-quality','72',join(D,'gece.webp'));rmSync(K,{recursive:true,force:true})}
  await son(0)}catch(e){console.error(e);await son(1)}
