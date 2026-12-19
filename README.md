# Template Website PRM/AUM

Monorepo awal untuk Tugas 2. Pengerjaan dimulai dari **backend Django + DRF**, mengikuti urutan pada instruksi tugas. Belum ada PRM/AUM yang dipilih, sehingga proyek ini tidak berisi profil, kontak, angka, berita, pengurus, layanan, atau agenda rekaan.

## Backend (tahap pertama)

- Python 3.12+ dan `uv`
- Django 6.x, Django REST Framework 3.17+
- JWT untuk endpoint staf; SQLite lokal dan konfigurasi PostgreSQL melalui `DATABASE_URL`
- Admin Django, OpenAPI/Swagger, CORS dari environment variable

Jalankan di Windows PowerShell:

```powershell
cd backend
Copy-Item .env.example .env
uv sync
uv run python manage.py migrate
uv run python manage.py createsuperuser
uv run python manage.py runserver
```

API tersedia di `http://localhost:8000/api/`, dokumentasi di `/api/docs/`, skema di `/api/schema/`, dan admin di `/admin/`.

Endpoint template mencakup profil, pengurus, layanan, berita publik dengan pagination/pencarian, agenda, tautan, pesan kontak, login JWT, serta pengelolaan berita dan pesan untuk staf. Semua data masih kosong. `seed_data` saat ini hanya memberi tahu bahwa belum ada data riil untuk dimasukkan.

## Frontend (tahap berikutnya)

Kerangka awal Vite + React sudah tersedia di `frontend/`, tetapi belum dihubungkan ke API.

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Frontend berjalan di `http://localhost:5173`. Atur `VITE_API_URL` di `frontend/.env` ke `http://localhost:8000/api`.

## Data dan izin

Pilih satu PRM/AUM dan daftarkan dahulu. Isi konten hanya dari sumber terverifikasi, catat sumber serta tanggal diambil, dan minta izin untuk materi yang belum dipublikasikan. Hindari data pribadi yang belum diizinkan. Footer template mencantumkan keterangan tugas dan atribusi logo yang diwajibkan README tugas.

## Belum dikerjakan

Backend dan frontend belum melalui integrasi; test API, Docker Compose, deployment, domain, dan dokumentasi produksi belum dibuat. `seed_data` belum memuat data karena objek belum dipilih.
