// Prosedürel otomobil gövdesi: kesit eğrilerinden gövde, panel/cam/far maskesi, jant ve lastik
import * as THREE from 'three';
import {VIEW,U,patch,Geo,clamp,lerp,smooth,canvasTex,yukle} from '../core.js';
import {COLORS,RIMS,dress,plain} from './tune.js';
import {diskKur} from './teker.js';
import {govdeTemas,temasCok,temasKur,temasUzak} from './temas.js';
import {PHONE} from '../device.js';

// Doğal kübik eğri
function spline(P){const n=P.length,x=P.map(p=>p[0]),y=P.map(p=>p[1]),m=new Array(n);const d=[];for(let i=0;i<n-1;i++)d.push((y[i+1]-y[i])/(x[i+1]-x[i]));m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++){const a=x[i]-x[i-1],b=x[i+1]-x[i];m[i]=d[i-1]*d[i]<=0?0:(a*d[i]+b*d[i-1])/(a+b)}
  return t=>{if(t<=x[0])return y[0];if(t>=x[n-1])return y[n-1];let i=0;while(t>x[i+1])i++;const h=x[i+1]-x[i],u=(t-x[i])/h,u2=u*u,u3=u2*u;return y[i]*(2*u3-3*u2+1)+m[i]*h*(u3-2*u2+u)+y[i+1]*(-2*u3+3*u2)+m[i+1]*h*(u3-u2)}}

/** Gövde tarifleri. x ileri (metre), yükseklikler yerden. */
export const BODIES={
  coupe:{ // alçak, uzun kaputlu spor coupe
    front:2.27,rear:-2.23,fa:1.36,ra:-1.33,wr:.345,ar:.405,track:.80,tw:.25,
    W:[[-2.23,.80],[-2.1,.90],[-1.75,.955],[-1.3,.972],[-.7,.945],[0,.930],[.7,.935],[1.35,.955],[1.8,.925],[2.1,.83],[2.27,.70]],
    B:[[-2.23,.36],[-2.0,.24],[-1.5,.17],[1.6,.15],[2.0,.15],[2.27,.19]],
    S:[[-2.23,.88],[-1.9,.935],[-1.35,.945],[-.8,.895],[0,.845],[.7,.825],[1.3,.805],[1.7,.755],[2.05,.655],[2.27,.56]],
    T:[[-2.23,.93],[-2.0,.975],[-1.7,1.015],[-1.2,1.145],[-.7,1.255],[-.2,1.292],[.15,1.268],[.55,1.115],[.95,.905],[1.1,.872],[1.5,.835],[1.9,.735],[2.12,.64],[2.27,.555]],
    G:[[-2.23,.60],[-1.75,.55],[-1.1,.535],[-.4,.565],[.1,.565],[.6,.60],[1.0,.66],[1.5,.62],[2.27,.45]],
    belt:[[-2.23,.70],[-1.6,.735],[-.9,.775],[0,.795],[.7,.79],[1.1,.75],[1.6,.70],[2.27,.55]],
    wind:[.98,.20],rwin:[-.62,-1.62],side:[.80,-1.28],door:[.72,-.52],hoodEnd:2.02,boot:-1.72},
  super:{ // ortadan motorlu, çok alçak süper spor (yalnızca Öğrenci Birliği önünde sergilenir)
    front:2.27,rear:-2.25,fa:1.36,ra:-1.31,wr:.35,ar:.402,track:.835,tw:.29,
    W:[[-2.25,.86],[-2.05,.95],[-1.7,1.0],[-1.25,1.015],[-.7,.965],[0,.930],[.7,.945],[1.35,.985],[1.8,.95],[2.1,.85],[2.27,.70]],
    B:[[-2.25,.34],[-2.0,.20],[-1.5,.13],[1.6,.11],[2.0,.11],[2.27,.14]],
    S:[[-2.25,.86],[-1.9,.915],[-1.35,.905],[-.8,.845],[0,.775],[.7,.755],[1.3,.745],[1.7,.685],[2.05,.585],[2.27,.49]],
    T:[[-2.25,.90],[-2.0,.945],[-1.6,.965],[-1.1,1.02],[-.6,1.095],[-.15,1.145],[.2,1.135],[.6,1.03],[1.0,.875],[1.3,.785],[1.65,.71],[2.0,.605],[2.27,.495]],
    G:[[-2.25,.45],[-1.6,.42],[-1.0,.48],[-.4,.53],[.1,.55],[.6,.60],[1.1,.66],[1.6,.60],[2.27,.42]],
    belt:[[-2.25,.66],[-1.6,.66],[-.9,.73],[0,.77],[.7,.76],[1.2,.72],[1.7,.66],[2.27,.52]],
    wind:[1.24,.36],rwin:[-.42,-1.30],side:[.98,-.62],door:[.92,-.40],hoodEnd:2.04,boot:-1.50},
  suv:{front:2.08,rear:-2.02,fa:1.31,ra:-1.28,wr:.35,ar:.405,track:.765,tw:.215,
    W:[[-2.02,.80],[-1.87,.88],[-1.3,.90],[0,.885],[1.3,.90],[1.75,.86],[1.95,.77],[2.08,.64]],
    B:[[-2.02,.40],[-1.7,.30],[1.65,.28],[2.08,.32]],
    S:[[-2.02,1.05],[-1.6,1.09],[-1,1.07],[0,1.03],[.9,1.0],[1.4,.965],[1.8,.87],[2.08,.70]],
    T:[[-2.02,1.12],[-1.93,1.30],[-1.76,1.49],[-1.4,1.55],[-.6,1.585],[-.1,1.57],[.3,1.47],[.75,1.22],[1.0,1.085],[1.4,1.03],[1.82,.90],[2.08,.71]],
    G:[[-2.02,.62],[-1.4,.62],[0,.62],[.6,.64],[1.1,.64],[2.08,.44]],
    belt:[[-2.02,.71],[-1,.755],[0,.765],[.9,.75],[1.5,.68],[2.08,.52]],
    wind:[.98,.18],rwin:[-1.74,-1.95],side:[.78,-1.62],door:[.72,-.25],hoodEnd:1.88,boot:-1.99},
  hatch:{front:2.02,rear:-2.0,fa:1.28,ra:-1.26,wr:.31,ar:.36,track:.745,tw:.205,
    W:[[-2.0,.78],[-1.85,.86],[-1.3,.888],[0,.875],[1.28,.88],[1.7,.84],[1.9,.75],[2.02,.62]],
    B:[[-2.0,.32],[-1.7,.22],[1.6,.19],[2.02,.23]],
    S:[[-2.0,.95],[-1.6,1.0],[-1,.985],[0,.94],[.9,.91],[1.4,.87],[1.8,.77],[2.02,.64]],
    T:[[-2.0,1.02],[-1.9,1.18],[-1.72,1.36],[-1.4,1.435],[-.6,1.475],[-.1,1.46],[.3,1.36],[.75,1.12],[1.0,.985],[1.4,.93],[1.8,.80],[2.02,.64]],
    G:[[-2.0,.60],[-1.4,.60],[0,.60],[.6,.62],[1.1,.62],[2.02,.42]],
    belt:[[-2.0,.70],[-1,.745],[0,.755],[.9,.74],[1.5,.66],[2.02,.5]],
    wind:[.98,.18],rwin:[-1.70,-1.93],side:[.78,-1.62],door:[.72,-.25],hoodEnd:1.82,boot:-1.97},
  sedan:{front:2.3,rear:-2.3,fa:1.42,ra:-1.38,wr:.325,ar:.378,track:.78,tw:.215,
    W:[[-2.3,.76],[-2.1,.87],[-1.4,.915],[0,.90],[1.42,.91],[1.9,.865],[2.15,.76],[2.3,.62]],
    B:[[-2.3,.33],[-1.9,.22],[1.8,.18],[2.3,.22]],
    S:[[-2.3,.90],[-1.9,.97],[-1.2,.965],[0,.92],[.9,.89],[1.5,.85],[2,.75],[2.3,.61]],
    T:[[-2.3,.95],[-2.0,1.03],[-1.65,1.08],[-1.2,1.27],[-.75,1.41],[-.2,1.45],[.15,1.42],[.6,1.22],[1.0,.985],[1.5,.915],[2,.79],[2.3,.61]],
    G:[[-2.3,.58],[-1.5,.56],[-.4,.59],[.2,.59],[1.0,.64],[2.3,.42]],
    belt:[[-2.3,.68],[-1.3,.745],[0,.765],[.9,.76],[1.5,.68],[2.3,.5]],
    wind:[1.0,.20],rwin:[-.78,-1.60],side:[.80,-1.40],door:[.72,-.22],hoodEnd:2.05,boot:-1.68},
};

