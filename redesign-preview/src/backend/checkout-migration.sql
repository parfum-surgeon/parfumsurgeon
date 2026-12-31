-- STAGED ONLY. Apply in a cloned/test Supabase project and verify RLS before production approval.
-- Existing tables and orders are preserved; no asset is deleted.
BEGIN;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS courier text, ADD COLUMN IF NOT EXISTS tracking_number text;
CREATE OR REPLACE FUNCTION public.ps_redesign_place_order(payload jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE
  f jsonb := payload->'fields'; line jsonb; product public.products%ROWTYPE;
  config jsonb; sale jsonb; sale_ids jsonb; item_rows jsonb := '[]'; picked jsonb;
  ref text := payload->>'order_id'; method text := payload->>'method';
  amount numeric:=0; ship numeric; due numeric; unit_price numeric; qty integer;
  percent numeric; valid_sale boolean:=false; expected_count integer; old public.orders%ROWTYPE;
BEGIN
  IF ref !~ '^PS-[A-F0-9]{20}$' OR method NOT IN ('cod','easypaisa','jazzcash')
     OR jsonb_typeof(payload->'items') IS DISTINCT FROM 'array'
     OR jsonb_array_length(payload->'items') NOT BETWEEN 1 AND 32
     OR length(trim(coalesce(f->>'name',''))) NOT BETWEEN 2 AND 120
     OR length(trim(coalesce(f->>'email',''))) NOT BETWEEN 5 AND 160
     OR (f->>'email') !~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
     OR regexp_replace(coalesce(f->>'phone',''),'[^0-9]','','g') !~ '^(03[0-9]{9}|923[0-9]{9})$'
     OR length(trim(coalesce(f->>'city',''))) NOT BETWEEN 2 AND 100
     OR length(trim(coalesce(f->>'province',''))) NOT BETWEEN 2 AND 100
     OR length(trim(coalesce(f->>'address',''))) NOT BETWEEN 5 AND 500
     OR length(coalesce(f->>'reference',''))>100 OR length(coalesce(f->>'instructions',''))>500
     OR (method<>'cod' AND length(trim(coalesce(f->>'reference','')))<3)
  THEN RAISE EXCEPTION 'INVALID_ORDER'; END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(ref,0));
  SELECT * INTO old FROM public.orders WHERE order_id=ref LIMIT 1;
  IF FOUND THEN
    IF lower(old.email)=lower(f->>'email') AND old.mobile_number=f->>'phone' THEN
      RETURN jsonb_build_object('order_id',old.order_id,'total',old.grand_total,'status',old.order_status);
    END IF;
    RAISE EXCEPTION 'INVALID_REFERENCE';
  END IF;
  SELECT value::jsonb INTO config FROM public.site_settings WHERE key='storefront';
  IF config IS NULL THEN RAISE EXCEPTION 'STORE_SETTINGS_UNAVAILABLE'; END IF;
  sale:=coalesce(config->'new_year_sale','{}'); percent:=coalesce((sale->>'percent')::numeric,0);
  sale_ids:=CASE WHEN jsonb_typeof(sale->'products')='array' THEN sale->'products' ELSE to_jsonb(string_to_array(coalesce(sale->>'products',''),',')) END;
  valid_sale:=coalesce((sale->>'enabled')::boolean,false) AND percent>0 AND percent<90
    AND (nullif(sale->>'startsAt','') IS NULL OR (sale->>'startsAt')::timestamptz<=now())
    AND (nullif(sale->>'endsAt','') IS NULL OR (sale->>'endsAt')::timestamptz>=now());
  FOR line IN SELECT value FROM jsonb_array_elements(payload->'items') LOOP
    qty:=(line->>'qty')::integer; IF qty NOT BETWEEN 1 AND 99 THEN RAISE EXCEPTION 'INVALID_QUANTITY'; END IF;
    SELECT * INTO product FROM public.products WHERE id=line->>'id' AND active=true;
    IF NOT FOUND OR product.price IS NULL OR product.price<0 OR product.stock<qty THEN RAISE EXCEPTION 'PRODUCT_UNAVAILABLE'; END IF;
    IF qty + coalesce((SELECT sum((a->>'qty')::integer) FROM jsonb_array_elements(item_rows) a WHERE a->>'id'=product.id),0)>product.stock THEN RAISE EXCEPTION 'PRODUCT_UNAVAILABLE'; END IF;
    unit_price:=product.price;
    IF valid_sale AND product.id NOT LIKE 'tester-pack-%' AND (jsonb_array_length(sale_ids)=0 OR sale_ids ? '' OR sale_ids ? 'all' OR sale_ids ? product.id OR jsonb_array_length(sale_ids)>=10) THEN
      unit_price:=round(unit_price*(1-percent/100)/10)*10;
    END IF;
    picked:=coalesce(line->'scents','[]');expected_count:=CASE product.id WHEN 'tester-pack-3' THEN 3 WHEN 'tester-pack-5' THEN 5 ELSE 0 END;
    IF jsonb_typeof(picked) IS DISTINCT FROM 'array' OR jsonb_array_length(picked)<>expected_count THEN RAISE EXCEPTION 'INVALID_TESTER_SELECTION';END IF;
    IF expected_count>0 AND (SELECT count(DISTINCT p.id) FROM public.products p JOIN jsonb_array_elements_text(picked) x ON p.id=x.value WHERE p.active=true AND p.id NOT LIKE 'tester-pack-%')<>expected_count THEN RAISE EXCEPTION 'INVALID_TESTER_SELECTION'; END IF;
    amount:=amount+qty*unit_price;
    item_rows:=item_rows||jsonb_build_array(jsonb_build_object('id',product.id,'name',product.name,'qty',qty,'price',unit_price,'lineTotal',qty*unit_price,'scents',picked));
  END LOOP;
  ship:=greatest(0,coalesce((config->>'delivery_fee')::numeric,250));
  IF nullif(config->>'free_delivery_threshold','') IS NOT NULL AND amount>=(config->>'free_delivery_threshold')::numeric THEN ship:=0; END IF;
  due:=amount+ship;
  IF due IS DISTINCT FROM (payload->>'expected_total')::numeric THEN RAISE EXCEPTION 'PRICE_CHANGED'; END IF;
  INSERT INTO public.orders(order_id,customer_name,mobile_number,email,province,city,address,postal_code,order_notes,items,subtotal,delivery_fee,grand_total,payment_method,payment_reference,payment_status,order_status,created_at)
     VALUES(ref,trim(f->>'name'),trim(f->>'phone'),lower(trim(f->>'email')),trim(f->>'province'),trim(f->>'city'),trim(f->>'address'),left(f->>'postal',20),f->>'instructions',item_rows,amount,ship,due,method,CASE WHEN method='cod' THEN NULL ELSE trim(f->>'reference') END,CASE WHEN method='cod' THEN 'Pending' ELSE 'Awaiting Verification' END,'Pending',now());
  RETURN jsonb_build_object('order_id',ref,'total',due,'status','Pending');
