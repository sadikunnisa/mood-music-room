import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(crypto.scrypt);
const router = express.Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const USERS_FILE = process.env.USERS_FILE || path.join(__dirname, '../../users.json');

// ─── Errors ─────────────────────────────────────────────────────────────────
export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export function sendError(res, err) {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  console.error('Unexpected error:', err);
  return res.status(500).json({ error: 'Server error' });
}

// Express 4 does not catch errors thrown inside async handlers (the request just
// hangs), so every handler goes through this.
export const wrap = (fn) => async (req, res, next) => {
  try { await fn(req, res, next); } catch (err) { sendError(res, err); }
};

// ─── Safe JSON file storage ─────────────────────────────────────────────────
// The old helpers returned [] when a file could not be read. The next save then
// overwrote the file with just one entry — one bad read wiped every account.
// Now: unreadable file => error, the file is left alone and a copy is kept.
export function readJsonArray(file) {
  if (!fs.existsSync(file)) return [];
  const raw = fs.readFileSync(file, 'utf8');
  if (raw.trim() === '') return [];
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) throw new Error('expected a JSON array');
    return data;
  } catch (e) {
    try { fs.copyFileSync(file, `${file}.corrupt-${Date.now()}`); } catch { /* best effort */ }
    throw new HttpError(500, `${path.basename(file)} could not be read; a copy was kept next to it`);
  }
}

// Write to a temp file, then rename: a crash mid-write can't leave half a file.
export function writeJsonAtomic(file, data) {
  const tmp = `${file}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmp, file);
}

const readUsers = () => readJsonArray(USERS_FILE);
const writeUsers = (users) => writeJsonAtomic(USERS_FILE, users);

// ─── Tokens (signed + expiring; the old ones were "random_<userId>" = forgeable) ─
const TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;
let secretCache = null;

// Read lazily so it works whichever order dotenv / imports run in.
function getSecret() {
  if (secretCache) return secretCache;
  if (process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16) {
    secretCache = process.env.AUTH_SECRET;
    return secretCache;
  }
  const file = path.join(path.dirname(USERS_FILE), '.auth-secret');
  try {
    const saved = fs.readFileSync(file, 'utf8').trim();
    if (saved.length >= 32) { secretCache = saved; return secretCache; }
  } catch { /* none yet */ }
  secretCache = crypto.randomBytes(48).toString('hex');
  try {
    fs.writeFileSync(file, secretCache, { mode: 0o600 });
    console.warn('⚠️  AUTH_SECRET is not set. Generated one and saved it to', file,
      '(keep that file private and out of git, or set AUTH_SECRET in .env).');
  } catch {
    console.warn('⚠️  AUTH_SECRET is not set and could not be saved: everyone is logged out on each restart.');
  }
  return secretCache;
}

const sign = (payload) => crypto.createHmac('sha256', getSecret()).update(payload).digest();

export function issueToken(userId) {
  const payload = Buffer.from(JSON.stringify({ uid: userId, exp: Date.now() + TOKEN_TTL_MS })).toString('base64url');
  return `${payload}.${sign(payload).toString('base64url')}`;
}

export function verifyToken(token) {
  if (typeof token !== 'string' || token.length > 1000) return null;
  const parts = token.split('.');
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  const expected = sign(parts[0]);
  const given = Buffer.from(parts[1], 'base64url');
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return null;
  try {
    const { uid, exp } = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    if (typeof uid !== 'string' || typeof exp !== 'number' || exp < Date.now()) return null;
    return { uid };
  } catch { return null; }
}

const publicUser = (u) => ({ id: u.id, username: u.username, display_name: u.displayName });

// Protects a route; sets req.user. Later handlers use req.user.id, never a
// userId sent by the browser.
export const requireAuth = wrap(async (req, _res, next) => {
  const header = req.headers.authorization;
  const token = typeof header === 'string' && header.startsWith('Bearer ') ? header.slice(7) : null;
  const claims = verifyToken(token);
  if (!claims) throw new HttpError(401, 'Please sign in again');
  const user = readUsers().find((u) => u.id === claims.uid);
  if (!user) throw new HttpError(401, 'Please sign in again');
  req.user = publicUser(user);
  next();
});

// ─── Passwords: scrypt + per-user salt (old: one shared-salt SHA-256) ────────
async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString('base64url')}$${key.toString('base64url')}`;
}

const DUMMY_HASH = `scrypt$${Buffer.alloc(16).toString('base64url')}$${Buffer.alloc(64).toString('base64url')}`;

