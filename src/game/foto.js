// Cep telefonunun kamerası ve galerisi. S.map=4 iken vizör açıktır: oyuncu durur, dünya akar, sürükleyerek bakılır.
// Fotoğraflar yalnız bu tarayıcıda, IndexedDB'de durur (sr_foto). Açılamazsa sekme kapanana kadar bellekte tutulur.
import {clamp} from '../core.js';
import {PHONE} from '../device.js';
import {PLACES} from '../world/landmarks.js';
import {fotoIsi} from './mesaj.js';
import {unlock,lock} from './onfoot.js';
import {cepAc} from './phone.js';
import {dyn,render} from './quality.js';
import {S,D,cam,foot,ren,seen,snd,w} from './state.js';

const SINIR=40;
let adet=0,kok=null,ipt=null,bellek=[],db=null,mesgul=false;
const ac=()=>db??=new Promise(r=>{try{const q=indexedDB.open('sr_foto',1);q.onupgradeneeded=()=>q.result.createObjectStore('f',{keyPath:'id'});q.onsuccess=()=>r(q.result);q.onerror=q.onblocked=()=>r(null)}catch{r(null)}});
const iste=async(m,f)=>{const d=await ac();if(!d)return null;return new Promise((r,x)=>{const t=d.transaction('f',m),q=f(t.objectStore('f'));t.oncomplete=()=>r(q.result);t.onerror=t.onabort=()=>x(t.error)})};
/** yeniden eskiye [{id,yer,self,blob}] */
export const fotolar=async()=>[...bellek,...await iste('readonly',s=>s.getAll()).catch(()=>null)||[]].sort((a,b)=>b.id-a.id);
export const fotoBul=async id=>bellek.find(f=>f.id===id)||await iste('readonly',s=>s.get(id));
export const fotoSil=async id=>{bellek=bellek.filter(f=>f.id!==id);await iste('readwrite',s=>s.delete(id)).catch(()=>{})};
const yerAdi=()=>{let n='Kampüs',b=9;for(const p of PLACES){if(p[4]&&!seen.has(p[0]))continue;const d=Math.hypot(foot.x-p[1],-foot.z-p[2])/p[3];if(d<Math.min(1.15,b)){b=d;n=p[0]}}return n};

export const fotoOlur=()=>foot.on&&!S.pas&&!foot.ride;
/** vizörü aç: self ön kamera */
export function fotoAc(self=false){if(S.map!==3||!fotoOlur())return;cepAc(false);unlock();S.map=4;S.foto={self:false,z:1};foot.cep=true;kur();kok.hidden=false;document.body.classList.add('foto');cevir(self);kucuk()}
export function fotoKapat(geri=true){if(S.map!==4)return;S.map=false;fotoTemiz();if(geri)cepAc(true);else lock()}
/** oyun baştan kurulunca da çağrılır */
export function fotoTemiz(){S.foto=null;foot.foto=0;foot.cep=false;if(kok)kok.hidden=true;document.body.classList.remove('foto');if(foot.on)foot.put()}
function cevir(v){S.foto.self=v;S.foto.z=1;foot.foto=v?2:1;foot.pitch=v?0:clamp(foot.pitch,-.5,.35);foot.put()}
const yakin=k=>{if(S.foto)S.foto.z=clamp(S.foto.z*k,1,S.foto.self?1.6:5)};
export function fotoTus(c){if(c==='Space'||c==='Enter')cek();else if(c==='KeyQ'||c==='KeyF')cevir(!S.foto.self);else if(c==='Escape'||c==='KeyX')fotoKapat();else if(c==='KeyM')fotoKapat(false)}
export function fotoKamera(){const f=S.foto,c=Math.cos(foot.yaw),s=Math.sin(foot.yaw);
  if(f.self){if(Math.abs(foot.a-foot.yaw)>1e-4){foot.a=foot.yaw;foot.put()}const p=clamp(foot.pitch,-.6,.6),t=w.col.ray(foot.x,foot.z,foot.x+c*1.1,foot.z+s*1.1,foot.y+1.5),d=Math.max(.42,Math.min(.86,1.1*t-.12)),sc=foot.p.sc||1;
    cam.position.set(foot.x+c*d-s*.16,foot.y+(1.66+p*.5)*sc,foot.z+s*d+c*.16);cam.lookAt(foot.x+s*.10,foot.y+1.57*sc,foot.z-c*.10);cam.fov=66/f.z}
  else{const p=clamp(foot.pitch,-1,1.1),h=foot.pl||foot.em===4?1.15:1.58;cam.position.set(foot.x+c*.14,foot.y+h,foot.z+s*.14);cam.lookAt(cam.position.x+c*Math.cos(p),cam.position.y-Math.sin(p),cam.position.z+s*Math.cos(p));cam.fov=58/f.z}
  cam.updateProjectionMatrix()}
