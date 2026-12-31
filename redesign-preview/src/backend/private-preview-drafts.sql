create table public.ps_preview_drafts (
 owner_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 payload jsonb not null default '{}'::jsonb check (jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 10000000),
 updated_at timestamptz not null default now()
);
alter table public.ps_preview_drafts enable row level security;
revoke all on public.ps_preview_drafts from public, anon, authenticated;
grant select, insert, update on public.ps_preview_drafts to authenticated;
create policy "Preview admin read own" on public.ps_preview_drafts for select to authenticated using (owner_id=(select auth.uid()) and (select public.is_store_admin()));
create policy "Preview admin insert own" on public.ps_preview_drafts for insert to authenticated with check (owner_id=(select auth.uid()) and (select public.is_store_admin()));
create policy "Preview admin update own" on public.ps_preview_drafts for update to authenticated using (owner_id=(select auth.uid()) and (select public.is_store_admin())) with check (owner_id=(select auth.uid()) and (select public.is_store_admin()));
