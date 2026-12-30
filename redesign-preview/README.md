# Parfum Surgeon redesign — review candidate v16
This folder contains the tested, owner-only preview source and static build, not a production release. Existing live paths, media, Supabase integration and customer data remain untouched in the repository root. Do not deploy or merge this as a replacement for the live store without completing the launch checklist.
 
Build: `node redesign-preview/src/build.cjs` from the redesign-preview directory (or `cd redesign-preview && node src/build.cjs`). Serve `dist` as the document root, not the live repository root.

Original media audit: 280 media paths, including 16 video files. Two exact-content duplicate groups (four redundant paths) were identified but all paths retained to honor the owner's instruction that no images or videos be removed. Git stores identical content once as a blob. No production file or order record has been removed or modified.

Preview checkout and admin only use demo data. Real checkout, order tracking, payment/email, Supabase authentication, analytics, redirect mapping and production indexing must be integrated and tested prior to release. See `src/release/LAUNCH.md`. Product and hero video production is pending.
