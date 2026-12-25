/**
 * POST /api/admin/login
 * Verifies the submitted password against process.env.ADMIN_PASSWORD
 * and issues an HttpOnly HMAC-signed session cookie.
 */

import {
  buildSetSessionCookie,
  createSessionToken,
  getAdminPassword,
  parseBody,
  sendJson,
  verifyPassword,
} from "../_auth.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { error: "Method not allowed." });
  }

  if (!getAdminPassword()) {
    return sendJson(res, 503, {
      error: "Admin login is not configured on the server yet.",
    });
  }

  const body = parseBody(req);
  if (body === null) {
    return sendJson(res, 400, { error: "Invalid request body." });
  }

  const password = typeof body.password === "string" ? body.password : "";
  if (!password) {
    return sendJson(res, 400, { error: "Please enter the admin password." });
  }

  if (!verifyPassword(password)) {
    return sendJson(res, 401, { error: "Incorrect password." });
  }

  const token = createSessionToken();
  res.setHeader("Set-Cookie", buildSetSessionCookie(req, token));
  return sendJson(res, 200, { authenticated: true });
}
