// 005 numaralı odadaki kutu: bulunmamış yerlere kurşun kalemle yazılmış ipuçları. Puanı yok, bulundukça üstü çizilir.
import {islem} from '../para.js';
import {el} from './oyun.js';import {say} from '../device.js';
const NOT=[
 [O=>O.gor('AmfiBank (AB)'),'Adı banka. İçinde para yok, muhabbet çok.'],
 [O=>O.gor('Gizli göl'),'Büyük gölü herkes bilir. Öbürü kuzeyde, ağaçların arkasında.'],
 [O=>O.gor('Bulldog'),'Göl ile büyük saha arasında adı köpek olan bir yer var. Isırmaz.'],
 [O=>O.gor('Do you want more?'),'Güneydoğuda bir yer sana soru soruyor. Cevap hep evet.'],
 [O=>O.store.get('iz_ps',0),'Bu koridorda bir televizyon hiç kapanmıyor.'],
 [O=>O.store.get('iz_ayna',0),'Hangarda bir duvar herkesi iki kere gösteriyor.'],
 [O=>O.store.get('gol',[]).includes('Altın kep püskülü'),'Gölden bir kere altın çıkmış. Balık değilmiş.']];
export class Kutu{
  constructor(O){this.O=O}
  start(){const O=this.O,B=NOT.map(([f])=>!!f(O)),n=B.filter(Boolean).length,hep=n===NOT.length,s=el('div','nt');NOT.forEach(([,t],i)=>s.append(el('p',B[i]?'bul':'',t)));let son='Bulduklarının üstü çizilir.';if(hep){if(!O.store.get('iz_kutu',0)){O.store.set('iz_kutu',1);islem(O.store,'Yurttaki kutu',500);son='Kutunun dibinden 500 ₺ çıktı. Bir not da sen bırak.'}else son='Bulacak bir şey kalmadı. Kutuyu yerine koy.'}
    O.sheet(O.head('Yatağın altındaki kutu',`${n} / ${NOT.length}`),el('p','','Kopuk bir kulaklık, eski bir yemekhane fişi ve kurşun kalemle yazılmış notlar.'),s,el('p','dim',son+say(' Esc: kapat','')));O.root.firstElementChild.classList.add('kutu');O.snd.beep(420,.08)}
  key(c,b){if(b&&(c==='KeyE'||c==='Enter'||c==='Space'))this.O.close()}
}
