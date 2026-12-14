-- Photos and videos on reviews. They show at once, like the review text; to take something down, set hidden = true on
-- its review (the media goes with it). Files live in the public review-media bucket under <review id>/<n>.<ext>.
-- Visitors never upload straight to the bucket: the store's server checks each file, then hands out a one-time signed
-- upload link, and only attaches what actually landed in that review's folder.
-- Safe to run again: every statement here is a no-op once applied.
alter table public.popdrops_reviews
  add column if not exists media jsonb not null default '[]'::jsonb
  check (jsonb_typeof(media) = 'array' and jsonb_array_length(media) <= 5);

grant select (media) on public.popdrops_reviews to anon, authenticated;

-- Public reads by URL; no insert or update policy, so only signed upload links (made with the secret key) can write.
-- The bucket refuses anything over 50 MB or of another type, whatever the app says.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('review-media', 'review-media', true, 52428800,
  array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm', 'video/quicktime'])
on conflict (id) do nothing;
