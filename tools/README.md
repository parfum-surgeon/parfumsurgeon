# Build helpers (not served)

Python 3 scripts that generate static pages. Run from the repository root.

- `python tools/journal.py .` regenerates `pages/blog.html`, `pages/about.html` and
  every article in `pages/journal/`. Edit the `ARTICLES` list to add or change one.
- `python tools/pdp_enrich.py .` regenerates the olfactory pyramid, wearer band and
  FAQ on each `pages/the-*.html` (between the `<!-- ps:enrich -->` markers).
