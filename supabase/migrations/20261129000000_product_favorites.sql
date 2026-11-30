create table if not exists public.product_favorites (
    user_id uuid not null references auth.users (id) on delete cascade,
    product_id text not null,
    product_name text not null,
    created_at timestamptz not null default now(),
    constraint product_favorites_pkey primary key (user_id, product_id)
);

alter table public.product_favorites enable row level security;

grant select, insert, update, delete on public.product_favorites to authenticated;

drop policy if exists "Users can manage their own product favorites"
    on public.product_favorites;
create policy "Users can manage their own product favorites"
    on public.product_favorites
    for all
    to authenticated
    using ((select auth.uid()) = user_id)
    with check ((select auth.uid()) = user_id);

do $$
begin
    alter publication supabase_realtime add table public.product_favorites;
exception
    when duplicate_object then null;
end
$$;
