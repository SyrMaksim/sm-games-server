/*!
 * SM Games · api-client.js  (v1)
 * Подключает игру к серверу: аккаунты, синхронизация прогресса, друзья, онлайн-статусы, приглашения.
 * Если сервер недоступен — ничего не ломает: игра продолжает работать на localStorage (локальный режим),
 * а модуль раз в 30 секунд пробует подключиться снова.
 *
 * Адрес сервера (по приоритету): window.SM_SERVER_URL → localStorage.smgames_server_url →
 * origin страницы (если открыта по http/https) → http://localhost:3000
 *
 * Публичный API: window.SMOnline  (см. README, раздел «Подключение новых режимов»)
 */
(() => {
  'use strict';
  if (window.SMOnline) return;
  const core = window.smAchCore, prof = window.smProfile;
  if (!core || !prof || !prof.refresh) { console.warn('[SMOnline] profile module not found — online features disabled'); return; }

  const { esc, notify } = core;
  const lang = () => core.lang();
  const LS = { auth: 'smgames_auth_v1', srv: 'smgames_server_url', sync: 'smgames_sync_v1', chess: 'smgames_chess_skins_v1', prof: 'smgames_profile_v1', ach: 'smgames_ach_v1', guest: 'smgames_guest_id' };
  const jget = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' ? v : d; } catch (_) { return d; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  const $ = (id) => document.getElementById(id);

  // ───────────────────────── тексты ─────────────────────────
  const T = {
    ru: {
      local: 'Сервер недоступен — игра работает в локальном режиме. Друзья ниже — демонстрационные.', retry: 'Повторить', connecting: 'Подключение к серверу…',
      loginT: 'Вход', regT: 'Регистрация', nick: 'Ник (3–16 символов)', loginPh: 'Ник или Ник#1234', pass: 'Пароль (от 6 символов)', signIn: 'Войти', signUp: 'Создать аккаунт',
      toReg: 'Нет аккаунта? Зарегистрироваться', toLogin: 'Уже есть аккаунт? Войти', hint: 'Аккаунт сохранит гемы, предметы и достижения на сервере и позволит играть с друзьями.',
      logout: 'Выйти', synced: 'Прогресс синхронизирован', syncing: 'Синхронизация…', syncErr: 'Ошибка синхронизации', copyTag: 'Скопировать тег',
      searchT: 'Найти игрока', searchPh: 'Ник или #1234', find: 'Найти', add: 'Добавить', sent: 'Заявка отправлена', isFriend: 'Уже в друзьях', answer: 'Ответить', noResults: 'Никого не найдено',
      incoming: 'Входящие заявки', outgoing: 'Исходящие заявки', friendsT: 'Друзья', noFriends: 'Пока нет друзей — найдите игрока по нику или тегу.',
      accept: 'Принять', decline: 'Отклонить', cancel: 'Отозвать', remove: 'Удалить', confirmRm: 'Удалить из друзей?',
      st_online: 'В сети', st_offline: 'Не в сети', st_match: 'В матче', invite: 'Пригласить', waiting: 'Ждём ответ…',
      m_blind: 'Слепая дуэль', m_chess: 'Футбольные шахматы', m_pen: 'Пенальти', m_quiz: 'Футболквиз', m_gp: 'Угадай футболиста', m_wd: 'Wordle', m_car: 'Карьера', m_draft: 'Идеальная 11', m_fav: 'Любимый футболист',
      invFrom: 'приглашает вас в режим', expires: 'сек', matchStart: 'Матч начинается!', oppLeft: 'Соперник покинул матч', oppDisc: 'Соперник отключился', waitOpp: 'Ход соперника…',
      i_sent: 'Приглашение отправлено', i_declined: 'отклонил(а) приглашение', i_expired: 'Приглашение истекло', i_cancelled: 'Приглашение отменено', i_busy: 'Игрок сейчас занят', i_offline: 'Игрок не в сети',
      noHandler: 'Этот режим пока не поддерживается в вашей версии игры', newReq: 'хочет добавить вас в друзья', nowFriends: 'теперь ваш друг', connLost: 'Соединение потеряно. Переподключаемся…',
      e_bad_credentials: 'Неверный логин или пароль', e_user_exists: 'Этот ник уже занят', e_invalid_username: 'Ник: 3–16 символов — буквы, цифры, «_»', e_invalid_password: 'Пароль: от 6 до 72 символов',
      e_rate_limited: 'Слишком много попыток, подождите немного', e_network: 'Нет связи с сервером', e_not_found: 'Игрок не найден', e_already_friends: 'Вы уже друзья', e_already_requested: 'Заявка уже отправлена',
      e_self: 'Это вы :)', e_busy: 'Игрок сейчас занят', e_busy_self: 'Сначала завершите текущий матч', e_offline: 'Игрок не в сети', e_not_friends: 'Вы не друзья', e_expired: 'Приглашение уже недействительно', e_generic: 'Что-то пошло не так',
    },
    en: {
      local: 'Server unavailable — the game runs in local mode. Friends below are demo data.', retry: 'Retry', connecting: 'Connecting to server…',
      loginT: 'Sign in', regT: 'Sign up', nick: 'Nickname (3–16 chars)', loginPh: 'Nickname or Nickname#1234', pass: 'Password (6+ chars)', signIn: 'Sign in', signUp: 'Create account',
      toReg: 'No account? Sign up', toLogin: 'Have an account? Sign in', hint: 'An account stores your gems, items and achievements on the server and lets you play with friends.',
      logout: 'Sign out', synced: 'Progress synced', syncing: 'Syncing…', syncErr: 'Sync error', copyTag: 'Copy tag',
      searchT: 'Find a player', searchPh: 'Nickname or #1234', find: 'Search', add: 'Add', sent: 'Request sent', isFriend: 'Already friends', answer: 'Respond', noResults: 'No players found',
      incoming: 'Incoming requests', outgoing: 'Outgoing requests', friendsT: 'Friends', noFriends: 'No friends yet — find a player by nickname or tag.',
      accept: 'Accept', decline: 'Decline', cancel: 'Cancel', remove: 'Remove', confirmRm: 'Remove from friends?',
      st_online: 'Online', st_offline: 'Offline', st_match: 'In a match', invite: 'Invite', waiting: 'Waiting…',
      m_blind: 'Blind Duel', m_chess: 'Football Chess', m_pen: 'Penalties', m_quiz: 'Football Quiz', m_gp: 'Guess the Player', m_wd: 'Wordle', m_car: 'Career', m_draft: 'Perfect XI', m_fav: 'Favourite Player',
      invFrom: 'invites you to', expires: 's', matchStart: 'Match starting!', oppLeft: 'Opponent left the match', oppDisc: 'Opponent disconnected', waitOpp: "Opponent's turn…",
      i_sent: 'Invitation sent', i_declined: 'declined your invitation', i_expired: 'Invitation expired', i_cancelled: 'Invitation cancelled', i_busy: 'Player is busy', i_offline: 'Player is offline',
      noHandler: 'This mode is not supported in your version of the game', newReq: 'wants to be your friend', nowFriends: 'is now your friend', connLost: 'Connection lost. Reconnecting…',
      e_bad_credentials: 'Wrong login or password', e_user_exists: 'This nickname is taken', e_invalid_username: 'Nickname: 3–16 chars — letters, digits, "_"', e_invalid_password: 'Password: 6–72 characters',
      e_rate_limited: 'Too many attempts, please wait', e_network: 'Cannot reach the server', e_not_found: 'Player not found', e_already_friends: 'Already friends', e_already_requested: 'Request already sent',
      e_self: "That's you :)", e_busy: 'Player is busy', e_busy_self: 'Finish your current match first', e_offline: 'Player is offline', e_not_friends: 'You are not friends', e_expired: 'Invitation is no longer valid', e_generic: 'Something went wrong',
    },
    es: {
      local: 'Servidor no disponible: el juego funciona en modo local. Los amigos de abajo son de demostración.', retry: 'Reintentar', connecting: 'Conectando con el servidor…',
      loginT: 'Entrar', regT: 'Registro', nick: 'Apodo (3–16 caracteres)', loginPh: 'Apodo o Apodo#1234', pass: 'Contraseña (mín. 6)', signIn: 'Entrar', signUp: 'Crear cuenta',
      toReg: '¿Sin cuenta? Regístrate', toLogin: '¿Ya tienes cuenta? Entra', hint: 'La cuenta guarda tus gemas, objetos y logros en el servidor y te permite jugar con amigos.',
      logout: 'Salir', synced: 'Progreso sincronizado', syncing: 'Sincronizando…', syncErr: 'Error de sincronización', copyTag: 'Copiar etiqueta',
      searchT: 'Buscar jugador', searchPh: 'Apodo o #1234', find: 'Buscar', add: 'Añadir', sent: 'Solicitud enviada', isFriend: 'Ya sois amigos', answer: 'Responder', noResults: 'No se encontró a nadie',
      incoming: 'Solicitudes recibidas', outgoing: 'Solicitudes enviadas', friendsT: 'Amigos', noFriends: 'Aún no tienes amigos: busca a un jugador por apodo o etiqueta.',
      accept: 'Aceptar', decline: 'Rechazar', cancel: 'Cancelar', remove: 'Eliminar', confirmRm: '¿Eliminar de amigos?',
      st_online: 'En línea', st_offline: 'Desconectado', st_match: 'En partida', invite: 'Invitar', waiting: 'Esperando…',
      m_blind: 'Duelo a ciegas', m_chess: 'Ajedrez de fútbol', m_pen: 'Penaltis', m_quiz: 'Quiz de fútbol', m_gp: 'Adivina el jugador', m_wd: 'Wordle', m_car: 'Carrera', m_draft: 'Once ideal', m_fav: 'Jugador favorito',
      invFrom: 'te invita a', expires: 's', matchStart: '¡Empieza la partida!', oppLeft: 'El rival abandonó la partida', oppDisc: 'El rival se desconectó', waitOpp: 'Turno del rival…',
      i_sent: 'Invitación enviada', i_declined: 'rechazó tu invitación', i_expired: 'La invitación caducó', i_cancelled: 'Invitación cancelada', i_busy: 'El jugador está ocupado', i_offline: 'El jugador no está en línea',
      noHandler: 'Este modo no está disponible en tu versión del juego', newReq: 'quiere ser tu amigo', nowFriends: 'ahora es tu amigo', connLost: 'Conexión perdida. Reconectando…',
      e_bad_credentials: 'Usuario o contraseña incorrectos', e_user_exists: 'Ese apodo ya está en uso', e_invalid_username: 'Apodo: 3–16 caracteres — letras, números, "_"', e_invalid_password: 'Contraseña: de 6 a 72 caracteres',
      e_rate_limited: 'Demasiados intentos, espera un poco', e_network: 'Sin conexión con el servidor', e_not_found: 'Jugador no encontrado', e_already_friends: 'Ya sois amigos', e_already_requested: 'Solicitud ya enviada',
      e_self: 'Eres tú :)', e_busy: 'El jugador está ocupado', e_busy_self: 'Termina primero tu partida actual', e_offline: 'El jugador no está en línea', e_not_friends: 'No sois amigos', e_expired: 'La invitación ya no es válida', e_generic: 'Algo salió mal',
    },
  };
  const t = (k) => (T[lang()] || T.en)[k] || T.en[k] || k;
  const errText = (code) => t('e_' + code) === 'e_' + code ? t('e_generic') : t('e_' + code);

  // ───────────────────────── режимы и экраны ─────────────────────────
  const MODE_LABEL = { 'blind-duel': 'm_blind', 'football-chess': 'm_chess', penalty: 'm_pen', quiz: 'm_quiz', 'guess-player': 'm_gp', wordle: 'm_wd', career: 'm_car', draft: 'm_draft', favorite: 'm_fav' };
  const modeName = (m) => (MODE_LABEL[m] ? t(MODE_LABEL[m]) : String(m || ''));
  const SCREEN_MODE = {
    'screen-bd': 'blind-duel', 'screen-pen-game': 'penalty', 'screen-quiz': 'quiz', 'screen-gp': 'guess-player', 'screen-wd': 'wordle', 'screen-car': 'career',
    'screen-draft': 'draft', 'screen-wc-match': 'draft', 'screen-wc-bracket': 'draft', 'screen-groups': 'favorite', 'screen-playoff': 'favorite',
  };
  /** Реестр мультиплеерных режимов: id → { start(match, net), event(data, match), end(match, reason), screens:[...] } */
  const modes = {};

  // ───────────────────────── состояние ─────────────────────────
  const saved = jget(LS.auth, {});
  const syncMeta = jget(LS.sync, { rev: 0, ts: 0 });
  const st = {
    net: 'checking',               // checking | online | local
    url: '', token: saved.token || '', user: saved.user || null, socket: null, connected: false,
    friends: [], incoming: [], outgoing: [], presence: {}, results: null, resultsFor: '',
    q: '', nick: '', pass: '', reg: false, err: '', busy: false,
    sync: 'idle', rev: syncMeta.rev || 0, ts: syncMeta.ts || 0,
    pending: {},                   // friendId -> inviteId (мы ждём ответ)
    match: null, curMode: null,
  };

  // ───────────────────────── HTTP ─────────────────────────
  async function api(path, { method = 'GET', body, auth = true, timeout = 8000, keepalive = false } = {}) {
    const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), timeout);
    try {
      const r = await fetch(st.url + path, {
        method, keepalive, signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', ...(auth && st.token ? { Authorization: 'Bearer ' + st.token } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { const e = new Error(j.error || 'http_' + r.status); e.code = j.error || 'http_' + r.status; e.status = r.status; throw e; }
      return j;
    } catch (e) {
      if (e.code) throw e;
      const n = new Error('network'); n.code = 'network'; throw n;
    } finally { clearTimeout(to); }
  }

  async function detectServer() {
    const c = [window.SM_SERVER_URL, localStorage.getItem(LS.srv), /^https?:/.test(location.protocol) ? location.origin : '', 'http://localhost:3000']
      .filter(Boolean).map((u) => String(u).replace(/\/+$/, ''));
    for (const url of [...new Set(c)]) {
      st.url = url;
      try { const h = await api('/api/health', { auth: false, timeout: 2500 }); if (h && h.app === 'sm-games-server') return true; } catch (_) { /* пробуем следующий */ }
    }
    st.url = '';
    return false;
  }

  // ───────────────────────── прогресс: сбор и применение ─────────────────────────
  const canon = (o) => JSON.stringify(o, (_k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((a, k) => (a[k] = v[k], a), {}) : v));
  function collect() {
    const P = prof.state, S = core.S;
    return {
      gems: P.gems, freezes: P.freezes, inventory: P.inv, equipped: P.eq, streak: P.streak,
      achievements: { unlocked: S.unlocked, progress: S.progress, stats: S.stats }, chessSkins: jget(LS.chess, {}),
    };
  }
  const fromServer = (p) => ({ gems: p.gems, freezes: p.freezes, inventory: p.inventory, equipped: p.equipped, streak: p.streak, achievements: p.achievements, chessSkins: p.chessSkins });
  function deepAssign(target, src) {
    for (const k of Object.keys(src || {})) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      const v = src[k];
      if (Array.isArray(v)) { if (!Array.isArray(target[k])) target[k] = []; target[k].length = 0; v.forEach((x) => target[k].push(x)); }
      else if (v && typeof v === 'object') { if (!target[k] || typeof target[k] !== 'object') target[k] = {}; deepAssign(target[k], v); }
      else target[k] = v;
    }
  }
  function applyRemote(p) {
    const P = prof.state, S = core.S;
    P.gems = p.gems; P.freezes = p.freezes;
    ['frames', 'titles', 'badges', 'avatars'].forEach((k) => { P.inv[k].length = 0; (p.inventory[k] || []).forEach((x) => P.inv[k].push(x)); });
    Object.assign(P.eq, { frame: '', title: '', badge: '', avatar: '⚽' }, p.equipped || {});
    Object.assign(P.streak, { count: 0, best: 0, last: '' }, p.streak || {});
    const a = p.achievements || {};
    Object.keys(S.unlocked).forEach((k) => delete S.unlocked[k]);
    Object.keys(S.progress).forEach((k) => delete S.progress[k]);
    Object.assign(S.unlocked, a.unlocked || {}); Object.assign(S.progress, a.progress || {});
    deepAssign(S.stats, a.stats || {});
    jset(LS.chess, p.chessSkins || {});
    if (st.user) P.id = st.user.tag;
    jset(LS.prof, P); jset(LS.ach, S);                 // пишем напрямую, чтобы не вызвать повторную отправку
    core.UI.badge(); prof.refresh();
  }
  const saveMeta = () => jset(LS.sync, { rev: st.rev, ts: st.ts });

  let pushTimer = 0, pushing = false, dirty = false;
  /** Вызывается игрой при каждом сохранении профиля/достижений (см. патч saveP/save). */
  function markDirty() {
    if (!st.user || st.net !== 'online') return;
    st.ts = Date.now(); saveMeta(); dirty = true;
    clearTimeout(pushTimer); pushTimer = setTimeout(push, 1500);
  }
  async function push(keepalive = false) {
    if (!st.user || st.net !== 'online' || (pushing && !keepalive)) return;
    pushing = true; dirty = false; st.sync = 'syncing'; softRefresh();
    const sent = collect();
    try {
      const r = await api('/api/progress', { method: 'PUT', keepalive, body: { ...sent, baseRev: st.rev, ts: st.ts } });
      st.rev = r.progress.rev; saveMeta();
      if (canon(fromServer(r.progress)) !== canon(sent) && !dirty) applyRemote(r.progress);
      st.sync = 'ok';
    } catch (e) { st.sync = 'err'; if (e.status === 401) forgetSession(); }
    pushing = false; softRefresh();
    if (dirty) { clearTimeout(pushTimer); pushTimer = setTimeout(push, 800); }
  }
  /** Первичная синхронизация после входа/запуска: отправляем локальное состояние, получаем объединённое. */
  async function initialSync() {
    st.sync = 'syncing';
    try {
      const r = await api('/api/progress', { method: 'PUT', body: { ...collect(), baseRev: st.rev, ts: st.ts } });
      st.rev = r.progress.rev; saveMeta(); applyRemote(r.progress); st.sync = 'ok';
    } catch (e) { st.sync = 'err'; if (e.status === 401) forgetSession(); }
    softRefresh();
  }

  // ───────────────────────── сессия ─────────────────────────
  function setIdentity(tag) {
    const P = prof.state;
    if (/^guest\d{5}$/.test(P.id)) localStorage.setItem(LS.guest, P.id);
    P.id = tag; jset(LS.prof, P);
  }
  function restoreGuest() {
    const P = prof.state;
    P.id = localStorage.getItem(LS.guest) || ('guest' + String(10000 + Math.floor(Math.random() * 90000)));
    jset(LS.prof, P);
  }
  function remember() { jset(LS.auth, { token: st.token, user: st.user }); }
  function forgetSession() {
    disconnectSocket();
    st.token = ''; st.user = null; st.friends = []; st.incoming = []; st.outgoing = []; st.presence = {}; st.results = null; st.pending = {};
    st.rev = 0; st.ts = 0; saveMeta();
    try { localStorage.removeItem(LS.auth); } catch (_) {}
    restoreGuest(); softRefresh(); updateDot();
  }
  async function onAuthed(res) {
    st.token = res.token; st.user = res.user; remember(); setIdentity(res.user.tag);
    st.pass = ''; st.err = '';
    await initialSync();
    await loadFriends();
    connectSocket();
  }

  // ───────────────────────── сокет ─────────────────────────
  const loadScript = (src) => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('socket.io client')); document.head.appendChild(s); });
  async function connectSocket() {
    if (st.socket || !st.token) return;
    try { if (!window.io) await loadScript(st.url + '/socket.io/socket.io.js'); } catch (_) { return; }
    const s = (st.socket = window.io(st.url, { auth: { token: st.token }, transports: ['websocket', 'polling'], reconnectionDelayMax: 8000 }));
    let wasDown = false;
    s.on('connect', () => { st.connected = true; if (wasDown) loadFriends(); wasDown = false; s.emit('presence:set', { mode: st.match ? null : st.curMode }); softRefresh(); });
    s.on('disconnect', () => { st.connected = false; wasDown = true; st.presence = {}; softRefresh(); });
    s.on('connect_error', (e) => { if (e && e.message === 'unauthorized') forgetSession(); });
    s.on('presence:all', (m) => { st.presence = m || {}; softRefresh(); });
    s.on('presence', (p) => { st.presence[p.userId] = { state: p.state, mode: p.mode }; softRefresh(); });
    s.on('friends:update', async (m) => {
      const before = st.incoming.length, bf = st.friends.length;
      await loadFriends();
      if (st.incoming.length > before && m && m.by) { const u = st.incoming.find((x) => x.id === m.by); if (u) notify(`<div style="font-weight:900">👤 ${esc(u.tag)}</div><div style="font-size:12px">${esc(t('newReq'))}</div>`, '#f59e0b'); }
      else if (st.friends.length > bf && m && m.by && !m.silent) { const u = st.friends.find((x) => x.id === m.by); if (u) notify(`<div style="font-weight:900">🤝 ${esc(u.tag)}</div><div style="font-size:12px">${esc(t('nowFriends'))}</div>`, '#22c55e'); }
    });
    s.on('invite:received', showInvite);
    s.on('invite:closed', (m) => removeInviteCard(m.id));
    s.on('invite:result', (m) => {
      Object.keys(st.pending).forEach((k) => { if (st.pending[k] === m.id) delete st.pending[k]; });
      const f = st.friends.find((x) => x.id === m.to), who = f ? f.tag : '';
      if (m.status === 'declined') notify(`<div style="font-weight:900">${esc(who)} ${esc(t('i_declined'))}</div>`, '#ef4444');
      else if (m.status === 'expired') notify(`<div style="font-weight:900">${esc(t('i_expired'))}</div>`, '#64748b');
      else if (m.status === 'busy') notify(`<div style="font-weight:900">${esc(t('i_busy'))}</div>`, '#ef4444');
      else if (m.status === 'offline') notify(`<div style="font-weight:900">${esc(t('i_offline'))}</div>`, '#ef4444');
      softRefresh();
    });
    s.on('match:start', onMatchStart);
    s.on('match:event', (m) => { const h = st.match && modes[st.match.mode]; if (h && h.event && st.match.roomId === m.roomId) h.event(m.data, st.match); });
    s.on('match:ended', (m) => endMatchLocal(m.reason, m.by));
  }
  function disconnectSocket() { if (st.socket) { st.socket.removeAllListeners(); st.socket.disconnect(); st.socket = null; } st.connected = false; clearInviteCards(); st.match = null; }

  async function loadFriends() {
    if (!st.user) return;
    try {
      const r = await api('/api/friends');
      st.friends = r.friends; st.incoming = r.incoming; st.outgoing = r.outgoing;
      r.friends.forEach((f) => { if (!st.presence[f.id]) st.presence[f.id] = { state: f.state, mode: f.mode }; });
    } catch (e) { if (e.status === 401) forgetSession(); }
    softRefresh(); updateDot();
  }

  // ───────────────────────── приглашения (UI) ─────────────────────────
  function invBox() {
    let b = $('sm-invites');
    if (!b) { b = document.createElement('div'); b.id = 'sm-invites'; b.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:90;display:flex;flex-direction:column;gap:8px;max-width:min(92vw,340px)'; document.body.appendChild(b); }
    return b;
  }
  const inviteTimers = {};
  function removeInviteCard(id) { clearInterval(inviteTimers[id]); delete inviteTimers[id]; const e = $('sm-inv-' + id); if (e) e.remove(); }
  function clearInviteCards() { Object.keys(inviteTimers).forEach(removeInviteCard); }
  function showInvite(inv) {
    if (st.match) return respondInvite(inv.id, false);
    const look = prof.look(inv.from.equipped), left0 = Math.round((inv.ttl || 60000) / 1000);
    const el = document.createElement('div');
    el.id = 'sm-inv-' + inv.id;
    el.className = 'rounded-2xl border border-amber-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xl p-3';
    el.innerHTML = `<div class="flex items-center gap-2.5">${prof.avatarBox(look.av, look.fr, 40)}<div class="min-w-0"><div class="text-xs font-black truncate">${esc(inv.from.tag)} ${look.bd ? esc(look.bd) : ''}</div>
      <div class="text-[11px] opacity-80">${esc(t('invFrom'))} <b>${esc(modeName(inv.mode))}</b></div></div><div class="ml-auto text-[11px] font-bold opacity-60"><span id="sm-invt-${inv.id}">${left0}</span>${esc(t('expires'))}</div></div>
      <div class="flex gap-2 mt-2.5"><button onclick="SMOnline.respondInvite('${inv.id}',true)" class="flex-1 px-3 py-2 rounded-xl text-xs font-black bg-emerald-500 text-slate-950">${esc(t('accept'))}</button>
      <button onclick="SMOnline.respondInvite('${inv.id}',false)" class="flex-1 px-3 py-2 rounded-xl text-xs font-black bg-slate-200 dark:bg-slate-700">${esc(t('decline'))}</button></div>`;
    invBox().appendChild(el);
    try { sound.playClick(); } catch (_) {}
    let left = left0;
    inviteTimers[inv.id] = setInterval(() => { left--; const n = $('sm-invt-' + inv.id); if (n) n.textContent = Math.max(left, 0); if (left <= 0) removeInviteCard(inv.id); }, 1000);
  }
  function respondInvite(id, accept) {
    removeInviteCard(id);
    if (!st.socket) return;
    st.socket.emit('invite:respond', { id, accept: !!accept }, (r) => { if (r && !r.ok) notify(`<div style="font-weight:900">${esc(errText(r.error))}</div>`, '#ef4444'); });
  }
  function invite(friendId, mode) {
    if (!st.socket || !st.connected) return;
    st.socket.emit('invite:send', { to: friendId, mode }, (r) => {
      if (!r || !r.ok) return notify(`<div style="font-weight:900">${esc(errText(r && r.error))}</div>`, '#ef4444');
      st.pending[friendId] = r.id; notify(`<div style="font-weight:900">✉ ${esc(t('i_sent'))}</div>`, '#22c55e'); softRefresh();
      setTimeout(() => { if (st.pending[friendId] === r.id) { delete st.pending[friendId]; softRefresh(); } }, (r.ttl || 60000) + 500);
    });
  }

  // ───────────────────────── матч ─────────────────────────
  const net = {
    send(data) { if (st.match && st.socket) st.socket.emit('match:event', { roomId: st.match.roomId, data }); },
    leave() { if (st.match && st.socket) st.socket.emit('match:leave', { roomId: st.match.roomId }); const m = st.match; st.match = null; const h = m && modes[m.mode]; if (h && h.end) h.end(m, 'left'); setPresence(st.curMode); },
  };
  function onMatchStart(m) {
    clearInviteCards(); Object.keys(st.pending).forEach((k) => delete st.pending[k]);
    const me = m.players.findIndex((p) => p.id === st.user.id);
    st.match = { ...m, me, names: m.players.map((p) => p.tag), isHost: m.host === st.user.id };
    prof.close();
    const h = modes[m.mode];
    if (!h || !h.start) { notify(`<div style="font-weight:900">${esc(t('noHandler'))}</div>`, '#ef4444'); net.leave(); return; }
    notify(`<div style="font-weight:900">⚔ ${esc(t('matchStart'))}</div><div style="font-size:12px">${esc(modeName(m.mode))} · ${esc(st.match.names.join(' vs '))}</div>`, '#22c55e');
    h.start(st.match, net);
  }
  function endMatchLocal(reason, by) {
    const m = st.match; if (!m) return;
    st.match = null;
    const h = modes[m.mode]; if (h && h.end) h.end(m, reason);
    if (by && by !== st.user.id) notify(`<div style="font-weight:900">${esc(t(reason === 'disconnected' ? 'oppDisc' : 'oppLeft'))}</div>`, '#f59e0b');
    setPresence(st.curMode);
  }

  // ───────────────────────── присутствие ─────────────────────────
  function setPresence(mode) {
    st.curMode = mode || null;
    if (st.socket && st.connected) st.socket.emit('presence:set', { mode: st.match ? null : st.curMode });
  }
  const _ss = app.showScreen.bind(app);
  app.showScreen = (id) => {
    const r = _ss(id);
    if (st.match) { const h = modes[st.match.mode]; if (h && h.screens && !h.screens.includes(id)) net.leave(); }
    setPresence(SCREEN_MODE[id] || null);
    return r;
  };

  // ───────────────────────── вкладка «Друзья» ─────────────────────────
  const DOT = { online: '#22c55e', in_match: '#f59e0b', offline: '#64748b' };
  const btn = (cls, fn, label, extra = '') => `<button ${extra} onclick="${fn}" class="px-2.5 py-1 rounded-lg text-[11px] font-black ${cls}">${label}</button>`;
  const B = { amber: 'bg-amber-500 text-slate-950', gray: 'bg-slate-200 dark:bg-slate-700', red: 'bg-rose-500/90 text-white', green: 'bg-emerald-500 text-slate-950' };
  const secT = (s) => `<div class="text-[11px] font-black uppercase tracking-widest opacity-60 mt-3 mb-1">${s}</div>`;
  const input = (id, val, ph, type = 'text', onEnter = '') => `<input id="sm-soc-${id}" type="${type}" value="${esc(val)}" placeholder="${esc(ph)}" maxlength="40" autocomplete="${type === 'password' ? 'current-password' : 'off'}"
      oninput="SMOnline.field('${id}',this.value)" ${onEnter ? `onkeydown="if(event.key==='Enter')${onEnter}"` : ''} class="flex-1 min-w-0 w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm">`;
  const lookOf = (u) => prof.look(u.equipped || {});
  function who(u, sub) {
    const l = lookOf(u);
    return `<div class="flex items-center gap-2 min-w-0">${prof.avatarBox(l.av, l.fr, 36)}<div class="min-w-0"><div class="text-xs font-black truncate">${esc(u.tag)} ${l.bd ? esc(l.bd) : ''}</div>${sub}</div></div>`;
  }
  const titleLine = (u) => { const l = lookOf(u); return `<div class="text-[10px] text-amber-500 font-bold truncate">${esc(l.tn || '')}${l.tn ? ' · ' : ''}🏆 ${u.achievements} · 🔥 ${u.bestStreak}</div>`; };
  const row = (inner) => `<div class="flex items-center justify-between gap-2 rounded-xl p-2.5 bg-slate-100 dark:bg-slate-800">${inner}</div>`;

  function statusOfFriend(f) { return st.presence[f.id] || { state: f.state || 'offline', mode: f.mode || null }; }
  function statusHTML(s) {
    const label = s.state === 'in_match' ? `${t('st_match')} · ${modeName(s.mode)}` : s.state === 'online' ? t('st_online') : t('st_offline');
    return `<div class="text-[10px] font-bold truncate" style="color:${DOT[s.state] || DOT.offline}">● ${esc(label)}</div>`;
  }
  function friendRow(f) {
    const s = statusOfFriend(f), canInvite = s.state === 'online' && st.connected && !st.match;
    const inviteBtns = Object.keys(modes).filter((m) => modes[m].invitable).map((m) => st.pending[f.id]
      ? `<span class="text-[10px] opacity-60 px-1">⏳</span>`
      : btn(B.amber, `SMOnline.invite(${f.id},'${m}')`, `${modes[m].icon || '⚔'} ${esc(modeName(m))}`, canInvite ? '' : 'disabled style="opacity:.35;pointer-events:none"')).join('');
    return `<div class="rounded-xl p-2.5 bg-slate-100 dark:bg-slate-800 space-y-2"><div class="flex items-center justify-between gap-2">${who(f, statusHTML(s) + titleLine(f))}
      ${btn(B.red, `SMOnline.remove(${f.id},true)`, '✕')}</div>${inviteBtns ? `<div class="flex flex-wrap gap-1.5">${inviteBtns}</div>` : ''}</div>`;
  }
  const rank = { online: 0, in_match: 1, offline: 2 };

  function accountBlock() {
    const l = prof.look(prof.state.eq), sy = st.sync === 'syncing' ? t('syncing') : st.sync === 'err' ? t('syncErr') : t('synced');
    const col = st.sync === 'err' ? '#ef4444' : st.sync === 'syncing' ? '#f59e0b' : '#22c55e';
    return row(`<div class="flex items-center gap-2 min-w-0">${prof.avatarBox(l.av, l.fr, 40)}<div class="min-w-0"><div class="text-sm font-black truncate">${esc(st.user.tag)}</div>
      <div class="text-[10px] font-bold" style="color:${col}">● ${esc(sy)}${st.connected ? '' : ' · ' + esc(t('connLost'))}</div></div></div>
      <div class="flex gap-1.5 shrink-0">${btn(B.gray, 'smProfile.copy()', '📋')}${btn(B.gray, 'SMOnline.logout()', esc(t('logout')))}</div>`);
  }
  function authForm() {
    const err = st.err ? `<div class="text-xs font-bold text-rose-500 mt-2">${esc(st.err)}</div>` : '';
    const go = 'SMOnline.submit()';
    return `<div class="rounded-xl p-3 bg-slate-100 dark:bg-slate-800"><div class="text-sm font-black mb-1">${esc(t(st.reg ? 'regT' : 'loginT'))}</div><div class="text-[11px] opacity-70 mb-2">${esc(t('hint'))}</div>
      <div class="space-y-2">${input('nick', st.nick, st.reg ? t('nick') : t('loginPh'), 'text', go)}${input('pass', st.pass, t('pass'), 'password', go)}</div>${err}
      <div class="flex flex-wrap items-center gap-2 mt-3">${btn(B.amber, go, esc(t(st.reg ? 'signUp' : 'signIn')), st.busy ? 'disabled style="opacity:.5"' : '')}
      <button onclick="SMOnline.toggleReg()" class="text-[11px] font-bold underline opacity-70">${esc(t(st.reg ? 'toLogin' : 'toReg'))}</button></div></div>`;
  }
  function searchBlock() {
    let res = '';
    if (st.results) {
      res = st.results.length ? `<div class="space-y-1.5 mt-2">${st.results.map((u) => {
        const act = u.relation === 'none' ? btn(B.amber, `SMOnline.request(${u.id})`, '＋ ' + esc(t('add')))
          : u.relation === 'friend' ? `<span class="text-[10px] font-bold opacity-60">${esc(t('isFriend'))}</span>`
          : u.relation === 'outgoing' ? `<span class="text-[10px] font-bold opacity-60">${esc(t('sent'))}</span>`
          : btn(B.green, `SMOnline.accept(${u.id})`, esc(t('accept')));
        return row(who(u, titleLine(u)) + act);
      }).join('')}</div>` : `<div class="text-xs opacity-60 mt-2">${esc(t('noResults'))}</div>`;
    }
    return `${secT(esc(t('searchT')))}<div class="flex gap-2">${input('q', st.q, t('searchPh'), 'text', 'SMOnline.search()')}${btn(B.amber, 'SMOnline.search()', esc(t('find')))}</div>
      ${st.err ? `<div class="text-xs font-bold text-rose-500 mt-1">${esc(st.err)}</div>` : ''}${res}`;
  }
  function socialHTML() {
    const fr = st.friends.slice().sort((a, b) => (rank[statusOfFriend(a).state] - rank[statusOfFriend(b).state]) || a.tag.localeCompare(b.tag));
    return accountBlock() + searchBlock()
      + (st.incoming.length ? secT(`${esc(t('incoming'))} (${st.incoming.length})`) + `<div class="space-y-1.5">${st.incoming.map((u) => row(who(u, titleLine(u)) + `<div class="flex gap-1.5 shrink-0">${btn(B.green, `SMOnline.accept(${u.id})`, '✔')}${btn(B.gray, `SMOnline.decline(${u.id})`, '✕')}</div>`)).join('')}</div>` : '')
      + secT(`${esc(t('friendsT'))} (${st.friends.length})`) + (fr.length ? `<div class="space-y-1.5">${fr.map(friendRow).join('')}</div>` : `<div class="text-xs opacity-60">${esc(t('noFriends'))}</div>`)
      + (st.outgoing.length ? secT(`${esc(t('outgoing'))} (${st.outgoing.length})`) + `<div class="space-y-1.5">${st.outgoing.map((u) => row(who(u, titleLine(u)) + btn(B.gray, `SMOnline.remove(${u.id},false)`, esc(t('cancel'))))).join('')}</div>` : '');
  }
  const banner = (txt, withRetry) => `<div class="rounded-xl p-2.5 mb-3 text-[11px] font-bold bg-amber-500/10 border border-amber-500/40 text-amber-600 dark:text-amber-400 flex items-center justify-between gap-2"><span>${esc(txt)}</span>${withRetry ? btn(B.gray, 'SMOnline.retry()', esc(t('retry'))) : ''}</div>`;

  /** Вызывается профилем вместо старой демо-вкладки. fallback — оригинальная локальная вкладка. */
  function wrapTab(fallback) {
    if (st.net === 'checking') return banner(t('connecting'), false) + fallback();
    if (st.net === 'local') return banner(t('local'), true) + fallback();
    return st.user ? socialHTML() : authForm();
  }

  // ───────────────────────── перерисовка с сохранением фокуса ─────────────────────────
  function softRefresh() {
    const ae = document.activeElement, id = ae && ae.id && ae.id.indexOf('sm-soc-') === 0 ? ae.id : null;
    const pos = id ? [ae.selectionStart, ae.selectionEnd] : null;
    prof.refresh();
    if (id) { const e = $(id); if (e) { e.focus(); try { e.setSelectionRange(pos[0], pos[1]); } catch (_) {} } }
    updateDot();
  }
  function updateDot() {
    const b = $('sm-stats-btn'); if (!b) return;
    b.style.position = 'relative';
    let d = $('sm-soc-dot');
    if (!d) { d = document.createElement('span'); d.id = 'sm-soc-dot'; d.style.cssText = 'position:absolute;top:-5px;right:-5px;min-width:16px;height:16px;padding:0 4px;border-radius:9px;background:#ef4444;color:#fff;font-size:10px;font-weight:900;line-height:16px;text-align:center;display:none'; b.appendChild(d); }
    const n = st.incoming.length; d.textContent = n; d.style.display = n ? 'block' : 'none';
  }
  const badgeHTML = () => st.incoming.length ? ` <span style="display:inline-block;min-width:16px;padding:0 4px;border-radius:9px;background:#ef4444;color:#fff;font-size:10px;line-height:16px;text-align:center">${st.incoming.length}</span>` : '';

  // ───────────────────────── публичный API ─────────────────────────
  async function guard(fn) { st.err = ''; try { return await fn(); } catch (e) { st.err = errText(e.code); softRefresh(); } }
  const SMOnline = {
    t, modeName, state: st,
    get online() { return st.net === 'online'; }, get user() { return st.user; }, get match() { return st.match; },
    // ссылки для разметки
    wrapTab, badgeHTML, markDirty,
    // поля форм
    field(k, v) { st[k] = v; },
    toggleReg() { st.reg = !st.reg; st.err = ''; softRefresh(); },
    async submit() {
      if (st.busy) return; st.busy = true; st.err = ''; softRefresh();
      try {
        const nick = st.nick.trim();
        const res = await api(st.reg ? '/api/auth/register' : '/api/auth/login', { method: 'POST', auth: false, body: st.reg ? { username: nick, password: st.pass } : { login: nick, password: st.pass } });
        await onAuthed(res);
      } catch (e) { st.err = errText(e.code); }
      st.busy = false; softRefresh();
    },
    logout() { forgetSession(); },
    retry() { st.net = 'checking'; softRefresh(); boot(); },
    search() {
      const q = st.q.trim(); if (!q) return;
      return guard(async () => { const r = await api('/api/users/search?q=' + encodeURIComponent(q)); st.results = r.results; softRefresh(); });
    },
    request(id) { return guard(async () => { await api('/api/friends/request', { method: 'POST', body: { userId: id } }); if (st.results) st.results.forEach((u) => { if (u.id === id) u.relation = 'outgoing'; }); await loadFriends(); }); },
    accept(id) { return guard(async () => { await api(`/api/friends/${id}/accept`, { method: 'POST' }); if (st.results) st.results.forEach((u) => { if (u.id === id) u.relation = 'friend'; }); await loadFriends(); }); },
    decline(id) { return guard(async () => { await api(`/api/friends/${id}/decline`, { method: 'POST' }); await loadFriends(); }); },
    remove(id, confirmIt) {
      if (confirmIt && !window.confirm(t('confirmRm'))) return;
      return guard(async () => { await api(`/api/friends/${id}`, { method: 'DELETE' }); await loadFriends(); });
    },
    invite, respondInvite,
    // ── для разработчиков режимов ──
    /** Зарегистрировать мультиплеерный режим. opts: { icon, invitable=true, screens:[id,...], start(match, net), event(data, match), end(match, reason) } */
    registerMode(id, opts) { modes[id] = { invitable: true, ...opts }; softRefresh(); },
    /** Сообщить серверу, что игрок сейчас в режиме (для статуса друзьям). null — в меню. */
    setPresence,
    net,
    /** Скины «Футбольных шахматов» (синхронизируются с аккаунтом). */
    getChessSkins() { return jget(LS.chess, {}); },
    setChessSkins(obj) { jset(LS.chess, obj || {}); markDirty(); },
    setServerUrl(url) { if (url) localStorage.setItem(LS.srv, url); else localStorage.removeItem(LS.srv); st.net = 'checking'; boot(); },
  };
  window.SMOnline = SMOnline;
  window.smSync = markDirty;                                  // дергается из saveP() / save() игры

  // «Слепая дуэль» — встроенный мультиплеерный режим (хуки blindDuel.net* добавлены в игру патчем)
  if (window.blindDuel && blindDuel.netStart) {
    SMOnline.registerMode('blind-duel', {
      icon: '⚔', invitable: true, screens: ['screen-bd'],
      start: (m, n) => blindDuel.netStart(m, n), event: (d) => blindDuel.netEvent(d), end: () => blindDuel.netEnd(),
    });
  }

  // ───────────────────────── запуск ─────────────────────────
  let retryTimer = 0;
  async function boot() {
    clearTimeout(retryTimer);
    const ok = await detectServer();
    st.net = ok ? 'online' : 'local';
    if (ok && st.token) {
      try { const me = await api('/api/me'); st.user = me.user; remember(); setIdentity(me.user.tag); await initialSync(); await loadFriends(); connectSocket(); }
      catch (e) { if (e.status === 401) forgetSession(); }
    }
    if (!ok) retryTimer = setTimeout(boot, 30000);           // периодически пробуем подключиться снова
    softRefresh();
  }
  window.addEventListener('pagehide', () => { if (dirty && st.user && st.net === 'online') push(true); });
  window.addEventListener('online', () => { if (st.net === 'local') boot(); });
  const _al = app.applyTranslations.bind(app);
  app.applyTranslations = () => { _al(); softRefresh(); };
  boot();
})();
