create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  event_id text not null check (char_length(event_id) between 1 and 100),
  full_name text not null check (char_length(full_name) between 2 and 100),
  matric_number text not null check (matric_number ~ '^[A-Z0-9][A-Z0-9/-]{2,39}$' and matric_number ~ '[0-9]'),
  checked_in_at timestamptz not null default now(),
  unique (event_id, matric_number)
);

create index if not exists attendance_event_latest_idx
  on public.attendance (event_id, checked_in_at desc, id desc);

alter table public.attendance enable row level security;
revoke all on table public.attendance from public, anon, authenticated, service_role;
grant select, insert on table public.attendance to service_role;
