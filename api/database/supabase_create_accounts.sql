-- ============================================================
-- Akun inti HMPP PPKn
-- Jalankan di Supabase Dashboard -> SQL Editor.
-- Ganti kata sandi pada blok "params" sebelum menjalankan.
--
-- Catatan: Laravel memakai bcrypt $2y$. pgcrypto menghasilkan $2a$,
-- jadi prefix diubah ke $2y$ agar Hash::check() Laravel menerimanya.
-- ============================================================

create extension if not exists pgcrypto with schema extensions;

with params as (
  -- GANTI dengan kata sandi kuat (minimal 8 karakter) sebelum menjalankan.
  select 'GANTI-SANDI-INI!'::text as raw_password
),
accounts(name, email, role) as (
  values
    ('Super Admin',       'superadmin@hmpppkn.ac.id',  'superadmin'),
    ('Admin Sekretariat', 'sekretariat@hmpppkn.ac.id', 'admin'),
    ('Dosen Pembina',     'dosen@hmpppkn.ac.id',       'dosen')
    -- ,('Ketua HMPP PPKn', 'ketua@hmpppkn.ac.id', 'pengurus')
    -- ,('Anggota',         'anggota@hmpppkn.ac.id', 'anggota')
),
prepared as (
  select
    a.name,
    a.email,
    a.role,
    replace(
      extensions.crypt(p.raw_password, extensions.gen_salt('bf', 12)),
      '$2a$',
      '$2y$'
    ) as password_hash
  from accounts a
  cross join params p
)
insert into public.users (name, email, password, role, email_verified_at, created_at, updated_at)
select name, email, password_hash, role, now(), now(), now()
from prepared
on conflict (email) do update set
  name = excluded.name,
  password = excluded.password,
  role = excluded.role,
  email_verified_at = now(),
  updated_at = now();

-- Tautkan akun ke data anggota (opsional, aman diulang).
update public.members m
set user_id = u.id
from public.users u
where u.email = 'sekretariat@hmpppkn.ac.id'
  and m.code = 'ARK-003'
  and (m.user_id is null or m.user_id = u.id)
  and not exists (
    select 1 from public.members x
    where x.user_id = u.id and x.id <> m.id
  );

update public.members m
set user_id = u.id
from public.users u
where u.email = 'dosen@hmpppkn.ac.id'
  and m.code = 'ARK-007'
  and (m.user_id is null or m.user_id = u.id)
  and not exists (
    select 1 from public.members x
    where x.user_id = u.id and x.id <> m.id
  );

-- Verifikasi: hash_prefix harus "$2y$".
select id, name, email, role, left(password, 4) as hash_prefix
from public.users
where email in (
  'superadmin@hmpppkn.ac.id',
  'sekretariat@hmpppkn.ac.id',
  'dosen@hmpppkn.ac.id'
)
order by role;