// Returns { ok, legacy }. Existing accounts (old SHA-256 hashes) can still log in
// and are upgraded to scrypt on their next successful login.
async function verifyPassword(password, stored) {
  if (typeof stored === 'string' && stored.startsWith('scrypt$')) {
    const [, salt, key] = stored.split('$');
    const expected = Buffer.from(key, 'base64url');
    const actual = await scrypt(password, Buffer.from(salt, 'base64url'), expected.length);
    return { ok: crypto.timingSafeEqual(actual, expected), legacy: false };
  }
  if (typeof stored === 'string' && /^[0-9a-f]{64}$/.test(stored)) {
    const legacy = crypto.createHash('sha256').update(password + 'moodmusic_salt').digest();
    return { ok: crypto.timingSafeEqual(legacy, Buffer.from(stored, 'hex')), legacy: true };
  }
  return { ok: false, legacy: false };
}

// ─── Limits ─────────────────────────────────────────────────────────────────
const USERNAME_RE = /^[a-z0-9_.-]{3,30}$/;
const MAX_PASSWORD = 200; // scrypt on a huge password is a cheap way to slow the server down

// attempts[key] = timestamps; used for failed logins and for signups
const attempts = new Map();
function tooMany(key, max, windowMs) {
  const now = Date.now();
  const recent = (attempts.get(key) ?? []).filter((t) => now - t < windowMs);
  attempts.set(key, recent);
  return recent.length >= max;
}
function record(key) { attempts.set(key, [...(attempts.get(key) ?? []), Date.now()]); }
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of attempts) if (v.every((t) => now - t > 3_600_000)) attempts.delete(k);
}, 600_000).unref();

const cleanDisplayName = (v, fallback) =>
  String(v ?? '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 40) || fallback;

// ─── POST /api/auth/register ────────────────────────────────────────────────
router.post('/register', wrap(async (req, res) => {
  const { username: rawName, password, displayName } = req.body ?? {};
  if (typeof rawName !== 'string' || typeof password !== 'string' || !rawName || !password) {
    throw new HttpError(400, 'Username and password required');
  }
  const username = rawName.trim().toLowerCase();
  if (!USERNAME_RE.test(username)) {
    throw new HttpError(400, 'Username must be 3–30 characters: letters, numbers, dot, dash or underscore');
  }
  if (password.length < 6) throw new HttpError(400, 'Password must be at least 6 characters');
  if (password.length > MAX_PASSWORD) throw new HttpError(400, `Password must be at most ${MAX_PASSWORD} characters`);
  if (tooMany(`reg|${req.ip}`, 10, 3_600_000)) throw new HttpError(429, 'Too many sign-ups from this network, try later');

  const passwordHash = await hashPassword(password); // slow part first …
  // … then read → check → write with no await in between, so two signups can't interleave.
  const users = readUsers();
  if (users.some((u) => u.username.toLowerCase() === username)) throw new HttpError(409, 'Username already taken');
  const newUser = {
    id: crypto.randomUUID(),
    username,
    displayName: cleanDisplayName(displayName, username),
    password: passwordHash,
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  writeUsers(users);
  record(`reg|${req.ip}`);

  console.log(`✅ New user registered: ${newUser.username}`);
  res.json({ token: issueToken(newUser.id), user: publicUser(newUser) });
}));

// ─── POST /api/auth/login ───────────────────────────────────────────────────
router.post('/login', wrap(async (req, res) => {
  const { username: rawName, password } = req.body ?? {};
  if (typeof rawName !== 'string' || typeof password !== 'string' || !rawName || !password) {
    throw new HttpError(400, 'Username and password required');
  }
  const username = rawName.trim().toLowerCase();
  const failKey = `fail|${req.ip}|${username}`;
  if (tooMany(failKey, 10, 15 * 60_000)) throw new HttpError(429, 'Too many attempts. Try again in 15 minutes');

  const user = readUsers().find((u) => u.username === username);
  // Always do a hash comparison, so "no such user" and "wrong password" take the same time.
  const { ok, legacy } = password.length > MAX_PASSWORD
    ? { ok: false, legacy: false }
    : await verifyPassword(password, user ? user.password : DUMMY_HASH);

  if (!user || !ok) {
    record(failKey);
    throw new HttpError(401, 'Invalid username or password');
  }
  attempts.delete(failKey);

  if (legacy) {
    const upgraded = await hashPassword(password);
    const users = readUsers(); // fresh read, then write immediately
    const current = users.find((u) => u.id === user.id);
    if (current && current.password === user.password) { current.password = upgraded; writeUsers(users); }
  }

  console.log(`✅ User logged in: ${user.username}`);
  res.json({ token: issueToken(user.id), user: publicUser(user) });
}));

// ─── GET /api/auth/me ───────────────────────────────────────────────────────
router.get('/me', requireAuth, (req, res) => res.json(req.user));

export default router;