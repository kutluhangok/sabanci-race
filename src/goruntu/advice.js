// Masaüstünde açılışta bir kez: menüdeki sahne ne kadar sürede çiziliyor, hangi ekran kartı kullanılıyor, hangi kalite uygun?
// Kalite kendiliğinden değişmez; menüde yalnız öneri çıkar (ui.advice).
export const card=ren=>{const g=ren.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');return String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER))};
/** işlemciye tümleşik kart ya da yazılımla çizim (Intel Arc ve Apple yongaları hariç) */
export const weak=n=>/SwiftShader|llvmpipe|Microsoft Basic/i.test(n)||/Intel/i.test(n)&&!/Arc/i.test(n)||/Radeon(\(TM\))? (Vega \d+ )?Graphics/i.test(n);
/** bir karenin süresi (ms): kart işini bitirene kadar beklenir, en düşüğü alınır */
export function frameTime(ren,draw,n=4){const g=ren.getContext(),p=new Uint8Array(4);let b=1e9;for(let i=0;i<=n;i++){const t=performance.now();draw();g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,p);if(i)b=Math.min(b,performance.now()-t)}return b}
/** önerilen kalite; şimdiki uygunsa null. Menü sahnesi yarıştan hafif olduğu için sınırlar sıkı tutuldu */
export const pick=(ms,q)=>q>0&&ms>18?0:q===1&&ms<4?2:null;