/* Gerçek ölçülerden gövde üretimi: uzunluk, genişlik, yükseklik, dingil açıklığı, ön çıkıntı ve hat noktaları (metre) */
function mkBody({L,W,H,wb,fo,ty,sh,hc,hn,cw,wt,rt,rb,dk,te,rm=-.5,gc=.20,wr=.33,gw=.62,st,cap=0,rv,...x}){
  const F=L/2,R=-L/2,fa=F-fo,ra=fa-wb,w=W/2-.024,g=W/1.776,sed=ty==='sedan',mid=(a,b,t)=>a+(b-a)*t;
  const T=sed?[[R,te],[R+.28,mid(te,dk,.7)],[rb-.04,dk],[mid(rb,rt,.5),mid(dk,H,.62)],[rt,H-.035],[rm+.25,H],[wt,H-.032],[mid(wt,cw,.5),mid(H,hc,.44)],[cw+.02,hc+.018],[mid(cw,F,.45),hc-.055],[F-.27,hn+.135],[F,hn]]
    :[[R,te],[R+.09,mid(te,H,cap?.55:ty==='hatch'?.24:.34)],[R+(rv??.27),mid(te,H,cap?.86:ty==='hatch'?.70:.74)],[rt,H-.025],[rm,H],[wt,H-.032],[mid(wt,cw,.5),mid(H,hc,.44)],[cw+.02,hc+.018],[mid(cw,F,.45),hc-.055],[F-.25,hn+.135],[F,hn]];
  return{front:F,rear:R,fa,ra,wr,ar:wr+.052,track:W/2-.135,tw:.215,ty,H,
    W:[[R,w*.87],[R+.16,w*.965],[ra,w],[0,w*.985],[fa,w*.995],[F-.32,w*.95],[F-.12,w*.85],[F,w*.70]],
    B:[[R,gc+.12],[R+.3,gc+.02],[F-.42,gc-.01],[F,gc+.03]],
    S:[[R,te-.06],[R+.4,sh+.02],[ra+.3,sh+.01],[0,sh-.035],[cw-.06,hc-.07],[mid(cw,F,.45),hc-.105],[F-.24,hn+.11],[F,hn]],T,
    G:sed?[[R,.58*g],[-1.5,.565*g],[-.4,.60*g],[.2,.60*g],[1.0,.65*g],[F,.42*g]]:[[R,gw*g],[-.2,gw*g],[.6,(gw+.02)*g],[1.1,(gw+.02)*g],[F,.42*g]],
    belt:[[R,.70*g],[-1.1,.745*g],[0,.757*g],[.9,.745*g],[1.5,.67*g],[F,.5*g]],
    wind:[cw,wt],rwin:sed?[rt+.02,rb+.04]:[R+(rv??.27)+.03,R+.07],side:[cw-.19,sed?rb+.24:R+(cap?.28:ty==='hatch'?.66:.46)],door:[cw-.26,-.22],hoodEnd:F-.21,boot:sed?rb-.06:R+.03,qp:ra+.10,lh:[hn+.10,te+.02],st,...x}}
Object.assign(BODIES,{
  p308:mkBody({L:4.367,W:1.852,H:1.44,wb:2.675,fo:.87,ty:'hatch',sh:.97,hc:.99,hn:.68,cw:1.0,wt:.14,rt:-1.32,rv:.52,te:1.03,wr:.335,sp:10,st:{g:[[[-.46,.655],[.46,.655],[.56,.50],[.44,.33],[-.44,.33],[-.56,.50]],[[-.74,.285],[.74,.285],[.68,.215],[-.68,.215]]],l:[[.52,.735],[.84,.765],[.86,.70],[.56,.665]],d:[[[.83,.68],[.80,.56],[.72,.39]],[[.56,.70],[.82,.735]]],rb:[[-.84,.985],[.84,.985],[.82,.875],[-.82,.875]],rd:[[[.52,.90],[.58,.96]],[[.63,.90],[.69,.96]],[[.74,.90],[.80,.96]]],low:.40}}),
  b320:mkBody({L:4.624,W:1.811,H:1.43,wb:2.81,fo:.79,ty:'sedan',sh:.935,hc:.965,hn:.66,cw:.80,wt:.02,rt:-.98,rb:-1.66,dk:1.075,te:.985,rm:-.45,wr:.325,sp:9,st:{k:[[[.035,.665],[.29,.69],[.33,.61],[.27,.505],[.06,.505]],[[.52,.41],[.80,.44],[.80,.29],[.58,.27]]],g:[[[-.44,.385],[.44,.385],[.40,.255],[-.40,.255]]],l:[[.37,.695],[.82,.745],[.85,.655],[.42,.585]],o:[[.53,.64],[.70,.665]],r:[[.42,.945],[.82,.955],[.85,.72],[.66,.74],[.64,.835],[.42,.85]],rd:[[[.45,.895],[.70,.90],[.80,.76]]],low:.34}}),
  kalos:mkBody({L:4.235,W:1.67,H:1.495,wb:2.48,fo:.80,ty:'sedan',sh:.985,hc:1.04,hn:.70,cw:1.04,wt:.26,rt:-.92,rb:-1.50,dk:1.115,te:1.02,rm:-.35,wr:.29,sp:7,st:{g:[[[-.33,.715],[.33,.715],[.29,.645],[-.29,.645]],[[-.27,.625],[.27,.625],[.24,.57],[-.24,.57]],[[-.55,.42],[.55,.42],[.50,.27],[-.50,.27]]],l:[[.38,.745],[.72,.83],[.79,.72],[.70,.615],[.43,.60]],o:[[.50,.67],[.65,.705]],r:[[.50,1.03],[.78,1.02],[.80,.76],[.60,.76]],rd:[[[.58,.92],[.76,.92]]],low:.30}}),
  corsa:mkBody({L:4.06,W:1.765,H:1.433,wb:2.538,fo:.82,ty:'hatch',sh:.965,hc:1.0,hn:.68,cw:.92,wt:.08,rt:-1.22,rv:.44,te:1.02,wr:.32,sp:5,st:{g:[[[-.80,.745],[.80,.745],[.82,.60],[.50,.575],[-.50,.575],[-.82,.60]],[[-.56,.43],[.56,.43],[.48,.26],[-.48,.26]]],l:[[.50,.725],[.81,.735],[.82,.625],[.56,.61]],d:[[[.52,.66],[.60,.715],[.80,.72]]],r:[[.40,.955],[.82,.985],[.83,.86],[.46,.85]],rd:[[[.46,.90],[.62,.945],[.80,.945]]],low:.36}}),
  i20:mkBody({L:4.04,W:1.775,H:1.45,wb:2.58,fo:.80,ty:'hatch',sh:.98,hc:1.0,hn:.68,cw:.92,wt:.08,rt:-1.24,rv:.42,te:1.03,wr:.318,sp:8,st:{g:[[[-.50,.60],[.50,.60],[.66,.45],[.52,.29],[-.52,.29],[-.66,.45]]],l:[[.44,.72],[.83,.765],[.85,.675],[.52,.635]],d:[[[.50,.69],[.80,.73]],[[.80,.52],[.74,.34]]],r:[[.48,.99],[.82,1.0],[.85,.82],[.62,.80],[.56,.88]],rb:[[-.60,.905],[.60,.905],[.60,.875],[-.60,.875]],rd:[[[.52,.955],[.76,.955],[.62,.86],[.80,.85]]],low:.38}}),
  jetta:mkBody({L:4.659,W:1.778,H:1.48,wb:2.651,fo:.88,ty:'sedan',sh:.98,hc:1.015,hn:.68,cw:1.0,wt:.20,rt:-.98,rb:-1.68,dk:1.115,te:1.02,rm:-.4,wr:.318,sp:10,st:{g:[[[-.40,.69],[.40,.69],[.38,.635],[-.38,.635]],[[-.38,.622],[.38,.622],[.36,.575],[-.36,.575]],[[-.70,.41],[.70,.41],[.62,.27],[-.62,.27]]],l:[[.41,.705],[.82,.745],[.84,.64],[.46,.57]],o:[[.54,.645],[.70,.675]],r:[[.44,.98],[.83,.985],[.85,.80],[.46,.80]],rd:[[[.50,.90],[.80,.905],[.80,.84]]],low:.32}}),
  byd:mkBody({L:4.775,W:1.89,H:1.655,wb:2.765,fo:.935,ty:'suv',sh:1.055,hc:1.09,hn:.74,cw:1.06,wt:.14,rt:-1.60,te:1.12,gc:.24,wr:.362,sp:10,gw:.60,st:{g:[[[-.52,.50],[.52,.50],[.66,.38],[.56,.28],[-.56,.28],[-.66,.38]]],k:[[[.72,.54],[.83,.56],[.83,.36],[.76,.34]]],l:[[.44,.79],[.85,.835],[.88,.735],[.56,.70]],d:[[[.46,.765],[.84,.80],[.86,.60]],[[.52,.72],[.78,.745]]],rb:[[-.86,1.02],[.86,1.02],[.86,.92],[.50,.90],[-.50,.90],[-.86,.92]],rd:[[[.02,.965],[.40,.965],[.60,.94],[.84,.985]]],low:.44}}),
  qashqai:mkBody({L:4.425,W:1.835,H:1.61,wb:2.665,fo:.88,ty:'suv',sh:1.03,hc:1.07,hn:.74,cw:1.0,wt:.12,rt:-1.42,te:1.09,gc:.25,wr:.352,sp:5,gw:.60,st:{g:[[[-.56,.72],[.56,.72],[.64,.52],[.50,.34],[-.50,.34],[-.64,.52]],[[-.66,.28],[.66,.28],[.60,.23],[-.60,.23]]],l:[[.50,.80],[.86,.845],[.87,.765],[.58,.725]],d:[[[.58,.71],[.66,.62],[.74,.62]],[[.74,.71],[.80,.62],[.84,.62]],[[.56,.77],[.84,.81]]],r:[[.46,1.05],[.85,1.06],[.87,.91],[.52,.90]],rd:[[[.50,1.0],[.66,1.0],[.60,.94],[.82,.94]]],low:.44}}),
  vitara:mkBody({L:4.06,W:1.72,H:1.66,wb:2.48,fo:.74,ty:'suv',cap:1,rv:.16,sh:1.075,hc:1.115,hn:.88,cw:.82,wt:.36,rt:-1.72,te:1.14,gc:.30,wr:.352,sp:5,gw:.635,st:{g:[[[-.42,.845],[.42,.845],[.42,.70],[-.42,.70]],[[-.62,.50],[.62,.50],[.58,.38],[-.58,.38]]],l:[[.46,.86],[.76,.875],[.78,.715],[.46,.705]],o:[[.60,.785]],r:[[.64,.98],[.80,.98],[.80,.70],[.64,.70]],rd:[[[.72,.95],[.72,.86]]],low:.34,sl:6}}),
  b216:mkBody({L:4.526,W:1.80,H:1.42,wb:2.67,fo:.86,ty:'sedan',sh:.945,hc:.985,hn:.68,cw:.93,wt:.10,rt:-.92,rb:-1.80,dk:1.075,te:1.01,rm:-.4,wr:.33,sp:9,st:{k:[[[.03,.70],[.33,.715],[.39,.61],[.31,.475],[.05,.475]],[[.60,.43],[.82,.46],[.82,.29],[.68,.28]]],g:[[[-.46,.385],[.46,.385],[.42,.265],[-.42,.265]]],l:[[.42,.72],[.84,.775],[.86,.685],[.48,.61]],d:[[[.52,.625],[.56,.685],[.63,.64]],[[.68,.655],[.72,.72],[.80,.675]]],r:[[.34,.985],[.83,1.0],[.86,.86],[.62,.84],[.58,.92],[.34,.93]],rd:[[[.38,.957],[.66,.955],[.80,.89]]],low:.38}}),
  city:mkBody({L:4.553,W:1.748,H:1.467,wb:2.6,fo:.87,ty:'sedan',sh:.985,hc:1.01,hn:.74,cw:1.02,wt:.20,rt:-.92,rb:-1.72,dk:1.105,te:1.045,rm:-.35,wr:.305,sp:14,st:{g:[[[-.47,.70],[.47,.70],[.50,.655],[.40,.60],[-.40,.60],[-.50,.655]],[[-.50,.43],[.50,.43],[.60,.30],[-.60,.30]]],c:[[[-.84,.845],[-.46,.79],[.46,.79],[.84,.845],[.84,.825],[.50,.735],[.44,.70],[-.44,.70],[-.50,.735],[-.84,.825]]],k:[[[.62,.49],[.80,.52],[.81,.36],[.68,.31]]],l:[[.50,.725],[.84,.82],[.86,.72],[.76,.655],[.52,.65]],lc:'#ff0005',d:[[[.54,.722],[.83,.803]],[[.56,.675],[.62,.677]],[[.66,.68],[.71,.685]],[[.75,.695],[.79,.71]]],o:[[.735,.425]],oy:.55,r:[[.40,.955],[.84,1.01],[.86,.87],[.80,.82],[.47,.82]],rd:[[[.44,.935],[.50,.845],[.77,.845],[.835,.95]]],low:.31,pl:[.52,.80]}}),
  duster:mkBody({L:4.341,W:1.804,H:1.63,wb:2.673,fo:.84,ty:'suv',sh:1.06,hc:1.105,hn:.82,cw:.94,wt:.20,rt:-1.52,te:1.12,gc:.29,wr:.358,sp:5,gw:.62,st:{g:[[[-.80,.80],[.80,.80],[.76,.64],[-.76,.64]],[[-.64,.52],[.64,.52],[.58,.36],[-.58,.36]]],l:[[.50,.79],[.82,.80],[.82,.66],[.54,.65]],d:[[[.52,.72],[.66,.72],[.80,.78]],[[.66,.72],[.80,.665]]],r:[[.60,1.07],[.84,1.07],[.85,.82],[.62,.82]],rd:[[[.64,.95],[.72,.95],[.82,1.03]],[[.72,.95],[.82,.86]]],low:.46}}),
});

