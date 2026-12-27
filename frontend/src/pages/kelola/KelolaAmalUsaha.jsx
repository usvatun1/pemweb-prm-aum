import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import { Notice, isKosong } from '../../components/ui.jsx';
import { BIDANG_AUM, infoBidang } from '../AmalUsaha.jsx';
import { FormLaci, KepalaHalaman, useKelola } from './crud.jsx';

const SARAN_JENIS = ['TK/PAUD', 'SD', 'SMP', 'SMA', 'SMK', 'Madrasah', 'Pondok pesantren', 'Perguruan tinggi', 'Klinik', 'Rumah sakit', 'Panti asuhan', 'BMT', 'Koperasi'];

const FIELDS_AUM = [
  { name: 'nama', label: 'Nama unit *', maxLength: 200, wide: true, hint: 'Isi Xxx bila nama belum tersedia.' },
  { name: 'bidang', label: 'Bidang *', type: 'select', default: 'pendidikan', options: BIDANG_AUM.map(b => [b.key, b.label]) },
  { name: 'jenis', label: 'Jenis unit', list: SARAN_JENIS, maxLength: 120, hint: 'Mis. SD, klinik, panti asuhan.' },
  { name: 'pimpinan', label: 'Pimpinan unit', maxLength: 180, hint: 'Nama kepala/direktur.' },
  { name: 'tahun_berdiri', label: 'Tahun berdiri', type: 'number', min: 1900, max: 2100 },
  { name: 'alamat', label: 'Alamat', type: 'textarea', rows: 2, wide: true },
  { name: 'maps_url', label: 'Tautan Google Maps', type: 'url', placeholder: 'https://maps.app.goo.gl/...', wide: true, hint: 'Kosongkan untuk membuat tautan pencarian dari alamat.' },
  { name: 'telepon', label: 'Telepon', type: 'tel', maxLength: 40 },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'situs', label: 'Situs web', type: 'url', placeholder: 'https://', wide: true },
  { name: 'deskripsi', label: 'Deskripsi singkat', type: 'textarea', rows: 4, wide: true },
  { name: 'urutan', label: 'Urutan tampil', type: 'number', min: 0, default: '0', hint: 'Angka kecil tampil lebih dahulu.' },
  { name: 'foto', label: 'Foto / logo', type: 'image' },
];

/** Hitung isian penting yang sudah terisi (untuk bilah kelengkapan). */
function kelengkapan(unit) {
  const cek = [!isKosong(unit.nama), !isKosong(unit.jenis), !isKosong(unit.pimpinan), !isKosong(unit.alamat), !isKosong(unit.telepon) || !isKosong(unit.email), !isKosong(unit.deskripsi), Boolean(unit.foto)];
  return { terisi: cek.filter(Boolean).length, total: cek.length };
}

export default function KelolaAmalUsaha() {
  const data = useKelola('/kelola/amal-usaha/');
  const [form, setForm] = useState(null);
  const [info, setInfo] = useState(null);
  const [bidang, setBidang] = useState('semua');
  const items = data.items;
  const tampil = bidang === 'semua' ? items : items.filter(u => u.bidang === bidang);

  async function simpan(body) {
    const id = form.awal?.id;
    const hasil = await data.simpan(id, body);
    setForm(null);
    setInfo({ tone: 'success', text: `${hasil.nama} berhasil ${id ? 'diperbarui' : 'ditambahkan'}.` });
  }
  async function hapus(unit) {
    if (!window.confirm(`Hapus ${unit.nama} dari daftar amal usaha? Tindakan ini tidak dapat dibatalkan.`)) return;
    try {
      await data.hapus(unit.id);
      setInfo({ tone: 'success', text: `${unit.nama} dihapus.` });
    } catch (error) {
      setInfo({ tone: 'error', text: error.message });
    }
  }
  const tambah = () => setForm({ judul: 'Tambah amal usaha', awal: null, bawaan: bidang !== 'semua' ? { bidang } : undefined });

  return (
    <>
      <KepalaHalaman eyebrow="Konten" judul="Amal usaha"
        aksi={<button type="button" className="k-btn k-btn-primer" onClick={tambah}><Icon name="plus" size={18} /> Tambah unit</button>}>
        Daftar ini tampil di halaman <Link to="/amal-usaha" target="_blank">Amal Usaha</Link>. Data yang kosong tampil sebagai “Belum tersedia”.
      </KepalaHalaman>
      {info && <Notice tone={info.tone}>{info.text}</Notice>}
      {data.error && <Notice tone="error">{data.error}</Notice>}

      {items.length > 0 && (
        <div className="k-tabs k-tabs-lepas">
          {[{ key: 'semua', label: 'Semua' }, ...BIDANG_AUM].map(b => {
            const jumlah = b.key === 'semua' ? items.length : items.filter(u => u.bidang === b.key).length;
            return <button type="button" key={b.key} aria-pressed={bidang === b.key} onClick={() => setBidang(b.key)}>{b.label} <em className="netral">{jumlah}</em></button>;
          })}
        </div>
      )}

      {data.loading && !items.length ? <p className="k-kosong">Memuat data amal usaha…</p> : !items.length ? (
        <section className="k-card k-kosong-besar">
          <Icon name="building" size={42} />
          <h2>Belum ada unit amal usaha</h2>
          <p>Situs sementara menampilkan kerangka “Xxx”. Tambahkan unit pertama, atau jalankan <code>uv run python manage.py seed_data --kerangka</code> untuk membuat kerangka per bidang.</p>
          <button type="button" className="k-btn k-btn-primer" onClick={tambah}><Icon name="plus" size={18} /> Tambah unit pertama</button>
        </section>
      ) : tampil.length ? (
        <div className="k-unit-grid">
          {tampil.map(unit => {
            const b = infoBidang(unit.bidang);
            const { terisi, total } = kelengkapan(unit);
            return (
              <article className="k-card k-unit" key={unit.id} data-bidang={b.key}>
                <div className="k-unit-head">
                  <span className="k-unit-foto">{unit.foto ? <img src={unit.foto} alt="" /> : <Icon name={b.icon} size={24} />}</span>
                  <div>
                    <b>{isKosong(unit.nama) ? <em className="k-tag-kosong">{unit.nama || 'Tanpa nama'}</em> : unit.nama}</b>
                    <span className="k-muted">{b.label}{unit.jenis ? ` · ${unit.jenis}` : ''}</span>
                  </div>
                </div>
                <div className="k-lengkap" title="Nama, jenis, pimpinan, alamat, kontak, deskripsi, foto">
                  <span className="k-lengkap-bar"><i style={{ width: `${(terisi / total) * 100}%` }} /></span>
                  <small>{terisi === total ? 'Data lengkap' : `${terisi} dari ${total} data penting terisi`}</small>
                </div>
                <div className="k-unit-aksi">
                  <button type="button" className="k-btn k-btn-ghost" onClick={() => setForm({ judul: 'Ubah amal usaha', awal: unit })}><Icon name="edit" size={16} /> Ubah</button>
                  <button type="button" className="k-btn k-btn-bahaya" onClick={() => hapus(unit)} aria-label={`Hapus ${unit.nama}`}><Icon name="trash" size={16} /></button>
                </div>
              </article>
            );
          })}
        </div>
      ) : <p className="k-kosong">Belum ada unit pada bidang ini.</p>}

      {form && <FormLaci judul={form.judul} fields={FIELDS_AUM} awal={form.awal} bawaan={form.bawaan} onSimpan={simpan} onTutup={() => setForm(null)} />}
    </>
  );
}
