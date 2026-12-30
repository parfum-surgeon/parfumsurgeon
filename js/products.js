/* Product cards load the optimized 3:4 studio copy; modal and lightbox also use harmonized 3:4 cards for bespoke editions. */
function cardSrc(u) {
  return String(u || "")
    .replace(/(assets\/products\/the-[a-z]+\/0[1-4]-[a-z]+)\.jpg/, "$1-sm.jpg")
    .replace(/(assets\/products\/[a-z0-9-]+\/)01-hero\.png/, "$101-card.jpg");
}
function fullSrc(u) {
  return String(u || "")
    .replace(/-sm\.jpg/, ".jpg")
    .replace(/(assets\/products\/[a-z0-9-]+\/)01-hero\.png/, "$101-card.jpg");
}

/* =====================================================================
   PRODUCTS.JS — product grid, filtering, search, and detail modal
   ===================================================================== */

let currentFilter = "all";
let currentMood = "all";
let currentSearch = "";
let modalQty = 1;
let activeModalProduct = null;
let modalImages = [];
let modalImageIndex = 0;

function parseProductImages(raw, productId) {
  let list = [];
  if (Array.isArray(raw)) list = raw.filter(Boolean);
  else {
    const str = String(raw || "").trim();
    if (str.startsWith("[")) {
      try {
        const arr = JSON.parse(str);
        if (Array.isArray(arr)) list = arr.filter(Boolean);
      } catch (e) {}
    } else if (str) {
      list = [str];
    }
  }
  const hiddenMap = window.__psHiddenImages || {};
  const hidden = productId && Array.isArray(hiddenMap[String(productId)]) ? hiddenMap[String(productId)] : [];
  if (!hidden.length) return list;
  const visible = list.filter(u => !hidden.includes(u));
  return visible.length ? visible : list;
}

function getPrimaryProductImage(raw, productId) {
  return parseProductImages(raw, productId)[0] || "";
}

function updateCatalogStructuredData(products) {
  const script = document.getElementById("catalogStructuredData");
  if (!script) return;
  const visible = (products || []).filter(p => p.active !== false);
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Parfum Surgeon Signature Perfume Collection",
    "description": "Explore signature perfumes for men, women and unisex wear from Parfum Surgeon Pakistan.",
    "numberOfItems": visible.length,
    "itemListElement": visible.map((p, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "Product",
        "name": p.name,
        "description": p.description || p.shortDescription || "Signature fragrance from Parfum Surgeon.",
        "image": new URL(resolveAssetPath(getPrimaryProductImage(p.image, p.id)), document.baseURI).href,
        "brand": { "@type": "Brand", "name": "Parfum Surgeon" },
        "category": p.gender === "women" ? "Women's Perfume" : p.gender === "men" ? "Men's Perfume" : "Unisex Perfume",
        "offers": {
          "@type": "Offer",
          "priceCurrency": "PKR",
          "price": Number(p.price || 0),
          "availability": Number(p.stock_quantity ?? p.stock ?? 1) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          "url": "https://parfumsurgeon.store/#shop"
        }
      }
    }))
  };
  script.textContent = JSON.stringify(itemList);
}

function shouldPreferRepoImage(row, fallback) {
  if (!fallback || !fallback.image) return false;
  if (window.psPreferRepoImage) return psPreferRepoImage(row && row.image, fallback.image);
  return !row || !row.image;
}

function normalizeStoreProduct(p, fallback = {}) {
  const genderRaw = String(p.gender || fallback.gender || "unisex").toLowerCase();
  const gender = ["men", "male", "m"].includes(genderRaw) ? "men"
    : ["women", "female", "f"].includes(genderRaw) ? "women" : "unisex";
  const out = {
    ...fallback,
    ...p,
    id: String(p.id || fallback.id || ""),
    name: p.name || fallback.name || "Parfum Surgeon",
    gender,
    size: p.size || p.size_ml ? (p.size || (p.size_ml + "ml")) : (fallback.size || "50ml"),
    price: Number(p.price ?? fallback.price ?? 3499),
    image: shouldPreferRepoImage(p, fallback) ? fallback.image : (p.image || fallback.image || ""),
    shortDescription: p.short_description || p.shortDescription || fallback.shortDescription || "",
    description: p.description || fallback.description || "",
    fragranceFamily: p.fragrance_family || p.fragranceFamily || fallback.fragranceFamily || "",
    personality: p.personality || fallback.personality || "",
    occasions: p.occasions || fallback.occasions || ""
  };
  // Regular price is whatever Supabase / store-config says; the sale price is derived from it.
  out.price = Number(p.regular_price ?? p.price ?? fallback.price ?? 3499);
  if (out.on_sale) delete out.compare_price;
  delete out.regular_price; delete out.on_sale; delete out.sale_percent;
  return window.PSSale ? PSSale.apply(out) : out;
}