function shell(D,nx,nv,R=7){
  const f={};for(const k of['W','B','S','T','G','belt'])f[k]=spline(D[k]);
  const sec=x=>{const W=f.W(x),B=f.B(x),S=f.S(x),T=Math.max(f.T(x),S+.004),G=f.G(x),bl=f.belt(x),house=smooth(.03,.17,T-S);
    // kesit denetim noktaları: [yarı genişlik, yükseklik]
    const p=[[W*.90,B],[W*.965,B+.035],[W*.972,B+(S-B)*.28],[W*.985,B+(S-B)*.58],[W,S-(S-B)*.17],[W*.985,S-.045],[W*.93,S+.004],
      [lerp(W*.80,bl,house),lerp(lerp(S,T,.30),S+.028,house)],[lerp(W*.62,(bl*.55+G*.45),house),lerp(lerp(S,T,.62),lerp(S,T,.48),house)],[lerp(W*.44,G,house),lerp(lerp(S,T,.86),T-.052,house)],[lerp(W*.26,G*.72,house),lerp(lerp(S,T,.97),T-.012,house)],[0,T]];
    return p};
  // Kesit boyunca Catmull-Rom
  const cr=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
  const evalSec=(p,v)=>{const n=p.length-1,q=v*n,i=Math.min(n-1,Math.floor(q)),t=q-i,A=p[Math.max(0,i-1)],B=p[i],C=p[i+1],E=i+2>n?[-p[n-1][0],p[n-1][1]]:p[i+2];return[Math.max(0,cr(A[0],B[0],C[0],E[0],t)),cr(A[1],B[1],C[1],E[1],t)]};
  const P=[],X=[];for(let i=0;i<=nx;i++){const u=i/nx;X.push(lerp(D.rear,D.front,.5-.5*Math.cos(Math.PI*(u*.72+.14))/Math.cos(Math.PI*.14)))}
  const rows=nv*2+1;const pt=(x,j)=>{const v=1-Math.abs(j-nv)/nv,s=j<=nv?1:-1;let[y,h]=evalSec(sec(x),v);
    // çamurluk kabarıklığı
    for(const a of[D.fa,D.ra]){const d=Math.hypot((x-a),(h-D.wr)*1.05),b=Math.exp(-Math.pow((d-D.ar-.03)/.17,2))*smooth(-.1,.3,h)*(h<f.S(x)+.02?1:0);y+=b*(a<0?.034:.024)}
    return[x,h,y*s]};
  for(const x of X)for(let j=0;j<rows;j++)P.push(...pt(x,j));
  const I=[];for(let i=0;i<nx;i++)for(let j=0;j<rows-1;j++){const a=i*rows+j;I.push(a,a+rows,a+1,a+1,a+rows,a+rows+1)}
  // ön ve arka kapaklar: kesiti merkeze doğru hafif bombeyle kapat
  const cap=(i0,dir)=>{let prev=[];for(let j=0;j<rows;j++)prev.push(i0*rows+j);const base=prev.map(k=>[P[k*3],P[k*3+1],P[k*3+2]]),B=f.B(base[0][0]),T=base[nv][1],cy=(B+T)/2;
    for(let r=1;r<=R;r++){const s=1-r/R,cur=[];for(let j=0;j<rows;j++){const b=base[j];cur.push(P.length/3);P.push(b[0]+dir*.055*Math.sqrt(1-s*s),cy+(b[1]-cy)*s,b[2]*s)}
      for(let j=0;j<rows-1;j++){const a=prev[j],b=prev[j+1],c=cur[j],d=cur[j+1];if(dir>0)I.push(a,c,b,b,c,d);else I.push(a,b,c,b,d,c)}{const a=prev[rows-1],b=prev[0],c=cur[rows-1],d=cur[0];if(dir>0)I.push(a,c,b,b,c,d);else I.push(a,b,c,b,d,c)}prev=cur}};
  cap(nx,1);cap(0,-1);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  // yön: normaller dışarı bakmalı
  const p=g.attributes.position,n=g.attributes.normal;let s=0;for(let i=0;i<p.count;i++)s+=n.getZ(i)*Math.sign(p.getZ(i));if(s<0){for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}g.setIndex(I);g.computeVertexNormals()}
  return{g,f,sec,evalSec};
}

/* Maske dokusu kanalları: R=cam, G=derz/siyah plastik, B=far(ön) / stop(arka) ; dört izdüşüm tek atlasta
   üst yarı: yan (x: -2.4..2.4, y: 0..1.6), alt yarı: üst görünüş | ön | arka */
