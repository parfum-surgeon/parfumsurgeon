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
  const messages = [
    "Nationwide Cash on Delivery across Pakistan",
    "12+ Hour Lasting 50ml Perfumes",
    "30-Day Hassle-Free Exchange Policy",
    "Curated 2-Bottle & 3-Bottle Signature Bundles"
  ];
  let span = bar.querySelector(".top-promo-text");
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
  // Subtle header elevation on scroll
  const header = document.querySelector(".site-header, .ad-header");
  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Cart icon gentle pulse when item added
  document.addEventListener("cart:updated", () => {
    document.querySelectorAll(".cart-btn").forEach(btn => {
      btn.classList.remove("cart-pop");
      void btn.offsetWidth;
      btn.classList.add("cart-pop");
    });
  });

  // Smooth staggered scroll-reveal (respects prefers-reduced-motion)
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;

  const targets = document.querySelectorAll(
    ".tf-campaign-band, .trust-item, .collection-card, .deal-mini-card, .experience-pillar, .ad-feature-box, .ad-pack-card, .faq-item"
  );
  if (!targets.length) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });

  targets.forEach((el, idx) => {
    el.classList.add("ps-reveal");
    el.style.transitionDelay = `${Math.min((idx % 4) * 65, 220)}ms`;
    observer.observe(el);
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
