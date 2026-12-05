"""Clean URLs sitewide: no index.html, no .html suffix in links (GitHub Pages serves /x for x.html).
Rewrites links only. Generator scripts in tools/ keep writing real .html files; run this after them."""
import re, glob, os
DOM = 'https://parfumsurgeon.store'
EXT = '.' + 'html'; IDX = 'index' + EXT
SELF = os.path.normpath(__file__)
files = [f for f in glob.glob('**/*', recursive=True)
         if f.endswith((EXT, '.js', '.xml', '.txt')) and not f.startswith(('supabase', '.git'))
         and os.path.abspath(f) != os.path.abspath(SELF)]
changed = 0
for f in files:
    s0 = s = open(f, encoding='utf-8').read()
    s = s.replace(DOM + '/' + IDX, DOM + '/')
    s = re.sub(re.escape(DOM) + r'(/[\w\-/]+?)\.html\b', DOM + r'\1', s)
    s = re.sub(r'(["\'`=(])(?:\.\./)*index\.html', r'\1/', s)
    s = re.sub(r'(["\'`(/][\w\-./{}$]*?[\w\-}])\.html(?=[?#"\'`)\s<])', r'\1', s)
    s = re.sub(r'(:\s*/[\w\-/]+)\.html\b', r'\1', s)
    if s != s0:
        with open(f, 'w', encoding='utf-8', newline='') as fh: fh.write(s)
        changed += 1
print('files changed', changed)