function maskTex(D,f,kind,N){
  const sport=kind==='coupe'||kind==='super';
  const S=2048;return canvasTex(S,S,g=>{
    g.fillStyle='#000';g.fillRect(0,0,S,S);g.lineJoin='round';g.lineCap='round';
    const add=()=>g.globalCompositeOperation='lighter',nor=()=>g.globalCompositeOperation='source-over';
    const sx=x=>(x+2.4)/4.8*S,sy=y=>(1.6-y)/1.6*(S/2)*.6667*1.0; // yan
    const Y=y=>(1.6-y)*S/4.8;                                     // eşit ölçek
    const path=(p,X,Yf,cl=true)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(X(q[0]),Yf(q[1])):g.moveTo(X(q[0]),Yf(q[1])));if(cl)g.closePath()};
    // --- YAN: tavan çizgisinin altından geçen yan cam
    const[a0,a1]=[D.side[0],D.side[1]],top=[],bot=[];for(let i=0;i<=40;i++){const x=lerp(a0,a1,i/40);const t=f.T(x)-.105,b=f.S(x)+.045;if(t>b+.01){top.push([x,t]);bot.push([x,b])}}
    if(top.length){const poly=[...top,...bot.reverse()];path(poly,sx,Y);g.fillStyle='#f00';g.fill();g.strokeStyle='#0f0';g.lineWidth=S*.0042;add();g.stroke();
      nor();const bp=D.door[1]-.02;g.strokeStyle='#ff0000';g.fillStyle='#00ff00';g.save();path(poly,sx,Y);g.clip();g.fillRect(sx(bp-.05),0,S*.017,S/2);if(!sport)g.fillRect(sx(D.qp??-1.18),0,S*.016,S/2);g.restore()}
    add();g.strokeStyle='#00c000';g.lineWidth=S*.0026;
    const door=(xf,xb)=>{const t=f.S(xf)+.03,t2=f.S(xb)+.03;g.beginPath();g.moveTo(sx(xf),Y(t));g.quadraticCurveTo(sx(xf+.03),Y(.55),sx(xf-.02),Y(.30));g.quadraticCurveTo(sx(xf-.05),Y(.255),sx(xf-.12),Y(.25));g.lineTo(sx(xb+.12),Y(.255));g.quadraticCurveTo(sx(xb),Y(.27),sx(xb-.04),Y(.45));g.quadraticCurveTo(sx(xb-.07),Y(.7),sx(xb),Y(t2));g.stroke()};
    door(D.door[0],D.door[1]);if(!sport)door(D.door[1],D.ra+.28);
    g.fillStyle='#00a000';g.beginPath();g.roundRect(sx(D.door[1]+.10),Y(f.S(D.door[1])-.075),S*.036,S*.0055,S*.003);g.fill();
    if(sport){ // ön çamurluk hava çıkışı ve marşpiyel
      g.fillStyle='#00ff00';path([[.98,.56],[.90,.42],[.83,.42],[.93,.57]],sx,Y);g.fill();}
    if(kind==='super'){g.fillStyle='#00ff00';path([[-.40,.60],[-.74,.71],[-.92,.62],[-.86,.40],[-.60,.33]],sx,Y);g.fill()}
    path([[D.fa-D.ar,.235],[D.ra+D.ar,.235],[D.ra+D.ar,.1],[D.fa-D.ar,.1]],sx,Y);g.fillStyle='#00ff00';g.fill();
    // --- ÜST: x yatay, z düşey (alt sol çeyrek, ölçek 4.8 m -> S, z: ±1.0)
    const oy=S*.3334,tz=z=>oy+(z+1.05)*S/4.8;const f2=(xs,wf)=>{const A=xs.map(x=>[x,wf(x)]),B2=xs.map(x=>[x,-wf(x)]).reverse();return[...A,...B2]};
    nor();const rg=(a,b,n=16)=>Array.from({length:n+1},(_,i)=>lerp(a,b,i/n));
    const cor=(xs,wf,bow)=>{const L=[];for(const z of rg(-1,1,20)){L.push([xs[0]+bow*(1-z*z),z*wf(xs[0])])}for(const x of xs.slice(1))L.push([x,wf(x)]);for(const z of rg(1,-1,20))L.push([xs[xs.length-1]+bow*.35*(1-z*z),z*wf(xs[xs.length-1])]);for(const x of [...xs].reverse().slice(1,-1))L.push([x,-wf(x)]);return L};
    const wsW=x=>lerp(f.G(D.wind[1])-.045,f.belt(D.wind[0])-.045,clamp((x-D.wind[1])/(D.wind[0]-D.wind[1]),0,1));
    path(cor(rg(D.wind[0]-.05,D.wind[1],10),wsW,.10),sx,tz);g.fillStyle='#f00';g.fill();g.strokeStyle='#0f0';g.lineWidth=S*.005;add();g.stroke();nor();
    const rwW=x=>lerp(f.G(D.rwin[0])-.05,f.belt(D.rwin[1])-.12,clamp((x-D.rwin[0])/(D.rwin[1]-D.rwin[0]),0,1));
    path(cor(rg(D.rwin[1],D.rwin[0],10),rwW,-.05),sx,tz);g.fillStyle='#f00';g.fill();g.strokeStyle='#0f0';g.lineWidth=S*.0045;add();g.stroke();
    g.strokeStyle='#00c000';g.lineWidth=S*.0026; // kaput ve bagaj derzleri
    g.beginPath();for(const s of[1,-1]){rg(D.wind[0]+.04,D.hoodEnd,14).forEach((x,i)=>{const z=s*(f.W(x)-.115-.10*smooth(1.2,2.1,x));i?g.lineTo(sx(x),tz(z)):g.moveTo(sx(x),tz(z))})}
    g.moveTo(sx(D.hoodEnd),tz(-(f.W(D.hoodEnd)-.21)));g.quadraticCurveTo(sx(D.hoodEnd+.09),tz(0),sx(D.hoodEnd),tz(f.W(D.hoodEnd)-.21));g.moveTo(sx(D.wind[0]+.05),tz(-.72));g.quadraticCurveTo(sx(D.wind[0]+.17),tz(0),sx(D.wind[0]+.05),tz(.72));g.stroke();
    if((D.ty||kind)!=='hatch'&&D.ty!=='suv'){g.beginPath();for(const s of[1,-1]){g.moveTo(sx(D.boot),tz(s*.66));g.lineTo(sx(D.rear+.06),tz(s*.69))}g.moveTo(sx(D.boot),tz(-.66));g.lineTo(sx(D.boot),tz(.66));g.stroke()}
    if(sport){g.fillStyle='#00ff00';for(const s of[1,-1]){path([[1.62,s*.30],[1.30,s*.36],[1.28,s*.44],[1.60,s*.40]],sx,tz);g.fill()}g.fillStyle='#00ff00';path(cor(rg(-.28,.10,4),()=>.33,.02),sx,tz);}
    // --- ÖN ve ARKA (alt bant): z ±1.05, y 0..1.05  ölçek S/2 = 2.1 m
    const fz=z=>(z+1.05)*S/4.2,by=y=>S-(y)*S/4.2-4,rz=z=>S/2+(z+1.05)*S/4.2;nor();
    const mir=(p,X,c,mode=1)=>{g.fillStyle=c;for(const s of[1,-1]){path(p.map(q=>[q[0]*s,q[1]]),X,by);g.fill()}};
    if(D.st){const t=D.st,ln=(p,X,s)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(X(q[0]*s),by(q[1])):g.moveTo(X(q[0]*s),by(q[1])));g.stroke()};
      for(const p of t.g||[]){path(p,fz,by);g.fillStyle='#0f0';g.fill()}for(const p of t.k||[])mir(p,fz,'#0f0');for(const p of t.c||[]){path(p,fz,by);g.fillStyle='#ff0';g.fill()}if(t.sl){nor();g.strokeStyle='#000';g.lineWidth=S*.004;for(let i=1;i<t.sl;i++){const z=-.42+.84*i/t.sl;ln([[z,.85],[z,.695]],fz,1)}}
      mir(t.l,fz,t.lc||'#ff0030');g.lineCap='round';g.strokeStyle='#ff00ff';g.lineWidth=S*.0042;for(const s of[1,-1]){for(const p of t.d||[])ln(p,fz,s);for(const q of t.o||[]){g.fillStyle='#ff00ff';g.beginPath();g.arc(fz(s*q[0]),by(q[1]),S*.0135*(t.oy||1),0,7);g.fill();g.fillStyle='#ff0060';g.beginPath();g.arc(fz(s*q[0]),by(q[1]),S*.0075*(t.oy||1),0,7);g.fill()}}
      if(t.rb){path(t.rb,rz,by);g.fillStyle='#600060';g.fill()}if(t.r)mir(t.r,rz,'#800080');g.strokeStyle='#ff00ff';g.lineWidth=S*.0046;for(const s of[1,-1])for(const p of t.rd||[])ln(p,rz,s);
      g.fillStyle='#0f0';path([[-.70,t.low],[.70,t.low],[.64,.20],[-.64,.20]],rz,by);g.fill();g.strokeStyle='#00c000';g.lineWidth=S*.0022;ln([[-.62,t.low+.16],[-.66,1.0]],rz,1);ln([[.62,t.low+.16],[.66,1.0]],rz,1);ln([[-.62,t.low+.16],[.62,t.low+.16]],rz,1);
    }else if(sport){
      // ızgara, yan hava girişleri
      g.fillStyle='#0f0';path([[-.50,.455],[.50,.455],[.58,.40],[.47,.25],[-.47,.25],[-.58,.40]],fz,by);g.fill();
      mir([[.63,.40],[.80,.44],[.83,.30],[.66,.245]],fz,'#0f0');g.fillStyle='#0f0';g.fillRect(fz(-.86),by(.225),S*1.72/4.2,S*.085/4.2);
      mir([[.42,.640],[.60,.672],[.84,.70],[.88,.655],[.80,.585],[.62,.565],[.47,.592]],fz,'#ff0000');
      g.strokeStyle='#ff00ff';g.lineWidth=S*.0052;g.lineCap='round';for(const s of[1,-1]){g.beginPath();g.moveTo(fz(s*.46),by(.602));g.lineTo(fz(s*.62),by(.578));g.lineTo(fz(s*.80),by(.600));g.lineTo(fz(s*.855),by(.652));g.stroke();for(const q of[.57,.68]){g.fillStyle='#ff00ff';g.beginPath();g.ellipse(fz(s*q),by(.625),S*.0105,S*.0068,0,0,7);g.fill()}}
      // arka: boydan boya ince stop, difüzör, egzoz
      g.fillStyle='#ff0000';path([[-.84,.80],[-.80,.855],[.80,.855],[.84,.80],[.76,.735],[-.76,.735]],rz,by);g.fill();
      g.strokeStyle='#ff00ff';g.lineWidth=S*.0062;g.beginPath();g.moveTo(rz(-.80),by(.775));g.lineTo(rz(-.76),by(.825));g.lineTo(rz(.76),by(.825));g.lineTo(rz(.80),by(.775));g.stroke();for(const s of[1,-1]){g.lineWidth=S*.004;for(let i=0;i<3;i++){g.beginPath();g.moveTo(rz(s*(.50+i*.09)),by(.800));g.lineTo(rz(s*(.55+i*.09)),by(.755));g.stroke()}}
      g.fillStyle='#0f0';path([[-.72,.53],[-.60,.56],[.60,.56],[.72,.53],[.80,.2],[-.80,.2]],rz,by);g.fill();
    }else{g.fillStyle='#0f0';path([[-.45,.60],[.45,.60],[.40,.50],[-.40,.50]],fz,by);g.fill();path([[-.6,.40],[.6,.40],[.55,.25],[-.55,.25]],fz,by);g.fill();mir([[.48,.70],[.78,.76],[.80,.64],[.52,.58]],fz,'#ff0060');
      mir([[.52,.90],[.84,.92],[.84,.70],[.58,.72]],rz,'#800080');g.fillStyle='#0f0';path([[-.6,.36],[.6,.36],[.55,.22],[-.55,.22]],rz,by);g.fill()}
  },{srgb:false,aniso:16,px:590000});
}

