// Oyuncunun kaydı: tek, sürüm numaralı metin (tarayıcıda 'sr_kayit'). Okuma ve yazma yalnız buradan geçer; hesap ve bulut da buraya eklenir.
// Kod düz adla ister (store.get('atm',0)), kayıttaki yeri YERLER söyler. Para, ilerleme ve garaj her modda ayrıdır: hangisinin okunacağını store.mod() seçer (src/game/modkayit.js). Yeni anahtar: tabloya satır ekle, docs/gelistirme.md'deki bölüme bak.
export const SURUM=2;
const ON='sr_',ANA=ON+'kayit',YEDEK=ON+'kayit_yedek',BOZUK=ON+'kayit_bozuk',ONCEKI=ON+'kayit_v1',HAYALET='ghost_'; // hayaletler büyük ve yenilenebilir: ayrı durur, yer kalmazsa önce onlar gider
/** bölüm: {koddaki ad: [kayıttaki ad, tür]}; tür n sayı, s yazı, d dizi, o nesne, b açık/kapalı. Türü tutmayan değer okunmaz, oyun varsayılanı kullanır */
export const YERLER={
  ayar:{opt:['genel','o'],ayar:['kontrol','o'],radio:['kanal','n'],sonKanal:['sonKanal','n'],kulak:['kulaklik','b'],aracKucuk:['aracKucuk','b'],telefon:['telefon','o'],paylas:['paylas','n'],skorBekle:['skorBekle','o'],oneri:['oneri','n'],rehber:['rehber','o'],footTip:['yayaIpucu','n']},
  oyuncu:{name:['ad','s'],plate:['plaka','s'],karakter:['karakter','s'],kim:['kimlik','s'],odaKim:['odaKimligi','s'],fakulte:['fakulte','s'],lig:['lig','o']},
  para:{atm:['bakiye','n'],hesap:['hareketler','d'],canta:['canta','d'],arabalar:['arabalar','d'],araba:['sonAraba','s'],tekrar:['tekrar','o'],odaEsya:['odaEsya','o']},
  ilerleme:{karne:['transkript','o'],seen:['yerler','d'],bulgu:['bulgu','d'],kedi:['kedi','d'],gol:['balik','d'],kapi:['kapi','n'],sinav:['sinav','o'],calisma:['calisma','n'],mesaj:['mesaj','o'],posta:['posta','d'],guvenlik:['guvenlik','o'],devam:['kalinanYer','o'],hava:['hava','n'],gorev:['gorevler','o'],stil:['stil','o'],tur:['kampusTuru','o'],hafta:['hafta','o'],kafa:['kafa','n'],penalti:['penalti','n'],tavla:['tavla','n'],basket:['basket','n'],gym:['gym','n'],madalya:['madalya','o']}};
/** sonuna araç, rota ya da yer adı gelen anahtarlar: her biri ayrı bölümdür */
export const ONEKLER={tune_:['parca','s'],alinan_:['alinanParca','d'],hasar_:['hasar','s'],dirt_:['kir','n'],best_:['rekor','n'],iz_:['iz','n']};
/** her modda ayrı tutulan bölümler: kayıtta 'hayat.para', 'yaris.rekor' gibi durur. Modlar: hayat, yaris, mini, sandbox ve odalar (oda-kimlik). Ötekiler ortaktır */
export const MODLU=['para','ilerleme',...Object.values(ONEKLER).map(o=>o[0])];
const YER=new Map(),TUR=new Map();for(const b in YERLER)for(const k in YERLER[b]){const[ad,t]=YERLER[b][k];YER.set(k,[b,ad]);TUR.set(b+'\n'+ad,t)}
const TURB=new Map(Object.values(ONEKLER)),DIGER='diger';
const yer=k=>{const y=YER.get(k),i=k.indexOf('_')+1,o=i>1&&k.length>i&&Object.hasOwn(ONEKLER,k.slice(0,i))?ONEKLER[k.slice(0,i)]:null;return y||(o?[o[0],k.slice(i)]:[DIGER,k])};
const nesne=v=>!!v&&typeof v==='object'&&!Array.isArray(v),DENE={n:Number.isFinite,s:v=>typeof v==='string',d:Array.isArray,o:nesne,b:v=>typeof v==='boolean'||v===0||v===1};
const yalin=b=>b.slice(b.indexOf('.')+1),modlu=(m,b)=>MODLU.includes(b)?m+'.'+b:b;
const uyar=(b,ad,v)=>{b=yalin(b);const t=TUR.get(b+'\n'+ad)??TURB.get(b);return v!==null&&v!==undefined&&(!t||DENE[t](v))};
/** eski sürümün kaydını bir sonrakine çevirenler: GOC[1] sürüm 1'i 2 yapar. Biçim değişince SURUM artar, buraya işlev eklenir */
const GOC={
  // tek ilerlemeden modlara: hepsi Kampüs hayatı'na; tur rekorları ve haftanın yarışı Yarış'a, mini oyun rekorları ayrıca Mini oyunlar'a
  1:o=>{const b={};for(const k in o.b)b[modlu(k==='rekor'?'yaris':'hayat',k)]=o.b[k];const I=b['hayat.ilerleme'];if(nesne(I)){const{hafta,rehber,yayaIpucu,...h}=I,m={};b['hayat.ilerleme']=h;if(hafta)b['yaris.ilerleme']={hafta};
      b.ayar={...rehber&&{rehber},...yayaIpucu&&{yayaIpucu},...nesne(b.ayar)?b.ayar:{}};for(const k of['balik','kafa','penalti','tavla','basket','gym'])if(k in h)m[k]=h[k];
      if(nesne(h.transkript)){m.transkript={...h.transkript};for(const k of['kaz','yetis','kurye','drift','yaris'])delete m.transkript[k]}b['mini.ilerleme']=m}
    return{...o,v:2,b}}};

