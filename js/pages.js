/**
 * ============================================================
 * SMS MADOBAI EYEWEARS — SUBPAGE INTERACTION LOGIC
 * Powers: shop.html, product.html, lenses.html, repairs.html,
 * checkout.html, how-to-order.html, contact.html, admin.html
 * ============================================================
 */

(function () {
  const APP = window.MadobaiApp || {};
  const CONFIG = window.SITE_CONFIG || {};
  const DATA = window.SITE_DATA || {};

  const ORDERS_KEY = "sms_madobai_orders_v1";
  const REPAIRS_KEY = "sms_madobai_repairs_v1";
  const RX_KEY = "sms_madobai_rx_v1";
  const MESSAGES_KEY = "sms_madobai_messages_v1";

  const esc = (s) => (APP.escapeHtml ? APP.escapeHtml(s) : String(s || ""));
  const fmt = (n) => (APP.formatNaira ? APP.formatNaira(n) : "₦" + Number(n || 0).toLocaleString());

  function readList(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || "[]");
    } catch (_) {
      return [];
    }
  }

  function writeList(key, arr) {
    localStorage.setItem(key, JSON.stringify(arr));
  }

  // Reusable photo upload preview helper
  function bindImageUpload(inputId, previewId, nameId, thumbId) {
    const input = document.getElementById(inputId);
    const preview = document.getElementById(previewId);
    const nameEl = document.getElementById(nameId);
    const thumb = document.getElementById(thumbId);
    if (!input) return () => ({ fileName: "", dataUrl: "" });

    let latest = { fileName: "", dataUrl: "" };
    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (!file) return;
      latest.fileName = file.name;
      if (nameEl) nameEl.textContent = `${file.name} (${Math.round(file.size / 1024)} KB)`;
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = () => {
          latest.dataUrl = reader.result;
          if (thumb) {
            thumb.src = reader.result;
            thumb.style.display = "block";
          }
          if (preview) preview.classList.add("show");
        };
        reader.readAsDataURL(file);
      } else {
        latest.dataUrl = "";
        if (thumb) thumb.style.display = "none";
        if (preview) preview.classList.add("show");
      }
    });
    return () => latest;
  }

  // ============================================================
  // 1. SHOP PAGE (shop.html)
  // ============================================================
  function initShopPage() {
    const grid = document.getElementById("shop-grid");
    if (!grid) return;

    const params = new URLSearchParams(window.location.search);
    const searchEl = document.getElementById("shop-search");
    const catEl = document.getElementById("filter-category");
    const shapeEl = document.getElementById("filter-shape");
    const matEl = document.getElementById("filter-material");
    const genderEl = document.getElementById("filter-gender");
    const priceEl = document.getElementById("filter-price");
    const priceValEl = document.getElementById("filter-price-val");
    const sortEl = document.getElementById("shop-sort");
    const countEl = document.getElementById("shop-count");
    const wishOnlyEl = document.getElementById("filter-wishlist");
    const resetBtn = document.getElementById("filter-reset");

    if (params.get("category") && catEl) catEl.value = params.get("category");
    if (params.get("view") === "wishlist" && wishOnlyEl) wishOnlyEl.checked = true;

    function render() {
      const q = (searchEl?.value || "").trim().toLowerCase();
      const cat = catEl?.value || "all";
      const shape = shapeEl?.value || "all";
      const mat = matEl?.value || "all";
      const gender = genderEl?.value || "all";
      const maxPrice = Number(priceEl?.value || 80000);
      const sort = sortEl?.value || "featured";
      const wishOnly = Boolean(wishOnlyEl?.checked);
      const wishIds = APP.getWishlist ? APP.getWishlist() : [];

      if (priceValEl) priceValEl.textContent = fmt(maxPrice);

      let list = (APP.getProducts ? APP.getProducts() : []).filter((p) => {
        if (wishOnly && !wishIds.includes(p.id)) return false;
        if (cat !== "all" && p.category !== cat) return false;
        if (shape !== "all" && p.shape !== shape) return false;
        if (mat !== "all" && p.material !== mat) return false;
        if (gender !== "all" && p.gender !== gender) return false;
        if (Number(p.price) > maxPrice) return false;
        if (
          q &&
          !`${p.name} ${p.shortDescription} ${p.category} ${p.material} ${p.shape}`
            .toLowerCase()
            .includes(q)
        ) {
          return false;
        }
        return true;
      });

      if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
      else if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
      else if (sort === "name-asc") list.sort((a, b) => a.name.localeCompare(b.name));
      else if (sort === "newest") list.sort((a, b) => Number(b.newArrival) - Number(a.newArrival));
      else list.sort((a, b) => Number(b.featured) - Number(a.featured));

      if (countEl) {
        countEl.textContent = `Showing ${list.length} product${list.length === 1 ? "" : "s"}${
          wishOnly ? " from your wishlist" : ""
        }`;
      }

      if (list.length === 0) {
        grid.innerHTML = `
          <div class="empty-state">
            <h3 style="margin-bottom:8px;">No matching eyewear found</h3>
            <p style="color:var(--ink-soft);margin:0 0 18px;">Try clearing a filter or searching for another style.</p>
            <button type="button" class="btn btn-primary btn-sm" id="empty-reset-btn">Reset Filters</button>
          </div>`;
        document.getElementById("empty-reset-btn")?.addEventListener("click", resetAll);
        return;
      }

      grid.innerHTML = list.map(APP.renderProductCard).join("");
      APP.bindProductInteractions(grid);
    }

    function resetAll() {
      if (searchEl) searchEl.value = "";
      if (catEl) catEl.value = "all";
      if (shapeEl) shapeEl.value = "all";
      if (matEl) matEl.value = "all";
      if (genderEl) genderEl.value = "all";
      if (priceEl) priceEl.value = "80000";
      if (sortEl) sortEl.value = "featured";
      if (wishOnlyEl) wishOnlyEl.checked = false;
      render();
    }

    [searchEl, catEl, shapeEl, matEl, genderEl, priceEl, sortEl, wishOnlyEl].forEach((el) => {
      if (el) el.addEventListener("input", render);
      if (el) el.addEventListener("change", render);
    });
    if (resetBtn) resetBtn.addEventListener("click", resetAll);

    render();
  }

  // ============================================================
  // 2. PRODUCT DETAIL PAGE (product.html)
  // ============================================================
  function initProductPage() {
    const root = document.getElementById("product-detail-root");
    if (!root) return;

    const params = new URLSearchParams(window.location.search);
    const products = APP.getProducts ? APP.getProducts() : [];
    const product = products.find((p) => p.id === params.get("id")) || products[0];
    if (!product) {
      root.innerHTML = `<div class="empty-state"><h3>Product not found</h3><a href="shop.html" class="btn btn-primary">Back to Shop</a></div>`;
      return;
    }

    document.title = `${product.name} | ${CONFIG.businessName}`;
    const crumb = document.getElementById("pd-breadcrumb-name");
    if (crumb) crumb.textContent = product.name;

    const gallery = product.gallery && product.gallery.length ? product.gallery : [product.image];
    const wished = (APP.getWishlist ? APP.getWishlist() : []).includes(product.id);
    const waMsg = `Hello ${CONFIG.businessName}, I would like to order: ${product.name} (${fmt(
      product.price
    )}). Please confirm availability.`;

    root.innerHTML = `
      <div class="pd-layout">
        <div>
          <div class="pd-gallery-main" id="pd-zoom-box" title="Click to zoom">
            <img id="pd-main-img" src="${esc(gallery[0])}" alt="${esc(product.name)}" />
          </div>
          <p class="field-hint" style="margin-top:8px;">Click the photo to zoom in/out and inspect frame finish details.</p>
          ${
            gallery.length > 1
              ? `<div class="pd-thumbs">
                  ${gallery
                    .map(
                      (img, i) => `
                    <button type="button" class="pd-thumb ${i === 0 ? "active" : ""}" data-thumb="${esc(img)}">
                      <img src="${esc(img)}" alt="${esc(product.name)} angle ${i + 1}" />
                    </button>`
                    )
                    .join("")}
                 </div>`
              : ""
          }
        </div>

        <div style="display:flex;flex-direction:column;gap:16px;">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span class="product-meta">${esc(product.category)}</span>
            <span class="status-pill ${product.inStock ? "ok" : "off"}">
              ${product.inStock ? "In Stock & Ready" : "Out of Stock"}
            </span>
          </div>

          <h1 style="font-size:clamp(1.85rem,3.4vw,2.6rem);">${esc(product.name)}</h1>

          <div class="price-block">
            <span class="price-current" style="font-size:1.65rem;">${fmt(product.price)}</span>
            ${product.compareAtPrice ? `<span class="price-compare" style="font-size:1.05rem;">${fmt(product.compareAtPrice)}</span>` : ""}
          </div>

          <p style="margin:0;color:var(--ink-soft);font-size:0.96rem;">${esc(product.description)}</p>

          <div class="pd-specs">
            <div><span>Category</span><strong>${esc(product.category)}</strong></div>
            <div><span>Shape</span><strong>${esc(product.shape || "Classic")}</strong></div>
            <div><span>Material</span><strong>${esc(product.material || "Standard")}</strong></div>
            <div><span>Fit / Gender</span><strong>${esc(product.gender || "Unisex")}</strong></div>
          </div>

          <div class="form-grid cols-2">
            ${
              product.colors?.length
                ? `<div class="field">
                    <label for="pd-color">Color</label>
                    <select id="pd-color">${product.colors.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("")}</select>
                  </div>`
                : ""
            }
            ${
              product.sizes?.length
                ? `<div class="field">
                    <label for="pd-size">Size / Fit</label>
                    <select id="pd-size">${product.sizes.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join("")}</select>
                  </div>`
                : ""
            }
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:6px;">
            <button type="button" id="pd-add-btn" class="btn btn-primary" ${
              product.inStock ? "" : "disabled style='opacity:0.55;cursor:not-allowed;'"
            }>${product.inStock ? "Add to Cart" : "Out of Stock"}</button>
            <a id="pd-wa-btn" href="${APP.buildWhatsAppUrl(waMsg)}" target="_blank" rel="noopener" class="btn btn-whatsapp">Order on WhatsApp</a>
            <button type="button" id="pd-wish-btn" class="btn btn-outline" data-wishlist-btn="${esc(product.id)}">
              ${wished ? "♥ Saved" : "♡ Wishlist"}
            </button>
          </div>

          <div style="padding:14px 16px;border-radius:12px;background:var(--gold-soft);font-size:0.86rem;color:var(--ink-soft);">
            <strong style="color:var(--gold-text);">Need prescription lenses?</strong> Pair this frame with single vision, blue-light, photochromic, or progressive lenses on our <a href="lenses.html" style="text-decoration:underline;font-weight:600;color:var(--ink);">Prescription Lenses page</a>.
          </div>
        </div>
      </div>
    `;

    const zoomBox = document.getElementById("pd-zoom-box");
    const mainImg = document.getElementById("pd-main-img");
    zoomBox?.addEventListener("click", () => zoomBox.classList.toggle("zoomed"));
    root.querySelectorAll("[data-thumb]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (mainImg) mainImg.src = btn.getAttribute("data-thumb");
        root.querySelectorAll("[data-thumb]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      });
    });

    document.getElementById("pd-add-btn")?.addEventListener("click", () => {
      APP.addToCart(product.id, {
        color: document.getElementById("pd-color")?.value || "",
        size: document.getElementById("pd-size")?.value || "",
      });
    });
    document.getElementById("pd-wish-btn")?.addEventListener("click", (e) => {
      APP.toggleWishlist(product.id);
      const isNow = (APP.getWishlist ? APP.getWishlist() : []).includes(product.id);
      e.currentTarget.textContent = isNow ? "♥ Saved" : "♡ Wishlist";
    });

    const relGrid = document.getElementById("related-products-grid");
    if (relGrid) {
      const related = products
        .filter((p) => p.id !== product.id && p.category === product.category)
        .slice(0, 3);
      relGrid.innerHTML = (related.length ? related : products.slice(0, 3))
        .map(APP.renderProductCard)
        .join("");
      APP.bindProductInteractions(relGrid);
    }
  }

  // ============================================================
  // 3. PRESCRIPTION LENSES PAGE (lenses.html)
  // ============================================================
  function initLensesPage() {
    const grid = document.getElementById("lens-types-grid");
    if (grid) {
      grid.innerHTML = (DATA.lensTypes || [])
        .map(
          (l) => `
          <div class="service-card reveal visible">
            <span class="product-meta">${esc(l.badge)}</span>
            <h3 style="font-size:1.25rem;">${esc(l.name)}</h3>
            <div class="service-price">From ${fmt(l.startingPrice)}</div>
            <p style="margin:0;font-size:0.89rem;color:var(--ink-soft);">${esc(l.summary)}</p>
            <ul class="service-benefits">
              ${l.benefits.map((b) => `<li>${esc(b)}</li>`).join("")}
            </ul>
            <a href="#rx-form-section" class="btn btn-outline btn-sm" style="margin-top:auto;" data-pick-lens="${esc(l.name)}">Select This Lens</a>
          </div>`
        )
        .join("");

      grid.querySelectorAll("[data-pick-lens]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const select = document.getElementById("rx-lens-type");
          if (select) select.value = btn.getAttribute("data-pick-lens");
        });
      });
    }

    const form = document.getElementById("rx-form");
    if (!form) return;
    const getUpload = bindImageUpload("rx-file", "rx-preview", "rx-file-name", "rx-thumb");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const upload = getUpload();
      const record = {
        id: "RX-" + Date.now().toString().slice(-6),
        date: new Date().toLocaleDateString("en-NG"),
        name: document.getElementById("rx-name").value.trim(),
        phone: document.getElementById("rx-phone").value.trim(),
        lensType: document.getElementById("rx-lens-type").value,
        coating: document.getElementById("rx-coating").value,
        frameChoice: document.getElementById("rx-frame").value.trim(),
        odSph: document.getElementById("od-sph").value,
        odCyl: document.getElementById("od-cyl").value,
        odAxis: document.getElementById("od-axis").value,
        osSph: document.getElementById("os-sph").value,
        osCyl: document.getElementById("os-cyl").value,
        osAxis: document.getElementById("os-axis").value,
        pd: document.getElementById("rx-pd").value,
        notes: document.getElementById("rx-notes").value.trim(),
        attachment: upload.fileName,
        status: "Pending Review",
      };
      const all = readList(RX_KEY);
      all.unshift(record);
      writeList(RX_KEY, all);

      const waMsg = `Hello ${CONFIG.businessName}, I submitted a prescription lens request (${record.id}):\nName: ${record.name}\nPhone: ${record.phone}\nLens: ${record.lensType} (${record.coating})\nFrame: ${record.frameChoice || "Need help choosing"}\nOD (Right): SPH ${record.odSph || "-"} / CYL ${record.odCyl || "-"} / AXIS ${record.odAxis || "-"}\nOS (Left): SPH ${record.osSph || "-"} / CYL ${record.osCyl || "-"} / AXIS ${record.osAxis || "-"}\nPD: ${record.pd || "-"}\nSlip Photo: ${record.attachment || "Will attach in chat"}\nNotes: ${record.notes || "-"}`;

      const banner = document.getElementById("rx-success");
      const waLink = document.getElementById("rx-wa-link");
      const refEl = document.getElementById("rx-ref-id");
      if (refEl) refEl.textContent = record.id;
      if (waLink) waLink.href = APP.buildWhatsAppUrl(waMsg);
      if (banner) banner.classList.add("show");
      APP.showToast("Prescription saved! You can also send it via WhatsApp.");
      form.reset();
    });
  }

  // ============================================================
  // 4. REPAIRS PAGE (repairs.html)
  // ============================================================
  function initRepairsPage() {
    const grid = document.getElementById("repair-services-grid");
    if (grid) {
      grid.innerHTML = (DATA.repairServices || [])
        .map(
          (s) => `
          <div class="service-card reveal visible">
            <span class="product-meta">Est. ${esc(s.turnaround)}</span>
            <h3 style="font-size:1.22rem;">${esc(s.name)}</h3>
            <div class="service-price">From ${fmt(s.startingPrice)}</div>
            <p style="margin:0;font-size:0.89rem;color:var(--ink-soft);">${esc(s.summary)}</p>
            <a href="#repair-form-section" class="btn btn-outline btn-sm" style="margin-top:auto;" data-pick-repair="${esc(s.name)}">Request Repair</a>
          </div>`
        )
        .join("");

      grid.querySelectorAll("[data-pick-repair]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const sel = document.getElementById("rep-service");
          if (sel) sel.value = btn.getAttribute("data-pick-repair");
        });
      });
    }

    const form = document.getElementById("repair-form");
    if (!form) return;
    const getUpload = bindImageUpload("rep-file", "rep-preview", "rep-file-name", "rep-thumb");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const upload = getUpload();
      const record = {
        id: "REP-" + Date.now().toString().slice(-6),
        date: new Date().toLocaleDateString("en-NG"),
        name: document.getElementById("rep-name").value.trim(),
        phone: document.getElementById("rep-phone").value.trim(),
        service: document.getElementById("rep-service").value,
        description: document.getElementById("rep-desc").value.trim(),
        photo: upload.fileName,
        status: "New Request",
      };
      const all = readList(REPAIRS_KEY);
      all.unshift(record);
      writeList(REPAIRS_KEY, all);

      const waMsg = `Hello ${CONFIG.businessName}, I need a frame/lens repair (${record.id}):\nName: ${record.name}\nPhone: ${record.phone}\nService: ${record.service}\nProblem: ${record.description}\nPhoto: ${record.photo || "Will send photo in chat"}`;

      const refEl = document.getElementById("rep-ref-id");
      const waLink = document.getElementById("rep-wa-link");
      const banner = document.getElementById("rep-success");
      if (refEl) refEl.textContent = record.id;
      if (waLink) waLink.href = APP.buildWhatsAppUrl(waMsg);
      if (banner) banner.classList.add("show");
      APP.showToast("Repair request submitted!");
      form.reset();
    });
  }

  // ============================================================
  // 5. CHECKOUT PAGE (checkout.html)
  // ============================================================
  function initCheckoutPage() {
    const itemsWrap = document.getElementById("checkout-items");
    const form = document.getElementById("checkout-form");
    if (!itemsWrap || !form) return;

    function calcTotals(cart) {
      const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
      const threshold = CONFIG.freeDeliveryThreshold || 80000;
      const delivery = cart.length === 0 ? 0 : subtotal >= threshold ? 0 : CONFIG.deliveryFee || 3500;
      return { subtotal, delivery, total: subtotal + delivery };
    }

    function renderSummary() {
      const cart = APP.getCart ? APP.getCart() : [];
      const { subtotal, delivery, total } = calcTotals(cart);

      if (cart.length === 0) {
        itemsWrap.innerHTML = `<p style="color:var(--ink-soft);margin:0;">Your bag is empty. <a href="shop.html" style="text-decoration:underline;font-weight:600;color:var(--gold-text);">Browse eyewear &rarr;</a></p>`;
      } else {
        itemsWrap.innerHTML = cart
          .map(
            (item) => `
            <div class="cart-item">
              <img src="${esc(item.image)}" alt="${esc(item.name)}" />
              <div>
                <div style="display:flex;justify-content:space-between;gap:8px;">
                  <strong style="font-size:0.9rem;">${esc(item.name)}</strong>
                  <button type="button" data-co-rm="${esc(item.key)}" style="color:var(--ink-muted);">&times;</button>
                </div>
                <div style="font-size:0.78rem;color:var(--ink-muted);">${esc([item.color, item.size].filter(Boolean).join(" · "))}</div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">
                  <div class="qty-row">
                    <button type="button" data-co-qty="${esc(item.key)}" data-co-delta="-1">−</button>
                    <span>${item.qty}</span>
                    <button type="button" data-co-qty="${esc(item.key)}" data-co-delta="1">+</button>
                  </div>
                  <strong>${fmt(item.price * item.qty)}</strong>
                </div>
              </div>
            </div>`
          )
          .join("");

        itemsWrap.querySelectorAll("[data-co-qty]").forEach((btn) => {
          btn.addEventListener("click", () => {
            APP.updateCartQty(btn.getAttribute("data-co-qty"), Number(btn.getAttribute("data-co-delta")));
            renderSummary();
          });
        });
        itemsWrap.querySelectorAll("[data-co-rm]").forEach((btn) => {
          btn.addEventListener("click", () => {
            APP.removeCartItem(btn.getAttribute("data-co-rm"));
            renderSummary();
          });
        });
      }

      document.getElementById("co-subtotal").textContent = fmt(subtotal);
      document.getElementById("co-delivery").textContent = delivery === 0 ? "Free" : fmt(delivery);
      document.getElementById("co-total").textContent = fmt(total);

      const waBtn = document.getElementById("co-whatsapp-btn");
      if (waBtn) {
        const lines = cart.map((i, idx) => `${idx + 1}. ${i.name} x${i.qty} — ${fmt(i.price * i.qty)}`);
        const msg = cart.length
          ? `Hello ${CONFIG.businessName}, I want to complete my order:\n\n${lines.join("\n")}\n\nTotal: ${fmt(total)}`
          : CONFIG.whatsappDefaultMessage;
        waBtn.href = APP.buildWhatsAppUrl(msg);
      }
    }

    renderSummary();

    const bankDetails = CONFIG.bankDetails || {};
    const opayDetails = CONFIG.opayDetails || bankDetails;

    // Show/hide inline OPay/Bank transfer card smoothly & wire copy button
    const inlinePayBox = document.getElementById("co-inline-paybox");
    const syncPayBox = () => {
      const selected = form.querySelector('input[name="payment"]:checked')?.value || "OPay Wallet";
      if (inlinePayBox) {
        inlinePayBox.style.display =
          selected === "OPay Wallet" || selected === "Bank Transfer" ? "block" : "none";
      }
    };
    form.querySelectorAll('input[name="payment"]').forEach((r) =>
      r.addEventListener("change", syncPayBox)
    );
    syncPayBox();
    document.getElementById("co-inline-copy-btn")?.addEventListener("click", () => {
      const num = opayDetails.accountNumber || "8137023157";
      if (navigator.clipboard) {
        navigator.clipboard.writeText(num).then(() => APP.showToast(`Copied ${num}!`));
      } else {
        APP.showToast(`Account number: ${num}`);
      }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const cart = APP.getCart ? APP.getCart() : [];
      if (cart.length === 0) {
        APP.showToast("Please add at least one product before placing an order.");
        return;
      }

      const { subtotal, delivery, total } = calcTotals(cart);
      const paymentMethod = form.querySelector('input[name="payment"]:checked')?.value || "OPay Wallet";
      const addressVal = document.getElementById("co-address").value.trim();
      const cityVal = document.getElementById("co-city")?.value.trim() || "";
      const order = {
        id: "SMS-" + Date.now().toString().slice(-6),
        date: new Date().toLocaleDateString("en-NG"),
        customer: document.getElementById("co-name").value.trim(),
        phone: document.getElementById("co-phone").value.trim(),
        email: document.getElementById("co-email")?.value.trim() || "",
        address: addressVal,
        cityState: cityVal,
        notes: document.getElementById("co-notes")?.value.trim() || "",
        paymentMethod,
        items: cart,
        subtotal,
        delivery,
        total,
        paymentStatus: "Unpaid",
        deliveryStatus: "Pending",
        status: paymentMethod === "Paystack" || paymentMethod === "Flutterwave" ? "Awaiting Online Payment" : "Pending Confirmation",
      };

      const orders = readList(ORDERS_KEY);
      orders.unshift(order);
      writeList(ORDERS_KEY, orders);

      // Clear cart
      APP.saveCart([]);
      if (APP.renderCartDrawer) APP.renderCartDrawer();

      // Build confirmation view
      const conf = document.getElementById("order-confirmation");
      const wrap = document.getElementById("checkout-workspace");
      if (wrap) wrap.style.display = "none";
      if (conf) {
        const payInfo = paymentMethod === "OPay Wallet" ? opayDetails : bankDetails;
        const lines = order.items.map((i) => `- ${i.name} x${i.qty} (${fmt(i.price * i.qty)})`).join("\n");
        const fullAddress = [order.address, order.cityState].filter(Boolean).join(", ");
        const waConfirm = `Hello ${CONFIG.businessName}! I just placed order ${order.id}:\n${lines}\nTotal: ${fmt(order.total)}\nPayment: ${order.paymentMethod}\nName: ${order.customer}\nPhone: ${order.phone}\nAddress: ${fullAddress}\n\nI will send my payment receipt here to confirm.`;
        conf.innerHTML = `
          <div class="form-card" style="max-width:720px;margin:0 auto;text-align:center;">
            <span class="status-pill ok" style="margin-bottom:12px;">Order Confirmed</span>
            <h2 style="margin-bottom:8px;">Thank you, ${esc(order.customer)}!</h2>
            <p style="color:var(--ink-soft);margin:0 0 18px;">Your order reference is <strong style="color:var(--gold-text);">${esc(order.id)}</strong>. We have prepared your payment and delivery details below.</p>
            <div style="text-align:left;padding:18px;border-radius:14px;background:var(--surface-alt);border:1px solid var(--border);margin-bottom:18px;font-size:0.9rem;">
              <div class="summary-row"><span>Payment Method</span><strong>${esc(order.paymentMethod)}</strong></div>
              <div class="summary-row"><span>Delivery To</span><span>${esc(fullAddress)}</span></div>
              <div class="summary-row total"><span>Order Total</span><span>${fmt(order.total)}</span></div>
            </div>
            ${
              paymentMethod === "OPay Wallet" || paymentMethod === "Bank Transfer"
                ? `<div class="bank-box" style="text-align:left;margin-bottom:18px;">
                    <div style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.1em;color:#E5C582;margin-bottom:6px;">${esc(paymentMethod)} Details</div>
                    <div>Bank: <strong>${esc(payInfo.bankName)}</strong></div>
                    <div>Account Name: <strong>${esc(payInfo.accountName)}</strong></div>
                    <div class="copy-row">
                      <span>Account Number: <strong id="acct-num-copy" style="font-size:1.15rem;letter-spacing:0.04em;">${esc(payInfo.accountNumber)}</strong></span>
                      <button type="button" class="copy-btn" id="copy-acct-btn">Copy Number</button>
                    </div>
                    <p style="margin:8px 0 0;font-size:0.84rem;color:rgba(244,239,228,0.82);">${esc(payInfo.instructions)}</p>
                  </div>`
                : paymentMethod === "Paystack" || paymentMethod === "Flutterwave"
                ? `<div class="bank-box" style="text-align:left;margin-bottom:18px;">
                    <div style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.1em;color:#E5C582;margin-bottom:6px;">Online Payment Ready (${esc(paymentMethod)})</div>
                    <p style="margin:0;font-size:0.86rem;color:rgba(244,239,228,0.86);">This preview uses placeholder ${esc(paymentMethod)} keys in <code>data/config.js</code>. Once you add your live public key, customers will pay instantly right here.</p>
                  </div>`
                : ""
            }
            <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;">
              <a href="${APP.buildWhatsAppUrl(waConfirm)}" target="_blank" rel="noopener" class="btn btn-whatsapp">Send Receipt on WhatsApp</a>
              <a href="index.html" class="btn btn-primary">Back to Home</a>
              <a href="shop.html" class="btn btn-outline">Continue Shopping</a>
            </div>
          </div>
        `;
        conf.style.display = "block";
        document.getElementById("copy-acct-btn")?.addEventListener("click", () => {
          const num = payInfo.accountNumber || "";
          if (navigator.clipboard) {
            navigator.clipboard.writeText(num).then(() => APP.showToast(`Copied ${num}!`));
          } else {
            APP.showToast(`Account number: ${num}`);
          }
        });
      }
      APP.showToast(`Order ${order.id} placed successfully!`);
    });
  }

  // ============================================================
  // 6. HOW TO ORDER & FAQ (how-to-order.html)
  // ============================================================
  function initFaqPage() {
    const wrap = document.getElementById("faq-accordion");
    if (!wrap) return;
    wrap.innerHTML = (DATA.faqs || [])
      .map(
        (f, i) => `
        <details class="faq-item" ${i === 0 ? "open" : ""}>
          <summary>${esc(f.q)}</summary>
          <p>${esc(f.a)}</p>
        </details>`
      )
      .join("");
  }

  // ============================================================
  // 7. CONTACT PAGE (contact.html)
  // ============================================================
  function initContactPage() {
    const map = document.getElementById("contact-map");
    if (map && CONFIG.googleMapEmbedUrl) map.src = CONFIG.googleMapEmbedUrl;

    const form = document.getElementById("contact-form");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const record = {
        id: "MSG-" + Date.now().toString().slice(-5),
        date: new Date().toLocaleDateString("en-NG"),
        name: document.getElementById("cnt-name").value.trim(),
        phone: document.getElementById("cnt-phone").value.trim(),
        email: document.getElementById("cnt-email").value.trim(),
        message: document.getElementById("cnt-message").value.trim(),
      };
      const all = readList(MESSAGES_KEY);
      all.unshift(record);
      writeList(MESSAGES_KEY, all);
      document.getElementById("cnt-success")?.classList.add("show");
      APP.showToast("Message sent! We will respond shortly.");
      form.reset();
    });
  }

  // ============================================================
  // 8. ADMIN DASHBOARD (admin.html)
  // All logins and admin actions are verified on the server via
  // /api/admin/login, /api/admin/session, /api/admin/action.
  // ============================================================
  function initAdminPage() {
    const loginCard = document.getElementById("admin-login-card");
    const appPanel = document.getElementById("admin-panel");
    const loginErrorEl = document.getElementById("admin-login-error");
    const loginBtn = document.getElementById("admin-login-btn");
    if (!loginCard || !appPanel) return;

    function getAllEditableProducts() {
      try {
        const saved = localStorage.getItem(APP.PRODUCTS_OVERRIDE_KEY);
        if (saved) return JSON.parse(saved);
      } catch (_) {}
      return JSON.parse(JSON.stringify(DATA.products || []));
    }

    function saveEditableProducts(list) {
      localStorage.setItem(APP.PRODUCTS_OVERRIDE_KEY, JSON.stringify(list));
    }

    function showLogin(errorMsg) {
      appPanel.style.display = "none";
      loginCard.style.display = "block";
      if (loginErrorEl) {
        loginErrorEl.textContent = errorMsg || "";
        loginErrorEl.style.display = errorMsg ? "block" : "none";
      }
    }

    function showPanel() {
      loginCard.style.display = "none";
      appPanel.style.display = "block";
      if (loginErrorEl) loginErrorEl.style.display = "none";
      renderStats();
      renderProductsTable();
      renderOrdersTable();
      renderRepairsTable();
      renderRxTable();
    }

    // Verify every admin action on the server before applying locally
    async function authorizeAdminAction(action, payload = {}) {
      try {
        const res = await fetch("/api/admin/action", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ action, payload }),
        });
        let data = {};
        try {
          data = await res.json();
        } catch (_) {}

        if (res.status === 401) {
          showLogin("Your session expired. Please sign in again.");
          APP.showToast("Please sign in again.");
          return false;
        }
        if (!res.ok) {
          APP.showToast(data.error || "Action blocked by server.");
          return false;
        }
        return true;
      } catch (_) {
        APP.showToast("Could not reach the server to verify this action.");
        return false;
      }
    }

    // Check existing HttpOnly session cookie with the server
    (async () => {
      try {
        const res = await fetch("/api/admin/session", {
          method: "GET",
          credentials: "same-origin",
        });
        if (!res.ok) {
          showLogin();
          return;
        }
        const data = await res.json();
        if (data.authenticated) showPanel();
        else if (data.configured === false) {
          showLogin("Admin password is not configured on the server yet.");
        } else showLogin();
      } catch (_) {
        showLogin();
      }
    })();

    document.getElementById("admin-login-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const passInput = document.getElementById("admin-pass");
      const password = passInput.value;
      if (!password) {
        showLogin("Please enter the admin password.");
        return;
      }
      if (loginBtn) {
        loginBtn.disabled = true;
        loginBtn.textContent = "Signing In...";
      }
      try {
        const res = await fetch("/api/admin/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ password }),
        });
        let data = {};
        try {
          data = await res.json();
        } catch (_) {}

        if (!res.ok || !data.authenticated) {
          showLogin(data.error || "Incorrect password.");
          passInput.value = "";
          passInput.focus();
          return;
        }
        passInput.value = "";
        showPanel();
        APP.showToast("Welcome to SMS Madobai Admin!");
      } catch (_) {
        showLogin("Could not reach the login server. Please try again.");
      } finally {
        if (loginBtn) {
          loginBtn.disabled = false;
          loginBtn.textContent = "Sign In";
        }
      }
    });

    document.getElementById("admin-logout")?.addEventListener("click", async () => {
      try {
        await fetch("/api/admin/logout", {
          method: "POST",
          credentials: "same-origin",
        });
      } catch (_) {}
      showLogin();
      APP.showToast("Logged out.");
    });

    // Tabs
    document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tab = btn.getAttribute("data-admin-tab");
        document.querySelectorAll("[data-admin-tab]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        document.querySelectorAll("[data-admin-pane]").forEach((p) => {
          p.style.display = p.getAttribute("data-admin-pane") === tab ? "block" : "none";
        });
      });
    });

    function renderStats() {
      const products = getAllEditableProducts();
      const orders = readList(ORDERS_KEY);
      const repairs = readList(REPAIRS_KEY);
      const rx = readList(RX_KEY);
      document.getElementById("stat-products").textContent = products.length;
      document.getElementById("stat-orders").textContent = orders.length;
      document.getElementById("stat-repairs").textContent = repairs.length;
      document.getElementById("stat-rx").textContent = rx.length;
    }

    function renderProductsTable() {
      const tbody = document.getElementById("admin-products-body");
      if (!tbody) return;
      const list = getAllEditableProducts();
      tbody.innerHTML = list
        .map(
          (p, idx) => `
          <tr>
            <td><strong>${esc(p.name)}</strong><div style="font-size:0.76rem;color:var(--ink-muted);">${esc(p.category)}</div></td>
            <td>${fmt(p.price)}</td>
            <td><span class="status-pill ${p.hidden ? "warn" : p.inStock ? "ok" : "off"}">${p.hidden ? "Hidden" : p.inStock ? "In Stock" : "Out of Stock"}</span></td>
            <td>
              <div style="display:flex;flex-wrap:wrap;gap:6px;">
                <button type="button" class="btn btn-outline btn-sm" data-adm-stock="${idx}">${p.inStock ? "Mark Sold Out" : "Restock"}</button>
                <button type="button" class="btn btn-outline btn-sm" data-adm-hide="${idx}">${p.hidden ? "Show" : "Hide"}</button>
                <button type="button" class="btn btn-outline btn-sm" data-adm-price="${idx}">Edit Price</button>
                <button type="button" class="btn btn-outline btn-sm" style="color:var(--danger);" data-adm-del="${idx}">Delete</button>
              </div>
            </td>
          </tr>`
        )
        .join("");

      tbody.querySelectorAll("[data-adm-stock]").forEach((b) =>
        b.addEventListener("click", async () => {
          const i = Number(b.getAttribute("data-adm-stock"));
          const items = getAllEditableProducts();
          const target = items[i];
          if (!target) return;
          const ok = await authorizeAdminAction("product.toggle_stock", {
            id: target.id,
            inStock: !target.inStock,
          });
          if (!ok) return;
          items[i].inStock = !items[i].inStock;
          saveEditableProducts(items);
          renderProductsTable();
        })
      );
      tbody.querySelectorAll("[data-adm-hide]").forEach((b) =>
        b.addEventListener("click", async () => {
          const i = Number(b.getAttribute("data-adm-hide"));
          const items = getAllEditableProducts();
          const target = items[i];
          if (!target) return;
          const ok = await authorizeAdminAction("product.toggle_hidden", {
            id: target.id,
            hidden: !target.hidden,
          });
          if (!ok) return;
          items[i].hidden = !items[i].hidden;
          saveEditableProducts(items);
          renderProductsTable();
        })
      );
      tbody.querySelectorAll("[data-adm-price]").forEach((b) =>
        b.addEventListener("click", async () => {
          const i = Number(b.getAttribute("data-adm-price"));
          const items = getAllEditableProducts();
          const target = items[i];
          if (!target) return;
          const next = prompt(`New price in Naira for "${target.name}":`, target.price);
          if (next && !isNaN(Number(next)) && Number(next) > 0) {
            const ok = await authorizeAdminAction("product.update_price", {
              id: target.id,
              price: Number(next),
            });
            if (!ok) return;
            items[i].price = Number(next);
            saveEditableProducts(items);
            renderProductsTable();
            APP.showToast("Price updated!");
          }
        })
      );
      tbody.querySelectorAll("[data-adm-del]").forEach((b) =>
        b.addEventListener("click", async () => {
          const i = Number(b.getAttribute("data-adm-del"));
          const items = getAllEditableProducts();
          const target = items[i];
          if (!target) return;
          if (confirm(`Delete "${target.name}"?`)) {
            const ok = await authorizeAdminAction("product.delete", { id: target.id });
            if (!ok) return;
            items.splice(i, 1);
            saveEditableProducts(items);
            renderProductsTable();
            renderStats();
          }
        })
      );
    }

    // Add New Product
    const getNewProdImg = bindImageUpload("adm-p-file", "adm-p-preview", "adm-p-fname", "adm-p-thumb");
    document.getElementById("admin-add-product-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const up = getNewProdImg();
      const name = document.getElementById("adm-p-name").value.trim();
      const price = Number(document.getElementById("adm-p-price").value);
      const ok = await authorizeAdminAction("product.add", { name, price });
      if (!ok) return;

      const items = getAllEditableProducts();
      const cat = document.getElementById("adm-p-cat").value;
      const defaultImg = {
        frames: "assets/images/cat-frames.jpg",
        "female-fashion-glasses": "assets/images/cat-frames.jpg",
        "cat-eyes": "assets/images/cat-sunglasses.jpg",
        sunglasses: "assets/images/cat-sunglasses.jpg",
        lenses: "assets/images/cat-lenses.jpg",
        "photochromic-lens": "assets/images/cat-lenses.jpg",
        "bluecoat-photochromic-lens": "assets/images/cat-lenses.jpg",
        cases: "assets/images/cat-cases.jpg",
        accessories: "assets/images/cat-accessories.jpg",
      }[cat] || "assets/images/cat-frames.jpg";

      items.unshift({
        id: "prod-" + Date.now(),
        name,
        category: cat,
        price,
        shape: document.getElementById("adm-p-shape").value,
        material: document.getElementById("adm-p-material").value,
        gender: document.getElementById("adm-p-gender").value,
        badge: "New",
        featured: true,
        newArrival: true,
        inStock: true,
        hidden: false,
        colors: ["Standard"],
        sizes: ["Standard Fit"],
        shortDescription: document.getElementById("adm-p-desc").value.trim(),
        description: document.getElementById("adm-p-desc").value.trim(),
        image: up.dataUrl || defaultImg,
        gallery: [up.dataUrl || defaultImg],
      });
      saveEditableProducts(items);
      renderProductsTable();
      renderStats();
      e.target.reset();
      APP.showToast("New product added to your store!");
    });

    // Export JSON for permanent update
    document.getElementById("admin-export-json")?.addEventListener("click", async () => {
      const ok = await authorizeAdminAction("product.export");
      if (!ok) return;
      const blob = new Blob([JSON.stringify(getAllEditableProducts(), null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "sms-madobai-products.json";
      a.click();
      APP.showToast("Exported sms-madobai-products.json");
    });

    function toWaPhone(raw) {
      const digits = String(raw || "").replace(/\D/g, "");
      if (digits.startsWith("0") && digits.length === 11) return "234" + digits.slice(1);
      return digits;
    }

    function renderOrdersTable() {
      const tbody = document.getElementById("admin-orders-body");
      if (!tbody) return;
      const list = readList(ORDERS_KEY);
      tbody.innerHTML = list.length
        ? list
            .map((o, idx) => {
              const payStat = o.paymentStatus || "Unpaid";
              const delStat = o.deliveryStatus || "Pending";
              const itemList = (o.items || []).map((it) => `${it.name} ×${it.qty}`).join(", ");
              const buyerPhone = toWaPhone(o.phone);
              const buyerMsg = encodeURIComponent(
                `Hello ${o.customer}, update on your SMS Madobai Eyewears order (${o.id}):\nPayment: ${payStat}\nDelivery: ${delStat}\nTotal: ${fmt(o.total)}\nThank you for shopping with us!`
              );
              const waHref = buyerPhone ? `https://wa.me/${buyerPhone}?text=${buyerMsg}` : APP.buildWhatsAppUrl();
              return `<tr>
                <td>
                  <strong>${esc(o.id)}</strong>
                  <div style="font-size:0.74rem;color:var(--ink-muted);">${esc(o.date)}</div>
                  <div style="font-size:0.75rem;color:var(--ink-soft);margin-top:3px;">${esc(itemList || "—")}</div>
                </td>
                <td>
                  <strong>${esc(o.customer)}</strong>
                  <div style="font-size:0.76rem;color:var(--ink-muted);">${esc(o.phone)}</div>
                  <div style="font-size:0.75rem;color:var(--ink-soft);margin-top:2px;">${esc([o.address, o.cityState].filter(Boolean).join(", "))}</div>
                </td>
                <td>
                  <div>${esc(o.paymentMethod)}</div>
                  <strong>${fmt(o.total)}</strong>
                </td>
                <td>
                  <select class="admin-select" data-ord-pay="${idx}" aria-label="Payment status">
                    ${["Unpaid", "Paid", "Refunded"].map((st) => `<option value="${st}" ${payStat === st ? "selected" : ""}>${st}</option>`).join("")}
                  </select>
                </td>
                <td>
                  <select class="admin-select" data-ord-del="${idx}" aria-label="Delivery status">
                    ${["Pending", "Processing", "Dispatched", "Delivered"].map((st) => `<option value="${st}" ${delStat === st ? "selected" : ""}>${st}</option>`).join("")}
                  </select>
                </td>
                <td>
                  <a href="${waHref}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm" style="padding:7px 11px;font-size:0.76rem;">Message Buyer</a>
                </td>
              </tr>`;
            })
            .join("")
        : `<tr><td colspan="6" style="text-align:center;color:var(--ink-muted);">No orders yet. Place a test order on Checkout to see payment &amp; delivery controls here.</td></tr>`;

      tbody.querySelectorAll("[data-ord-pay]").forEach((sel) => {
        sel.addEventListener("change", async () => {
          const i = Number(sel.getAttribute("data-ord-pay"));
          const orders = readList(ORDERS_KEY);
          if (!orders[i]) return;
          const ok = await authorizeAdminAction("order.update_payment", {
            id: orders[i].id,
            status: sel.value,
          });
          if (!ok) {
            renderOrdersTable();
            return;
          }
          orders[i].paymentStatus = sel.value;
          writeList(ORDERS_KEY, orders);
          renderOrdersTable();
          APP.showToast(`Payment marked as ${sel.value}`);
        });
      });
      tbody.querySelectorAll("[data-ord-del]").forEach((sel) => {
        sel.addEventListener("change", async () => {
          const i = Number(sel.getAttribute("data-ord-del"));
          const orders = readList(ORDERS_KEY);
          if (!orders[i]) return;
          const ok = await authorizeAdminAction("order.update_delivery", {
            id: orders[i].id,
            status: sel.value,
          });
          if (!ok) {
            renderOrdersTable();
            return;
          }
          orders[i].deliveryStatus = sel.value;
          writeList(ORDERS_KEY, orders);
          renderOrdersTable();
          APP.showToast(`Delivery marked as ${sel.value}`);
        });
      });
    }

    function renderRepairsTable() {
      const tbody = document.getElementById("admin-repairs-body");
      if (!tbody) return;
      const list = readList(REPAIRS_KEY);
      tbody.innerHTML = list.length
        ? list
            .map(
              (r) => `<tr>
                <td><strong>${esc(r.id)}</strong><div style="font-size:0.75rem;color:var(--ink-muted);">${esc(r.date)}</div></td>
                <td>${esc(r.name)}<div style="font-size:0.75rem;color:var(--ink-muted);">${esc(r.phone)}</div></td>
                <td>${esc(r.service)}</td>
                <td>${esc(r.description)}</td>
                <td><span class="status-pill warn">${esc(r.status)}</span></td>
              </tr>`
            )
            .join("")
        : `<tr><td colspan="5" style="text-align:center;color:var(--ink-muted);">No repair requests yet.</td></tr>`;
    }

    function renderRxTable() {
      const tbody = document.getElementById("admin-rx-body");
      if (!tbody) return;
      const list = readList(RX_KEY);
      tbody.innerHTML = list.length
        ? list
            .map(
              (r) => `<tr>
                <td><strong>${esc(r.id)}</strong><div style="font-size:0.75rem;color:var(--ink-muted);">${esc(r.date)}</div></td>
                <td>${esc(r.name)}<div style="font-size:0.75rem;color:var(--ink-muted);">${esc(r.phone)}</div></td>
                <td>${esc(r.lensType)} (${esc(r.coating)})</td>
                <td>OD: ${esc(r.odSph || "-")}/${esc(r.odCyl || "-")} | OS: ${esc(r.osSph || "-")}/${esc(r.osCyl || "-")} | PD: ${esc(r.pd || "-")}</td>
                <td><span class="status-pill warn">${esc(r.status)}</span></td>
              </tr>`
            )
            .join("")
        : `<tr><td colspan="5" style="text-align:center;color:var(--ink-muted);">No prescription submissions yet.</td></tr>`;
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initShopPage();
    initProductPage();
    initLensesPage();
    initRepairsPage();
    initCheckoutPage();
    initFaqPage();
    initContactPage();
    initAdminPage();
  });
})();
