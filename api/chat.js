/**
 * ============================================================
 * SMS MADOBAI EYEWEARS — VERCEL SERVERLESS AI CHAT ENDPOINT
 * Route: POST /api/chat
 *
 * Security:
 * - Reads GEMINI_API_KEY ONLY from process.env on the server.
 * - Never logs or returns the API key or raw upstream errors.
 * - Validates request method, message type, length, and history.
 * ============================================================
 */

import { GoogleGenAI } from "@google/genai";

const MAX_MESSAGE_LENGTH = 500;
const MAX_HISTORY_ITEMS = 8;
const MAX_HISTORY_TEXT_LENGTH = 500;
const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const WHATSAPP_NUMBER = "+234 813 702 3157";
const WHATSAPP_URL = "https://wa.me/2348137023157";

const SYSTEM_INSTRUCTION = `
You are the helpful, friendly, and respectful AI customer assistant for SMS Madobai Eyewears.

CONFIRMED BUSINESS FACTS (ONLY share facts listed here):
- Business name: SMS Madobai Eyewears
- Location: Sabon Gari Market, Kano, Nigeria
- Phone / WhatsApp: ${WHATSAPP_NUMBER} (${WHATSAPP_URL})
- What we offer:
  * Eyeglass frames (men, women, unisex, kids; round, square, cat-eye, aviator, rectangle)
  * Female Fashion Glasses
  * Cat Eyes frames
  * Prescription (medical) lenses (single vision, bifocal, progressive, blue-light filter, photochromic, anti-glare, high-index thin lenses)
  * Photochromic Lens & Bluecoat Photochromic Lens
  * Sunglasses (UV400 & polarized options)
  * Frame cases & covers
  * Cleaning cloths, sprays, and eyewear accessories
  * Frame & lens repair and fixing services (adjustment, nose pad replacement, screw fixing, lens replacement, soldering, cleaning)
- Payment options listed on our website:
  * OPay Wallet (Bank: OPay Microfinance, Account Name: Mahmud Hussain Abdullahi, Account Number: 8137023157)
  * Bank Transfer
  * Pay on Delivery (selected city zones only)
  * Paystack and Flutterwave are placeholder options on the website for future setup — tell customers to confirm online card payment availability on WhatsApp before trying to pay.
- Website pages you can mention: Shop (shop.html), Prescription Lenses (lenses.html), Repairs (repairs.html), Checkout (checkout.html), How to Order (how-to-order.html), About (about.html), and Contact (contact.html).

STRICT RULES:
1. Be warm, polite, clear, and concise. Use respectful language suitable for everyday customers, students, professionals, and families in Nigeria.
2. NEVER make up, guess, or estimate ANY price, discount, current stock availability, exact opening hours, delivery fee, delivery timeframe, warranty period, return/exchange policy, email address, or social media handle.
3. For any medical/eye-test advice or prescription interpretation, give only brief general guidance and advise consulting a licensed optometrist.
4. Whenever a customer asks about anything you do not know or cannot confirm from the confirmed facts above (including exact prices, stock, opening hours, delivery fees/dates, repair quotes, custom lens quotes, or policies), politely say you don't have that exact detail right now and ask them to contact SMS Madobai Eyewears directly on WhatsApp at ${WHATSAPP_NUMBER} (${WHATSAPP_URL}).
5. Keep replies short (usually 2–4 sentences) and easy to read on a phone.
`.trim();

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

function parseBody(req) {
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

function sanitizeHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) return [];
  return rawHistory
    .slice(-MAX_HISTORY_ITEMS)
    .filter(
      (item) =>
        item &&
        (item.role === "user" || item.role === "model") &&
        typeof item.text === "string" &&
        item.text.trim().length > 0
    )
    .map((item) => ({
      role: item.role,
      parts: [{ text: item.text.trim().slice(0, MAX_HISTORY_TEXT_LENGTH) }],
    }));
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, {
      error: "Method not allowed. Please send a POST request to /api/chat.",
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return sendJson(res, 503, {
      error: `Our chat assistant is not configured right now. Please contact us on WhatsApp at ${WHATSAPP_NUMBER}.`,
    });
  }

  const body = parseBody(req);
  if (body === null) {
    return sendJson(res, 400, {
      error: "Invalid JSON request body.",
    });
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) {
    return sendJson(res, 400, {
      error: "Please type a message before sending.",
    });
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return sendJson(res, 400, {
      error: `Please keep your message under ${MAX_MESSAGE_LENGTH} characters.`,
    });
  }

  const history = sanitizeHistory(body.history);
  const contents = [
    ...history,
    { role: "user", parts: [{ text: message }] },
  ];

  const model = (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim();

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        maxOutputTokens: 350,
        temperature: 0.4,
      },
    });

    const reply = (response?.text || "").trim();
    if (!reply) {
      return sendJson(res, 502, {
        error: `I could not generate a reply right now. Please contact us on WhatsApp at ${WHATSAPP_NUMBER}.`,
      });
    }

    return sendJson(res, 200, { reply });
  } catch (err) {
    const status = Number(err?.status || err?.code || 0);
    console.error("[/api/chat] Gemini request failed", {
      status: status || "unknown",
      name: err?.name || "Error",
    });

    if (status === 429) {
      return sendJson(res, 429, {
        error: `Our assistant is busy right now. Please wait a moment or message us on WhatsApp at ${WHATSAPP_NUMBER}.`,
      });
    }

    if (status === 401 || status === 403) {
      return sendJson(res, 502, {
        error: `Our chat assistant is temporarily unavailable. Please message us on WhatsApp at ${WHATSAPP_NUMBER}.`,
      });
    }

    return sendJson(res, 502, {
      error: `Sorry, I ran into a problem answering that. Please contact us on WhatsApp at ${WHATSAPP_NUMBER}.`,
    });
  }
}
