// Üç göğün sayıları ve gök resminin hazırlanması. Yalnız hesap: hem oyunda hem arka plan işçisinde (gokisci.js) çalışır, three.js çağırmaz
/** u, el: güneşin yönü. gri: yağmur bulutu, damla: damla parlaklığı, duman: lastik dumanı, far: far ışığı, garaj: garaj lambası, warm: sıcak renk */
export const SKIES={
  day:{file:'sky/day.hdr',u:.59497,el:47.9,sun:[1,.8796,.7157],int:3.6,env:.95,bg:.95,ground:[.21,.23,.15],fog:[.60,.72,.88],dens:.00042,haze:.00073,glow:[.22,.18,.1],exp:1.12,lit:0,gri:[.43,.47,.51],damla:.85,duman:[.62,.64,.68],far:0,garaj:0,warm:0},
  sunset:{file:'sky/sunset.hdr',u:.59985,el:9.5,sun:[1,.3813,.1070],int:3.9,env:.95,bg:.85,ground:[.20,.165,.12],fog:[.80,.62,.52],dens:.00062,haze:.0009,glow:[1.5,.62,.18],exp:.95,lit:1,gri:[.36,.31,.30],damla:.62,duman:[.50,.44,.40],far:260,garaj:16,warm:1},
  night:{gen:1,u:.62,el:38,sun:[.3968,.5395,1],int:.62,env:1,bg:1,ground:[.030,.034,.042],fog:[.030,.042,.075],dens:.00055,haze:.0008,glow:[.02,.03,.05],exp:1.5,lit:1,gri:[.020,.024,.034],damla:.16,duman:[.10,.11,.14],far:420,garaj:32,warm:0},
};
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const f32=new Float32Array(1),i32=new Int32Array(f32.buffer);
/** sayı → 16 bitlik ondalık (yalnız artı) ve geri */
export function H(v){f32[0]=v>65504?65504:v>0?v:0;const x=i32[0],e=(x>>23)-112;return e<=0?e<-10?0:(x&0x7fffff|0x800000)>>14-e:e<<10|x>>13&1023}
const FT=Float32Array.from({length:31744},(_,h)=>{const e=h>>10,m=h&1023;return e?(1+m/1024)*2**(e-15):m/1024*2**-14});export const F=h=>FT[h];
/** gece göğü: yıldızlar, ay ve ufuktaki şehir ışıkları burada hesaplanır */
function nightSky(K){const w=2048,h=1024,d=new Uint16Array(w*h*4),r=rng(1923),f=new Float32Array(w*h*3);
  for(let y=0;y<h;y++){const e=(.5-(y+.5)/h)*Math.PI,up=Math.max(0,Math.sin(e)),hz=Math.exp(-Math.abs(e)*7.5);for(let x=0;x<w;x++){const a=x/w*6.2832,o=(y*w+x)*3,c=.55+.45*Math.sin(a*1+.6)+.25*Math.sin(a*3+2),n=.5+.5*Math.sin(a*5+e*9+Math.sin(a*3+e*14)*1.7),mw=Math.exp(-((e-.75-.35*Math.sin(a+1.1))**2)*22)*(.6+.4*n);
      f[o]=.010+.012*(1-up)+hz*.115*c+mw*.010;f[o+1]=.016+.018*(1-up)+hz*.070*c+mw*.011;f[o+2]=.036+.030*(1-up)+hz*.045*c+mw*.018}}
  for(let i=0;i<5200;i++){const u=r(),e=Math.asin(r()*.98+.015),x=u*w|0,y=(.5-e/Math.PI)*h|0,m=.10+1.5*r()**12,t=r(),o=(y*w+x)*3,k=Math.min(1,e*4);f[o]+=m*k*(t<.2?1.2:.9);f[o+1]+=m*k*.95;f[o+2]+=m*k*(t<.2?.7:1.15);}
  const mx=K.u*w,my=(.5-K.el/180)*h,R=8.5;for(let y=-60;y<=60;y++)for(let x=-60;x<=60;x++){const X=(Math.round(mx)+x+w)%w,Y=Math.round(my)+y,D=Math.hypot(x*Math.cos(K.el*Math.PI/180),y),o=(Y*w+X)*3,m=D<R?3.2*(.80+.2*Math.sin(x*.9+y*.6)*Math.cos(y*.8)):0,g=.22*Math.exp(-D/9)+.03*Math.exp(-D/28);f[o]+=m+g*.8;f[o+1]+=m+g*.9;f[o+2]+=m*.95+g*1.2}
  for(let i=0;i<w*h;i++){d[i*4]=H(f[i*3]);d[i*4+1]=H(f[i*3+1]);d[i*4+2]=H(f[i*3+2]);d[i*4+3]=H(1)}
  return{d,w,h}}
