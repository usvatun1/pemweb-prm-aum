import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import { Avatar, Notice, isKosong } from '../../components/ui.jsx';
import { TINGKAT, kelompokkan, periodeTerbanyak } from '../Kepengurusan.jsx';
import { FormLaci, KepalaHalaman, useKelola } from './crud.jsx';

// Jabatan seperti tertulis di SK, sebagai saran isian.
const SARAN_JABATAN = ['Penasehat', 'Ketua', 'Sekretaris', 'Bendahara', 'Anggota', 'Seksi Pendidikan', 'Seksi Tabligh', 'Seksi Wakaf', 'Seksi Ekonomi', 'Seksi PKU', 'Seksi Humas'];
const unik = list => [...new Set(list.filter(Boolean))];

const fieldsPengurus = items => [
  { name: 'jabatan', label: 'Jabatan *', list: unik([...SARAN_JABATAN, ...items.map(p => p.jabatan)]), maxLength: 120, hint: 'Tulis seperti di SK. Jabatan yang sama dikelompokkan dan diberi nomor urut.' },
  { name: 'nama', label: 'Nama lengkap', maxLength: 180, hint: 'Lengkap dengan gelar. Kosongkan atau isi Xxx bila belum tersedia.' },
  { name: 'tingkat', label: 'Bagian di bagan *', type: 'select', default: '5', wide: true, options: TINGKAT.map(t => [String(t.id), t.label]) },
  { name: 'periode', label: 'Periode', list: unik(items.map(p => p.periode)), hint: 'Mis. Muktamar 48' },
  { name: 'urutan', label: 'Urutan tampil', type: 'number', min: 0, default: '0', hint: 'Angka kecil tampil lebih dahulu; menentukan nomor urut.' },
  { name: 'foto', label: 'Foto', type: 'image' },
];

const urutanTerbesar = list => Math.max(0, ...list.map(p => Number(p.urutan) || 0));

function BarisPengurus({ orang, nomor, jabatan, onUbah, onHapus }) {
  return (
    <li className="k-baris">
      <Avatar src={orang.foto} name={orang.nama} size={42} />
      <div className="k-baris-utama">
        <b>{isKosong(orang.nama) ? <em className="k-tag-kosong">Nama belum tersedia</em> : orang.nama}</b>
        <span>{jabatan} · no. {nomor}</span>
      </div>
      <div className="k-baris-meta">
        {orang.periode && <span className="k-tag k-tag-polos">{orang.periode}</span>}
        <span className="k-tag k-tag-polos" title="Urutan tampil">#{orang.urutan}</span>
      </div>
      <div className="k-baris-aksi">
        <button type="button" className="ikon-btn" onClick={onUbah} aria-label={`Ubah ${jabatan} ${nomor} ${orang.nama}`}><Icon name="edit" size={17} /></button>
        <button type="button" className="ikon-btn bahaya" onClick={onHapus} aria-label={`Hapus ${jabatan} ${nomor} ${orang.nama}`}><Icon name="trash" size={17} /></button>
      </div>
    </li>
  );
}

