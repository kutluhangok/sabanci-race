// Motor ve lastik sesinin üretildiği yer: ses iş parçacığında örnek örnek çalışır (AudioWorklet), metin olarak yüklenir. Kuran ve ayarlayan audio.js
/** araca göre [silindir, karakter 0 aile arabası - 1 yarış arabası]; listede yoksa SES0 */
export const SES={'Şahmeran':[6,.9],Poyraz:[8,1],Karaca:[6,.75],p308:[4,.15],b320:[4,.2],kalos:[4,.2],corsa:[3,.25],i20:[3,.25],jetta:[4,.2],byd:[4,.05],qashqai:[4,.1],vitara:[4,.3],b216:[3,.3],city:[4,.2]},SES0=[4,.4];
export const sesOf=sp=>SES[sp?.kind]||SES[sp?.name]||SES0;
export const ISLEM=`const res=(s,x,f,q,fs)=>{const w=2*Math.PI*f/fs,r=1-w/(2*q),y=x*(1-r)+2*r*Math.cos(w)*s[0]-r*r*s[1];s[1]=s[0];s[0]=y;return y};
// egzoz patlaması: altı kısa ses açılışta bir kez üretilir, sonra yalnız çalınır
const PATN=sampleRate*.045|0,PAT=Array.from({length:6},()=>{const A=new Float32Array(PATN),a=[0,0],b=[0,0];let z=.5+Math.random();for(let i=0;i<PATN;i++){z*=.9965;const x=(Math.random()*2-1)*z,s=Math.min(1,(PATN-i)/400);A[i]=(res(a,x,240,1.4,sampleRate)*3.2+res(b,x,980,2,sampleRate)*1.5)*s}return A});
const P=(name,defaultValue)=>({name,defaultValue,automationRate:'k-rate'});
class E extends AudioWorkletProcessor{static get parameterDescriptors(){return[P('rpm',900),P('load',0),P('cyl',6),P('kar',.5),P('acik',1)]}
constructor(){super();this.p=0;this.r=900;this.l=0;this.o=0;this.s=[0,1,2,3].map(()=>[0,0]);this.lp=0;this.hp=0;this.j=[...Array(12)].map(()=>.84+Math.random()*.32);this.d=[...Array(12)].map(()=>Math.random()-.5);this.w=0;this.pat=0;this.C=[];this.m=0;this.g=1}
process(_,o,Q){const O=o[0][0],R=Q.rpm[0],L=Q.load[0],C=Q.cyl[0]|0,K=Q.kar[0],A=Q.acik[0]>.5?1:0,fs=sampleRate,S=this.s;
// duyulmayan motor hesaplanmaz; açılınca devrini hemen alır
if(!A&&this.g<.001){this.g=0;this.r=R;this.l=this.o=L;this.pat=0;this.C.length=0;O.fill(0);return true}
// sıfıra inen sayılar tam sıfırlanır: aşırı küçük sayıyla işlem çok yavaştır
if(Math.abs(L-this.l)<1e-6)this.l=L;if(Math.abs(L-this.o)<1e-6)this.o=L;if(this.pat<.001)this.pat=0;
for(let i=0;i<O.length;i++){this.g+=(A-this.g)*.002;this.r+=(R-this.r)*.0016;this.l+=(L-this.l)*.003;const n=Math.random()*2-1;this.w+=(n-this.w)*.0009;
// rölantide devir hafifçe gezinir; pat: yüksek devirde gaz kesilince egzozda kalan yakıt
const r=this.r*(1+this.w*(this.r<1500?.55:.10)),l=this.l;this.o+=(l-this.o)*.00012;if(r>3600&&this.o-l>.22)this.pat=Math.min(1,this.pat+.0006*K);else this.pat*=.99997;
const f=r/120;this.p+=f/fs;if(this.p>=1)this.p-=1;const q=this.p*C,k=q|0;let t=q-k+this.d[k]*(C===8?.16:.05);if(t<0)t=0;const amp=this.j[k];
let x=amp*(Math.exp(-t*(5.5-l*2.2))*Math.sin(6.283*t*(1.25+l*.55))*1.3+(t<.10?(1-t*10)*.7*(.25+l):0));x+=n*Math.exp(-t*9)*(.05+.22*l);x+=Math.sin(6.283*this.p*2)*.16+Math.sin(6.283*this.p*C*.5)*.13;
const g=r/7500,em=res(S[3],n*(.35+.65*Math.exp(-t*4)),300+r*.085,1.6,fs)*l*l*(1.1+1.6*K)*g; // emme: gazda boğuk hırıltı
if(this.pat>.03&&this.C.length<4&&Math.random()<this.pat*46/fs)this.C.push([PAT[Math.random()*6|0],0]);let pt=0;for(let c=this.C.length-1;c>=0;c--){const q=this.C[c];pt+=q[0][q[1]++];if(q[1]>=PATN)this.C.splice(c,1)}
this.m+=r/60*7.3/fs;if(this.m>1)this.m-=1; // dişli vınlaması
let y=x*.55+res(S[0],x,(150+30*K)+r*.018,3.2,fs)*2.1+res(S[1],x,520+r*.075,3.6,fs)*(.35+.25*K+1.2*l)+res(S[2],x,1500+r*.16,4,fs)*(.12+.75*l*g)*(.55+.55*K)+em+Math.sin(6.283*this.m)*.05*g*g;
const co=.05+(.20+.12*K)*l+.20*g;this.lp+=(y-this.lp)*Math.min(.9,co);this.hp+=(this.lp-this.hp)*.004;O[i]=Math.tanh((this.lp-this.hp)*(1.05+.12*K+l*.9)+pt)*.55*(.42+.58*l+.15*g+.5*this.pat)*this.g}return true}}
class T extends AudioWorkletProcessor{static get parameterDescriptors(){return[P('kay',0),P('hiz',0),P('islak',0)]}
constructor(){super();this.k=0;this.a=0;this.b=0;this.w=0;this.v=0;this.u=0;this.s=[0,1,2,3,4].map(()=>[0,0])}
process(_,o,Q){const O=o[0][0],K=Q.kay[0],V=Q.hiz[0],I=Q.islak[0],fs=sampleRate,S=this.s;if(K<.002&&this.k<.002){O.fill(0);return true}
for(let i=0;i<O.length;i++){this.k+=(K-this.k)*.0006;const k=this.k,n=Math.random()*2-1;this.w+=(n-this.w)*.0012;this.v+=(n-this.v)*.00016;this.u+=(n-this.u)*.02;
// lastik yola yapışıp bırakır: perdesi titreyen iki testere dişi, iki yankı
const f=(590+V*2.6+k*110)*(1+this.w*1.5+this.v*2.2);this.a+=f/fs;if(this.a>1)this.a-=1;this.b+=f*1.083/fs;if(this.b>1)this.b-=1;
const h=Math.min(1,Math.max(0,(k-.22)/.5)),c=h*h*(3-2*h)*(1-.88*I),t=((this.a*2-1)+(this.b*2-1)*.7)*(.62+3.2*this.u);
const sq=res(S[0],t,f*1.02,5,fs)*2.0+res(S[1],t,f*2.06,6,fs)*.8;
const sur=res(S[2],n,430+V*3,1.1,fs)*2.2+res(S[3],n,900,1.6,fs)*k*1.1,su=res(S[4],n,2600,.8,fs)*I*1.2; // sürtünme; ıslakta su hışırtısı
O[i]=Math.tanh(sq*c*.42+sur*k*(1-.35*I)+su*k*.8)*.8}return true}}
registerProcessor('eng',E);registerProcessor('las',T)`;
