/* Journal: merges articles written in the store dashboard (Supabase blog_posts)
   into the static Journal index, and renders them on journal/article.html?slug=... */
(function () {
  var sb = window.STORE_CONFIG && window.STORE_CONFIG.supabase;
  if (!sb || !sb.url || !sb.anonKey) return;
  var COVERS = ["tailoring", "muse", "candlelit", "silk", "lahore-dusk", "evening-muse", "dinner", "gentleman"];
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function cover(slug) { var h = 0; for (var i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0; return COVERS[h % COVERS.length]; }
  function api(q) {
    return fetch(sb.url + "/rest/v1/blog_posts?" + q, { headers: { apikey: sb.anonKey, Authorization: "Bearer " + sb.anonKey }, cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; });
  }
  function fmtDate(d) { try { return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return ""; } }

  var grid = document.getElementById("blogGrid");
  if (grid) {
    api("select=title,category,excerpt,slug,created_at&is_published=eq.true&order=created_at.desc").then(function (rows) {
      if (!Array.isArray(rows) || !rows.length) return;
      var html = rows.map(function (p) {
        return '<a class="ps-jcard" href="journal/article.html?slug=' + encodeURIComponent(p.slug) + '">' +
          '<figure><img src="../assets/lifestyle/' + cover(p.slug || p.title) + '.jpg" alt="" loading="lazy"></figure>' +
          '<div class="ps-jcard-copy"><span class="tf-eyebrow">' + esc(p.category || "The Journal") + '</span>' +
          '<h2>' + esc(p.title) + '</h2><p>' + esc(p.excerpt || "") + '</p><span class="tf-link-cta">Read the Article</span></div></a>';
      }).join("");
      var lead = grid.querySelector(".ps-jcard-lead");
      if (lead) lead.insertAdjacentHTML("afterend", html); else grid.insertAdjacentHTML("afterbegin", html);
    });
  }

  var reader = document.getElementById("journalReader");
  if (reader) {
    var slug = new URLSearchParams(location.search).get("slug") || "";
    if (!slug) return;
    api("select=title,category,excerpt,content,slug,created_at&is_published=eq.true&slug=eq." + encodeURIComponent(slug) + "&limit=1").then(function (rows) {
      var p = rows && rows[0];
      if (!p) { reader.querySelector("[data-j-title]").textContent = "Article not found"; return; }
      document.title = p.title + " | The Parfum Surgeon Journal";
      var md = document.querySelector('meta[name="description"]'); if (md && p.excerpt) md.setAttribute("content", p.excerpt);
      reader.querySelector("[data-j-title]").textContent = p.title;
      reader.querySelector("[data-j-kind]").textContent = p.category || "The Journal";
      reader.querySelector("[data-j-date]").textContent = fmtDate(p.created_at);
      reader.querySelector("[data-j-cover]").src = "../../assets/lifestyle/" + cover(p.slug) + ".jpg";
      var blocks = String(p.content || "").split(/\n\s*\n/);
      reader.querySelector("[data-j-body]").innerHTML = blocks.map(function (b) {
        b = b.trim(); if (!b) return "";
        if (/^##\s+/.test(b)) return "<h2>" + esc(b.replace(/^##\s+/, "")) + "</h2>";
        if (/^[-*]\s+/m.test(b) && b.split("\n").every(function (l) { return /^[-*]\s+/.test(l.trim()); }))
          return "<ul>" + b.split("\n").map(function (l) { return "<li>" + esc(l.trim().replace(/^[-*]\s+/, "")) + "</li>"; }).join("") + "</ul>";
        return "<p>" + esc(b).replace(/\n/g, "<br>") + "</p>";
      }).join("");
    });
  }
})();
