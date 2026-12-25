# SMS Madobai Eyewears — Owner Editing & Launch Guide

Welcome! Your website is built to be **ultra-fast, mobile-first, and easy to update without being a programmer**.

---

## 1. How to Update Your Business Details (1 File)

Open **`data/config.js`** in Notepad or VS Code and edit the text inside the quotes:

- **Business Name & Tagline:** `businessName`, `tagline`, `heroSubtitle`
- **Phone Number:** `phoneDisplay` (what customers see) and `phoneHref` (keep `tel:+234...`)
- **WhatsApp Number:** `whatsappNumber` (**digits only** with country code, e.g. `2348031234567` — no `+`, no spaces)
- **Email & Shop Address:** `email`, `addressLine1`, `addressLine2`, `openingHours`
- **Google Map:** replace `googleMapEmbedUrl` with your shop's Google Maps **Share → Embed a map** URL
- **Social Links:** update `instagram`, `facebook`, `tiktok` URLs
- **Delivery Fee:** `deliveryFee` and `freeDeliveryThreshold` (numbers only, in Naira)
- **Bank Transfer Account:** update `bankName`, `accountName`, `accountNumber`
- **Online Payments:** paste your live public keys into `paystackPublicKey` and `flutterwavePublicKey`

Save the file and refresh your browser — every page updates automatically!

---

## 2. How to Update Products, Prices & Photos

You have **two easy options**:

### Option A — Edit `data/products.js` (Recommended for permanent updates)
Each product looks like this:
```js
{
  id: "frm-aurelia-gold",
  name: "Aurelia Round Gold",
  category: "frames", // frames | sunglasses | lenses | cases | accessories
  price: 28500,       // numbers only (no ₦ or commas)
  inStock: true,      // change to false to mark Out of Stock
  image: "assets/images/cat-frames.jpg",
}
```
To use **your own real photos**:
1. Save your photos (JPG or WebP, ideally square `1000×1000px` and compressed under 250KB for fast mobile loading) inside `assets/images/`.
2. Update the `image` line to match the filename, e.g. `image: "assets/images/aurelia-gold.jpg"`.

### Option B — Use the Built-in Admin Dashboard (`admin.html`)
1. Open **`admin.html`** (or click **Admin Dashboard** in the footer).
2. Sign in with the admin password configured in your Vercel **`ADMIN_PASSWORD`** environment variable (never stored in GitHub or frontend code).
3. Add new products, upload photos, edit prices, hide items, mark sold out, and view orders, prescription submissions, and repair requests.
4. Click **Export Products JSON** to download your updated list.

> **Important note about browser storage:** Right now the Admin Dashboard saves changes locally in your browser so you don't need any backend setup. When you're ready to view orders across multiple phones/devices and lock Admin behind real cloud login, we can connect a free **Supabase** database.

---

## 3. How to Change Your Logo

Right now the logo is a crisp text wordmark + minimal glasses SVG icon inside `<a class="brand-logo">...</a>`.
- To switch to an image logo, place your PNG/SVG file in `assets/images/logo.png` and replace the `<svg class="brand-logo-icon">...</svg>` block with:
  ```html
  <img src="assets/images/logo.png" alt="SMS Madobai Eyewears" style="height:36px;width:auto;" />
  ```

---

## 4. How to Put Your Website Online (Free Hosting + Custom Domain)

### Method 1: Netlify Drop (Fastest — Under 3 Minutes)
1. Go to **https://app.netlify.com/drop** and create a free account.
2. Drag and drop your entire **`SMS MADOBAI EYEWEAR`** folder onto the page.
3. Netlify instantly publishes your site with a free HTTPS link (e.g. `sms-madobai.netlify.app`).
4. To connect your own domain (e.g. `smsmadobaieyewears.com` or `.com.ng`):
   - Buy your domain from Namecheap, GoDaddy, Qservers, or Whogohost.
   - In Netlify → **Domain management → Add a domain**, type your domain name.
   - Copy the DNS records Netlify shows you into your domain registrar's DNS panel.
   - SSL (the green padlock) activates automatically for free!

### Method 2: Vercel (Also Free)
1. Push this folder to a GitHub repository.
2. Go to **https://vercel.com**, click **Add New → Project**, and import the repository.
3. Framework preset: **Other** (no build command needed).
4. Click **Deploy**, then add your custom domain under **Settings → Domains**.

---

## 5. Checklist: Real Details Needed From You

- [ ] Real **WhatsApp number** & **business phone number**
- [ ] Business **email address**
- [ ] Full **shop address**, **city/state**, and **opening hours**
- [ ] Real **bank transfer details** (Bank Name, Account Name, Account Number)
- [ ] Real **Instagram, Facebook & TikTok** links
- [ ] Real **product photos** (plus shop & team photos for the About page)
- [ ] Real **customer reviews** to replace the 4 sample testimonials
- [ ] **Paystack** or **Flutterwave** live public keys (when ready for instant card payments)
- [ ] Optional: your **custom domain name** (e.g. `smsmadobaieyewears.com.ng`)
