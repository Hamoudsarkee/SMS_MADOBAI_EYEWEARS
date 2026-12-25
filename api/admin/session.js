/**
 * GET /api/admin/session
 * Checks whether the current browser holds a valid admin session cookie.
 */

import { getAdminPassword, isAuthenticated, sendJson } from "../_auth.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return sendJson(res, 405, { error: "Method not allowed." });
  }

  const configured = Boolean(getAdminPassword());
  const authenticated = configured && isAuthenticated(req);
  return sendJson(res, 200, { configured, authenticated });
}
