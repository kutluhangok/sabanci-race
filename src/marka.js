// Sureal işareti: yemekhane kubbesinin kestiği güneş ve dört göl yansıması (docs/marka.md)
export const KUBBE='M20 137a108 108 0 0 1 216 0H196V132H184V124L141.5 101.5L138 99.5L130.3 99L128 89L125.7 99L118 99.5L114.5 101.5L72 124V132H60V137Z';
export const CIZGI=[[24,153,208,14],[46,177,164,12],[74,198,108,10],[102,217,52,8]];
/** işaret ve yazı; aynı sayfada iki kez kullanılırsa degrade adı ayrı olmalı */
export const logo=id=>`<svg viewBox="16 25 224 208" aria-hidden="true"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="29" x2="0" y2="230"><stop offset="0" stop-color="#FFF4DF"/><stop offset=".46" stop-color="#FFD3A0"/><stop offset="1" stop-color="#D97969"/></linearGradient></defs><g fill="url(#${id})"><path d="${KUBBE}"/>${CIZGI.map(([x,y,w,h])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h/2}"/>`).join('')}</g></svg>sureal`;
