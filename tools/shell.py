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
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=Jost:wght@300;400;500;600&display=swap">
  <link rel="stylesheet" href="{r}css/style.css?v=70">
{ld}{extra}
</head>
'''

def header(r, active=""):
    def a(href, label, key):
        cls = ' class="active"' if key == active else ""
        return f'<a href="{href if href.startswith("/") else r + href}"{cls}>{label}</a>'
    return f'''<body class="ps-editorial">
  <a class="ps-skip" href="#main">Skip to content</a>
  <div class="top-promo-bar">Cash on Delivery across Pakistan &nbsp;&bull;&nbsp; Parfum concentration, 12+ hour longevity</div>
  <header class="site-header site-header-editorial">
    <div class="header-inner">
      <a href="/" class="logo-link" aria-label="Parfum Surgeon, home">
        <img id="storeLogo" src="{r}assets/logo/parfum-surgeon-logo.png" alt="Parfum Surgeon">
      </a>
      <div class="header-actions">
        <a href="{r}pages/wishlist" class="header-icon-link" aria-label="Wishlist">&#9825;<span class="wishlist-count hidden" id="headerWishlistCount">0</span></a>
        <a href="{r}pages/account" class="header-icon-link" aria-label="My Account">&#128100;</a>
        <a href="{r}checkout" class="cart-btn" aria-label="Bag"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg><span class="cart-count">0</span></a>
        <button class="nav-toggle" id="navToggle" aria-label="Open menu" aria-controls="mainNav" aria-expanded="false">&#9776;</button>
      </div>
      <nav class="main-nav" id="mainNav" aria-label="Main">
        {a("/", "Home", "home")}
        {a("/?filter=all#shop", "The Collection", "shop")}
        {a("/?filter=men#shop", "For Him", "men")}
        {a("/?filter=women#shop", "For Her", "women")}
        {a("pages/ad-tester-packs", "Discovery Sets", "sets")}
        {a("pages/blog", "The Journal", "journal")}
        {a("pages/about", "The Maison", "about")}
        {a("pages/contact", "Contact", "contact")}
        <a href="{r}pages/wishlist" class="mobile-only-nav">Wishlist</a>
        <a href="{r}pages/account" class="mobile-only-nav">My Account</a>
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
          <a href="/" class="footer-logo-link" aria-label="Parfum Surgeon, home">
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
            <li><a href="/?filter=all#shop">All Parfums</a></li>
            <li><a href="{r}pages/mens-perfumes-pakistan">For Him</a></li>
            <li><a href="{r}pages/womens-perfumes-pakistan">For Her</a></li>
            <li><a href="{r}pages/ad-tester-packs">Discovery Sets</a></li>
            <li><a href="{r}pages/long-lasting-perfumes-pakistan">Long-Lasting Perfumes</a></li>
          </ul>
        </div>
        <div>
          <h4>The Maison</h4>
          <ul>
            <li><a href="{r}pages/about">Our Story</a></li>
            <li><a href="{r}pages/blog">The Journal</a></li>
            <li><a href="{r}pages/fragrance-guide">Fragrance Guide</a></li>
            <li><a href="{r}pages/contact">Contact</a></li>
          </ul>
        </div>
        <div>
          <h4>Client Care</h4>
          <ul>
            <li><a href="{r}pages/track-order">Track an Order</a></li>
            <li><a href="{r}pages/delivery-info">Delivery</a></li>
            <li><a href="{r}pages/return-policy">Returns &amp; Exchange</a></li>
            <li><a href="{r}pages/privacy-policy">Privacy</a></li>
            <li><a href="{r}pages/terms">Terms</a></li>
            <li><a href="mailto:parfumsurgeon@gmail.com">parfumsurgeon@gmail.com</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">&copy; <span class="footer-year"></span> Parfum Surgeon, Lahore. All rights reserved.</div>
    </div>
  </footer>

  <script src="{r}config/store-config.js?v=10"></script>
  <script src="{r}js/sale.js?v=1"></script>
  <script src="{r}js/site-settings.js?v=5"></script>
  <script src="{r}js/wishlist.js?v=1"></script>
  <script src="{r}js/cart.js?v=11"></script>
  <script src="{r}js/main.js?v=8"></script>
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
