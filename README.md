# Website PRM Jebres Timur

Tugas 2 Pemrograman Web berbasis Framework (TIF1336): website **Pimpinan Ranting Muhammadiyah (PRM) Jebres Timur** dengan backend Django REST Framework dan frontend Vite + React yang terpisah.

> Website ini dibuat untuk tugas kuliah, bukan website resmi PRM Jebres Timur.

| | URL produksi |
|---|---|
| Website | https://prm-jebres-timur.awe.web.id |
| API | https://api.prm-jebres-timur.awe.web.id/api/ |
| Dokumentasi API (Swagger) | https://api.prm-jebres-timur.awe.web.id/api/docs/ |
| Django Admin | https://api.prm-jebres-timur.awe.web.id/admin/ |
| Video demo | **ISI: tautan video** |

Akun demo staf untuk penilaian dikirim terpisah lewat Google Classroom.

## Anggota dan kontribusi

| Nama | NIM | Akun GitHub | Kontribusi |
|---|---|---|---|
| **ISI** | **ISI** | `usvatun1` | **ISI** |
| **ISI** | **ISI** | `l200240190-ctrl` | **ISI** |

## Objek

| | |
|---|---|
| Nama | Pimpinan Ranting Muhammadiyah Jebres Timur |
| Jenis | PRM |
| Wilayah | Kecamatan Jebres, Kota Surakarta, Jawa Tengah |
| Organisasi induk | Pimpinan Cabang Muhammadiyah (PCM) Jebres |
| Pemberi izin | **ISI: nama dan jabatan pengurus, tanggal izin** |

Lembar izin bertanda tangan dikumpulkan lewat Google Classroom dan tidak disimpan di repo.

## Sumber data

