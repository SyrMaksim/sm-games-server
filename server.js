'use strict';
require('dotenv').config();

const fs = require('fs');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
const { db, DATA_DIR } = require('./db');

const PORT = Number(process.env.PORT) || 3000;
const GAME_FILE = 'index.html';
const MODES = ['blind-duel', 'football-chess'];       // режимы, в которые можно приглашать
const INVITE_TTL_MS = 60_000;

// ───────────────────────── JWT secret ─────────────────────────
function loadSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  const f = path.join(DATA_DIR, '.jwt_secret');
  try { return fs.readFileSync(f, 'utf8').trim(); } catch (_) {
    const s = crypto.randomBytes(48).toString('hex');
    fs.writeFileSync(f, s, { mode: 0o600 });
    return s;
  }
}
const JWT_SECRET = loadSecret();
const signToken = (u) => jwt.sign({ sub: u.id, u: u.username }, JWT_SECRET, { expiresIn: '30d' });
const DUMMY_HASH = bcrypt.hashSync('dummy-password', 10);   // чтобы не выдавать, существует ли логин

// ───────────────────────── helpers ─────────────────────────
const J = (s) => { try { const v = JSON.parse(s); return v && typeof v === 'object' ? v : {}; } catch (_) { return {}; } };
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const BAD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const tagOf = (u) => `${u.username}#${String(u.tag).padStart(4, '0')}`;
const publicUser = (u) => ({ id: u.id, username: u.username, tag: tagOf(u) });

/** Рекурсивно чистит объект от опасных ключей и ограничивает глубину. */
function clean(v, depth = 0) {
  if (depth > 6) return undefined;
  if (Array.isArray(v)) return v.slice(0, 2000).map((x) => clean(x, depth + 1));
  if (isObj(v)) {
    const o = {};
    for (const k of Object.keys(v).slice(0, 2000)) if (!BAD_KEYS.has(k)) o[k] = clean(v[k], depth + 1);
    return o;
  }
  if (typeof v === 'string') return v.slice(0, 200);
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  if (typeof v === 'boolean' || v === null) return v;
  return undefined;
}

/** Объединение «по максимуму»: числа → max, массивы → union, объекты → рекурсивно. */
function mergeMax(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
  if (Array.isArray(a) && Array.isArray(b)) return [...new Set([...a, ...b])];
  if (isObj(a) && isObj(b)) {
    const o = { ...a };
    for (const k of Object.keys(b)) {
      if (BAD_KEYS.has(k)) continue;
      o[k] = k in a ? mergeMax(a[k], b[k]) : b[k];
    }
    return o;
  }
  return b === undefined ? a : b;
}

