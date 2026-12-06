-- Apply once to the Acompanhamento project. Existing memberships remain required.
begin;
create schema if not exists app_private;
revoke all on schema app_private from public;
grant usage on schema app_private to authenticated, anon;
create table if not exists app_private.authorized_users (
 user_id uuid primary key references auth.users(id) on delete cascade,
 enabled boolean not null default true,
 authorized_at timestamptz not null default now()
);
alter table app_private.authorized_users enable row level security;
revoke all on app_private.authorized_users from public, anon, authenticated;
-- Preserve the existing authorized team; future IDs require explicit provisioning.
insert into app_private.authorized_users(user_id)
select id from auth.users where deleted_at is null
on conflict(user_id) do nothing;
create or replace function app_private.is_authorized()
returns boolean language sql stable security definer set search_path = ''
as $$
 select auth.uid() is not null
 and exists(select 1 from app_private.authorized_users a where a.user_id=auth.uid() and a.enabled)
 and exists(select 1 from jsonb_array_elements(coalesce(auth.jwt()->'amr','[]'::jsonb)) as method where method->>'method'='password')
 and not coalesce((auth.jwt()->>'is_anonymous')::boolean,false)
$$;
revoke all on function app_private.is_authorized() from public;
grant execute on function app_private.is_authorized() to authenticated, anon;
create or replace function public.is_app_authorized()
returns boolean language sql stable security invoker set search_path = ''
as $$ select app_private.is_authorized() $$;
revoke all on function public.is_app_authorized() from public, anon;
grant execute on function public.is_app_authorized() to authenticated;
-- Scope: only rows owned by the new application (commercialApp).
-- Legacy projects such as Kronos retain their existing policies and behavior.
create policy commercial_authorized_ids_only on public.projects
as restrictive for all to anon, authenticated
using (not coalesce(config ? 'commercialApp',false) or (select app_private.is_authorized()))
with check (not coalesce(config ? 'commercialApp',false) or (select app_private.is_authorized()));
commit;
