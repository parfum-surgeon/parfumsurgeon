"""SEO/AEO/GEO pass (8 Dec 2026): keyword H1s, real prices for AI crawlers, perfume price page."""
import re, json, pathlib, html
R = pathlib.Path(__file__).resolve().parent.parent
B = 'https://parfumsurgeon.store'
P = [  # slug, gender, family, regular price, notes, occasion
 ('antidote','Men','Woody Amber',3299,'aromatic top, warm amber, dark woods','evenings, weddings, winter'),
 ('prescription','Men','Spicy Oriental',3299,'warm spice, resin, soft woods','gatherings, dinners'),
 ('compound','Men','Sweet Oriental',3249,'vanilla, spice, warm amber','evenings, date nights'),
 ('dosage','Men','Fresh Woody',3049,'crisp citrus, clean woods','office, daily wear'),
 ('catalyst','Men','Tobacco Leather',3499,'tobacco, leather, dry woods','executive, formal'),
 ('elixir','Unisex','Aromatic Aquatic',3149,'sea notes, aromatics, musk','everyday, summer'),
 ('remedy','Men','Spicy Woody',3099,'pepper, woods, smooth musk','late evenings'),
 ('formula','Men','Fruity Spicy',3099,'fruit, spice, warm base','nights out'),
 ('panacea','Men','Fresh Spicy',3499,'citrus, fresh spice, amber','daytime, summer'),
 ('serum','Women','Floral Fruity',3199,'peony, sparkling fruit, velvet musk','day to evening'),
]
sale = lambda r: round(r * 0.85 / 10) * 10
fmt = lambda n: f'{n:,}'
def rw(p, f):
    p = R / p; s = p.read_text(encoding='utf-8'); t = f(s)
    if t != s: p.write_text(t, encoding='utf-8'); print('updated', p.relative_to(R))

# 1. Home hero: keyword H1 in the kicker, display line becomes a styled paragraph
def home(s):
    s = s.replace('<span class="ph-kicker">Maison de Parfum &middot; Lahore</span>',
                  '<h1 class="ph-kicker">Luxury Perfumes &middot; Lahore</h1>')
    s = s.replace('<h1 id="phTitle"><span id="phTitleText">The science of</span> <em id="phTitleEm">signature scent.</em></h1>',
                  '<p id="phTitle" class="ph-title"><span id="phTitleText">The science of</span> <em id="phTitleEm">signature scent.</em></p>')
    return s
rw('index.html', home)
css_add = '''
/* SEO pass: keyword H1 lives in the hero kicker; the display line is a styled paragraph */
.ph-hero h1.ph-kicker { font-family: var(--font-sans); font-size: .66rem; font-weight: 400; line-height: 1.4; letter-spacing: .3em; text-transform: uppercase; color: var(--gold); margin: 0 0 22px; }
.ph-hero .ph-title { font-family: var(--font-display); line-height: 1.08; }
.section-header h1 { margin-bottom: 14px; font-size: clamp(1.75rem, 3vw, 2.7rem); }
.ps-price-table { width: 100%; border-collapse: collapse; margin: 26px 0 10px; font-size: .95rem; }
.ps-price-table th, .ps-price-table td { padding: 13px 10px; border-bottom: 1px solid rgba(0,0,0,.09); text-align: left; vertical-align: top; }
.ps-price-table th { font-size: .7rem; letter-spacing: .18em; text-transform: uppercase; color: var(--gold); font-weight: 500; }
.ps-price-table td s { color: #999; margin-left: 6px; font-size: .85em; }
.ps-price-table a { color: inherit; font-weight: 500; letter-spacing: .06em; }
@media (max-width: 640px) { .ps-price-table .hide-sm { display: none; } .ps-price-table th, .ps-price-table td { padding: 11px 6px; font-size: .88rem; } }
.ps-faq-list h3 { margin: 28px 0 8px; text-transform: none; letter-spacing: .02em; font-size: 1.05rem; }
'''
def css(s):
    s = re.sub(r'\.ph-hero h1( em)? \{', lambda m: f'.ph-hero h1{m.group(1) or ""}, .ph-hero .ph-title{m.group(1) or ""} {{', s)
    s = s.replace('  .ph-hero h1 {', '  .ph-hero h1, .ph-hero .ph-title {')
    return s if 'SEO pass: keyword H1' in s else s + css_add
rw('css/style.css', css)

# 2. One H1 per policy page
for f in ['contact','delivery-info','privacy-policy','return-policy','terms']:
    rw(f'pages/{f}.html', lambda s: re.sub(r'(<div class="section-header">\s*(?:<span[^>]*>.*?</span>\s*)?)<h2>(.*?)</h2>', r'\1<h1>\2</h1>', s, count=1, flags=re.S))

