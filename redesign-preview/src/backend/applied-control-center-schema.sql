begin;
alter table public.orders add column if not exists courier text, add column if not exists tracking_number text;
create table if not exists public.reviews (
 id uuid primary key default gen_random_uuid(), product_id text not null, product_name text, customer_name text not null check (length(customer_name) between 1 and 120), city text, rating integer not null check (rating between 1 and 5), comment text not null check (length(comment) between 1 and 3000), is_approved boolean not null default false, created_at timestamptz not null default now());
create index if not exists idx_reviews_product_approved on public.reviews(product_id,is_approved);
create table if not exists public.coupons (
 id uuid primary key default gen_random_uuid(), code text unique not null check (length(code) between 1 and 64), discount_type text not null check(discount_type in ('percent','fixed')),discount_value numeric not null check(discount_value>0 and (discount_type<>'percent' or discount_value<=100)),min_order_amount numeric not null default 0 check(min_order_amount>=0),is_active boolean not null default true,expires_at timestamptz,created_at timestamptz not null default now());
create table if not exists public.blog_posts (
 id uuid primary key default gen_random_uuid(),title text not null,slug text unique not null,category text default 'Fragrance Guide',excerpt text,content text not null,featured_image text,seo_title text,seo_description text,is_published boolean not null default false,created_at timestamptz not null default now());
alter table public.reviews enable row level security;
alter table public.coupons enable row level security;
alter table public.blog_posts enable row level security;
revoke all on public.reviews,public.coupons,public.blog_posts from anon, authenticated;
grant select,insert on public.reviews to anon;
grant select,insert,update,delete on public.reviews,public.coupons,public.blog_posts to authenticated;
grant select on public.blog_posts to anon;
grant select,insert,update,delete on public.reviews,public.coupons,public.blog_posts to service_role;
create policy "Public read approved reviews" on public.reviews for select to anon,authenticated using(is_approved);
create policy "Public submit pending reviews" on public.reviews for insert to anon,authenticated with check(not is_approved);
create policy "Store admins manage reviews" on public.reviews for all to authenticated using((select public.is_store_admin())) with check((select public.is_store_admin()));
create policy "Store admins manage coupons" on public.coupons for all to authenticated using((select public.is_store_admin())) with check((select public.is_store_admin()));
create policy "Public read published journal" on public.blog_posts for select to anon,authenticated using(is_published);
create policy "Store admins manage journal" on public.blog_posts for all to authenticated using((select public.is_store_admin())) with check((select public.is_store_admin()));
commit;
