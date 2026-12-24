

create table if not exists public.kosmate_user_data (
  user_email text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.kosmate_user_data enable row level security;

-- Catatan UAS/Prototipe: policy ini mengizinkan akses lewat anon key
-- agar web statis (HTML/JS + Google Sign-In) bisa baca/simpan data per email.
-- Untuk produksi penuh, disarankan pakai Supabase Auth (auth.uid()).
drop policy if exists "kosmate_read" on public.kosmate_user_data;
create policy "kosmate_read"
  on public.kosmate_user_data for select
  using (true);

drop policy if exists "kosmate_insert" on public.kosmate_user_data;
create policy "kosmate_insert"
  on public.kosmate_user_data for insert
  with check (true);

drop policy if exists "kosmate_update" on public.kosmate_user_data;
create policy "kosmate_update"
  on public.kosmate_user_data for update
  using (true)
  with check (true);
