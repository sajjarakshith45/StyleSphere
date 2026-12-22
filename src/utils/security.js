// Shared security helpers for the Login / Register / Admin pages.
//
// NOTE: StyleSphere is a frontend-only demo (data lives in localStorage), so
// these protections harden the client side as much as is possible. They do NOT
// replace a real backend: for production, move authentication to a server
// (hashing, rate limiting and sessions must be enforced server-side).

/* ------------------------------------------------------------------ */
/* Input sanitising / validation                                       */
/* ------------------------------------------------------------------ */

export const EMAIL_PATTERN =
  /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9-]+(?:\.[A-Z0-9-]+)+$/i;
export const NAME_PATTERN = /^[\p{L}][\p{L}\s.'-]{1,59}$/u;
export const MAX_EMAIL_LENGTH = 254;
export const MAX_PASSWORD_LENGTH = 128;

// Remove control / zero-width characters and normalise unicode.
export const cleanText = (value = "") =>
  String(value)
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001F\u007F\u200B-\u200F\u2028-\u202F\uFEFF]/g, "")
    .normalize("NFC")
    .trim();

export const cleanName = (value) => cleanText(value).replace(/\s+/g, " ");
export const cleanEmail = (value) => cleanText(value).toLowerCase();

export const isValidName = (name) => NAME_PATTERN.test(name);
export const isValidEmail = (email) =>
  email.length <= MAX_EMAIL_LENGTH && EMAIL_PATTERN.test(email);

/* ------------------------------------------------------------------ */
/* Password policy                                                     */
/* ------------------------------------------------------------------ */

const COMMON_PASSWORDS = new Set([
  "password", "password1", "password123", "password@123", "passw0rd",
  "p@ssw0rd", "p@ssword1", "pa$$w0rd", "12345678", "123456789", "1234567890",
  "qwerty123", "qwertyuiop", "qwerty@123", "iloveyou", "welcome1",
  "welcome@123", "admin123", "admin@123", "letmein1", "abc12345",
  "abcd1234", "abc@1234", "changeme", "monkey123", "dragon123",
  "football1", "baseball1", "stylesphere", "stylesphere1", "stylesphere@123",
  "test@123", "india@123", "india123", "user@123", "user1234",
]);

export const passwordRules = (password = "") => ({
  length: password.length >= 8,
  uppercase: /[A-Z]/.test(password),
  lowercase: /[a-z]/.test(password),
  number: /\d/.test(password),
  special: /[^A-Za-z0-9]/.test(password),
});

export const isCommonPassword = (password = "") => {
  const lower = password.toLowerCase();
  return (
    COMMON_PASSWORDS.has(lower) ||
    /^(.)\1+$/.test(password) || // aaaaaaaa
    /^(?:0123456789|1234567890|abcdefghij)/i.test(password) // simple sequences
  );
};

/**
 * Returns an error message, or "" when the password is acceptable.
 * `context` may contain { name, email } so the password cannot just
 * repeat the user's own details.
 */
export const validatePassword = (password, context = {}) => {
  if (typeof password !== "string" || !password) return "Please enter a password.";
  if (password.length > MAX_PASSWORD_LENGTH) {
    return `Password must be at most ${MAX_PASSWORD_LENGTH} characters.`;
  }
  const rules = passwordRules(password);
  if (!Object.values(rules).every(Boolean)) {
    return "Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character.";
  }
  if (isCommonPassword(password)) {
    return "This password is too common. Please choose something harder to guess.";
  }
  const lower = password.toLowerCase();
  const emailName = (context.email || "").split("@")[0].toLowerCase();
  if (emailName.length >= 4 && lower.includes(emailName)) {
    return "Your password must not contain your email address.";
  }
  const firstName = (context.name || "").trim().split(/\s+/)[0]?.toLowerCase();
  if (firstName && firstName.length >= 4 && lower.includes(firstName)) {
    return "Your password must not contain your name.";
  }
  return "";
};

/* ------------------------------------------------------------------ */
/* Password hashing (PBKDF2-SHA256 via Web Crypto, per-user salt)      */
/* ------------------------------------------------------------------ */

const PBKDF2_ITERATIONS = 210_000;

const toB64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const fromB64 = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

const derive = async (password, salt, iterations) => {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  return crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    key,
    256
  );
};

