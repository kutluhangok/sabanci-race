// Motor sesinin işlemcisi (src/ses/motor-ses.js) tarayıcısız çalıştırılır: takılma yapan aşırı küçük sayı kalmıyor, duyulmayan motor duruyor
export async function motorTest(ok){
  console.log('Motor sesi');const{ISLEM}=await import('../src/ses/motor-ses.js'),K={},g=globalThis,eski=[g.sampleRate,g.AudioWorkletProcessor,g.registerProcessor];
  Object.assign(g,{sampleRate:48000,AudioWorkletProcessor:class{},registerProcessor:(a,c)=>K[a]=c});(0,eval)('{'+ISLEM+'}');
  const O=new Float32Array(128),e=new K.eng,sur=(rpm,load,sn,acik=1)=>{let top=0,pat=0;for(let i=0;i<sn*375;i++){e.process(null,[[O]],{rpm:[rpm],load:[load],cyl:[6],kar:[.9],acik:[acik]});pat=Math.max(pat,e.C.length);for(const v of O)top+=v*v}return{duz:Math.sqrt(top/(sn*48000)),pat}};
  const gaz=sur(6500,1,2),kes=sur(5500,0,2);sur(2000,0,14);const kucuk=[],bak=(o,p)=>{for(const k in o){const v=o[k];if(typeof v==='number'){if(v&&Math.abs(v)<1e-300)kucuk.push(p+k)}else if(v&&typeof v==='object')bak(v,p+k+'.')}};bak({...e,C:e.C.map(c=>c[1])},'');
  ok(!kucuk.length&&e.pat===0&&e.l===0,'gaz kesilince',kucuk.join()||'16 saniye sonra aşırı küçük sayı yok');
  ok(gaz.duz>.4&&kes.pat>0&&kes.pat<=4,'egzoz patlaması',`gaz kesilince duyulur, aynı anda en çok ${kes.pat}`);
  sur(3000,.5,.2,0);const sus=sur(3000,.5,.2,0).duz,ac=sur(3000,.5,.5).duz;ok(sus===0&&ac>.1,'duyulmayan motor','durur, yaklaşınca geri gelir');
  [g.sampleRate,g.AudioWorkletProcessor,g.registerProcessor]=eski}