END; $$;
REVOKE ALL ON FUNCTION public.ps_redesign_place_order(jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ps_redesign_place_order(jsonb) TO anon,authenticated;
CREATE OR REPLACE FUNCTION public.ps_redesign_track_order(reference text, contact text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE r public.orders%ROWTYPE; result jsonb;
BEGIN
  IF length(coalesce(reference,'')) NOT BETWEEN 8 AND 36 OR length(coalesce(contact,'')) NOT BETWEEN 5 AND 160 THEN RETURN NULL; END IF;
  SELECT * INTO r FROM public.orders WHERE upper(order_id)=upper(trim(reference)) AND (lower(email)=lower(trim(contact)) OR (length(regexp_replace(contact,'[^0-9]','','g'))>=10 AND regexp_replace(mobile_number,'[^0-9]','','g')=regexp_replace(contact,'[^0-9]','','g'))) LIMIT 1;
  IF NOT FOUND THEN RETURN NULL; END IF;
  result:=to_jsonb(r);
  RETURN jsonb_build_object('id',r.order_id,'created',r.created_at,'city',r.city,'method',r.payment_method,'total',r.grand_total,'status',r.order_status,'items',r.items,'courier',coalesce(result->>'courier',''),'tracking',coalesce(result->>'tracking_number',''));
END; $$;
REVOKE ALL ON FUNCTION public.ps_redesign_track_order(text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ps_redesign_track_order(text,text) TO anon,authenticated;
COMMIT;
