// Oyuncunun parası: bakiye (store 'atm') ve son hareketler (store 'hesap'). Para değiştiren her yer islem() kullanır.
export const PARA0=1860;
/** Sandbox'ta (s.serbest) para sınırsızdır, hareket yazılmaz */
export const bakiye=s=>s.serbest?Infinity:s.get('atm',PARA0);
export function islem(s,ad,tutar){if(s.serbest)return Infinity;const b=bakiye(s)+tutar;s.set('atm',b);const L=s.get('hesap',[]);s.set('hesap',[[ad,tutar],...(Array.isArray(L)?L:[])].slice(0,25));return b}
export const tl=n=>n===Infinity?'Sınırsız':n.toLocaleString('tr')+' ₺';
