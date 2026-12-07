"""One-off: point every page at the v3 (navy + gold, salon / sunroom) renders."""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
deals = 'ad-antidote-hd|ad-serum-hd|ad-discovery-hd|campaign-women-hd|campaign-discovery-hd|discovery-trio-deal|hero-tomford-hd|signature-duo-deal|signature-duo-tall|hero-studio-bg|hero-banner'
rules = [
    (r'(assets/products/the-[a-z]+/0[1-4]-[a-z]+(?:-sm)?\.jpg)(?:\?v=\d+)?', r'\1?v=12'),
    (r'(assets/films/the-[a-z]+-film\.(?:mp4|jpg))(?:\?v=\d+)?', r'\1?v=12'),
    (r'(assets/films/brand-hero(?:-mobile)?\.(?:mp4|jpg))(?:\?v=\d+)?', r'\1?v=12'),
    (r'(assets/films/discovery-set-film\.(?:mp4|jpg))(?:\?v=\d+)?', r'\1?v=12'),
    (r'(assets/products/discovery-set/0[1-4]-[a-z]+\.jpg)(?:\?v=\d+)?', r'\1?v=12'),
    (r'((?<![\w-])tester-pack-[35]\.jpg)(?:\?v=\d+)?', r'\1?v=12'),
    (r'(assets/deals/(?:' + deals + r')\.jpg)(?:\?v=\d+)?', r'\1?v=12'),
]
n = 0
for f in list(root.rglob('*.html')) + list(root.rglob('*.js')) + list(root.rglob('*.xml')) + list(root.rglob('*.css')):
    if 'node_modules' in f.parts or f.name == 'bump_assets_v3.py': continue
    s = f.read_text(encoding='utf-8'); t = s
    for a, b in rules: t = re.sub(a, b, t)
    if t != s: f.write_text(t, encoding='utf-8'); n += 1; print('updated', f.relative_to(root))
print(n, 'files')