const cube=`uniform samplerCube tCube; uniform float uCubeOn;`;
/** görsel hasar: altı bölgenin (hasar.js) göçüğü köşe gölgelendiricisinde. Sürülen araçta uniform, park edende örnek başına. w: o noktadaki hasar */
const HASAR=`
 #ifdef USE_INSTANCING
 attribute vec3 aHa,aHb;
 #define HsA aHa
 #define HsB aHb
 #else
 uniform vec3 uHa,uHb;
 #define HsA uHa
 #define HsB uHb
 #endif
 uniform vec2 uFR;
 float ez(inout vec3 p){ if(dot(HsA+HsB,vec3(1.))<.03) return 0.;
  vec3 q=p; float al=1.-.88*smoothstep(.76,1.22,q.y), s=smoothstep(-.6,.6,q.z);
  float on=smoothstep(uFR.x-1.15,uFR.x-.05,q.x), ar=1.-smoothstep(uFR.y+.05,uFR.y+1.05,q.x), or=smoothstep(uFR.y+.4,uFR.y+1.2,q.x)*(1.-smoothstep(uFR.x-1.3,uFR.x-.5,q.x));
  float F=mix(HsA.x,HsA.y,s)*on*al, R=mix(HsB.y,HsB.z,s)*ar*al, Y=(q.z<0.?HsA.z:HsB.x)*or*al*smoothstep(.35,.8,abs(q.z));
  float n=sin(q.x*13.+q.z*7.)*sin(q.z*11.-q.y*9.)+.5*sin(q.y*19.+q.x*15.+q.z*5.);
  p.x+=R*(.17+.07*n)-F*(.23+.09*n); p.z-=sign(q.z)*(Y*(.10+.05*n)+(F+R)*.05*smoothstep(.3,.8,abs(q.z))); p.y+=F*.055*smoothstep(.58,.74,q.y)*sin(q.x*8.5+q.z*2.)-(F+R)*.02*n;
  return max(max(F,R),Y)*clamp(.72+.34*n,0.,1.); }`;
/** göçen gövdenin gölgesi de göçsün: yoksa ezik yer, eski biçimin gölgesinde kapkara kalır */
const golge=u=>{const m=new THREE.MeshDepthMaterial();m.onBeforeCompile=s=>{for(const k in U)s.uniforms[k]=U[k];s.uniforms.uFR=u.uFR;s.uniforms.uHa=u.uHa;s.uniforms.uHb=u.uHb;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+HASAR).replace('#include <begin_vertex>','#include <begin_vertex>\nez(transformed);')};m.customProgramCacheKey=()=>'hasD';return m};
export function paintMaterial(D,mask,color,{ghost=false,flake=1}={}){
  const u={tM:{value:mask},uA:{value:new THREE.Vector4(D.fa,D.ra,D.wr,D.ar)},uFR:{value:new THREE.Vector2(D.front,D.rear)},uBrake:{value:0},uHead:{value:1},uCubeOn:{value:0},uRev:{value:0},uDirt:{value:.0},uOpen:{value:0},uIc:{value:0},uKrom:{value:D.st?.c?1:0},uLH:{value:new THREE.Vector2(...(D.lh||[.74,.93]))},uStripe:{value:new THREE.Vector4(0,0,0,0)},uHa:{value:new THREE.Vector3()},uHb:{value:new THREE.Vector3()}};
  const m=patch(new THREE.MeshPhysicalMaterial({color,metalness:.55,roughness:.38,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1,side:THREE.DoubleSide}),{key:'paint'+(ghost?'g':''),uniforms:u,
    v:[['#include <common>','#include <common>\nvarying vec3 vO,vON; varying float vHs;'+HASAR],['#include <begin_vertex>','#include <begin_vertex>\nvO=position; vON=normal; vHs=ez(transformed);']],
    f:[['#include <common>',`#include <common>
      varying vec3 vO,vON; varying float vHs; float gHs=0.; vec3 gFn; uniform sampler2D tM,tNoise; uniform vec4 uA; uniform vec2 uFR,uLH; uniform float uOpen,uIc,uKrom; uniform float uBrake,uHead,uRev,uDirt; uniform vec4 uStripe; ${cube} float gGlass,gTrim,gDirt,gKrom; vec3 gEm;`],
     ['#include <map_fragment>',`
      { float r1=length(vec2(vO.x-uA.x,vO.y-uA.z)),r2=length(vec2(vO.x-uA.y,vO.y-uA.z)); if(min(r1,r2)<uA.w&&abs(vO.z)>.5&&vO.y<uA.z+uA.w) discard;
        if(uOpen>.5&&vO.x<-1.60&&vO.y>.60&&vO.y<1.33&&abs(vO.z)<.655-max(0.,vO.y-1.)*.25) discard;
        vec3 an=abs(normalize(vON)); vec2 us=vec2((vO.x+2.4)/4.8,1.-(1.6-vO.y)/4.8),ut=vec2((vO.x+2.4)/4.8,1.-(.3334+(vO.z+1.05)/4.8));
        vec4 mS=texture2D(tM,us),mT=texture2D(tM,ut); vec4 mk=vec4(0.); float lampF=0.,lampR=0.;
        float topw=step(an.z,an.y*.98); bool house=vO.y>.80;
        float endF=smoothstep(uFR.x-.62,uFR.x-.50,vO.x),endR=1.-smoothstep(uFR.y+.20,uFR.y+.30,vO.x);
        mk=mix(mS,mT,smoothstep(-.12,.12,an.y-an.z*.92)); if(uIc>.5&&mk.r>.5) discard; // içeriden bakılıyor: ön, yan ve arka cam açık, far camı kapalı (arac-ici.js)
        vec4 mF=texture2D(tM,vec2((vO.z+1.05)/4.2,(vO.y)/4.2+.002)),mR=texture2D(tM,vec2(.5+(vO.z+1.05)/4.2,(vO.y)/4.2+.002));
        float kr=uKrom*endF*step(vO.y,uLH.x)*min(mF.r,mF.g); mF.rg-=kr; gKrom=smoothstep(.25,.75,kr); // maskede kırmızı ve yeşil birlikte: krom
        if(endF>.5&&vO.y<uLH.x){mk.rg=max(mk.rg*step(an.y,.8)*vec2(0.,1.)+mT.rg*vec2(0.,1.)*step(.55,an.y),mF.rg);lampF=mF.b;}
        if(endR>.5&&vO.y<uLH.y&&an.x>.3){mk.rg=max(mT.rg*vec2(0.,1.)*step(.6,an.y),mR.rg);lampR=mR.b;}
        if(vO.y<uA.z-.10&&vO.y<.215) mk.g=1.;
        gGlass=smoothstep(.35,.65,mk.r); gTrim=smoothstep(.2,.75,mk.g)*(1.-gGlass*.0);
        vec3 V=normalize(vViewPosition); float fl=texture2D(tNoise,vO.xz*23.+vO.y*17.).b;
        diffuseColor.rgb*=mix(1.,.86+.28*fl,.55); 
        if(uStripe.a>.5){float az=abs(vO.z),e=fwidth(vO.z)+.001;diffuseColor.rgb=mix(diffuseColor.rgb,uStripe.rgb,smoothstep(.095-e,.095+e,az)*(1.-smoothstep(.29-e,.29+e,az))*step(.36,an.y+step(.8,an.x)*.5));}
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.006,.007,.008),gGlass); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.014),gTrim); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.79,.80),gKrom);
        gEm=vec3(1.,.95,.86)*lampF*(1.4+uHead*7.)+vec3(1.,.02,.012)*lampR*(.35+uHead*.8+uBrake*7.)*mix(1.,.6,step(.9,lampR));
        {float dn=texture2D(tNoise,vO.xz*.9+vO.y*.7).r*.6+texture2D(tNoise,vec2(vO.x*2.3,vO.y*3.1+vO.z)).g*.4; float da=uDirt*clamp(1.25-vO.y*1.05+(dn-.5)*1.5+.35*smoothstep(1.2,2.2,abs(vO.x)),0.,1.); gDirt=smoothstep(.12,.75,da); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.17,.11)*(.7+.6*dn),gDirt*.94);gGlass*=1.-gDirt*.8;}
        if(lampR>.0&&lampF<.01) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25,.0,.0),lampR);
        gFn=cross(dFdx(vViewPosition),dFdy(vViewPosition)); if(vHs>.04){ // sıyrık, çıplak sac, kırık far
          float h1=texture2D(tNoise,vec2(vO.x*.16+vO.z*.16,vO.y*2.3)).r,h2=texture2D(tNoise,vec2(vO.x*.9+vO.z*.9,vO.y*7.)).b,h3=texture2D(tNoise,vO.xz*.45+vO.y*.6).g; gHs=smoothstep(.0,.10,h1*.6+h3*.5-(1.-vHs*.60))*(.55+.45*h2)*(1.-gGlass);
          diffuseColor.rgb*=1.-.28*vHs*h3; diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.05),vec3(.23,.23,.24),step(.62,h2)),gHs*.85); float kir=smoothstep(.38,.46,vHs); gEm*=1.-kir; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02),kir*max(lampF,lampR)*.8);}
        if(!gl_FrontFacing) {diffuseColor.rgb=mix(vec3(.008),vec3(.17,.148,.122),uIc);gGlass=0.;gTrim=1.;gEm=vec3(0.);} }`],
     ['#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(mix(mix(mix(roughness,.04,gGlass),.62,gTrim),.10,gKrom),.95,gDirt),.66,gHs);'],
     ['#include <normal_fragment_maps>','if(vHs>.03){vec3 fn=normalize(gFn);fn*=dot(fn,normal)<0.?-1.:1.;vec2 eq=vO.xz*vec2(.17,.22)+vO.y*.19,ek=texture2D(tNoise,eq).rg-texture2D(tNoise,eq+.017).rg;float eg=vHs*sqrt(vHs)*(1.-gGlass);normal=normalize(mix(normal,fn,eg*.35)+vec3(ek*eg*3.4,0.));}'],['#include <clearcoat_normal_fragment_begin>','#include <clearcoat_normal_fragment_begin>\nif(vHs>.03)clearcoatNormal=normal;'],
     ['#include <metalnessmap_fragment>','float metalnessFactor=mix(metalness*(1.-gGlass)*(1.-gTrim),1.,gKrom)*(1.-gDirt);'],
     ['#include <emissivemap_fragment>','totalEmissiveRadiance+=gEm;'],
     ['#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat*=(1.-gTrim*.96)*(1.-gDirt*.97)*(1.-gHs*.9);'],
     ['#include <lights_fragment_maps>',`#include <lights_fragment_maps>
      #ifdef USE_CLEARCOAT
       if(uCubeOn>.5){ vec3 rw=inverseTransformDirection(reflect(-geometryViewDir,geometryClearcoatNormal),viewMatrix); vec4 cr=textureLod(tCube,rw,.6); clearcoatRadiance=cr.rgb; radiance=mix(radiance,textureLod(tCube,inverseTransformDirection(reflect(-geometryViewDir,geometryNormal),viewMatrix),3.2).rgb,.6);}
      #endif`],
     ['#include <opaque_fragment>',ghost?'gl_FragColor=vec4(vec3(.25,.65,1.)*(.25+2.2*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.)),.34);':'gl_FragColor=vec4(outgoingLight,uCubeOn+uIc>.5?0.:.45);']]});
  if(ghost){m.transparent=true;m.depthWrite=false}
  m.userData.u=u;return m;
}

