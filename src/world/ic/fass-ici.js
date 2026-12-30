// FASS'ın içi: doğu kapısı, hol, resimli koridor, basamaklı salon, resim atölyesi, bilgisayar sınıfı.
// Kaynak üniversitenin fotoğrafları (docs/raporlar/31-fass-ici.md). Kat planı yok: odaların sırası tahmin.
import * as THREE from 'three';
import {canvasTex} from '../../core.js';
import {edge} from './ortak.js';
import {A,FL as PF} from '../people.js';

/** doğu duvarı, güneydoğu köşesinden kuzeye; KAPI fass.blend'deki siyah çift kapının ortası */
const DOGU=edge([[17.7,-153.5],[-4.9,-78.7]],0),KAPI=57,ESIK=23.13;
// u kapıdan kuzeye, v duvardan içeri
const U0=-39.6,U1=12.6,V1=20.9,HOL=-6,ATL=-18.6,K0=12.9,K1=15.6,PC=[-15,-1];

export function plan(m,G,{door,cut,fin}){
  const e=DOGU,R={name:'FASS',H:3.9};door(R,e,KAPI,2.1,2.4,{ramp:1.8,main:1});R.y=ESIK;R.front=[];cut(R,e,KAPI-1.1,KAPI+1.1,2.43);
  R.P=[e.at(KAPI+U0,.3),e.at(KAPI+U1,.3),e.at(KAPI+U1,V1),e.at(KAPI+U0,V1)];fin('fassic',R)
}

/** on iki çizim, 4x3 hücre: kahverengi kâğıda kömür kalemle portreler. Hepsi oyuna ait, asılı işlerin kopyası değil */
function cizimler(g,W,H){
  const r=(a=>()=>(a=(a*16807)%2147483647)/2147483647)(4211),w=W/4,h=H/3,KG=['#cdb08a','#c6a57c','#d8c6a8','#b99a73'],BY=['#8d2f22','#24486b','#c98a24','#3f5a44'];
  for(let k=0;k<12;k++){const x0=(k%4)*w,y0=(k/4|0)*h,cx=x0+w*(.44+.12*r()),cy=y0+h*(.36+.06*r()),R=w*(.15+.04*r());g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();g.fillStyle=KG[k%4];g.fillRect(x0,y0,w,h);
    if(k%3===2){g.fillStyle=BY[(k/3|0)%4];g.globalAlpha=.75;g.fillRect(x0+w*.08,y0+h*(.1+.3*r()),w*.84,h*.42);g.globalAlpha=1}
    // omuz, boyun, baş
    g.fillStyle='rgba(30,24,22,.82)';g.beginPath();g.moveTo(cx-R*2.5,y0+h);g.quadraticCurveTo(cx-R*2.2,cy+R*2.3,cx-R*.5,cy+R*1.75);g.lineTo(cx+R*.5,cy+R*1.75);g.quadraticCurveTo(cx+R*2.2,cy+R*2.3,cx+R*2.5,y0+h);g.fill();
    g.fillStyle=KG[(k+2)%4];g.fillRect(cx-R*.38,cy+R*.9,R*.76,R*1.05);g.beginPath();g.ellipse(cx,cy,R*.92,R*1.28,(r()-.5)*.3,0,7);g.fill();
    g.fillStyle='rgba(26,20,18,.88)';g.beginPath();g.ellipse(cx+(r()-.5)*R*.4,cy-R*.62,R*1.12,R*.86,(r()-.5)*.6,0,7);g.fill();if(k%2)g.fillRect(cx-R*1.08,cy-R*.6,R*.42,R*2.1);
    // yüz: birkaç çizgi
    g.strokeStyle='rgba(28,20,18,.85)';g.lineWidth=w*.011;g.lineCap='round';for(const s of[-1,1]){g.beginPath();g.ellipse(cx+s*R*.36,cy+R*.1,R*.17,R*.08,0,0,7);g.stroke()}g.beginPath();g.moveTo(cx,cy+R*.12);g.lineTo(cx-R*.12,cy+R*.52);g.lineTo(cx+R*.08,cy+R*.55);g.stroke();g.beginPath();g.moveTo(cx-R*.26,cy+R*.82);g.quadraticCurveTo(cx,cy+R*(.8+.16*r()),cx+R*.28,cy+R*.8);g.stroke();
    // tarama
    g.lineWidth=w*.005;g.strokeStyle='rgba(28,20,18,.35)';for(let i=0;i<46;i++){const x=cx+R*(.2+.75*r()),y=cy+R*(-.4+2.6*r()),l=R*(.25+.4*r());g.beginPath();g.moveTo(x,y);g.lineTo(x+l*.7,y-l);g.stroke()}
    g.restore()}
}

