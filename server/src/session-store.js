import session from 'express-session';
import { database } from './database.js';

database.exec(`
  CREATE TABLE IF NOT EXISTS sessions (
    sid TEXT PRIMARY KEY,
    expires INTEGER NOT NULL,
    data TEXT NOT NULL
  )
`);
database.exec('CREATE INDEX IF NOT EXISTS sessions_expiry_idx ON sessions(expires)');

function sessionExpiry(sessionData) {
  const expiresAt = sessionData.cookie?.expires
    ? new Date(sessionData.cookie.expires).getTime()
    : Date.now() + (sessionData.cookie?.maxAge ?? 24 * 60 * 60 * 1000);
  return Number.isFinite(expiresAt) ? expiresAt : Date.now() + 24 * 60 * 60 * 1000;
}

export class SQLiteSessionStore extends session.Store {
  get(sessionId, callback) {
    try {
      const row = database.prepare('SELECT expires, data FROM sessions WHERE sid = ?').get(sessionId);
      if (!row) return callback(null, null);
      if (row.expires <= Date.now()) {
        database.prepare('DELETE FROM sessions WHERE sid = ?').run(sessionId);
        return callback(null, null);
      }
      callback(null, JSON.parse(row.data));
    } catch (error) {
      callback(error);
    }
  }

  set(sessionId, sessionData, callback) {
    try {
      const expires = sessionExpiry(sessionData);
      database.prepare('INSERT OR REPLACE INTO sessions (sid, expires, data) VALUES (?, ?, ?)').run(
        sessionId,
        expires,
        JSON.stringify(sessionData),
      );
      database.prepare('DELETE FROM sessions WHERE expires <= ?').run(Date.now());
      callback?.(null);
    } catch (error) {
      callback?.(error);
    }
  }

  destroy(sessionId, callback) {
    try {
      database.prepare('DELETE FROM sessions WHERE sid = ?').run(sessionId);
      callback?.(null);
    } catch (error) {
      callback?.(error);
    }
  }

  touch(sessionId, sessionData, callback) {
    try {
      database.prepare('UPDATE sessions SET expires = ? WHERE sid = ?').run(sessionExpiry(sessionData), sessionId);
      callback?.(null);
    } catch (error) {
      callback?.(error);
    }
  }
}
