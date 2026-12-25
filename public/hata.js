// Hata ekranı. Oyunun kendi kodu yüklenmese de çalışsın diye ayrı ve sade bir dosyadır: hiçbir şey import etmez, derlenmez.
// window.HATA: {acildi() açılış bitti, goster(tür, ayrıntı), yedek() bütün kayıtlar metin olarak, indir(), ON 'sr_'}
(function(){
  var ON='sr_',bitti=false,ilk=null,kutu=null,son=Date.now(),bekle=0,sayi=[],uzun=null;
  function el(t,m,c){var e=document.createElement(t);if(m)e.textContent=m;if(c)e.style.cssText=c;return e}
  /** kayıt dosyasının metni; biçimi src/yedek.js okur */
  function yedek(){var k={},i,a;try{for(i=0;i<localStorage.length;i++){a=localStorage.key(i);if(a.indexOf(ON)===0)k[a.slice(ON.length)]=localStorage.getItem(a)}}catch(e){}return JSON.stringify({oyun:'sabanci-race',surum:1,tarih:new Date().toISOString(),kayit:k})}
  function indir(){var u=URL.createObjectURL(new Blob([yedek()],{type:'application/json'})),a=el('a');a.href=u;a.download='sabanci-race-kayit-'+new Date().toLocaleDateString('sv')+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)}
  var B='font:600 16px system-ui,sans-serif;padding:12px 18px;border:0;border-radius:9px;cursor:pointer;color:#fff;background:#2b3138';
  function dugme(t,f,ana){var b=el('button',t,B+(ana?';background:#1f6fe5':''));b.type='button';b.onclick=function(){f(b)};return b}
  function metin(tur,a){
    if(tur==='yavas')return['Beklenenden uzun sürüyor','Bağlantın yavaşsa biraz daha bekleyebilirsin. Çubuk hiç ilerlemiyorsa yeniden dene.'];
    if(tur==='cizim')return['Görüntü kapandı','Ekran kartı oyunu bıraktı. Yeniden yükleyince düzelir, kayıtların duruyor.'];
    if(tur==='oyun')return['Oyunda bir sorun çıktı','Yeniden yükleyince düzelir, kayıtların duruyor.'];
    if(/webgl/i.test(a))return['Tarayıcın 3B görüntüyü açamadı','Chrome ya da Edge kullan. Tarayıcı ayarlarında "donanım hızlandırma" açık olsun, sonra yeniden dene.'];
    if(/fetch|network|import|okunamadı|load|yüklenemedi/i.test(a))return['Oyunun bir dosyası inmedi','İnternetini kontrol edip yeniden dene. Oda linkiyle girdiysen oda kapanmış olabilir.'];
    return['Oyun açılamadı','Yeniden dene. Düzelmezse hata yazısını kopyalayıp bize gönder.']}
  function kapat(){if(kutu)kutu.remove();kutu=null}
  function goster(tur,a){if(kutu){if(kutu.tur!=='yavas'||tur==='yavas')return;kapat()}
    a=String(a||'').slice(0,1500);var m=metin(tur,a),k=kutu=el('div','','position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:18px;background:rgba(8,10,12,.86);color:#f2f4f5;font:17px/1.45 system-ui,sans-serif;pointer-events:auto;user-select:text');
    k.tur=tur;k.id='hata';k.setAttribute('role','alertdialog');k.setAttribute('aria-label',m[0]);
    var p=el('div','','width:min(560px,100%);max-height:100%;overflow:auto;padding:26px;border-radius:14px;background:#14181c;text-align:left'),d=el('div','','display:flex;flex-wrap:wrap;gap:10px;margin-top:18px');
    p.appendChild(el('h2',m[0],'margin:0 0 8px;font-size:26px;line-height:1.2'));p.appendChild(el('p',m[1],'margin:0'));
    d.appendChild(dugme('Yeniden dene',function(){location.reload()},1));
    if(tur==='yavas'||tur==='oyun')d.appendChild(dugme(tur==='yavas'?'Bekle':'Oyuna dön',function(){son=Date.now();sayi=[];kapat()}));
    if(tur!=='yavas'){
      d.appendChild(dugme('Kayıtlarımı indir',indir));
      if(tur==='acilis')d.appendChild(dugme('Ayarları sıfırla',function(b){if(!b.emin){b.emin=1;b.textContent='Emin misin? Para ve rekorlar kalır';return}try{localStorage.removeItem(ON+'opt');localStorage.removeItem(ON+'ayar')}catch(e){}location.replace(location.pathname+location.hash)}));
      if(a){var y=a+'\n'+navigator.userAgent;d.appendChild(dugme('Hata yazısını kopyala',function(b){var t=function(v){b.textContent=v};if(navigator.clipboard)navigator.clipboard.writeText(y).then(function(){t('Kopyalandı')},function(){t('Kopyalanamadı, aşağıdan seç')});else t('Aşağıdan seçip kopyala')}))}}
    p.appendChild(d);if(a&&tur!=='yavas')p.appendChild(el('pre',a,'margin:16px 0 0;padding:12px;max-height:150px;overflow:auto;white-space:pre-wrap;word-break:break-word;border-radius:8px;background:#0b0e10;color:#aeb6bc;font:13px/1.4 ui-monospace,monospace'));
    ['keydown','keyup','pointerdown','touchstart','click','wheel'].forEach(function(n){k.addEventListener(n,function(e){e.stopPropagation()})});
    k.appendChild(p);document.body.appendChild(k);try{document.exitPointerLock&&document.exitPointerLock()}catch(e){}d.firstChild.focus()}
  // Açılışta tek bir hata her zaman ölümcül değildir: açılış yine de ilerliyorsa ekran çıkmaz
  function acilisHatasi(a,hemen){if(bitti||ilk)return;ilk=a;son=Date.now();clearInterval(bekle);if(hemen){goster('acilis',a);return}bekle=setInterval(function(){if(bitti){clearInterval(bekle);return}if(Date.now()-son>4000){clearInterval(bekle);goster('acilis',ilk)}},500)}
  // Oyun içinde: aynı döngü sürekli hata veriyorsa oyun donmuştur. Tek tük hatalar oyuncuyu bölmez
  function oyunHatasi(a){var t=Date.now();sayi.push(t);while(sayi.length&&t-sayi[0]>4000)sayi.shift();if(sayi.length>=12)goster('oyun',a)}
  function yaz(e){return e&&e.stack?(String(e.stack).indexOf(e.message)<0?e.message+'\n':'')+e.stack:String(e&&e.message||e)}
  addEventListener('error',function(e){
    if(e.target&&e.target.tagName){if(e.target.tagName==='SCRIPT')acilisHatasi('Oyun dosyası yüklenemedi: '+e.target.src,1);return}
    if(/ResizeObserver|^Script error/.test(e.message)||/^\w+-extension:/.test(e.filename||''))return;
    var a=e.error?yaz(e.error):e.message;bitti?oyunHatasi(a):acilisHatasi(a)},true);
  addEventListener('unhandledrejection',function(e){var a=yaz(e.reason);if(/-extension:/.test(a))return;if(!bitti)acilisHatasi(a)});
  uzun=setInterval(function(){if(bitti){clearInterval(uzun);return}if(!ilk&&!document.hidden&&Date.now()-son>75000)goster('yavas')},2000);
  document.addEventListener('visibilitychange',function(){son=Date.now()});
  window.HATA={ON:ON,yedek:yedek,indir:indir,goster:goster,
    ilerledi:function(){son=Date.now();if(kutu&&kutu.tur==='yavas')kapat()},
    acildi:function(){bitti=true;clearInterval(bekle);clearInterval(uzun);if(kutu&&kutu.tur!=='cizim')kapat()}}
})();