// ───────────────────────── prepared statements ─────────────────────────
const q = {
  userById: db.prepare('SELECT * FROM users WHERE id = ?'),
  userByName: db.prepare('SELECT * FROM users WHERE username = ? COLLATE NOCASE'),
  insertUser: db.prepare('INSERT INTO users (username, tag, pass_hash, created_at) VALUES (?, ?, ?, ?)'),
  insertProgress: db.prepare('INSERT INTO progress (user_id, updated_at) VALUES (?, ?)'),
  touchUser: db.prepare('UPDATE users SET last_seen = ? WHERE id = ?'),
  progress: db.prepare('SELECT * FROM progress WHERE user_id = ?'),
  saveProgress: db.prepare(`UPDATE progress SET rev = ?, client_ts = ?, gems = ?, freezes = ?, inventory = ?, equipped = ?,
                            streak = ?, achievements = ?, chess_skins = ?, updated_at = ? WHERE user_id = ?`),
  profile: db.prepare(`SELECT u.id, u.username, u.tag, p.equipped, p.achievements, p.streak
                       FROM users u LEFT JOIN progress p ON p.user_id = u.id WHERE u.id = ?`),
  friends: db.prepare(`SELECT u.id, u.username, u.tag, p.equipped, p.achievements, p.streak
                       FROM friendships f
                       JOIN users u ON u.id = CASE WHEN f.requester_id = @me THEN f.addressee_id ELSE f.requester_id END
                       LEFT JOIN progress p ON p.user_id = u.id
                       WHERE f.status = 'accepted' AND (f.requester_id = @me OR f.addressee_id = @me)`),
  incoming: db.prepare(`SELECT u.id, u.username, u.tag, p.equipped, p.achievements, p.streak
                        FROM friendships f JOIN users u ON u.id = f.requester_id LEFT JOIN progress p ON p.user_id = u.id
                        WHERE f.addressee_id = ? AND f.status = 'pending' ORDER BY f.created_at DESC`),
  outgoing: db.prepare(`SELECT u.id, u.username, u.tag, p.equipped, p.achievements, p.streak
                        FROM friendships f JOIN users u ON u.id = f.addressee_id LEFT JOIN progress p ON p.user_id = u.id
                        WHERE f.requester_id = ? AND f.status = 'pending' ORDER BY f.created_at DESC`),
  pair: db.prepare(`SELECT * FROM friendships WHERE (requester_id = ? AND addressee_id = ?) OR (requester_id = ? AND addressee_id = ?)`),
  insertReq: db.prepare(`INSERT INTO friendships (requester_id, addressee_id, status, created_at) VALUES (?, ?, 'pending', ?)`),
  accept: db.prepare(`UPDATE friendships SET status = 'accepted', responded_at = ? WHERE id = ?`),
  delById: db.prepare('DELETE FROM friendships WHERE id = ?'),
  searchTag: db.prepare('SELECT id, username, tag FROM users WHERE tag = ? AND id <> ? LIMIT 20'),
  searchExact: db.prepare('SELECT id, username, tag FROM users WHERE username = ? COLLATE NOCASE AND tag = ? AND id <> ?'),
  searchPrefix: db.prepare(`SELECT id, username, tag FROM users WHERE username LIKE ? ESCAPE '\\' AND id <> ? ORDER BY username LIMIT 20`),
};

function profileRow(r) {
  const eq = J(r.equipped), ach = J(r.achievements), st = J(r.streak);
  return {
    id: r.id, username: r.username, tag: tagOf(r),
    equipped: { frame: eq.frame || '', title: eq.title || '', badge: eq.badge || '', avatar: eq.avatar || '⚽' },
    achievements: Object.keys(ach.unlocked || {}).length,
    streak: Number(st.count) || 0, bestStreak: Number(st.best) || 0,
  };
}
const getProfile = (id) => { const r = q.profile.get(id); return r ? profileRow(r) : null; };
const friendIds = (id) => q.friends.all({ me: id }).map((r) => r.id);
const areFriends = (a, b) => q.pair.all(a, b, b, a).some((r) => r.status === 'accepted');

// ───────────────────────── progress ─────────────────────────
function rowToProgress(r) {
  return {
    rev: r.rev, clientTs: r.client_ts, gems: r.gems, freezes: r.freezes,
    inventory: J(r.inventory), equipped: J(r.equipped), streak: J(r.streak),
    achievements: J(r.achievements), chessSkins: J(r.chess_skins), updatedAt: r.updated_at,
  };
}
const ID_RE = /^[\w-]{1,32}$/;
const clampInt = (v, lo, hi, def) => { v = Math.floor(Number(v)); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def; };

/** Валидирует то, что прислал клиент. Возвращает чистый объект или null. */
function sanitizeProgress(b) {
  if (!isObj(b)) return null;
  const inv = isObj(b.inventory) ? b.inventory : {};
  const arr = (k) => [...new Set((Array.isArray(inv[k]) ? inv[k] : []).filter((x) => typeof x === 'string' && ID_RE.test(x)))].slice(0, 200);
  const eqIn = isObj(b.equipped) ? b.equipped : {};
  const eqv = (v, def) => (typeof v === 'string' && v.length <= 40 ? v : def);
  const st = isObj(b.streak) ? b.streak : {};
  const ach = isObj(b.achievements) ? b.achievements : {};
  const out = {
    gems: clampInt(b.gems, 0, 1_000_000, 0),
    freezes: clampInt(b.freezes, 0, 999, 0),
    inventory: { frames: arr('frames'), titles: arr('titles'), badges: arr('badges'), avatars: arr('avatars') },
    equipped: { frame: eqv(eqIn.frame, ''), title: eqv(eqIn.title, ''), badge: eqv(eqIn.badge, ''), avatar: eqv(eqIn.avatar, '⚽') },
    streak: {
      count: clampInt(st.count, 0, 100000, 0), best: clampInt(st.best, 0, 100000, 0),
      last: typeof st.last === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(st.last) ? st.last : '',
    },
    achievements: {
      unlocked: clean(isObj(ach.unlocked) ? ach.unlocked : {}),
      progress: clean(isObj(ach.progress) ? ach.progress : {}),
      stats: clean(isObj(ach.stats) ? ach.stats : {}),
    },
    chessSkins: clean(isObj(b.chessSkins) ? b.chessSkins : {}),
  };
  if (JSON.stringify(out).length > 150_000) return null;
  return out;
}

