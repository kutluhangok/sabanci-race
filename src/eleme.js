// Eleme yarışı: bütün yol, araç sayısının bir eksiği kadar kapıya bölünür; her kapıda sona kalan elenir. Yalnız hesap, npm test de kullanır
/** k'ıncı kapının başlangıçtan uzaklığı (m). n: başlayan araç, yol: turların toplamı */
export const kapi=(k,n,yol)=>yol*k/(n-1);
/** L: elenmemiş araçlar [{prog}]. Biri dışında hepsi sıradaki kapıyı geçtiyse geride kalanı verir. Aynı anda geçtilerse en geridekini */
export function elenen(L,n,yol){if(L.length<2||n<3)return null;const g=kapi(n-L.length+1,n,yol),G=L.filter(e=>!(e.prog>=g));return G.length>1?null:G[0]??L.reduce((a,b)=>b.prog<a.prog?b:a)}
