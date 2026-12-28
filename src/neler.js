// Neler var: kampüste yapılabilecek her şey dört grupta. Yalnız veri ve sıra; ekranı game/neler.js. Hiçbir şeyi kilitlemez, yalnız gösterir.
// Yeni mini oyun DERS'e eklenince kendiliğinden gelir; iş ya da yarışsa SINIF'a da yazılır.
export const GRUP=[
  {id:'mini',ad:'Mini oyunlar',yazi:'Kısa oyunlar. Notun SuCourse’a yazılır.'},
  {id:'is',ad:'İşler',yazi:'Para kazandırır.'},
  {id:'yaris',ad:'Yarış ve sürüş',yazi:'Arabanla. Oklar ve hız sınırları üç kademelidir.'},
  {id:'gez',ad:'Gezi',yazi:'Görmediğin yerler, en yakından başlar.'}];
/** mini oyun olmayan dersler hangi grupta */
export const SINIF={kahve:'is',kurye:'is',drift:'yaris',yaris:'yaris'};
const GEZ=5;
/** v: {ders, yerler: PLACES, stil: [{id,ad,x,y,tur,ok}] ok 0-3 ya da null, karne: {id:{s}}, harf(s), gorulen: Set, uzak(x,y): metre, konum: {id:[x,y]}} */
export function neler(v){const G=Object.fromEntries(GRUP.map(g=>[g.id,[]])),yer=n=>v.yerler.find(q=>q[0]===n),koy=(g,o)=>{if(o.x!==undefined)o.d=v.uzak(o.x,o.y);G[g].push(o)};
  for(const[id,,ad,,,y]of v.ders){const q=y&&yer(y),k=v.konum?.[id],n=v.karne[id];koy(SINIF[id]||'mini',{id,ad,alt:y||'Ana menüde, Yarış',yer:q?y:undefined,x:k?.[0]??q?.[1],y:k?.[1]??q?.[2],puan:n?n.s:null,durum:n?v.harf(n.s):'yeni'})}
  koy('is',{id:'mesaj',ad:'Fotoğraf ve yarış daveti',alt:'Telefonuna mesajla gelir',uyg:'Mesajlar',puan:null,durum:''});
  for(const b of v.stil)koy('yaris',{id:'stil_'+b.id,ad:b.ad,alt:b.tur==='hız'?'Hız sınırı':'Drift bölgesi',x:b.x,y:b.y,puan:b.ok===null?null:b.ok*33,durum:b.ok===null?'yeni':`${b.ok}/3`});
  const acik=v.yerler.filter(q=>!q[4]&&q[3]>0),gizli=v.yerler.filter(q=>q[4]),say=L=>L.filter(q=>v.gorulen.has(q[0])).length;
  for(const q of acik.filter(q=>!v.gorulen.has(q[0])).map(q=>[v.uzak(q[1],q[2]),q]).sort((a,b)=>a[0]-b[0]).slice(0,GEZ))koy('gez',{id:'yer_'+q[1][0],ad:q[1][0],alt:'Görmedin',yer:q[1][0],x:q[1][1],y:q[1][2],puan:null,durum:'yeni'});
  koy('gez',{id:'gorulen',ad:'Gördüğün yerler',alt:'Haritada sarı',puan:null,durum:`${say(acik)}/${acik.length}`});if(gizli.length)koy('gez',{id:'gizli',ad:'Gizli yerler',alt:'Haritada yazmaz, gezerken bulunur',puan:null,durum:`${say(gizli)}/${gizli.length}`});
  return GRUP.map(g=>({...g,L:G[g.id]}))}
const DIBI=40; // bu kadar yakındaki zaten görünür, önerilmez
/** her gruptan bir öneri: denenmemişlerin en yakını, hepsi denendiyse puanı en düşük olan */
export const oneri=G=>G.map(g=>{const H=g.L.filter(q=>q.d!==undefined),U=H.filter(q=>q.d>DIBI),L=U.length?U:H,y=L.filter(q=>q.puan===null).sort((a,b)=>a.d-b.d)[0];return y||L.sort((a,b)=>a.puan-b.puan||a.d-b.d)[0]}).filter(Boolean);
