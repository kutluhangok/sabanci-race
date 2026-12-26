// Kampüse saklanan videolar ve yazılar. Metinler oyun için yazılmış kısa özetlerdir: aslı kopyalanmaz, bağlantısı verilir.
// yt: YouTube kimliği (video oyuna inmez, YouTube'un kendi oynatıcısında açılır) ; ozet: okunan yazının paragrafları
export const KAYNAK=[
 {id:'robot',yer:'Teleskop',ad:'Self-Replicating Robots and Galactic Domination',kim:'PBS Space Time, 2016',dk:13,yt:'4H55wybU3rI'},
 {id:'odak',yer:'Boş çalışma masası',ad:'How to Avoid AI Brain Rot',kim:'Miles Cranmer, Cambridge, 2026',dk:56,yt:'uXC7OuCas2Q'},
 {id:'cin',yer:'G041, açık ders',ad:'China Just Picked Its New Leaders, and No One Realised',kim:'Harvey on China, 2026',dk:36,yt:'By-X25PGf5k'},
 {id:'bilinc',yer:'Terk edilmiş laptop',ad:'Hard Problem of Consciousness',kim:'David Chalmers, Serious Science, 2016',dk:9,yt:'C5DfnIjZPGw'},
 {id:'wiki',yer:'Masadaki laptop',ad:'Karpathy\'s LLM Wiki',kim:'Teacher\'s Tech, 2026',dk:15,yt:'iXd0t60YmMw'},
 {id:'psikoz',yer:'Bekleme salonundaki dergi',ad:'Understanding “AI psychosis”',kim:'Abrams, Monitor on Psychology, 57(6), Eylül 2026',url:'https://www.apa.org/monitor/2026/09/ai-psychosis',
  ozet:['“Yapay zekâ psikozu” tıbbi bir tanı değil. Sohbet botlarıyla uzun konuşmalardan sonra sanrılı düşünceler yaşadığı bildirilen kişiler için kullanılan bir ad.','Yazıda adı geçen bir araştırmacı Mayıs 2026\'ya kadar 265 bildirim toplamış. Riskin bir kısmı, bu araçların karşılıklı ve sosyal bir sohbet gibi tasarlanmasından gelebilir.','Klinik psikolog Julia Sheffield\'a göre yapay zekâdan psikoza giden dümdüz bir çizgi yok, tablo daha karmaşık.'],
  not:'Sen ya da bir yakının zorlanıyorsa bir ruh sağlığı uzmanıyla konuşmak iyi gelir. Acil durumda 112.'},
 {id:'neuro',yer:'Koridordaki poster',ad:'NeuroSkill',kim:'Nataliya Kosmyna ve Eugene Hauptmann, MIT Media Lab, 2026',url:'https://www.media.mit.edu/projects/neuroskill/overview/',
  ozet:['Kafaya takılan, ameliyat gerektirmeyen bir cihaz beyin sinyallerini okuyor. NeuroSkill bu sinyalleri bilgisayarda, anında, bir yapay zekâ ajanının okuyabileceği bir dizine çeviriyor.','Ajan böylece yalnız yazdığını değil, o anki durumunu da hesaba katabiliyor. Ne yapacağı, elle düzenlenebilen SKILL.md dosyalarında yazıyor. Yanında çalışan ajan düzeneğinin adı NeuroLoop.','İnternetsiz çalışabiliyor, veri cihazda kalıyor, kodu açık.'],
  not:'Makale: arXiv 2603.03212, CC BY-NC-SA 4.0. Posterdeki çizim oyun için yapıldı.'},
 {id:'bolluk',yer:'Lobideki dergi',ad:'Who benefits from AI abundance?',kim:'Mariana Mazzucato, The Humanist Review of AI, sayı 2, Kasım 2026',url:'https://humanistreview.ai/issue-2/mazzucato-rules-of-abundance/',
  ozet:['“Sınırsız bolluk” sözü faturayı saklıyor: işini kaybedenler, madenler, su ve karşılığı ödenmemiş yaratıcı emek.','Yapay zekâ kamu parasıyla yapılan araştırmaların ve ortak bilginin üstünde yükseldi, ama bunun bedeli hiç hesaplanmadı. Mazzucato\'ya göre sorun kuralların çokluğu değil, sermayeye konan koşulların azlığı.','Önerisi: pazarı kamu yararına yönlendirmek, kamu yatırımını koşula bağlayıp riski de kazancı da paylaşmak, yapay zekâ gelirlerinden yaratıcı emeğe pay ayırmak.']},
 {id:'rastgele',yer:'Arka raftaki kitap',ad:'Effects of Mass Consciousness: Changes in Random Data during Global Events',kim:'Roger Nelson ve Peter Bancel, EXPLORE, 7(6), 373-383, 2011',url:'https://doi.org/10.1016/j.explore.2011.08.003',
  ozet:['Dünyaya yayılmış cihazlar durmadan rastgele sayı üretiyor. Soru şu: milyonlarca insan aynı olaya baktığında sayılar rastgelelikten sapar mı?','Yazarlar 13 yılda 300\'den fazla olay için yaptıkları testlerde küçük bir sapma bulduklarını, bunda bilincin payı olabileceğini söylüyor.'],
  not:'Bu tartışmalı bir çalışma. Eleştirenler olayların ve verinin nasıl seçildiğini, sonucun nasıl yorumlandığını sorguluyor. Yöntemi okurken buna dikkat et.'}];
export const kaynak=id=>KAYNAK.find(k=>k.id===id);