# 3. Template page is a duplicate of the static product pages
rw('product.html', lambda s: re.sub(r'<meta name="robots" content="[^"]*">', '<meta name="robots" content="noindex,follow">', s))

# 4. Ad landing pages point Google at the canonical product page
for p in ['antidote','compound','serum']:
    rw(f'pages/ad-the-{p}.html', lambda s, p=p: s.replace(f'rel="canonical" href="{B}/pages/ad-the-{p}"', f'rel="canonical" href="{B}/pages/the-{p}"'))

# 5. Real prices for AI search (llms.txt / llms-full.txt)
lo, hi = min(sale(r) for *_, r, _, _ in [(x[0],x[1],x[2],x[3],x[4],x[5]) for x in P]), 0
lo = min(sale(x[3]) for x in P); hi = max(x[3] for x in P)
price_line = f'50ml signature parfums from PKR {fmt(lo)} (New Year Sale, 15% off until 10 January 2027; regular PKR {fmt(min(x[3] for x in P))} to PKR {fmt(hi)})'
def llms(s):
    s = s.replace('priced at PKR 3,499 per 50ml bottle', 'with ' + price_line)
    s = s.replace('- **Price Range:** PKR 699 – PKR 3,499 (Best-in-class luxury perfumes under PKR 3,500 in Pakistan)',
                  f'- **Price Range:** PKR 699 – PKR {fmt(hi)}. {price_line}. Full price list: {B}/pages/perfume-price-in-pakistan')
    s = s.replace('ten high-concentration 50ml signature parfums at PKR 3,499 formulated', f'ten high-concentration 50ml signature parfums from PKR {fmt(lo)} (sale) formulated')
    s = s.replace('## Complete 50ml Signature Collection (Canonical HTML Pages — PKR 3,499)', '## Complete 50ml Signature Collection (Canonical HTML Pages, with current prices)')
    for slug, g, fam, reg, *_ in P:
        s = re.sub(rf'(- \*\*THE {slug.upper()}\*\* \()([^)]*)(\))', lambda m: f'{m.group(1)}{m.group(2).split(" | PKR")[0]} | PKR {fmt(sale(reg))} sale, regular PKR {fmt(reg)}{m.group(3)}', s)
        s = s.replace(f'**THE {slug.upper()}** ({g} | 50ml | PKR 3,499)', f'**THE {slug.upper()}** ({g} | 50ml | PKR {fmt(sale(reg))} on sale, regular PKR {fmt(reg)})')
    return s
rw('llms.txt', llms); rw('llms-full.txt', llms)

