-- Production fixture test: no persistent order, stock or payment changes.
-- Existing rows never modified. No payment provider is contacted.
BEGIN;
INSERT INTO public.products(id,name,gender,size,price,stock,active) VALUES
 ('ps-qa-fixture-20270101','QA temporary fragrance','unisex','50ml',3500,8,true),
 ('ps-qa-soldout-20270101','QA temporary sold-out','unisex','50ml',3000,0,true);
CREATE TEMP TABLE qa_checks(check_name text, passed boolean NOT NULL);
DO $$
DECLARE f jsonb := '{"name":"QA Synthetic","email":"qa@example.invalid","phone":"03000000000","province":"Punjab","city":"Lahore","address":"Synthetic QA address","reference":"QA-MANUAL-001"}';
 q jsonb; result jsonb; method text; i integer:=0; ref text; failure text; expected numeric;
BEGIN
 SELECT 3500 + CASE WHEN 3500>=coalesce((value::jsonb->>'free_delivery_threshold')::numeric,999999) THEN 0 ELSE coalesce((value::jsonb->>'delivery_fee')::numeric,250) END INTO expected FROM public.site_settings WHERE key='storefront';
 FOREACH method IN ARRAY ARRAY['cod','easypaisa','jazzcash'] LOOP
   i:=i+1; ref:='PS-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,20));
   q:=jsonb_build_object('order_id',ref,'fields',f,'method',method,'expected_total',expected,'items',jsonb_build_array(jsonb_build_object('id','ps-qa-fixture-20270101','qty',1)));
   EXECUTE 'SET LOCAL ROLE anon';
   result:=public.ps_redesign_place_order(q);
   PERFORM public.ps_redesign_place_order(q);
   EXECUTE 'RESET ROLE';
   INSERT INTO qa_checks VALUES (method||' server total',(result->>'total')::numeric=expected);
   INSERT INTO qa_checks SELECT method||' correct pending payment status',payment_status=CASE WHEN method='cod' THEN 'Pending' ELSE 'Awaiting Verification' END FROM public.orders WHERE order_id=ref;
   INSERT INTO qa_checks VALUES(method||' idempotent stock reservation',(SELECT stock FROM public.products WHERE id='ps-qa-fixture-20270101')=8-i AND (SELECT count(*) FROM public.orders WHERE order_id=ref)=1);
   EXECUTE 'SET LOCAL ROLE anon';
   result:=public.ps_redesign_track_order(ref,'qa@example.invalid');
   EXECUTE 'RESET ROLE';
   INSERT INTO qa_checks VALUES(method||' guest tracking',result->>'id'=ref);
   EXECUTE 'SET LOCAL ROLE anon';
   result:=public.ps_redesign_track_order(ref,'wrong@example.invalid');
   EXECUTE 'RESET ROLE';
   INSERT INTO qa_checks VALUES(method||' wrong contact blocked',result IS NULL);
 END LOOP;
 BEGIN
   EXECUTE 'SET LOCAL ROLE anon';
   PERFORM public.ps_redesign_place_order(q||jsonb_build_object('order_id','PS-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,20)),'expected_total',1));
   EXECUTE 'RESET ROLE';
   INSERT INTO qa_checks VALUES('tampered price rejected',false);
 EXCEPTION WHEN OTHERS THEN
   failure:=SQLERRM; EXECUTE 'RESET ROLE'; INSERT INTO qa_checks VALUES('tampered price rejected',failure='PRICE_CHANGED');
 END;
 BEGIN
   EXECUTE 'SET LOCAL ROLE anon';
   PERFORM public.ps_redesign_place_order(q||jsonb_build_object('order_id','PS-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,20)),'items','[{"id":"ps-qa-soldout-20270101","qty":1}]'::jsonb));
   EXECUTE 'RESET ROLE'; INSERT INTO qa_checks VALUES('sold-out rejected',false);
 EXCEPTION WHEN OTHERS THEN
   failure:=SQLERRM; EXECUTE 'RESET ROLE'; INSERT INTO qa_checks VALUES('sold-out rejected',failure='PRODUCT_UNAVAILABLE');
 END;
 BEGIN
   EXECUTE 'SET LOCAL ROLE anon';
   PERFORM public.ps_redesign_place_order(q||jsonb_build_object('order_id','PS-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,20)),'fields',f-'reference'));
   EXECUTE 'RESET ROLE'; INSERT INTO qa_checks VALUES('missing wallet reference rejected',false);
 EXCEPTION WHEN OTHERS THEN
   failure:=SQLERRM; EXECUTE 'RESET ROLE'; INSERT INTO qa_checks VALUES('missing wallet reference rejected',failure='INVALID_ORDER');
 END;
 UPDATE public.orders SET order_status='Cancelled' WHERE order_id=ref;
 UPDATE public.orders SET order_status='Cancelled' WHERE order_id=ref;
 INSERT INTO qa_checks VALUES('cancel restores stock once',(SELECT stock FROM public.products WHERE id='ps-qa-fixture-20270101')=6);
 BEGIN
 UPDATE public.orders SET order_status='Pending' WHERE order_id=ref;
 INSERT INTO qa_checks VALUES('cancel reopening blocked',false);
 EXCEPTION WHEN OTHERS THEN INSERT INTO qa_checks VALUES('cancel reopening blocked',SQLERRM LIKE 'Cancelled orders cannot be reopened%');
 END;
END $$;
SELECT count(*) checks,count(*) FILTER(WHERE passed) passed,coalesce(array_agg(check_name) FILTER(WHERE NOT passed),'{}') failed FROM qa_checks;
ROLLBACK;
