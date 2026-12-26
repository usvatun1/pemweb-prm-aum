// Kerangka tampilan yang dipakai selama data dari server masih kosong.
// Begitu admin mengisi data melalui panel admin, kerangka ini otomatis tidak dipakai lagi —
// tidak perlu mengubah kode apa pun. (Kerangka yang sama dapat dibuat di database dengan
// `python manage.py seed_data --kerangka` agar admin tinggal mengganti "Xxx".)
const X = 'Xxx';

// Struktur mengikuti lampiran SK PCM Jebres No. 014/KEP/IV.0/A/2023: [bagian, jabatan, jumlah orang].
const STRUKTUR_SK = [
  [1, 'Penasehat', 3], [2, 'Ketua', 3], [3, 'Sekretaris', 2], [3, 'Bendahara', 2], [4, 'Anggota', 5],
  [5, 'Seksi Pendidikan', 4], [5, 'Seksi Tabligh', 3], [5, 'Seksi Wakaf', 3], [5, 'Seksi Ekonomi', 3], [5, 'Seksi PKU', 3], [5, 'Seksi Humas', 4],
];

export const KERANGKA_PENGURUS = STRUKTUR_SK
  .flatMap(([tingkat, jabatan, jumlah]) => Array.from({ length: jumlah }, () => ({ tingkat, jabatan })))
  .map((orang, i) => ({ ...orang, id: `kerangka-${i}`, nama: X, periode: '', foto: null, urutan: (i + 1) * 10 }));

export const KERANGKA_AUM = ['pendidikan', 'kesehatan', 'sosial', 'ekonomi'].map((bidang, i) => ({
  id: `kerangka-${i}`, nama: X, bidang, jenis: '', pimpinan: '', deskripsi: '', alamat: '', telepon: '', email: '', situs: '', tahun_berdiri: null, foto: null,
}));
