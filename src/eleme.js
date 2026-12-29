// Eleme yarışı: bütün yol, araç sayısının bir eksiği kadar kapıya bölünür; her kapıda sona kalan elenir. Yalnız hesap, npm test de kullanır
/** k'ıncı kapının başlangıçtan uzaklığı (m). n: başlayan araç, yol: turların toplamı */
export const kapi=(k,n,yol)=>yol*k/(n-1);
/** L: elenmemiş araçlar [{prog}]. Biri dışında hepsi sıradaki kapıyı geçtiyse geride kalanı verir. Aynı anda geçtilerse en geridekini */
export function elenen(L,n,yol){if(L.length<2||n<3)return null;const g=kapi(n-L.length+1,n,yol),G=L.filter(e=>!(e.prog>=g));return G.length>1?null:G[0]??L.reduce((a,b)=>b.prog<a.prog?b:a)}
/** Odada hakemin kararı. Arkadaşın aracı `gec` saniye gecikmeli görünür, bitiş haberi de yolda zaman geçirir. O yüzden biri dışında herkes geçince hemen karar verilmez: `pay` saniye beklenir, sonra geçiş saatleri karşılaştırılır.
    L: elenmemiş araçlar [{prog, net, done, total}], t: yarış saati, K: bu kapının defteri (Map) */
export function hakemKarar(L,n,yol,t,K,gec,pay){if(L.length<2||n<3)return null;const g=kapi(n-L.length+1,n,yol);
  for(const e of L)if(e.done)K.set(e,e.total);else if(e.prog>=g&&!K.has(e))K.set(e,t-(e.net?gec:0));const G=L.filter(e=>!K.has(e));if(G.length>1)return null;
  K.bas??=t;return t-K.bas<pay?null:G[0]??L.reduce((a,b)=>(K.get(b)-K.get(a)||a.prog-b.prog)>0?b:a)}
