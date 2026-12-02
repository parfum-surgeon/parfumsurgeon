/* =====================================================================
   REVIEWS.JS — Luxury Customer Reviews, Star Rankings & Newsletter
   ===================================================================== */
(function () {
  const cfg = window.STORE_CONFIG || {};
  const sb = (cfg.supabase && cfg.supabase.url)
    ? cfg.supabase
    : { url: cfg.backend?.supabaseUrl || "", anonKey: cfg.backend?.supabaseAnonKey || "" };
  const LOCAL_REVIEWS_KEY = "ps_local_reviews_v1";
  let allReviews = [];
  let activeStarFilter = "all";
  let activeSort = "newest";

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function populateProductSelect() {
    const sel = document.getElementById("revProduct");
    if (!sel || !Array.isArray(cfg.products)) return;
    const current = sel.value;
    sel.innerHTML = `<option value="">Select Perfume *</option>` +
      cfg.products.map(p => `<option value="${esc(p.id)}">${esc(p.name)} (${esc(p.size || "50ml")})</option>`).join("");
    if (current) sel.value = current;
  }

  function computeProductRatings(rows) {
    const map = {};
    (rows || []).forEach(r => {
      const pid = String(r.product_id || "").trim();
      if (!pid) return;
      if (!map[pid]) map[pid] = { sum: 0, count: 0 };
      map[pid].sum += Math.max(1, Math.min(5, Number(r.rating) || 5));
      map[pid].count += 1;
    });
    const out = {};
    Object.keys(map).forEach(k => {
      out[k] = { avg: (map[k].sum / map[k].count).toFixed(1), count: map[k].count };
    });
    window.__psProductRatings = out;
    // Inject compact rating pills onto visible product cards
    document.querySelectorAll(".product-card[data-id]").forEach(card => {
      const info = out[card.dataset.id];
      const body = card.querySelector(".card-body");
      if (!info || !body || body.querySelector(".card-rating-pill")) return;
      const pill = document.createElement("div");
      pill.className = "card-rating-pill";
      pill.innerHTML = `<span class="stars">&#9733;</span> <strong>${info.avg}</strong> <span>(${info.count})</span>`;
      const title = body.querySelector("h3");
      if (title) title.insertAdjacentElement("afterend", pill);
    });
  }

  function renderRankingSummary(rows) {
    const grid = document.getElementById("reviewsGrid");
    if (!grid || !rows.length) return;
    let summary = document.getElementById("reviewRankingSummary");
    if (!summary) {
      summary = document.createElement("div");
      summary.id = "reviewRankingSummary";
      summary.className = "review-ranking-summary";
      grid.parentNode.insertBefore(summary, grid);
    }
    const total = rows.length;
    const avg = (rows.reduce((s, r) => s + Math.max(1, Math.min(5, Number(r.rating) || 5)), 0) / total).toFixed(1);
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    rows.forEach(r => {
      const st = Math.max(1, Math.min(5, Math.round(Number(r.rating) || 5)));
      counts[st] += 1;
    });
    const fullStars = Math.round(Number(avg));
    const starDisplay = "&#9733;".repeat(fullStars) + "&#9734;".repeat(5 - fullStars);

    summary.innerHTML = `
      <div class="ranking-score-col">
        <div class="ranking-big-num">${avg}</div>
        <div class="ranking-stars" aria-label="${avg} out of 5 stars">${starDisplay}</div>
        <div class="ranking-total">Based on ${total} verified ${total === 1 ? "review" : "reviews"}</div>
      </div>
      <div class="ranking-bars-col">
        ${[5, 4, 3, 2, 1].map(star => {
          const pct = Math.round((counts[star] / total) * 100);
          return `
            <button type="button" class="ranking-bar-row ${activeStarFilter === String(star) ? "is-active" : ""}" data-star-filter="${star}">
              <span class="ranking-bar-label">${star} &#9733;</span>
              <span class="ranking-bar-track"><span class="ranking-bar-fill" style="width:${pct}%"></span></span>
              <span class="ranking-bar-pct">${counts[star]}</span>
            </button>`;
        }).join("")}
      </div>
      <div class="ranking-controls-col">
        <button type="button" class="ranking-chip ${activeStarFilter === "all" ? "is-active" : ""}" data-star-filter="all">All (${total})</button>
        <select id="reviewSortSelect" class="ranking-sort-select" aria-label="Sort reviews">
          <option value="newest" ${activeSort === "newest" ? "selected" : ""}>Most Recent</option>
          <option value="highest" ${activeSort === "highest" ? "selected" : ""}>Highest Rated</option>
        </select>
      </div>
    `;

    summary.querySelectorAll("[data-star-filter]").forEach(btn => {
      btn.addEventListener("click", () => {
        activeStarFilter = btn.dataset.starFilter;
        renderReviewCards(allReviews);
      });
    });
    const sortEl = document.getElementById("reviewSortSelect");
    if (sortEl) {
      sortEl.addEventListener("change", () => {
        activeSort = sortEl.value;
        renderReviewCards(allReviews);
      });
    }
  }

  function renderReviewCards(rows) {
    const grid = document.getElementById("reviewsGrid");
    const eyebrow = document.getElementById("reviewsSummaryEyebrow");
    if (!grid || !Array.isArray(rows) || !rows.length) return;

    allReviews = rows;
    computeProductRatings(rows);
    renderRankingSummary(rows);

    const avg = (rows.reduce((s, r) => s + Number(r.rating || 5), 0) / rows.length).toFixed(1);
    if (eyebrow) eyebrow.textContent = `Customer Reviews · ★ ${avg} / 5.0 (${rows.length})`;

    let filtered = activeStarFilter === "all"
      ? [...rows]
      : rows.filter(r => Math.round(Number(r.rating) || 5) === Number(activeStarFilter));

    if (activeSort === "highest") {
      filtered.sort((a, b) => Number(b.rating || 5) - Number(a.rating || 5));
    } else {
      filtered.sort((a, b) => Date.parse(b.created_at || 0) - Date.parse(a.created_at || 0));
    }

    if (!filtered.length) {
      grid.innerHTML = `<div class="reviews-empty"><p>No ${esc(activeStarFilter)}-star reviews yet. Click "All" to view all verified impressions.</p></div>`;
      return;
    }

    grid.innerHTML = filtered.slice(0, 9).map(r => {
      const ratingNum = Math.max(1, Math.min(5, Number(r.rating) || 5));
      const stars = "★".repeat(ratingNum) + "☆".repeat(5 - ratingNum);
      const meta = [r.city, r.product_name].filter(Boolean).join(" · ");
      const dateLabel = r.created_at ? new Date(r.created_at).toLocaleDateString("en-PK", { month: "short", year: "numeric" }) : "";
      return `
        <article class="review-card ps-reveal is-visible">
          <div class="review-card-head">
            <div class="review-stars" aria-label="${ratingNum} out of 5 stars">${stars}</div>
            <span class="review-verified-tag">Verified</span>
          </div>
          <p class="review-quote">"${esc(r.comment)}"</p>
          <div class="review-author">
            <strong>${esc(r.customer_name)}</strong>
            <span>${esc(meta || "Verified Customer")}${dateLabel ? " · " + esc(dateLabel) : ""}</span>
          </div>
        </article>`;
    }).join("");
  }

  function loadLocalReviews() {
    try {
      const local = JSON.parse(localStorage.getItem(LOCAL_REVIEWS_KEY) || "[]");
      if (Array.isArray(local) && local.length) renderReviewCards(local);
    } catch (_) {}
  }

  async function loadApprovedReviews() {
    const grid = document.getElementById("reviewsGrid");
    if (!grid) return;
    if (!sb.url || !sb.anonKey) {
      loadLocalReviews();
      return;
    }

    try {
      const res = await fetch(
        `${sb.url}/rest/v1/reviews?select=id,customer_name,city,product_id,product_name,rating,comment,created_at&is_approved=eq.true&order=created_at.desc&limit=50`,
        {
          headers: {
            apikey: sb.anonKey,
            Authorization: `Bearer ${sb.anonKey}`
          },
          cache: "no-store"
        }
      );
      if (!res.ok) { loadLocalReviews(); return; }
      const rows = await res.json();
      if (!Array.isArray(rows) || !rows.length) { loadLocalReviews(); return; }
      renderReviewCards(rows);
    } catch (_) {
      loadLocalReviews();
    }
  }

  function initInteractiveStarPicker() {
    const sel = document.getElementById("revRating");
    if (!sel || document.getElementById("interactiveStarPicker")) return;
    const picker = document.createElement("div");
    picker.id = "interactiveStarPicker";
    picker.className = "star-picker-row";
    picker.setAttribute("role", "radiogroup");
    picker.setAttribute("aria-label", "Select star rating");
    const labels = ["", "Poor", "Fair", "Good", "Great", "Exceptional"];

    const renderStars = (val) => {
      picker.innerHTML = [1, 2, 3, 4, 5].map(n =>
        `<button type="button" class="star-picker-btn ${n <= val ? "is-filled" : ""}" data-star-val="${n}" aria-label="${n} stars">&#9733;</button>`
      ).join("") + `<span class="star-picker-label">${val}/5 &middot; ${labels[val] || ""}</span>`;
      picker.querySelectorAll("[data-star-val]").forEach(btn => {
        btn.addEventListener("click", () => {
          const v = Number(btn.dataset.starVal);
          sel.value = String(v);
          renderStars(v);
        });
      });
    };

    sel.style.display = "none";
    sel.insertAdjacentElement("afterend", picker);
    renderStars(Number(sel.value || 5));
    sel.form?.addEventListener("reset", () => setTimeout(() => renderStars(5), 0));
  }

  function wireReviewForm() {
    const form = document.getElementById("reviewSubmitForm");
    const msg = document.getElementById("revFormMsg");
    if (!form) return;

    initInteractiveStarPicker();

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("revName")?.value.trim();
      const city = document.getElementById("revCity")?.value.trim();
      const productSel = document.getElementById("revProduct");
      const productId = productSel?.value || "";
      const productName = productSel?.selectedOptions?.[0]?.textContent?.replace(/\s*\(.*\)$/, "") || "";
      const rating = Number(document.getElementById("revRating")?.value || 5);
      const comment = document.getElementById("revComment")?.value.trim();

      if (!name || !productId || !comment) {
        if (msg) msg.textContent = "Please fill in your name, perfume, and review.";
        return;
      }

      if (msg) msg.textContent = "Submitting your review...";
      try {
        if (sb.url && sb.anonKey && cfg.backend?.reviewsEnabled !== false) {
          const res = await fetch(`${sb.url}/rest/v1/reviews`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: sb.anonKey,
              Authorization: `Bearer ${sb.anonKey}`,
              Prefer: "return=minimal"
            },
            body: JSON.stringify({
              customer_name: name,
              city: city || null,
              product_id: productId,
              product_name: productName,
              rating,
              comment,
              is_approved: false
            })
          });
          if (res.ok) {
            form.reset();
            if (msg) msg.textContent = "Thank you! Your review has been submitted for approval.";
            return;
          }
        }
      } catch (_) { /* fall through to local save */ }

      try {
        const local = JSON.parse(localStorage.getItem(LOCAL_REVIEWS_KEY) || "[]");
        local.unshift({ customer_name: name, city, product_id: productId, product_name: productName, rating, comment, created_at: new Date().toISOString() });
        localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(local.slice(0, 30)));
        renderReviewCards(local);
      } catch (_) {}
      form.reset();
      if (msg) msg.textContent = "Thank you! Your review has been published.";
    });
  }

  function wireNewsletter() {
    const form = document.getElementById("newsletterForm");
    const msg = document.getElementById("newsletterMsg");
    if (!form) return;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("newsletterEmail")?.value.trim();
      if (!email) return;
      if (msg) msg.textContent = "Subscribing...";
      try {
        if (sb.url && sb.anonKey) {
          const res = await fetch(`${sb.url}/rest/v1/newsletter_subscribers`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: sb.anonKey,
              Authorization: `Bearer ${sb.anonKey}`,
              Prefer: "return=minimal"
            },
            body: JSON.stringify({ email })
          });
          if (res.ok || res.status === 409) {
            form.reset();
            if (msg) msg.textContent = "You're subscribed for Parfum Surgeon updates.";
            return;
          }
        }
      } catch (_) {}
      form.reset();
      if (msg) msg.textContent = "Thank you for subscribing to Parfum Surgeon.";
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    populateProductSelect();
    wireReviewForm();
    wireNewsletter();
    loadApprovedReviews();
  });
})();
