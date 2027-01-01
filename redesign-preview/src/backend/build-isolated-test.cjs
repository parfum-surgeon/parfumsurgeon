// Generates a rollback-only SQL test that uses empty temporary clones of the live schema.
// No production rows copied. Execute as a SQL batch in an authorized project session.
const fs=require('node:fs');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
let migration=read('checkout-migration.sql').replace(/^BEGIN;$/m,'').replace(/^COMMIT;$/m,'').replaceAll('public.','pg_temp.').replaceAll('ps_checkout_private.','pg_temp.');
migration=migration.split('\n').filter(line=>!/^\s*(REVOKE|GRANT|CREATE SCHEMA|ALTER POLICY)/i.test(line)).join('\n');
/* Public RPC wrappers are thin production-only entrypoints; the isolated test calls the
   temporary implementation directly so it does not create persistent objects. */
migration=migration.replace(/-- BEGIN API WRAPPERS[\s\S]*?-- END API WRAPPERS/g,'');
console.log('BEGIN;\nCREATE TEMP TABLE products (LIKE public.products INCLUDING ALL);\nCREATE TEMP TABLE orders (LIKE public.orders INCLUDING ALL);\nCREATE TEMP TABLE site_settings (LIKE public.site_settings INCLUDING ALL);\n'+migration+'\n'+read('checkout-isolated-test.sql')+'\nROLLBACK;');
