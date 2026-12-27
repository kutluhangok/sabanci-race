// Hangarın güney kanadı: aynalı dans stüdyosu. Odanın yarısı gerçek, öteki yarısı aynanın içi
import {lerp} from '../../core.js';
import {clean} from '../buildings.js';
import {nearEdge} from './ortak.js';
import {A,FL as PF} from '../people.js';

export function plan(m,G,{B,door,cut,fin}){
  const P=clean(B('Hangar').o),e=nearEdge(P,14.1,-352.2),R={name:'Dans stüdyosu',H:3.3,shop:1,M:5.3};door(R,e,3.4,2.4,2.5,{main:1,ramp:1.8});R.front=[[e,1.9,4.9]];cut(R,e,1.9,4.9,2.65,-.6);R.P=[e.at(.35,.3),e.at(e.l-.4,.3),e.at(e.l-.4,10.3),e.at(.35,10.3)];R.e=e;fin('stud',R)
}

export function insa(E,rooms,K){
  const{shop,gsign,OAK,STEEL,BLK}=K;
  // Ayna pahalı bir yansıma çizimi değil: camın arkasında odanın ve dansçıların aynalanmış kopyası durur.
  shop('stud',{floor:[.60,.41,.24,1],wall:[.86,.85,.83,0],ceil:[.10,.10,.11,0],front:{cl:[.05,.05,.055,4],bc:[.05,.05,.055,4],step:1.3},n:4,win:(i,e)=>{const d=rooms.stud.doors[0],k=e.n[0]*d.n[0]+e.n[1]*d.n[1];if(e.l<12||k>.5)return[];return[]},fill(S,f,R,d){const M=R.M,L=R.e.l,u0=.4-d.t,u1=L-.45-d.t,uc=(u0+u1)/2+1.2,PINK=[1,.22,.62,9],MAV=[.25,.55,1,9],box=(u,z,v,a,b,c,cl)=>{f.box(u,z,v,a,b,c,cl);f.box(u,z,2*M-v,a,b,c,cl)};R.D=30;
    gsign(S,d,'DANS STÜDYOSU',2.86,2.7,.36,{bg:'#160620',fg:'#ff7fc0',em:.9},d.t,-.25);
    // ayna panoları, dikişleri, bale barı
    f.glass((u0+u1)/2,1.52,M,u1-u0,2.76,.012,[1,1,1,0]);const n=8;for(let i=0;i<=n;i++)f.box(lerp(u0,u1,i/n),1.52,M,i%n?.016:.09,2.80,.03,i%n?[.30,.31,.33,8]:BLK);f.box((u0+u1)/2,.07,M,u1-u0,.14,.05,BLK);f.box((u0+u1)/2,2.96,M,u1-u0,.10,.06,BLK);f.box((u0+u1)/2,3.15,M,u1-u0,.30,.05,[.10,.10,.11,0]);f.wall([u0,M],[u1,M]);
    for(const z of[.86,1.08])box((u0+u1)/2,z,M-.22,u1-u0-.4,.045,.045,[.58,.38,.20,6]);for(let i=0;i<=6;i++)box(lerp(u0+.3,u1-.3,i/6),.97,M-.12,.03,.30,.22,STEEL);
    // ışık şeritleri, arka duvarda yazı ve kapının aynadaki karşılığı
    for(const v of[1.5,3.6])for(let i=0;i<5;i++)box(lerp(u0+1.6,u1-1.6,i/4),R.H-.05,v,1.9,.05,.10,i%2?PINK:MAV);for(const z of[.16,R.H-.16])box(uc,z,.36,u1-u0-6,.04,.04,z<1?MAV:PINK);
    const YZ={bg:'#120a1e',lines:[['BİR KERE DAHA',1,'#ff7fc0'],['baştan alıyoruz',.7,'#9cc7ff']],em:.9};f.sign('',uc,.36,1.9,0,1,4.4,1.1,YZ);{const t=f.at(uc,2*M-.36),q=f.n(0,-1);S.sg.add('',[t[0],R.y+1.9,t[1]],q,4.4,1.1,YZ);S.sg.s.children.at(-1).scale.x=-1;S.sg.s.children.at(-1).material.side=2;S.sg.s.children.at(-1).updateMatrix()}
    f.box(0,1.27,10.24,2.4,2.5,.04,[.62,.74,.86,9]);for(const u of[-1.2,0,1.2])f.box(u,1.27,10.20,.07,2.5,.06,BLK);
    // hoparlörler, sıra, çantalar ve su şişeleri
    for(const u of[u0+.45,u1-.45]){box(u,.62,.75,.52,1.24,.46,BLK);for(const z of[.36,.88])box(u,z,.99,.34,.34,.02,[.20,.20,.22,8]);f.solid(u-.3,.4,u+.3,1.05)}box(uc+4.4,.24,.66,2.6,.06,.42,OAK);for(const x of[-1.1,1.1])box(uc+4.4+x,.11,.66,.06,.22,.38,BLK);f.solid(uc+3,.4,uc+5.8,.9);for(const[x,c]of[[-.9,[.62,.10,.10,7]],[-.2,[.10,.22,.45,7]],[.6,[.12,.12,.13,7]]])box(uc+4.4+x,.40,.66,.44,.28,.28,c);for(let i=0;i<4;i++)box(uc+5.35+i*.11,.38,.62,.06,.22,.06,[.55,.75,.92,8]);
    // on dansçı ve aynadaki eşleri: ph>=1 olan kişi hareketi ters yüz oynar
    const N=PF.SKIRT|PF.BAG|PF.PACK|PF.PUFF|PF.CUP|PF.GLASS|PF.CAP,UST=[0xe9e6dc,0xc9242e,0x1d6b8f,0x7a2fb0,0x15161a];for(let i=0;i<10;i++){const r0=i<5,u=uc+(r0?[-5.25,-3.15,-1.05,1.05,3.15][i]:[-4.2,-2.1,0,2.1,4.2][i-5]),v=r0?2.95:1.75;if(i===7)continue;const p=f.man(u,v,Math.PI/2,{an:A.HIPHOP,fem:i%2,top:UST[i%5],bot:i%3?0x1d1f24:0x3b3f48,no:N,flags:i%4===1?PF.HOOD|PF.SLEEVE:0}),q=f.man(u,2*M-v,-Math.PI/2,{an:A.HIPHOP,no:N});p.ph=.31;Object.assign(q,{c:p.c,f:p.f,sc:p.sc,w:p.w,ph:1.31})}
    {const p=f.man(u1-1.1,2.2,Math.PI/2+.5,{an:A.HIPHOP,fem:1,no:N,top:0xe9e6dc}),q=f.man(u1-1.1,2*M-2.2,-Math.PI/2-.5,{an:A.HIPHOP,no:N});p.ph=.31;Object.assign(q,{c:p.c,f:p.f,sc:p.sc,w:p.w,ph:1.31})}
    R.sahne={p:f.at(uc,4.15),yaw:-(f.a+Math.PI/2)};/* dünyadaki bir noktanın aynadaki yeri */{const a=f.at(0,M),nn=f.n(0,1);R.ayna={a,n:nn}}const p=f.at(uc,1);E.sounds.push({x:p[0],y:p[1],h:R.y,k:'hiphop',v:.75,R:9,n:0,room:R,akis:1})}});
}