/**
 * Слияние состояния клиента с серверным.
 *  • коллекции (предметы, достижения, статистика) — объединяются без потерь;
 *  • скаляры (гемы, заморозки, экипировка, серия) — побеждает клиент, если он синхронизирован с последней
 *    ревизией сервера (baseRev === rev) или сервер пуст; при конфликте — тот, у кого свежее время изменения.
 */
const REMOVED_ACH = ['chess_haaland', 'chess_bot1500'];   // achievements deleted from the game
const dropRemoved = (o) => { REMOVED_ACH.forEach((k) => delete o[k]); return o; };

function mergeProgress(cur, inc, baseRev, ts) {
  const clientWins = cur.rev === 0 || baseRev === cur.rev || ts >= cur.clientTs;
  const sc = clientWins ? inc : cur;
  const invKeys = ['frames', 'titles', 'badges', 'avatars'];
  const inventory = {};
  for (const k of invKeys) inventory[k] = [...new Set([...(cur.inventory[k] || []), ...(inc.inventory[k] || [])])].slice(0, 200);
  const ca = cur.achievements, ia = inc.achievements;
  const equipped = { ...sc.equipped };
  // нельзя экипировать то, чего нет в инвентаре
  const slot = { frame: 'frames', title: 'titles', badge: 'badges', avatar: 'avatars' };
  for (const [s, k] of Object.entries(slot)) {
    if (equipped[s] && !inventory[k].includes(equipped[s]) && !(s === 'avatar' && !/^[\w-]+$/.test(equipped[s]))) equipped[s] = s === 'avatar' ? '⚽' : '';
  }
  return {
    gems: sc.gems, freezes: sc.freezes, equipped, streak: { ...sc.streak },
    inventory,
    achievements: {
      unlocked: dropRemoved({ ...(ia.unlocked || {}), ...(ca.unlocked || {}) }),
      progress: dropRemoved(mergeMax(ca.progress || {}, ia.progress || {})),
      stats: mergeMax(ca.stats || {}, ia.stats || {}),
    },
    chessSkins: clientWins ? { ...(cur.chessSkins || {}), ...inc.chessSkins } : { ...inc.chessSkins, ...(cur.chessSkins || {}) },
  };
}

const writeProgress = db.transaction((uid, body) => {
  const inc = sanitizeProgress(body);
  if (!inc) return null;
  const cur = rowToProgress(q.progress.get(uid));
  const merged = mergeProgress(cur, inc, Number(body.baseRev) || 0, Number(body.ts) || 0);
  const rev = cur.rev + 1, now = Date.now();
  const clientTs = Math.max(Number(body.ts) || 0, 0) || cur.clientTs;
  q.saveProgress.run(rev, clientTs, merged.gems, merged.freezes, JSON.stringify(merged.inventory), JSON.stringify(merged.equipped),
    JSON.stringify(merged.streak), JSON.stringify(merged.achievements), JSON.stringify(merged.chessSkins), now, uid);
  return rowToProgress(q.progress.get(uid));
});

// ───────────────────────── app / http ─────────────────────────
const app = express();
if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '200kb' }));

const authLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 30, standardHeaders: true, legacyHeaders: false, message: { error: 'rate_limited' } });
const apiLimiter = rateLimit({ windowMs: 60_000, limit: 240, standardHeaders: true, legacyHeaders: false, message: { error: 'rate_limited' } });
app.use('/api', apiLimiter);

