create table public.popdrops_orders (
  stripe_session_id text primary key,
  customer_id uuid references auth.users (id) on delete set null,
  placed_at timestamptz not null,
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  total integer not null check (total >= 0),
  payment_status text not null check (payment_status in ('paid', 'pending', 'failed', 'noPayment')),
  items jsonb not null check (jsonb_typeof(items) = 'array')
);

create index popdrops_orders_customer_placed
  on public.popdrops_orders (customer_id, placed_at desc);

alter table public.popdrops_orders enable row level security;

revoke all on public.popdrops_orders from anon, authenticated;
grant select on public.popdrops_orders to authenticated;
grant select, insert, update on public.popdrops_orders to service_role;

create policy "Customers can read their own PopDrops orders"
  on public.popdrops_orders for select
  to authenticated
  using ((select auth.uid()) = customer_id);

create function public.record_popdrops_order(
  p_session_id text,
  p_customer_id uuid,
  p_placed_at timestamptz,
  p_currency text,
  p_total integer,
  p_payment_status text,
  p_items jsonb
)
returns void
language sql
security invoker
set search_path = ''
as $$
  insert into public.popdrops_orders (
    stripe_session_id, customer_id, placed_at, currency, total, payment_status, items
  )
  values (p_session_id, p_customer_id, p_placed_at, p_currency, p_total, p_payment_status, p_items)
  on conflict (stripe_session_id) do update
    set payment_status = excluded.payment_status, total = excluded.total, items = excluded.items
    where popdrops_orders.payment_status not in ('paid', 'noPayment')
      and (popdrops_orders.payment_status <> 'failed' or excluded.payment_status in ('paid', 'noPayment'));
$$;

revoke all on function public.record_popdrops_order(text, uuid, timestamptz, text, integer, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.record_popdrops_order(text, uuid, timestamptz, text, integer, text, jsonb)
  to service_role;
