// Kişi bayrakları ve duruş numaraları. Hiçbir dosyayı içe aktarmaz: people.js, hero.js ve anim.js birbirini çağırır
export const FL={SHORT:2,LONG:4,CAP:8,GLASS:16,HOOD:32,CUP:64,BAG:128,SKIRT:256,PHONES:512,PACK:1024,BUN:2048,PUFF:4096,SLEEVE:8192,PRINT:16384,STRIPE:32768,CHAIN:65536,CAN:1<<17,SAND:1<<18,PIZZA:1<<19,SIMIT:1<<20,BURGER:1<<21,PAD:1<<22,BAGP:1<<23};
export const A={IDLE:0,DRINK:1,SIT:2,SITCUP:3,BOUNCE:4,HANDS:5,SWAY:6,DJ:7,PHONE:8,RUN:9,DANGLE:10,SERVE:11,CROSS:12,WALK:13,WAVE:14,JUMP:15,PLAY:16,DANCE:17,HIPHOP:18,STANCE:19,THROW:20,PAINT:21,LIE:22,RIDE:23,GROUND:24,SELFIE:25,BENCH:26,SQUAT:27,SUT:29,SUR:30,SAV:31,LEAN:32,BISIKLET:33,KAYKAY:34,ITIS:35}; // people.js'te 26-28 sohbet, irkilme gibi iç duruşlardır: 26 ve 27 yalnız oyuncuda (spor-durus.js) halterdir. 0-31 doldu, yeni duruş 32'den devam eder
/** 31'den büyük her duruşun en yakın eski karşılığı: {[A.YENI]:A.SIT}. Yeni duruşu tanımayan eski sürümde ve uzaktan çizilen sade modelde (people.js) bu görünür */
export const YEDEK={[A.LEAN]:A.CROSS,[A.BISIKLET]:A.RIDE,[A.KAYKAY]:A.IDLE,[A.ITIS]:A.IDLE};
export const yedek=an=>an<32?an:YEDEK[an]??A.IDLE;
