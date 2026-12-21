/**
 * ============================================================
 * SMS MADOBAI EYEWEARS — SHARED INTERACTIVE ENGINE
 * Handles theme toggle, cart, wishlist, WhatsApp order links,
 * quick-view modal with image zoom, carousel, testimonials,
 * mobile nav, newsletter, and scroll reveal animations.
 * ============================================================
 */

(function () {
  const CONFIG = window.SITE_CONFIG || {};
  const DATA = window.SITE_DATA || {};

  // ---- Storage Keys ----
  const CART_KEY = "sms_madobai_cart_v1";
  const WISHLIST_KEY = "sms_madobai_wishlist_v1";
  const THEME_KEY = "sms_madobai_theme_v1";
  const PRODUCTS_OVERRIDE_KEY = "sms_madobai_products_v1";

  // Allow future admin dashboard edits to override default catalog seamlessly
  function getProducts() {
    try {
      const saved = localStorage.getItem(PRODUCTS_OVERRIDE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.filter((p) => !p.hidden);
        }
      }
    } catch (_) {}
    return (DATA.products || []).filter((p) => !p.hidden);
  }

  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    } catch (_) {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateBadges();
  }

  function getWishlist() {
    try {
      return JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");
    } catch (_) {
      return [];
    }
  }

  function saveWishlist(list) {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
    updateBadges();
  }

  function formatNaira(amount) {
    const symbol = CONFIG.currencySymbol || "₦";
    return symbol + Number(amount || 0).toLocaleString("en-NG");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function buildWhatsAppUrl(message) {
    const num = (CONFIG.whatsappNumber || "").replace(/\D/g, "");
    return `https://wa.me/${num}?text=${encodeURIComponent(
      message || CONFIG.whatsappDefaultMessage || "Hello!"
    )}`;
  }

  // ---- Toast ----
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("site-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  // ---- Icons (clean inline SVGs) ----
  const ICONS = {
    heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
    gem: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12l4 6-10 13L2 9z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/></svg>`,
    tag: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>`,
    wrench: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
    truck: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>`,
    glasses: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="15" r="4"/><circle cx="18" cy="15" r="4"/><path d="M14 15a2 2 0 0 0-4 0"/><path d="M2.5 13 5 7c.7-1.3 1.4-2 3-2"/><path d="M21.5 13 19 7c-.7-1.3-1.5-2-3-2"/></svg>`,
    sparkles: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/></svg>`,
    clipboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M9 14h6"/><path d="M9 10h6"/></svg>`,
    package: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  };

  // ---- Theme Toggle ----
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.innerHTML = theme === "dark" ? ICONS.sun : ICONS.moon;
      btn.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
      btn.setAttribute(
        "title",
        theme === "dark" ? "Light mode" : "Dark mode"
      );
    });
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) {
      applyTheme(saved);
    } else {
      applyTheme("light");
    }
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const current =
          document.documentElement.getAttribute("data-theme") || "light";
        applyTheme(current === "dark" ? "light" : "dark");
      });
    });
  }

  // ---- Hydrate Business Config ----
  function hydrateConfig() {
    document.querySelectorAll("[data-config]").forEach((el) => {
      const key = el.getAttribute("data-config");
      if (CONFIG[key]) el.textContent = CONFIG[key];
    });
    document.querySelectorAll("[data-wa-link]").forEach((el) => {
      const msg = el.getAttribute("data-wa-msg") || CONFIG.whatsappDefaultMessage;
      el.setAttribute("href", buildWhatsAppUrl(msg));
    });
    document.querySelectorAll("[data-phone-link]").forEach((el) => {
      el.setAttribute("href", CONFIG.phoneHref || "#");
      if (!el.hasAttribute("data-keep-text")) {
        el.textContent = CONFIG.phoneDisplay || "";
      }
    });
    document.querySelectorAll("[data-email-link]").forEach((el) => {
      el.setAttribute("href", `mailto:${CONFIG.email || ""}`);
      if (!el.hasAttribute("data-keep-text")) {
        el.textContent = CONFIG.email || "";
      }
    });
    const yearEl = document.getElementById("copyright-year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // Hydrate social media links
    const socials = CONFIG.socials || {};
    document.querySelectorAll("[data-social]").forEach((el) => {
      const key = el.getAttribute("data-social");
      if (socials[key]) el.setAttribute("href", socials[key]);
    });
  }

  // ---- Badges ----
  function updateBadges() {
    const cartCount = getCart().reduce((sum, item) => sum + item.qty, 0);
    const wishCount = getWishlist().length;

    document.querySelectorAll("[data-cart-count]").forEach((el) => {
      el.textContent = cartCount;
      el.classList.toggle("hidden", cartCount === 0);
    });
    document.querySelectorAll("[data-wishlist-count]").forEach((el) => {
      el.textContent = wishCount;
      el.classList.toggle("hidden", wishCount === 0);
    });
  }

  // ---- Wishlist ----
  function toggleWishlist(productId) {
    const list = getWishlist();
    const idx = list.indexOf(productId);
    let added = false;
    if (idx === -1) {
      list.push(productId);
      added = true;
    } else {
      list.splice(idx, 1);
    }
    saveWishlist(list);
    document
      .querySelectorAll(`[data-wishlist-btn="${productId}"]`)
      .forEach((btn) => {
        btn.classList.toggle("active", added);
        btn.setAttribute(
          "aria-label",
          added ? "Remove from wishlist" : "Add to wishlist"
        );
      });
    showToast(added ? "Saved to your wishlist" : "Removed from wishlist");
  }

  // ---- Cart ----
  function addToCart(productId, options = {}) {
    const product = getProducts().find((p) => p.id === productId);
    if (!product) return;
    if (!product.inStock) {
      showToast("This item is currently out of stock.");
      return;
    }
    const color = options.color || (product.colors && product.colors[0]) || "";
    const size = options.size || (product.sizes && product.sizes[0]) || "";
    const key = `${productId}__${color}__${size}`;

    const cart = getCart();
    const existing = cart.find((item) => item.key === key);
    if (existing) {
      existing.qty += options.qty || 1;
    } else {
      cart.push({
        key,
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        color,
        size,
        qty: options.qty || 1,
      });
    }
    saveCart(cart);
    renderCartDrawer();
    showToast(`Added "${product.name}" to cart`);
    openCartDrawer();
  }

  function updateCartQty(key, delta) {
    const cart = getCart();
    const item = cart.find((i) => i.key === key);
    if (!item) return;
    item.qty += delta;
    const updated = cart.filter((i) => i.qty > 0);
    saveCart(updated);
    renderCartDrawer();
  }

  function removeCartItem(key) {
    const updated = getCart().filter((i) => i.key !== key);
    saveCart(updated);
    renderCartDrawer();
    showToast("Item removed from cart");
  }

  function openCartDrawer() {
    renderCartDrawer();
    const d = document.getElementById("cart-drawer");
    if (d) d.classList.add("open");
  }

  function closeCartDrawer() {
    const d = document.getElementById("cart-drawer");
    if (d) d.classList.remove("open");
  }

  function renderCartDrawer() {
    const body = document.getElementById("cart-drawer-body");
    const subtotalEl = document.getElementById("cart-subtotal");
    const deliveryEl = document.getElementById("cart-delivery");
    const totalEl = document.getElementById("cart-total");
    const waBtn = document.getElementById("cart-whatsapp-btn");
    const noteEl = document.getElementById("cart-free-note");
    if (!body) return;

    const cart = getCart();
    if (cart.length === 0) {
      body.innerHTML = `
        <div style="text-align:center;padding:42px 12px;color:var(--ink-soft);">
          <div style="width:56px;height:56px;margin:0 auto 14px;border-radius:50%;background:var(--gold-soft);display:flex;align-items:center;justify-content:center;color:var(--gold-text);">
            ${ICONS.glasses}
          </div>
          <p style="margin:0 0 6px;font-weight:600;color:var(--ink);">Your bag is empty</p>
          <p style="margin:0 0 18px;font-size:0.88rem;">Explore our stylish frames, lenses, and accessories.</p>
          <a href="shop.html" class="btn btn-primary btn-sm">Browse Collection</a>
        </div>`;
      if (subtotalEl) subtotalEl.textContent = formatNaira(0);
      if (deliveryEl) deliveryEl.textContent = formatNaira(0);
      if (totalEl) totalEl.textContent = formatNaira(0);
      if (noteEl) noteEl.textContent = "";
      if (waBtn) waBtn.href = buildWhatsAppUrl();
      return;
    }

    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const threshold = CONFIG.freeDeliveryThreshold || 80000;
    const delivery = subtotal >= threshold ? 0 : CONFIG.deliveryFee || 3500;
    const total = subtotal + delivery;

    if (noteEl) {
      const remaining = threshold - subtotal;
      noteEl.textContent =
        remaining > 0
          ? `Add ${formatNaira(remaining)} more for free delivery.`
          : "You have unlocked free delivery!";
    }

    body.innerHTML = cart
      .map(
        (item) => `
        <div class="cart-item">
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy" />
          <div>
            <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;">
              <strong style="font-size:0.93rem;line-height:1.25;">${escapeHtml(item.name)}</strong>
              <button type="button" aria-label="Remove item" data-remove-key="${escapeHtml(item.key)}" style="color:var(--ink-muted);font-size:1.1rem;line-height:1;">&times;</button>
            </div>
            <div style="font-size:0.78rem;color:var(--ink-muted);margin:3px 0 8px;">
              ${escapeHtml([item.color, item.size].filter(Boolean).join(" · "))}
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div class="qty-row">
                <button type="button" aria-label="Decrease quantity" data-qty-key="${escapeHtml(item.key)}" data-qty-delta="-1">−</button>
                <span>${item.qty}</span>
                <button type="button" aria-label="Increase quantity" data-qty-key="${escapeHtml(item.key)}" data-qty-delta="1">+</button>
              </div>
              <strong style="font-size:0.92rem;">${formatNaira(item.price * item.qty)}</strong>
            </div>
          </div>
        </div>`
      )
      .join("");

    body.querySelectorAll("[data-qty-key]").forEach((btn) => {
      btn.addEventListener("click", () => {
        updateCartQty(
          btn.getAttribute("data-qty-key"),
          Number(btn.getAttribute("data-qty-delta"))
        );
      });
    });
    body.querySelectorAll("[data-remove-key]").forEach((btn) => {
      btn.addEventListener("click", () => {
        removeCartItem(btn.getAttribute("data-remove-key"));
      });
    });

    if (subtotalEl) subtotalEl.textContent = formatNaira(subtotal);
    if (deliveryEl)
      deliveryEl.textContent = delivery === 0 ? "Free" : formatNaira(delivery);
    if (totalEl) totalEl.textContent = formatNaira(total);

    if (waBtn) {
      const lines = cart.map(
        (i, idx) =>
          `${idx + 1}. ${i.name}${i.color ? ` (${i.color})` : ""} x${i.qty} — ${formatNaira(i.price * i.qty)}`
      );
      const waText = `Hello ${CONFIG.businessName}, I would like to place an order:\n\n${lines.join(
        "\n"
      )}\n\nSubtotal: ${formatNaira(subtotal)}\nDelivery: ${
        delivery === 0 ? "Free" : formatNaira(delivery)
      }\nTotal: ${formatNaira(total)}`;
      waBtn.href = buildWhatsAppUrl(waText);
    }
  }

  // ---- Quick-View Modal (with Click-to-Zoom) ----
  function openQuickView(productId) {
    const product = getProducts().find((p) => p.id === productId);
    const modal = document.getElementById("quick-view-modal");
    const content = document.getElementById("quick-view-content");
    if (!product || !modal || !content) return;

    const colors = product.colors || [];
    const sizes = product.sizes || [];
    const waMsg = `Hello ${CONFIG.businessName}, I'd like to order: ${product.name} (${formatNaira(
      product.price
    )}). Is it available?`;

    content.innerHTML = `
      <div class="qv-grid">
        <div class="qv-media">
          <img id="qv-img" src="${escapeHtml(product.image)}" alt="${escapeHtml(
      product.name
    )}" title="Click to zoom" />
        </div>
        <div class="qv-body">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="product-meta">${escapeHtml(product.category)}</span>
            <span class="product-badge ${
              product.inStock ? "" : "out"
            }" style="position:static;">
              ${product.inStock ? "In Stock" : "Out of Stock"}
            </span>
          </div>
          <h3 style="font-size:1.55rem;">${escapeHtml(product.name)}</h3>
          <div class="price-block">
            <span class="price-current" style="font-size:1.28rem;">${formatNaira(
              product.price
            )}</span>
            ${
              product.compareAtPrice
                ? `<span class="price-compare">${formatNaira(
                    product.compareAtPrice
                  )}</span>`
                : ""
            }
          </div>
          <p style="margin:0;font-size:0.9rem;color:var(--ink-soft);">${escapeHtml(
            product.description
          )}</p>
          ${
            colors.length
              ? `<label style="font-size:0.82rem;font-weight:600;">Color
                  <select id="qv-color" style="display:block;width:100%;margin-top:5px;padding:10px 12px;border-radius:10px;border:1px solid var(--border-strong);background:var(--surface);">
                    ${colors
                      .map(
                        (c) =>
                          `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`
                      )
                      .join("")}
                  </select>
                </label>`
              : ""
          }
          ${
            sizes.length
              ? `<label style="font-size:0.82rem;font-weight:600;">Size / Fit
                  <select id="qv-size" style="display:block;width:100%;margin-top:5px;padding:10px 12px;border-radius:10px;border:1px solid var(--border-strong);background:var(--surface);">
                    ${sizes
                      .map(
                        (s) =>
                          `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`
                      )
                      .join("")}
                  </select>
                </label>`
              : ""
          }
          <p style="margin:0;font-size:0.78rem;color:var(--ink-muted);">Tip: Click the product photo to zoom in and inspect details.</p>
          <div style="display:flex;flex-direction:column;gap:9px;margin-top:auto;">
            <button type="button" id="qv-add-btn" class="btn btn-primary" ${
              product.inStock ? "" : "disabled style='opacity:0.55;cursor:not-allowed;'"
            }>
              ${product.inStock ? "Add to Cart" : "Currently Unavailable"}
            </button>
            <a href="${buildWhatsAppUrl(
              waMsg
            )}" target="_blank" rel="noopener" class="btn btn-whatsapp">
              Order on WhatsApp
            </a>
          </div>
        </div>
      </div>
    `;

    const imgEl = document.getElementById("qv-img");
    if (imgEl) {
      imgEl.addEventListener("click", () => imgEl.classList.toggle("zoomed"));
    }
    const addBtn = document.getElementById("qv-add-btn");
    if (addBtn && product.inStock) {
      addBtn.addEventListener("click", () => {
        const color = document.getElementById("qv-color")?.value || "";
        const size = document.getElementById("qv-size")?.value || "";
        closeQuickView();
        addToCart(product.id, { color, size });
      });
    }

    modal.classList.add("open");
  }

  function closeQuickView() {
    const modal = document.getElementById("quick-view-modal");
    if (modal) modal.classList.remove("open");
  }

  // ---- Build Product Card HTML ----
  function renderProductCard(p) {
    const wished = getWishlist().includes(p.id);
    const badgeHtml = !p.inStock
      ? `<span class="product-badge out">Out of Stock</span>`
      : p.badge
      ? `<span class="product-badge">${escapeHtml(p.badge)}</span>`
      : "";

    return `
      <article class="product-card" data-category="${escapeHtml(p.category)}">
        <div class="product-media">
          <img src="${escapeHtml(p.image)}" alt="${escapeHtml(
      p.name
    )} - ${escapeHtml(p.category)}" loading="lazy" />
          ${badgeHtml}
          <button type="button" class="wishlist-btn ${
            wished ? "active" : ""
          }" data-wishlist-btn="${escapeHtml(p.id)}" aria-label="${
      wished ? "Remove from wishlist" : "Add to wishlist"
    }">
            ${ICONS.heart}
          </button>
          <button type="button" class="quick-view-bar" data-quick-view="${escapeHtml(
            p.id
          )}">
            Quick View & Zoom
          </button>
        </div>
        <div class="product-info">
          <span class="product-meta">${escapeHtml(
            p.category
          )} · ${escapeHtml(p.material)}</span>
          <h3 class="product-title"><a href="product.html?id=${encodeURIComponent(
            p.id
          )}">${escapeHtml(p.name)}</a></h3>
          <p class="product-desc">${escapeHtml(p.shortDescription)}</p>
          <div class="product-footer">
            <div class="price-block">
              <span class="price-current">${formatNaira(p.price)}</span>
              ${
                p.compareAtPrice
                  ? `<span class="price-compare">${formatNaira(
                      p.compareAtPrice
                    )}</span>`
                  : ""
              }
            </div>
            <button type="button" class="btn btn-gold btn-sm" data-add-cart="${escapeHtml(
              p.id
            )}" ${
      p.inStock ? "" : "disabled style='opacity:0.5;cursor:not-allowed;'"
    }>
              ${p.inStock ? "Add" : "Sold Out"}
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function bindProductInteractions(root) {
    root.querySelectorAll("[data-wishlist-btn]").forEach((btn) => {
      btn.addEventListener("click", () =>
        toggleWishlist(btn.getAttribute("data-wishlist-btn"))
      );
    });
    root.querySelectorAll("[data-quick-view]").forEach((btn) => {
      btn.addEventListener("click", () =>
        openQuickView(btn.getAttribute("data-quick-view"))
      );
    });
    root.querySelectorAll("[data-add-cart]").forEach((btn) => {
      btn.addEventListener("click", () =>
        addToCart(btn.getAttribute("data-add-cart"))
      );
    });
  }

  // ---- Homepage Renderers ----
  function renderCategories() {
    const grid = document.getElementById("categories-grid");
    if (!grid) return;
    grid.innerHTML = (DATA.categories || [])
      .map(
        (cat) => `
        <a class="category-card reveal" href="${escapeHtml(cat.link)}">
          <img src="${escapeHtml(cat.image)}" alt="${escapeHtml(
          cat.name
        )} at SMS Madobai Eyewears" loading="lazy" />
          <div class="category-card-body">
            <h3>${escapeHtml(cat.name)}</h3>
            <p>${escapeHtml(cat.tagline)}</p>
            <span class="category-arrow">Explore &rarr;</span>
          </div>
        </a>`
      )
      .join("");
  }

  function renderFeaturedCarousel(filter = "all") {
    const track = document.getElementById("featured-carousel");
    if (!track) return;
    const all = getProducts();
    const list =
      filter === "all"
        ? all.filter((p) => p.featured || p.newArrival)
        : filter === "frames"
        ? all.filter((p) =>
            ["frames", "female-fashion-glasses", "cat-eyes"].includes(p.category)
          )
        : filter === "lenses"
        ? all.filter((p) =>
            ["lenses", "photochromic-lens", "bluecoat-photochromic-lens"].includes(p.category)
          )
        : filter === "accessories"
        ? all.filter((p) => p.category === "cases" || p.category === "accessories")
        : all.filter((p) => p.category === filter);

    track.innerHTML = list.map(renderProductCard).join("");
    bindProductInteractions(track);
    track.scrollTo({ left: 0, behavior: "smooth" });
  }

  function initCarouselControls() {
    const track = document.getElementById("featured-carousel");
    const prev = document.getElementById("carousel-prev");
    const next = document.getElementById("carousel-next");
    if (!track) return;

    if (prev) {
      prev.addEventListener("click", () => {
        track.scrollBy({ left: -Math.max(300, track.clientWidth * 0.72), behavior: "smooth" });
      });
    }
    if (next) {
      next.addEventListener("click", () => {
        track.scrollBy({ left: Math.max(300, track.clientWidth * 0.72), behavior: "smooth" });
      });
    }

    document.querySelectorAll("[data-home-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document
          .querySelectorAll("[data-home-filter]")
          .forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderFeaturedCarousel(btn.getAttribute("data-home-filter"));
      });
    });
  }

  function renderWhyChooseUs() {
    const grid = document.getElementById("why-grid");
    if (!grid) return;
    grid.innerHTML = (DATA.whyChooseUs || [])
      .map(
        (item) => `
        <div class="feature-card reveal">
          <div class="feature-icon">${ICONS[item.icon] || ICONS.gem}</div>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.description)}</p>
        </div>`
      )
      .join("");
  }

  function renderSteps() {
    const grid = document.getElementById("steps-grid");
    if (!grid) return;
    grid.innerHTML = (DATA.howToOrderSteps || [])
      .map(
        (item) => `
        <div class="step-card reveal">
          <div class="step-number">${escapeHtml(item.step)}</div>
          <div class="feature-icon">${ICONS[item.icon] || ICONS.glasses}</div>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.description)}</p>
        </div>`
      )
      .join("");
  }

  function initTestimonials() {
    const track = document.getElementById("testimonial-track");
    const dotsWrap = document.getElementById("testimonial-dots");
    const prev = document.getElementById("test-prev");
    const next = document.getElementById("test-next");
    const items = DATA.testimonials || [];
    if (!track || items.length === 0) return;

    track.innerHTML = items
      .map(
        (t) => `
        <div class="testimonial-slide">
          <div class="stars" aria-label="${t.rating} out of 5 stars">${"★".repeat(
          t.rating || 5
        )}</div>
          <p class="testimonial-quote">&ldquo;${escapeHtml(t.quote)}&rdquo;</p>
          <div class="testimonial-author">
            <strong>${escapeHtml(t.name)}</strong>
            <span>${escapeHtml(t.role)}</span>
          </div>
        </div>`
      )
      .join("");

    if (dotsWrap) {
      dotsWrap.innerHTML = items
        .map(
          (_, i) =>
            `<button type="button" class="slider-dot ${
              i === 0 ? "active" : ""
            }" aria-label="Show review ${i + 1}" data-slide-idx="${i}"></button>`
        )
        .join("");
    }

    let current = 0;
    function goTo(index) {
      current = (index + items.length) % items.length;
      track.style.transform = `translateX(-${current * 100}%)`;
      if (dotsWrap) {
        dotsWrap
          .querySelectorAll(".slider-dot")
          .forEach((d, idx) => d.classList.toggle("active", idx === current));
      }
    }

    if (prev) prev.addEventListener("click", () => goTo(current - 1));
    if (next) next.addEventListener("click", () => goTo(current + 1));
    if (dotsWrap) {
      dotsWrap.querySelectorAll(".slider-dot").forEach((dot) => {
        dot.addEventListener("click", () =>
          goTo(Number(dot.getAttribute("data-slide-idx")))
        );
      });
    }

    let timer = setInterval(() => goTo(current + 1), 6000);
    const wrap = track.closest(".testimonial-wrap");
    if (wrap) {
      wrap.addEventListener("mouseenter", () => clearInterval(timer));
      wrap.addEventListener("mouseleave", () => {
        timer = setInterval(() => goTo(current + 1), 6000);
      });
    }
  }

  // ---- Navigation, Drawers, Scroll Animations ----
  function initShell() {
    const header = document.querySelector(".site-header");
    window.addEventListener("scroll", () => {
      if (header) header.classList.toggle("scrolled", window.scrollY > 12);
    });

    const mobileNav = document.getElementById("mobile-nav");
    document.querySelectorAll("[data-open-menu]").forEach((btn) =>
      btn.addEventListener("click", () => mobileNav?.classList.add("open"))
    );
    document.querySelectorAll("[data-close-menu]").forEach((btn) =>
      btn.addEventListener("click", () => mobileNav?.classList.remove("open"))
    );

    document.querySelectorAll("[data-open-cart]").forEach((btn) =>
      btn.addEventListener("click", openCartDrawer)
    );
    document.querySelectorAll("[data-close-cart]").forEach((btn) =>
      btn.addEventListener("click", closeCartDrawer)
    );
    document.querySelectorAll("[data-close-qv]").forEach((btn) =>
      btn.addEventListener("click", closeQuickView)
    );

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeCartDrawer();
        closeQuickView();
        mobileNav?.classList.remove("open");
      }
    });

    const newsletterForm = document.getElementById("newsletter-form");
    if (newsletterForm) {
      newsletterForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const input = newsletterForm.querySelector("input[type='email']");
        if (input && input.value.trim()) {
          showToast("Thank you for subscribing to SMS Madobai Eyewears!");
          newsletterForm.reset();
        }
      });
    }
  }

  function initScrollReveal() {
    const targets = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    targets.forEach((el) => io.observe(el));
  }

  // Expose helper API for future pages
  window.MadobaiApp = {
    formatNaira,
    escapeHtml,
    getProducts,
    getCart,
    saveCart,
    getWishlist,
    addToCart,
    updateCartQty,
    removeCartItem,
    toggleWishlist,
    openQuickView,
    openCartDrawer,
    renderCartDrawer,
    buildWhatsAppUrl,
    showToast,
    renderProductCard,
    bindProductInteractions,
    PRODUCTS_OVERRIDE_KEY,
    CART_KEY,
  };

  // ---- Mobile Bottom Quick-Switch Dock ----
  function initMobileBottomNav() {
    const path = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
    if (path === "admin.html" || document.querySelector(".mobile-bottom-nav")) return;

    const dock = document.createElement("nav");
    dock.className = "mobile-bottom-nav";
    dock.setAttribute("aria-label", "Quick mobile navigation");
    dock.innerHTML = `
      <a href="index.html" class="${path === "index.html" || path === "" ? "active" : ""}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        <span>Home</span>
      </a>
      <a href="shop.html" class="${path === "shop.html" || path === "product.html" ? "active" : ""}">
        ${ICONS.glasses}
        <span>Shop</span>
      </a>
      <a href="lenses.html" class="${path === "lenses.html" ? "active" : ""}">
        ${ICONS.sparkles}
        <span>Lenses</span>
      </a>
      <a href="repairs.html" class="${path === "repairs.html" ? "active" : ""}">
        ${ICONS.wrench}
        <span>Repairs</span>
      </a>
      <button type="button" data-open-cart>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
        <span>Bag</span>
      </button>
    `;
    document.body.appendChild(dock);
    dock.querySelectorAll("[data-open-cart]").forEach((btn) =>
      btn.addEventListener("click", openCartDrawer)
    );
  }

  // ---- Load AI Assistant Widget (customer pages only) ----
  function initChatbotWidget() {
    const path = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
    if (path === "admin.html" || document.getElementById("madobai-chat-script")) return;
    const s = document.createElement("script");
    s.id = "madobai-chat-script";
    s.src = "js/chatbot.js";
    s.defer = true;
    document.body.appendChild(s);
  }

  // ---- Init ----
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    hydrateConfig();
    updateBadges();
    initShell();
    initMobileBottomNav();
    initChatbotWidget();
    renderCategories();
    renderFeaturedCarousel("all");
    initCarouselControls();
    renderWhyChooseUs();
    renderSteps();
    initTestimonials();
    initScrollReveal();
  });
})();
