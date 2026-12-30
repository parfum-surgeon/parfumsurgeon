/* =====================================================================
   MAIN.JS — responsive navigation, WhatsApp, toast, footer and branding.
   ===================================================================== */

function showToast(message, duration = 2200) {
  let toast = document.getElementById("globalToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "globalToast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toast._hideTimer);
  toast._hideTimer = setTimeout(() => toast.classList.remove("show"), duration);
}

function initAdaptiveLogo() {
  document.querySelectorAll(".logo-link img").forEach(img => {
    const update = () => {
      if (!img.naturalWidth || !img.naturalHeight) return;
      const artworkContainsWordmark = img.naturalWidth / img.naturalHeight > 2.1;
      img.closest(".logo-link")?.classList.toggle("logo-image-has-wordmark", artworkContainsWordmark);
    };
    if (img.complete) update();
    img.addEventListener("load", update);
    new MutationObserver(update).observe(img, { attributes: true, attributeFilter: ["src"] });
  });
}

function initWhatsAppButton() {
  const number = STORE_CONFIG.brand.whatsappNumber;
  const btn = document.getElementById("whatsappFloat");
  if (!btn) return;
  if (number && number.trim()) {
    btn.href = `https://wa.me/${number.trim()}`;
    btn.style.display = "flex";
  } else {
    btn.style.display = "none";
  }
}

function initNavToggle() {
  const toggle = document.getElementById("navToggle");
  const nav = document.getElementById("mainNav");
  if (!toggle || !nav) return;

  const syncNavVisibility = () => {
    const isDesktop = window.innerWidth > 860;
    nav.setAttribute("aria-hidden", String(!isDesktop && !nav.classList.contains("open")));
  };

  const setOpen = (open, restoreFocus = false) => {
    if (open) {
      const header = document.querySelector(".site-header");
      const top = header ? Math.max(0, Math.round(header.getBoundingClientRect().bottom)) : 68;
      nav.style.setProperty("top", `${top}px`, "important");
      nav.style.setProperty("max-height", `${Math.max(200, window.innerHeight - top)}px`, "important");
    }
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    toggle.innerHTML = open ? "&times;" : "&#9776;";
    syncNavVisibility();
    document.body.classList.toggle("nav-open", open);
    if (restoreFocus && !open) toggle.focus();
  };

  toggle.type = "button";
  toggle.setAttribute("aria-controls", "mainNav");
  toggle.setAttribute("aria-expanded", "false");
  syncNavVisibility();

  toggle.addEventListener("click", () => {
    setOpen(!nav.classList.contains("open"));
  });

  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      setOpen(false, true);
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 860) setOpen(false);
    else syncNavVisibility();
  });

  window.addEventListener("orientationchange", () => {
    if (window.innerWidth > 860) setOpen(false);
  });
}

function initFooterYear() {
  document.querySelectorAll(".footer-year").forEach(el => {
    el.textContent = new Date().getFullYear();
  });
}

function initTopPromoTicker() {
  const bar = document.querySelector(".top-promo-bar");
  if (!bar) return;
  const messages = [];
  if (window.PSSale && PSSale.active()) {
    const c = PSSale.config();
    messages.push(`${c.title || "The New Year Sale"}: ${c.percent}% off every signature parfum`);
  }
  messages.push(
    "Nationwide Cash on Delivery across Pakistan",
    "12+ Hour Lasting 50ml Perfumes",
    "30-Day Hassle-Free Exchange Policy",
    "Curated 2-Bottle & 3-Bottle Signature Bundles"
  );
  let span = bar.querySelector(".top-promo-text");
  if (span) span.textContent = messages[0];
  if (!span) {
    bar.innerHTML = `<span class="top-promo-text">${messages[0]}</span>`;
    span = bar.querySelector(".top-promo-text");
  }
  let idx = 0;
  setInterval(() => {
    span.classList.add("is-fading");
    setTimeout(() => {
      idx = (idx + 1) % messages.length;
      span.textContent = messages[idx];
      span.classList.remove("is-fading");
    }, 260);
  }, 3800);
}

