/* SM Games · Football Chess UI (setup, skins, board, bot/coach/PvP/online). Needs chess_engine.js + chess_skins.js */
(()=>{
'use strict';
const E=window.SMChessEngine,K=window.SMChessSkins,Cc=window.smAchCore;if(!E||!K||!Cc||typeof app==="undefined")return;
const {esc}=Cc,$=i=>document.getElementById(i),lang=()=>Cc.lang();
const SKEY='smgames_chess_skins_v1';
const CT={
ru:{title:'Футбольные шахматы',tabGame:'Игра',tabSkins:'Состав / Скины',vsBot:'Против бота',pvp:'Играть вдвоём',coach:'Тренировка с тренером',elo:'Рейтинг бота (ELO)',pickOpp:'Выбери соперника',pickCoach:'Выбери тренера',start:'Начать матч',back:'Назад',white:'Белые',black:'Чёрные',turn:'Ход',thinking:'думает…',check:'Шах!',mate:'Мат!',stalemate:'Пат — ничья',fifty:'Ничья: правило 50 ходов',repetition:'Ничья: троекратное повторение',insufficient:'Ничья: недостаточно материала',youWin:'Победа!',youLose:'Поражение',wins:'побеждают',resign:'Сдаться',newGame:'Новая партия',flip:'Перевернуть доску',autoFlip:'Автоповорот доски',hint:'Подсказка тренера',anyway:'Всё равно ходить',cancel:'Отмена',promo:'Превращение пешки',moves:'Ходы',skinsTitle:'Выбери футболиста для каждой фигуры',skinHint:'Один футболист — одна фигура: повторы запрещены.',already:'Уже выбран: {t}',reset:'По умолчанию',blunders:'Зевков за партию',hintLine:'Лучший ход — {m}.',warnLine:'Стой! Этот ход теряет материал. Сильнее — {m}.',coachTip:'Тренер: подсказки и защита от зевков',online:'Онлайн-матч',oppLeft:'Соперник вышел',youAre:'Ты играешь за',draw:'Ничья',pieces:{king:'Король',queen:'Ферзь',rook:'Ладья',bishop:'Слон',knight:'Конь',pawn:'Пешка'},ptsTip:'Ходи фигурой — подсветятся клетки: точки — ходы, красные кольца — взятие.'},
en:{title:'Football Chess',tabGame:'Game',tabSkins:'Line-up / Skins',vsBot:'Vs bot',pvp:'Two players',coach:'Coach training',elo:'Bot rating (ELO)',pickOpp:'Choose your opponent',pickCoach:'Choose your coach',start:'Kick off',back:'Back',white:'White',black:'Black',turn:'Turn',thinking:'thinking…',check:'Check!',mate:'Checkmate!',stalemate:'Stalemate — draw',fifty:'Draw: 50-move rule',repetition:'Draw: threefold repetition',insufficient:'Draw: insufficient material',youWin:'Victory!',youLose:'Defeat',wins:'win',resign:'Resign',newGame:'New game',flip:'Flip board',autoFlip:'Auto-flip board',hint:'Coach hint',anyway:'Move anyway',cancel:'Cancel',promo:'Pawn promotion',moves:'Moves',skinsTitle:'Pick a footballer for each piece',skinHint:'One footballer — one piece type: no repeats.',already:'Already used: {t}',reset:'Defaults',blunders:'Blunders this game',hintLine:'Best move: {m}.',warnLine:'Stop! This move loses material. Stronger: {m}.',coachTip:'Coach: hints and blunder warnings',online:'Online match',oppLeft:'Opponent left',youAre:'You play',draw:'Draw',pieces:{king:'King',queen:'Queen',rook:'Rook',bishop:'Bishop',knight:'Knight',pawn:'Pawn'},ptsTip:'Tap a piece: dots are moves, red rings are captures.'},
es:{title:'Ajedrez de fútbol',tabGame:'Partida',tabSkins:'Alineación / Aspectos',vsBot:'Contra bot',pvp:'Dos jugadores',coach:'Entrenamiento con técnico',elo:'Nivel del bot (ELO)',pickOpp:'Elige a tu rival',pickCoach:'Elige a tu entrenador',start:'Saque inicial',back:'Atrás',white:'Blancas',black:'Negras',turn:'Turno',thinking:'pensando…',check:'¡Jaque!',mate:'¡Jaque mate!',stalemate:'Tablas por ahogado',fifty:'Tablas: regla de 50 jugadas',repetition:'Tablas: triple repetición',insufficient:'Tablas: material insuficiente',youWin:'¡Victoria!',youLose:'Derrota',wins:'ganan',resign:'Rendirse',newGame:'Nueva partida',flip:'Girar tablero',autoFlip:'Giro automático',hint:'Pista del técnico',anyway:'Mover igualmente',cancel:'Cancelar',promo:'Coronación',moves:'Jugadas',skinsTitle:'Elige un futbolista para cada pieza',skinHint:'Un futbolista, un tipo de pieza: sin repetir.',already:'Ya elegido: {t}',reset:'Por defecto',blunders:'Errores en la partida',hintLine:'Mejor jugada: {m}.',warnLine:'¡Alto! Esta jugada pierde material. Mejor: {m}.',coachTip:'Técnico: pistas y avisos de errores',online:'Partida online',oppLeft:'El rival se fue',youAre:'Juegas con',draw:'Tablas',pieces:{king:'Rey',queen:'Dama',rook:'Torre',bishop:'Alfil',knight:'Caballo',pawn:'Peón'},ptsTip:'Toca una pieza: puntos = jugadas, aros rojos = capturas.'}};
const t=k=>(CT[lang()]||CT.ru)[k]??CT.ru[k]??k;
// legend lines: [hi, good, bad, check, win, lose, encourage]
const LL={
ronaldo9:{ru:['Ну что, сыграем? Я забиваю — ты думаешь!','Ого, настоящий гол! Красиво!','Эх, отдал фигуру. Береги её!','Шах! Ворота открыты!','Победа! Улыбаюсь во все зубы!','Бывает. В следующий раз забьём вместе!','Не сдавайся, чемпион! Мяч у тебя!'],en:['Shall we play? I score, you think!','Wow, what a goal! Beautiful!','Oops, you gave a piece away. Protect it!','Check! The goal is open!','Victory! Smiling with all my teeth!','Happens. Next time we score together!','Never give up, champ! The ball is yours!'],es:['¿Jugamos? ¡Yo marco, tú piensas!','¡Qué golazo! ¡Precioso!','Uy, regalaste una pieza. ¡Cuídala!','¡Jaque! ¡Portería abierta!','¡Victoria! ¡Sonrío con todos mis dientes!','Pasa. ¡La próxima marcamos juntos!','¡No te rindas, campeón! ¡El balón es tuyo!']},
ronaldinho:{ru:['Улыбнись! Это же просто игра!','Вот это финт! Мне нравится!','Ой, фигурка пропала. Ничего, весело же!','Шах! Танцуем самбу!','Выиграл — но давай ещё, друг!','Ты был великолепен. Футбол — это радость!','Держись, играй с улыбкой!'],en:["Smile! It's just a game!",'What a move! I love it!',"Oops, a piece is gone. Never mind, it's fun!","Check! Let's dance samba!","I won — but let's go again, friend!",'You were great. Football is joy!','Hang in there, play with a smile!'],es:['¡Sonríe! ¡Es solo un juego!','¡Qué jugada! ¡Me encanta!','Ay, se fue una pieza. ¡Qué más da, es divertido!','¡Jaque! ¡A bailar samba!','Gané, ¡pero juguemos otra, amigo!','Estuviste genial. ¡El fútbol es alegría!','¡Aguanta, juega con una sonrisa!']},
arshavin:{ru:['Начинаем. Играем без суеты.','Хороший ход. Уважаю.','Фигуру потерял — внимательнее!','Шах. Простая математика.','Победа за мной. Чётко и по делу.','Достойно сыграл. Разбери ошибки.','Спокойно, думай на два хода вперёд.'],en:["Let's begin. No rush.",'Good move. Respect.','You lost a piece — be careful!','Check. Simple maths.','Victory is mine. Clean and clear.','Well played. Analyse your mistakes.','Calm down, think two moves ahead.'],es:['Empecemos. Sin prisas.','Buen movimiento. Respeto.','Perdiste una pieza, ¡cuidado!','Jaque. Matemática simple.','La victoria es mía. Clara y limpia.','Jugaste bien. Analiza tus errores.','Tranquilo, piensa dos jugadas adelante.']},
yashin:{ru:['Ворота на замке. Попробуй пробить.','Хорошо сыграно. Почти как в девятку.','Пропустил! Вратарь так не делает.','Шах. Защищай своего короля!','Сухая победа. Ноль в мою пользу.','Мат поставили, но характер ты показал.','Держи оборону, ты справишься.'],en:['The goal is locked. Try to break it.','Well played. Almost a top-corner strike.',"You conceded! A keeper wouldn't.",'Check. Defend your king!','A clean-sheet win for me.','You got mated, but you showed character.','Hold the defence, you can do it.'],es:['La portería está cerrada. Intenta batirla.','Bien jugado. Casi un golazo a la escuadra.','¡Encajaste! Un portero no lo haría.','Jaque. ¡Defiende a tu rey!','Victoria con la portería a cero.','Te dieron mate, pero mostraste carácter.','Mantén la defensa, puedes.']},
maradona:{ru:['Ну что, парень, покажем магию?','Ха! Рука Бога одобряет!','Эй, куда фигуру отдал? Ай-ай!','Шах! Как гол англичанам!','Я выиграл! Вива Аргентина!','Ты сражался как лев. Браво!','Верь в себя, парень, сердце решает!'],en:['Well, kid, shall we show some magic?','Ha! The Hand of God approves!','Hey, why give a piece away? Tsk!','Check! Like a goal against England!','I won! Viva Argentina!','You fought like a lion. Bravo!','Believe in yourself, kid, the heart decides!'],es:['¿Y bien, pibe, mostramos magia?','¡Ja! ¡La Mano de Dios lo aprueba!','¿Eh, por qué regalás una pieza? ¡Ay!','¡Jaque! ¡Como un gol a los ingleses!','¡Gané! ¡Viva Argentina!','Peleaste como un león. ¡Bravo!','¡Creé en vos, pibe, el corazón decide!']},
kempes:{ru:['Матадор на поле. Начнём, амиго.','Отличный удар! Как в финале 78-го.','Фигура ушла — не расслабляйся.','Шах! Атакуем с флангов.','Победа! Кубок снова наш.','Не вешай нос, ещё сыграем.','Вперёд, не бойся атаковать!'],en:["The matador is on the pitch. Let's start, amigo.","Great strike! Like the '78 final.","A piece is gone — don't relax.",'Check! Attack from the flanks.','Victory! The cup is ours again.',"Chin up, we'll play again.","Run forward, don't fear attacking!"],es:['El matador está en la cancha. Empecemos, amigo.','¡Gran golpe! Como en la final del 78.','Se fue una pieza, no te relajes.','¡Jaque! Atacamos por las bandas.','¡Victoria! La copa es nuestra otra vez.','Arriba ese ánimo, jugaremos de nuevo.','¡Adelante, no temas atacar!']},
cr7:{ru:['Сиу! Готов проиграть лучшему?','Хороший ход. Но я лучше.','Потерял фигуру? Тренируйся больше!','Шах! Как головой с подачи!','Сиу! Победа, как всегда.','Ты хорошо бился. Работай — и догонишь.','Трудись каждый день — вот секрет!'],en:['Siuuu! Ready to lose to the best?',"Good move. But I'm better.",'Lost a piece? Train harder!','Check! Like a header from a cross!','Siuuu! Victory, as always.',"You fought well. Keep working and you'll catch up.","Work every day — that's the secret!"],es:['¡Siuuu! ¿Listo para perder contra el mejor?','Buen movimiento. Pero yo soy mejor.','¿Perdiste una pieza? ¡Entrena más!','¡Jaque! ¡Como un cabezazo de córner!','¡Siuuu! Victoria, como siempre.','Luchaste bien. Trabaja y me alcanzarás.','¡Trabaja cada día, ese es el secreto!']},
messiL:{ru:['Привет. Давай просто хорошо поиграем.','Красивый ход, мне нравится.','Фигура пропала… ничего, продолжаем.','Шах. Тихо и точно.','Выиграл. Спасибо за игру!','Ты молодец. Мы учимся командой.','Просто доверяй своей игре.'],en:["Hi. Let's just play well.",'Beautiful move, I like it.','A piece is gone… never mind, keep going.','Check. Quiet and precise.','I won. Thanks for the game!','Well done. We learn as a team.','Just trust your game.'],es:['Hola. Juguemos bien, nada más.','Linda jugada, me gusta.','Se fue una pieza… no pasa nada, seguimos.','Jaque. Tranquilo y preciso.','Gané. ¡Gracias por la partida!','Bien hecho. Aprendemos en equipo.','Confía en tu juego.']},
zidane:{ru:['Спокойно. Начинаем.','Классный ход. Элегантно.','Не горячись, фигура важна.','Шах. Без эмоций.','Победа. Главное — хладнокровие.','Достойная партия. Идём дальше.','Дыши ровно, думай ясно.'],en:["Calm. Let's begin.",'Great move. Elegant.',"Don't rush, the piece matters.",'Check. No emotions.','Victory. Composure is everything.','A worthy game. Moving on.','Breathe evenly, think clearly.'],es:['Calma. Empecemos.','Gran jugada. Elegante.','No te precipites, la pieza importa.','Jaque. Sin emociones.','Victoria. Lo principal es la sangre fría.','Una partida digna. Seguimos.','Respira hondo, piensa con claridad.']},
cruyff:{ru:['Футбол — это простота. Шахматы тоже. Играем.','Вот это пространство! Отлично.','Потерял фигуру — следи за позицией.','Шах! Пас и движение.','Победа — результат хорошего движения фигур.','Ничего, учись видеть всё поле.','Играй головой, а не только ногами.'],en:['Football is simple. So is chess. Let\'s play.',"Now that's space! Excellent.",'You lost a piece — watch the position.','Check! Pass and move.','Victory comes from good piece movement.','No worries, learn to see the whole pitch.','Play with your head, not just your feet.'],es:['El fútbol es simple. El ajedrez también. A jugar.','¡Eso es espacio! Excelente.','Perdiste una pieza, cuida la posición.','¡Jaque! Pase y movimiento.','La victoria viene del buen movimiento de piezas.','Tranquilo, aprende a ver todo el campo.','Juega con la cabeza, no solo con los pies.']}};
const LI={hi:0,good:1,bad:2,chk:3,win:4,lose:5,enc:6};
const say=k=>{if(!C||!C.legend||!LL[C.legend])return;const a=LL[C.legend][lang()]||LL[C.legend].en;C.said=a[LI[k]];const b=$('ch-say');if(b)b.textContent=C.said};
const ELOS=[100,250,500,750,1000,1250,1500,2000,2500];
const SYM=['','♙','♘','♗','♖','♕','♔'];
// ---- skins ----
function loadSkins(){let o={};try{o=JSON.parse(localStorage.getItem(SKEY))||{}}catch(e){}const out={},used=new Set();
 K.TYPES.forEach(ty=>{let id=o[ty];if(!K.LISTS[ty].includes(id)||used.has(id))id=null;if(id)out[ty]=id,used.add(id)});
 K.TYPES.forEach(ty=>{if(!out[ty]){const id=[K.DEFAULTS[ty],...K.LISTS[ty]].find(x=>!used.has(x));out[ty]=id;used.add(id)}});return out}
function saveSkins(s){try{localStorage.setItem(SKEY,JSON.stringify(s))}catch(e){}window.smSync&&window.smSync()}
const isCustom=s=>K.TYPES.some(ty=>s[ty]!==K.DEFAULTS[ty]);
// ---- state ----
let C=null,UI={tab:'game',mode:'bot',elo:1000,legend:'cr7',auto:true},SK=loadSkins(),busyT=0;
const TY=['','pawn','knight','bishop','rook','queen','king'];
const pname=n=>K.name(n,lang());
function stopThink(){clearTimeout(busyT);busyT=0}
// ---- setup screen ----
const chip=(on,fn,l,ttl)=>`<button ${ttl?`title="${esc(ttl)}" `:''}onclick="${fn}" class="px-3 py-1.5 rounded-xl text-[11px] font-bold border-2 ${on?'border-amber-500 bg-amber-500/10':'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800'}">${l}</button>`;
const card='bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4';
function usedBy(id,except){return K.TYPES.find(ty=>ty!==except&&SK[ty]===id)}
function setupDraw(){const el=$('ch-su');if(!el)return;
 let h=`<div class="flex gap-2">${chip(UI.tab==='game',"footballChess.tab('game')",esc(t('tabGame')))}${chip(UI.tab==='skins',"footballChess.tab('skins')",esc(t('tabSkins')))}</div>`;
 if(UI.tab==='game'){const needL=UI.mode!=='pvp';
  h+=`<div class="${card} space-y-3"><div class="flex flex-wrap gap-2">${[['bot','vsBot'],['pvp','pvp'],['coach','coach']].map(([m,k])=>chip(UI.mode===m,`footballChess.cfg('mode','${m}')`,esc(t(k)))).join('')}</div>
  ${UI.mode!=='pvp'?`<div class="text-xs font-bold opacity-70">${esc(t('elo'))}</div><div class="flex flex-wrap gap-1.5">${ELOS.map(e=>chip(UI.elo===e,`footballChess.cfg('elo',${e})`,e)).join('')}</div>`:`<label class="flex items-center gap-2 text-xs font-bold"><input type="checkbox" ${UI.auto?'checked':''} onchange="footballChess.cfg('auto',this.checked)"> ${esc(t('autoFlip'))}</label>`}
  ${needL?`<div class="text-xs font-bold opacity-70">${esc(t(UI.mode==='coach'?'pickCoach':'pickOpp'))}</div><div class="grid grid-cols-5 gap-2">${K.LEGENDS.map(id=>`<button title="${esc(pname(id))}" onclick="footballChess.cfg('legend','${id}')" class="rounded-xl p-1 text-center border-2 ${UI.legend===id?'border-amber-500 bg-amber-500/10':'border-slate-200 dark:border-slate-700'}">${K.bust(id,54)}<div class="text-[8px] font-bold leading-tight">${esc(pname(id))}</div></button>`).join('')}</div>`:''}
  ${UI.mode==='coach'?`<div class="text-[11px] text-emerald-500 font-bold">${esc(t('coachTip'))}</div>`:''}
  <button onclick="footballChess.start()" class="w-full sm:w-auto px-8 py-3 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-black text-sm">${esc(t('start'))}</button></div>
  <div class="${card}"><div class="grid grid-cols-6 gap-1">${K.TYPES.map(ty=>`<div class="text-center" title="${esc(t('pieces')[ty])}">${K.piece(ty,SK[ty],0).replace('class="ch-pc"','style="width:100%"')}</div>`).join('')}</div></div>`}
 else{h+=`<div class="${card} space-y-3"><div class="text-sm font-black">${esc(t('skinsTitle'))}</div><div class="text-[11px] opacity-70">${esc(t('skinHint'))}</div>
  ${K.TYPES.map(ty=>`<div class="rounded-xl p-2 bg-slate-100 dark:bg-slate-800"><div class="flex items-center gap-2 mb-2"><div style="width:54px">${K.piece(ty,SK[ty],0).replace('class="ch-pc"','style="width:100%"')}</div><div><div class="text-xs font-black">${esc(t('pieces')[ty])}</div><div class="text-[11px] text-amber-500 font-bold">${esc(pname(SK[ty]))}</div></div></div>
  <div class="grid grid-cols-5 gap-1.5">${K.LISTS[ty].map(id=>{const u=usedBy(id,ty),on=SK[ty]===id,ttl=u?t('already').replace('{t}',t('pieces')[u]):pname(id);return`<button title="${esc(ttl)}" ${u?'disabled':''} onclick="footballChess.skin('${ty}','${id}')" class="rounded-lg p-0.5 text-center border-2 ${on?'border-amber-500 bg-amber-500/10':'border-transparent bg-white/40 dark:bg-slate-900/50'}" style="${u?'opacity:.35;filter:grayscale(1);cursor:not-allowed':''}">${K.face(id,40)}<div class="text-[8px] font-bold leading-tight">${esc(pname(id))}</div>${u?`<div class="text-[7px] text-rose-500 font-black leading-tight">${esc(t('already').replace('{t}',t('pieces')[u]))}</div>`:''}</button>`}).join('')}</div></div>`).join('')}
  <button onclick="footballChess.skinsReset()" class="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 text-xs font-bold">${esc(t('reset'))}</button></div>`}
 el.innerHTML=h}
// ---- game ----
function newGame(cfg){stopThink();const s=E.newState();E.record(s);
 C={s,mode:cfg.mode,elo:cfg.elo,legend:cfg.mode==='pvp'||cfg.mode==='online'?null:cfg.legend,side:cfg.side||0,sel:-1,moves:[],last:null,over:false,log:[],cap:[[],[]],thinking:false,flip:(cfg.side||0)===1,auto:UI.auto,hint:null,warn:null,promo:null,blunders:0,status:null,said:'',net:cfg.net||null,castled:false,oppName:cfg.oppName||''};
 window.emitGameEvent('mode_play',{mode:'chess'});app.showScreen('screen-chess');say('hi');draw();
 if(C.mode!=='pvp'&&C.mode!=='online'&&C.side===1)botMove()}
const myTurn=()=>C&&!C.over&&!C.thinking&&(C.mode==='pvp'||C.s.turn===C.side);
function sqPos(i){return C.flip?63-i:i}
function boardHTML(){const s=C.s,b=s.b,kc=C.status&&C.status.check?s.k[s.turn]:-1;let h='';
 // en passant: remember which pawn would be removed so it can be marked on the board
 const epm=C.moves.find(m=>m.fl===1),epv=epm?epm.t+(s.turn===0?8:-8):-1;
 for(let v=0;v<64;v++){const i=C.flip?63-v:v,r=i>>3,c=i&7,p=b[i],dark=(r+c)&1,mv=C.moves.find(m=>m.t===i),cls=['ch-c',dark?'d':'l',i===C.sel?'sel':'',C.last&&(C.last.f===i||C.last.t===i)?'last':'',i===kc?'chk':'',C.hint&&(C.hint.f===i||C.hint.t===i)?'hint':'',i===epv?'epx':''].join(' ');
  const side=p>>3,ty=TY[p&7];
  h+=`<div class="${cls}" data-sq="${E.sqName(i)}" onclick="footballChess.click(${i})">${p?K.piece(ty,SK[ty],side):''}${mv?(p||mv.fl===1?'<div class="ring"></div>':'<div class="dot"></div>'):''}${(v>>3)===7?`<span class="ch-co" style="top:auto;bottom:1px">${'abcdefgh'[c]}</span>`:''}${(v&7)===0?`<span class="ch-co">${8-r}</span>`:''}</div>`}
 return`<div class="ch-frame" id="ch-board"><div class="ch-grid">${h}</div></div>`}
const mvText=(s0,m,after)=>{if(m.fl===2)return'O-O'+after;if(m.fl===3)return'O-O-O'+after;const ty=m.pc&7;return(ty===1?'':SYM[ty])+E.sqName(m.f)+(m.cap?'×':'–')+E.sqName(m.t)+(m.pr?'='+SYM[m.pr]:'')+(m.fl===1?' e.p.':'')+after};
function statusText(){const st=C.status;if(!st)return'';if(st.over){if(st.result==='checkmate')return`${t('mate')} ${t(st.winner===0?'white':'black')} ${t('wins')}`;return t(st.result)}return st.check?t('check'):''}
function draw(){const el=$('ch-main');if(!el||!C)return;const s=C.s,top=C.flip?0:1,low=1-top;
 const capH=c=>C.cap[c].map(p=>`<span title="${esc(t('pieces')[TY[p&7]])}" style="display:inline-block;width:22px">${K.piece(TY[p&7],SK[TY[p&7]],p>>3)}</span>`).join('');
 const oppTitle=C.mode==='bot'||C.mode==='coach'?`${esc(pname(C.legend))} · ${C.elo} ELO`:C.mode==='online'?esc(C.oppName):esc(t(top===0?'white':'black'));
 const meName=C.mode==='pvp'?esc(t(low===0?'white':'black')):esc(t(C.side===0?'white':'black'));
 const panel=C.legend?`<div class="flex items-start gap-3 ${card}"><div class="shrink-0" style="width:72px">${K.bust(C.legend,72)}</div><div class="min-w-0"><div class="text-xs font-black">${esc(pname(C.legend))} <span class="opacity-60 font-bold">${C.mode==='coach'?'· '+esc(t('coach')):'· '+C.elo+' ELO'}</span></div><div id="ch-say" class="mt-1 text-sm font-bold rounded-xl px-3 py-2 bg-slate-100 dark:bg-slate-800 relative">${esc(C.said)}</div></div></div>`:'';
 const turnTxt=C.over?statusText():`${esc(t('turn'))}: ${esc(t(s.turn===0?'white':'black'))}${C.thinking?' · '+esc(t('thinking')):''} ${C.status&&C.status.check?'· '+esc(t('check')):''}`;
 let ovr='';if(C.over){const win=C.status&&C.status.winner!==null&&(C.mode==='pvp'||C.status.winner===C.side);ovr=`<div class="rounded-xl p-3 text-center font-black ${C.status.winner===null?'bg-amber-500/15 text-amber-500':win?'bg-emerald-500/15 text-emerald-500':'bg-rose-500/15 text-rose-500'}">${C.status.winner===null?esc(statusText()||t('draw')):esc(C.mode==='pvp'?statusText():t(win?'youWin':'youLose'))}${C.mode==='coach'?`<div class="text-xs font-bold mt-1">${esc(t('blunders'))}: ${C.blunders}</div>`:''}</div>`}
 const promo=C.promo?`<div class="${card} flex items-center gap-2 flex-wrap"><span class="text-xs font-black">${esc(t('promo'))}</span>${[5,4,3,2].map(p=>`<button onclick="footballChess.promote(${p})" class="rounded-xl p-1 bg-slate-100 dark:bg-slate-800 border-2 border-amber-500" style="width:52px">${K.piece(TY[p],SK[TY[p]],C.promo[0].pc>>3)}</button>`).join('')}</div>`:'';
 const warn=C.warn?`<div class="${card} border-rose-500 space-y-2"><div class="text-sm font-bold">${esc(C.warn.text)}</div><div class="flex gap-2"><button onclick="footballChess.warnGo()" class="px-4 py-2 rounded-xl bg-rose-500 text-white text-xs font-black">${esc(t('anyway'))}</button><button onclick="footballChess.warnNo()" class="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 text-xs font-bold">${esc(t('cancel'))}</button></div></div>`:'';
 el.innerHTML=`${panel}<div class="flex items-center justify-between text-xs font-black"><span>${oppTitle}</span><span class="flex gap-0.5 flex-wrap justify-end">${capH(low)}</span></div>${boardHTML()}<div class="flex items-center justify-between text-xs font-black"><span>${meName}</span><span class="flex gap-0.5 flex-wrap justify-end">${capH(top)}</span></div>
 <div class="text-center text-sm font-black">${turnTxt}</div>${warn}${promo}${ovr}
 <div class="flex flex-wrap gap-2 justify-center">${C.mode==='coach'&&!C.over?`<button onclick="footballChess.hint()" class="px-4 py-2 rounded-xl bg-purple-500 text-white text-xs font-black">💡 ${esc(t('hint'))}</button>`:''}<button onclick="footballChess.flip()" class="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 text-xs font-bold">⟲ ${esc(t('flip'))}</button>${!C.over?`<button onclick="footballChess.resign()" class="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 text-xs font-bold">🏳 ${esc(t('resign'))}</button>`:''}${C.over&&C.mode!=='online'?`<button onclick="footballChess.again()" class="px-4 py-2 rounded-xl bg-orange-500 text-slate-950 text-xs font-black">${esc(t('newGame'))}</button>`:''}</div>
 <div class="${card}"><div class="text-[11px] font-black opacity-60 mb-1">${esc(t('moves'))}</div><div class="text-xs font-mono flex flex-wrap gap-x-3 gap-y-0.5" style="max-height:110px;overflow-y:auto">${C.log.map((m,i)=>`<span>${i%2===0?(i/2+1)+'.':''} ${esc(m)}</span>`).join('')||'<span class="opacity-50">—</span>'}</div><div class="text-[10px] opacity-60 mt-1">${esc(t('ptsTip'))}</div></div>`}
function select(i){const p=C.s.b[i];if(p&&(p>>3)===C.s.turn){C.sel=i;C.moves=E.legal(C.s).filter(m=>m.f===i)}else{C.sel=-1;C.moves=[]}}
function click(i){if(!C||C.over||C.promo||C.warn)return;if(!myTurn())return;
 if(C.sel>=0){const ms=C.moves.filter(m=>m.t===i);if(ms.length){C.hint=null;if(ms[0].pr){C.promo=ms;C.sel=-1;C.moves=[];draw();return}attempt(ms[0]);return}}
 select(i);draw()}
function promote(p){const m=C.promo.find(x=>x.pr===p);C.promo=null;if(m)attempt(m)}
function attempt(m){if(C.mode==='coach'){const s=C.s;const best=E.think(s,{d:3,ms:500,no:0,bl:0,q:1,elo:1500});const sc=E.scoreMove(s,m,3,500);
  if(best&&sc!==null&&best.score-sc>=180&&!E.same(best.move,m)){C.warn={m,text:coachLine('warn',best.move)};C.sel=-1;C.moves=[];say('bad');draw();return}}
 play(m,true)}
const coachName=()=>C.legend?pname(C.legend)+': ':'';
function coachLine(k,m){const mt=E.sqName(m.f)+'→'+E.sqName(m.t);return coachName()+t(k==='warn'?'warnLine':'hintLine').replace('{m}',mt)}
function play(m,byMe){const s=C.s,mover=s.turn,before=s.b[m.t];
 const after0=()=>{};E.make(s,m);E.record(s);const st=E.status(s);C.status=st;
 const suffix=st.over&&st.result==='checkmate'?'#':st.check?'+':'';C.log.push(mvText(s,m,suffix));
 if(m.cap)C.cap[m.cap>>3].push(m.cap);C.last={f:m.f,t:m.t};C.sel=-1;C.moves=[];C.hint=null;C.warn=null;
 const mine=C.mode==='pvp'||mover===C.side;
 if(mine&&C.mode!=='pvp'){window.emitGameEvent('chess_move',{});if(m.fl===2||m.fl===3)window.emitGameEvent('chess_castle',{});if(m.pr===5)window.emitGameEvent('chess_promo',{})}
 // reactions
 if(C.legend){const v=m.cap?E.VAL[m.cap&7]:0;
  if(mover===C.side){if(st.check&&!st.over)say('chk');else if(v>=300)say('good')}
  else if(v>=300)say('bad');else if(st.check&&!st.over)say('chk');else if(Math.random()<.12)say('enc')}
 if(C.net&&byMe)C.net.send({t:'mv',f:m.f,to:m.t,pr:m.pr||0});
 if(st.over){finish(m,mover);draw();return}
 if(C.mode==='pvp'&&C.auto)C.flip=s.turn===1;
 draw();
 if((C.mode==='bot'||C.mode==='coach')&&s.turn!==C.side)botMove()}
function finish(m,mover){C.over=true;const st=C.status,w=st.winner;stopThink();
 if(C.legend)say(w===null?'enc':w===C.side?'lose':'win');
 if(C.mode==='coach'&&w===C.side&&false)0;
 if(w!==null&&C.mode!=='pvp'&&C.mode!=='online'&&w===C.side){const rookH=st.result==='checkmate'&&(m.pc&7)===4&&SK.rook==='haaland'&&mover===C.side;
  window.emitGameEvent('chess_win',{vs:C.mode,elo:C.mode==='bot'?C.elo:0,custom:isCustom(SK),haalandMate:rookH})}
 if(C.mode==='online'&&window.SMOnline&&false)0}
function botMove(){C.thinking=true;draw();stopThink();busyT=setTimeout(()=>{busyT=0;if(!C||C.over)return;const r=E.think(C.s,{elo:C.elo});C.thinking=false;if(r&&r.move)play(r.move,false);else draw()},60)}
function hint(){if(!C||C.over||!myTurn())return;const r=E.think(C.s,{d:4,ms:900,no:0,bl:0,q:1,elo:2000});if(!r)return;C.hint={f:r.move.f,t:r.move.t};C.said=coachLine('hint',r.move);draw()}
// ---- public ----
window.footballChess={
 open(){window.sound&&sound.playClick();SK=loadSkins();UI.tab='game';app.showScreen('screen-chess-setup');setupDraw()},
 tab(x){UI.tab=x;setupDraw()},cfg(k,v){UI[k]=v;setupDraw()},
 skin(ty,id){if(usedBy(id,ty))return;SK[ty]=id;saveSkins(SK);setupDraw()},
 skinsReset(){SK={};K.TYPES.forEach(ty=>SK[ty]=K.DEFAULTS[ty]);saveSkins(SK);setupDraw()},
 start(){newGame({mode:UI.mode,elo:UI.elo,legend:UI.legend,side:0})},
 again(){stopThink();app.showScreen('screen-chess-setup');setupDraw()},
 click,promote,hint,
 warnGo(){const m=C.warn.m;C.blunders++;C.warn=null;play(m,true)},warnNo(){C.warn=null;draw()},
 flip(){if(C){C.flip=!C.flip;draw()}},
 resign(){if(!C||C.over)return;const me=C.mode==='pvp'?C.s.turn:C.side;C.over=true;C.status={over:true,result:'checkmate',winner:1-me,check:false,resigned:true};stopThink();C.thinking=false;if(C.net)C.net.send({t:'resign'});if(C.legend)say('win');draw()},
 // online (invites) — used by SMOnline.registerMode
 netStart(m,net){const opp=m.players.find((_,i)=>i!==m.me);newGame({mode:'online',elo:0,side:m.me,net,oppName:opp?opp.tag:''})},
 netEvent(d){if(!C||C.mode!=='online'||C.over||!d)return;if(d.t==='resign'){C.over=true;C.status={over:true,result:'checkmate',winner:C.side,check:false,resigned:true};draw();return}
  if(d.t==='mv'&&C.s.turn!==C.side){const m=E.legal(C.s).find(x=>x.f===d.f&&x.t===d.to&&(x.pr||0)===(d.pr||0));if(m)play(m,false)}},
 netEnd(){if(C&&C.mode==='online'&&!C.over){C.over=true;C.status={over:true,result:'checkmate',winner:C.side,check:false,resigned:true};draw()}},
 _state:()=>C,_skins:()=>SK};
// ---- wiring ----
const _ss=app.showScreen.bind(app);app.showScreen=id=>{['screen-chess-setup','screen-chess'].forEach(x=>{const e=$(x);if(e)e.classList.add('hidden')});if(id!=='screen-chess')stopThink();_ss(id)};
const _al=app.applyTranslations.bind(app);app.applyTranslations=()=>{_al();setupDraw();if(C){C.said=C.said&&C.legend?(LL[C.legend][lang()]||LL[C.legend].en)[LI.hi]:C.said;draw()}};
for(const l of['ru','en','es']){try{i18n[l].ch_title=CT[l].title}catch(e){}}
try{app.applyTranslations()}catch(e){}
if(window.SMOnline&&SMOnline.registerMode)SMOnline.registerMode('football-chess',{icon:'♟',invitable:true,screens:['screen-chess'],start:(m,n)=>footballChess.netStart(m,n),event:d=>footballChess.netEvent(d),end:()=>footballChess.netEnd()});
})();
