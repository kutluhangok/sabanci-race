// Oyunun kısa sesleri: hangi olayda hangi ses çalar, tek liste burada. Kod sesi adıyla ister: snd.cal('para').
// Yeni ses: LISTE'ye satır ekle, docs/sesler.md tablosuna yaz. Hiçbir dosya frekansla ses çalmaz.
/** çalgılar: [dalga, kat, düzey, sönme katı] üst sesleri; at yükselme süresi */
const CALGI={
  cam:{at:.004,U:[['sine',1,1,1],['sine',2.76,.32,.45],['sine',5.4,.12,.2]]}, // tahta çubuk: arayüzün ana sesi
  metal:{at:.001,U:[['sine',1,.7,1],['sine',1.504,.55,.8],['sine',2.41,.34,.55],['square',3.02,.06,.3]]}, // bozuk para
  bogaz:{at:.012,U:[['triangle',1,1,1],['sawtooth',.5,.16,.8]],lp:900}, // olumsuzluk: kapalı, pes
  nefes:{at:.03,U:[['sawtooth',1,.42,1],['sawtooth',1.006,.42,1],['square',.5,.16,1]],lp:2600}, // kutlama: üflemeli
  zil:{at:.002,U:[['sine',1,.8,1],['sine',2.0,.4,.7],['sine',3.01,.24,.5],['sine',4.17,.14,.35]]}, // haber
  duduk:{at:.015,U:[['sine',1,.8,1],['sine',1.035,.5,1],['triangle',2,.12,1]]}, // hakem düdüğü
  tabak:{at:.001,U:[['sine',1,.7,1],['sine',2.32,.42,.5],['sine',4.25,.20,.25]]}, // porselen: tabak çanak
  tak:{at:.001,G:1}}; // gürültü: tık, deklanşör, kâğıt