function initLuxuryAnimations() {
  // 1. Gold top scroll-progress hairline
  if (!document.getElementById("psScrollProgress")) {
    const bar = document.createElement("div");
    bar.id = "psScrollProgress";
    bar.className = "ps-scroll-progress";
    document.body.appendChild(bar);
  }
  const progressBar = document.getElementById("psScrollProgress");

  // 2. Subtle floating Back-to-Top button
  let topBtn = document.getElementById("psBackToTop");
  if (!topBtn) {
    topBtn = document.createElement("button");
    topBtn.id = "psBackToTop";
    topBtn.type = "button";
    topBtn.className = "ps-back-top";
    topBtn.setAttribute("aria-label", "Back to top");
    topBtn.innerHTML = "&#8593;";
    topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    document.body.appendChild(topBtn);
  }

  // 3. Header elevation + scroll progress + back-to-top visibility
  const header = document.querySelector(".site-header, .ad-header");
  const onScroll = () => {
    const y = window.scrollY || 0;
    if (header) header.classList.toggle("is-scrolled", y > 18);
    if (topBtn) topBtn.classList.toggle("is-visible", y > 520);
    if (progressBar) {
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, y / docH))})`;
    }
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // 4. Cart icon gentle pulse when item added
  document.addEventListener("cart:updated", () => {
    document.querySelectorAll(".cart-btn").forEach(btn => {
      btn.classList.remove("cart-pop");
      void btn.offsetWidth;
      btn.classList.add("cart-pop");
    });
  });

  // 5. Smooth staggered scroll-reveal (including dynamically rendered Supabase cards)
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;

  const revealSelector = [
    ".section-header",
    ".tf-campaign-band",
    ".collection-card",
    ".product-card",
    ".deal-mini-card",
    ".experience-pillar",
    ".review-card",
    ".review-ranking-summary",
    ".ad-feature-box",
    ".ad-pack-card",
    ".faq-item"
  ].join(", ");

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });

  const registerReveals = (rootEl = document) => {
    const nodes = rootEl.querySelectorAll(revealSelector);
    nodes.forEach((el, idx) => {
      if (el.dataset.psRevealBound) return;
      el.dataset.psRevealBound = "1";
      el.classList.add("ps-reveal");
      el.style.transitionDelay = `${Math.min((idx % 4) * 55, 180)}ms`;
      observer.observe(el);
    });
  };

  registerReveals(document);

  // Observe dynamic grids (#productGrid, #dealsGrid, #reviewsGrid) so filtered/loaded cards animate cleanly
  ["productGrid", "dealsGrid", "reviewsGrid", "finderResults"].forEach(id => {
    const container = document.getElementById(id);
    if (!container) return;
    new MutationObserver(() => registerReveals(container)).observe(container, { childList: true });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initWhatsAppButton();
  initAdaptiveLogo();
  initNavToggle();
  initFooterYear();
  initTopPromoTicker();
  initLuxuryAnimations();
  Cart.updateHeaderCount();
});


/* =====================================================================
   HEAVY LUXURY HOMEPAGE INTERACTIONS (CATEGORY JUMP, REELS QUICK-ADD, TIERED BUNDLES)
   ===================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  // 1. Category Mosaic jump & filter activation
  document.querySelectorAll("[data-jump-filter]").forEach(link => {
    link.addEventListener("click", () => {
      const f = link.dataset.jumpFilter;
      const btn = document.querySelector(`.filter-btn[data-filter="${f}"]`);
      if (btn) btn.click();
    });
  });

  // 2. Watch & Shop 9:16 Reels instant +Bag button
  document.querySelectorAll("[data-quick-add]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.quickAdd;
      if (typeof Cart !== "undefined") {
        Cart.add(id, 1);
        Cart.openDrawer();
      }
    });
  });

  // 3. Interactive Tiered Bundle Tabs
  const tiers = {
    duo: {
      img: "assets/deals/signature-duo-deal.jpg",
      tag: "SIGNATURE DUO · 2 BOTTLES",
      title: "His & Hers Luxury Pair",
      desc: "THE ANTIDOTE (50ml For Him) + THE SERUM (50ml For Her) — gift-boxed with flat PKR 250 nationwide delivery.",
      price: "PKR 6,998",
      ids: ["the-antidote", "the-serum"]
    },
    office: {
      img: "assets/deals/hero-tomford-hd.jpg",
      tag: "MOST POPULAR · 2 BOTTLES",
      title: "Office to Evening Duo",
      desc: "THE ANTIDOTE (50ml) + THE PRESCRIPTION (50ml) — versatile day-to-night presence across every season.",
      price: "PKR 6,998",
      ids: ["the-antidote", "the-prescription"]
    },
    trio: {
      img: "assets/deals/discovery-trio-deal.jpg",
      tag: "ROYAL GIFT BOX · 3 BOTTLES",
      title: "Discovery Trio Collection",
      desc: "THE ANTIDOTE + THE PRESCRIPTION + THE COMPOUND (3 × 50ml) — our flagship three-bottle wardrobe.",
      price: "PKR 10,497",
      ids: ["the-antidote", "the-prescription", "the-compound"]
    }
  };
  const orderBtn = document.getElementById("psTierOrderBtn");
  document.querySelectorAll("[data-tier]").forEach(pill => {
    pill.addEventListener("click", () => {
      const t = tiers[pill.dataset.tier];
      if (!t) return;
      document.querySelectorAll("[data-tier]").forEach(b => b.classList.toggle("active", b === pill));
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      const img = document.getElementById("psTierImg");
      if (img) img.src = t.img;
      set("psTierTag", t.tag);
      set("psTierTitle", t.title);
      set("psTierDesc", t.desc);
      set("psTierPrice", t.price);
      if (orderBtn) orderBtn.dataset.tierIds = t.ids.join(",");
    });
  });
  if (orderBtn) {
    orderBtn.addEventListener("click", () => {
      const ids = String(orderBtn.dataset.tierIds || "").split(",").filter(Boolean);
      if (!ids.length || typeof Cart === "undefined") return;
      try { sessionStorage.removeItem("parfumSurgeonBuyNow"); } catch (e) {}
      ids.forEach(id => Cart.add(id, 1));
      window.location.href = "checkout";
    });
  }
});