export function insa(E,rooms,K){
  const{shop,iwall,chair,sofa,plant,deck,EMP,OAK,STEEL,BLK,WHT}=K;
  const LIT=[1,.98,.94,9],DUVAR=[.92,.91,.88,0],ZEMIN=[.80,.70,.55,2],ETEK=[.56,.47,.36,2],ALU=[.60,.61,.62,8],SIYAH=[.045,.045,.05,0],KAPIR=[.66,.36,.14,6],KASA=[.50,.52,.54,8],LACI=[.07,.12,.30,0],SARI=[.90,.66,.02,0],MAVI=[.10,.16,.36,7],HALI=[.24,.24,.25,3];
  shop('fassic',{floor:ZEMIN,wall:DUVAR,ceil:[.92,.92,.90,10],skirt:ETEK,n:16,fill(S,f,R){const H=R.H,y=R.y;R.D=46;
    const spot=(u,v)=>{for(const a of[0,Math.PI/4])f.box(u,H-.012-a*.004,v,.2,.02,.2,LIT,a)},resimler=[];
    /** alüminyum çerçeveli, siyah paspartulu iş; (nu,nv) baktığı yön */
    const tablo=(u,v,nu,nv,k,w=1.35,h=1.9,z=1.62)=>{f.box(u+nu*.03,z,v+nv*.03,nu?.05:w+.16,h+.16,nu?w+.16:.05,ALU);f.box(u+nu*.058,z,v+nv*.058,nu?.012:w,h,nu?w:.012,SIYAH);resimler.push([u+nu*.075,z,v+nv*.075,nu,nv,w*.74,h*.80,k])};
    // uzak gölge haritası çizilirken oda gizli: güneş üst katın camlarından zemine düşmesin
    f.out((U0+U1)/2,H+.2,V1/2+.2,U1-U0,.04,V1,DUVAR);for(const[p,q]of[[U0,-1.25],[1.25,U1]])f.out((p+q)/2,H/2+.1,.2,q-p,H+.3,.03,DUVAR);f.out((U0+U1)/2,H/2+.1,V1+.12,U1-U0,H+.3,.03,DUVAR);
    // --- duvarlar
    iwall(S,f,[HOL,.35],[HOL,K0],H,DUVAR);iwall(S,f,[ATL,.35],[ATL,K0],H,DUVAR);
    iwall(S,f,[U0,K0],[HOL,K0],H,DUVAR,[[ATL-U0-2.9,ATL-U0-1.4],[HOL-U0-2.6,HOL-U0-1.3]],2.3);
    iwall(S,f,[U0,K1],[U1,K1],H,DUVAR,[[PC[1]-U0-2.4,PC[1]-U0-1.1]],2.3);for(const u of PC)iwall(S,f,[u,K1],[u,V1],H,DUVAR);
    for(const[a,b]of[[U0,ATL-2.9],[ATL-1.4,HOL-2.6],[HOL-1.3,HOL]])f.box((a+b)/2,.055,K0+.07,b-a,.11,.03,ETEK);for(const[a,b]of[[U0,PC[1]-2.4],[PC[1]-1.1,U1]])f.box((a+b)/2,.055,K1-.07,b-a,.11,.03,ETEK);f.box(HOL+.07,.055,6.6,.03,.11,12.4,ETEK);
    const kapi=(u,v,s,t)=>{f.box(u,1.08,v,1.0,2.16,.07,KAPIR);for(const q of[-.57,.57])f.box(u+q,1.12,v,.14,2.24,.16,KASA);f.box(u,2.2,v,1.28,.12,.16,KASA);f.box(u+.38,1.05,v+s*.06,.14,.03,.05,STEEL);f.box(u+.95,1.62,v+s*.03,.34,.26,.02,LACI);if(t)f.sign(t,u+.95,v+s*.05,1.62,0,s,.30,.10,{fg:'#ffffff'})};
    /** açık kapının kasası ve levhası; [a,b] boşluk */
    const gecit=(a,b,v,s,t,bg)=>{for(const u of[a-.05,b+.05])f.box(u,1.15,v,.12,2.3,.20,KASA);f.box((a+b)/2,2.34,v,b-a+.22,.10,.20,KASA);f.sign(t,(a+b)/2,v+s*.09,2.62,0,s,2.2,.30,{bg,fg:'#ffffff',em:.5})};
    gecit(ATL-2.9,ATL-1.4,K0,1,'SALON','#8d1420');gecit(HOL-2.6,HOL-1.3,K0,1,'RESİM ATÖLYESİ','#17181b');gecit(PC[1]-2.4,PC[1]-1.1,K1,-1,'BİLGİSAYAR SINIFI','#121f4d');
    // --- hol
    f.sign('',HOL+.08,4.6,2.15,1,0,3.8,1.2,{bg:'#5b1220',lines:[['FASS',1.4,'#ffffff'],['Sanat ve Sosyal Bilimler Fakültesi',.42,'#f0cfc9']],em:.6});tablo(HOL+.06,9.2,1,0,1,1.7,2.4,1.75);tablo(U1-.06,10.6,-1,0,6,1.7,2.4,1.75);
    f.box(-3.2,.55,4.6,.8,1.1,3.0,KAPIR);f.box(-3.2,1.12,4.6,.95,.05,3.2,[.15,.15,.16,2]);f.solid(-3.7,3.0,-2.7,6.2,{y0:y-1,y1:y+1.3});f.sign('DANIŞMA',-2.77,4.6,.62,1,0,1.8,.32,{fg:'#f2efe6'});f.man(-4.2,4.4,0,{an:A.SERVE,...EMP});
    sofa(f,5.6,1.5,Math.PI/2,2.1,[.42,.05,.06,7]);f.man(5.2,1.5,Math.PI/2,{an:A.SITCUP});plant(f,3.4,1.0,1.5);plant(f,7.8,1.0,1.5);plant(f,-5.2,11.8,1.6);
    // üst kata çıkan beyaz merdiven (kapalı): iki kol, arada sahanlık
    {const B=[.93,.93,.92,0],TS=[.74,.66,.54,2],w=1.9,ua=11.45,ub=9.35,n=12,zt=n*.17,vs=2.6+n*.30;
      /** iki nokta arasında eğik küpeşte */const kupeste=(u,v0,z0,v1,z1,k=.05)=>{for(const s of[-1,1]){const q=(v,z)=>{const a=f.at(u+s*.02,v);return[a[0],y+z,-a[1]]},n_=f.n(s,0),P=[q(v0,z0-k/2),q(v1,z1-k/2),q(v1,z1+k/2),q(v0,z0+k/2)];if((s>0)===(v1>v0))P.reverse();S.w.quad(...P,[n_[0],0,-n_[1]],[[0,0],[1,0],[1,k],[0,k]],STEEL)}};
      for(let i=0;i<n;i++){const z=(i+1)*.17,v=2.6+i*.30;f.box(ua,z-.03,v+.15,w,.06,.34,TS);f.box(ua,z-.13,v+.17,w-.1,.15,.26,B)}
      for(let i=0;i<10;i++){const z=zt+(i+1)*.17,v=vs-i*.30;f.box(ub,z-.03,v-.15,w,.06,.34,TS);f.box(ub,z-.13,v-.17,w-.1,.15,.26,B)}
      f.box((ua+ub)/2,zt-.09,vs+.8,ua-ub+w,.18,1.7,B);f.box((ua+ub)/2,zt+.005,vs+.8,ua-ub+w,.02,1.7,TS);
      for(const u of[ua-w/2,ua+w/2])for(const h of[.55,1.0])kupeste(u,2.6,h,vs,zt+h);for(const u of[ub-w/2,ub+w/2])for(const h of[.55,1.0])kupeste(u,vs,zt+h,vs-3,zt+1.7+h);
      for(let i=0;i<5;i++){const k=i/4;for(const u of[ua-w/2,ua+w/2])f.box(u,k*zt+.5,2.6+k*(vs-2.6),.045,1.0,.045,STEEL);for(const u of[ub-w/2,ub+w/2])f.box(u,zt+k*1.7+.5,vs-k*3,.045,1.0,.045,STEEL)}
      for(const h of[.55,1.0])f.box((ua+ub)/2,zt+h,vs+1.62,ua-ub+w,.045,.045,STEEL);f.box(ub-w/2,zt+1.0,vs+.8,.045,.045,1.65,STEEL);
      f.solid(ub-w/2-.05,2.2,U1,vs+1.7,{y0:y-1,y1:y+4});f.box(ua,.78,2.4,w,.06,.03,[.62,.05,.06,8]);f.sign('ÜST KAT KAPALI',ua,2.37,1.02,0,-1,1.5,.24,{bg:'#17181b',fg:'#ffffff',em:.3})}
    for(const[u,v]of[[-3,2],[0,2],[3,2],[-3,6],[0,6],[3,6],[7,6],[-3,10],[0,10],[3,10],[7,10]])spot(u,v);for(let u=U0+1.5;u<U1;u+=2.8)spot(u,(K0+K1)/2);
    f.sign('ÇIKIŞ',0,.36,2.72,0,1,.8,.22,{bg:'#0f7a3d',fg:'#ffffff',em:.7});f.man(2.4,7.0,2.2,{an:A.PHONE});f.man(1.7,7.7,-.9,{an:A.DRINK});
    // --- koridor: iki yanda öğrenci işleri
    [-37.6,-35.4,-33.2,-31,-28.8,-26.6,-24.4,-16.2,-14,-11.8].forEach((u,i)=>tablo(u,K0+.06,0,1,i%12));[-33.4,-31.2,-26.4,-24.2,-19.4,-17.2,-12.2,-10,-7.8,2.2,9.8].forEach((u,i)=>tablo(u,K1-.06,0,-1,(i*5+3)%12));
    for(const u of[-36.4,-28.8,-21.8,5.6])kapi(u,K1-.03,-1);f.box(-5.4,.45,K1-.33,.42,.90,.42,[.03,.16,.46,8]);f.box(-5.4,.93,K1-.33,.46,.07,.46,[.02,.10,.30,8]);f.solid(-5.65,K1-.6,-5.15,K1,{y0:y-1,y1:y+1.1});
    f.sign('ÇIKIŞ',U0+.10,(K0+K1)/2,2.75,1,0,.8,.22,{bg:'#0f7a3d',fg:'#ffffff',em:.7});f.man(-22.8,14.2,0,{an:A.WALK});f.man(-10.4,14.1,1.4,{an:A.IDLE});f.man(4.2,13.9,Math.PI,{an:A.WALK});
    // --- salon: sıralar geriye doğru yükselir, ortada merdivenli yol
    {const c0=ATL-5.6,ADIM=1.3,N=11,RS=.115,KR=[.56,.025,.045,7],SY=[.05,.05,.055,8],vm=6.6;f.box((U0+ATL)/2,.008,vm,ATL-U0-.1,.016,12.4,HALI);
      const bos=[];for(let i=0;i<N;i++){const z=RS*(i+1),u=c0-i*ADIM;f.box(u,z/2,vm,ADIM,z,12.4,HALI);f.box(u+ADIM/2-.02,z-.01,vm,.05,.025,1.5,[.70,.70,.68,8]);deck(f,u-ADIM/2-(i===N-1?2:.03/* basamaklar arasında aralık kalmasın */),.35,u+ADIM/2,12.85,z);if(i===N-1)f.box(u-1.35,z/2,vm,1.45,z,12.4,HALI);
        for(const[v0,v1]of[[.95,5.75],[7.45,12.25]]){const n=8;f.wall([u-.18,v0],[u-.18,v1],{low:1,y0:y+z-.3,y1:y+z+.95});for(let k=0;k<n;k++){const v=v0+(k+.5)*(v1-v0)/n,q=i*16+k+(v0>6?8:0);f.box(u,z+.44,v,.44,.09,.48,KR);f.box(u-.22,z+.76,v,.07,.56,.49,KR);f.box(u-.27,z+.72,v,.045,.60,.45,SY);f.box(u-.12,z+.20,v,.10,.40,.08,SY);
          if([3,12,21,25,38,44,51,58,66,77].includes(q))f.man(u+.02,v,0,{an:A.SIT,up:z,deep:1,no:PF.BAG|PF.PACK|PF.SKIRT|PF.CAP});else if([9,29,54,70,93].includes(q))bos.push([u,v,z])}}}
      for(const[u,v,z]of bos){const p=f.at(u+.42,v);E.acts.add({x:p[0],y:p[1],h:y+z,r:.75,t:'koltuğa otur',fn:({foot})=>{const s=f.at(u+.02,v);foot.x=s[0];foot.z=-s[1];foot.yaw=-f.a;foot.pitch=.02;foot.play(A.SIT,3600,-f.a);foot.y=y+z;foot.put()}})}
      // sahne: perde, kürsü, masa
      f.box(ATL-.10,2.15,vm,.04,2.5,5.0,KASA);f.box(ATL-.13,2.15,vm,.02,2.4,4.9,[.96,.96,.95,8]);f.sign('',ATL-.15,vm,2.15,-1,0,4.6,2.1,{bg:'#f4f1ea',lines:[['GÖRSEL SANATLAR',.9,'#5b1220'],['Dönem sonu sergisi',.5,'#33302c'],['koridorda, hepiniz bekleniyorsunuz',.34,'#6b655c']],em:.35});
      f.box(ATL-1.7,.55,9.6,.55,1.1,.7,KAPIR);f.box(ATL-1.75,1.13,9.6,.62,.05,.78,[.12,.12,.13,2]);f.solid(ATL-2.0,9.2,ATL-1.4,10.0,{y0:y-1,y1:y+1.2});f.man(ATL-1.05,9.6,Math.PI,{an:A.IDLE,...EMP,fixed:1,deep:1});f.box(ATL-1.8,.74,3.2,.7,.05,1.8,WHT);f.box(ATL-1.55,.37,3.2,.05,.7,1.7,KASA);f.solid(ATL-2.15,2.3,ATL-1.45,4.1,{low:1,y0:y-1,y1:y+.9});
      // arka duvar: iki kapı, ortada makine dairesinin penceresi; tavanda üç ışık yarığı
      const zb=RS*N,ud=U0+.12;for(const v of[2.4,10.8]){f.box(ud,zb+1.05,v,.06,2.1,1.0,KAPIR);for(const q of[-.57,.57])f.box(ud,zb+1.08,v+q,.12,2.16,.12,KASA);f.sign('ÇIKIŞ',ud+.06,v,zb+2.36,1,0,.6,.17,{bg:'#0f7a3d',fg:'#ffffff',em:.7})}f.box(ud,zb+1.72,vm,.06,.62,2.6,KAPIR);f.box(ud+.03,zb+1.72,vm,.04,.48,2.44,[.08,.09,.11,8]);
      for(const v of[2.6,6.6,10.6]){f.box(-30,H-.03,v,15,.05,.9,WHT);f.box(-30,H-.065,v,14.6,.02,.55,LIT)}f.box(-27,H-.28,vm,.42,.20,.36,WHT);f.box(-27,H-.09,vm,.05,.2,.05,STEEL)}
    // --- resim atölyesi: siyah duvarlar, şövaleler
    {const um=(ATL+HOL)/2,w=HOL-ATL-.3;f.box(um,H/2,.42,w,H,.03,SIYAH);f.box(ATL+.12,H/2,6.6,.03,H,12.3,SIYAH);f.box(HOL-.12,H/2,6.6,.03,H,12.3,SIYAH);f.box(um,.008,6.6,w,.016,12.4,[.52,.44,.31,2]);for(let a=ATL+.2,i=0;i<2;i++){const b=i?HOL-1.35:HOL-2.65,c=i?HOL-.2:a;f.box((b+c)/2,H/2,K0-.12,Math.abs(c-b)*(i?1:1),H,.03,SIYAH)}
      for(let i=0;i<22;i++){const u=ATL+1.5+(i%11)*.98,z=1.35+(i/11|0)*.92+.07*Math.sin(i*2.3);f.box(u,z,.445,.56,.76,.01,[.90,.89,.85,0]);resimler.push([u,z,.455,0,1,.44,.62,(i*7+2)%12])}
      f.box(um,.20,6.4,2.0,.40,2.0,[.16,.16,.17,6]);f.solid(um-1,5.4,um+1,7.4,{low:1,y0:y-1,y1:y+.8});f.box(um,.68,6.4,.42,.56,.42,WHT);f.box(um,1.12,6.4,.20,.32,.20,[.78,.76,.70,0]);f.box(um,1.36,6.4,.26,.20,.24,[.78,.76,.70,0]);
      const Y=[.44,.17,.07,6];for(let i=0;i<9;i++){const a=i/9*Math.PI*2+.35,q=3.7,u=um+Math.cos(a)*q,v=6.4+Math.sin(a)*q*1.02,ca=Math.cos(a),sa=Math.sin(a);f.box(u,.72,v,.05,1.44,.62,Y,a);f.box(u+ca*.28,.42,v+sa*.28,.55,.06,.30,Y,a);f.box(u+ca*.05,1.12,v+sa*.05,.03,.62,.84,[.72,.52,.28,6],a);f.box(u+ca*.075,1.13,v+sa*.075,.012,.52,.70,[.92,.91,.87,0],a);f.solid(u-.3,v-.3,u+.3,v+.3,{low:1,y0:y-1,y1:y+1.2});
        const s=[um+Math.cos(a)*(q+.78),6.4+Math.sin(a)*(q+.78)*1.02];f.box(s[0],.44,s[1],.36,.06,.36,Y,a);f.box(s[0],.21,s[1],.26,.42,.26,[.30,.12,.05,6],a);if(i%3!==1)f.man(s[0],s[1],a+Math.PI,{an:A.SIT,deep:1,no:PF.BAG|PF.PACK|PF.SKIRT|PF.CAP})}
      f.man(um+1.9,9.2,-2.2,{an:A.CROSS,...EMP,fixed:1});for(const u of[um-3,um,um+3])f.box(u,H-.03,6.4,1.6,.04,.3,LIT)}
    // --- bilgisayar sınıfı: sarı duvar, tek sıra ekran
    {const[a,b]=PC,um=(a+b)/2;f.box(um,H/2,V1-.06,b-a-.2,H,.03,SARI);f.box(um,.008,(K1+V1)/2,b-a-.2,.016,V1-K1-.2,[.62,.42,.20,2]);f.sign('GÖR · ÇİZ · ANLAT',um,V1-.09,2.75,0,-1,10.5,1.15,{fg:'#1d2138'});f.box(um,.74,V1-.55,b-a-.8,.05,.85,[.80,.70,.52,6]);f.solid(a+.3,V1-1.0,b-.3,V1,{low:1,y0:y-1,y1:y+1.2});
      for(let i=0;i<8;i++){const u=a+1.3+i*1.62;f.box(u,1.10,V1-.42,.56,.36,.04,[.05,.05,.055,8]);f.box(u,1.10,V1-.445,.50,.30,.01,i%3?[.20,.34,.52,9]:[.05,.06,.08,8]);f.box(u,.84,V1-.40,.10,.18,.08,BLK);f.box(u,.775,V1-.72,.44,.02,.15,[.06,.06,.065,8]);f.box(u+.62,.38,V1-.45,.20,.44,.46,[.07,.07,.075,8]);f.box(u-.75,.36,V1-.55,.05,.72,.8,SARI);chair(f,u,V1-1.38,Math.PI/2,MAVI,BLK);if([1,2,5,6].includes(i))f.man(u,V1-1.36,Math.PI/2,{an:A.SIT,deep:1,no:PF.BAG|PF.PACK|PF.SKIRT|PF.CAP})}
      for(const u of[a+3.5,um,b-3.5])f.box(u,H-.03,18.2,1.4,.04,.32,LIT)}
    // --- bütün resimler tek örgüde
    {const P=[],N=[],T=[],I=[];for(const[u,z,v,nu,nv,w,h,k]of resimler){const p=f.at(u,v),n=f.n(nu,nv),X=n[0],Z=-n[1],rx=Z,rz=-X,o=P.length/3,x0=(k%4)/4,y1=1-(k/4|0)/3;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(p[0]+rx*a*w/2,y+z+b*h/2,-p[1]+rz*a*w/2);N.push(X,0,Z);T.push(x0+(a+1)/8,y1-(1-b)/6)}I.push(o,o+1,o+2,o,o+2,o+3)}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);const t=canvasTex(1024,1020,cizimler),me=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,roughness:.9,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.34}));me.matrixAutoUpdate=false;S.g.add(me)}
  }})}
