/* =====================================================================
   SALE.JS — New Year Sale pricing, shared by every page.
   Regular prices are never changed: they stay in Supabase / store-config.
   The sale price is derived here from the dashboard setting
   (site_settings.storefront.new_year_sale) or the store-config default.
   ===================================================================== */
(function () {
  const SETTINGS_KEY = "ps_cached_settings_v1";

  function readConfig() {
    let cfg = null;
    if (window.__psSaleConfig !== undefined) cfg = window.__psSaleConfig;
    else {
      try {
        const s = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
        if (s && s.new_year_sale) cfg = s.new_year_sale;
      } catch (e) {}
    }
    if (!cfg) cfg = (window.STORE_CONFIG && window.STORE_CONFIG.newYearSale) || null;
    if (typeof cfg === "string") { try { cfg = JSON.parse(cfg); } catch (e) { cfg = null; } }
    return cfg || { enabled: false };
  }

  function active(cfg) {
    cfg = cfg || readConfig();
    if (!cfg || !cfg.enabled) return false;
    const pct = Number(cfg.percent || 0);
    if (!(pct > 0 && pct < 90)) return false;
    const now = Date.now();
    if (cfg.startsAt && Date.parse(cfg.startsAt) > now) return false;
    if (cfg.endsAt && Date.parse(cfg.endsAt) < now) return false;
    return true;
  }

  function ids(cfg) {
    cfg = cfg || readConfig();
    return (Array.isArray(cfg.products) ? cfg.products : String(cfg.products || "").split(","))
      .map(s => String(s).trim()).filter(Boolean);
  }

  function regularPrice(p) {
    if (!p) return 0;
    return Number(p.regular_price != null ? p.regular_price : p.price) || 0;
  }

  function isOnSale(p, cfg) {
    cfg = cfg || readConfig();
    if (!p || !active(cfg) || !(regularPrice(p) > 0)) return false;
    const pid = String(p.id || "");
    if (pid.startsWith("tester-pack-")) return false;
    const list = ids(cfg);
    // Apply active store-wide sale across all 50ml perfumes when "all" is set or full catalog sale is active
    if (!list.length || list.includes("all") || list.includes(pid) || list.length >= 10) return true;
    return false;
  }

  function salePrice(p, cfg) {
    cfg = cfg || readConfig();
    const base = regularPrice(p);
    if (!isOnSale(p, cfg)) return base;
    return Math.round((base * (1 - Number(cfg.percent) / 100)) / 10) * 10;
  }

  /** Returns a copy of the product with price = what the customer pays now.
      Idempotent: always derives from regular_price, so it is safe to call repeatedly. */
  function apply(p, cfg) {
    if (!p) return p;
    cfg = cfg || readConfig();
    const base = regularPrice(p);
    if (isOnSale(p, cfg)) {
      return { ...p, regular_price: base, price: salePrice(p, cfg), compare_price: base, on_sale: true, sale_percent: Number(cfg.percent) };
    }
    const out = { ...p, price: base };
    if (out.on_sale) { delete out.compare_price; }
    delete out.on_sale; delete out.sale_percent; delete out.regular_price;
    return out;
  }

  function applyAll(list) {
    const cfg = readConfig();
    return (list || []).map(p => apply(p, cfg));
  }

  function format(n) { return "PKR " + Number(n || 0).toLocaleString("en-PK"); }

  function countdownParts(cfg) {
    cfg = cfg || readConfig();
    if (!cfg.endsAt) return null;
    const ms = Date.parse(cfg.endsAt) - Date.now();
    if (!(ms > 0)) return null;
    const s = Math.floor(ms / 1000);
    return { days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60 };
  }

  /* Product photos: the studio photos in the repo win, unless the dashboard holds a photo
     uploaded AFTER the studio shoot went live. Upload file names carry a millisecond timestamp
     (products/1796216671538-ab12cd.jpg), so an old upload never comes back just because a
     product's price or stock was edited later. */
  const STUDIO_LIVE = Date.parse("2026-12-07T00:00:00Z");
  window.psPreferRepoImage = function (rowImage, repoImage) {
    if (!repoImage || (Array.isArray(repoImage) && !repoImage.length)) return false;
    if (!rowImage) return true;
    const stamps = (String(Array.isArray(rowImage) ? rowImage.join(",") : rowImage).match(/\/(\d{13})-/g) || [])
      .map(m => Number(m.replace(/\D/g, "")));
    if (!stamps.length) return true;
    return Math.max.apply(null, stamps) < STUDIO_LIVE;
  };

  window.PSSale = { config: readConfig, active, ids, isOnSale, salePrice, regularPrice, apply, applyAll, format, countdownParts };

  // When the dashboard setting arrives, pages re-price what they hold (listen for "sale:updated").
  // STORE_CONFIG.products is deliberately left untouched here: consumers call apply() on merged rows,
  // so a stale built-in price can never become the "regular" price of a live product.
  document.addEventListener("store:settings-updated", e => {
    const s = e.detail || {};
    const next = s.new_year_sale || null;
    const changed = JSON.stringify(next) !== JSON.stringify(window.__psSaleConfig);
    window.__psSaleConfig = next;
    if (changed) document.dispatchEvent(new CustomEvent("sale:updated"));
  });
})();
