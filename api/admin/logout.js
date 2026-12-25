/**
 * POST /api/admin/logout
 * Clears the admin session cookie.
 */

import { buildClearSessionCookie, sendJson } from "../_auth.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { error: "Method not allowed." });
  }

  res.setHeader("Set-Cookie", buildClearSessionCookie(req));
  return sendJson(res, 200, { authenticated: false });
}