app.get('/api/health', (_req, res) => res.json({ ok: true, app: 'sm-games-server', version: 1, time: Date.now() }));

function auth(req, res, next) {
  const h = req.headers.authorization || '';
  try {
    const pl = jwt.verify(h.startsWith('Bearer ') ? h.slice(7) : '', JWT_SECRET);
    const u = q.userById.get(pl.sub);
    if (!u) throw new Error('no user');
    req.user = u;
    next();
  } catch (_) { res.status(401).json({ error: 'unauthorized' }); }
}

const NAME_RE = /^[\p{L}\p{N}_]{3,16}$/u;
function validCreds(username, password) {
  if (typeof username !== 'string' || !NAME_RE.test(username)) return 'invalid_username';
  if (typeof password !== 'string' || password.length < 6 || Buffer.byteLength(password) > 72) return 'invalid_password';
  return null;
}

app.post('/api/auth/register', authLimiter, async (req, res) => {
  const { username, password } = req.body || {};
  const bad = validCreds(username, password);
  if (bad) return res.status(400).json({ error: bad });
  if (q.userByName.get(username)) return res.status(409).json({ error: 'user_exists' });
  const hash = await bcrypt.hash(password, 11);
  try {
    const user = db.transaction(() => {
      const tag = 1000 + crypto.randomInt(9000);                       // 1000–9999 → Nickname#4821
      const { lastInsertRowid: id } = q.insertUser.run(username, tag, hash, Date.now());
      q.insertProgress.run(id, Date.now());
      return q.userById.get(id);
    })();
    res.status(201).json({ token: signToken(user), user: publicUser(user), progress: rowToProgress(q.progress.get(user.id)) });
  } catch (e) {
    if (String(e.code).startsWith('SQLITE_CONSTRAINT')) return res.status(409).json({ error: 'user_exists' });
    console.error(e); res.status(500).json({ error: 'server_error' });
  }
});

app.post('/api/auth/login', authLimiter, async (req, res) => {
  const { login, password } = req.body || {};
  if (typeof login !== 'string' || typeof password !== 'string' || !login || password.length > 72) return res.status(400).json({ error: 'bad_credentials' });
  const [name, tagPart] = login.trim().split('#');
  const user = q.userByName.get(name);
  const ok = await bcrypt.compare(password, user ? user.pass_hash : DUMMY_HASH);
  const tagOk = !tagPart || (user && String(user.tag).padStart(4, '0') === tagPart);
  if (!user || !ok || !tagOk) return res.status(401).json({ error: 'bad_credentials' });
  q.touchUser.run(Date.now(), user.id);
  res.json({ token: signToken(user), user: publicUser(user), progress: rowToProgress(q.progress.get(user.id)) });
});

app.get('/api/me', auth, (req, res) => res.json({ user: publicUser(req.user), progress: rowToProgress(q.progress.get(req.user.id)) }));

app.get('/api/progress', auth, (req, res) => res.json({ progress: rowToProgress(q.progress.get(req.user.id)) }));
app.put('/api/progress', auth, (req, res) => {
  const p = writeProgress(req.user.id, req.body);
  if (!p) return res.status(400).json({ error: 'invalid_progress' });
  notifyFriendsChanged(req.user.id, false);           // друзья видят свежую рамку/титул
  res.json({ progress: p });
});

