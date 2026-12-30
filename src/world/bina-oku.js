// Blender'dan gelen binaların dosya biçimi: public/m/bina.z (hepsi bir arada, eski) ve public/m/bina/<ad>.z (bina başına).
// Oyun, npm run bina ve npm test aynı kodu kullanır; başka dosya içe aktarmaz.
//   uint32 n | n bayt JSON | V int16 3*nv: x,y,z | C int16 7*nc: camlar | F uint8 2*nf: malzeme, köşe sayısı
//   JSON b[]: b campus.json sırası (-1 çatılı yol, -2 oyunda karşılığı olmayan yapı), p parça adı, c orta nokta, P taban köşeleri (çatılı yolda sütunlar),
//   y o köşelerde Blender zemininin kotu, f ve g yüz ve cam aralığı, t tabelanın asılacağı duvar üstü, ic ve ayak revaklı binada çarpışma, r ilk camın bina.z'deki sırası
/** malzeme (Blender'da DC_ ile başlar) -> [renk, doku katmanı]: 1 tuğla, 2 sıva, 3 kiremit, 4 düz (buildings.js L) */
export const MALZEME={Tas:[.93,.90,.82,2],Tugla:[1,1,1,1],Siva:[.93,.91,.87,2],Kiremit:[1,1,1,3],Beton:[.62,.61,.58,2],Panel:[.88,.88,.86,2],Celik:[.42,.46,.49,4],Metal:[.55,.57,.58,4],Sacak:[.86,.84,.80,4],Cati:[.44,.43,.41,2],Tavan:[.78,.77,.73,4],Cam:[.10,.17,.22,4],Cam_cati:[.62,.72,.75,4],Cam_sera:[.35,.41,.40,4],Cam_cati_alt:[1.42,1.56,1.95,4],Denizlik:[.80,.78,.73,4],Korkuluk:[.80,.80,.79,4],Koyu:[.05,.05,.05,4],Tente:[.42,.06,.10,4],Ahsap:[.40,.28,.18,4],Mozaik:[.40,.24,.30,4],Su:[.05,.22,.34,4],Dograma:[.8,.81,.8,4],Antrasit:[.10,.115,.135,4],Cali:[.10,.17,.05,4],Boya_mavi:[.11,.25,.52,2],Boya_gok:[.34,.57,.61,2],Boya_sari:[.80,.72,.25,2],Boya_turuncu:[.74,.38,.09,2],Boya_somon:[.72,.27,.24,2],Boya_pembe:[.66,.20,.25,2],Boya_kirmizi:[.76,.14,.11,2],Boya_haki:[.40,.38,.23,2],Boya_krem:[.68,.63,.46,2],Boya_kahve:[.18,.055,.035,4],Boya_yesil:[.05,.27,.13,4]};
/** metre -> dosyanın adımı (2 cm). Tam ortaya düşen değer her zaman yukarı gider, kayan nokta kırıntısı sonucu değiştirmez */
export const adim=(x,k=50)=>Math.round(x*k+1e-3);
/** açılmış dosya (ArrayBuffer) -> {J, V, C, F, bas}; bas: her binanın ilk köşesinin sırası */
export function coz(buf){
  const n=new DataView(buf).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),{nv,nf,nc}=J,o=4+n;
  const V=new Int16Array(buf,o,nv*3),C=new Int16Array(buf,o+nv*6,nc*7),F=new Uint8Array(buf,o+nv*6+nc*14,nf*2);
  let v=0;const bas=J.b.map(b=>{const s=v;for(let i=b.f[0];i<b.f[0]+b.f[1];i++)v+=F[nf+i];return s});
  return{J,V,C,F,bas};
}
/** tek bina -> dosyanın sıkıştırılmamış hâli. yuz: [malzeme, [[x,y,z],...]], cam: [x,y,z,açı,en,boy,bölme eni], metre ve radyan */
export function yaz({b,yuz,cam,...ek}){
  const mat=[...new Set(yuz.map(q=>q[0]))],nv=yuz.reduce((s,q)=>s+q[1].length,0),nf=yuz.length,nc=cam.length;
  let j=JSON.stringify({...ek,mat,nv,nf,nc,b:[{...b,f:[0,nf],g:[0,nc]}]});const T=new TextEncoder();while(T.encode(j).length%4)j+=' ';
  const h=T.encode(j),n=h.length,o=4+n,u=new Uint8Array(o+nv*6+nc*14+nf*2),V=new Int16Array(u.buffer,o,nv*3),C=new Int16Array(u.buffer,o+nv*6,nc*7);
  const s=(x,k)=>{const r=adim(x,k);if(Math.abs(r)>32767)throw new Error(`sayı dosyaya sığmıyor: ${x.toFixed(1)} m (bina yerinden çok uzakta mı?)`);return r};
  new DataView(u.buffer).setUint32(0,n,true);u.set(h,4);let v=0;
  yuz.forEach(([m,P],i)=>{u[o+nv*6+nc*14+i]=mat.indexOf(m);u[o+nv*6+nc*14+nf+i]=P.length;for(const p of P){V[v]=s(p[0]-b.c[0],50);V[nv+v]=s(p[1]-b.c[1],50);V[2*nv+v]=s(p[2],50);v++}});
  cam.forEach((q,i)=>[s(q[0]-b.c[0],50),s(q[1]-b.c[1],50),s(q[2],50),s(q[3],5000),s(q[4],100),s(q[5],100),s(q[6],100)].forEach((x,k)=>C[k*nc+i]=x));
  return u;
}
