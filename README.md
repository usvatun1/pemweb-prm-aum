# Website PRM Jebres Timur

> Website untuk tugas mata kuliah Pemrograman Web berbasis Framework (TIF1336). Proyek ini memperkenalkan Pimpinan Ranting Muhammadiyah Jebres Timur melalui frontend React dan REST API Django.

> Website ini dibuat untuk tugas kuliah, bukan website resmi PRM Jebres Timur.

| Ringkasan | Keterangan |
|---|---|
| Mata kuliah | Pemrograman Web berbasis Framework (TIF1336) |
| Objek | Pimpinan Ranting Muhammadiyah Jebres Timur |
| Arsitektur | Frontend React terpisah dari backend Django REST API |
| Repository | Monorepo: folder `frontend/`, `backend/`, dan `compose.yaml` |

## Tautan

| Layanan | URL |
|---|---|
| Website | <https://prm-jebres-timur.awe.web.id> |
| API | <https://api.prm-jebres-timur.awe.web.id/api/> |
| Dokumentasi API (Swagger) | <https://api.prm-jebres-timur.awe.web.id/api/docs/> |
| Django Admin | <https://api.prm-jebres-timur.awe.web.id/admin/> |
| Video demo | Belum dicantumkan |

## Daftar isi

- [Anggota dan kontribusi](#anggota-dan-kontribusi)
- [Objek dan sumber data](#objek-dan-sumber-data)
- [Fitur website](#fitur-website)
- [Teknologi dan arsitektur](#teknologi-dan-arsitektur)
- [Menjalankan secara lokal](#menjalankan-secara-lokal)
- [Menjalankan dengan Docker](#menjalankan-dengan-docker)
- [API](#api)
- [Pengujian dan GitHub Actions](#pengujian-dan-github-actions)
- [Environment variable dan token](#environment-variable-dan-token)
- [Domain dan DNS](#domain-dan-dns)
- [Catatan pengumpulan](#catatan-pengumpulan)

## Anggota dan kontribusi

| Nama | NIM | Akun GitHub | Kontribusi |
|---|---|---|---|
| Usvatun Khsanah | L200240162 | [usvatun1](https://github.com/usvatun1) | Backend dan API, frontend, model/admin, seed data, media, pengujian, Docker, GitHub Actions, deploy varcel, dan docker deskop. |
| Avisa Putri Rosyida | L200240190 | [l200240190-ctrl](https://github.com/l200240190-ctrl) | Tampilan dan konten website, backend, frontend, model dan agenda, konfigurasi produksi, serta deploy supabase. |

Rincian kontribusi dirangkum dari riwayat commit repository.

## Objek dan sumber data

| Informasi | Keterangan |
|---|---|
| Nama objek | Pimpinan Ranting Muhammadiyah Jebres Timur |
| Jenis | Pimpinan Ranting Muhammadiyah (PRM) |
| Wilayah | Kecamatan Jebres, Kota Surakarta, Jawa Tengah |
| Organisasi induk | Pimpinan Cabang Muhammadiyah (PCM) Jebres |
| Pemberi izin | Belum dicantumkan di repository; lengkapi nama, jabatan, dan tanggal izin jika ada data/foto yang memerlukan izin. |

Lembar izin bertanda tangan, jika ada, dikumpulkan melalui Google Classroom dan tidak diunggah ke repository karena memuat data pribadi.

| Data/aset | Sumber | Tanggal dicatat |
|---|---|---|
| Nama dan susunan pengurus pada seed awal | Lampiran SK PCM Jebres Kota Surakarta No. 014/KEP/IV.0/A/2023 tentang PRM Jebres Timur, ditetapkan 20 Desember 2023 | 26 Desember 2026 |
| Alamat, WhatsApp, email, dan Instagram | Data kontak PRM Jebres Timur yang diberikan untuk proyek ini | 26 Desember 2026 |
| Logo Muhammadiyah | Berkas muhammadiyah.svg; atribusi ke [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg) | 26 Desember 2026 |
| Tujuh masjid pada Amal Usaha: nama, alamat, tautan Maps, dan foto | Foto, alamat, serta tautan Google Maps yang diberikan untuk proyek ini | 27 Desember 2026 |
| HidroponikMu Muhammadiyah Surakarta di Expo CRM Jateng 2026 | [PWM Jawa Tengah](https://pwmjateng.com/hidroponikmu-muhammadiyah-surakarta-expo-crm-jateng-2026/), 12 Agustus 2026; foto disertakan untuk proyek | 27 Desember 2026 |
| Cabang Ranting Award 2022 LPCR | [Muhammadiyah.or.id](https://muhammadiyah.or.id/2022/03/cabang-ranting-award-2022-lpcr-selesai-berikut-daftar-para-pemenangnya/), 2 Maret 2022; artikel menyebut PRM Jebres Timur juara 1 kategori vlog; foto disertakan untuk proyek | 27 Desember 2026 |
| Berkreasi Memandirikan Cabang dan Ranting Muhammadiyah | [Muhammadiyah Solo](https://muhammadiyahsolo.com/20260216/berkreasi-memandirikan-cabang-dan-ranting-muhammadiyah-14537), 16 Februari 2026; foto disertakan untuk proyek | 27 Desember 2026 |
| Agenda Open Recruitment Takmir, Cek Kesehatan Gratis, dan Kids Fun Game | Data kegiatan yang diberikan untuk proyek; Cek Kesehatan Gratis tercatat pada 1 November 2024 di Masjid Eid Salim Al-Anzi | 27 Desember 2026 |

Informasi yang belum tersedia dikosongkan atau ditampilkan sebagai “Belum tersedia”; data tidak ditambahkan sebagai fakta tanpa sumber.

**Atribusi logo:** Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0. Logo digunakan tanpa perubahan. Atribusi juga dicantumkan di footer website.

**Kode yang dipakai ulang dari Tugas 1:** Belum dicantumkan. Lengkapi dengan “tidak ada” atau sebutkan bagian yang digunakan beserta tautan repository asal.

## Fitur website

### Halaman publik

| Rute | Isi |
|---|---|
| / | Beranda, ringkasan layanan, berita terbaru, dan agenda mendatang |
| /profil | Sejarah, visi, misi, dan informasi organisasi |
| /kepengurusan | Susunan pengurus |
| /amal-usaha | Daftar masjid dan amal usaha |
| /layanan dan /layanan/:slug | Daftar dan detail layanan/program |
| /berita dan /berita/:slug | Daftar, pencarian, pagination, dan detail berita |
| /agenda | Agenda mendatang dan kegiatan yang sudah selesai |
| /unduhan | Dokumen untuk diunduh |
| /kontak | Kontak dan formulir pesan |

Website menyediakan tema terang/gelap, status pemuatan dan error saat mengambil data, serta judul dan deskripsi halaman. Berita draf dan berita terjadwal yang belum waktunya tidak ditampilkan ke publik. Formulir kontak memakai pembatasan kiriman dan honeypot untuk mengurangi spam.

### Area pengurus

Staf masuk melalui /masuk, lalu mengelola konten melalui /kelola. Fitur mencakup ringkasan, berita beserta gambar, pesan masuk, pengurus, amal usaha, dan akun admin. Endpoint kelola memerlukan akun staf; pengelolaan akses akun dibatasi untuk superadmin.

## Teknologi dan arsitektur

| Bagian | Teknologi/platform |
|---|---|
| Frontend | Vite, React, React Router |
| Backend dan REST API | Python, Django 6, Django REST Framework |
| Autentikasi API | Simple JWT; refresh token dapat dicabut |
| Dokumentasi API | drf-spectacular, OpenAPI, Swagger UI |
| Pengembangan lokal | SQLite; PostgreSQL pada Docker dan produksi |
| Database produksi | Supabase PostgreSQL |
| Media produksi | Supabase Storage melalui protokol S3 |
| Deployment | Vercel untuk frontend dan backend |
| Container | Docker Compose, Gunicorn, nginx |
| Otomasi | GitHub Actions untuk test backend, build frontend, dan pemeriksaan Docker Compose |

~~~mermaid
flowchart LR
    B[Browser] -->|HTTPS| FE["Frontend React + Vite<br/>Vercel<br/>prm-jebres-timur.awe.web.id"]
    FE -->|JSON dan JWT| API["Django REST API<br/>Vercel<br/>api.prm-jebres-timur.awe.web.id"]
    API -->|PostgreSQL| DB[(Supabase PostgreSQL)]
    API -->|S3 API| S[(Supabase Storage)]
    B -->|Gambar publik| S
~~~

Frontend ditempatkan di Vercel karena mendukung build Vite dan HTTPS. Backend juga ditempatkan di Vercel; rencana awal memakai Render, tetapi pendaftarannya meminta verifikasi kartu. Supabase dipakai untuk PostgreSQL dan penyimpanan gambar agar data serta media tidak bergantung pada filesystem instance aplikasi.

## Menjalankan secara lokal

### Backend

Persyaratan: Python 3.12 atau lebih baru dan [uv](https://docs.astral.sh/uv/).

~~~powershell
cd backend
Copy-Item .env.example .env
uv sync --frozen
uv run python manage.py migrate
uv run python manage.py seed_data
uv run python manage.py createsuperuser
uv run python manage.py runserver
~~~

Backend lokal berjalan di http://localhost:8000. API tersedia di /api/, Swagger di /api/docs/, dan Django Admin di /admin/.

### Frontend

Persyaratan: Node.js LTS dan npm.

~~~powershell
cd frontend
Copy-Item .env.example .env
npm ci
npm run dev
~~~

Frontend development berjalan di http://localhost:5173. Nilai VITE_API_URL di frontend/.env menentukan alamat API.

## Menjalankan dengan Docker

Persyaratan: Git dan Docker Desktop. Dari folder hasil clone, jalankan:

~~~powershell
docker compose up --build
~~~

| Service | Fungsi | Alamat lokal |
|---|---|---|
| web | Frontend React yang disajikan nginx | <http://localhost:3000> |
| api | Django dan Gunicorn; migrasi berjalan saat container mulai | <http://localhost:8000/api/> |
| db | PostgreSQL 17, hanya tersedia di jaringan Docker | Tidak membuka port ke host |

Pada terminal lain, isi data awal dan buat akun admin:

~~~powershell
docker compose exec api uv run python manage.py seed_data
docker compose exec api uv run python manage.py createsuperuser
~~~

Database dan gambar tersimpan dalam named volume. docker compose down mempertahankan data; docker compose down -v menghapus volume database dan media.

## API

Semua endpoint diawali /api/. Skema OpenAPI tersedia di /api/schema/ dan dokumentasi interaktif di /api/docs/.

| Method dan endpoint | Keterangan |
|---|---|
| GET /profil/ | Satu objek profil organisasi |
| GET /pengurus/ | Daftar pengurus |
| GET /amal-usaha/ | Daftar amal usaha; mendukung pencarian dan filter bidang |
| GET /layanan/, GET /layanan/{slug}/ | Layanan dan detail layanan |
| GET /berita/, GET /berita/{slug}/ | Berita publik, pencarian ?search=, 6 item per halaman |
| GET /agenda/?waktu=akan-datang atau ?waktu=selesai | Filter agenda berdasarkan waktu |
| GET /tautan/, GET /unduhan/ | Tautan terkait dan dokumen |
| POST /pesan/ | Mengirim pesan kontak; validasi dan throttling diterapkan |
| POST /auth/token/, POST /auth/token/refresh/, POST /auth/logout/ | Login, refresh, dan pencabutan refresh token |
| /kelola/berita/ | CRUD berita staf, termasuk draf dan unggah gambar |
| /kelola/pesan/ | Membaca pesan dan mengubah status dibaca |
| /kelola/pengurus/, /kelola/amal-usaha/, /kelola/akun/ | Pengelolaan staf sesuai izin akses |

API memakai ViewSet dan Router, serializer DRF, permission class, pagination berita, pencarian, filter agenda, dan throttling untuk pesan serta login. CORS dikonfigurasi melalui environment variable dan tidak mengizinkan semua origin.

## Pengujian dan GitHub Actions

Test backend dijalankan dari folder backend:

~~~powershell
uv run python manage.py test
~~~

Workflow [.github/workflows/main.yml](.github/workflows/main.yml) berjalan pada push dan pull request. Workflow memeriksa migrasi, menjalankan test backend, membangun frontend, lalu menjalankan Docker Compose dari clone bersih dan memeriksa halaman, login, unggah gambar, serta persistensi data setelah container dimulai ulang.

## Environment variable dan token

Contoh konfigurasi tersedia di [backend/.env.example](backend/.env.example) dan [frontend/.env.example](frontend/.env.example). Rahasia produksi disimpan di pengaturan environment platform, bukan di repository.

| Variabel | Kegunaan |
|---|---|
| SECRET_KEY | Kunci rahasia Django; wajib di produksi |
| DEBUG | Mode debug Django; False di produksi |
| ALLOWED_HOSTS | Daftar hostname backend |
| CSRF_TRUSTED_ORIGINS | Origin tepercaya untuk Django Admin |
| CORS_ALLOWED_ORIGINS | Origin frontend yang diizinkan |
| DATABASE_URL | Kosong untuk SQLite lokal; URL PostgreSQL untuk produksi |
| FRONTEND_URL | URL frontend yang dipakai backend |
| SUPABASE_PROJECT_REF, SUPABASE_BUCKET, SUPABASE_S3_REGION, SUPABASE_S3_ACCESS_KEY_ID, SUPABASE_S3_SECRET_ACCESS_KEY | Konfigurasi penyimpanan media Supabase S3 |
| SERVE_MEDIA, COOKIE_SECURE | Pengaturan media dan cookie untuk lokal/Docker |
| VITE_API_URL | URL dasar API yang ditanam saat frontend dibangun |

Access token dan refresh token JWT disimpan di sessionStorage dan dikirim melalui header Authorization: Bearer. Token dihapus saat tab ditutup; logout mencabut refresh token di backend. JavaScript pada halaman dapat membaca sessionStorage, sehingga pencegahan XSS tetap penting.

## Domain dan DNS

Domain terdaftar: awe.web.id, melalui IDCloudHost; aktif sampai 28 Desember 2027. DNS dikelola melalui DNSCloud.ID. HTTPS disediakan otomatis oleh Vercel.

| Tipe | Nama | Tujuan | TTL | Fungsi |
|---|---|---|---|---|
| CNAME | prm-jebres-timur | 0784eb78444e96c7.vercel-dns-017.com | 15 menit | Frontend |
| CNAME | api.prm-jebres-timur | 8ba53197ed19f327.vercel-dns-017.com | 15 menit | API |
