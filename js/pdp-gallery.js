/* =====================================================================
   PDP-GALLERY.JS — Rabanne-Style Luxury Gallery (Images + Autoplay Video),
   Quantity Stepper, Format Switcher, Wishlist & Smooth Accordions
   ===================================================================== */
(function () {
  function initRabannePDP() {
    const root = document.querySelector("[data-rabanne-pdp]");
    if (!root) return;

    const productId = root.dataset.productId || "";
    const stageEl = root.querySelector("#rbStage");
    const thumbsEl = root.querySelector("#rbThumbs");
    const prevBtn = root.querySelector("#rbPrev");
    const nextBtn = root.querySelector("#rbNext");
    const counterEl = root.querySelector("#rbCounter");

    let slides = [];
    try {
      slides = JSON.parse(root.dataset.slides || "[]");
    } catch (e) {
      slides = [];
    }
    if (!slides.length) return;

    let currentIdx = 0;
    let qty = 1;

    function renderStage(idx) {
      currentIdx = (idx + slides.length) % slides.length;
      const item = slides[currentIdx];
      if (!stageEl || !item) return;

      if (item.type === "video") {
        stageEl.innerHTML = `
          <div class="rb-video-wrap">
            <video class="rb-stage-video" autoplay muted loop playsinline preload="metadata" poster="${item.poster || ""}">
              <source src="${item.src}" type="video/mp4">
            </video>
            <button type="button" class="rb-video-toggle" aria-label="Pause or play campaign film">PAUSE</button>
          </div>`;
        const vid = stageEl.querySelector("video");
        const toggle = stageEl.querySelector(".rb-video-toggle");
        if (vid) {
          vid.play().catch(() => {});
          if (toggle) {
            toggle.addEventListener("click", () => {
              if (vid.paused) {
                vid.play().catch(() => {});
                toggle.textContent = "PAUSE";
              } else {
                vid.pause();
                toggle.textContent = "PLAY";
              }
            });
          }
        }
      } else {
        stageEl.innerHTML = `<img class="rb-stage-img" src="${item.src}" alt="${item.alt || "Parfum Surgeon"}">`;
      }

      if (counterEl) {
        counterEl.textContent = `${currentIdx + 1} / ${slides.length}`;
      }

      if (thumbsEl) {
        thumbsEl.querySelectorAll(".rb-thumb").forEach((btn, i) => {
          btn.classList.toggle("is-active", i === currentIdx);
          btn.setAttribute("aria-current", i === currentIdx ? "true" : "false");
        });
      }
    }

    function renderThumbs() {
      if (!thumbsEl) return;
      thumbsEl.innerHTML = slides.map((s, i) => {
        const thumbSrc = s.type === "video" ? (s.poster || slides[0]?.src || "") : s.src;
        const badge = s.type === "video" ? '<span class="rb-thumb-film">&#9654; FILM</span>' : "";
        return `
          <button type="button" class="rb-thumb ${i === currentIdx ? "is-active" : ""}" data-rb-idx="${i}" aria-label="View ${s.label || ("slide " + (i + 1))}">
            <img src="${thumbSrc}" alt="${s.label || "Gallery thumbnail"}" loading="lazy">
            ${badge}
          </button>`;
      }).join("");

      thumbsEl.querySelectorAll("[data-rb-idx]").forEach(btn => {
        btn.addEventListener("click", () => renderStage(Number(btn.dataset.rbIdx)));
      });
    }

    if (prevBtn) prevBtn.addEventListener("click", () => renderStage(currentIdx - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => renderStage(currentIdx + 1));

    // Touch swipe on mobile stage
    if (stageEl) {
      let startX = 0;
      stageEl.addEventListener("touchstart", e => { startX = e.touches[0]?.clientX || 0; }, { passive: true });
      stageEl.addEventListener("touchend", e => {
        const diff = (e.changedTouches[0]?.clientX || 0) - startX;
        if (Math.abs(diff) > 42) renderStage(currentIdx + (diff < 0 ? 1 : -1));
      }, { passive: true });
    }

    // Quantity stepper
    const qtyVal = root.querySelector("#rbQtyVal");
    const qtyDec = root.querySelector("#rbQtyDec");
    const qtyInc = root.querySelector("#rbQtyInc");
    const syncQty = () => { if (qtyVal) qtyVal.textContent = String(qty); };
    if (qtyDec) qtyDec.addEventListener("click", () => { if (qty > 1) { qty--; syncQty(); } });
    if (qtyInc) qtyInc.addEventListener("click", () => { if (qty < 10) { qty++; syncQty(); } });

    // Format switcher (50ml vs 5ml Discovery Set)
    const sizeSel = root.querySelector("#rbFormatSelect");
    const getActiveTargetId = () => (sizeSel && sizeSel.value ? sizeSel.value : productId);

    root.querySelectorAll("[data-rb-buy]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = getActiveTargetId();
        if (typeof Cart !== "undefined") Cart.buyNow(id, qty);
      });
    });
    root.querySelectorAll("[data-rb-cart]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = getActiveTargetId();
        if (typeof Cart !== "undefined") {
          Cart.add(id, qty);
          const orig = btn.textContent;
          btn.textContent = "ADDED TO BAG";
          setTimeout(() => { btn.textContent = orig; }, 1400);
        }
      });
    });

    // Wishlist heart toggle
    const wishBtn = root.querySelector("#rbWishBtn");
    if (wishBtn && productId) {
      const WISH_KEY = "ps_wishlist_v1";
      const readW = () => { try { return JSON.parse(localStorage.getItem(WISH_KEY) || "[]"); } catch (_) { return []; } };
      const syncW = () => {
        const has = readW().includes(productId);
        wishBtn.classList.toggle("is-saved", has);
        wishBtn.innerHTML = has ? "&#9829;" : "&#9825;";
      };
      syncW();
      wishBtn.addEventListener("click", () => {
        let list = readW();
        list = list.includes(productId) ? list.filter(x => x !== productId) : [...list, productId];
        try { localStorage.setItem(WISH_KEY, JSON.stringify(list)); } catch (_) {}
        syncW();
      });
    }

    renderThumbs();
    renderStage(0);
  }

  document.addEventListener("DOMContentLoaded", initRabannePDP);
})();