/** depo: localStorage gibi bir nesne; yoksa kayıt yalnız bellekte durur */
export function kayitAc(depo){
  // değerler metin olarak tutulur: okuyan her yer kendi kopyasını alır, set edilmeyen değişiklik kayda sızmaz
  let mod='hayat',cevrildi=false;const dinle=[];
  let M=new Map(),ham=null,surum=SURUM,sira=false,haber=null,dolu=false;const kirli=new Set();
  const al=k=>{try{return depo.getItem(k)}catch{return null}},koy=(k,v)=>{try{depo.setItem(k,v);return true}catch{return false}},sil=k=>{try{depo.removeItem(k)}catch{}};
  const adlar=()=>{const L=[];try{for(let i=0;i<depo.length;i++)L.push(depo.key(i))}catch{}return L.filter(k=>typeof k==='string'&&k.startsWith(ON))};
  const ekle=(m,b,ad,v)=>{if(uyar(b,ad,v))m.set(b+'\n'+ad,JSON.stringify(v))};
  /** metni aç; bozuksa null */
  const coz=t=>{try{let o=JSON.parse(t);if(!nesne(o)||!(o.v>=1)||!nesne(o.b))return null;cevrildi=o.v<SURUM;while(o.v<SURUM&&GOC[o.v])o=GOC[o.v](o);const m=new Map();
    for(const b in o.b)if(b!==DIGER&&nesne(o.b[b]))for(const ad in o.b[b])ekle(m,b,ad,o.b[b][ad]);
    // tabloya sonradan eklenen anahtar 'diger'den kendi yerine geçer
    if(nesne(o.b[DIGER]))for(const k in o.b[DIGER]){const[b0,ad]=yer(k),b=modlu('hayat',b0);if(!m.has(b+'\n'+ad))ekle(m,b,ad,o.b[DIGER][k])}
    surum=Math.max(SURUM,o.v);return m}catch{return null}};
  const metin=()=>{const B=new Map();for(const[y,v]of M){const i=y.indexOf('\n'),b=y.slice(0,i);if(!B.has(b))B.set(b,[]);B.get(b).push(JSON.stringify(y.slice(i+1))+':'+v)}return`{"v":${surum},"b":{${[...B].map(([b,L])=>JSON.stringify(b)+':{'+L.join()+'}').join()}}}`};
  /** başka sekmenin yazdığını al, bu sekmede değişenleri üstüne koy */
  const birlestir=t=>{const m=coz(t);if(!m)return;for(const y of kirli)M.has(y)?m.set(y,M.get(y)):m.delete(y);M=m;ham=t};
  /** kayıt sığmazsa önce yedek, sonra en büyük hayaletten başlayarak hayaletler silinir */
  const sigdir=t=>{if(koy(ANA,t))return true;if(!depo)return false;for(const k of[YEDEK,BOZUK,ONCEKI,...adlar().filter(k=>k.startsWith(ON+HAYALET)).map(k=>[k,(al(k)||'').length]).sort((a,b)=>b[1]-a[1]).map(q=>q[0])]){if(al(k)===null)continue;sil(k);if(koy(ANA,t))return true}return false};
  function yaz(){sira=false;if(!kirli.size)return true;const s=al(ANA);if(s!==null&&s!==ham)birlestir(s);const t=metin();if(!sigdir(t)){if(!dolu){dolu=true;haber?.()}return false}ham=t;kirli.clear();dolu=false;return true}
  /** sürümden önceki dağınık 'sr_' anahtarları. Silinmezler: eski sürüme dönülürse orada dururlar */
  const eski=()=>{const B={};for(const k of adlar()){if(k.startsWith(ANA)||k.startsWith(ON+HAYALET))continue;try{const[b,ad]=yer(k.slice(ON.length)),v=JSON.parse(al(k));if(uyar(b,ad,v))(B[b]??={})[ad]=v}catch{}}return coz(JSON.stringify({v:1,b:B}))};
  // açılış: kayıt, olmazsa son sağlam yedek, olmazsa eski anahtarlar
  ham=al(ANA);let m=ham===null?null:coz(ham),kaynak='kayit';
  if(m){koy(YEDEK,ham);if(cevrildi){koy(ONCEKI,ham);for(const y of m.keys())kirli.add(y)}}else{if(ham!==null)koy(BOZUK,ham);const y=al(YEDEK);m=y===null?null:coz(y);kaynak='yedek';if(!m){m=eski();kaynak=m.size?'eski':'bos'}ham=al(ANA);for(const y of m.keys())kirli.add(y)}
  M=m;yaz();
  const yolu=k=>{const[b,ad]=yer(k);return modlu(mod,b)+'\n'+ad};
  return{kaynak,yaz,
    /** kaydı açık olan mod */
    get modu(){return mod},
    /** Sandbox: para sınırsız, mezuniyet yok */
    get serbest(){return mod==='sandbox'},
    /** modu değiştir; ilerlemeyi bellekte tutanlar modda() ile yeniden okur */
    mod(m){if(m===mod)return;mod=m;for(const f of dinle)f(m)},
    modda(f){dinle.push(f)},
    get(k,d){if(k.startsWith(HAYALET)){try{return JSON.parse(al(ON+k))??d}catch{return d}}const v=M.get(yolu(k));return v===undefined?d:JSON.parse(v)},
    /** Katalog kampüste bulunan ve oynanan oyunları okur. Aktif modu ve puanları değiştirmez. */
    oyunKesifleri(){
      const bulunan=new Set(),oynanan=new Set(),[bolum,bulgu]=yer('bulgu'),[,karne]=yer('karne');
      for(const [y,v] of M){
        const [alan,ad]=y.split('\n');
        if(yalin(alan)!==bolum)continue;
        const m=alan.split('.')[0];
        if(m!=='sandbox'&&m!=='hayat'&&!m.startsWith('oda-')&&m!=='mini')continue;
        if(ad===bulgu&&m!=='mini'){
          const ids=JSON.parse(v);
          if(Array.isArray(ids))for(const id of ids)bulunan.add(id);
        }
        if(ad===karne)for(const id of Object.keys(JSON.parse(v)))oynanan.add(id);
      }
      return {bulunan,oynanan};
    },
    /** aynı anda değişenler tek seferde yazılır */
    set(k,v){let t;try{t=JSON.stringify(v)}catch{return}if(k.startsWith(HAYALET)){if(t!==undefined)koy(ON+k,t);return}const y=yolu(k);if(t==='null')t=undefined;if(M.get(y)===t)return;t===undefined?M.delete(y):M.set(y,t);kirli.add(y);if(!sira){sira=true;queueMicrotask(yaz)}},
    /** tarayıcı 'storage' olayı: başka sekme yazdı */
    degisti(k,t){if(k===ANA&&t&&t!==ham)birlestir(t)},
    /** kayıt yazılamayınca bir kez çağrılır */
    sorun(f){haber=f;if(dolu)f()}}}

const depo=()=>{try{return globalThis.location?globalThis.localStorage??null:null}catch{return null}};
export const store=kayitAc(depo());
globalThis.document&&globalThis.addEventListener?.('storage',e=>store.degisti(e.key,e.newValue));
