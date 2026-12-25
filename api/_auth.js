/**
 * ============================================================
 * SMS MADOBAI EYEWEARS — SERVER-SIDE ADMIN AUTH HELPER
 * Prefixed with "_" so Vercel treats it as a helper module,
 * not a publicly callable route.
 *
 * Security:
 * - Reads ADMIN_PASSWORD ONLY from process.env on the server.
 * - Uses SHA-256 + crypto.timingSafeEqual for password checks.
 * - Signs session cookies with HMAC-SHA256 (HttpOnly, SameSite=Lax).
 * - Never logs, returns, or hardcodes any password or secret.
 * ============================================================
 */

import crypto from "node:crypto";

const COOKIE_NAME = "sms_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

export function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

export function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  if (typeof req.body === "object") return req.body;
  return null;
}

export function getAdminPassword() {
  const pw = process.env.ADMIN_PASSWORD;
  return typeof pw === "string" && pw.length > 0 ? pw : null;
}

function getSigningKey() {
  const customSecret = process.env.ADMIN_SESSION_SECRET;
  if (typeof customSecret === "string" && customSecret.length >= 16) {
    return crypto.createHash("sha256").update(customSecret).digest();
  }
  const adminPassword = getAdminPassword();
  if (!adminPassword) return null;
  return crypto
    .createHash("sha256")
    .update(`sms-madobai-admin-session-v1:${adminPassword}`)
    .digest();
}

function sha256(value) {
  return crypto.createHash("sha256").update(String(value)).digest();
}

export function verifyPassword(candidate) {
  const expected = getAdminPassword();
  if (!expected || typeof candidate !== "string" || candidate.length === 0) {
    return false;
  }
  return crypto.timingSafeEqual(sha256(candidate), sha256(expected));
}

function sign(payloadB64, key) {
  return crypto
    .createHmac("sha256", key)
    .update(payloadB64)
    .digest("base64url");
}

function parseCookies(req) {
  const header = req.headers?.cookie || "";
  const out = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

function isSecureRequest(req) {
  if (process.env.VERCEL || process.env.NODE_ENV === "production") return true;
  const proto = String(req.headers?.["x-forwarded-proto"] || "");
  return proto.toLowerCase().includes("https");
}

export function createSessionToken() {
  const key = getSigningKey();
  if (!key) return null;
  const payload = {
    role: "admin",
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    nonce: crypto.randomBytes(12).toString("base64url"),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = sign(payloadB64, key);
  return `${payloadB64}.${sig}`;
}

export function buildSetSessionCookie(req, token) {
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    `Max-Age=${SESSION_TTL_SECONDS}`,
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (isSecureRequest(req)) parts.push("Secure");
  return parts.join("; ");
}

export function buildClearSessionCookie(req) {
  const parts = [
    `${COOKIE_NAME}=`,
    "Path=/",
    "Max-Age=0",
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (isSecureRequest(req)) parts.push("Secure");
  return parts.join("; ");
}

export function isAuthenticated(req) {
  const key = getSigningKey();
  if (!key) return false;
  const token = parseCookies(req)[COOKIE_NAME];
  if (!token || typeof token !== "string") return false;
  const dot = token.indexOf(".");
  if (dot <= 0) return false;

  const payloadB64 = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!payloadB64 || !sig) return false;

  const expectedSig = sign(payloadB64, key);
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
    if (payload.role !== "admin") return false;
    if (typeof payload.exp !== "number" || payload.exp < Math.floor(Date.now() / 1000)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function requireAdmin(req, res) {
  if (!getAdminPassword()) {
    sendJson(res, 503, {
      error: "Admin authentication is not configured on the server.",
    });
    return false;
  }
  if (!isAuthenticated(req)) {
    sendJson(res, 401, {
      error: "Unauthorized. Please sign in again.",
    });
    return false;
  }
  return true;
}
