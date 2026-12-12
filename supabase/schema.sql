-- Ruang Cerita Digital - Supabase PostgreSQL Schema
-- Jalankan seluruh script ini di Supabase Dashboard -> SQL Editor -> New Query

-- 1. Tabel Counselors (Admin & Guru BK)
create table if not exists public.counselors (
  id text primary key,
  name text not null,
  role text not null check (role in ('konselor', 'admin')),
  role_label text not null,
  schedule text not null default '',
  whatsapp text not null default '',
  email text not null default '',
  room text not null default '',
  is_custom boolean not null default false,
  password_hash text,
  created_at timestamptz not null default now()
);

-- 2. Tabel Tickets (Tiket Konseling Siswa)
create table if not exists public.tickets (
  code text primary key,
  student_name text not null,
  student_class text not null,
  category text not null check (category in ('Masalah Pribadi', 'Sosial', 'Belajar', 'Karir')),
  story text not null,
  counseling_mode text not null check (counseling_mode in ('Online', 'Offline')),
  comm_method text not null check (comm_method in ('WhatsApp', 'Email')),
  contact_info text not null,
  preferred_time text not null,
  status text not null default 'Baru Masuk' check (status in ('Baru Masuk', 'Dijadwalkan', 'Sedang Ditangani', 'Selesai')),
  assigned_to text references public.counselors(id) on delete set null,
  scheduled_info text,
  internal_notes text not null default '',
  timeline jsonb not null default '[]'::jsonb,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tickets_created_at on public.tickets (created_at desc);
create index if not exists idx_tickets_assigned_to on public.tickets (assigned_to);
create index if not exists idx_tickets_status on public.tickets (status);

-- 3. Tabel Articles (Artikel Edukasi BK)
create table if not exists public.articles (
  id text primary key,
  slug text not null,
  category text not null check (category in ('Masalah Pribadi', 'Sosial', 'Belajar', 'Karir')),
  title text not null,
  summary text not null,
  read_time text not null default '3 menit baca',
  steps jsonb not null default '[]'::jsonb,
  body text not null,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

create index if not exists idx_articles_published_updated on public.articles (published, updated_at desc);

-- 4. Tabel School BK Info (Singleton konfigurasi layanan BK sekolah)
create table if not exists public.school_bk_info (
  id text primary key default 'default' check (id = 'default'),
  room_location text not null,
  drop_box_locations jsonb not null default '[]'::jsonb,
  offline_note text not null,
  services jsonb not null default '[]'::jsonb,
  emergency_contacts jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 5. Aktifkan Row Level Security (RLS) pada semua tabel dan beri hak akses khusus service_role.
-- Tanpa policy publik, akses anon/browser otomatis ditolak; hanya backend Next.js
-- dengan SUPABASE_SECRET_KEY / SUPABASE_SERVICE_ROLE_KEY yang dapat membaca dan menulis data.
alter table public.counselors enable row level security;
alter table public.tickets enable row level security;
alter table public.articles enable row level security;
alter table public.school_bk_info enable row level security;

grant usage on schema public to service_role;
grant all on table public.counselors, public.tickets, public.articles, public.school_bk_info to service_role;

-- 6. Seed awal (idempotent)
insert into public.counselors (
  id, name, role, role_label, schedule, whatsapp, email, room, is_custom
) values (
  'koordinator-bk',
  'Administrator BK',
  'admin',
  'Administrator BK',
  'Senin - Jumat • 08.00 - 14.00',
  '',
  '',
  '',
  false
) on conflict (id) do nothing;

insert into public.school_bk_info (
  id, room_location, drop_box_locations, offline_note, services, emergency_contacts
) values (
  'default',
  'Gedung Utama Lt. 1 (sebelah Ruang UKS)',
  '["Depan Pintu Ruang BK (Lt. 1)", "Sudut Tenang Perpustakaan Sekolah"]'::jsonb,
  'Tidak punya HP atau paket data? Kamu bisa menulis surat singkat di kertas (tulis nama, kelas, dan jadwal luangmu) lalu masukkan ke Kotak Curhat Fisik.',
  '[
    {
      "title": "Konseling Pribadi",
      "description": "Ruang aman untuk membicarakan kecemasan, stres, suasana hati, atau tantangan pribadi tanpa dihakimi."
    },
    {
      "title": "Bimbingan Sosial & Pertemanan",
      "description": "Pendampingan saat menghadapi konflik teman sebaya, kesulitan beradaptasi, atau tekanan kelompok."
    },
    {
      "title": "Bimbingan Belajar",
      "description": "Membantu mengatur waktu belajar, mengatasi rasa jenuh, dan menyiapkan strategi menghadapi ujian."
    },
    {
      "title": "Pengembangan Diri & Karir",
      "description": "Mengenali minat, bakat, kepercayaan diri, serta rencana lanjutan studi maupun jurusan."
    }
  ]'::jsonb,
  '[
    {
      "label": "Temui Guru BK atau Wali Kelas Segera",
      "detail": "Datangi langsung Ruang BK (Gedung Utama Lt. 1 sebelah UKS) atau ruang guru terdekat jika kamu merasa terancam."
    },
    {
      "label": "Petugas UKS / Satgas TPPK Sekolah",
      "detail": "Untuk pertolongan pertama fisik atau laporan perundungan berat di lingkungan sekolah."
    },
    {
      "label": "Layanan Darurat Nasional (112) & SAPA 129",
      "detail": "Hubungi nomor darurat 112 atau layanan perlindungan anak SAPA 129 jika berada di luar jam sekolah.",
      "actionHref": "tel:112"
    }
  ]'::jsonb
) on conflict (id) do nothing;
