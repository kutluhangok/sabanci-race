// Akıllı çözünürlük (masaüstü): ekran kartının bir kareye harcadığı süreyi ölçer, zorlanınca sahneyi daha az pikselle çizdirir.
// Kare aralığına değil kartın kendi süresine bakar: işlemci, 30 Hz ekran ya da ekran yansıtma yüzünden boşuna bulanıklaşmaz.
// Küçük çizilen sahne post.js'te keskinleştirilerek büyütülür. Süre ölçülemeyen tarayıcıda (Safari, Firefox) main.js eski yolu kullanır.
/** kenar başına ölçekler; araları seyrek, çünkü her geçişte ekran kartında yeni doku ayrılır */
export const STEPS=[1,.86,.74,.64];
const HEDEF=14.2; // ms: 60 kare için 16,7'nin biraz altı
/** g: şimdiki ölçekte kart süresi. Sürenin yaklaşık %30'u piksel sayısına bağlı değil */
export const tahmin=(g,s,n)=>g*(.3+.7*(n/s)**2);
/** Ölçümden karar: {i: yeni basamak}. st: {i, ust (rahat geçen süre), kilit (o ana kadar yükselme)} ; saf işlev, tools/test.mjs dener */
export function karar(st,g,dt,now){const s=STEPS[st.i];
  if(g>HEDEF*1.12&&st.i<STEPS.length-1){let i=st.i+1;while(i<STEPS.length-1&&tahmin(g,s,STEPS[i])>HEDEF)i++;if(now-(st.cik??-1e9)<10)st.kilit=now+45;st.ust=0;st.i=i;return true} // yeni yükselmişti: bir süre deneme
  if(st.i>0&&g*(STEPS[st.i-1]/s)**2<HEDEF*.94&&now>(st.kilit??0)){st.ust=(st.ust||0)+dt;if(st.ust>3){st.ust=0;st.i--;st.cik=now;return true}}else st.ust=0;
  return false}
export class DynRes{
  constructor(ren){const g=this.g=ren.getContext();this.x=g.getExtension('EXT_disjoint_timer_query_webgl2');this.ok=!!this.x;this.Q=[];this.free=[];this.st={i:0};this.reset()}
  /** kalite ya da ekran değişti: eski ölçümler geçersiz */
  reset(){this.L=[];this.t=0;this.atla=4;this.no=(this.no||0)+1}
  get scale(){return STEPS[this.st.i]}
  begin(){if(!this.ok||this.Q.length>6)return;const q=this.free.pop()||this.g.createQuery();this.g.beginQuery(this.x.TIME_ELAPSED_EXT,q);this.cur=q}
  end(){if(!this.cur)return;this.g.endQuery(this.x.TIME_ELAPSED_EXT);this.Q.push({q:this.cur,no:this.no});this.cur=null}
  /** her karede; ölçek değiştiyse true */
  update(dt,now){if(!this.ok)return false;const g=this.g,bozuk=g.getParameter(this.x.GPU_DISJOINT_EXT);
    while(this.Q.length&&g.getQueryParameter(this.Q[0].q,g.QUERY_RESULT_AVAILABLE)){const{q,no}=this.Q.shift(),ms=g.getQueryParameter(q,g.QUERY_RESULT)/1e6;this.free.push(q);if(bozuk||no!==this.no||!(ms>.05))continue;if(this.atla>0){this.atla--;continue}this.L.push(ms)}
    this.t+=dt;if(this.t<.4||this.L.length<8)return false;const a=this.L.sort((p,q)=>p-q),ms=this.ms=a[a.length>>1],d=this.t;this.L=[];this.t=0;
    if(!karar(this.st,ms,d,now))return false;this.reset();return true}
}