/** n: notalar [başlangıç sn, Hz, süre sn, düzey 0-1, varsa biten Hz]; ara: aynı ses en erken kaç sn sonra yine çalar */
export const LISTE={
  // arayüz
  tik:{c:'cam',v:.10,ara:.03,n:[[0,1250,.05,1]],ne:'seçim değişti'},
  sec:{c:'cam',v:.20,ara:.05,n:[[0,700,.12,1],[.05,1050,.10,.5]],ne:'seçildi, uygulandı'},
  onay:{c:'cam',v:.24,n:[[0,784,.16,1],[.09,1175,.26,.9]],ne:'iş tamam'},
  hata:{c:'bogaz',v:.26,ara:.12,n:[[0,196,.13,1],[.11,165,.20,.9]],ne:'olmadı, yanlış'},
  acil:{c:'tak',v:.16,n:[[0,1800,.03,1],[.04,3200,.05,.6]],ne:'telefon ya da pano açıldı'},
  kart:{c:'zil',v:.13,n:[[0,1480,.09,1]],ne:'kart okundu'},
  // haber
  mesaj:{c:'zil',v:.19,ara:.4,n:[[0,1047,.14,1],[.11,1568,.30,.9]],ne:'telefona mesaj'},
  sohbet:{c:'cam',v:.16,ara:.2,n:[[0,1319,.10,1]],ne:'odada yazı'},
  davet:{c:'zil',v:.22,n:[[0,784,.18,1],[.14,1047,.18,1],[.28,784,.30,.8]],ne:'arkadaş oyuna çağırıyor'},
  // telefonda seçilen bildirim ve zil sesleri (TELEFON)
  bilDamla:{c:'cam',v:.21,ara:.4,n:[[0,1568,.07,.8],[.075,2093,.20,1]],ne:'bildirim: Damla'},
  bilTahta:{c:'cam',v:.24,ara:.4,n:[[0,523,.10,.9],[.10,659,.10,.9],[.20,784,.24,1]],ne:'bildirim: Tahta'},
  bilKus:{c:'duduk',v:.10,ara:.4,n:[[0,2637,.04,.8],[.07,3136,.05,1],[.17,2794,.04,.8],[.24,3322,.09,1]],ne:'bildirim: Kuş'},
  zilMarimba:{c:'cam',v:.23,n:[523,784,659,1047,784,659,880,784].map((f,i)=>[i*.15,f,i===7?.40:.16,i%2?.85:1]),ne:'zil: Marimba'},
  zilMelodi:{c:'zil',v:.19,n:[[0,880,.20,.9],[.18,1109,.20,.9],[.36,1319,.30,1],[.66,1109,.18,.8],[.84,1480,.22,.9],[1.05,1319,.55,1]],ne:'zil: Melodi'},
  zilEski:{c:'metal',v:.12,n:Array.from({length:28},(_,i)=>[i*.045+(i>13?.35:0),i%2?1661:2093,.05,1]),ne:'zil: Eski telefon'},
  cagri:{c:'cam',v:.20,n:[[0,587,.10,1],[.10,784,.16,1]],ne:'araban geldi'},
  // para ve ödül
  para:{c:'metal',v:.17,n:[[0,1976,.10,1],[.075,2637,.34,1]],ne:'para harcandı ya da kazanıldı'},
  odul:{c:'zil',v:.22,n:[[0,784,.12,.8],[.09,988,.12,.9],[.18,1319,.42,1]],ne:'ödül, yakalanan balık'},
  // dünya
  kesif:{c:'zil',v:.19,n:[[0,659,.20,.8],[.10,988,.40,1]],ne:'yeni yer bulundu'},
  gizli:{c:'zil',v:.22,n:[[0,659,.18,.7],[.11,831,.18,.8],[.22,1109,.18,.9],[.33,1661,.60,1]],ne:'gizli yer bulundu'},
  vardin:{c:'cam',v:.24,n:[[0,988,.14,.9],[.11,740,.14,.8],[.22,988,.30,1]],ne:'hedefe varıldı'},
  gecis:{c:'cam',v:.24,n:[[0,880,.12,1],[.12,1175,.20,1]],ne:'yarışın yarısı, bölüm geçildi'},
  uyari:{c:'bogaz',v:.30,ara:.25,n:[[0,262,.16,1],[.18,262,.24,1]],ne:'dur, yakalandın, kapı kapalı'},
  duduk:{c:'duduk',v:.13,ara:.8,n:[[0,2350,.10,.7],[.13,2350,.30,1]],ne:'sus, hakem'},
  deklansor:{c:'tak',v:.34,n:[[0,3400,.025,1],[.06,1900,.045,.9]],ne:'fotoğraf çekildi'},
  // yarış
  sayim:{c:'nefes',v:.31,n:[[0,440,.18,1]],ne:'geri sayım 3-2-1'},
  basla:{c:'nefes',v:.37,n:[[0,880,.55,1]],ne:'yarış başladı'},
  direkKoptu:{c:'metal',v:.50,ara:.08,n:[[0,98,.90,1],[.012,233,.55,.8],[.05,415,.30,.45],[.11,163,.60,.5]],ne:'direk dibinden koptu'},
  direkEgildi:{c:'metal',v:.32,ara:.3,n:[[0,131,.50,1],[.03,116,.55,.8]],ne:'direk eğildi ama kopmadı'},
  sacDustu:{c:'metal',v:.30,ara:.07,n:[[0,277,.30,1],[.035,466,.16,.6],[.09,349,.18,.45]],ne:'yıkılan direk ya da levha yere vurdu'},
  levhaKoptu:{c:'metal',v:.34,ara:.06,n:[[0,523,.22,1],[.01,784,.14,.6],[.06,392,.26,.5]],ne:'levha, çöp kutusu ya da bariyer gövdesi yerinden söküldü'},
  esyaVurdu:{c:'tak',v:.85,ara:.07,n:[[0,240,.10,1,110],[.004,900,.05,.45],[.05,170,.12,.6,90]],ne:'bank ya da plastik bariyer savruldu, yere vurdu'},
  telCit:{c:'tak',v:.42,ara:.1,n:[[0,2300,.22,1,900],[.05,3900,.26,.6,1700],[.13,3100,.30,.45,1200]],ne:'tel çit yattı'},
  // oyun sonucu
  dogru:{c:'cam',v:.24,ara:.04,n:[[0,1047,.12,1],[.06,1568,.22,.8]],ne:'doğru yanıt, tam isabet'},
  olur:{c:'cam',v:.20,ara:.04,n:[[0,831,.14,1]],ne:'fena değil'},
  adim:{c:'cam',v:.18,ara:.04,n:[[0,660,.10,1]],ne:'oyunda bir adım; perdesi adımla yükselir'},
  dikkat:{c:'zil',v:.22,ara:.15,n:[[0,1319,.09,1],[.10,1319,.14,1]],ne:'şimdi bas'},
  gol:{c:'nefes',v:.34,n:[[0,659,.12,.9],[.12,880,.34,1]],ne:'gol'},
  sut:{c:'tak',v:1.5,n:[[0,150,.11,1,70],[0,900,.035,.55]],ne:'topa vuruldu'},
  file:{c:'tak',v:.30,ara:.25,n:[[0,2600,.16,1,1300],[.05,4200,.24,.45,2100]],ne:'top fileye ya da tel örgüye değdi'},
  direk:{c:'metal',v:.21,n:[[0,311,.50,1],[.004,622,.30,.5]],ne:'top direkten döndü'},
  eldiven:{c:'tak',v:.95,n:[[0,320,.07,1,160],[.005,1500,.04,.5]],ne:'kaleci topu çeldi'},
  tribun:{c:'tak',v:.30,n:[[0,480,1.5,1,820],[.04,900,1.7,.8,1250],[.12,1500,1.3,.45,1900],...Array.from({length:26},(_,i)=>[.55+i*.052+(i*7%5)*.008,1200+(i*397)%1300,.045,.42*Math.min(1,(27-i)/12)])],ne:'seyirci golü kutluyor'},
  vah:{c:'tak',v:.26,n:[[0,720,.75,1,330],[.05,1100,.6,.5,520]],ne:'gol kaçtı, seyirci iç çekiyor'},
  yedik:{c:'bogaz',v:.28,n:[[0,277,.16,1],[.14,196,.36,1]],ne:'gol yedik'},
  kazan:{c:'nefes',v:.33,n:[[0,659,.13,.8],[.13,831,.13,.9],[.26,988,.13,.9],[.39,1319,.50,1]],ne:'oyun iyi bitti'},
  kaybet:{c:'bogaz',v:.28,n:[[0,330,.20,1],[.20,262,.20,.9],[.40,196,.44,.9]],ne:'oyun kötü bitti'},
  mezun:{c:'nefes',v:.34,n:[[0,523,.16,.8],[.15,659,.16,.8],[.30,784,.16,.9],[.45,1047,.22,.9],[.64,1319,.18,.9],[.80,1568,.90,1]],ne:'mezuniyet'},
  // kampüs
  kapak:{c:'tak',v:.42,ara:.4,n:[[0,620,.34,1,420],[.30,480,.40,.8,700],[.72,240,.12,1]],ne:'demir kapak kaydı'},
  damla:{c:'cam',v:.16,n:[[0,1200,.07,1],[.19,1190,.06,.45],[.38,1180,.05,.2]],ne:'tünelde su damlası'},
  // yemekhane
  tabak:{c:'tabak',v:.13,ara:.05,n:[[0,2150,.05,1],[.022,2680,.04,.6]],ne:'tepsideki kaplar tıkırdıyor, düşmek üzere'},
  kirildi:{c:'tak',v:.42,n:[[0,2600,.05,1,900],[.02,5200,.10,.9,3000],[.07,3900,.06,.7],[.12,6100,.09,.6,3800],[.19,4400,.05,.45],[.27,5600,.05,.3]],ne:'kap yere düştü'},
  alkis:{c:'tak',v:.15,ara:1.5,n:Array.from({length:44},(_,i)=>[.30+i*.036+(i*7%5)*.006,1100+(i*397)%1300,.045,Math.min(1,.35+i*.05)*Math.min(1,(48-i)/16)]),ne:'yemekhane alkışlıyor'},
  // stil puanı
  stilTemas:{c:'cam',v:.15,ara:.05,n:[[0,740,.09,1]],ne:'zincire hamle eklendi; perdesi çarpanla yükselir'},
  stilKil:{c:'tak',v:.26,ara:.08,n:[[0,900,.20,1,3600]],ne:'kıl payı geçiş: yanından esen hava'},
  stilBanka:{c:'zil',v:.20,n:[[0,988,.10,.7],[.07,1319,.12,.8],[.14,1976,.46,1]],ne:'zincir hesaba geçti'},
  stilKoptu:{c:'tak',v:.30,n:[[0,3000,.05,1,700],[.05,2200,.07,.8,500],[.12,1500,.16,.7,240]],ne:'zincir kırıldı'},
  flas:{c:'tak',v:.30,n:[[0,5200,.03,1],[.09,5200,.05,.8]],ne:'hız kamerası'}};
