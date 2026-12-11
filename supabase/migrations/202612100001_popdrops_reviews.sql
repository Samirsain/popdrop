-- Product reviews. Anyone may write one without signing in, so the store's server is the only writer:
-- it validates the review, refuses links and limits each network to a few reviews a day (writer holds
-- a one-way hash of the address, never the address). Visitors read through the publishable key and
-- see only visible reviews. To take a review down, set hidden = true in the Supabase table editor.
create table public.popdrops_reviews (
  id uuid primary key default gen_random_uuid(),
  product_slug text not null check (product_slug ~ '^[a-z0-9-]{1,80}$'),
  rating smallint not null check (rating between 1 and 5),
  author text not null check (char_length(author) between 2 and 40),
  title text not null default '' check (char_length(title) <= 80),
  body text not null check (char_length(body) between 10 and 1000),
  writer text not null,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);

create index popdrops_reviews_product_created on public.popdrops_reviews (product_slug, created_at desc);
create index popdrops_reviews_writer_created on public.popdrops_reviews (writer, created_at desc);

alter table public.popdrops_reviews enable row level security;

-- The writer hash stays private: readers get every other column.
revoke all on public.popdrops_reviews from anon, authenticated;
grant select (id, product_slug, rating, author, title, body, hidden, created_at) on public.popdrops_reviews to anon, authenticated;
grant select, insert, update, delete on public.popdrops_reviews to service_role;

create policy "Anyone can read visible PopDrops reviews"
  on public.popdrops_reviews for select
  to anon, authenticated
  using (not hidden);
