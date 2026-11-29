/* SM Games · Football Chess · roster + parametric SVG portraits. Exposes window.SMChessSkins
   Every player is a data row (skin tone, hair, beard, eyes, extras) → edit the table to tune a likeness. */
(()=>{
'use strict';
const S={s1:'#f6d5b8',s2:'#e7b88f',s3:'#cf9a6b',s4:'#a8744a',s5:'#7b4b2b',s6:'#5a3521'};
// id:[ru,en,es, skin, hair colour, hair style, beard(0 none 1 stubble 2 short 3 full 4 moustache 5 goatee), beard colour, eyes, extras]
const R=(ru,en,es,sk,hc,hs,bd,bc,ey,x)=>({n:{ru,en,es},sk:S[sk],hc,hs,bd,bc:bc||hc,ey,x:x||[]});
const DB={
 modric:R('Модрич','Modrić','Modrić','s1','#9a7a50','mop',0,0,'#6f93bb'),
 messi:R('Месси','Messi','Messi','s2','#4a3222','side',3,'#6a4a2e','#6b4a2a'),
 ronaldo:R('Роналду','Cristiano Ronaldo','Cristiano Ronaldo','s2','#241a14','slick',1,'#3a2c22','#4a3220',['brows']),
 mbappe:R('Мбаппе','Mbappé','Mbappé','s5','#15110f','fade',1,'#2a1f18','#3a2a1f'),
 salah:R('Салах','Salah','Salah','s3','#1a1410','curly',2,'#2a1f18','#4a3220'),
 rodri:R('Родри','Rodri','Rodri','s2','#2a2018','short',1,'#3a2c22','#4a3220'),
 kane:R('Кейн','Kane','Kane','s1','#a58655','short',1,'#a98a60','#7aa0c8'),
 lewy:R('Левандовский','Lewandowski','Lewandowski','s1','#6a5238','side',1,'#7a6244','#7a9ab8'),
 neuer:R('Нойер','Neuer','Neuer','s1','#6b5a42','short',2,'#6b5a42','#8aaad0'),
 neymar:R('Неймар','Neymar','Neymar','s3','#d2b172','fade',5,'#2a1f18','#4a3220',['earring']),
 vini:R('Винисиус','Vinícius Jr.','Vinícius Jr.','s5','#15110f','braids',5,'#2a1f18','#3a2a1f',['teeth']),
 yamal:R('Ямаль','Yamal','Yamal','s4','#15110f','curly',0,0,'#3a2a1f'),
 haaland:R('Холланд','Haaland','Haaland','s1','#dcbc6c','bun',0,0,'#7aa0c8'),
 dembele:R('Дембеле','Dembélé','Dembélé','s4','#15110f','fade',2,'#1f1812','#3a2a1f'),
 kvara:R('Кварацхелия','Kvaratskhelia','Kvaratskhelia','s2','#2a1c14','curly',2,'#3a2a20','#4a3220'),
 jalvarez:R('Х. Альварес','J. Álvarez','J. Álvarez','s2','#2a2018','short',1,'#3a2c22','#4a3220'),
 olise:R('Олисе','Olise','Olise','s4','#15110f','fade',1,'#2a1f18','#3a2a1f'),
 bellingham:R('Беллингем','Bellingham','Bellingham','s3','#1f1712','buzz',1,'#2a1f18','#4a3220'),
 gyokeres:R('Дьёкереш','Gyökeres','Gyökeres','s1','#3a2a1f','short',3,'#3a2a1f','#6a8a9a'),
 sorloth:R('Сёрлот','Sørloth','Sørloth','s1','#cdb07a','short',2,'#b99b62','#7aa0c8'),
 vandijk:R('Ван Дейк','Van Dijk','Van Dijk','s2','#3a2a1f','short',3,'#3a2a1f','#4a3220'),
 osimhen:R('Осимхен','Osimhen','Osimhen','s6','#15110f','buzz',1,'#1f1812','#2f2018',['band']),
 mthuram:R('М. Тюрам','M. Thuram','M. Thuram','s5','#15110f','buzz',2,'#15110f','#3a2a1f'),
 sesko:R('Шешко','Šeško','Šeško','s1','#8d6d47','short',1,'#8d6d47','#7a9ab8'),
 mateta:R('Матета','Mateta','Mateta','s5','#15110f','buzz',2,'#15110f','#3a2a1f'),
 lukaku:R('Лукаку','Lukaku','Lukaku','s5','#15110f','buzz',2,'#15110f','#3a2a1f'),
 cubarsi:R('Кубарси','Cubarsí','Cubarsí','s3','#15110f','curly',0,0,'#3a2a1f'),
 doue:R('Дуэ','Doué','Doué','s5','#15110f','braids',0,0,'#3a2a1f'),
 saka:R('Сака','Saka','Saka','s5','#15110f','afro',1,'#1f1812','#3a2a1f'),
 raphinha:R('Рафинья','Raphinha','Raphinha','s4','#2a1c14','short',2,'#2a1c14','#3a2a1f',['tips']),
 gordon:R('Э. Гордон','A. Gordon','A. Gordon','s1','#15110f','side',0,0,'#4a3220'),
 pneto:R('П. Нету','P. Neto','P. Neto','s3','#15110f','slick',1,'#2a1f18','#3a2a1f'),
 barcola:R('Баркола','Barcola','Barcola','s5','#15110f','fade',0,0,'#3a2a1f'),
 musiala:R('Мусиала','Musiala','Musiala','s3','#2a1c14','mop',0,0,'#4a3220'),
 cherki:R('Шерки','Cherki','Cherki','s3','#15110f','curly',1,'#2a1f18','#3a2a1f'),
 doku:R('Доку','Doku','Doku','s5','#15110f','buzz',0,0,'#3a2a1f'),
 estevao:R('Эстеван','Estêvão','Estêvão','s4','#15110f','curly',0,0,'#3a2a1f'),
 kudus:R('М. Кудус','M. Kudus','M. Kudus','s5','#15110f','fade',0,0,'#3a2a1f'),
 zaire:R('Заир-Эмери','Zaïre-Emery','Zaïre-Emery','s4','#15110f','short',0,0,'#3a2a1f'),
 endrick:R('Эндрик','Endrick','Endrick','s4','#15110f','buzz',0,0,'#3a2a1f'),
 karl:R('Л. Карль','L. Karl','L. Karl','s1','#9a7a52','side',0,0,'#7aa0c8'),
 bouaddi:R('Буадди','Bouaddi','Bouaddi','s3','#15110f','short',0,0,'#3a2a1f'),
 mbaye:R('И. Мбайе','I. Mbaye','I. Mbaye','s5','#15110f','buzz',0,0,'#3a2a1f'),
 abdelkarim:R('Абделькарим','Abdelkarim','Abdelkarim','s3','#15110f','short',0,0,'#3a2a1f'),
 mora:R('Х. Мора','H. Mora','H. Mora','s2','#2a1c14','side',0,0,'#4a3220')
};
const LISTS={
 king:['modric','messi','ronaldo','mbappe','salah','rodri','kane','lewy','neuer','neymar'],
 queen:['mbappe','vini','kane','yamal','haaland','dembele','kvara','jalvarez','olise','bellingham'],
 rook:['haaland','gyokeres','sorloth','vandijk','osimhen','mthuram','sesko','mateta','lukaku','cubarsi'],
 bishop:['doue','dembele','yamal','saka','raphinha','vini','gordon','pneto','kvara','barcola'],
 knight:['yamal','musiala','vini','kvara','cherki','doue','doku','olise','estevao','kudus'],
 pawn:['yamal','cubarsi','estevao','zaire','endrick','karl','bouaddi','mbaye','abdelkarim','mora']};
const TYPES=['king','queen','rook','bishop','knight','pawn'];
const DEFAULTS={king:'modric',queen:'mbappe',rook:'haaland',bishop:'doue',knight:'musiala',pawn:'cubarsi'};
// legends (coaches / opponents). kit = bust colours
const LEG={
 ronaldo9:{...R('Роналдо Зубастик','Ronaldo "Il Fenomeno"','Ronaldo «El Fenómeno»','s3','#15110f','tri',0,0,'#3a2a1f',['teeth','buck','brows']),kit:['#facc15','#15803d']},
 ronaldinho:{...R('Роналдиньо','Ronaldinho','Ronaldinho','s5','#15110f','long',1,'#1f1812','#2f2018',['teeth','band']),kit:['#a50044','#004d98']},
 arshavin:{...R('Аршавин','Arshavin','Arshavin','s1','#9a7a50','side',1,'#a98a60','#8aaad0'),kit:['#38bdf8','#1d4ed8']},
 yashin:{...R('Яшин','Yashin','Yashin','s1','#2a2018','side',0,0,'#5a4a3a',['cap','brows']),kit:['#111827','#e5e7eb']},
 maradona:{...R('Марадона','Maradona','Maradona','s3','#1f1712','mop',2,'#2a1f18','#4a3220',['earring']),kit:['#7dd3fc','#f8fafc']},
 kempes:{...R('Кемпес','Kempes','Kempes','s2','#2a1c14','long',4,'#2a1c14','#3a2a1f'),kit:['#7dd3fc','#f8fafc']},
 cr7:{...R('Криштиану Роналду','Cristiano Ronaldo','Cristiano Ronaldo','s2','#241a14','slick',1,'#3a2c22','#4a3220',['brows']),kit:['#b91c1c','#166534']},
 messiL:{...R('Месси','Messi','Messi','s2','#4a3222','side',3,'#6a4a2e','#6b4a2a'),kit:['#7dd3fc','#f8fafc']},
 zidane:{...R('Зидан','Zidane','Zidane','s3','#2a2018','bald',1,'#3a2c22','#4a3220',['brows']),kit:['#1d4ed8','#f8fafc']},
 cruyff:{...R('Кройф','Cruyff','Cruyff','s1','#9a7a52','mop',0,0,'#7a9ab8'),kit:['#f97316','#111827']}};
const LEGENDS=['ronaldo9','ronaldinho','arshavin','yashin','maradona','kempes','cr7','messiL','zidane','cruyff'];

const shade=(hex,d)=>{const n=parseInt(hex.slice(1),16),f=v=>Math.max(0,Math.min(255,v+d));return'#'+[(n>>16)&255,(n>>8)&255,n&255].map(v=>f(v).toString(16).padStart(2,'0')).join('')};
// ---- head (centred at 0,0, face ≈ 34×38) ----
function head(p){const sk=p.sk,dk=shade(sk,-34),hc=p.hc,x=p.x;let back='',front='';
 const fr=(d,o)=>`<path d="${d}" fill="${hc}"${o||''}/>`;
 switch(p.hs){
  case 'buzz':front=fr('M-17 -5Q-18 -22 0 -22Q18 -22 17 -5Q13 -13 0 -14Q-13 -13 -17 -5Z');break;
  case 'fade':front=fr('M-17 -5Q-19 -25 0 -25Q19 -25 17 -5Q13 -15 0 -16Q-13 -15 -17 -5Z');break;
  case 'short':front=fr('M-18 -3Q-20 -25 0 -25Q20 -25 18 -3Q14 -15 5 -16Q-6 -12 -18 -3Z');break;
  case 'side':front=fr('M-18 -3Q-21 -26 2 -25Q21 -23 18 -3Q15 -17 3 -15Q-9 -14 -18 -3Z');break;
  case 'slick':front=fr('M-17 -4Q-20 -30 5 -30Q22 -27 17 -4Q13 -17 0 -19Q-11 -18 -17 -4Z');break;
  case 'mop':back=fr('M-20 8Q-26 -28 0 -28Q26 -28 20 8Q19 -5 13 -11Q0 -6 -13 -11Q-19 -5 -20 8Z');break;
  case 'curly':front=`<g fill="${hc}"><circle cx="-14" cy="-13" r="7"/><circle cx="-6" cy="-20" r="8"/><circle cx="4" cy="-22" r="8"/><circle cx="13" cy="-17" r="7"/><circle cx="-18" cy="-4" r="5"/><circle cx="18" cy="-4" r="5"/><path d="M-17 -5Q0 -22 17 -5Q12 -13 0 -14Q-12 -13 -17 -5Z"/></g>`;break;
  case 'afro':back=`<circle cx="0" cy="-9" r="26" fill="${hc}"/>`;front=fr('M-16 -4Q0 -19 16 -4Q12 -12 0 -13Q-12 -12 -16 -4Z');break;
  case 'braids':front=fr('M-17 -5Q-18 -23 0 -23Q18 -23 17 -5Q13 -13 0 -14Q-13 -13 -17 -5Z')+`<g stroke="${hc}" stroke-width="3.4" stroke-linecap="round"><path d="M-12 -18v-8M-6 -21v-9M0 -22v-9M6 -21v-9M12 -18v-8"/></g>`;break;
  case 'long':back=fr('M-20 -4Q-28 24 -19 38L19 38Q28 24 20 -4Q20 -26 0 -26Q-20 -26 -20 -4Z');front=fr('M-18 -3Q-20 -24 0 -24Q20 -24 18 -3Q12 -14 0 -15Q-12 -14 -18 -3Z');break;
  case 'bun':back=`<circle cx="0" cy="-30" r="8" fill="${hc}"/><path d="M-19 -2Q-24 20 -16 30L-14 -2Z M19 -2Q24 20 16 30L14 -2Z" fill="${hc}"/>`;front=fr('M-17 -4Q-20 -28 0 -27Q20 -28 17 -4Q13 -16 0 -17Q-13 -16 -17 -4Z');break;
  case 'tri':front=`<path d="M-17 -6Q-18 -21 0 -21Q18 -21 17 -6Q10 -13 0 -13Q-10 -13 -17 -6Z" fill="${hc}" opacity=".28"/><path d="M-5 -19L5 -19L0 -10Z" fill="${hc}"/>`;break;
  case 'bald':front=`<path d="M-17 -6Q-18 -21 0 -21Q18 -21 17 -6Q10 -12 0 -12Q-10 -12 -17 -6Z" fill="${hc}" opacity=".18"/>`;break}
 if(x.includes('tips'))front+=`<path d="M-8 -22l3 -5 3 5zM2 -23l3 -5 3 5z" fill="#d9c27a"/>`;
 const eyes=`<ellipse cx="-6.8" cy="-2" rx="3.7" ry="2.7" fill="#fff"/><ellipse cx="6.8" cy="-2" rx="3.7" ry="2.7" fill="#fff"/><circle cx="-6.6" cy="-2" r="2.1" fill="${p.ey}"/><circle cx="7" cy="-2" r="2.1" fill="${p.ey}"/><circle cx="-6.6" cy="-2" r="1" fill="#111"/><circle cx="7" cy="-2" r="1" fill="#111"/>`;
 const bw=x.includes('brows')?3:2.1;
 const brows=`<path d="M-11 -7Q-7 -9.5 -3 -7.5M3 -7.5Q7 -9.5 11 -7" fill="none" stroke="${p.hs==='bald'||p.hs==='tri'?shade(hc,0):hc}" stroke-width="${bw}" stroke-linecap="round"/>`;
 const nose=`<path d="M0 0L-2.4 6.5Q0 8.2 2.4 6.5" fill="none" stroke="${dk}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`;
 const lip=p.bd>=2?'#8a4a40':'#9a4a3e';
 let mouth=`<path d="M-5 12Q0 15.5 5 12" fill="none" stroke="${lip}" stroke-width="1.8" stroke-linecap="round"/>`;
 if(x.includes('teeth')){mouth=`<path d="M-7 11Q0 20 7 11Z" fill="#fff" stroke="${lip}" stroke-width="1.2" stroke-linejoin="round"/>`;if(x.includes('buck'))mouth=`<path d="M-7 11Q0 16 7 11Z" fill="${lip}"/><rect x="-3.6" y="11" width="3.3" height="6" rx="1" fill="#fff" stroke="#b9b9b9" stroke-width=".6"/><rect x=".3" y="11" width="3.3" height="6" rx="1" fill="#fff" stroke="#b9b9b9" stroke-width=".6"/>`}
 let beard='';const bc=p.bc;
 if(p.bd===1)beard=`<path d="M-15 3Q-16 23 0 23Q16 23 15 3Q11 14 0 14Q-11 14 -15 3Z" fill="${bc}" opacity=".38"/>`;
 if(p.bd===2)beard=`<path d="M-16 1Q-18 26 0 26Q18 26 16 1Q12 12 6 12L-6 12Q-12 12 -16 1Z" fill="${bc}" opacity=".92"/>`;
 if(p.bd===3)beard=`<path d="M-17 -2Q-21 30 0 31Q21 30 17 -2Q12 8 7 9L-7 9Q-12 8 -17 -2Z" fill="${bc}"/>`;
 if(p.bd===4)beard=`<path d="M-9 9Q0 4.5 9 9Q5 12.5 0 10.5Q-5 12.5 -9 9Z" fill="${bc}"/>`;
 if(p.bd===5)beard=`<path d="M-9 9Q0 4.5 9 9Q5 12.5 0 10.5Q-5 12.5 -9 9Z" fill="${bc}"/><path d="M-4.5 16Q0 24 4.5 16Z" fill="${bc}"/>`;
 let extra='';
 if(x.includes('band'))extra+=`<rect x="-18" y="-13" width="36" height="5" rx="2" fill="#f8fafc" stroke="#94a3b8" stroke-width=".7"/>`;
 if(x.includes('cap'))extra+=`<path d="M-19 -9Q-20 -29 0 -29Q20 -29 19 -9Z" fill="#161616"/><path d="M-19 -9L19 -9L24 -6L-19 -6Z" fill="#0b0b0b"/>`;
 if(x.includes('earring'))extra+=`<circle cx="18.5" cy="6" r="2" fill="#facc15" stroke="#a16207" stroke-width=".6"/>`;
 return`${back}<circle cx="-17.5" cy="3" r="4.2" fill="${sk}"/><circle cx="17.5" cy="3" r="4.2" fill="${sk}"/><ellipse cx="0" cy="1" rx="17" ry="19.5" fill="${sk}"/><path d="M-16 8Q0 30 16 8Q10 22 0 22Q-10 22 -16 8Z" fill="${dk}" opacity=".16"/>${eyes}${brows}${nose}${beard}${mouth}${front}${extra}`}
const pl=id=>DB[id]||LEG[id];
/** face thumbnail */
function face(id,size){const p=pl(id);return`<svg viewBox="-30 -34 60 70" width="${size||40}" height="${(size||40)*70/60}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g>${head(p)}</g></svg>`}
/** coach portrait: head + shoulders in kit colours */
function bust(id,size){const p=pl(id),k=p.kit||['#334155','#e2e8f0'];return`<svg viewBox="-34 -36 68 82" width="${size||80}" height="${(size||80)*82/68}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M-30 46Q-30 24 -12 21L12 21Q30 24 30 46Z" fill="${k[0]}"/><path d="M-12 21L0 33 12 21Z" fill="${k[1]}"/><rect x="-6" y="14" width="12" height="9" fill="${p.sk}"/>${head(p)}</svg>`}
// ---- pieces ----
const KITS=[{sh:'#f1f5f9',tr:'#1e293b',sd:'#cbd5e1',sk:'#e2e8f0',ol:'#0f172a',g:'#f8fafc'},{sh:'#1f2937',tr:'#f59e0b',sd:'#111827',sk:'#111827',ol:'#e2e8f0',g:'#0b1220'}];
function limb(x1,y1,x2,y2,w,c){return`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`}
const ball=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#111" stroke-width="1.3"/><path d="M${x} ${y-r*.45}l${r*.4} ${r*.3}-${r*.15} ${r*.5}h-${r*.5}l-${r*.15}-${r*.5}z" fill="#111"/>`;
function piece(type,id,side){const p=pl(id),k=KITS[side?1:0],gold='#fbbf24',H=(x,y,sc,rot)=>`<g transform="translate(${x} ${y}) rotate(${rot||0}) scale(${sc})">${head(p)}</g>`;
 const skin=p.sk,shirt=k.sh,trim=k.tr,short=k.sd,sock=k.sk,ol=k.ol;let g='',ped='';
 const base=(w,c)=>`<ellipse cx="50" cy="111" rx="${w}" ry="6" fill="${c||'#0b1220'}" opacity=".55"/><ellipse cx="50" cy="109" rx="${w-2}" ry="5" fill="${trim}" stroke="${ol}" stroke-width="1.2"/>`;
 const kitTop=(x,y,w,h,r)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r||5}" fill="${shirt}" stroke="${ol}" stroke-width="1.4"/>`;
 switch(type){
 case'king':ped=base(30);
  g=limb(40,96,38,108,8,sock)+limb(60,96,62,108,8,sock)+`<rect x="34" y="80" width="32" height="18" rx="4" fill="${short}" stroke="${ol}" stroke-width="1.3"/>`+kitTop(36,52,28,32,6)+
   limb(36,58,24,76,7,skin)+`<rect x="22" y="64" width="6" height="9" rx="2" fill="${gold}" stroke="#92400e" stroke-width=".9" transform="rotate(25 25 68)"/>`+limb(64,58,76,36,7,skin)+ball(77,29,6)+
   `<rect x="44" y="45" width="12" height="9" fill="${skin}"/>`+H(50,32,.92)+`<path d="M34 12L38 2 44 9 50 0 56 9 62 2 66 12Z" fill="${gold}" stroke="#92400e" stroke-width="1.3" stroke-linejoin="round"/><circle cx="50" cy="1" r="2" fill="#ef4444"/>`+
   `<path d="M47 64h6M50 61v6" stroke="${trim}" stroke-width="2" stroke-linecap="round"/>`;
  ped+=`<path d="M50 104v-5M47.5 101.5h5" stroke="${gold}" stroke-width="2"/>`;break;
 case'queen':ped=base(28);
  g=`<g transform="rotate(-22 50 80)">`+limb(44,96,34,108,8,sock)+limb(56,92,74,98,8,sock)+`<rect x="34" y="78" width="32" height="18" rx="4" fill="${short}" stroke="${ol}" stroke-width="1.3"/>`+kitTop(36,50,28,32,6)+
   limb(38,56,20,44,7,skin)+limb(62,56,80,44,7,skin)+`<rect x="44" y="44" width="12" height="8" fill="${skin}"/>`+H(50,31,.92)+`<path d="M50 62l2.4 5 5.4.6-4 3.7 1.1 5.3-4.9-2.7-4.9 2.7 1.1-5.3-4-3.7 5.4-.6z" fill="${gold}" stroke="#92400e" stroke-width=".8"/></g>`+
   ball(16,24,6)+`<path d="M8 12L12 4 18 10 24 2 30 10 36 4 40 12Z" fill="${gold}" stroke="#92400e" stroke-width="1.2" transform="translate(30 -4)"/><path d="M82 8l2.2 4.6 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5-3.7-3.4 5-.6z" fill="${gold}" stroke="#92400e" stroke-width=".8"/>`;
  ped+=`<path d="M40 104l3-5 3 4 4-6 4 6 3-4 3 5z" fill="${gold}" stroke="#92400e" stroke-width=".8"/>`;break;
 case'rook':ped=`<rect x="22" y="94" width="56" height="16" rx="2" fill="#64748b" stroke="${ol}" stroke-width="1.4"/><path d="M22 94h8v-5h6v5h8v-5h6v5h8v-5h6v5h8v-5h6v5" fill="#64748b" stroke="${ol}" stroke-width="1.2"/><path d="M22 102h56M36 94v8M50 102v8M64 94v8" stroke="${ol}" stroke-width=".9" opacity=".7"/>`;
  g=limb(40,90,36,96,9,sock)+limb(60,90,64,96,9,sock)+`<rect x="30" y="76" width="40" height="18" rx="4" fill="${short}" stroke="${ol}" stroke-width="1.3"/>`+kitTop(28,48,44,32,7)+
   limb(32,54,44,66,8,skin)+limb(68,54,56,66,8,skin)+limb(44,66,64,60,8,skin)+limb(56,66,36,60,8,skin)+`<rect x="43" y="41" width="14" height="9" fill="${skin}"/>`+H(50,29,.95)+`<path d="M34 54h32" stroke="${trim}" stroke-width="3"/>`;break;
 case'bishop':ped=base(28);
  g=`<g transform="rotate(-10 50 80)">`+limb(42,96,40,108,8,sock)+limb(58,94,80,86,8,sock)+`<rect x="34" y="78" width="32" height="18" rx="4" fill="${short}" stroke="${ol}" stroke-width="1.3"/>`+kitTop(36,50,28,32,6)+`<path d="M36 52L64 80" stroke="${trim}" stroke-width="6" stroke-linecap="round" opacity=".9"/>`+
   limb(38,56,22,70,7,skin)+limb(62,56,80,44,7,skin)+`<rect x="44" y="44" width="12" height="8" fill="${skin}"/>`+H(50,31,.92,6)+`</g>`+ball(88,70,6)+`<path d="M82 76L96 60M70 82L84 70" stroke="#e2e8f0" stroke-width="1.4" stroke-dasharray="3 3" opacity=".9"/><path d="M92 58l7-1-3 7z" fill="#e2e8f0"/>`;
  ped+=`<path d="M40 104l10-5 10 5" fill="none" stroke="${gold}" stroke-width="2"/>`;break;
 case'knight':ped=base(26);
  g=`<g transform="rotate(-8 50 80)">`+limb(42,92,36,108,8,sock)+limb(58,90,76,80,8,sock)+limb(76,80,80,92,8,sock)+`<rect x="34" y="76" width="32" height="18" rx="4" fill="${short}" stroke="${ol}" stroke-width="1.3"/>`+kitTop(36,48,28,32,6)+
   limb(36,54,20,48,7,skin)+limb(64,54,82,60,7,skin)+`<rect x="44" y="42" width="12" height="8" fill="${skin}"/>`+H(48,30,.92,-10)+`</g>`+ball(78,98,6)+`<path d="M20 20Q30 8 44 8" fill="none" stroke="#e2e8f0" stroke-width="1.6" stroke-dasharray="3 3"/>`;
  ped+=`<path d="M42 104Q42 98 50 98Q58 98 58 104" fill="none" stroke="${gold}" stroke-width="2.4"/>`;break;
 default:ped=base(20); // pawn: small compact figure
  g=limb(44,100,43,108,7,sock)+limb(56,100,57,108,7,sock)+`<rect x="39" y="88" width="22" height="14" rx="3" fill="${short}" stroke="${ol}" stroke-width="1.2"/>`+kitTop(40,66,20,26,5)+limb(41,71,35,86,6,skin)+limb(59,71,65,86,6,skin)+`<rect x="45" y="62" width="10" height="6" fill="${skin}"/>`+H(50,50,.78)+ball(68,106,5);
  ped+=`<circle cx="50" cy="109" r="2.2" fill="${gold}"/>`}
 return`<svg viewBox="0 -9 100 129" xmlns="http://www.w3.org/2000/svg" class="ch-pc" aria-hidden="true">${ped}${g}</svg>`}
const name=(id,lang)=>{const p=pl(id);return p.n[lang]||p.n.en};
window.SMChessSkins={DB,LISTS,TYPES,DEFAULTS,LEG,LEGENDS,face,bust,piece,name,shade};
})();
