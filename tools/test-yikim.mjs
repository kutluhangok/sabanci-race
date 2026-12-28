// Yıkılan eşyalar: kaç km/s'de durur, eğilir, kopar; araba ne kadar yavaşlar; yıkılan yere iner mi, yerine döner mi (npm test)
export async function yikimTest(ok,{Car,SPECS,Colliders}){
  console.log('Yıkılan eşyalar');const{Yikim}=await import('../src/car/yikim.js'),H=1/240,DUZ={surface:(x,z,h,o)=>{o.y=0;o.m=0;return o}};
  const kur=(tur,ek={},G=DUZ)=>{const col=new Colliders(),y=new Yikim(col,G),c=tur==='cit'?col.seg(0,-2.5,0,2.5):col.circle(0,0,tur==='bariyer'?.72:.12),o=y.ekle({tur,x:0,y:G.surface(0,0,0,{}).y,z:0,a:0,c:c??[...col.h.values()][0][0],...ek});return{col,y,o}};
  /** arabayı v km/s ile eşyaya sür */
  const vur=(tur,kmh,sn=5,ek,G)=>{const q=kur(tur,ek,G),a=new Car(SPECS.sahmeran,G||DUZ);a.place(-5,0,0);a.vx=kmh/3.6;let v1=null,enY=0;for(let i=0;i<240*sn;i++){a.in.brk=0;a.step(H);const v0=a.speed;q.col.resolve(a);if(v1===null&&(q.o.f||q.o.e||Math.hypot(a.wvx,a.wvz)<v0-.5))v1=Math.hypot(a.wvx,a.wvz)*3.6*Math.sign(a.vx);q.y.adim(H,[a]);if(i%4===3)q.y.kare(1/60,{cars:[a]});if(q.o.f?.p)enY=Math.max(enY,q.o.f.p.y)}return{...q,a,v1,enY}};
  const dik=f=>1-2*(f.q.x**2+f.q.z**2); // cismin yukarı ekseni: 1 ayakta, 0 yatık
  {const y=vur('lamba',15),o=vur('lamba',32),h=vur('lamba',60),c=vur('lamba',110);
    ok(!y.o.f&&!y.o.e&&y.v1<3,'sokak lambası 15 km/s','kımıldamaz, araba durur');ok(!o.o.f&&o.o.e.a>.1&&o.o.e.a<.6&&o.v1<5,'32 km/s',`${(o.o.e.a*57.3).toFixed(0)}° eğilir, araba durur`);
    ok(h.o.f&&h.v1>35&&h.v1<54&&c.o.f&&c.v1>98,'60 ve 110 km/s',`kopar; araba ${h.v1.toFixed(0)} ve ${c.v1.toFixed(0)} km/s ile sürer`);
    ok([h,c].every(q=>Math.abs(dik(q.o.f))<.3&&q.o.f.p.y>0&&q.o.f.p.y<1&&q.enY<9&&q.o.f.dur),'devrilen direk',`yere yatar ve durur (${Math.hypot(h.o.f.p.x,h.o.f.p.z).toFixed(1)} ve ${Math.hypot(c.o.f.p.x,c.o.f.p.z).toFixed(1)} m ötede)`);
    ok(![...h.col.h.values()].some(l=>l.length),'yıkılan direk','arabayı ve yayayı durdurmaz')}
  {const q=vur('lamba',32);q.a.place(-5,0,0);q.a.vx=32/3.6;for(let i=0;i<480;i++){q.a.step(H);q.col.resolve(q.a);q.y.adim(H,[q.a])}ok(q.o.f,'aynı direğe ikinci çarpma','eğik direk kopar')}
  const S=[['kure',45,14,43],['levha',50,42,50],['cop',50,44,50],['bank',50,42,50],['bariyer',50,38,49],['kamera',50,38,49]].map(([t,v,a,b])=>[t,vur(t,v,12),a,b]);ok(S.every(([,q,a,b])=>q.o.f&&q.v1>a&&q.v1<b),'küçük eşyalar',S.map(([t,q])=>`${t} ${q.v1.toFixed(0)}`).join(', ')+' km/s kalır');
  ok(S.every(([,q])=>q.o.f.dur&&q.o.f.p.y>-.1&&q.o.f.p.y<1.2&&Math.hypot(q.o.f.p.x,q.o.f.p.z)<70),'savrulanlar',S.map(([t,q])=>`${t} ${Math.hypot(q.o.f.p.x,q.o.f.p.z).toFixed(0)} m`).join(', ')+', hepsi durur');
  {const G={surface:(x,z,h,o)=>{o.y=x*.09;o.m=0;return o}},q=vur('lamba',70,6,{},G),p=q.o.f.p;ok(q.o.f.dur&&Math.abs(p.y-p.x*.09)<.7,'yokuşta',`direk zemine oturur`)}
  {const q=vur('cit',50,4,{H:3,en:5}),y=vur('cit',8,2,{H:3,en:5});ok(q.o.f?.a>1.4&&q.v1>42&&!y.o.f,'tel çit',`50 km/s yatar, araba ${q.v1.toFixed(0)} km/s ile geçer; 8 km/s durdurur`)}
  {const q=vur('levha',50),n=()=>[...q.col.h.values()].reduce((s,l)=>s+l.length,0);for(let i=0;i<100;i++)q.y.kare(1,{});const once=!!q.o.f;for(let i=0;i<60;i++)q.y.kare(1,{gorunur:()=>false,yakin:()=>true});const bek=!!q.o.f;for(let i=0;i<25;i++)q.y.kare(1,{gorunur:()=>true,yakin:()=>false});ok(once&&bek&&!q.o.f&&n()===1&&!q.y.A.length,'düzelme','2,5 dakikadan önce ve üstünde biri varken dönmez, sonra yerine gelir');
    const c=vur('cit',50,3,{H:3,en:5});c.y.sifirla();ok(!c.o.f&&[...c.col.h.values()].reduce((s,l)=>s+l.length,0)>0,'yeni oyun','hepsi ayağa kalkar')}
  {const q=vur('lamba',60),e=vur('lamba',32),b=kur('lamba'),d=kur('lamba');b.y.uzak(...q.y.satir(q.o));d.y.uzak(...e.y.satir(e.o));b.y.uzak(NaN,0,1,0,9,0);const g=kur('lamba');g.y.uzak(0,0,1,0,16,.1);for(let i=0;i<240*6;i++)g.y.adim(H,[]);ok(b.o.f?.dur&&Math.abs(dik(b.o.f))<.3&&d.o.e.h>.1&&!d.o.f&&Math.abs(dik(g.o.f))<.3,'arkadaşın yıktığı','yeni gelende yatık, yanındakinde devrilir, eğik olan eğik görünür')}
  {const a=new Car(SPECS.sahmeran,DUZ),q=kur('lamba');a.uzak=1;a.place(-1,0,0);a.vx=20;q.col.resolve(a);ok(!q.o.f,'ağdaki araba','direği bu bilgisayarda yıkmaz, haberi beklenir')}
}
