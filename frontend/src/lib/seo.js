import { useEffect } from 'react';

const NAMA_SITUS = 'PRM Jebres Timur';

/** Judul dan deskripsi meta untuk rute tetap. Halaman detail memakai useSeo dengan data dari API. */
export const SEO_HALAMAN = {
  '/': ['', 'Situs informasi Pimpinan Ranting Muhammadiyah Jebres Timur, Kota Surakarta: layanan, berita, dan agenda.'],
  '/profil': ['Profil', 'Sejarah, visi, misi, dan pengurus Pimpinan Ranting Muhammadiyah Jebres Timur.'],
  '/kepengurusan': ['Pimpinan', 'Susunan pengurus Pimpinan Ranting Muhammadiyah Jebres Timur.'],
  '/amal-usaha': ['Amal Usaha', 'Masjid dan amal usaha di lingkungan PRM Jebres Timur, Surakarta.'],
  '/layanan': ['Layanan & Program', 'Daftar layanan dan program PRM Jebres Timur untuk warga dan anggota.'],
  '/berita': ['Berita', 'Berita dan informasi terbaru seputar PRM Jebres Timur.'],
  '/agenda': ['Agenda', 'Agenda kegiatan PRM Jebres Timur yang akan datang dan sudah terlaksana.'],
  '/unduhan': ['Unduhan', 'Dokumen dan berkas PRM Jebres Timur yang dapat diunduh.'],
  '/kontak': ['Kontak', 'Alamat, kontak resmi, dan formulir pesan PRM Jebres Timur.'],
  '/masuk': ['Masuk admin', 'Halaman masuk pengurus PRM Jebres Timur.'],
};

/** Atur <title> dan <meta name="description">. Tidak melakukan apa pun bila `judul` belum tersedia (null). */
export function useSeo(judul, deskripsi) {
  useEffect(() => {
    if (judul === null || judul === undefined) return;
    document.title = judul ? `${judul} — ${NAMA_SITUS}` : `${NAMA_SITUS} — Informasi Organisasi`;
    const ringkas = (deskripsi || judul || NAMA_SITUS).replace(/\s+/g, ' ').trim().slice(0, 160);
    document.querySelector('meta[name="description"]')?.setAttribute('content', ringkas);
  }, [judul, deskripsi]);
}