function wheelGeo(D,spokes=10,lo=false,rim=null){const RM=rim||[.62,.63,.65,1],RD=rim?[rim[0]*.4,rim[1]*.4,rim[2]*.4,rim[3]]:[.22,.22,.23,1];
  const R=D.wr,w=D.tw,dark=new Geo,met=new Geo,seg=lo?PHONE?12:18:PHONE?24:44;
  const lathe=(G,prof,col)=>{const n=prof.length;const k=G.count;for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,c=Math.cos(a),s=Math.sin(a);for(let j=0;j<n;j++){const p=prof[j],q=prof[Math.min(n-1,j+1)],o=prof[Math.max(0,j-1)];let nx=(q[1]-o[1]),nr=-(q[0]-o[0]);const l=Math.hypot(nx,nr)||1;nx/=-l;nr/=-l;G.vert(p[1]*c,p[1]*s,p[0],nr*c,nr*s,nx,j/n,a*6,col)}}
    for(let i=0;i<seg;i++)for(let j=0;j<n-1;j++){const v=k+i*n+j;G.i.push(v,v+1,v+n,v+1,v+n+1,v+n)}};
  const h=w/2,rr=R*.755;
  lathe(dark,[[-h*.8,rr],[-h*.98,R*.86],[-h*.93,R*.95],[-h*.72,R*.995],[-h*.35,R],[0,R*1.002],[h*.35,R],[h*.72,R*.995],[h*.93,R*.95],[h*.98,R*.86],[h*.8,rr]].reverse(),[.022,.022,.023,0]);
  lathe(met,[[h*.84,rr*1.015],[h*.90,rr*.985],[h*.80,rr*.95],[h*.45,rr*.92],[-h*.8,rr*.93]],rim||[.55,.56,.58,1]);
  lathe(dark,[[h*.20,.02],[h*.20,R*.53]],[.16,.155,.15,1]);// fren diski
  lathe(met,[[h*.72,.004],[h*.70,R*.13],[h*.5,R*.17]].reverse(),[.4,.4,.42,1]);
  // çift kollu jant
  const n=lo?5:spokes;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+(lo?0:(i%2?.17:-.17)*.55),c=Math.cos(a),s=Math.sin(a),r0=R*.10,r1=rr*.965,w0=R*(lo?.10:.055),w1=R*(lo?.085:.038),z0=h*.66,z1=h*.80;
    const P=(r,t,z)=>[c*r-s*t,s*r+c*t,z];const A=P(r0,-w0,z0),B=P(r1,-w1,z1),C=P(r1,w1,z1),E=P(r0,w0,z0),d=.045,A2=P(r0,-w0*1.3,z0-d),B2=P(r1,-w1*1.5,z1-d),C2=P(r1,w1*1.5,z1-d),E2=P(r0,w0*1.3,z0-d);const uv=[[0,0],[1,0],[1,1],[0,1]],col=RM;
    met.quad(A,B,C,E,[0,0,1],uv,col);met.quad(A2,B2,B,A,[s*.8,-c*.8,.5],uv,RD);met.quad(E,C,C2,E2,[-s*.8,c*.8,.5],uv,RD)}
  // ikisini birleştir
  const k=dark.count;dark.p.push(...met.p);dark.n.push(...met.n);dark.u.push(...met.u);dark.c.push(...met.c);dark.i.push(...met.i.map(i=>i+k));return dark.build();
}
export const partMat=u=>patch(new THREE.MeshStandardMaterial({roughness:.5,side:THREE.DoubleSide}),{key:u?'partH':'part',uniforms:u?{uHa:u.uHa,uHb:u.uHb,uFR:u.uFR}:{},v:[['#include <common>','#include <common>\nattribute vec4 color; varying vec4 vC;'+(u?HASAR:'')],['#include <begin_vertex>','#include <begin_vertex>\nvC=color;'+(u?'ez(transformed);':'')]],f:[['#include <common>','#include <common>\nvarying vec4 vC;'],['#include <map_fragment>','diffuseColor.rgb=vC.rgb;'],['#include <roughnessmap_fragment>','float roughnessFactor=mix(.82,.28,vC.a);'],['#include <metalnessmap_fragment>','float metalnessFactor=vC.a*.9;'],['#include <opaque_fragment>','gl_FragColor=vec4(outgoingLight,.1);']]});

const cacheM={};let PM;
export function body(kind,lo=false){const k=kind+lo;if(cacheM[k])return cacheM[k];const D=BODIES[kind],s=shell(D,lo?(kind==='super'?(PHONE?40:72):34):PHONE?64:110,lo?(kind==='super'?(PHONE?18:26):14):PHONE?26:44),mask=cacheM[kind+(!lo)]?.mask||maskTex(D,s.f,kind);return cacheM[k]={D,geo:s.g,f:s.f,mask,wheel:wheelGeo(D,D.sp||10,lo)}}

const rimM={};const rimGeo=(kind,D,r)=>rimM[kind+r]??=wheelGeo(D,D.sp||10,false,RIMS[r][1]);
export function plate(text){return canvasTex(512,112,(g,w,h)=>{g.fillStyle='#f4f4f0';g.fillRect(0,0,w,h);g.fillStyle='#0b3fa8';g.fillRect(0,0,46,h);g.fillStyle='#fff';g.font='bold 26px Arial';g.fillText('TR',6,h-14);g.strokeStyle='#111';g.lineWidth=6;g.strokeRect(3,3,w-6,h-6);g.fillStyle='#0a0a0a';g.font='bold 82px Arial Narrow, Arial';g.textAlign='center';g.fillText(text,w/2+22,h-26,w-80)})}

