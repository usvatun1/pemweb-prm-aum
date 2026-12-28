import { useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import { Notice } from '../../components/ui.jsx';
import { FormLaci, KepalaHalaman, useKelola } from './crud.jsx';
import { formatWaktu, untukInputWaktu } from './format.js';

const FIELDS_BERITA = [
  { name: 'judul', label: 'Judul *', maxLength: 220, wide: true },
  { name: 'ringkasan', label: 'Ringkasan', type: 'textarea', rows: 2, maxLength: 350, wide: true, hint: 'Tampil di kartu berita, maksimal 350 karakter.' },
  { name: 'isi', label: 'Isi berita', type: 'textarea', rows: 9, wide: true },
  { name: 'status', label: 'Status *', type: 'select', default: 'draf', options: [['draf', 'Draf (belum tampil)'], ['terbit', 'Terbit']] },
  { name: 'tanggal_terbit', label: 'Tanggal terbit (WIB) *', type: 'datetime-local', hint: 'Tanggal di masa depan baru tampil pada waktunya.' },
  { name: 'source_url', label: 'Tautan sumber', type: 'url', placeholder: 'https://', wide: true, hint: 'Isi bila berita dirujuk dari situs lain.' },
  { name: 'gambar_sampul', label: 'Gambar sampul', type: 'image' },
];
const FILTER = [['semua', 'Semua'], ['terbit', 'Terbit'], ['draf', 'Draf']];

function StatusBerita({ berita }) {
  if (berita.status === 'draf') return <span className="k-status nonaktif">Draf</span>;
  if (new Date(berita.tanggal_terbit) > new Date()) return <span className="k-status nonaktif">Terjadwal</span>;
  return <span className="k-status aktif">Terbit</span>;
}

export default function KelolaBerita() {
  const data = useKelola('/kelola/berita/');
  const { ringkasan } = useOutletContext();
  const [form, setForm] = useState(null); // { judul, awal, bawaan }
  const [info, setInfo] = useState(null);
  const [filter, setFilter] = useState('semua');
  const { items } = data;
  const tampil = items.filter(b => filter === 'semua' || b.status === filter);

  const tambah = () => setForm({ judul: 'Tambah berita', awal: null, bawaan: { tanggal_terbit: untukInputWaktu(new Date()) } });
  const ubah = berita => setForm({ judul: 'Ubah berita', awal: { ...berita, tanggal_terbit: untukInputWaktu(berita.tanggal_terbit) } });

  async function simpan(body) {
    const hasil = await data.simpan(form.awal?.slug, body);
    setForm(null);
    setInfo({ tone: 'success', text: `“${hasil.judul}” disimpan.` });
    ringkasan.reload();
  }
  async function hapus(berita) {
    if (!window.confirm(`Hapus berita “${berita.judul}”? Tindakan ini tidak dapat dibatalkan.`)) return;
    try {
      await data.hapus(berita.slug);
      setInfo({ tone: 'success', text: `“${berita.judul}” dihapus.` });
      ringkasan.reload();
    } catch (error) {
      setInfo({ tone: 'error', text: error.message });
    }
  }

  return (
    <>
      <KepalaHalaman eyebrow="Konten" judul="Berita"
        aksi={<button type="button" className="k-btn k-btn-primer" onClick={tambah}><Icon name="plus" size={18} /> Tambah berita</button>}>
        Berita berstatus terbit tampil di halaman <Link to="/berita" target="_blank">Berita</Link> dan beranda. Draf hanya terlihat di sini.
      </KepalaHalaman>
      {info && <Notice tone={info.tone}>{info.text}</Notice>}
      {data.error && <Notice tone="error">{data.error}</Notice>}

      <div className="k-tabs k-tabs-lepas">
        {FILTER.map(([key, label]) => (
          <button type="button" key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>
            {label} <em className="netral">{key === 'semua' ? items.length : items.filter(b => b.status === key).length}</em>
          </button>
        ))}
      </div>

      {data.loading && !items.length ? <p className="k-kosong">Memuat berita…</p> : !tampil.length ? (
        <p className="k-kosong">{items.length ? 'Tidak ada berita dengan status ini.' : 'Belum ada berita. Tambahkan berita pertama.'}</p>
      ) : (
        <section className="k-card k-tabel-kartu">
          <div className="k-tabel-wrap">
            <table className="k-tabel">
              <thead><tr><th>Berita</th><th>Status</th><th>Tanggal terbit</th><th>Aksi</th></tr></thead>
              <tbody>
                {tampil.map(berita => (
                  <tr key={berita.id}>
                    <td>
                      <div className="k-tabel-akun">
                        <span className="k-unit-foto">{berita.gambar_sampul ? <img src={berita.gambar_sampul} alt="" loading="lazy" /> : <Icon name="news" size={22} />}</span>
                        <div><b>{berita.judul}</b><small>/berita/{berita.slug}</small></div>
                      </div>
                    </td>
                    <td><StatusBerita berita={berita} /></td>
                    <td>{formatWaktu(berita.tanggal_terbit)}</td>
                    <td>
                      <div className="k-aksi-akun">
                        <button type="button" className="k-btn k-btn-ghost k-btn-kecil" onClick={() => ubah(berita)}><Icon name="edit" size={15} /> Ubah</button>
                        <button type="button" className="k-btn k-btn-bahaya k-btn-kecil" onClick={() => hapus(berita)} aria-label={`Hapus ${berita.judul}`}><Icon name="trash" size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {form && <FormLaci judul={form.judul} fields={FIELDS_BERITA} awal={form.awal} bawaan={form.bawaan} onSimpan={simpan} onTutup={() => setForm(null)} />}
    </>
  );
}