| Data/aset | Sumber | Tanggal dicatat |
|---|---|---|
| Susunan pengurus dan nama pada seed awal | Lampiran SK PCM Jebres Kota Surakarta No. 014/KEP/IV.0/A/2023 tentang PRM Jebres Timur, ditetapkan 20 Desember 2023 | 26 Desember 2026 |
| Alamat, WhatsApp, email, dan Instagram | Data kontak PRM Jebres Timur yang diberikan pengguna untuk proyek ini | 26 Desember 2026 |
| Logo Muhammadiyah | Berkas `muhammadiyah.svg` yang disertakan untuk proyek; atribusi sesuai [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg) | 26 Desember 2026 |
| Tujuh masjid pada Amal Usaha (nama, alamat, tautan Maps, foto) | Foto, alamat, dan tautan Google Maps yang diberikan pengguna untuk proyek | 27 Desember 2026 |
| Inovasi HidroponikMu Muhammadiyah Surakarta di Expo CRM Jateng 2026 | [PWM Jawa Tengah](https://pwmjateng.com/hidroponikmu-muhammadiyah-surakarta-expo-crm-jateng-2026/), terbit 12 Agustus 2026; foto disertakan pengguna | 27 Desember 2026 |
| Cabang Ranting Award 2022 LPCR | [Muhammadiyah.or.id](https://muhammadiyah.or.id/2022/03/cabang-ranting-award-2022-lpcr-selesai-berikut-daftar-para-pemenangnya/), terbit 2 Maret 2022; artikel menyebut PRM Jebres Timur juara 1 kategori vlog; foto disertakan pengguna | 27 Desember 2026 |
| Berkreasi Memandirikan Cabang dan Ranting Muhammadiyah | [Muhammadiyah Solo](https://muhammadiyahsolo.com/20260216/berkreasi-memandirikan-cabang-dan-ranting-muhammadiyah-14537), terbit 16 Februari 2026; foto disertakan pengguna | 27 Desember 2026 |
| Tiga agenda kegiatan (Open Recruitment Takmir, Cek Kesehatan Gratis, Kids Fun Game) | Cek Kesehatan Gratis: 1 November 2024, 15.00–16.30 WIB, Masjid Eid Salim Al-Anzi; cek gula darah, kolestrol, dan asam urat | 27 Desember 2026 |

Data yang belum tersedia dikosongkan atau ditampilkan sebagai "Belum tersedia". Tambahkan baris pada tabel ini setiap kali memasukkan data baru.

**Atribusi logo:** Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0. Logo dipakai tanpa perubahan.

**Kode yang dipakai ulang dari Tugas 1:** **ISI: tulis "tidak ada", atau bagian yang dipakai beserta tautan reponya.**

## Arsitektur

```mermaid
flowchart LR
    B[Browser] -->|HTTPS| FE["Frontend Vite + React<br/>Vercel<br/>prm-jebres-timur.awe.web.id"]
    B -->|"fetch JSON + JWT"| API["API Django + DRF<br/>Vercel, region Sydney<br/>api.prm-jebres-timur.awe.web.id"]
    API -->|Session pooler| DB[("PostgreSQL<br/>Supabase")]
    API -->|Protokol S3| ST[("Bucket media<br/>Supabase Storage")]
    B -->|Gambar publik| ST
```

Frontend adalah berkas statis yang berjalan di browser, lalu mengambil data langsung dari API.

| Komponen | Platform | Alasan |
|---|---|---|
| Frontend | Vercel | Mendukung Vite langsung, HTTPS otomatis, dan deploy otomatis setiap push |
| Backend | Vercel | Mendukung Django langsung di paket gratis. Rencana awal memakai Render, tetapi pendaftarannya meminta verifikasi kartu |
| Database | Supabase PostgreSQL | Paket gratis dan satu tempat dengan penyimpanan gambar |
| Gambar unggahan | Supabase Storage | Tetap ada setelah redeploy, karena berkas tidak disimpan di server aplikasi |

Vercel membatasi ukuran request 4,5 MB. Dashboard membatasi foto 2 MB, diperiksa di browser dan di server.

## Domain dan DNS

- Domain: `awe.web.id`, registrar **IDCloudHost**, aktif sampai 28 Desember 2027
- DNS dikelola di panel IDCloudHost (DNSCloud.ID); HTTPS dibuat otomatis oleh Vercel

| Type | Name | Value | TTL | Fungsi |
|---|---|---|---|---|
| CNAME | `prm-jebres-timur` | `0784eb78444e96c7.vercel-dns-017.com` | 15 menit | Frontend |
| CNAME | `api.prm-jebres-timur` | `8ba53197ed19f327.vercel-dns-017.com` | 15 menit | API |

## Menjalankan dengan Docker

Perlu Docker Desktop. Tidak ada langkah manual lain.

```bash
docker compose up --build
```

- Website: http://localhost:3000
- API: http://localhost:8000/api/ · Swagger: http://localhost:8000/api/docs/

Isi data dan buat akun admin dari terminal lain:

```bash
docker compose exec api uv run python manage.py seed_data
docker compose exec api uv run python manage.py createsuperuser
```

Database dan gambar disimpan di volume, sehingga tetap ada setelah `docker compose down` lalu `up`. Pastikan port 3000 dan 8000 tidak sedang dipakai.

## Menjalankan tanpa Docker

**Backend** (Python 3.12+ dan [uv](https://docs.astral.sh/uv/)):

```powershell
cd backend
Copy-Item .env.example .env
uv sync
uv run python manage.py migrate
uv run python manage.py seed_data
uv run python manage.py createsuperuser
uv run python manage.py runserver
```

**Frontend** (Node.js LTS), di terminal lain:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Website berjalan di http://localhost:5173 dan API di http://localhost:8000/api/.

**Test backend:** `uv run python manage.py test`. GitHub Actions menjalankan test backend dan build frontend pada setiap push.

### Mengisi data awal

`seed_data` mengisi tabel yang masih kosong: pengurus, masjid, berita, agenda, dan tautan terkait beserta gambarnya. Kontak profil dan layanan sudah dibuat oleh migrasi. Tabel yang sudah berisi tidak diubah.

- `seed_data --ganti` **menghapus semua pengurus** beserta fotonya, lalu mengisi ulang sesuai SK.
- `seed_data --kerangka` mengisi nama contoh `Xxx` untuk melihat tata letak. Jangan dipakai di produksi.

## Environment variable

Daftar lengkap ada di [backend/.env.example](backend/.env.example) dan [frontend/.env.example](frontend/.env.example). Nilai rahasia hanya disimpan di dashboard Vercel.

| Variabel | Keterangan |
|---|---|
| `SECRET_KEY` | Wajib saat `DEBUG=False` |
| `DEBUG` | `False` di produksi |
| `ALLOWED_HOSTS` | Domain API |
| `CSRF_TRUSTED_ORIGINS` | Domain API dengan `https://` |
| `CORS_ALLOWED_ORIGINS` | Domain frontend dengan `https://` |
| `FRONTEND_URL` | Alamat website, untuk tautan dari Django Admin |
| `DATABASE_URL` | Kosong = SQLite; di produksi URL Session pooler Supabase |
| `SUPABASE_PROJECT_REF` | Kosong = gambar disimpan di folder `media/` |
| `SUPABASE_BUCKET`, `SUPABASE_S3_REGION`, `SUPABASE_S3_ACCESS_KEY_ID`, `SUPABASE_S3_SECRET_ACCESS_KEY` | Akses Supabase Storage |
| `SERVE_MEDIA`, `COOKIE_SECURE` | Hanya untuk Docker lokal; kosongkan di tempat lain |
| `VITE_API_URL` | Alamat API untuk frontend, ditanam saat build |

## Dashboard pengurus

`/masuk` adalah halaman login staf dan `/kelola` adalah dashboard untuk berita (termasuk draf dan unggah gambar), pesan masuk, pengurus, amal usaha, dan akses admin. Konten lain dikelola lewat Django Admin.

### Penyimpanan token

- **Tempat:** access token dan refresh token JWT disimpan di `sessionStorage`, dan dikirim lewat header `Authorization: Bearer`. Token hilang saat tab ditutup.
- **Risiko:** JavaScript di halaman bisa membaca `sessionStorage`. Jika ada celah XSS, token bisa dicuri. Risiko ini dikurangi dengan umur token yang pendek dan dengan menampilkan isi dari API sebagai teks biasa melalui React, tanpa `dangerouslySetInnerHTML`.
- **Saat kedaluwarsa:** access token berlaku 30 menit dan diperbarui otomatis dengan refresh token, yang berlaku 8 jam. Setelah refresh token habis, pengguna diarahkan ke `/masuk` dengan pesan bahwa sesinya berakhir.
- **Saat keluar:** token dihapus dari browser dan refresh token dicabut di server.
