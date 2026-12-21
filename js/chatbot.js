/**
 * ============================================================
 * SMS MADOBAI EYEWEARS — MOBILE-FRIENDLY AI CHATBOT WIDGET
 * Sends messages strictly to our backend endpoint (/api/chat).
 * Never stores or exposes any API key in browser code.
 * ============================================================
 */

(function () {
  if (document.getElementById("madobai-chat-root")) return;

  const CONFIG = window.SITE_CONFIG || {};
  const WA_NUM_DISPLAY = CONFIG.phoneDisplay || "+234 813 702 3157";
  const WA_DIGITS = String(CONFIG.whatsappNumber || "2348137023157").replace(/\D/g, "");
  const WA_LINK = `https://wa.me/${WA_DIGITS}?text=${encodeURIComponent(
    "Hello SMS Madobai Eyewears! I have a question from your website."
  )}`;
  const MAX_LEN = 500;
  const WELCOME_TEXT =
    "Welcome to SMS Madobai Eyewears! How may I assist you today? You can ask about our frames, prescription lenses, photochromic options, repairs, location, or payment methods.";

  const history = [];
  let isLoading = false;

  // Inject compact scoped styles matching the site's navy/gold/ivory & dark theme
  const style = document.createElement("style");
  style.textContent = `
    .mc-launcher {
      position: fixed;
      left: 18px;
      bottom: 18px;
      z-index: 82;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 13px 18px;
      border-radius: 999px;
      background: #0F1E36;
      color: #F4EFE4;
      border: 1.5px solid #C6A15B;
      font-family: var(--font-body, sans-serif);
      font-weight: 600;
      font-size: 0.88rem;
      box-shadow: 0 12px 28px rgba(15, 30, 54, 0.34);
      cursor: pointer;
      transition: transform 0.25s ease, background-color 0.2s ease;
    }
    .mc-launcher:hover {
      background: #182D4F;
      transform: translateY(-2px);
    }
    .mc-launcher svg {
      width: 20px;
      height: 20px;
      color: #DFBE7B;
      flex-shrink: 0;
    }
    @media (max-width: 1023px) {
      .mc-launcher {
        bottom: 78px;
      }
    }
    @media (max-width: 520px) {
      .mc-launcher span {
        display: none;
      }
      .mc-launcher {
        padding: 14px;
        border-radius: 50%;
      }
    }
    .mc-panel {
      position: fixed;
      left: 18px;
      bottom: 78px;
      z-index: 170;
      width: min(370px, calc(100vw - 28px));
      height: min(520px, calc(100vh - 110px));
      background: var(--surface, #FFFFFF);
      color: var(--ink, #111827);
      border: 1px solid var(--border-strong, #D5CBB8);
      border-radius: 20px;
      box-shadow: 0 24px 60px rgba(9, 17, 32, 0.28);
      display: none;
      flex-direction: column;
      overflow: hidden;
    }
    .mc-panel.open {
      display: flex;
    }
    @media (max-width: 1023px) {
      .mc-panel {
        left: 14px;
        bottom: 138px;
        height: min(470px, calc(100vh - 165px));
      }
    }
    .mc-header {
      background: #0F1E36;
      color: #FFFFFF;
      padding: 14px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      border-bottom: 1px solid rgba(198, 161, 91, 0.35);
    }
    .mc-header-title {
      font-family: var(--font-display, Georgia, serif);
      font-size: 1rem;
      font-weight: 600;
      color: #FFFFFF;
      line-height: 1.15;
    }
    .mc-header-sub {
      font-size: 0.72rem;
      color: #E5C582;
      margin-top: 2px;
    }
    .mc-close {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      color: #F4EFE4;
      font-size: 1.3rem;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
    .mc-close:hover {
      background: rgba(255, 255, 255, 0.12);
    }
    .mc-messages {
      flex: 1;
      overflow-y: auto;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      background: var(--bg, #FAF9F6);
    }
    .mc-msg {
      max-width: 86%;
      padding: 10px 13px;
      border-radius: 14px;
      font-size: 0.88rem;
      line-height: 1.48;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .mc-msg.bot {
      align-self: flex-start;
      background: var(--surface, #FFFFFF);
      color: var(--ink, #111827);
      border: 1px solid var(--border, #E8E2D7);
      border-bottom-left-radius: 4px;
    }
    .mc-msg.user {
      align-self: flex-end;
      background: #0F1E36;
      color: #FFFFFF;
      border-bottom-right-radius: 4px;
    }
    .mc-msg.error {
      align-self: flex-start;
      background: rgba(185, 28, 28, 0.08);
      color: #991B1B;
      border: 1px solid rgba(185, 28, 28, 0.25);
    }
    [data-theme="dark"] .mc-msg.error {
      color: #FCA5A5;
    }
    .mc-msg.loading {
      color: var(--ink-muted, #6B7280);
      font-style: italic;
    }
    .mc-helper {
      padding: 7px 14px;
      border-top: 1px solid var(--border, #E8E2D7);
      background: var(--surface-alt, #F3F0E9);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 0.74rem;
      color: var(--ink-soft, #4B5563);
    }
    .mc-helper a {
      color: #15803D;
      font-weight: 700;
      text-decoration: underline;
    }
    [data-theme="dark"] .mc-helper a {
      color: #4ADE80;
    }
    .mc-form {
      display: flex;
      gap: 8px;
      padding: 10px 12px;
      border-top: 1px solid var(--border, #E8E2D7);
      background: var(--surface, #FFFFFF);
    }
    .mc-input {
      flex: 1;
      min-width: 0;
      padding: 10px 12px;
      border-radius: 999px;
      border: 1px solid var(--border-strong, #D5CBB8);
      background: var(--bg, #FAF9F6);
      color: var(--ink, #111827);
      font-size: 0.88rem;
    }
    .mc-input:focus {
      outline: none;
      border-color: #C6A15B;
    }
    .mc-send {
      padding: 10px 16px;
      border-radius: 999px;
      background: #C6A15B;
      color: #0F1E36;
      font-weight: 700;
      font-size: 0.84rem;
      cursor: pointer;
      flex-shrink: 0;
    }
    .mc-send:hover:not(:disabled) {
      background: #B08B43;
    }
    .mc-send:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
    .mc-feedback {
      font-size: 0.74rem;
      color: #B91C1C;
      padding: 0 14px 8px;
      background: var(--surface, #FFFFFF);
      display: none;
    }
    .mc-feedback.show {
      display: block;
    }
  `;
  document.head.appendChild(style);

  // Build widget DOM
  const root = document.createElement("div");
  root.id = "madobai-chat-root";
  root.innerHTML = `
    <button type="button" class="mc-launcher" id="mc-toggle" aria-expanded="false" aria-controls="mc-panel" aria-label="Open SMS Madobai AI Assistant">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      </svg>
      <span>Ask Assistant</span>
    </button>

    <section class="mc-panel" id="mc-panel" role="dialog" aria-label="SMS Madobai Eyewears AI Assistant">
      <div class="mc-header">
        <div>
          <div class="mc-header-title">SMS Madobai Assistant</div>
          <div class="mc-header-sub">Friendly help with eyewear questions</div>
        </div>
        <button type="button" class="mc-close" id="mc-close" aria-label="Close chat">&times;</button>
      </div>

      <div class="mc-messages" id="mc-messages" aria-live="polite"></div>

      <div class="mc-helper">
        <span>Need exact prices or stock?</span>
        <a href="${WA_LINK}" target="_blank" rel="noopener">WhatsApp ${WA_NUM_DISPLAY}</a>
      </div>

      <form class="mc-form" id="mc-form" novalidate>
        <label for="mc-input" class="sr-only">Type your question</label>
        <input id="mc-input" class="mc-input" type="text" maxlength="${MAX_LEN}" placeholder="Ask about frames, lenses, repairs..." autocomplete="off" />
        <button type="submit" id="mc-send" class="mc-send">Send</button>
      </form>
      <div class="mc-feedback" id="mc-feedback" role="alert"></div>
    </section>
  `;
  document.body.appendChild(root);

  const toggleBtn = document.getElementById("mc-toggle");
  const panel = document.getElementById("mc-panel");
  const closeBtn = document.getElementById("mc-close");
  const messagesEl = document.getElementById("mc-messages");
  const form = document.getElementById("mc-form");
  const input = document.getElementById("mc-input");
  const sendBtn = document.getElementById("mc-send");
  const feedbackEl = document.getElementById("mc-feedback");

  function addMessage(text, kind) {
    const bubble = document.createElement("div");
    bubble.className = `mc-msg ${kind}`;
    bubble.textContent = text;
    messagesEl.appendChild(bubble);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return bubble;
  }

  function showFeedback(text) {
    feedbackEl.textContent = text;
    feedbackEl.classList.toggle("show", Boolean(text));
  }

  function openPanel() {
    panel.classList.add("open");
    toggleBtn.setAttribute("aria-expanded", "true");
    if (messagesEl.children.length === 0) {
      addMessage(WELCOME_TEXT, "bot");
    }
    setTimeout(() => input.focus(), 80);
  }

  function closePanel() {
    panel.classList.remove("open");
    toggleBtn.setAttribute("aria-expanded", "false");
  }

  toggleBtn.addEventListener("click", () => {
    if (panel.classList.contains("open")) closePanel();
    else openPanel();
  });
  closeBtn.addEventListener("click", closePanel);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panel.classList.contains("open")) closePanel();
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (isLoading) return;

    const text = input.value.trim();
    if (!text) {
      showFeedback("Please type a question before sending.");
      input.focus();
      return;
    }
    if (text.length > MAX_LEN) {
      showFeedback(`Please keep your message under ${MAX_LEN} characters.`);
      return;
    }

    showFeedback("");
    addMessage(text, "user");
    input.value = "";
    isLoading = true;
    sendBtn.disabled = true;
    input.disabled = true;
    const loadingBubble = addMessage("Typing...", "bot loading");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: history.slice(-8),
        }),
      });

      let data = {};
      try {
        data = await res.json();
      } catch (_) {
        data = {};
      }

      loadingBubble.remove();

      if (!res.ok) {
        const errMsg =
          data.error ||
          `Sorry, I couldn't respond right now. Please contact us on WhatsApp at ${WA_NUM_DISPLAY}.`;
        addMessage(errMsg, "error");
        return;
      }

      const reply = (data.reply || "").trim();
      if (!reply) {
        addMessage(
          `I didn't get a response. Please message us on WhatsApp at ${WA_NUM_DISPLAY}.`,
          "error"
        );
        return;
      }

      addMessage(reply, "bot");
      history.push({ role: "user", text });
      history.push({ role: "model", text: reply });
      if (history.length > 16) history.splice(0, history.length - 16);
    } catch (_) {
      loadingBubble.remove();
      addMessage(
        `Connection error. Please check your internet or message us directly on WhatsApp at ${WA_NUM_DISPLAY}.`,
        "error"
      );
    } finally {
      isLoading = false;
      sendBtn.disabled = false;
      input.disabled = false;
      input.focus();
    }
  });
})();
