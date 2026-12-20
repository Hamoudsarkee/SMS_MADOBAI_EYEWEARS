/**
 * ============================================================
 * SMS MADOBAI EYEWEARS — BUSINESS CONFIGURATION
 * ============================================================
 * Non-programmer guide:
 * Edit the values inside the quotes below to update your
 * business name, phone numbers, WhatsApp, address, bank
 * details, social media links, and payment keys across the
 * entire website automatically.
 */

window.SITE_CONFIG = {
  businessName: "SMS Madobai Eyewears",
  shortName: "SMS Madobai",
  tagline: "See clearly. Look brilliant.",
  heroSubtitle:
    "Stylish frames, precision prescription lenses, UV sunglasses, protective cases, and expert optical repairs — crafted for everyday comfort across Nigeria.",
  currencySymbol: "₦",
  currencyCode: "NGN",

  // Contact Details (Replace with your real details)
  phoneDisplay: "+234 813 702 3157",
  phoneHref: "tel:+2348137023157",
  // WhatsApp number MUST be digits only with country code (no +, spaces, or dashes)
  whatsappNumber: "2348137023157",
  whatsappDefaultMessage:
    "Hello SMS Madobai Eyewears! I would like to inquire about frames, prescription lenses, or repairs.",
  email: "hello@smsmadobaieyewears.com",

  // Shop Address & Hours
  addressLine1: "Sabon Gari Market",
  addressLine2: "Kano, Nigeria",
  openingHours: "Mon – Sat: 9:00 AM – 7:00 PM | Sun: By Appointment",
  googleMapEmbedUrl:
    "https://www.google.com/maps?q=Sabon+Gari+Market,Kano,Nigeria&output=embed",

  // Social Links (Replace # with your full profile URLs)
  socials: {
    instagram: "https://instagram.com/smsmadobaieyewears",
    facebook: "https://facebook.com/smsmadobaieyewears",
    tiktok: "https://tiktok.com/@smsmadobaieyewears",
  },

  // Delivery Settings (in Nigerian Naira)
  deliveryFee: 3500,
  freeDeliveryThreshold: 80000,
  payOnDeliveryNote: "Available within selected city zones only.",

  // Bank Transfer & OPay Wallet Details (Shown on Checkout & Order Confirmation)
  opayDetails: {
    bankName: "OPay Microfinance",
    accountName: "Mahmud Hussain Abdullahi",
    accountNumber: "8137023157",
    instructions:
      "Transfer to the OPay Wallet above and send your payment screenshot on WhatsApp with your order number for instant confirmation & dispatch.",
  },

  bankDetails: {
    bankName: "OPay Microfinance",
    accountName: "Mahmud Hussain Abdullahi",
    accountNumber: "8137023157",
    instructions:
      "Please send your payment receipt on WhatsApp with your order number for quick confirmation.",
  },

  // Online Payment Keys (Replace with your live public keys when ready)
  payments: {
    paystackPublicKey: "pk_test_REPLACE_WITH_YOUR_PAYSTACK_KEY",
    flutterwavePublicKey: "FLWPUBK_TEST-REPLACE_WITH_YOUR_FLUTTERWAVE_KEY",
  },

  // Optional SEO Defaults
  seo: {
    siteUrl: "https://smsmadobaieyewears.com",
    defaultTitle:
      "SMS Madobai Eyewears | Buy Eyeglasses Online Nigeria & Prescription Glasses",
    defaultDescription:
      "Shop stylish eyeglass frames, prescription medical lenses, sunglasses, cases, cleaning accessories, and expert frame repairs in Nigeria. Affordable prices & fast delivery.",
  },

  // Admin Demo Credentials (for local preview before connecting Supabase)
  adminDemo: {
    email: "admin@smsmadobaieyewears.com",
    passcodeHint: "Demo preview passcode: madobai2026",
  },
};
