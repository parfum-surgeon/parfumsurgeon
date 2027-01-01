-- Run only with checkout-migration.sql rewritten to pg_temp, in the same transaction.
-- Synthetic rows exclusively; no production product/order records are read or changed.
INSERT INTO pg_temp.products(id,name,gender,size,price,stock,active) VALUES
 ('qa-scent','QA fragrance','unisex','50ml',3500,8,true),
 ('qa-soldout','QA sold-out','unisex','50ml',3000,0,true);
INSERT INTO pg_temp.site_settings(key,value) VALUES ('storefront',
 '{"delivery_fee":250,"free_delivery_threshold":4000,"new_year_sale":{"enabled":true,"percent":15,"products":["qa-scent"]}}');
CREATE TEMP TABLE qa_checks (check_name text, passed boolean NOT NULL);
DO $$
DECLARE
 f jsonb := '{"name":"QA Synthetic","email":"qa@example.invalid","phone":"03000000000","province":"Punjab","city":"Lahore","address":"Synthetic QA address","reference":"QA-MANUAL-001"}';
 q jsonb; result jsonb; method text; i int:=0; ref text;
BEGIN
 FOREACH method IN ARRAY ARRAY['cod','easypaisa','jazzcash'] LOOP
   i:=i+1; ref:='PS-'||lpad(i::text,20,'0');
   q:=jsonb_build_object('order_id',ref,'fields',f,'method',method,'expected_total',3230,'items',jsonb_build_array(jsonb_build_object('id','qa-scent','qty',1)));
   result:=pg_temp.ps_redesign_place_order(q);
   INSERT INTO qa_checks VALUES(method||' order server total',(result->>'total')::numeric=3230);
   INSERT INTO qa_checks SELECT method||' payment status',payment_status=CASE WHEN method='cod' THEN 'Pending' ELSE 'Awaiting Verification' END FROM pg_temp.orders WHERE order_id=ref;
   PERFORM pg_temp.ps_redesign_place_order(q);
   INSERT INTO qa_checks VALUES(method||' idempotent', (SELECT count(*) FROM pg_temp.orders WHERE order_id=ref)=1 AND (SELECT stock FROM pg_temp.products WHERE id='qa-scent')=8-i);
   INSERT INTO qa_checks VALUES(method||' tracking', pg_temp.ps_redesign_track_order(ref,'qa@example.invalid')->>'id'=ref);
   INSERT INTO qa_checks VALUES(method||' wrong-contact blocked', pg_temp.ps_redesign_track_order(ref,'wrong@example.invalid') IS NULL);
 END LOOP;
 BEGIN
   PERFORM pg_temp.ps_redesign_place_order(q||jsonb_build_object('order_id','PS-00000000000000000004','expected_total',1));
   INSERT INTO qa_checks VALUES('tampered price rejected',false);
 EXCEPTION WHEN OTHERS THEN
   INSERT INTO qa_checks VALUES('tampered price rejected',SQLERRM='PRICE_CHANGED');
 END;
 BEGIN
   PERFORM pg_temp.ps_redesign_place_order(q||jsonb_build_object('order_id','PS-00000000000000000005','items','[{"id":"qa-soldout","qty":1}]'::jsonb));
   INSERT INTO qa_checks VALUES('sold-out rejected',false);
 EXCEPTION WHEN OTHERS THEN
   INSERT INTO qa_checks VALUES('sold-out rejected',SQLERRM='PRODUCT_UNAVAILABLE');
 END;
 BEGIN
   PERFORM pg_temp.ps_redesign_place_order(q||jsonb_build_object('order_id','PS-00000000000000000006','fields',f-'reference'));
   INSERT INTO qa_checks VALUES('missing wallet reference rejected',false);
 EXCEPTION WHEN OTHERS THEN
   INSERT INTO qa_checks VALUES('missing wallet reference rejected',SQLERRM='INVALID_ORDER');
 END;
 UPDATE pg_temp.orders SET order_status='Cancelled' WHERE order_id=ref;
 UPDATE pg_temp.orders SET order_status='Cancelled' WHERE order_id=ref;
 INSERT INTO qa_checks VALUES('stock restored exactly once',(SELECT stock FROM pg_temp.products WHERE id='qa-scent')=6);
 BEGIN
   UPDATE pg_temp.orders SET order_status='Pending' WHERE order_id=ref;
   INSERT INTO qa_checks VALUES('cancel reopening rejected',false);
 EXCEPTION WHEN OTHERS THEN
   INSERT INTO qa_checks VALUES('cancel reopening rejected',SQLERRM LIKE 'Cancelled orders cannot be reopened%');
 END;
END $$;
SELECT count(*) checks,count(*) FILTER (WHERE passed) passed,coalesce(array_agg(check_name) FILTER (WHERE NOT passed),'{}') failed FROM pg_temp.qa_checks;