# 6. New page: Perfume Prices in Pakistan
shell = (R / 'pages/contact.html').read_text(encoding='utf-8')
head_end = shell.index('</head>'); main_s = shell.index('<main id="main">'); main_e = shell.index('</main>') + len('</main>')
title = 'Perfume Price in Pakistan 2026: Long-Lasting 50ml Parfums | Parfum Surgeon'
desc = f'Latest perfume prices in Pakistan: ten long-lasting 50ml parfums for men and women from PKR {fmt(lo)} (15% New Year Sale), 5ml testers from PKR 699. Cash on Delivery nationwide.'
url = f'{B}/pages/perfume-price-in-pakistan'
faqs = [
 ('What is the price of a good long-lasting perfume in Pakistan?', f'A quality 50ml parfum-concentration perfume in Pakistan typically costs PKR 3,000 to PKR 6,000. Parfum Surgeon 50ml parfums are PKR {fmt(min(x[3] for x in P))} to PKR {fmt(hi)}, and PKR {fmt(lo)} to PKR {fmt(max(sale(x[3]) for x in P))} during the New Year Sale (15% off until 10 January 2027).'),
 ('Which is the best perfume for men in Pakistan under PKR 3,500?', f'For evenings and weddings choose THE ANTIDOTE (woody amber, PKR {fmt(sale(3299))} on sale) or THE COMPOUND (sweet oriental, PKR {fmt(sale(3249))}). For office and daily wear choose THE DOSAGE (fresh woody, PKR {fmt(sale(3049))}). All three are 50ml parfums that last 10 to 12+ hours.'),
 ("Which is the best women's perfume in Pakistan at this price?", f'THE SERUM is a floral fruity 50ml parfum with peony, sparkling fruit and velvet musk, PKR {fmt(sale(3199))} on sale (regular PKR 3,199).'),
 ('Can I try a perfume before buying the full bottle?', 'Yes. The 5ml Discovery Set comes as a Pack of 3 for PKR 699 or a Pack of 5 for PKR 999, so you can wear each scent for a full day first.'),
 ('Is Cash on Delivery available, and what does delivery cost?', 'Yes. Every order can be paid by Cash on Delivery, EasyPaisa or JazzCash. Delivery anywhere in Pakistan is a flat PKR 250, dispatched from Lahore.'),
 ('How long do Parfum Surgeon perfumes last?', 'They are parfum concentration, the strongest grade, and last 10 to 12+ hours on skin and longer on clothes, even in Pakistani summer heat.'),
]
rows = ''.join(f'<tr><td><a href="../pages/the-{s}">THE {s.upper()}</a></td><td class="hide-sm">{g}</td><td class="hide-sm">{fam}</td><td><strong>PKR {fmt(sale(r))}</strong><s>PKR {fmt(r)}</s></td></tr>\n' for s,g,fam,r,_,_ in P)
cards = ''.join(f'<h3><a href="../pages/the-{s}">THE {s.upper()}</a>: PKR {fmt(sale(r))} <small style="color:#999"><s>PKR {fmt(r)}</s></small></h3><p>{g}\'s 50ml parfum, {fam.lower()}. Notes: {n}. Best for {o}.</p>\n' for s,g,fam,r,n,o in P)
ld = [
 {'@context':'https://schema.org','@type':'CollectionPage','name':title.split(' | ')[0],'url':url,'description':desc,'inLanguage':'en-PK',
  'isPartOf':{'@id':f'{B}/#website'},'about':{'@id':f'{B}/#organization'},'dateModified':'2026-12-08',
  'mainEntity':{'@type':'ItemList','numberOfItems':len(P),'itemListElement':[{'@type':'ListItem','position':i+1,'item':{'@type':'Product','name':f'THE {s.upper()} 50ml Parfum','url':f'{B}/pages/the-{s}','image':f'{B}/assets/products/the-{s}/01-hero.jpg?v=12','brand':{'@type':'Brand','name':'Parfum Surgeon'},'category':f'{g} perfume, {fam}','offers':{'@type':'Offer','price':str(sale(r)),'priceCurrency':'PKR','priceValidUntil':'2027-01-10','availability':'https://schema.org/InStock','url':f'{B}/pages/the-{s}'}}} for i,(s,g,fam,r,_,_) in enumerate(P)]}},
 {'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'Home','item':f'{B}/'},{'@type':'ListItem','position':2,'name':'Perfume Price in Pakistan','item':url}]},
 {'@context':'https://schema.org','@type':'FAQPage','mainEntity':[{'@type':'Question','name':q,'acceptedAnswer':{'@type':'Answer','text':a}} for q,a in faqs]},
]
head = shell[:head_end]
head = re.sub(r'<title>.*?</title>', f'<title>{html.escape(title)}</title>', head)
for k in ['description','twitter:description']: head = re.sub(rf'(name="{k}" content=")[^"]*', lambda m: m.group(1)+html.escape(desc), head)
head = re.sub(r'(property="og:description" content=")[^"]*', lambda m: m.group(1)+html.escape(desc), head)
for k in ['og:title']: head = re.sub(rf'(property="{k}" content=")[^"]*', lambda m: m.group(1)+html.escape(title), head)
head = re.sub(r'(name="twitter:title" content=")[^"]*', lambda m: m.group(1)+html.escape(title), head)
head = re.sub(r'(name="keywords" content=")[^"]*', r'\1perfume price in Pakistan, perfume prices Pakistan 2026, long lasting perfume price Pakistan, men perfume price Pakistan, women perfume price Pakistan, 50ml perfume price, perfume under 3500 Pakistan, perfume online Pakistan Cash on Delivery', head)
head = head.replace(f'{B}/pages/contact', url).replace('content="index,follow"', 'content="index,follow,max-image-preview:large,max-snippet:-1"')
head = head.replace('content="summary"', 'content="summary_large_image"').replace(f'{B}/assets/logo/parfum-surgeon-logo.png', f'{B}/assets/products/the-antidote/01-hero.jpg?v=12')
head += ''.join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>\n' for x in ld)
main = f'''<main id="main">
  <section class="section">
    <div class="container prose">
      <div class="section-header">
        <span class="eyebrow">Updated 8 December 2026 &middot; New Year Sale prices</span>
        <h1>Perfume Price in Pakistan</h1>
      </div>
      <p style="font-size:1.05rem;"><strong>Quick answer:</strong> Parfum Surgeon's ten long-lasting 50ml perfumes cost <strong>PKR {fmt(lo)} to PKR {fmt(max(sale(x[3]) for x in P))}</strong> during the New Year Sale (15% off until 10 January 2027; regular PKR {fmt(min(x[3] for x in P))} to PKR {fmt(hi)}). 5ml testers start at <strong>PKR 699</strong>. Delivery is a flat PKR 250 anywhere in Pakistan, with Cash on Delivery.</p>
      <table class="ps-price-table">
        <thead><tr><th>Perfume (50ml)</th><th class="hide-sm">For</th><th class="hide-sm">Fragrance family</th><th>Price</th></tr></thead>
        <tbody>
{rows}<tr><td><a href="../pages/ad-tester-packs">Discovery Set, 3 &times; 5ml</a></td><td class="hide-sm">Unisex</td><td class="hide-sm">Your choice of three</td><td><strong>PKR 699</strong><s>PKR 899</s></td></tr>
<tr><td><a href="../pages/ad-tester-packs">Discovery Set, 5 &times; 5ml</a></td><td class="hide-sm">Unisex</td><td class="hide-sm">Your choice of five</td><td><strong>PKR 999</strong><s>PKR 1,199</s></td></tr>
        </tbody>
      </table>
      <p style="text-align:center;margin:30px 0;"><a class="btn" href="/?filter=all#shop">Shop the Collection</a></p>
      <h2>Every perfume, with its price</h2>
      <div class="ps-faq-list">
{cards}      </div>
      <h2>Why parfum concentration is worth the price</h2>
      <p>Most perfumes sold cheaply in Pakistan are eau de toilette or body spray, with 5 to 15% fragrance oil, so they fade in two or three hours in the heat. Parfum is the strongest grade, with the most oil per spray, so one 50ml bottle lasts longer on skin and goes further over months of wear. Read more in <a href="../pages/journal/parfum-vs-eau-de-parfum">Parfum vs Eau de Parfum vs Eau de Toilette</a> and <a href="../pages/journal/how-to-make-perfume-last-longer">how to make perfume last longer in hot weather</a>.</p>
      <h2>Frequently asked questions</h2>
      <div class="ps-faq-list">
{''.join(f'<h3>{html.escape(q)}</h3><p>{html.escape(a)}</p>' for q,a in faqs)}
      </div>
      <p style="margin-top:30px;">Looking for something specific? See <a href="../pages/mens-perfumes-pakistan">men's perfumes</a>, <a href="../pages/womens-perfumes-pakistan">women's perfumes</a>, <a href="../pages/long-lasting-perfumes-pakistan">long-lasting perfumes</a> or the <a href="../pages/best-perfumes-under-3500-pakistan">best perfumes under PKR 3,500</a>.</p>
    </div>
  </section>
</main>'''
page = head + shell[head_end:main_s] + main + shell[main_e:]
page = page.replace('<a href="../pages/contact" class="active">Contact</a>', '<a href="../pages/contact">Contact</a>')
(R / 'pages/perfume-price-in-pakistan.html').write_text(page, encoding='utf-8'); print('wrote pages/perfume-price-in-pakistan.html')

# 7. Footer link on every page + sitemap + llms
for f in list(R.rglob('*.html')):
    if any(x in f.parts for x in ('node_modules','tools','supabase')): continue
    s = f.read_text(encoding='utf-8')
    m = re.search(r'<li><a href="([^"]*)long-lasting-perfumes-pakistan">Long-Lasting Perfumes</a></li>', s)
    if m and 'perfume-price-in-pakistan">Perfume Prices' not in s:
        s = s.replace(m.group(0), m.group(0) + f'\n            <li><a href="{m.group(1)}perfume-price-in-pakistan">Perfume Prices</a></li>'); f.write_text(s, encoding='utf-8')
def smap(s):
    if 'perfume-price-in-pakistan' not in s:
        s = s.replace('</urlset>', f'  <url>\n    <loc>{url}</loc>\n    <lastmod>2026-12-08</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.9</priority>\n  </url>\n</urlset>')
    return re.sub(r'<lastmod>2026-12-0[0-7]</lastmod>', '<lastmod>2026-12-08</lastmod>', s)
rw('sitemap.xml', smap)
rw('llms.txt', lambda s: s if 'Perfume Price in Pakistan (2026' in s else s.replace('## Discovery Sets & Curated Guides\n', f'## Discovery Sets & Curated Guides\n- **Perfume Price in Pakistan (2026 price list, all ten parfums):** {url}\n'))