export const hashPassword = async (password) => {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const bits = await derive(password, salt, PBKDF2_ITERATIONS);
  return {
    algo: "pbkdf2-sha256",
    iterations: PBKDF2_ITERATIONS,
    salt: toB64(salt),
    hash: toB64(bits),
  };
};

// Constant-time comparison of two equal-purpose byte strings.
const safeEqual = (a, b) => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
};

export const verifyPassword = async (password, record) => {
  if (!record?.hash || !record?.salt) return false;
  try {
    const bits = await derive(password, fromB64(record.salt), record.iterations);
    return safeEqual(new Uint8Array(bits), fromB64(record.hash));
  } catch {
    return false;
  }
};

// Burn the same amount of time as a real check (stops "does this email
// exist?" timing differences when the account is not found).
export const dummyVerify = () =>
  derive("stylesphere-dummy", new Uint8Array(16), PBKDF2_ITERATIONS).catch(() => null);

/* ------------------------------------------------------------------ */
/* Brute-force protection: failed-attempt counter + progressive lockout */
/* ------------------------------------------------------------------ */

const GUARD_KEY = "stylesphere-auth-guard";
export const MAX_ATTEMPTS = 5; // free attempts before locking
const BASE_LOCK_MS = 30 * 1000; // 30s, doubles on each further failure
const MAX_LOCK_MS = 15 * 60 * 1000; // never lock longer than 15 minutes
const RESET_AFTER_MS = 30 * 60 * 1000; // forget failures after 30 idle minutes