/** Tam araç: gövde + ayrıntılar + tekerlekler */
const still=m=>patch(m,{key:'still',f:[['#include <opaque_fragment>','gl_FragColor=vec4(outgoingLight,.1);']]});
export function buildCar({kind='coupe',color=0xb01116,plateText='34 SU 001',ghost=false,hero=false,tune=null}={}){if(tune&&COLORS[tune.c][1]!==null)color=COLORS[tune.c][1];
  const B=body(kind,ghost),D=B.D,g=new THREE.Group(),chassis=new THREE.Group();g.add(chassis);PM??=partMat();
  const paint=paintMaterial(D,B.mask,color,{ghost});const shellM=new THREE.Mesh(B.geo,paint);chassis.add(shellM);
  const wheels=[];let cal;
  if(!ghost){
    const P=new Geo,bk=[.012,.012,.013,.0],car=[.02,.02,.022,.35];
    // alt tabla ve davlumbazlar
    P.box(0,D.st?.27:.20,0,D.front-D.rear-(D.st?.8:.35),.06,D.st?1.25:1.45,0,bk);for(const a of[D.fa,D.ra])for(const s of[1,-1]){const n=18;for(let i=0;i<n;i++){const t0=Math.PI*(-.12+1.24*i/n),t1=Math.PI*(-.12+1.24*(i+1)/n),r=D.ar+.004,z0=s*.50,z1=s*(D.track+.13);const q=(t,z)=>[a+Math.cos(t)*r,D.wr+Math.sin(t)*r,z];P.quad(q(t0,z0),q(t1,z0),q(t1,z1),q(t0,z1),[-Math.cos(t0),-Math.sin(t0),0],[[0,0],[1,0],[1,1],[0,1]],bk)}P.box(a,D.st?.52:.36,s*.49,D.ar*2,D.st?.5:.6,.03,0,bk)}
    // aynalar
    for(const s of[1,-1]){const x=D.side[0]-.17,y=B.f.S(x)+.10,z=s*(B.f.W(x)+.075);P.box(x+.02,y-.055,s*(B.f.W(x)-.03),.07,.035,.20,0,bk)}
    if(kind==='coupe'){P.box(D.front-.17,.178,0,.40,.02,1.36,0,car);for(let i=-2;i<=2;i++)P.box(D.rear+.16,.285,i*.22,.34,.12,.014,0,car);P.box(D.rear+.20,.30,0,.36,.05,1.36,0,car);for(const s of[1,-1])P.box(-.02,.175,s*.915,1.75,.028,.10,0,car)}
    const pu=paint.userData.u,PH=partMat(pu),pm=new THREE.Mesh(P.build(),PH);pm.castShadow=hero;chassis.add(pm);shellM.customDepthMaterial=golge(pu);
    // ayna kapakları (gövde renginde)
    const mg=new THREE.SphereGeometry(1,18,12);const mc=new THREE.MeshPhysicalMaterial({color,metalness:.5,roughness:.35,clearcoat:1,clearcoatRoughness:.04});patch(mc,{key:'mc',f:[['#include <opaque_fragment>','gl_FragColor=vec4(outgoingLight,.1);']]});
    for(const s of[1,-1]){const x=D.side[0]-.17,m=new THREE.Mesh(mg,mc);m.scale.set(.085,.062,.115);m.position.set(x+.01,B.f.S(x)+.105,s*(B.f.W(x)+.085));m.castShadow=hero;chassis.add(m)}
    if(kind==='coupe'){ // arka spoyler ve egzoz
      const sp=new THREE.Shape([[-.12,0],[-.10,.030],[.02,.042],[.10,.012],[.11,0]].map(p=>new THREE.Vector2(...p)));const eg=new THREE.ExtrudeGeometry(sp,{depth:1.44,bevelEnabled:false,steps:1});const sm=new THREE.Mesh(eg,still(new THREE.MeshPhysicalMaterial({color:0x0a0a0b,roughness:.35,clearcoat:.8})));sm.position.set(D.rear+.13,B.f.T(D.rear+.13)-.012,-.72);sm.castShadow=hero;chassis.add(sm);
      const ex=new THREE.CylinderGeometry(.046,.046,.14,20,1,true);ex.rotateZ(Math.PI/2);const em=still(new THREE.MeshStandardMaterial({color:0x99999c,metalness:1,roughness:.22,side:THREE.DoubleSide}));for(const s of[-1,1])for(const o of[0,.11]){const e=new THREE.Mesh(ex,em);e.position.set(D.rear-.015,.43,s*(.46+o));chassis.add(e)}}
    if(D.ty==='suv'){const q=new Geo,k=[.022,.022,.024,.12];suvTrim(q,D,B.f,k,kind);const m=new THREE.Mesh(q.build(),PH);m.castShadow=hero;chassis.add(m)}
    // plakalar
    const pt=still(new THREE.MeshStandardMaterial({map:plate(plateText),roughness:.45}));for(const s of[1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(.50,.108),pt);m.position.set(s>0?D.front+.066:D.rear-.066,D.st?.pl?D.st.pl[s>0?0:1]:s>0?(D.ty==='suv'?.44:.345):kind==='coupe'?.655:D.st?D.st.low+(kind==='vitara'?.10:.30):.55,kind==='vitara'&&s<0?.42:0);m.rotation.y=s*Math.PI/2;chassis.add(m)}
    cal=still(new THREE.MeshStandardMaterial({color:D.st?0x55585c:hero?0xd8b400:0xaa1515,roughness:.4}));
    for(const[a,s]of[[D.fa,-1],[D.fa,1],[D.ra,-1],[D.ra,1]]){const st=new THREE.Group(),sp=new THREE.Mesh(tune?.r?rimGeo(kind,D,tune.r):B.wheel,PM);sp.castShadow=true;if(s<0)st.scale.z=-1;st.add(sp);st.position.set(a,D.wr,s*D.track);const c=new THREE.Mesh(new THREE.BoxGeometry(.11,.17,.055),cal);c.position.set(a>0?-.13:.13,.045,.045);st.add(c);g.add(st);wheels.push({st,sp,side:s,x:a})}
  }
  shellM.castShadow=!ghost;shellM.receiveShadow=!ghost;
  // z: sağ = +z ; g yerel x ileri
  const out={group:g,chassis,wheels,paint,u:paint.userData.u,D,low:0};if(!ghost){g.add(out.temas=temasKur(D));diskKur(out,tune?.r?RIMS[tune.r][1]:null,cal)}return tune&&!ghost&&!plain(tune)?dress(out,B,tune,{hero}):out;
}

/** hasarı araca işle; yalnız sayı değişince çağrılır. Plaka, egzoz gibi ayrı parçalar göçen tamponla birlikte kayar */
export function hasarCiz(v,h){const u=v.u,z=h||[0,0,0,0,0,0];u.uHa.value.set(z[0],z[1],z[2]);u.uHb.value.set(z[3],z[4],z[5]);const on=(z[0]+z[1])*.075,ar=(z[4]+z[5])*.055,x1=v.D.front-.45,x0=v.D.rear+.45;
  for(const m of v.chassis.children){if(!m.isMesh||m.material===v.paint||m.geometry.type==='BufferGeometry')continue;const b=m.userData.x0??=m.position.x;m.position.x=b-(b>x1?on:b<x0?-ar:0)}}

/** arazi araçlarının koyu plastik kaplamaları, tavan çıtaları, stepne */
function suvTrim(P,D,f,k,kind){const W=x=>f.W(x)+.004,B=f.B(0);for(const s of[1,-1]){P.box((D.fa+D.ra)/2,B+.075,s*W(0),D.fa-D.ra-D.ar*2-.04,.15,.045,0,k);const n=9,x0=D.wind[1]-.12,x1=D.rwin[0]+.16;for(let i=0;i<n;i++){const x=lerp(x0,x1,(i+.5)/n);P.box(x,f.T(x)+.012,s*(f.G(x)*.86),(x0-x1)/n+.03,.04,.036,0,[.05,.05,.052,.45])}
    for(const a of[D.fa,D.ra]){const n=16,q=(i,r,o)=>{const t=Math.PI*(-.02+1.04*i/n),x=a+Math.cos(t)*r;return[x,D.wr+Math.sin(t)*r,s*(W(x)+o)]},uv=[[0,0],[1,0],[1,1],[0,1]];for(let i=0;i<n;i++){const t=Math.PI*(i+.5)/n,A=q(i,D.ar-.005,.040),B=q(i+1,D.ar-.005,.040),C=q(i+1,D.ar+.062,.040),E=q(i,D.ar+.062,.040),c=q(i+1,D.ar+.075,.004),e=q(i,D.ar+.075,.004),N=[0,0,s];if(s>0){P.quad(B,A,E,C,N,uv,k);P.quad(C,E,e,c,[Math.cos(t),Math.sin(t),.3*s],uv,k)}else{P.quad(A,B,C,E,N,uv,k);P.quad(E,C,c,e,[Math.cos(t),Math.sin(t),.3*s],uv,k)}}}}
  P.box(D.front-.02,f.B(D.front)+.05,0,.10,.10,1.15,0,k);P.box(D.rear+.02,f.B(D.rear)+.07,0,.10,.14,1.25,0,k);
  if(kind==='vitara'){const y=.93,x=D.rear-.13,n=20;for(let i=0;i<n;i++){const t=i/n*Math.PI*2;P.box(x,y+Math.cos(t)*.28,Math.sin(t)*.28-.08,.19,.115,.115,0,[.02,.02,.021,0])}P.box(x-.06,y,-.08,.06,.42,.42,0,[.5,.5,.52,.7]);P.box(x-.09,y,-.08,.03,.16,.16,0,[.1,.1,.1,.3])}}
