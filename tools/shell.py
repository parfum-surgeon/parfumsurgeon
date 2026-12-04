"""Shared page shell (head, header, footer) for editorial pages."""
import json, html

SITE = "https://parfumsurgeon.store"

def esc(s): return html.escape(s, quote=True)

def head(r, title, desc, path, image, og_type="website", schema=(), extra=""):
    url = f"{SITE}/{path}"
    img = image if image.startswith("http") else f"{SITE}/{image}"
    ld = "\n".join(f'  <script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in schema)
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(desc)}">
  <meta name="robots" content="index,follow,max-image-preview:large">
  <link rel="canonical" href="{url}">
  <meta property="og:site_name" content="Parfum Surgeon">
  <meta property="og:type" content="{og_type}">
  <meta property="og:title" content="{esc(title)}">
  <meta property="og:description" content="{esc(desc)}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{img}">
  <meta property="og:locale" content="en_PK">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{esc(title)}">
  <meta name="twitter:description" content="{esc(desc)}">
  <meta name="twitter:image" content="{img}">
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png">
  <link rel="icon" type="image/png" sizes="192x192" href="/favicon-192x192.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="stylesheet" href="{r}css/style.css?v=51">
{ld}{extra}
</head>
'''

def header(r, active=""):
    def a(href, label, key):
        cls = ' class="active"' if key == active else ""
        return f'<a href="{r}{href}"{cls}>{label}</a>'
    return f'''<body class="ps-editorial">
  <a class="ps-skip" href="#main">Skip to content</a>
  <div class="top-promo-bar">Cash on Delivery across Pakistan &nbsp;&bull;&nbsp; Parfum concentration, 12+ hour longevity</div>
  <header class="site-header site-header-editorial">
    <div class="header-inner">
      <a href="{r}index.html" class="logo-link" aria-label="Parfum Surgeon, home">
        <img id="storeLogo" src="{r}assets/logo/parfum-surgeon-logo.png" alt="Parfum Surgeon">
      </a>
      <div class="header-actions">
        <a href="{r}pages/wishlist.html" class="header-icon-link" aria-label="Wishlist">&#9825;<span class="wishlist-count hidden" id="headerWishlistCount">0</span></a>
        <a href="{r}pages/account.html" class="header-icon-link" aria-label="My Account">&#128100;</a>
        <a href="{r}checkout.html" class="cart-btn" aria-label="Bag">&#128722;<span class="cart-count">0</span></a>
        <button class="nav-toggle" id="navToggle" aria-label="Open menu" aria-controls="mainNav" aria-expanded="false">&#9776;</button>
      </div>
      <nav class="main-nav" id="mainNav" aria-label="Main">
        {a("index.html", "Home", "home")}
        {a("index.html?filter=all#shop", "The Collection", "shop")}
        {a("index.html?filter=men#shop", "For Him", "men")}
        {a("index.html?filter=women#shop", "For Her", "women")}
        {a("pages/ad-tester-packs.html", "Discovery Sets", "sets")}
        {a("pages/blog.html", "The Journal", "journal")}
        {a("pages/about.html", "The Maison", "about")}
        {a("pages/contact.html", "Contact", "contact")}
        <a href="{r}pages/wishlist.html" class="mobile-only-nav">Wishlist</a>
        <a href="{r}pages/account.html" class="mobile-only-nav">My Account</a>
      </nav>
    </div>
  </header>
'''

def footer(r, scripts=()):
    extra = "\n".join(f'  <script src="{r}{s}"></script>' for s in scripts)
    return f'''
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a href="{r}index.html" class="footer-logo-link" aria-label="Parfum Surgeon, home">
            <img class="footer-logo" src="{r}assets/logo/parfum-surgeon-logo.png" alt="Parfum Surgeon" loading="lazy">
          </a>
          <p>Maison de parfum, Lahore. Ten signatures composed to be remembered.</p>
          <div class="footer-social">
            <a href="https://www.instagram.com/parfumsurgeon" target="_blank" rel="noopener" aria-label="Instagram">IG</a>
            <a href="https://www.facebook.com/share/1G25dWLNv8/?mibextid=wwXIfr" target="_blank" rel="noopener" aria-label="Facebook">FB</a>
          </div>
        </div>
        <div>
          <h4>The Collection</h4>
          <ul>
            <li><a href="{r}index.html?filter=all#shop">All Parfums</a></li>
            <li><a href="{r}pages/mens-perfumes-pakistan.html">For Him</a></li>
            <li><a href="{r}pages/womens-perfumes-pakistan.html">For Her</a></li>
            <li><a href="{r}pages/ad-tester-packs.html">Discovery Sets</a></li>
            <li><a href="{r}pages/long-lasting-perfumes-pakistan.html">Long-Lasting Perfumes</a></li>
          </ul>
        </div>
        <div>
          <h4>The Maison</h4>
          <ul>
            <li><a href="{r}pages/about.html">Our Story</a></li>
            <li><a href="{r}pages/blog.html">The Journal</a></li>
            <li><a href="{r}pages/fragrance-guide.html">Fragrance Guide</a></li>
            <li><a href="{r}pages/contact.html">Contact</a></li>
          </ul>
        </div>
        <div>
          <h4>Client Care</h4>
          <ul>
            <li><a href="{r}pages/track-order.html">Track an Order</a></li>
            <li><a href="{r}pages/delivery-info.html">Delivery</a></li>
            <li><a href="{r}pages/return-policy.html">Returns &amp; Exchange</a></li>
            <li><a href="{r}pages/privacy-policy.html">Privacy</a></li>
            <li><a href="{r}pages/terms.html">Terms</a></li>
            <li><a href="mailto:parfumsurgeon@gmail.com">parfumsurgeon@gmail.com</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">&copy; <span class="footer-year"></span> Parfum Surgeon, Lahore. All rights reserved.</div>
    </div>
  </footer>

  <script src="{r}config/store-config.js?v=5"></script>
  <script src="{r}js/site-settings.js?v=4"></script>
  <script src="{r}js/wishlist.js?v=1"></script>
  <script src="{r}js/cart.js?v=9"></script>
  <script src="{r}js/main.js?v=7"></script>
  <script src="{r}js/reveal.js?v=1"></script>
{extra}
</body>
</html>
'''

ORG = {"@type": "Organization", "name": "Parfum Surgeon", "url": SITE + "/",
       "logo": SITE + "/assets/logo/parfum-surgeon-logo.png"}

def crumbs(items):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + "/" + p} for i, (n, p) in enumerate(items)]}
