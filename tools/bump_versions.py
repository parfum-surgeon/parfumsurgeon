"""Bump ?v= cache-busting numbers on shared assets across every HTML page and the page generator."""
import re, glob
V = {'js/films.js': 2, 'js/reel.js': 2, 'css/style.css': 67, 'config/store-config.js': 10, 'js/sale.js': 1, 'js/site-settings.js': 5, 'js/cart.js': 10,
     'js/main.js': 8, 'js/products.js': 18, 'js/checkout.js': 4, 'js/product-page.js': 3, 'js/ad-landing.js': 2}
files = glob.glob('**/*.html', recursive=True) + ['tools/shell.py']
for f in files:
    s0 = s = open(f, encoding='utf-8').read()
    for path, v in V.items():
        s = re.sub(r'((?:\.\./|\{r\})*' + re.escape(path) + r')(\?v=\d+)?"', lambda m: m.group(1) + f'?v={v}"', s)
    if s != s0: open(f, 'w', encoding='utf-8', newline='').write(s)
print('done')
