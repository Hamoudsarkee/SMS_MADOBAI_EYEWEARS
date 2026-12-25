# SMS Madobai Eyewears

Mobile-first e-commerce website for **SMS Madobai Eyewears** (Sabon Gari Market, Kano, Nigeria), deployed at **https://smsmadobaieyewears.vercel.app**, with a server-side Gemini AI customer assistant powered by the official **`@google/genai`** SDK.

> For editing business details, products, prices, photos, and general storefront setup, see [GUIDE.md](./GUIDE.md).

---

## Architecture

- **Frontend:** Static HTML, CSS, and vanilla JavaScript (`index.html`, `shop.html`, `product.html`, `lenses.html`, `repairs.html`, `checkout.html`, `how-to-order.html`, `about.html`, `contact.html`, `admin.html`).
- **AI Chat Widget:** `js/chatbot.js` (loaded automatically on customer-facing pages via `js/app.js`; skipped on `admin.html`).
- **Backend Endpoint:** `api/chat.js` — a Vercel Node.js Serverless Function (`POST /api/chat`) that validates requests, applies the SMS Madobai Eyewears system instruction, calls Gemini via `@google/genai`, and returns `{ reply }`.

---

## Required Environment Variables

| Variable | Required | Where to Set | Purpose |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | **Yes** | Vercel Project Settings → Environment Variables (or local `.env.local`) | Server-side API key from Google AI Studio |
| `GEMINI_MODEL` | No | Same as above | Optional override (defaults to `gemini-3.5-flash-lite`) |
| `ADMIN_PASSWORD` | **Yes** | Same as above | Server-side password for `/api/admin/login` and `/api/admin/action` |
| `ADMIN_SESSION_SECRET` | No | Same as above | Optional 16+ char secret for signing admin session cookies |

**Security rules:**
- Never put `GEMINI_API_KEY` or `ADMIN_PASSWORD` in any `.html`, `js/*.js`, `data/*.js`, or `*.md` file.
- Never commit `.env` or `.env.local` to GitHub (already ignored in `.gitignore`).
- Never use `NEXT_PUBLIC_` or other client-exposed prefixes.

---

## Setup & Deployment on Vercel

1. **Get a Gemini API key:**
   - Go to [Google AI Studio](https://aistudio.google.com/apikey) and create an API key.
2. **Add the key in Vercel:**
   - Open your project in the Vercel dashboard (`smsmadobaieyewears`).
   - Go to **Settings → Environment Variables**.
   - Add **`GEMINI_API_KEY`** with your key value (select Production, Preview, and Development).
   - *(Optional)* Add **`GEMINI_MODEL`** if you want to pin a different supported Gemini text model.
3. **Push to GitHub & Redeploy:**
   - Push the latest changes to the `main` branch of `https://github.com/Hamoudsarkee/SMS_MADOBAI_EYEWEARS.git`.
   - Vercel will automatically install `@google/genai` from `package.json`, deploy `/api/chat`, and serve your static site unchanged.
   - If you added `GEMINI_API_KEY` *after* the latest deploy, trigger a **Redeploy** in Vercel so the function receives the new variable.

---

## Testing `/api/chat`

### Local Preview (requires Node.js)
Python's `http.server` only serves static files and **cannot** execute `/api/chat.js`. To test the API locally:
```bash
npm install
npx vercel dev
```
Then open `http://localhost:3000` and try the **Ask Assistant** button in the bottom-left corner.

### Live Endpoint Test (curl / PowerShell)
After deploying with `GEMINI_API_KEY` set in Vercel:

```bash
curl -X POST https://smsmadobaieyewears.vercel.app/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Where is your shop located and how can I pay?"}'
```

Expected response (`HTTP 200`):
```json
{ "reply": "..." }
```

To verify error handling (empty message → `HTTP 400`):
```bash
curl -X POST https://smsmadobaieyewears.vercel.app/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"   "}'
```

---

## Troubleshooting

- **`503` / "not configured right now":** `GEMINI_API_KEY` is missing in Vercel Environment Variables (or you need to redeploy after adding it).
- **`429` / "assistant is busy":** Gemini rate limit or quota reached — wait briefly or check quota in Google AI Studio.
- **`502` / "temporarily unavailable":** Invalid/revoked `GEMINI_API_KEY` or unsupported `GEMINI_MODEL` name. Check Vercel Function Logs (`Deployments → Functions → /api/chat`).
- **Any unknown question:** By design, the assistant does not guess prices, opening hours, stock, or policies and directs customers to WhatsApp **`+234 813 702 3157`**.