const readGuard = () => {
  try {
    const data = JSON.parse(localStorage.getItem(GUARD_KEY));
    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
};

const writeGuard = (data) => {
  try {
    localStorage.setItem(GUARD_KEY, JSON.stringify(data));
  } catch {
    /* storage full / blocked: fail open rather than break sign-in */
  }
};

export class AuthError extends Error {
  constructor(message, extra = {}) {
    super(message);
    this.name = "AuthError";
    Object.assign(this, extra);
  }
}

export const lockMessage = (ms) => {
  const secs = Math.ceil(ms / 1000);
  const text = secs >= 60 ? `${Math.ceil(secs / 60)} minute(s)` : `${secs} second(s)`;
  return `Too many failed attempts. Please try again in ${text}.`;
};

/** Throws AuthError (with retryAfterMs) if this key is currently locked. */
export const assertNotLocked = (key) => {
  const entry = readGuard()[key];
  const remaining = entry?.lockedUntil ? entry.lockedUntil - Date.now() : 0;
  if (remaining > 0) {
    throw new AuthError(lockMessage(remaining), { retryAfterMs: remaining, locked: true });
  }
};

export const recordFailure = (key) => {
  const guard = readGuard();
  const now = Date.now();
  const entry = guard[key] || { count: 0, last: now };
  if (now - (entry.last || 0) > RESET_AFTER_MS) entry.count = 0;
  entry.count += 1;
  entry.last = now;
  let retryAfterMs = 0;
  if (entry.count >= MAX_ATTEMPTS) {
    retryAfterMs = Math.min(BASE_LOCK_MS * 2 ** (entry.count - MAX_ATTEMPTS), MAX_LOCK_MS);
    entry.lockedUntil = now + retryAfterMs;
  }
  guard[key] = entry;
  writeGuard(guard);
  return {
    retryAfterMs,
    attemptsLeft: Math.max(0, MAX_ATTEMPTS - entry.count),
  };
};

export const clearFailures = (key) => {
  const guard = readGuard();
  if (guard[key]) {
    delete guard[key];
    writeGuard(guard);
  }
};

/** Generic sliding-window limiter (e.g. registrations per browser). */
export const checkRateLimit = (key, limit, windowMs) => {
  const guard = readGuard();
  const now = Date.now();
  const hits = (guard[key]?.hits || []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    const retryAfterMs = windowMs - (now - hits[0]);
    throw new AuthError(lockMessage(retryAfterMs), { retryAfterMs, locked: true });
  }
  guard[key] = { hits: [...hits, now] };
  writeGuard(guard);
};

/* ------------------------------------------------------------------ */
/* Sessions (absolute + idle expiry)                                   */
/* ------------------------------------------------------------------ */

export const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
export const SESSION_IDLE_MS = 2 * 60 * 60 * 1000; // 2 hours of inactivity

export const newSessionMeta = () => ({
  sid: crypto.randomUUID(),
  expiresAt: Date.now() + SESSION_MAX_AGE_MS,
  lastActive: Date.now(),
});

export const isSessionValid = (session) => {
  if (!session) return false;
  const now = Date.now();
  if (session.expiresAt && now > session.expiresAt) return false;
  if (session.lastActive && now - session.lastActive > SESSION_IDLE_MS) return false;
  return true;
};

/* ------------------------------------------------------------------ */
/* Bot protection helpers (honeypot + minimum fill time)               */
/* ------------------------------------------------------------------ */

export const MIN_FILL_MS = 1500; // humans cannot fill a form faster than this

export const looksLikeBot = (honeypotValue, renderedAt) =>
  Boolean(honeypotValue) || Date.now() - renderedAt < MIN_FILL_MS;

/* ------------------------------------------------------------------ */
/* Admin session (used by AdminLogin / App / AdminDashboard)           */
/* ------------------------------------------------------------------ */

const ADMIN_AUTH_KEY = "ss-admin-auth";
const ADMIN_EXP_KEY = "ss-admin-exp";
const ADMIN_SESSION_MS = 2 * 60 * 60 * 1000; // 2 hours

export const startAdminSession = () => {
  localStorage.setItem(ADMIN_AUTH_KEY, "true");
  localStorage.setItem(ADMIN_EXP_KEY, String(Date.now() + ADMIN_SESSION_MS));
};

export const endAdminSession = () => {
  localStorage.removeItem(ADMIN_AUTH_KEY);
  localStorage.removeItem(ADMIN_EXP_KEY);
  localStorage.removeItem("ss-admin-name");
};

export const isAdminSessionValid = () => {
  if (localStorage.getItem(ADMIN_AUTH_KEY) !== "true") return false;
  const exp = Number(localStorage.getItem(ADMIN_EXP_KEY));
  if (!exp || Date.now() > exp) {
    endAdminSession();
    return false;
  }
  return true;
};

/* ------------------------------------------------------------------ */
/* Strength estimate + crack time                                      */
/* ------------------------------------------------------------------ */

const formatDuration = (seconds) => {
  if (seconds < 1) return "instantly";
  const units = [
    ["year", 31557600],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
    ["second", 1],
  ];
  if (seconds >= 31557600 * 1e6) return "millions of years+";
  if (seconds >= 31557600 * 1000) return "thousands of years+";
  for (const [name, size] of units) {
    if (seconds >= size) {
      const n = Math.floor(seconds / size);
      return `${n.toLocaleString("en-IN")} ${name}${n === 1 ? "" : "s"}`;
    }
  }
  return "instantly";
};

/** Entropy-based estimate. Assumes 10 billion guesses/second (offline attack). */
export const estimateStrength = (password = "") => {
  if (!password) return { score: 0, label: "", crackTime: "", bits: 0 };
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/\d/.test(password)) pool += 10;
  if (/[^A-Za-z0-9]/.test(password)) pool += 33;

  // Repeated characters and sequences carry very little real entropy.
  const unique = new Set(password).size;
  let effectiveLength = Math.min(password.length, unique * 1.6);
  if (/(?:abc|bcd|cde|123|234|345|456|567|678|789|qwe|wer|ert|asd|sdf)/i.test(password)) {
    effectiveLength -= 3;
  }
  let bits = Math.max(0, effectiveLength) * Math.log2(Math.max(pool, 2));
  if (isCommonPassword(password)) bits = Math.min(bits, 12);

  const seconds = 2 ** bits / 1e10 / 2;
  const score = bits < 28 ? 0 : bits < 40 ? 1 : bits < 56 ? 2 : bits < 75 ? 3 : 4;
  return {
    score,
    bits: Math.round(bits),
    label: ["Very weak", "Weak", "Fair", "Strong", "Excellent"][score],
    crackTime: formatDuration(seconds),
  };
};

/* ------------------------------------------------------------------ */
/* Strong password generator (cryptographically random)               */
/* ------------------------------------------------------------------ */