// ── поиск игроков ──
const likeEsc = (s) => s.replace(/[\\%_]/g, (c) => '\\' + c);
app.get('/api/users/search', auth, (req, res) => {
  const raw = String(req.query.q || '').trim().slice(0, 40);
  if (!raw) return res.json({ results: [] });
  const me = req.user.id;
  let rows = [];
  let m;
  if ((m = raw.match(/^#?(\d{4})$/))) rows = q.searchTag.all(Number(m[1]), me);
  else if ((m = raw.match(/^(.+)#(\d{1,4})$/))) rows = q.searchExact.all(m[1], Number(m[2]), me);
  else if (raw.length >= 2) rows = q.searchPrefix.all(likeEsc(raw) + '%', me);
  const results = rows.map((u) => {
    const rel = q.pair.all(me, u.id, u.id, me)[0];
    const relation = !rel ? 'none' : rel.status === 'accepted' ? 'friend' : rel.requester_id === me ? 'outgoing' : 'incoming';
    return { ...getProfile(u.id), relation };
  });
  res.json({ results });
});

// ── друзья ──
app.get('/api/friends', auth, (req, res) => {
  const me = req.user.id;
  const withStatus = (r) => ({ ...profileRow(r), ...statusOf(r.id) });
  res.json({
    friends: q.friends.all({ me }).map(withStatus),
    incoming: q.incoming.all(me).map(profileRow),
    outgoing: q.outgoing.all(me).map(profileRow),
  });
});

app.post('/api/friends/request', auth, (req, res) => {
  const me = req.user.id, other = Number(req.body && req.body.userId);
  if (!Number.isInteger(other) || !q.userById.get(other)) return res.status(404).json({ error: 'not_found' });
  if (other === me) return res.status(400).json({ error: 'self' });
  const rel = q.pair.all(me, other, other, me)[0];
  if (rel) {
    if (rel.status === 'accepted') return res.status(409).json({ error: 'already_friends' });
    if (rel.requester_id === me) return res.status(409).json({ error: 'already_requested' });
    q.accept.run(Date.now(), rel.id);                       // встречная заявка → сразу дружба
    notifyFriendsChanged(me, true, other);
    return res.json({ ok: true, status: 'accepted' });
  }
  q.insertReq.run(me, other, Date.now());
  notifyFriendsChanged(me, true, other);
  res.status(201).json({ ok: true, status: 'pending' });
});

app.post('/api/friends/:id/accept', auth, (req, res) => {
  const me = req.user.id, other = Number(req.params.id);
  const rel = q.pair.all(other, me, me, other).find((r) => r.status === 'pending' && r.requester_id === other && r.addressee_id === me);
  if (!rel) return res.status(404).json({ error: 'not_found' });
  q.accept.run(Date.now(), rel.id);
  notifyFriendsChanged(me, true, other);
  broadcastPresence(me); broadcastPresence(other);
  res.json({ ok: true });
});

app.post('/api/friends/:id/decline', auth, (req, res) => {
  const me = req.user.id, other = Number(req.params.id);
  const rel = q.pair.all(other, me, me, other).find((r) => r.status === 'pending' && r.requester_id === other);
  if (!rel) return res.status(404).json({ error: 'not_found' });
  q.delById.run(rel.id);
  notifyFriendsChanged(me, true, other);
  res.json({ ok: true });
});

// удалить из друзей ИЛИ отозвать свою исходящую заявку
app.delete('/api/friends/:id', auth, (req, res) => {
  const me = req.user.id, other = Number(req.params.id);
  const rel = q.pair.all(me, other, other, me).find((r) => r.status === 'accepted' || r.requester_id === me);
  if (!rel) return res.status(404).json({ error: 'not_found' });
  q.delById.run(rel.id);
  cancelInvitesBetween(me, other);
  notifyFriendsChanged(me, true, other);
  res.json({ ok: true });
});

// ── статика: сама игра и клиентский модуль ──
const PUBLIC = path.join(__dirname, 'public');
// старая ссылка на файл игры продолжает работать
app.get(['/SM games 1.1.html', '/SM%20games%201.1.html'], (_req, res) => res.redirect('/'));
app.use(express.static(PUBLIC, { index: GAME_FILE }));
app.use('/api', (_req, res) => res.status(404).json({ error: 'not_found' }));

// ───────────────────────── Socket.IO ─────────────────────────
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.CORS_ORIGIN || '*' }, maxHttpBufferSize: 64 * 1024 });

const online = new Map();      // userId -> Set(socketId)
const solo = new Map();        // userId -> режим, который клиент сообщил о себе (одиночная игра)
const roomOf = new Map();      // userId -> roomId
const rooms = new Map();       // roomId -> { id, mode, players:[uid,uid], createdAt }
const invites = new Map();     // inviteId -> { id, from, to, mode, timer }

function statusOf(uid) {
  if (!online.has(uid)) return { state: 'offline', mode: null };
  const rid = roomOf.get(uid);
  if (rid && rooms.has(rid)) return { state: 'in_match', mode: rooms.get(rid).mode };
  if (solo.get(uid)) return { state: 'in_match', mode: solo.get(uid) };
  return { state: 'online', mode: null };
}
const toUser = (uid) => io.to('u:' + uid);

function broadcastPresence(uid) {
  const st = { userId: uid, ...statusOf(uid) };
  for (const fid of friendIds(uid)) toUser(fid).emit('presence', st);
  toUser(uid).emit('presence', st);
}
function presenceMapFor(uid) {
  const m = {};
  for (const fid of friendIds(uid)) m[fid] = statusOf(fid);
  return m;
}
/** Сообщает клиентам, что надо перезагрузить списки друзей/заявок. */
function notifyFriendsChanged(me, includeMe, other) {
  if (includeMe) toUser(me).emit('friends:update', { by: me });
  if (other) toUser(other).emit('friends:update', { by: me });
  if (!other) for (const fid of friendIds(me)) toUser(fid).emit('friends:update', { by: me, silent: true });
}

function dropInvite(id, status, notifyFrom = true, notifyTo = true) {
  const inv = invites.get(id);
  if (!inv) return;
  clearTimeout(inv.timer);
  invites.delete(id);
  if (notifyFrom) toUser(inv.from).emit('invite:result', { id, status, to: inv.to, mode: inv.mode });
  if (notifyTo) toUser(inv.to).emit('invite:closed', { id, status });
}
function cancelInvitesOf(uid, status = 'cancelled') {
  for (const inv of [...invites.values()]) if (inv.from === uid || inv.to === uid) dropInvite(inv.id, status);
}
function cancelInvitesBetween(a, b) {
  for (const inv of [...invites.values()]) if ((inv.from === a && inv.to === b) || (inv.from === b && inv.to === a)) dropInvite(inv.id, 'cancelled');
}

function endRoom(roomId, reason, byUid) {
  const r = rooms.get(roomId);
  if (!r) return;
  rooms.delete(roomId);
  for (const uid of r.players) {
    roomOf.delete(uid);
    toUser(uid).emit('match:ended', { roomId, reason, by: byUid || null });
  }
  for (const uid of r.players) broadcastPresence(uid);
}

io.use((socket, next) => {
  try {
    const pl = jwt.verify((socket.handshake.auth && socket.handshake.auth.token) || '', JWT_SECRET);
    const u = q.userById.get(pl.sub);
    if (!u) throw new Error('no user');
    socket.user = u;
    next();
  } catch (_) { next(new Error('unauthorized')); }
});

io.on('connection', (socket) => {
  const uid = socket.user.id;
  socket.join('u:' + uid);
  if (!online.has(uid)) online.set(uid, new Set());
  online.get(uid).add(socket.id);

  socket.emit('presence:all', presenceMapFor(uid));
  const rid = roomOf.get(uid);                                   // перезаход во время матча
  if (rid && rooms.has(rid)) socket.emit('match:resume', { roomId: rid, mode: rooms.get(rid).mode });
  broadcastPresence(uid);

  // простейший лимит на сообщения сокета
  let budget = 40;
  const refill = setInterval(() => { budget = 40; }, 1000);
  const allow = () => budget-- > 0;

  // клиент сообщает, в каком режиме он играет сейчас (null — в меню)
  socket.on('presence:set', (msg) => {
    if (!allow()) return;
    const mode = msg && typeof msg.mode === 'string' && /^[a-z-]{1,24}$/.test(msg.mode) ? msg.mode : null;
    if (mode) solo.set(uid, mode); else solo.delete(uid);
    broadcastPresence(uid);
  });

  // ── приглашения ──
  socket.on('invite:send', (msg, ack) => {
    const reply = typeof ack === 'function' ? ack : () => {};
    if (!allow()) return reply({ ok: false, error: 'rate_limited' });
    const to = Number(msg && msg.to), mode = msg && msg.mode;
    if (!MODES.includes(mode)) return reply({ ok: false, error: 'bad_mode' });
    if (!Number.isInteger(to) || to === uid || !areFriends(uid, to)) return reply({ ok: false, error: 'not_friends' });
    if (roomOf.has(uid)) return reply({ ok: false, error: 'busy_self' });
    const st = statusOf(to);
    if (st.state === 'offline') return reply({ ok: false, error: 'offline' });
    if (st.state === 'in_match') return reply({ ok: false, error: 'busy' });
    for (const inv of invites.values()) if (inv.from === uid) dropInvite(inv.id, 'cancelled', false, true);   // одно активное приглашение
    const id = crypto.randomBytes(8).toString('hex');
    const timer = setTimeout(() => dropInvite(id, 'expired'), INVITE_TTL_MS);
    invites.set(id, { id, from: uid, to, mode, timer });
    toUser(to).emit('invite:received', { id, mode, from: getProfile(uid), ttl: INVITE_TTL_MS });
    reply({ ok: true, id, ttl: INVITE_TTL_MS });
  });

  socket.on('invite:cancel', (msg) => {
    const inv = invites.get(msg && msg.id);
    if (inv && inv.from === uid) dropInvite(inv.id, 'cancelled', false, true);
  });

  socket.on('invite:respond', (msg, ack) => {
    const reply = typeof ack === 'function' ? ack : () => {};
    const inv = invites.get(msg && msg.id);
    if (!inv || inv.to !== uid) return reply({ ok: false, error: 'expired' });
    if (!msg.accept) { dropInvite(inv.id, 'declined'); return reply({ ok: true }); }
    if (!online.has(inv.from)) { dropInvite(inv.id, 'offline'); return reply({ ok: false, error: 'offline' }); }
    if (roomOf.has(inv.from) || roomOf.has(uid)) { dropInvite(inv.id, 'busy'); return reply({ ok: false, error: 'busy' }); }

    const roomId = crypto.randomBytes(6).toString('hex');
    const players = [inv.from, inv.to];                          // players[0] — хост (пригласивший)
    rooms.set(roomId, { id: roomId, mode: inv.mode, players, createdAt: Date.now() });
    for (const p of players) { roomOf.set(p, roomId); solo.delete(p); }
    const seed = crypto.randomInt(1, 2 ** 31 - 1);               // общий seed → одинаковая «случайность» у обоих клиентов
    const payload = { roomId, mode: inv.mode, seed, host: inv.from, players: players.map(getProfile) };
    dropInvite(inv.id, 'accepted', true, false);
    for (const p of players) toUser(p).emit('match:start', payload);
    for (const p of players) broadcastPresence(p);
    reply({ ok: true, roomId });
  });

  // ── сообщения внутри матча (сервер только пересылает) ──
  socket.on('match:event', (msg) => {
    if (!allow() || !msg) return;
    const r = rooms.get(msg.roomId);
    if (!r || !r.players.includes(uid)) return;
    if (JSON.stringify(msg.data || null).length > 4096) return;
    const other = r.players.find((p) => p !== uid);
    toUser(other).emit('match:event', { roomId: r.id, from: uid, data: msg.data });
  });
  socket.on('match:leave', (msg) => {
    const r = rooms.get(msg && msg.roomId);
    if (r && r.players.includes(uid)) endRoom(r.id, 'left', uid);
  });

  socket.on('disconnect', () => {
    clearInterval(refill);
    const set = online.get(uid);
    if (set) { set.delete(socket.id); if (set.size) return; }
    online.delete(uid);
    solo.delete(uid);
    cancelInvitesOf(uid);
    const r = roomOf.get(uid);
    if (r) endRoom(r, 'disconnected', uid);
    q.touchUser.run(Date.now(), uid);
    broadcastPresence(uid);
  });
});

server.listen(PORT, () => {
  console.log(`SM Games server → http://localhost:${PORT}`);
  console.log(`База данных: ${path.join(DATA_DIR, 'smgames.db')}`);
  if (!fs.existsSync(path.join(PUBLIC, GAME_FILE))) console.log(`(!) Не найден public/${GAME_FILE} — см. README`);
});

function shutdown() { io.close(); server.close(() => { db.close(); process.exit(0); }); setTimeout(() => process.exit(0), 3000).unref(); }
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
