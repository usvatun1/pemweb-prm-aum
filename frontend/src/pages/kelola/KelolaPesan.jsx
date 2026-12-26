import { useEffect, useRef, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { rows } from '../../lib/api.js';
import { useAuth, useAuthApi } from '../../lib/auth.jsx';
import Icon from '../../components/Icon.jsx';
import { Avatar, Notice } from '../../components/ui.jsx';
import { KepalaHalaman } from './crud.jsx';
import { formatWaktu, waktuRelatif } from './format.js';

const FILTER = [['semua', 'Semua'], ['belum', 'Belum dibaca'], ['sudah', 'Sudah dibaca']];

export default function KelolaPesan() {
  const { authRequest } = useAuth();
  const { ringkasan } = useOutletContext();
  const daftar = useAuthApi('/kelola/pesan/');
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('semua');
  const [cari, setCari] = useState('');
  const [galat, setGalat] = useState('');
  const [params, setParams] = useSearchParams();
  const dibukaOtomatis = useRef(new Set());

  useEffect(() => { if (daftar.data) setItems(rows(daftar.data)); }, [daftar.data]);

  const terpilihId = Number(params.get('id')) || null;
  const terpilih = items.find(p => p.id === terpilihId) || null;

  async function setDibaca(pesan, sudah) {
    const ganti = nilai => setItems(list => list.map(p => (p.id === pesan.id ? { ...p, sudah_dibaca: nilai } : p)));
    ganti(sudah); // langsung tampil, lalu disimpan ke server
    setGalat('');
    try {
      await authRequest(`/kelola/pesan/${pesan.id}/`, { method: 'PATCH', body: { sudah_dibaca: sudah } });
      ringkasan.reload();
    } catch (error) {
      ganti(!sudah);
      setGalat(error.message);
    }
  }

  // Pesan yang dibuka otomatis ditandai sudah dibaca (sekali saja per pesan).
  useEffect(() => {
    if (terpilih && !terpilih.sudah_dibaca && !dibukaOtomatis.current.has(terpilih.id)) {
      dibukaOtomatis.current.add(terpilih.id);
      setDibaca(terpilih, true);
    }
  }, [terpilih]); // setDibaca sengaja tidak dimasukkan: cukup dipicu saat pesan yang dibuka berganti

  const kata = cari.trim().toLowerCase();
  const tampil = items.filter(p => (filter === 'semua' || (filter === 'belum' ? !p.sudah_dibaca : p.sudah_dibaca))
    && (!kata || `${p.nama} ${p.email} ${p.subjek} ${p.pesan}`.toLowerCase().includes(kata)));
  const jumlahBelum = items.filter(p => !p.sudah_dibaca).length;

  return (
    <>
      <KepalaHalaman eyebrow="Pesan" judul="Pesan masuk"
        aksi={<button type="button" className="k-btn k-btn-ghost" onClick={daftar.reload} disabled={daftar.loading}><Icon name="refresh" size={16} /> Muat ulang</button>}>
        Pesan dari formulir di halaman Kontak. {items.length ? (jumlahBelum ? `${jumlahBelum} pesan belum dibaca.` : 'Semua pesan sudah dibaca.') : ''}
      </KepalaHalaman>
      {(galat || daftar.error) && <Notice tone="error">{galat || daftar.error}</Notice>}

      <div className={`k-inbox${terpilih ? ' ada-terpilih' : ''}`}>
        <section className="k-card k-inbox-daftar" aria-label="Daftar pesan">
          <div className="k-inbox-alat">
            <div className="k-tabs">
              {FILTER.map(([key, label]) => (
                <button type="button" key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>
                  {label}{key === 'belum' && jumlahBelum > 0 && <em>{jumlahBelum}</em>}
                </button>
              ))}
            </div>
            <label className="k-cari">
              <Icon name="search" size={16} /><span className="sr-only">Cari pesan</span>
              <input type="search" placeholder="Cari nama, email, atau isi…" value={cari} onChange={e => setCari(e.target.value)} />
            </label>
          </div>
          {daftar.loading && !items.length ? <p className="k-kosong">Memuat pesan…</p> : tampil.length ? (
            <ul className="k-pesan-list">
              {tampil.map(p => (
                <li key={p.id}>
                  <button type="button" className={`k-pesan-item${p.id === terpilihId ? ' aktif' : ''}${p.sudah_dibaca ? '' : ' baru'}`} onClick={() => setParams({ id: String(p.id) })}>
                    <Avatar name={p.nama} size={38} />
                    <span className="k-pesan-teks">
                      <span className="k-pesan-atas">
                        <b>{p.nama}</b>
                        {!p.sudah_dibaca && <i className="titik-baru" aria-label="Belum dibaca" />}
                        <time dateTime={p.waktu_kirim}>{waktuRelatif(p.waktu_kirim)}</time>
                      </span>
                      <span className="k-pesan-subjek">{p.subjek}</span>
                      <span className="k-pesan-cuplik">{p.pesan}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="k-kosong">{items.length ? 'Tidak ada pesan yang cocok.' : 'Belum ada pesan masuk. Pesan dari halaman Kontak akan muncul di sini.'}</p>
          )}
        </section>

        <section className="k-card k-inbox-baca" aria-live="polite">
          {terpilih ? (
            <article>
              <button type="button" className="k-kembali" onClick={() => setParams({})}><Icon name="arrow-left" size={16} /> Kembali ke daftar</button>
              <h2 className="k-baca-judul">{terpilih.subjek}</h2>
              <div className="k-baca-pengirim">
                <Avatar name={terpilih.nama} size={44} />
                <div><b>{terpilih.nama}</b><a href={`mailto:${terpilih.email}`}>{terpilih.email}</a></div>
                <time dateTime={terpilih.waktu_kirim}>{formatWaktu(terpilih.waktu_kirim)}</time>
              </div>
              <div className="k-baca-isi">{terpilih.pesan}</div>
              <footer className="k-baca-aksi">
                <a className="k-btn k-btn-primer" href={`mailto:${terpilih.email}?subject=${encodeURIComponent(`Re: ${terpilih.subjek}`)}`}><Icon name="reply" size={16} /> Balas via email</a>
                <button type="button" className="k-btn k-btn-ghost" onClick={() => setDibaca(terpilih, !terpilih.sudah_dibaca)}>
                  {terpilih.sudah_dibaca ? <><Icon name="mail" size={16} /> Tandai belum dibaca</> : <><Icon name="check" size={16} /> Tandai sudah dibaca</>}
                </button>
              </footer>
            </article>
          ) : (
            <div className="k-baca-kosong"><Icon name="inbox" size={44} /><p>Pilih pesan untuk membaca isinya.</p></div>
          )}
        </section>
      </div>
    </>
  );
}
