// Yükleme ekranı: arkada gece ışıklarıyla kampüsü gezen kısa film, önde ilerleme ve ipuçları.
// Kampüs kurulurken sayfa saniyelerce donar. Bu yüzden film, çubuk ve ipuçları JavaScript'siz akar: video, transform geçişi, opacity animasyonu.
import './css/yukleme.css';
import {logo} from './marka.js';
import {PHONE,say} from './device.js';
import webm from './css/acilis/gece.webm?url';
import mp4 from './css/acilis/gece.mp4?url';
import kapak from './css/acilis/gece.webp?url';

const IPUCU=[
  say('Dönerken el frenine kısa bas, sonra gazda kal: araba yan yan gider','Dönerken el frenine kısa dokun, sonra gazda kal: araba yan yan gider'),
  say('F ile arabadan in, kampüsü yürüyerek de gezebilirsin','Arabadan inip kampüsü yürüyerek de gezebilirsin'),
  'Haritadan bir yer seç, yol tarifi seni oraya götürsün',
  'Gölde jetskiye binebilirsin, iskeleye git',
  'Ana menüdeki "Arkadaşlarınla oyna" ile aynı kampüste buluşun',
];
/** aşama: [başladığı oran, bittiği oran, beklenen saniye]. Oranlar bitirilen iş değil ölçülen süredir; eskiden çubuk 3 saniyede %75'e gelip 10 saniye duruyordu */
const ASAMA={'Arazi oluşturuluyor':[.05,.10,.8],'Harita okunuyor':[.02,.06,1.2],'Yollar döşeniyor':[.10,.12,.4],'Binalar inşa ediliyor':[.12,.18,1],'Çizgiler, lambalar, çitler':[.18,.36,2.6],'Gökyüzü yükleniyor':[.36,.40,.8],'Işık hesaplanıyor':[.40,.69,4],'Son hazırlık':[.69,.99,4.4],'Son rötuşlar':[.69,.99,4.4]};

export const yuklemeHtml=()=>`<section id="load"><video muted loop playsinline autoplay disablepictureinpicture tabindex="-1" aria-hidden="true" poster="${kapak}">${PHONE?'':`<source src="${webm}" type="video/webm;codecs=av01.0.08M.08">`}<source src="${mp4}" type="video/mp4"></video>
<h1 class="logo">${logo('mk-yukle')}</h1><div class="alt"><p role="status">Yükleniyor</p><ul aria-hidden="true" style="--n:${IPUCU.length}">${IPUCU.map((t,i)=>`<li style="--i:${i}">${t}</li>`).join('')}</ul></div><p class="wait">Kampüs ${say('bilgisayarında','telefonunda')} kuruluyor, ilk açılış biraz sürebilir</p><div class="bar"><i></i></div></section>`;

/** ilerleme: f 0-1, t aşamanın adı. Çubuk aşamanın sonuna doğru yavaşlayarak kayar */
export function yukle(l,f,t){
  l.querySelector('p').textContent=t;const i=l.querySelector('i'),a=ASAMA[t]||[f,Math.min(.99,f+.04),2];
  if(f<1){i.style.transition='none';const x=Math.max(a[0],+i.dataset.x||0,new DOMMatrix(getComputedStyle(i).transform).a||0);i.style.transform=`scaleX(${x})`;i.offsetWidth;i.dataset.x=x;
    i.style.transition=`transform ${a[2]*1.7}s cubic-bezier(.12,.55,.35,1)`;i.style.transform=`scaleX(${Math.max(x,a[1])})`;return}
  i.style.transition='transform .25s';i.style.transform='none';if(l.classList.contains('bitti'))return;l.classList.add('bitti');
  // film belleği ve çözücüyü tutmasın
  setTimeout(()=>{l.hidden=true;const v=l.querySelector('video');if(v){v.pause();v.replaceChildren();v.removeAttribute('src');v.load();v.remove()}},700)}
