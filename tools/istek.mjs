// Küçük JSON servislerinin ortak kısmı: izinli site, dakikalık sınır, gövde boyu, hata
/** gövdesi JSON olmayan, uzun ya da okunamayan istek */
class Kotu extends Error{constructor(kod,ad){super(ad);this.kod=kod}}
/** kaynak: izinli siteler (dizi; boşsa yalnız aynı site); vekil: oyuncu adresini yazan başlık; is(q,u,govde) → [kod, nesne]. Okul ağında çok kişi tek adresten çıkar, sınır ona göre geniş */
export function json({kaynak=[],vekil='',sinir=240,en=4096}={},is){const hiz=new Map();
  return async(q,s)=>{const o=q.headers.origin,H={'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff',vary:'origin',...(kaynak.includes(o)?{'access-control-allow-origin':o,'access-control-allow-headers':'content-type'}:{})},son=(c,v)=>{s.writeHead(c,H);s.end(v===undefined?'':JSON.stringify(v))};
    try{if(q.method==='OPTIONS')return son(204);if(q.method!=='GET'&&q.method!=='POST')return son(405);
      const ip=(vekil&&String(q.headers[vekil]||'').split(',').at(-1).trim())||q.socket.remoteAddress||'',z=Date.now(),b=hiz.get(ip);if(!b||z-b.z>60000){if(hiz.size>5000)hiz.clear();hiz.set(ip,{z,n:1})}else if(++b.n>sinir)return son(429,{hata:'çok sık'});
      const govde=async()=>{if(!/^application\/json/.test(q.headers['content-type']||''))throw new Kotu(415,'tür');let n=0;const P=[];for await(const d of q){n+=d.length;if(n>en)throw new Kotu(413,'büyük');P.push(d)}try{return JSON.parse(Buffer.concat(P).toString())}catch{throw new Kotu(400,'okunamadı')}};
      return son(...await is(q,new URL(q.url,'http://x'),govde))}catch(e){if(!e.kod)console.error('istek:',e.message);if(!s.headersSent)son(e.kod||500,{hata:e.kod?e.message:'sunucu'})}}}
