/**
 * POST /api/admin/action
 * Server-side authorization gate executed before every admin action.
 * Requires a valid HttpOnly admin session cookie verified against
 * process.env.ADMIN_PASSWORD.
 */

import { parseBody, requireAdmin, sendJson } from "../_auth.js";

const ALLOWED_ACTIONS = new Set([
  "product.add",
  "product.toggle_stock",
  "product.toggle_hidden",
  "product.update_price",
  "product.delete",
  "product.export",
  "order.update_payment",
  "order.update_delivery",
]);

const PAYMENT_STATUSES = new Set(["Unpaid", "Paid", "Refunded"]);
const DELIVERY_STATUSES = new Set(["Pending", "Processing", "Dispatched", "Delivered"]);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { error: "Method not allowed." });
  }

  // Strictly verify admin session on the server before doing anything
  if (!requireAdmin(req, res)) return;

  const body = parseBody(req);
  if (body === null) {
    return sendJson(res, 400, { error: "Invalid request body." });
  }

  const action = typeof body.action === "string" ? body.action.trim() : "";
  if (!ALLOWED_ACTIONS.has(action)) {
    return sendJson(res, 400, { error: "Unsupported admin action." });
  }

  const payload = body.payload && typeof body.payload === "object" ? body.payload : {};

  if (action === "product.add") {
    const name = typeof payload.name === "string" ? payload.name.trim() : "";
    const price = Number(payload.price);
    if (!name || !Number.isFinite(price) || price <= 0) {
      return sendJson(res, 400, { error: "Valid product name and positive price are required." });
    }
  }

  if (action === "product.update_price") {
    const price = Number(payload.price);
    if (!Number.isFinite(price) || price <= 0) {
      return sendJson(res, 400, { error: "Please provide a valid positive price." });
    }
  }

  if (action === "order.update_payment" && !PAYMENT_STATUSES.has(payload.status)) {
    return sendJson(res, 400, { error: "Invalid payment status." });
  }

  if (action === "order.update_delivery" && !DELIVERY_STATUSES.has(payload.status)) {
    return sendJson(res, 400, { error: "Invalid delivery status." });
  }

  return sendJson(res, 200, { ok: true, action });
}
