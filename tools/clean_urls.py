"""Clean URLs sitewide: no index.html, no .html suffix (GitHub Pages serves /x for x.html)."""
import re, glob
DOM = 'https://parfumsurgeon.store'
files = [f for f in glob.glob('**/*', recursive=True)
         if f.endswith(('.html', '.js', '.xml', '.txt', '.py')) and not f.startswith(('supabase', '.git'))]
changed = 0
for f in files:
    s0 = s = open(f, encoding='utf-8').read()
    # absolute
    s = s.replace(DOM + '/index', DOM + '/')
    s = re.sub(re.escape(DOM) + r'(/[\w\-/]+?)\.html\b', DOM + r'\1', s)
    # generator templates: / -> /
    s = s.replace('/', '/')
    # relative home links (/, ../../index.html, index.html) in attributes / strings
    s = re.sub(r'(["\'`=(])(?:\.\./)*index\.html', r'\1/', s)
    # relative links to other pages: strip .html before ? # or a closing quote
    s = re.sub(r'(["\'`(/][\w\-./{}$]*?[\w\-}])\.html(?=[?#"\'`)\s<])', r'\1', s)
    # robots / txt plain paths like "Disallow: /checkout"
    s = re.sub(r'(:\s*/[\w\-/]+)\.html\b', r'\1', s)
    if s != s0:
        open(f, 'w', encoding='utf-8').write(s); changed += 1
print('files changed', changed)
