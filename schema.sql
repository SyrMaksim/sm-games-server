-- SM Games · схема БД (SQLite). Применяется автоматически при старте сервера.

CREATE TABLE IF NOT EXISTS users (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  username   TEXT    NOT NULL UNIQUE COLLATE NOCASE,          -- логин / ник (3–16 символов)
  tag        INTEGER NOT NULL CHECK (tag BETWEEN 0 AND 9999), -- публичный тег: Nickname#4821
  pass_hash  TEXT    NOT NULL,                                -- bcrypt
  created_at INTEGER NOT NULL,                                -- unix ms
  last_seen  INTEGER
);
CREATE INDEX IF NOT EXISTS idx_users_tag ON users(tag);

-- Прогресс игрока (один ряд на пользователя). JSON-поля — текст.
CREATE TABLE IF NOT EXISTS progress (
  user_id      INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  rev          INTEGER NOT NULL DEFAULT 0,      -- растёт на каждую запись (для разрешения конфликтов)
  client_ts    INTEGER NOT NULL DEFAULT 0,      -- время последнего изменения по часам клиента
  gems         INTEGER NOT NULL DEFAULT 25,
  freezes      INTEGER NOT NULL DEFAULT 1,
  inventory    TEXT    NOT NULL DEFAULT '{}',   -- {frames:[],titles:[],badges:[],avatars:[]}
  equipped     TEXT    NOT NULL DEFAULT '{}',   -- {frame,title,badge,avatar}
  streak       TEXT    NOT NULL DEFAULT '{}',   -- {count,best,last}
  achievements TEXT    NOT NULL DEFAULT '{}',   -- {unlocked:{},progress:{},stats:{}}
  chess_skins  TEXT    NOT NULL DEFAULT '{}',   -- скины «Футбольных шахмат»
  updated_at   INTEGER NOT NULL DEFAULT 0       -- unix ms (время сервера)
);

-- Дружба: одна строка на пару. pending = заявка, accepted = друзья.
CREATE TABLE IF NOT EXISTS friendships (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  requester_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  addressee_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status       TEXT    NOT NULL CHECK (status IN ('pending','accepted')),
  created_at   INTEGER NOT NULL,
  responded_at INTEGER,
  UNIQUE (requester_id, addressee_id),
  CHECK (requester_id <> addressee_id)
);
CREATE INDEX IF NOT EXISTS idx_fr_addressee ON friendships(addressee_id, status);
CREATE INDEX IF NOT EXISTS idx_fr_requester ON friendships(requester_id, status);