export const generatePassword = (length = 16) => {
  const sets = [
    "ABCDEFGHJKLMNPQRSTUVWXYZ",
    "abcdefghijkmnopqrstuvwxyz",
    "23456789",
    "!@#$%^&*?-_=+",
  ]; // ambiguous characters (0/O, 1/l/I) left out on purpose
  const all = sets.join("");
  const pick = (chars) => {
    const max = Math.floor(0x100000000 / chars.length) * chars.length;
    let n;
    do {
      n = crypto.getRandomValues(new Uint32Array(1))[0];
    } while (n >= max); // rejection sampling: no modulo bias
    return chars[n % chars.length];
  };
  const out = sets.map(pick); // guarantee one of each class
  while (out.length < length) out.push(pick(all));
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor((crypto.getRandomValues(new Uint32Array(1))[0] / 0x100000000) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out.join("");
};

/* ------------------------------------------------------------------ */
/* Data-breach check (Have I Been Pwned, k-anonymity)                  */
/* Only the first 5 characters of the SHA-1 hash ever leave the        */
/* browser, never the password. Fails open if offline.                 */
/* ------------------------------------------------------------------ */

export const checkBreached = async (password) => {
  try {
    const digest = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(password));
    const hex = [...new Uint8Array(digest)]
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase();
    const prefix = hex.slice(0, 5);
    const suffix = hex.slice(5);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      headers: { "Add-Padding": "true" },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const text = await res.text();
    for (const line of text.split("\n")) {
      const [hashSuffix, count] = line.trim().split(":");
      if (hashSuffix === suffix) return Number(count) || 0;
    }
    return 0;
  } catch {
    return null; // unknown: do not block the user
  }
};

/* ------------------------------------------------------------------ */
/* Two-factor authentication: TOTP (RFC 6238, works with Google        */
/* Authenticator, Microsoft Authenticator, Authy, 1Password ...)       */
/* ------------------------------------------------------------------ */

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

const base32Encode = (bytes) => {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += B32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += B32[(value << (5 - bits)) & 31];
  return out;
};

const base32Decode = (text) => {
  let bits = 0;
  let value = 0;
  const out = [];
  for (const ch of text.replace(/[\s=]/g, "").toUpperCase()) {
    const idx = B32.indexOf(ch);
    if (idx < 0) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
};

export const generateTotpSecret = () =>
  base32Encode(crypto.getRandomValues(new Uint8Array(20)));

export const totpUri = (secret, email) =>
  `otpauth://totp/StyleSphere:${encodeURIComponent(email)}?secret=${secret}&issuer=StyleSphere&digits=6&period=30`;

export const totpCode = async (secret, time = Date.now()) => {
  const counter = Math.floor(time / 1000 / 30);
  const msg = new ArrayBuffer(8);
  new DataView(msg).setUint32(4, counter);
  new DataView(msg).setUint32(0, Math.floor(counter / 2 ** 32));
  const key = await crypto.subtle.importKey(
    "raw",
    base32Decode(secret),
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"]
  );
  const h = new Uint8Array(await crypto.subtle.sign("HMAC", key, msg));
  const offset = h[h.length - 1] & 15;
  const bin =
    ((h[offset] & 0x7f) << 24) | (h[offset + 1] << 16) | (h[offset + 2] << 8) | h[offset + 3];
  return String(bin % 1_000_000).padStart(6, "0");
};

/** Accepts the previous, current and next 30s window (clock drift). */
export const verifyTotp = async (secret, code) => {
  const clean = String(code || "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(clean)) return false;
  const now = Date.now();
  for (const drift of [-30000, 0, 30000]) {
    if ((await totpCode(secret, now + drift)) === clean) return true;
  }
  return false;
};

/* ------------------------------------------------------------------ */
/* Security activity log (per user, last 20 events)                    */
/* ------------------------------------------------------------------ */

const LOG_KEY = "stylesphere-security-log";

const describeDevice = () => {
  const ua = navigator.userAgent || "";
  const os = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android"
    : /iPhone|iPad/.test(ua) ? "iOS" : /Mac OS/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "Unknown OS";
  const browser = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Chrome\//.test(ua) ? "Chrome"
    : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Browser";
  return `${browser} on ${os}`;
};

export const getSecurityLog = (userId) => {
  try {
    const all = JSON.parse(localStorage.getItem(LOG_KEY)) || {};
    return Array.isArray(all[userId]) ? all[userId] : [];
  } catch {
    return [];
  }
};

export const logSecurityEvent = (userId, type, detail = "") => {
  if (!userId) return;
  try {
    const all = JSON.parse(localStorage.getItem(LOG_KEY)) || {};
    const list = Array.isArray(all[userId]) ? all[userId] : [];
    all[userId] = [{ type, detail, device: describeDevice(), at: Date.now() }, ...list].slice(0, 20);
    localStorage.setItem(LOG_KEY, JSON.stringify(all));
  } catch {
    /* logging must never break auth */
  }
};
