// Arka plan işçisi: gök dosyasını oyunu durdurmadan açar
import {gokHazirla} from './gok.js';
onmessage=async({data})=>{try{const r=await gokHazirla(data);postMessage({no:data.no,r},[r.d.buffer,r.e.buffer])}catch(x){postMessage({no:data.no,hata:String(x?.message||x)})}};