export default function KelolaPengurus() {
  const data = useKelola('/kelola/pengurus/');
  const [form, setForm] = useState(null); // { judul, awal, bawaan }
  const [info, setInfo] = useState(null);
  const items = data.items;
  const grup = kelompokkan(items);
  const periode = periodeTerbanyak(items);

  async function simpan(body) {
    const id = form.awal?.id;
    const hasil = await data.simpan(id, body);
    setForm(null);
    setInfo({ tone: 'success', text: `${hasil.jabatan}${isKosong(hasil.nama) ? '' : ` — ${hasil.nama}`} berhasil ${id ? 'diperbarui' : 'ditambahkan'}.` });
  }
  async function hapus(orang) {
    if (!window.confirm(`Hapus ${orang.jabatan} — ${orang.nama || 'tanpa nama'}? Tindakan ini tidak dapat dibatalkan.`)) return;
    try {
      await data.hapus(orang.id);
      setInfo({ tone: 'success', text: `${orang.jabatan}${isKosong(orang.nama) ? '' : ` — ${orang.nama}`} dihapus dari susunan pengurus.` });
    } catch (error) {
      setInfo({ tone: 'error', text: error.message });
    }
  }
  // Tambah ke jabatan yang sudah ada: urutan tepat setelah anggota terakhirnya, sehingga nomor urut bertambah satu.
  const tambahKe = (tingkat, jabatan, anggota) => setForm({
    judul: `Tambah ${jabatan.trim() || 'pengurus'}`, awal: null,
    bawaan: { tingkat: String(tingkat), jabatan, periode, urutan: String(urutanTerbesar(anggota) + 1) },
  });
  // Jabatan baru di suatu bagian: ditempatkan setelah jabatan terakhir di bagian itu.
  const tambahBaru = t => setForm({
    judul: t.id === 5 ? 'Tambah seksi' : 'Tambah pengurus', awal: null,
    bawaan: { tingkat: String(t.id), jabatan: t.jabatan, periode, urutan: String(urutanTerbesar(items.filter(p => p.tingkat === t.id)) + 10) },
  });

  return (
    <>
      <KepalaHalaman eyebrow="Konten" judul="Kepengurusan"
        aksi={<button type="button" className="k-btn k-btn-primer" onClick={() => tambahBaru(TINGKAT[4])}><Icon name="plus" size={18} /> Tambah pengurus</button>}>
        Susunan ini tampil di halaman <Link to="/kepengurusan" target="_blank">Kepengurusan</Link>. Pengurus dengan jabatan yang sama dikelompokkan dan diberi nomor urut seperti di SK.
      </KepalaHalaman>
      {info && <Notice tone={info.tone}>{info.text}</Notice>}
      {data.error && <Notice tone="error">{data.error}</Notice>}

      {data.loading && !items.length ? <p className="k-kosong">Memuat data pengurus…</p> : !items.length ? (
        <section className="k-card k-kosong-besar">
          <Icon name="sitemap" size={42} />
          <h2>Belum ada pengurus</h2>
          <p>Situs sementara menampilkan kerangka “Xxx”. Jalankan <code>uv run python manage.py seed_data</code> di folder backend untuk memuat susunan sesuai SK, atau tambahkan pengurus satu per satu.</p>
          <button type="button" className="k-btn k-btn-primer" onClick={() => tambahBaru(TINGKAT[1])}><Icon name="plus" size={18} /> Tambah ketua</button>
        </section>
      ) : (
        <div className="k-tumpuk">
          {TINGKAT.map(t => {
            const grupBagian = grup.filter(g => g.tingkat === t.id);
            const jumlah = grupBagian.reduce((n, g) => n + g.anggota.length, 0);
            const banyakJabatan = t.id === 3 || t.id === 5 || grupBagian.length > 1;
            const tunggal = grupBagian[0];
            return (
              <section className="k-card" key={t.id}>
                <div className="k-card-head">
                  <div><h2>{t.label}</h2><span className="k-muted">{banyakJabatan ? `${grupBagian.length} jabatan · ` : ''}{jumlah} orang</span></div>
                  <button type="button" className="k-btn k-btn-ghost k-btn-kecil"
                    onClick={() => (banyakJabatan || !tunggal ? tambahBaru(t) : tambahKe(t.id, tunggal.jabatan, tunggal.anggota))}>
                    <Icon name="plus" size={16} /> {t.id === 5 ? 'Seksi baru' : banyakJabatan ? 'Jabatan baru' : 'Tambah'}
                  </button>
                </div>
                {grupBagian.length ? grupBagian.map(g => (
                  <div className="k-grup" key={g.kunci}>
                    {banyakJabatan && (
                      <div className="k-grup-head">
                        <b>{g.jabatan}</b><span className="k-muted">{g.anggota.length} orang</span>
                        <button type="button" className="k-btn k-btn-ghost k-btn-kecil" onClick={() => tambahKe(t.id, g.jabatan, g.anggota)} aria-label={`Tambah ke ${g.jabatan}`}>
                          <Icon name="plus" size={15} /> Tambah
                        </button>
                      </div>
                    )}
                    <ul className="k-baris-list">
                      {g.anggota.map((orang, i) => (
                        <BarisPengurus key={orang.id} orang={orang} nomor={i + 1} jabatan={g.jabatan}
                          onUbah={() => setForm({ judul: 'Ubah pengurus', awal: orang })} onHapus={() => hapus(orang)} />
                      ))}
                    </ul>
                  </div>
                )) : <p className="k-muted">Belum ada pengurus di bagian ini.</p>}
              </section>
            );
          })}
        </div>
      )}

      {form && <FormLaci judul={form.judul} fields={fieldsPengurus(items)} awal={form.awal} bawaan={form.bawaan} onSimpan={simpan} onTutup={() => setForm(null)} />}
    </>
  );
}
