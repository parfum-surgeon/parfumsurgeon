/* Shared live-sync helper for dedicated Parfum Surgeon ad landing pages.
   Ensures prices, images, and stock edited in admin.html reflect immediately on ad pages. */
(function () {
  const cfg = window.STORE_CONFIG || {};
  const sb = cfg.backend || {};

  function parseImages(raw) {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw.filter(Boolean);
    const s = String(raw).trim();
    if (s.startsWith("[")) {
      try {
        const a = JSON.parse(s);
        if (Array.isArray(a)) return a.filter(Boolean);
      } catch (e) {}
    }
    return s ? [s] : [];
  }

  function resolveImg(path) {
    if (!path) return "../assets/logo/parfum-surgeon-logo.png";
    if (/^https?:\/\//i.test(path) || path.startsWith("../") || path.startsWith("data:")) return path;
    return "../" + path.replace(/^\.?\//, "");
  }

  function formatPKR(n) {
    return "PKR " + Number(n || 0).toLocaleString("en-PK");
  }

  async function loadLiveCatalog() {
    const local = Array.isArray(cfg.products) ? [...cfg.products] : [];
    const byId = new Map(local.map(p => [String(p.id), p]));
    if (!sb.supabaseUrl || !sb.supabaseAnonKey) return byId;
    try {
      const res = await fetch(`${sb.supabaseUrl}/rest/v1/products?select=*`, {
        cache: "no-store",
        headers: { apikey: sb.supabaseAnonKey, Authorization: `Bearer ${sb.supabaseAnonKey}` }
      });
      if (!res.ok) return byId;
      const rows = await res.json();
      if (Array.isArray(rows)) {
        rows.forEach(r => {
          const fb = byId.get(String(r.id)) || {};
          const updatedMs = r.updated_at ? Date.parse(r.updated_at) : 0;
          const useRepoImg = window.psPreferRepoImage ? psPreferRepoImage(r.image, fb.image) : (fb.image && (!r.image || !updatedMs || updatedMs < Date.parse("2026-11-15T18:00:00Z")));
          byId.set(String(r.id), {
            ...fb,
            ...r,
            image: useRepoImg ? fb.image : (r.image || fb.image),
            shortDescription: r.short_description || r.shortDescription || fb.shortDescription || "",
            description: r.description || fb.description || ""
          });
        });
        cfg.products = Array.from(byId.values());
      }
    } catch (e) { /* fallback to built-in config */ }
    return byId;
  }

  function bindOrderButtons() {
    document.querySelectorAll("[data-ad-buy]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.adBuy;
        if (!id || typeof Cart === "undefined") return;
        Cart.buyNow(id, 1);
      });
    });
    document.querySelectorAll("[data-ad-cart]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.adCart;
        if (!id || typeof Cart === "undefined") return;
        Cart.add(id, 1);
        const orig = btn.textContent;
        btn.textContent = "ADDED TO BAG";
        setTimeout(() => { btn.textContent = orig; }, 1400);
      });
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    bindOrderButtons();
    const map = await loadLiveCatalog();

    // Update any element bound to a product's live price, image, name, or description
    const renderPrices = () => {
      document.querySelectorAll("[data-live-price]").forEach(el => {
        const raw = map.get(el.dataset.livePrice);
        if (!raw || !raw.price) return;
        const p = window.PSSale ? PSSale.apply(raw) : raw;
        if (p.on_sale) {
          el.innerHTML = formatPKR(p.price) + ' <s class="ps-was">' + formatPKR(p.regular_price) + '</s>' +
            (el.closest(".ad-sticky-mobile") ? "" : ' <span class="ps-sale-chip">New Year &minus;' + p.sale_percent + '%</span>');
        } else {
          el.textContent = formatPKR(p.price);
        }
      });
      if (window.PSSale) cfg.products = PSSale.applyAll(Array.from(map.values()));
    };
    renderPrices();
    document.addEventListener("sale:updated", renderPrices);
    document.querySelectorAll("[data-live-img]").forEach(el => {
      const p = map.get(el.dataset.liveImg);
      if (!p) return;
      const imgs = parseImages(p.image);
      if (imgs[0]) el.src = resolveImg(imgs[0]);
    });
    document.querySelectorAll("[data-live-name]").forEach(el => {
      const p = map.get(el.dataset.liveName);
      if (p && p.name) el.textContent = p.name;
    });
    document.querySelectorAll("[data-live-desc]").forEach(el => {
      const p = map.get(el.dataset.liveDesc);
      if (p && (p.shortDescription || p.description)) el.textContent = p.shortDescription || p.description;
    });
  });
})();
