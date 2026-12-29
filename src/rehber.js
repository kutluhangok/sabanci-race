// İlk iki dakika: adımlar ve sonradan bir kez çıkan ipuçları. Yalnız veri ve sıra; ekranı ve ölçümü game/rehber.js yapar.
// Yeni adım: ADIM'a satır ekle, "olc" game/rehber.js OLC içindeki ölçünün adıdır. Görev motoru (G1) gelince adımlar oraya taşınabilir.
/** nerede: araba | yaya | gez (gezintide ikisi de); t: tuşlar, d: dokunmatikteki düğme; hedef: ölçünün dolacağı değer */
export const ADIM=[
  {id:'gaz',nerede:'araba',yaz:'Gaza bas',t:['KeyW'],d:'#tG',olc:'yol',hedef:22},
  {id:'don',nerede:'araba',yaz:'Dön',t:['KeyA','KeyD'],d:'#ts',olc:'donus',hedef:.9},
  {id:'kay',nerede:'araba',yaz:'Dönerken el frenini çek',t:['Space'],tut:['KeyA','KeyD'],d:'#tH',olc:'kay',hedef:.45},
  {id:'harita',nerede:'gez',yaz:'Haritadan bir yer seç',t:['KeyM'],d:'#tM',olc:'hedef',hedef:1},
  {id:'in',nerede:'araba',gez:1,yaz:'Dur, arabadan in',t:['KeyS','KeyF'],d:'#ta button[data-k="F"],#tB',olc:'indi',hedef:1},
  {id:'yuru',nerede:'yaya',yaz:'Yürü, etrafa bak',t:['KeyW','KeyA','KeyS','KeyD'],d:'#ts',olc:'adim',hedef:5},
  {id:'cep',nerede:'gez',yaz:'Telefonunu aç',t:['KeyX'],d:'#tX',olc:'cep',hedef:1}];
/** bir kez, yeri gelince; ne: game/rehber.js KOSUL içindeki koşul */
export const IPUCU=[
  {id:'bolge',ne:'bolge',yaz:'Turuncu oklar drift bölgesi: içinden kayarak geç',yazD:'Turuncu oklar drift bölgesi: içinden kayarak geç'},
  {id:'zincir',ne:'zincir',yaz:'Farklı hareketleri birleştir, çarpan büyür. Çarparsan zincir yanar',yazD:'Farklı hareketleri birleştir, çarpan büyür. Çarparsan zincir yanar'},
  {id:'radyo',ne:'surus',yaz:'Q: radyo kanalını değiştir',yazD:'Üstteki radyo düğmesi kanalı değiştirir'},
  {id:'yagmur',ne:'yagmur',yaz:'Yol ıslak: daha erken frenle',yazD:'Yol ıslak: daha erken frenle'},
  {id:'hareket',ne:'yaya',yaz:'G: basılı tut, el salla ya da dans et',yazD:'Hareket düğmesine basılı tut: el salla, dans et'},
  {id:'araba',ne:'uzak',yaz:'T: arabanı yanına getir',yazD:'Arabam düğmesi arabanı yanına getirir'},
  {id:'neler',ne:'bosta',yaz:'Ne yapsam dersen X: telefon, Neler var',yazD:'Ne yapsam dersen telefonda Neler var'},
  {id:'kesif',ne:'kesif',yaz:'M: harita. Mavi etiketler oyun, yıldızsız yerler keşfedilmemiş',yazD:'Haritadaki mavi etiketler oynayabileceğin oyunlar'}];
const LIM=60,SABIR=45;
export class Rehber{
  /** k: kayıt {b: biten adımlar, i: gösterilen ipuçları, son: 1 bitti ya da geçildi} */
  constructor(k,sakla){this.k={b:Array.isArray(k?.b)?k.b:[],i:Array.isArray(k?.i)?k.i:[],son:k?.son?1:0};this.sakla=sakla||(()=>{});this.v=0;this.w=25}
  uyar(a,d){return a.nerede==='gez'?d.gez:a.nerede==='araba'?!d.yaya&&(!a.gez||d.gez):d.yaya&&d.gez}
  /** şu anki adım; d: {gez, yaya} */
  simdi(d){if(d.yaya&&d.gez&&!this.k.b.includes('in'))this.k.b.push('in');/* kendiliğinden inene yeniden "in" denmez */return this.k.son?null:ADIM.find(a=>!this.k.b.includes(a.id)&&this.uyar(a,d))||null}
  /** v: artan ölçü (m, radyan, sn). Adım bitince ya da SABIR sn olmayınca adımı döndürür: kimse bir adımda takılı kalmaz */
  ilerle(a,v,dt=0){if(this.a!==a.id){this.a=a.id;this.v=this.s=0}this.v+=v;this.s+=dt;if(this.v<a.hedef&&this.s<SABIR)return null;this.k.b.push(a.id);this.v=0;if(ADIM.every(q=>this.k.b.includes(q.id)))this.k.son=1;this.sakla(this.k);return a}
  oran(a){return this.a===a.id?Math.min(1,this.v/a.hedef):0}
  gec(){this.k.son=1;this.sakla(this.k)}
  bastan(){this.k.b=[];this.k.i=[];this.k.son=0;this.sakla(this.k)}
  /** ipucu: rehber bittiyse, en az bir dakika arayla ve koşulu tutanlardan ilki */
  ipucu(dt,var_){if(!this.k.son||(this.w-=dt)>0)return null;const q=IPUCU.find(q=>!this.k.i.includes(q.id)&&var_(q.ne));if(!q){this.w=1;return null}this.k.i.push(q.id);this.w=LIM;this.sakla(this.k);return q}
}
