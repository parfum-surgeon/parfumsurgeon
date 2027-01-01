# Production cutover — MUST NOT publish this preview as-is

The current production main baseline is d570d9eddab323dd5b27659603a9a714dc92af8d. The old sitemap contains 51 distinct URLs; all 51 corresponding HTML files and metadata have been inventoried in legacy-seo-baseline.json.

## Protect current rankings
- Keep the domain and all 51 existing canonical URLs. Do not overwrite root with the private demo or delete old /pages content. Integrate the approved templates into the existing canonical URLs (including legacy keyword landing pages and journal articles). Keep relevant headings, unique substantive body content, meta descriptions, FAQs and structured data, updating inaccurate product attributes and prices. A generic collection is not a replacement for a ranked article.
- The legacy redirects.json is a proposed routing reference only. GitHub Pages does not provide arbitrary server-side redirects. Do not activate those mappings unless the production host supports true permanent redirects and equivalence is verified.
- Include both the preserved canonical URL list and approved new pages in the final production sitemap; avoid duplicate canonical products. Confirm each route returns 200 or equivalent verified redirect; update Search Console only after launch.
- The private preview remains noindex/nofollow. The new production build must be generated with production-domain canonical and indexable public pages; admin, cart, account and checkout remain nonindexable. Retain existing verification files/tags, analytics, manifest and content.
- No ranking outcome is guaranteed. Snapshot Search Console and monitor clicks, coverage and canonical selection after launch.

## Backend gate (read-only check 2027-01-01)
32 existing products, 4 existing orders, 1 administrator; 0 live Cool Water 99 rows. RLS enabled on all five public tables (admin_users, orders, products, ps_preview_drafts, site_settings). is_store_admin exists; new checkout/track RPCs not observed. Do not enable new adapter until migration is tested in staging. New proposed prices are not live and must be synchronized to the backend before launch. Do not purge old orders, product media or settings. Login and orders use original authenticated production admin; private preview is not the production control center. Test authorization with an administrator and a non-admin separately. Verify server-calculated totals, inventory concurrency, payment reference validation, track order and manual wallet verification. Test real payments only with owner approval.