const US=Float64Array.from({length:256},(_,i)=>2**(i-128)/255);
/** Radiance .hdr dosyası */
function rgbe(buf){const b=new Uint8Array(buf);let p=0,w=0,h=0;for(;;){let q=p;while(b[q]!==10){if(q++>=b.length)throw new Error('gökyüzü okunamadı')}const s=String.fromCharCode(...b.subarray(p,q));p=q+1;const m=/^-Y (\d+) \+X (\d+)/.exec(s);if(m){h=+m[1];w=+m[2];break}}
  const d=new Uint16Array(w*h*4),L=new Uint8Array(w*4),one=H(1);for(let y=0;y<h;y++){if(b[p]!==2||b[p+1]!==2||(b[p+2]<<8|b[p+3])!==w)throw new Error('gökyüzü biçimi tanınmadı');p+=4;
    for(let i=0;i<w*4;){let n=b[p++];if(n>128){const v=b[p++];for(n-=128;n--;)L[i++]=v}else for(;n--;)L[i++]=b[p++]}
    for(let x=0,o=y*w*4;x<w;x++,o+=4){const k=US[L[x+w*3]];d[o]=H(L[x]*k);d[o+1]=H(L[x+w]*k);d[o+2]=H(L[x+w*2]*k);d[o+3]=one}}return{d,w,h}}
/** telefon ve "Hızlı" kalite: logaritmik eğriyle sıkıştırılmış gökyüzü (tools/build-mobile.py) */
async function kucuk(blob){const im=await createImageBitmap(blob),w=im.width,h=im.height;let c;if(typeof OffscreenCanvas!=='undefined')c=new OffscreenCanvas(w,h);else{c=document.createElement('canvas');c.width=w;c.height=h}const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);im.close();const p=g.getImageData(0,0,w,h).data;c.width=c.height=0;
  const L=new Uint16Array(256),K=Math.log2(1+60*64);for(let i=0;i<256;i++)L[i]=H((2**(i/255*K)-1)/64);const d=new Uint16Array(w*h*4),one=H(1);for(let i=0;i<d.length;i+=4){d[i]=L[p[i]];d[i+1]=L[p[i+1]];d[i+2]=L[p[i+2]];d[i+3]=one}return{d,w,h}}
/** satırları alttan üste çevir: ekran kartına parça parça, çevirmeden gider */
function ters(d,w,h){const n=w*4,t=new Uint16Array(n);for(let y=0;y<h>>1;y++){const a=y*n,b=(h-1-y)*n;t.set(d.subarray(a,a+n));d.copyWithin(a,b,b+n);d.set(t,b)}}
/** gök resmi (d) ve ortam ışığı için küçük kopyası (e). url: dosyanın tam adresi, ew: küçük kopyanın eni */
export async function gokHazirla({name,url,small,ew}){const K=SKIES[name];let r;if(K.gen)r=nightSky(K);else{const y=await fetch(url);if(!y.ok)throw new Error('gökyüzü inmedi');r=small?await kucuk(await y.blob()):rgbe(await y.arrayBuffer())}
  const{d,w,h}=r,cap=H(60);for(let i=0;i<d.length;i++)if((i&3)!==3&&d[i]>cap)d[i]=cap; // güneş diskini kıs: doğrudan ışığı SunLight veriyor
  // ortam ışığı: alt yarı yerine zemin rengi
  const eh=ew/2,f=w/ew,e=new Uint16Array(ew*eh*4),one=H(1),capE=H(14);for(let y=0;y<eh;y++){const v=(y+.5)/eh,m=Math.min(1,(v-.5)*26);for(let x=0;x<ew;x++){const o=(y*ew+x)*4;for(let k=0;k<3;k++){let q=Math.min(capE,d[(Math.floor(y*f)*w+Math.floor(x*f))*4+k]);if(v>.5)q=H(F(q)*(1-m)+K.ground[k]*m);e[o+k]=q}e[o+3]=one}}
  ters(d,w,h);ters(e,ew,eh);return{d,w,h,e,ew,eh}}
