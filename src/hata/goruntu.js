// Ekranın görüntüsü: çizilen sahne ile üstündeki menü ve yazılar birlikte. Tarayıcı sayfanın resmini vermediği için
// sayfanın kopyası SVG içine konup çizdirilir; olmazsa yalnız sahne kalır.
const D=new Map(),veri=u=>{if(!D.has(u))D.set(u,fetch(u).then(r=>r.ok?r.blob():Promise.reject()).then(b=>new Promise((t,x)=>{const o=new FileReader;o.onload=()=>t(o.result);o.onerror=x;o.readAsDataURL(b)})).catch(()=>'data:,'));return D.get(u)};
/** yazıdaki url(...) adreslerini dosyanın kendisiyle değiştir: SVG dışarıdan dosya alamaz */
async function gom(t,kok){const R=/url\((["']|&quot;|)(?!["'&]|data:|#)([^"')&]+)\1\)/g,L=new Map;for(const m of t.matchAll(R))L.set(m[2],0);await Promise.all([...L.keys()].map(async u=>L.set(u,await veri(new URL(u,kok).href))));return t.replace(R,(_,a,u)=>`url(${L.get(u)})`)}
const kucult=c=>{const o=document.createElement('canvas');o.width=c.width;o.height=c.height;o.getContext('2d').drawImage(c,0,0);return o.toDataURL()};
/** sayfanın o anki kopyası. sahne: ayrıca çizilen ana tuval. Beklemeden çalışır, sonra değişen ekran görüntüye girmez */
function kopya(sahne,gizle){const b=document.body,k=b.cloneNode(true),A=[...b.querySelectorAll('*')],B=[...k.querySelectorAll('*')],sil=[],kay=[];
  A.forEach((e,i)=>{const q=B[i];
    if(e===sahne||e===gizle||/^(SCRIPT|STYLE|LINK|AUDIO|VIDEO|IFRAME)$/.test(e.tagName))return sil.push(q);
    if(e.tagName==='CANVAS'){const m=document.createElement('img');for(const a of e.attributes)m.setAttribute(a.name,a.value);const s=getComputedStyle(e);if(e.width&&e.height&&s.display!=='none'&&e.getClientRects().length)try{m.src=kucult(e)}catch{}m.style.width=s.width;m.style.height=s.height;return q.replaceWith(m)}
    if(e.tagName==='IMG'&&e.src)q.setAttribute('src',e.src);if(e.tagName==='INPUT'){q.setAttribute('value',e.value);q.toggleAttribute('checked',e.checked)}
    if(e.scrollTop&&q.firstElementChild)kay.push([q.firstElementChild,e.scrollTop])});
  for(const[q,y]of kay)q.style.marginTop=-y+'px';sil.forEach(q=>q.remove());return k}
export async function goruntu(sahne,gizle,cizim){
  const W=innerWidth,H=innerHeight,k=Math.min(1600/W,Math.max(1,Math.min(devicePixelRatio,2))),c=document.createElement('canvas');c.width=Math.round(W*k);c.height=Math.round(H*k);const g=c.getContext('2d');g.fillStyle='#0c0f12';g.fillRect(0,0,c.width,c.height);
  cizim();g.drawImage(sahne,0,0,c.width,c.height); // aynı karede okunmalı: çizim tamponu saklanmıyor
  try{const b=kopya(sahne,gizle),{className:cls,style:{cssText:stil}}=document.documentElement;
    const css=(await Promise.all([...document.styleSheets].map(s=>{let t=s.ownerNode?.tagName==='STYLE'?s.ownerNode.textContent:'';/* asıl yazı yeğ: var() içeren "font" kuralları cssText'te kayboluyor */if(!t)try{t=[...s.cssRules].map(r=>r.cssText).join('\n')}catch{}return gom(t,s.href||document.baseURI)}))).join('\n');
    await Promise.all([...b.querySelectorAll('img[src]')].map(async m=>{const u=m.getAttribute('src');if(!u.startsWith('data:'))m.setAttribute('src',await veri(new URL(u,document.baseURI).href))}));
    const h=document.createElement('html');h.className=cls;h.setAttribute('style',stil);h.lang=document.documentElement.lang;const s=document.createElement('style');
    // kopyada canlandırmalar baştan başlar: son hâline alınır. Zemin saydam ki sahne görünsün
    s.textContent=css+`\nhtml,body{background:none!important;width:${W}px;height:${H}px;margin:0}*,*::before,*::after{animation-delay:-99s!important;transition:none!important;caret-color:transparent}`;h.append(s,b);
    const x=await gom(new XMLSerializer().serializeToString(h),document.baseURI),m=new Image;
    m.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject width="100%" height="100%">${x}</foreignObject></svg>`);
    await m.decode();g.drawImage(m,0,0,c.width,c.height)}catch(e){console.warn('ekran yazıları görüntüye giremedi',e)}
  const o=await new Promise(r=>c.toBlob(r,'image/webp',.85));if(!o)return'';return new Promise(r=>{const f=new FileReader;f.onload=()=>r(String(f.result).split(',')[1]||'');f.readAsDataURL(o)})}