/** oyuncunun telefonda seçebildiği sesler: olay -> [ses, görünen ad]; boş ad sessizdir. Seçim Sound.secim'dedir, kod yine olayın adıyla ister */
export const TELEFON={mesaj:[['mesaj','Klasik'],['bilDamla','Damla'],['bilTahta','Tahta'],['bilKus','Kuş'],['','Sessiz']],davet:[['davet','Klasik'],['zilMarimba','Marimba'],['zilMelodi','Melodi'],['zilEski','Eski telefon'],['','Sessiz']]};
const son=new Map();
/** sesi kur; c ses bağlamı, hedef çıkış düğümü, nb gürültü kaydı. perde: frekans katı, siddet: düzey katı. Çalındıysa bitiş süresini, tekrar aralığına takıldıysa 0 döndürür */
export function kur(c,hedef,nb,ad,{perde=1,siddet=1}={}){const s=LISTE[ad];if(!s)throw new Error('Ses listesinde yok: '+ad);const t0=c.currentTime,o=son.get(ad);if(s.ara&&o!==undefined&&t0>=o&&t0-o<s.ara)return 0;son.set(ad,t0);
  const k=CALGI[s.c];let L=hedef,bit=0;if(k.lp){L=c.createBiquadFilter();L.type='lowpass';L.frequency.value=k.lp;L.connect(hedef)}
  for(const[a,f,d,g,f2]of s.n){const t=t0+a,V=s.v*siddet*g,z=(p,v,sn,at)=>{p.setValueAtTime(.0001,t);p.exponentialRampToValueAtTime(Math.max(.0002,v),t+at);p.exponentialRampToValueAtTime(.0001,t+at+sn)};bit=Math.max(bit,a+d);
    if(k.G){const n=c.createBufferSource(),b=c.createBiquadFilter(),e=c.createGain();n.buffer=nb;b.type='bandpass';b.Q.value=1.3;b.frequency.setValueAtTime(f*perde,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2*perde,t+d);z(e.gain,V*2.2,d,Math.min(k.at+(f2>f?d*.45:0),d));n.connect(b).connect(e).connect(L);n.start(t,Math.random()*1.5);n.stop(t+d*1.6+.05);continue}
    for(const[ty,m,u,h]of k.U){const w=c.createOscillator(),e=c.createGain();w.type=ty;w.frequency.setValueAtTime(f*m*perde,t);z(e.gain,V*u,d*h+.05,k.at);w.connect(e).connect(L);w.start(t);w.stop(t+d*h+k.at+.08)}}
  return bit}