/** Park etmiş araçlar: yakında tam gövde, uzakta sade, daha uzakta en sade gövde (sınırlar: ar, kaliteye göre) */
export function parkedCars(scene,list){
  const sets=[],c=new THREE.Color(),Mx=THREE.Matrix4;
  for(const kind of new Set(list.map(l=>l.kind))){const L=list.filter(l=>l.kind===kind);if(!L.length)continue;const B=body(kind==='party'?'hatch':kind,true),D=B.D,pm=paintMaterial(D,B.mask,0xffffff);pm.userData.u.uHead.value=0;pm.metalness=.35;if(kind==='party')pm.userData.u.uOpen.value=1;
    const P=new Geo;P.box(0,.24,0,D.front-D.rear-.4,.12,1.4,0,[.01,.01,.01,0]);for(const a of[D.fa,D.ra])P.box(a,.42,0,D.ar*2,.55,1.25,0,[.01,.01,.01,0]);
    if(kind==='super'){for(const s of[1,-1])P.box(-1.72,1.13,s*.62,.05,.36,.05,0,[.02,.02,.022,.4]);P.box(-1.86,1.31,0,.42,.035,1.72,0,[.02,.02,.022,.5]);for(let i=-3;i<=3;i++)P.box(-2.12,.24,i*.2,.42,.16,.014,0,[.02,.02,.022,.35]);P.box(2.14,.13,0,.36,.025,1.6,0,[.02,.02,.022,.35]);for(const s of[1,-1]){P.box(0,.13,s*.95,1.9,.03,.11,0,[.02,.02,.022,.35]);P.box(1.02,.92,s*1.0,.10,.09,.2,0,[.02,.02,.022,.5])}}
    if(D.ty==='suv')suvTrim(P,D,B.f,[.022,.022,.024,.12],kind);if(kind==='suv'){for(const s of[1,-1]){P.box(-.35,1.60,s*.56,1.9,.035,.04,0,[.03,.03,.032,.3]);P.box(0,.40,s*.90,1.75,.13,.05,0,[.03,.03,.032,0]);P.box(.92,1.10,s*.99,.12,.13,.2,0,[.03,.03,.032,.2])}P.box(2.06,.44,0,.12,.16,1.25,0,[.03,.03,.032,0]);P.box(-2.0,.48,0,.12,.18,1.3,0,[.03,.03,.032,0])}
    if(kind==='party'){const C=[.045,.045,.05,0];P.box(-1.50,.60,0,.98,.05,1.30,0,C);P.box(-1.02,.95,0,.06,.70,1.30,0,[.03,.03,.034,0]);for(const s of[1,-1])P.box(-1.5,.93,s*.655,.95,.66,.03,0,C);
      // yukarı kalkmış bagaj kapağı
      const q=(d,t,z)=>[-1.70-Math.cos(.30)*d-Math.sin(.30)*t,1.43+Math.sin(.30)*d-Math.cos(.30)*t,z],n1=[-Math.sin(.3),-Math.cos(.3),0],n2=[Math.sin(.3),Math.cos(.3),0],uv=[[0,0],[1,0],[1,1],[0,1]];P.quad(q(0,.05,-.62),q(0,.05,.62),q(.98,.05,.60),q(.98,.05,-.60),n1,uv,[.05,.05,.055,.1]);P.quad(q(0,0,.62),q(0,0,-.62),q(.50,0,-.61),q(.50,0,.61),n2,uv,[.012,.014,.016,.9]);P.quad(q(.50,0,.61),q(.50,0,-.61),q(1,0,-.60),q(1,0,.60),n2,uv,[.35,.36,.38,.6]);for(const s of[1,-1])P.quad(q(0,0,s*.62),q(1,0,s*.60),q(1,.06,s*.60),q(0,.06,s*.62),[0,0,s],uv,C);P.quad(q(1,0,.6),q(1,0,-.6),q(1,.06,-.6),q(1,.06,.6),[-.95,.3,0],uv,C);for(const s of[1,-1])P.box(-1.86,1.22,s*.60,.03,.5,.03,0,[.5,.5,.52,.8])}
    const Fg=new Geo;Fg.box(0,.24,0,D.front-D.rear-.4,.12,1.4,0,[.01,.01,.01,0]);for(const a of[D.fa,D.ra])for(const r of[0,.785])Fg.box(a,D.wr,0,D.wr*1.75,D.wr*1.75*(r?.72:1),D.track*2+.16,0,[.012,.012,.013,0]);
    const mk=(g,m,n,sh)=>{const i=new THREE.InstancedMesh(g,m,n);i.castShadow=sh;i.receiveShadow=true;i.frustumCulled=false;i.count=0;scene.add(i);return i},N=Math.min(L.length,220);PM??=partMat();
    const lo=shell(D,18,10,2).g,enaz=shell(D,12,5,1).g,has=(g,n)=>{const y=new THREE.BufferGeometry();y.index=g.index;for(const k in g.attributes)y.setAttribute(k,g.attributes[k]);y.boundingSphere=g.boundingSphere;const H=[0,1].map(()=>new THREE.InstancedBufferAttribute(new Float32Array(n*3),3));y.setAttribute('aHa',H[0]);y.setAttribute('aHb',H[1]);return[y,H]},[gb,Hb]=has(B.geo,N),[gf]=has(lo,L.length),[ge]=has(enaz,L.length),whl=[[D.fa,-1],[D.fa,1],[D.ra,-1],[D.ra,1]].map(([a,s])=>new Mx().makeTranslation(a,D.wr,s*D.track).multiply(new Mx().makeRotationY(s<0?Math.PI:0)));
    const S={L:L.map(l=>l.e={l,m:l.m,c:new THREE.Color(l.color),x:l.m.elements[12],z:l.m.elements[14],n:-1,k:-1}),N,Hb,b:mk(gb,pm,N,false),w:mk(B.wheel,PM,N*4,false),u:mk(P.build(),PM,N,false),f:mk(gf,pm,L.length,false),e:mk(ge,pm,L.length,false),fu:mk(Fg.build(),PM,L.length,false),whl};
    // yakındakilerin gölgesini en sade gövde düşürür; yalnız gölge haritasına çizilir
    S.g=[mk(ge,pm,N,true),mk(S.fu.geometry,PM,N,true)];for(const m of S.g){m.n=0;m.visible=false;m.instanceMatrix=S.b.instanceMatrix;if(!PHONE)m.userData.yik=1;m.onBeforeShadow=()=>{m.count=m.n};m.onAfterShadow=()=>{m.count=0}}S.t=[S.b,S.f].map(m=>temasCok(scene,govdeTemas(D),m));S.L.forEach(e=>e.s=S);sets.push(S)}
  let last=null,yw=-1;const T=new Mx(),has=(s,n,h)=>{for(let i=0;i<3;i++){s.Hb[0].array[n*3+i]=h?h[i]:0;s.Hb[1].array[n*3+i]=h?h[i+3]:0}};
  const fill=(x,z,near,mid,far)=>{for(const s of sets){let n=0,k=0,u=0;for(const l of s.L){l.n=l.k=l.u=-1;if(far<1e8&&!VIEW.see(l.x,l.z,26))continue;const d=(l.x-x)**2+(l.z-z)**2;if(d<near*near&&n<s.N){s.b.setMatrixAt(n,l.m);s.b.setColorAt(n,l.c);s.u.setMatrixAt(n,l.m);has(s,n,l.l.has);for(let i=0;i<4;i++)s.w.setMatrixAt(n*4+i,T.multiplyMatrices(l.m,s.whl[i]));l.n=n++}else if(d<mid*mid){s.f.setMatrixAt(k,l.m);s.f.setColorAt(k,l.c);s.fu.setMatrixAt(k,l.m);l.k=k++}else if(d<far*far){s.e.setMatrixAt(u,l.m);s.e.setColorAt(u,l.c);l.u=u++}}
      s.b.count=s.u.count=n;for(const m of s.g){m.n=n;m.visible=n>0}s.t.forEach((m,i)=>{m.count=i?k:n;m.visible=m.count>0});s.w.count=n*4;s.f.count=k;s.e.count=u;
      for(const l of s.L)if(l.u>=0)s.fu.setMatrixAt(k+l.u,l.m);s.fu.count=k+u;for(const a of s.Hb)yukle(a,n);for(const i of[s.b,s.u,s.w,s.f,s.e,s.fu]){yukle(i.instanceMatrix,i.count);if(i.instanceColor)yukle(i.instanceColor,i.count);i.visible=i.count>0}}};
  const tek=(a,i,n=1)=>{a.addUpdateRange(i*a.itemSize,n*a.itemSize);a.needsUpdate=true};
  return{/** yerinden oynayan tek araç: bütün liste yerine yalnız onun örneği yenilenir (src/car/park.js) */
    tazele(q){const l=q.e,s=l.s;l.x=q.x;l.z=q.z;if(l.n>=0){s.b.setMatrixAt(l.n,l.m);s.u.setMatrixAt(l.n,l.m);has(s,l.n,q.has);for(let i=0;i<4;i++)s.w.setMatrixAt(l.n*4+i,T.multiplyMatrices(l.m,s.whl[i]));tek(s.b.instanceMatrix,l.n);tek(s.u.instanceMatrix,l.n);tek(s.w.instanceMatrix,l.n*4,4);for(const a of s.Hb)tek(a,l.n)}else if(l.k>=0){s.f.setMatrixAt(l.k,l.m);s.fu.setMatrixAt(l.k,l.m);tek(s.f.instanceMatrix,l.k);tek(s.fu.instanceMatrix,l.k)}else if(l.u>=0)this.update(last,true)},ar:[46,110,520],
    update(p,force){if(!force&&last&&yw===VIEW.yaw&&Math.hypot(p.x-last.x,p.z-last.z)<5)return;yw=VIEW.yaw;last={x:p.x,z:p.z};temasUzak(this.ar[1]);fill(p.x,p.z,...this.ar)},
    /** uzak gölge haritası çizilirken bütün araçlar gölge verir */
    bake(on){for(const s of sets)s.f.castShadow=s.fu.castShadow=on;if(on)fill(1e6,1e6,1,1e9,1e9);else{const l=last;last=null;if(l)this.update(l,true)}}}
}
