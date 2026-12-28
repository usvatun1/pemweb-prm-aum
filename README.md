# Website PRM Jebres Timur

Monorepo tugas Pemrograman Web berbasis Framework (Tugas 2) untuk **Pimpinan Ranting Muhammadiyah Jebres Timur**, Cabang Muhammadiyah Jebres, Kota Surakarta. Aplikasi memakai Django REST Framework sebagai API dan Vite + React sebagai frontend.

> Situs ini dibuat untuk tugas kuliah dan bukan website resmi PRM Jebres Timur. Data profil, kontak, program, berita, dan agenda harus dilengkapi atau diverifikasi bersama pengurus sebelum dipublikasikan.

## Menjalankan lokal

### Backend

Perlu Python 3.12+ dan `uv`.

```powershell
cd backend
Copy-Item .env.example .env
uv sync
uv run python manage.py migrate
uv run python manage.py createsuperuser
uv run python manage.py runserver
```

API: `http://localhost:8000/api/` · Swagger: `/api/docs/` · Django Admin: `/admin/`.

### Frontend

Perlu Node.js LTS.

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Frontend: `http://localhost:5173`. Isi `VITE_API_URL=http://localhost:8000/api` di `frontend/.env`.

## Yang tersedia

API menyediakan profil, pengurus, amal usaha, layanan, berita terbit (pagination 6 item dan pencarian), agenda, unduhan, tautan terkait, formulir pesan, autentikasi JWT staf, dokumentasi OpenAPI, dan endpoint kelola untuk berita, pesan, pengurus, amal usaha, akun admin, serta ringkasan. Data unduhan dapat berupa file di `backend/media/unduhan/` atau tautan eksternal; daftar dokumen dikelola melalui Django Admin.

Frontend menyediakan beranda, profil, bagan kepengurusan, amal usaha, layanan, berita, agenda, unduhan, dan kontak dengan peta Google Maps interaktif dari alamat profil. Halaman masuk dan panel admin frontend sudah dihapus; pengelolaan konten tetap tersedia lewat Django Admin di `/admin/` dan endpoint API staf.

### Data dan sumber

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

`seed_data` memasukkan susunan pada SK hanya jika tabel pengurus kosong. Perintah `uv run python manage.py seed_data --kerangka` membuat nama pengurus `Xxx` dan kerangka unit amal usaha untuk tata letak. `--ganti` menghapus semua data pengurus beserta file fotonya lalu memasukkan susunan dari SK. Jangan gunakan opsi `--ganti` jika data pengurus yang sudah dimasukkan perlu dipertahankan.

Data masjid, berita, dan agenda tambahan tidak otomatis dimasukkan ke database saat kode di-push. Setelah menjalankan migrasi, jalankan perintah berikut bila ingin mengisi data contoh yang dicatat di atas. Ketiganya aman dijalankan ulang:

```powershell
uv run python manage.py seed_masjid
uv run python manage.py seed_berita_sumber
uv run python manage.py seed_agenda_kegiatan
```

Logo dipakai tanpa perubahan di header, favicon, dan sebagai watermark footer. Atribusi footer: “Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0”. Berkas media unduhan diunggah oleh admin dan tidak disimpan di Git. Foto dan data yang belum dipublikasikan perlu izin; jangan masukkan data pribadi tanpa izin.

## Pengecekan terhadap instruksi tugas

| Ketentuan | Status di repo |
|---|---|
| Backend Django + DRF, JWT staf, CORS dari environment, OpenAPI, SQLite lokal/PostgreSQL via `DATABASE_URL` | Ada |
| Frontend Vite + React dan React Router | Ada |
| `uv.lock`, `package-lock.json`, dan contoh environment | Ada |
| Pengurus seed berdasarkan SK yang dicatat di atas | Ada; validasi/izin publikasi tetap perlu dikonfirmasi ke pengurus |
| API tests | Ada di `backend/content/tests.py`; jalankan `uv run python manage.py test content` |
| Docker Compose dan Dockerfile | Belum ada |
| Deployment dan domain frontend wajib | Belum ada |
| Pagination dan pencarian berita tercermin pada URL frontend | API mendukung; navigasi halaman/query URL di frontend belum lengkap |
| Metadata unik untuk setiap halaman/detail | Belum lengkap; saat ini judul dokumen global diperbarui dari profil |
| Sumber bertanggal untuk seluruh konten, bukti izin, dan kontak resmi | Belum lengkap; lengkapi sebelum konten terkait ditayangkan |
| Dokumentasi produksi, video demo, dan presentasi | Belum tersedia di repo |

Jangan menambahkan profil, angka penting, kontak, program, berita, atau agenda sebagai fakta sebelum sumbernya diperiksa. Data yang belum tersedia dapat dikosongkan. README ini mencatat sumber awal yang dipakai kode; tambahkan sumber dan tanggal untuk setiap data baru.

Informasi kontak yang sudah dimasukkan: Masjid Syukur, Jl. Ki Hajar Dewantara No.61, Jebres, Kec. Jebres, Kota Surakarta, Jawa Tengah 57126; WhatsApp +6283866255728; `prmjebrestimur@gmail.com`; Instagram `@prm_jebres_timur`. Jam layanan belum diberikan, sehingga tetap ditampilkan sebagai belum tersedia.
