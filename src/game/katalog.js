// Yarış kataloğu: üstte haftanın yarışı, altında rota başına bir kart. Karta basınca hazırlık ekranı açılır (anamenu.js)
import '../css/katalog.css';
import {SPECS} from '../car/physics.js';
import {fmt,rotaCiz,rotaYazi} from '../ui.js';
import {garajSatiri,madalyaYazi} from './galeri.js';
import {haftaKart} from './hafta.js';
import {ligKart} from './lig.js';
import {M,skor,ui} from './state.js';
const el=(t,c,x)=>{const q=document.createElement(t);if(c)q.className=c;if(x!==undefined)q.textContent=x;return q};
/** rotadaki en iyi tur, hangi arabayla olursa olsun */
const rekor=r=>{const e=skor.yerel(r.n,Object.keys(SPECS))[0];return e?`En iyin ${fmt(e.t)}, ${SPECS[e.c].name}`:'Daha yarışmadın'};
function kart(r,i){const b=el('button','kart rota'),c=el('canvas');b.dataset.rota=i;c.width=480;c.height=170;rotaCiz(c,r);b.append(c,el('b','',r.n),el('span','',rotaYazi(r)),el('span','rk',rekor(r)));const m=madalyaYazi(r);if(m)b.append(el('span','',m));return b}
export function katalog(){haftaKart();ligKart();garajSatiri();ui.q('#ktL').replaceChildren(...M.routes.map(kart))}