const bilgi=t=>{const b=kok.querySelector('.fb');b.textContent=t;b.classList.add('on');clearTimeout(ipt);ipt=setTimeout(()=>b.classList.remove('on'),2200)};
async function cek(){if(mesgul||!S.foto)return;mesgul=true;try{const self=S.foto.self,yer=yerAdi();if(adet>=SINIR){bilgi(`Galeri dolu (${SINIR}). Birkaçını silmelisin.`);return}
  dyn.begin();render(1/60);dyn.end();const s=ren.domElement,W=Math.min(1600,s.width),c=document.createElement('canvas');c.width=W;c.height=Math.round(s.height*W/s.width);c.getContext('2d').drawImage(s,0,0,c.width,c.height); // aynı karede okunmalı: çizim tamponu saklanmıyor
  snd.cal('deklansor');kok.classList.remove('fl');void kok.offsetWidth;kok.classList.add('fl');
  const is=fotoIsi(self);if(is)bilgi(is);
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.88));if(!blob){bilgi('Fotoğraf kaydedilemedi');return}const f={id:Date.now(),yer,self,blob};let kalici=true;
  if(!await ac())kalici=false;else await iste('readwrite',q=>q.put(f)).catch(()=>{kalici=false});if(!kalici)bellek.push(f);
  adet++;if(!is||!kalici)bilgi((kalici?'Galeriye kaydedildi':'Tarayıcı saklamıyor, kapatmadan indir'));kucuk()}catch(e){console.warn('foto',e);bilgi('Fotoğraf çekilemedi')}finally{mesgul=false}}
async function kucuk(){const b=kok.querySelector('.fg'),L=await fotolar(),f=L[0];adet=L.length;if(b.u)URL.revokeObjectURL(b.u);b.u=f?URL.createObjectURL(f.blob):null;b.style.backgroundImage=f?`url(${b.u})`:''}
function kur(){if(kok)return;kok=document.createElement('section');kok.id='ftg';kok.hidden=true;
  kok.innerHTML=`<div class="fi"></div><p class="fb" role="status"></p><p class="fk">${PHONE?'Bakmak için sürükle':'Sürükle: bak · Boşluk: çek · Q: çevir · Esc: kapat'}</p><button class="fx">Kapat</button><div class="fz"><button aria-label="Yakınlaş">+</button><button aria-label="Uzaklaş">−</button></div><div class="fa"><button class="fg" aria-label="Galeri"></button><button class="fc" aria-label="Fotoğraf çek"></button><button class="fs" aria-label="Kamerayı çevir"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M12 5V1.500L7 6l5 4.500V7a5 5 0 0 1 4.600 7l1.500 1.500A7 7 0 0 0 12 5zM7.400 10L5.900 8.500A7 7 0 0 0 12 19v3.500l5-4.500-5-4.500V17a5 5 0 0 1-4.600-7z"/></svg></button></div>`;
  const q=s=>kok.querySelector(s),z=q('.fz').children;q('.fx').onclick=()=>fotoKapat();q('.fc').onclick=cek;q('.fs').onclick=()=>cevir(!S.foto.self);q('.fg').onclick=()=>{fotoKapat();cepAc('Galeri')};z[0].onclick=()=>yakin(1.35);z[1].onclick=()=>yakin(1/1.35);
  let t=null;kok.addEventListener('pointerdown',e=>{if(e.target.closest('button')||t)return;t=[e.pointerId,e.clientX,e.clientY];try{kok.setPointerCapture(e.pointerId)}catch{}});
  kok.addEventListener('pointermove',e=>{if(!t||t[0]!==e.pointerId||!S.foto)return;const k=(PHONE?.0052:.0034)/S.foto.z,y=S.foto.self?-1:1;foot.turn(-(e.clientX-t[1])*k*y,-(e.clientY-t[2])*k);t[1]=e.clientX;t[2]=e.clientY});
  for(const n of['pointerup','pointercancel'])kok.addEventListener(n,()=>t=null);kok.addEventListener('mousemove',e=>e.stopPropagation());kok.addEventListener('wheel',e=>{e.preventDefault();yakin(e.deltaY<0?1.12:1/1.12)},{passive:false});
  kok.addEventListener('click',e=>e.target.closest('button')?.blur());document.body.append(kok)}
