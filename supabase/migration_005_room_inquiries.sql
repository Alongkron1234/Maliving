-- คำขอนัดดูห้องจากหน้า landing: เขียนได้จากภายนอก แต่ไม่มีใครอ่านผ่าน anon/authenticated key ได้
create table if not exists public.room_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  phone text not null check (phone ~ '^0[0-9]{8,9}$'),
  preferred_floor integer not null check (preferred_floor in (1, 2)),
  created_at timestamptz not null default now()
);

alter table public.room_inquiries enable row level security;

create policy "room_inquiries_insert_only"
  on public.room_inquiries for insert
  to anon, authenticated
  with check (true);

-- rate limit ที่ระดับ database เพราะ anon key เรียก REST ตรงได้โดยไม่ผ่านฟอร์ม
create or replace function public.limit_room_inquiries()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.created_at := now();
  if (select count(*) from public.room_inquiries
        where phone = new.phone and created_at > now() - interval '1 hour') >= 3
     or (select count(*) from public.room_inquiries
        where created_at > now() - interval '1 hour') >= 30 then
    raise exception 'rate_limited';
  end if;
  return new;
end;
$$;

drop trigger if exists room_inquiries_rate_limit on public.room_inquiries;
create trigger room_inquiries_rate_limit
  before insert on public.room_inquiries
  for each row execute function public.limit_room_inquiries();