document.addEventListener("sale:updated", () => {
  if (!Array.isArray(STORE_CONFIG.products) || !window.PSSale) return;
  STORE_CONFIG.products = STORE_CONFIG.products.map(p => PSSale.apply(p));
  renderProductGrid(); renderSignatureGrid(); renderDealsSection();
  if (typeof renderSaleSection === "function") renderSaleSection();
  updateCatalogStructuredData(STORE_CONFIG.products);
  if (typeof Cart !== "undefined" && typeof Cart.renderDrawer === "function") Cart.renderDrawer();
});

// Parfums lead the catalogue; 5ml discovery sets follow.
function sortCatalog(list) {
  const isSet = p => String(p && p.id || "").startsWith("tester-pack-");
  return (list || []).slice().sort((a, b) => Number(isSet(a)) - Number(isSet(b)));
}

const PRODUCTS_CACHE_KEY = "ps_cached_products_v11";

function readCachedProducts() {
  try {
    const raw = localStorage.getItem(PRODUCTS_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : null;
  } catch (e) {
    return null;
  }
}

function writeCachedProducts(products) {
  try {
    localStorage.setItem(PRODUCTS_CACHE_KEY, JSON.stringify(products));
  } catch (e) { /* storage unavailable */ }
}

async function loadStoreProducts() {
  const localProducts = (STORE_CONFIG.products || []).map(p => normalizeStoreProduct(p));
  const cfg = STORE_CONFIG.backend || {};
  const hasBackend = Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey);
  const cached = hasBackend ? readCachedProducts() : null;

  if (cached) {
    const localMap = new Map(localProducts.map(p => [p.id, p]));
    STORE_CONFIG.products = sortCatalog(cached.map(p => normalizeStoreProduct(p, localMap.get(String(p.id)) || {})));
    renderProductGrid();
    renderSignatureGrid();
    renderDealsSection();
    renderSaleSection();
    updateCatalogStructuredData(STORE_CONFIG.products);
  } else if (!hasBackend) {
    STORE_CONFIG.products = sortCatalog(localProducts);
    renderProductGrid();
    renderSignatureGrid();
    renderDealsSection();
    renderSaleSection();
    updateCatalogStructuredData(STORE_CONFIG.products);
    return;
  } else {
    const grid = document.getElementById("productGrid");
    if (grid) grid.innerHTML = '<div class="no-results">Loading signature collection...</div>';
  }

  try {
    const response = await fetch(
      `${cfg.supabaseUrl}/rest/v1/products?select=*&active=eq.true&order=name.asc`,
      { cache: "no-store", headers: { apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` } }
    );
    if (!response.ok) throw new Error(`Product API returned ${response.status}`);
    const rows = await response.json();
    if (!Array.isArray(rows)) throw new Error("Invalid products response");
    const localById = new Map(localProducts.map(p => [p.id, p]));
    // Database is authoritative: include newly-added products, and remove hidden products.
    const nextProducts = rows.map(row => normalizeStoreProduct(row, localById.get(String(row.id)) || {}));
    const dbIds = new Set(nextProducts.map(p => p.id));
    localProducts.forEach(lp => {
      if ((lp.id.startsWith("tester-pack-") || lp.isNewArrival) && !dbIds.has(lp.id)) {
        nextProducts.push(lp);
      }
    });
    const sortedProducts = sortCatalog(nextProducts);
    writeCachedProducts(sortedProducts);
    if (JSON.stringify(sortedProducts) !== JSON.stringify(STORE_CONFIG.products)) {
      STORE_CONFIG.products = sortedProducts;
      renderProductGrid();
      renderSignatureGrid();
      renderDealsSection();
      renderSaleSection();
      updateCatalogStructuredData(STORE_CONFIG.products);
      Cart.updateHeaderCount();
      if (typeof Cart.renderDrawer === "function") Cart.renderDrawer();
    }
  } catch (e) {
    console.error("Product API unavailable; showing built-in catalogue:", e);
    if (!cached) {
      STORE_CONFIG.products = sortCatalog(localProducts);
      renderProductGrid();
      renderSignatureGrid();
      renderDealsSection();
      renderSaleSection();
      updateCatalogStructuredData(STORE_CONFIG.products);
    }
  }
}


function getDealBundles(list) {
  const byId = id => list.find(p => p.id === id);
  const resolve = ids => ids.map(byId).filter(Boolean);
  return [
    {
      id: "duo-royal",
      tag: "HIS & HERS DUO · 2 × 50ML",
      title: "Royal Couple Pairing",
      items: resolve(["markhor", "vanilla-28"]),
      banner: "assets/dark-luxury/13-his-and-hers-signature-duo-dark.jpg"
    },
    {
      id: "duo-executive",
      tag: "OFFICE TO EVENING · 2 × 50ML",
      title: "Executive Day & Night",
      items: resolve(["office-for-men", "9pm"]),
      banner: "assets/dark-luxury/14-office-to-evening-duo-dark.jpg"
    },
    {
      id: "trio-flagship",
      tag: "FLAGSHIP TRIO · 3 × 50ML",
      title: "Bespoke Icons Trio",
      items: resolve(["elan", "wanted", "beckham-07"]),
      banner: "assets/dark-luxury/15-discovery-trio-gift-set-dark.jpg"
    },
    {
      id: "trio-women",
      tag: "WOMEN'S FLORAL TRIO · 3 × 50ML",
      title: "Luminous Her Collection",
      items: resolve(["florisse", "pink-flora", "miss-desire"]),
      banner: "assets/deals-and-testers/05-discovery-trio-gift-set.jpg"
    }
  ].filter(b => b.items.length >= 2);
}

function renderDealsSection() {
  const list = (STORE_CONFIG.products || []).filter(p => p.active !== false);
  const showcase = document.getElementById("dealsShowcase");
  const grid = document.getElementById("dealsGrid");
  if (!list.length) return;

  if (showcase) {
    const featured = list.slice(0, 3);
    showcase.innerHTML = featured.map(p => `
      <button type="button" class="deal-showcase-bottle" data-showcase-id="${p.id}" aria-label="View ${p.name} details">
        <img src="${cardSrc(resolveAssetPath(getPrimaryProductImage(p.image, p.id)))}" alt="${p.name}" loading="lazy">
        <span>${p.name}</span>
      </button>
    `).join("");
    showcase.querySelectorAll("[data-showcase-id]").forEach(btn => {
      btn.addEventListener("click", () => openProductModal(btn.dataset.showcaseId));
    });
  }

  if (grid) {
    const bundles = getDealBundles(list);
    grid.innerHTML = bundles.map(b => {
      const total = b.items.reduce((sum, p) => sum + Number(p.price || 0), 0);
      const regular = b.items.reduce((sum, p) => sum + Number(p.regular_price || p.compare_price || p.price || 0), 0);
      const savings = Math.max(0, regular - total);
      const thumbs = b.items.map(p => `<a href="pages/${encodeURIComponent(p.id)}" title="View ${p.name}"><img src="${cardSrc(resolveAssetPath(getPrimaryProductImage(p.image, p.id)))}" alt="${p.name}" loading="lazy"></a>`).join("");
      const names = b.items.map(p => p.name).join(" + ");
      return `
        <article class="deal-mini-card">
          <span class="deal-tag">${b.tag}</span>
          <h3>${b.title}</h3>
          <div class="deal-bottles-preview">${thumbs}</div>
          <p>${names}</p>
          <div class="deal-price-row">
            <strong>${Cart.formatPrice(total)}</strong>
            ${savings > 0 ? `<s style="opacity:.6;margin-left:8px;font-size:.86em;">${Cart.formatPrice(regular)}</s> <span style="color:#c6a46c;font-size:.78em;margin-left:6px;letter-spacing:.08em;text-transform:uppercase;">Save ${Cart.formatPrice(savings)}</span>` : ""}
          </div>
          <div style="display:flex;gap:8px;margin-top:10px;">
            <button type="button" class="btn btn-outline-dark" style="flex:1;padding:10px 12px;" data-deal-bag="${b.id}">Add to Bag</button>
            <button type="button" class="btn btn-gold" style="flex:1;padding:10px 12px;" data-deal-id="${b.id}">Order &mdash; COD</button>
          </div>
        </article>
      `;
    }).join("");

    grid.querySelectorAll("[data-deal-bag]").forEach(btn => {
      btn.addEventListener("click", () => {
        const bundle = bundles.find(b => b.id === btn.dataset.dealBag);
        if (!bundle) return;
        bundle.items.forEach(p => Cart.add(p.id, 1));
        Cart.openDrawer();
        if (typeof showToast === "function") showToast(`${bundle.title} added to bag`);
      });
    });

    grid.querySelectorAll("[data-deal-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        const bundle = bundles.find(b => b.id === btn.dataset.dealId);
        if (!bundle) return;
        try { sessionStorage.removeItem("parfumSurgeonBuyNow"); } catch (e) {}
        bundle.items.forEach(p => Cart.add(p.id, 1));
        window.location.href = "checkout";
      });
    });
  }
}

/* ---------- New Year Sale section (homepage) ---------- */
let nyTimer = null;
function renderSaleSection() {
  const sec = document.getElementById("newyear");
  const grid = document.getElementById("nyGrid");
  const cta = document.getElementById("phSaleCta");
  if (!sec || !grid || !window.PSSale) return;
  const cfg = PSSale.config();
  const items = (STORE_CONFIG.products || []).filter(p => p.on_sale && p.active !== false);
  const on = PSSale.active(cfg) && items.length > 0;
  sec.hidden = !on;
  if (cta) cta.hidden = !on;
  if (!on) { if (nyTimer) clearInterval(nyTimer); return; }
  const set = (id, v) => { const el = document.getElementById(id); if (el && v) el.textContent = v; };
  set("nyTitleText", cfg.title || "The New Year Sale");
  set("nyPct", `${cfg.percent}% off`);
  if (cfg.text) set("nyText", cfg.text);
  if (cfg.endsAt) {
    const d = new Date(cfg.endsAt);
    set("nyNote", `Sale prices apply automatically at checkout until ${d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}, while stocks last.`);
  }
  const label = g => g === "women" ? "For Her" : g === "men" ? "For Him" : "Unisex";
  const shown = items.slice(0, 4);   // the full sale range is in the collection below, flagged "Sale"
  grid.innerHTML = shown.map(p => `
    <article class="ny-card" data-id="${p.id}">
      <a class="ny-card-media" href="pages/${encodeURIComponent(p.id)}" aria-label="${p.name}">
        <span class="ny-badge">&minus;${p.sale_percent}%</span>
        <img src="${cardSrc(resolveAssetPath(getPrimaryProductImage(p.image, p.id)))}" alt="${p.name} 50ml parfum, New Year Sale" loading="lazy">
      </a>
      <div class="ny-card-body">
        <span class="ny-tag">${label(p.gender)} &middot; ${p.size || "50ml"}</span>
        <h3><a href="pages/${encodeURIComponent(p.id)}">${p.name}</a></h3>
        <div class="ny-price"><strong>${Cart.formatPrice(p.price)}</strong><s>${Cart.formatPrice(p.regular_price)}</s><em>Save ${Cart.formatPrice(p.regular_price - p.price)}</em></div>
        <div class="ny-actions">
          <button type="button" class="btn btn-outline-dark" data-ny-add="${p.id}">Add to Bag</button>
          <button type="button" class="btn btn-gold" data-ny-buy="${p.id}">Buy Now</button>
        </div>
      </div>
    </article>`).join("") + (items.length > shown.length
      ? `<a class="ny-more tf-link-cta" href="#shop">See all ${items.length} parfums on sale</a>` : "");
  grid.querySelectorAll("[data-ny-add]").forEach(b => b.addEventListener("click", () => Cart.add(b.dataset.nyAdd, 1)));
  grid.querySelectorAll("[data-ny-buy]").forEach(b => b.addEventListener("click", () => Cart.buyNow(b.dataset.nyBuy, 1)));
  const cd = document.getElementById("nyCountdown");
  const tick = () => {
    const parts = PSSale.countdownParts(cfg);
    if (!parts) { if (cd) cd.hidden = true; return; }
    if (cd) cd.hidden = false;
    Object.entries(parts).forEach(([k, v]) => { const el = cd && cd.querySelector(`[data-cd="${k}"]`); if (el) el.textContent = String(v).padStart(2, "0"); });
  };
  tick();
  if (nyTimer) clearInterval(nyTimer);
  nyTimer = setInterval(tick, 1000);
}

function renderSignatureGrid() {
  const grid = document.getElementById("signatureGrid");
  if (!grid) return;
  const items = (STORE_CONFIG.products || []).filter(p => p.active !== false);
  if (!items.length) {
    grid.innerHTML = '<p class="signature-empty">Our signature collection is being prepared. Please check back soon.</p>';
    return;
  }
  grid.innerHTML = items.map((p, index) => {
    const gender = p.gender === "women" ? "WOMEN" : p.gender === "men" ? "MEN" : "UNISEX";
    const image = resolveAssetPath(getPrimaryProductImage(p.image, p.id));
    return `
      <article class="signature-card" data-signature-id="${p.id}">
        <button class="signature-image-button" type="button" aria-label="View ${p.name}">
          <span class="signature-number">${String(index + 1).padStart(2, "0")}</span>
          <img src="${cardSrc(image)}" alt="${p.name} perfume bottle" loading="lazy" onerror="this.onerror=null;this.src='assets/logo/parfum-surgeon-logo.png';">
        </button>
        <div class="signature-card-body">
          <span class="signature-category">${gender} <i></i> ${p.size || "50ml"}</span>
          <h3>${p.name}</h3>
          <p>${p.shortDescription || p.fragranceFamily || "A signature Parfum Surgeon fragrance."}</p>
          <div class="signature-card-bottom"><strong>PKR ${Number(p.price || 0).toLocaleString("en-PK")}</strong><button type="button" class="signature-view">Discover scent <span aria-hidden="true">↗</span></button></div>
        </div>
      </article>`;
  }).join("");
  grid.querySelectorAll("[data-signature-id]").forEach(card => {
    card.querySelector(".signature-image-button").addEventListener("click", () => openProductModal(card.dataset.signatureId));
    card.querySelector(".signature-view").addEventListener("click", () => openProductModal(card.dataset.signatureId));
  });
}

function getProductStockInfo(p) {
  const hasExplicit = p.stock_quantity !== undefined && p.stock_quantity !== null && p.stock_quantity !== ""
    ? true
    : (p.stock !== undefined && p.stock !== null && p.stock !== "");
  const count = hasExplicit ? Math.max(0, Number(p.stock_quantity ?? p.stock)) : 12;
  const outOfStock = p.inStock === false || count <= 0;
  const lowStock = !outOfStock && count <= 8;
  return {
    count,
    outOfStock,
    lowStock,
    label: outOfStock ? "Out of Stock" : lowStock ? `Only ${count} left` : "In Stock",
    cls: outOfStock ? "stock-out" : lowStock ? "stock-low" : "stock-in"
  };
}

function getComparePrice(p) {
  const explicit = Number(p.compare_price || p.comparePrice || 0);
  const price = Number(p.price || 0);
  if (explicit > price) return explicit;
  if (p.id === "tester-pack-3" && price < 899) return 899;
  if (p.id === "tester-pack-5" && price < 1199) return 1199;
  if (!String(p.id || "").startsWith("tester-pack-") && !p.isNewArrival && price > 0 && price < 3499) return 3499;
  return 0;
}

function productCardHTML(p, index = 0) {
  const genderLabel = p.gender === "men" ? "Men's" : p.gender === "women" ? "Women's" : "Unisex";
  const stockInfo = getProductStockInfo(p);
  const comparePrice = getComparePrice(p);
  const savePct = comparePrice > p.price ? Math.round(((comparePrice - p.price) / comparePrice) * 100) : 0;
  const imgs = parseProductImages(p.image, p.id);
  const primaryImg = imgs[0] || "assets/logo/parfum-surgeon-logo.png";
  const hasMulti = imgs.length > 1;
  const badge = stockInfo.outOfStock
    ? '<span class="card-badge card-badge-out">Out of Stock</span>'
    : stockInfo.lowStock
      ? `<span class="card-badge card-badge-low">${stockInfo.label}</span>`
      : p.on_sale
        ? `<span class="card-badge card-badge-sale">&minus;${p.sale_percent}%</span>`
      : savePct > 0
        ? `<span class="card-badge card-badge-sale">&minus;${savePct}%</span>`
      : p.isNewArrival
        ? '<span class="card-badge card-badge-new">New</span>'
      : "";
  const frameMode = "frame-standard";
  const galleryControls = hasMulti ? `
        <button type="button" class="card-gallery-arrow prev" data-card-prev aria-label="Previous photo">&#10094;</button>
        <button type="button" class="card-gallery-arrow next" data-card-next aria-label="Next photo">&#10095;</button>
        <span class="card-gallery-counter" data-card-counter>1 / ${imgs.length}</span>` : "";
  return `
    <article class="product-card ${p.isNewArrival ? "is-bespoke" : ""} ${frameMode} ${stockInfo.outOfStock ? "is-out-of-stock" : ""}" data-id="${p.id}" data-img-idx="0">
      <div class="img-wrap" data-action="open-modal">
        ${badge}
        <img src="${cardSrc(resolveAssetPath(primaryImg))}" alt="${p.name} - Parfum Surgeon ${genderLabel} perfume" loading="lazy" onerror="this.onerror=null;this.src='assets/logo/parfum-surgeon-logo.png';">
        ${galleryControls}
      </div>
      <div class="card-body">
        <div class="tag-row">
          <span class="tag ${p.gender === "women" ? "tag-women" : "tag-men"}">${genderLabel}</span>
          <span class="tag tag-size">${p.size || "50ml"}</span>
          <span class="stock-pill ${stockInfo.cls}">${stockInfo.label}</span>
        </div>
        <h3><a href="${String(p.id).startsWith("tester-pack-") ? "pages/ad-tester-packs" : `pages/${encodeURIComponent(p.id)}`}">${p.name}</a></h3>
        <p class="short-desc">${p.shortDescription || ""}</p>
        <div class="price-row-card">
          <span class="price">${Cart.formatPrice(p.price)}</span>
          ${comparePrice > p.price ? `<span class="compare-price">${Cart.formatPrice(comparePrice)}</span>` : ""}
        </div>
        <div class="card-actions">
          <button class="btn btn-outline-dark" data-action="add-cart" ${stockInfo.outOfStock ? "disabled" : ""}>${stockInfo.outOfStock ? "Sold Out" : "Add to Bag"}</button>
          <button class="btn btn-gold" data-action="buy-now" ${stockInfo.outOfStock ? "disabled" : ""}>Buy Now</button>
        </div>
      </div>
    </article>
  `;
}

function renderProductGrid() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;
  let products = (STORE_CONFIG.products || []).filter(p => p.active !== false);
  const isTester = p => String(p.id || "").startsWith("tester-pack-");

  if (currentFilter === "new") {
    products = products.filter(p => p.isNewArrival);
  } else if (currentFilter === "men" || currentFilter === "women" || currentFilter === "unisex") {
    // Strictly separate Men, Women, and Unisex — never mix collections
    products = products.filter(p => !isTester(p) && p.gender === currentFilter);
  }
  if (currentMood !== "all") {
    const moodMap = {
      woody: ["wood", "cedar", "sandal", "oud", "spic", "pepper", "vetiver", "leather"],
      fresh: ["fresh", "citrus", "bergamot", "lemon", "aquatic", "marine", "crisp", "mint"],
      amber: ["amber", "oriental", "musk", "vanilla", "warm", "incense", "tonka"],
      floral: ["floral", "rose", "jasmine", "sweet", "bloom", "fruity", "peach", "berry", "peony", "lily", "magnolia"]
    };
    const terms = moodMap[currentMood] || [];
    if (terms.length) {
      products = products.filter(p => {
        const hay = [p.fragranceFamily, p.shortDescription, p.description, p.personality].join(" ").toLowerCase();
        return terms.some(t => hay.includes(t));
      });
    }
  }
  if (currentSearch.trim()) {
    const q = currentSearch.trim().toLowerCase();
    products = products.filter(p =>
      String(p.name || "").toLowerCase().includes(q) ||
      String(p.shortDescription || "").toLowerCase().includes(q) ||
      String(p.fragranceFamily || "").toLowerCase().includes(q)
    );
  }
  if (products.length === 0) {
    grid.classList.remove("is-grouped");
    grid.innerHTML = `<div class="no-results">No perfumes match your search. Try a different term or filter.</div>`;
    return;
  }

  const showGrouped = currentFilter === "all" && currentMood === "all" && !currentSearch.trim();
  if (showGrouped) {
    // Interleave bespoke + signature scents cleanly inside each gender collection so all 26 mix naturally
    const mixList = (arr) => {
      const a = arr.filter(p => p.isNewArrival);
      const b = arr.filter(p => !p.isNewArrival);
      const out = [];
      const n = Math.max(a.length, b.length);
      for (let i = 0; i < n; i++) {
        if (a[i]) out.push(a[i]);
        if (b[i]) out.push(b[i]);
      }
      return out;
    };
    const menAll = mixList(products.filter(p => !isTester(p) && p.gender === "men"));
    const womenAll = mixList(products.filter(p => !isTester(p) && p.gender === "women"));
    const unisexAll = mixList(products.filter(p => !isTester(p) && p.gender === "unisex"));
    const groups = [
      { id: "men-collection", eyebrow: "01 · FOR HIM", title: "Men’s Collection", link: "pages/mens-perfumes-pakistan", items: menAll },
      { id: "women-collection", eyebrow: "02 · FOR HER", title: "Women’s Collection", link: "pages/womens-perfumes-pakistan", items: womenAll },
      { id: "unisex-collection", eyebrow: "03 · SHARED SIGNATURES", title: "Unisex Collection", link: "pages/unisex-perfumes-pakistan", items: unisexAll },
      { id: "discovery-sets", eyebrow: "04 · SAMPLE AT HOME", title: "5ml Discovery Sets", link: "pages/ad-tester-packs", items: products.filter(p => isTester(p)) }
    ].filter(g => g.items.length > 0);

    grid.classList.add("is-grouped");
    grid.innerHTML = groups.map(g => `
      <div class="collection-group" id="${g.id}">
        <div class="collection-group-head">
          <div>
            <span class="collection-group-eyebrow">${g.eyebrow}</span>
            <h3 class="collection-group-title">${g.title}</h3>
          </div>
          <div class="collection-group-meta">
            <span class="collection-group-count">${g.items.length} ${g.items.length === 1 ? "scent" : "scents"}</span>
            <a class="collection-group-link" href="${g.link}">View Collection &rarr;</a>
          </div>
        </div>
        <div class="collection-group-grid">
          ${g.items.map((p, i) => productCardHTML(p, i)).join("")}
        </div>
      </div>
    `).join("");
  } else {
    grid.classList.remove("is-grouped");
    grid.innerHTML = products.map((p, i) => productCardHTML(p, i)).join("");
  }
  grid.querySelectorAll(".product-card").forEach(card => {
    const id = card.dataset.id;
    const prod = (STORE_CONFIG.products || []).find(x => x.id === id);
    const imgs = prod ? parseProductImages(prod.image, prod.id) : [];
    const stepCardImg = (delta) => {
      if (imgs.length <= 1) return;
      const next = (Number(card.dataset.imgIdx || 0) + delta + imgs.length) % imgs.length;
      card.dataset.imgIdx = String(next);
      const imgEl = card.querySelector(".img-wrap img");
      if (imgEl) imgEl.src = cardSrc(resolveAssetPath(imgs[next]));
      const ctr = card.querySelector("[data-card-counter]");
      if (ctr) ctr.textContent = `${next + 1} / ${imgs.length}`;
    };
    card.querySelector("[data-card-prev]")?.addEventListener("click", e => { e.stopPropagation(); stepCardImg(-1); });
    card.querySelector("[data-card-next]")?.addEventListener("click", e => { e.stopPropagation(); stepCardImg(1); });
    card.querySelectorAll('[data-action="open-modal"]').forEach(el =>
      el.addEventListener("click", () => openProductModal(id))
    );
    card.querySelector('[data-action="add-cart"]').addEventListener("click", () => {
      Cart.add(id, 1);
      Cart.openDrawer();
      if (typeof showToast === "function") showToast("Added to cart");
    });
    card.querySelector('[data-action="buy-now"]').addEventListener("click", () => {
      Cart.buyNow(id, 1);
    });
  });
}

function setFilter(filter) {
  currentFilter = filter;
  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.filter === filter);
  });
  renderProductGrid();
}

function setModalGalleryIndex(idx) {
  if (!modalImages.length) return;
  modalImageIndex = (idx + modalImages.length) % modalImages.length;
  const src = resolveAssetPath(modalImages[modalImageIndex]);
  const modalImg = document.getElementById("modalImage");
  if (modalImg) {
    modalImg.src = fullSrc(src);
    modalImg.alt = `${activeModalProduct?.name || "Parfum Surgeon"} (${modalImageIndex + 1}/${modalImages.length})`;
  }
  const lightbox = document.getElementById("imageLightbox");
  const lightboxImg = document.getElementById("imageLightboxPhoto");
  if (lightbox?.classList.contains("open") && lightboxImg) {
    lightboxImg.src = fullSrc(src);
  }
  const dotsEl = document.getElementById("modalGalleryDots");
  if (dotsEl) {
    dotsEl.querySelectorAll("button").forEach((b, i) => b.classList.toggle("active", i === modalImageIndex));
  }
  const counterEl = document.getElementById("modalGalleryCounter");
  if (counterEl) {
    counterEl.textContent = `${modalImageIndex + 1} / ${modalImages.length}`;
    counterEl.classList.toggle("hidden", modalImages.length <= 1);
  }
}

function openProductModal(id) {
  const product = STORE_CONFIG.products.find(p => p.id === id);
  if (!product) return;
  activeModalProduct = product;
  modalQty = 1;
  modalImages = parseProductImages(product.image, product.id);
  if (!modalImages.length) modalImages = ["assets/logo/parfum-surgeon-logo.png"];
  modalImageIndex = 0;

  const hasMultiple = modalImages.length > 1;
  document.getElementById("modalPrevImg")?.classList.toggle("hidden", !hasMultiple);
  document.getElementById("modalNextImg")?.classList.toggle("hidden", !hasMultiple);
  document.getElementById("lightboxPrevImg")?.classList.toggle("hidden", !hasMultiple);
  document.getElementById("lightboxNextImg")?.classList.toggle("hidden", !hasMultiple);

  const dotsEl = document.getElementById("modalGalleryDots");
  if (dotsEl) {
    dotsEl.innerHTML = hasMultiple
      ? modalImages.map((_, i) => `<button type="button" aria-label="Image ${i + 1}" class="${i === 0 ? "active" : ""}"></button>`).join("")
      : "";
    dotsEl.querySelectorAll("button").forEach((b, i) => {
      b.addEventListener("click", e => { e.stopPropagation(); setModalGalleryIndex(i); });
    });
  }

  setModalGalleryIndex(0);
  const stockInfo = getProductStockInfo(product);
  const comparePrice = getComparePrice(product);
  const stockBadge = document.getElementById("modalStockBadge");
  if (stockBadge) {
    stockBadge.textContent = stockInfo.lowStock ? `${stockInfo.label} in stock` : stockInfo.label;
    stockBadge.className = `stock-pill ${stockInfo.cls}`;
  }
  const addBtn = document.getElementById("modalAddCartBtn");
  const buyBtn = document.getElementById("modalBuyNowBtn");
  if (addBtn) {
    addBtn.disabled = stockInfo.outOfStock;
    addBtn.textContent = stockInfo.outOfStock ? "Sold Out" : "Add to Cart";
  }
  if (buyBtn) buyBtn.disabled = stockInfo.outOfStock;

  document.getElementById("modalTitle").textContent = product.name;
  document.getElementById("modalPrice").textContent = Cart.formatPrice(product.price);
  const compareEl = document.getElementById("modalComparePrice");
  if (compareEl) {
    if (comparePrice > product.price) {
      compareEl.textContent = Cart.formatPrice(comparePrice);
      compareEl.classList.remove("hidden");
    } else {
      compareEl.classList.add("hidden");
    }
  }
  document.getElementById("modalDescription").textContent = product.description || product.shortDescription || "A signature 50ml Parfum Surgeon fragrance crafted for lasting impression.";
  document.getElementById("modalGender").textContent = product.gender === "men" ? "Men's Collection" : product.gender === "women" ? "Women's Collection" : "Unisex Collection";
  document.getElementById("modalSize").textContent = product.size || "50ml";
  document.getElementById("modalPersonality").textContent = product.personality || "Refined, confident, memorable";
  document.getElementById("modalOccasions").textContent = product.occasions || "Daily wear & special evenings";
  document.getElementById("modalFamily").textContent = product.fragranceFamily || "Signature Blend";
  const pillsEl = document.getElementById("modalNotesPills");
  if (pillsEl) {
    const rawTags = [product.fragranceFamily, ...(String(product.personality || "").split(","))]
      .map(s => s.trim())
      .filter(Boolean)
      .slice(0, 4);
    pillsEl.innerHTML = rawTags.map(t => `<span class="modal-note-pill">${t}</span>`).join("");
  }
  document.getElementById("modalQty").textContent = modalQty;
  document.getElementById("modalOverlay").classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeProductModal() {
  document.getElementById("modalOverlay").classList.remove("open");
  document.getElementById("modalImageWrap").classList.remove("zoomed");
  document.body.style.overflow = "";
}

document.addEventListener("DOMContentLoaded", () => {
  loadStoreProducts();
  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => setFilter(btn.dataset.filter));
  });
  document.querySelectorAll(".mood-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      currentMood = chip.dataset.mood || "all";
      document.querySelectorAll(".mood-chip").forEach(c => c.classList.toggle("active", c === chip));
      renderProductGrid();
    });
  });
  const searchInput = document.getElementById("productSearch");
  if (searchInput) searchInput.addEventListener("input", e => {
    currentSearch = e.target.value;
    renderProductGrid();
  });
  const params = new URLSearchParams(window.location.search);
  if (params.get("filter")) setFilter(params.get("filter"));
  document.getElementById("modalCloseBtn")?.addEventListener("click", closeProductModal);
  document.getElementById("modalOverlay")?.addEventListener("click", e => {
    if (e.target.id === "modalOverlay") closeProductModal();
  });
  const imageLightbox = document.getElementById("imageLightbox");
  const imageLightboxPhoto = document.getElementById("imageLightboxPhoto");
  const imageLightboxClose = document.getElementById("imageLightboxClose");
  const openImageLightbox = () => {
    const source = document.getElementById("modalImage");
    if (!imageLightbox || !imageLightboxPhoto || !source?.src) return;
    imageLightboxPhoto.src = fullSrc(source.src);
    imageLightboxPhoto.alt = source.alt || "Parfum Surgeon perfume";
    imageLightbox.classList.add("open");
    imageLightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("image-lightbox-open");
  };
  const closeImageLightbox = () => {
    if (!imageLightbox) return;
    imageLightbox.classList.remove("open");
    imageLightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("image-lightbox-open");
    if (imageLightboxPhoto) imageLightboxPhoto.removeAttribute("src");
  };
  const attachSwipe = (el) => {
    if (!el) return;
    let startX = 0;
    el.addEventListener("touchstart", e => { startX = e.touches[0]?.clientX || 0; }, { passive: true });
    el.addEventListener("touchend", e => {
      if (modalImages.length <= 1) return;
      const endX = e.changedTouches[0]?.clientX || 0;
      const diff = endX - startX;
      if (Math.abs(diff) > 40) setModalGalleryIndex(modalImageIndex + (diff < 0 ? 1 : -1));
    }, { passive: true });
  };
  const modalWrap = document.getElementById("modalImageWrap");
  attachSwipe(modalWrap);
  attachSwipe(imageLightbox);
  document.getElementById("modalPrevImg")?.addEventListener("click", e => { e.stopPropagation(); setModalGalleryIndex(modalImageIndex - 1); });
  document.getElementById("modalNextImg")?.addEventListener("click", e => { e.stopPropagation(); setModalGalleryIndex(modalImageIndex + 1); });
  document.getElementById("lightboxPrevImg")?.addEventListener("click", e => { e.stopPropagation(); setModalGalleryIndex(modalImageIndex - 1); });
  document.getElementById("lightboxNextImg")?.addEventListener("click", e => { e.stopPropagation(); setModalGalleryIndex(modalImageIndex + 1); });
  modalWrap?.addEventListener("click", openImageLightbox);
  imageLightboxClose?.addEventListener("click", closeImageLightbox);
  imageLightbox?.addEventListener("click", event => {
    if (event.target === imageLightbox) closeImageLightbox();
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (imageLightbox?.classList.contains("open")) {
      closeImageLightbox();
    } else if (document.getElementById("modalOverlay")?.classList.contains("open")) {
      closeProductModal();
    }
  });
  document.getElementById("qtyIncBtn")?.addEventListener("click", () => {
    modalQty++;
    document.getElementById("modalQty").textContent = modalQty;
  });
  document.getElementById("qtyDecBtn")?.addEventListener("click", () => {
    if (modalQty > 1) modalQty--;
    document.getElementById("modalQty").textContent = modalQty;
  });
  document.getElementById("modalAddCartBtn")?.addEventListener("click", () => {
    if (!activeModalProduct) return;
    Cart.add(activeModalProduct.id, modalQty);
    showToast("Added to cart");
    closeProductModal();
  });
  document.getElementById("modalBuyNowBtn")?.addEventListener("click", () => {
    if (!activeModalProduct) return;
    Cart.buyNow(activeModalProduct.id, modalQty);
  });
});
