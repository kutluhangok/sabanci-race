// Oyuncunun parası: bakiye (store 'atm') ve son hareketler (store 'hesap'). Para değiştiren her yer islem() kullanır.
export const PARA0=1860;
export const bakiye=s=>s.get('atm',PARA0);
export function islem(s,ad,tutar){const b=bakiye(s)+tutar;s.set('atm',b);const L=s.get('hesap',[]);s.set('hesap',[[ad,tutar],...(Array.isArray(L)?L:[])].slice(0,25));return b}
export const tl=n=>n.toLocaleString('tr')+' ₺';
