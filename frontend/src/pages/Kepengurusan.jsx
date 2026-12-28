import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { rows, useApi } from '../lib/api.js';
import { KERANGKA_PENGURUS } from '../data/kerangka.js';
import Icon from '../components/Icon.jsx';
import { Avatar, Isi, Notice, PageHeader, isKosong } from '../components/ui.jsx';

// Bagian struktur, urut seperti lampiran SK. `jabatan` = jabatan bawaan saat admin menambah pengurus di bagian itu.
export const TINGKAT = [
  { id: 1, label: 'Penasehat', jabatan: 'Penasehat' },
  { id: 2, label: 'Ketua', jabatan: 'Ketua' },
  { id: 3, label: 'Sekretaris & bendahara', jabatan: 'Sekretaris' },
  { id: 4, label: 'Anggota', jabatan: 'Anggota' },
  { id: 5, label: 'Seksi', jabatan: 'Seksi ' },
];

/**
 * Kelompokkan pengurus per jabatan di tiap bagian, seperti lampiran SK ("Ketua: 1. …, 2. …").
 * Daftar sudah terurut dari server (bagian, urutan); kelompok tampil sesuai kemunculan pertamanya.
 */
export function kelompokkan(list) {
  const grup = [];
  for (const orang of list) {
    const jabatan = orang.jabatan?.trim() || 'Tanpa jabatan';
    const kunci = `${orang.tingkat}:${jabatan.toLowerCase()}`;
    let g = grup.find(x => x.kunci === kunci);
    if (!g) grup.push(g = { kunci, tingkat: orang.tingkat, jabatan, anggota: [] });
    g.anggota.push(orang);
  }
  return grup;
}

/** Baris bagan (penasehat, ketua, sekretaris & bendahara, anggota) dan kartu seksi. */
export function susunPengurus(list) {
  const grup = kelompokkan(list);
  const baris = TINGKAT.filter(t => t.id !== 5).map(t => ({ ...t, grup: grup.filter(g => g.tingkat === t.id) })).filter(t => t.grup.length);
  return { baris, seksi: grup.filter(g => g.tingkat === 5) };
}

export function periodeTerbanyak(list) {
  const hitung = {};
  list.forEach(p => { if (!isKosong(p.periode)) hitung[p.periode] = (hitung[p.periode] || 0) + 1; });
  return Object.entries(hitung).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
}

const IKON_JABATAN = [
  [/penasehat|penasihat/, 'shield'], [/^(wakil )?ketua/, 'user'], [/sekretaris/, 'edit'], [/bendahara/, 'coins'], [/anggota/, 'users'],
  [/pendidikan|kader/, 'school'], [/tabligh|dakwah|tarjih/, 'message'], [/wakaf/, 'building'], [/ekonomi/, 'coins'],
  [/pku|kesejahteraan|kesehatan|sosial/, 'heart'], [/humas|informasi|pustaka/, 'news'],
];
const ikonJabatan = jabatan => IKON_JABATAN.find(([pola]) => pola.test(jabatan.toLowerCase()))?.[1] || 'sitemap';

function useScrollReveal() {
  const [node, setNode] = useState(null);
  const [visible, setVisible] = useState(false);
  const ref = useCallback(element => setNode(element), []);
  useEffect(() => {
    if (!node) return undefined;
    if (!('IntersectionObserver' in window)) {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: .15, rootMargin: '0px 0px -30px 0px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);
  return [ref, visible];
}

/** Satu jabatan beserta nama-nama pemegangnya, bernomor seperti di SK. */
export function KartuKelompok({ grup, varian = '' }) {
  const adaFoto = grup.anggota.some(o => o.foto);
  const bernomor = grup.anggota.length > 1;
  const kosong = grup.anggota.every(o => isKosong(o.nama));
  return (
    <article className={`kelompok${varian ? ` kelompok-${varian}` : ''}${kosong ? ' is-kosong' : ''}`}>
      <header>
        <span className="kelompok-ikon"><Icon name={ikonJabatan(grup.jabatan)} size={18} /></span>
        <h3>{grup.jabatan}</h3>
        <span className="kelompok-jumlah">{grup.anggota.length} orang</span>
      </header>
      <ol>
        {grup.anggota.map((orang, i) => (
          <li key={orang.id}>
            {bernomor && <span className="kelompok-no" aria-hidden="true">{i + 1}</span>}
            {adaFoto && <Avatar src={orang.foto} name={orang.nama} size={36} />}
            <b><Isi value={orang.nama} fallback="Nama belum tersedia" /></b>
          </li>
        ))}
      </ol>
    </article>
  );
}

function Bagan({ baris }) {
  const [baganRef, baganVisible] = useScrollReveal();
  return (
    <div ref={baganRef} className={`bagan${baganVisible ? ' is-visible' : ''}`}>
      {baris.map((t, i) => (
        <div
          key={t.id}
          className={[
            'bagan-baris',
            t.id === 1 && 'bagan-penasehat',
            t.id === 3 && 'bagan-sekretaris-bendahara',
            baris[i - 1]?.id === 1 && 'bagan-setelah-penasehat',
            t.grup.length % 2 === 1 && 'bagan-ganjil', // kartu tengahnya tepat di bawah batang
            t.grup.length === 1 && 'bagan-tunggal',
          ].filter(Boolean).join(' ')}
        >
          <div className="bagan-isi">
            {t.grup.map((g, j) => (
              <div className="bagan-slot" key={g.kunci}>
                <KartuKelompok grup={g} varian={t.id === 1 ? 'penasehat' : t.id === 2 && j === 0 ? 'utama' : ''} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function MemuatBagan() {
  return (
    <div className="memuat" role="status" aria-label="Memuat data pengurus">
      {[[1, 380, 170], [1, 380, 190], [2, 340, 150], [1, 380, 240]].map(([n, lebar, tinggi], i) => (
        <div key={i} className="memuat-baris">
          {Array.from({ length: n }, (_, j) => <div key={j} className="kilau" style={{ width: lebar, maxWidth: '100%', height: tinggi }} />)}
        </div>
      ))}
    </div>
  );
}

export default function Kepengurusan() {
  const [seksiRef, seksiVisible] = useScrollReveal();
  const { data, loading, error } = useApi('/pengurus/');
  const list = rows(data);
  const pakaiKerangka = !loading && !list.length;
  const sumber = pakaiKerangka ? KERANGKA_PENGURUS : list;
  const { baris, seksi } = susunPengurus(sumber);
  const jumlahJabatan = kelompokkan(sumber).length;
  const periode = periodeTerbanyak(list);

  return (
    <>
      <PageHeader
        className="banner-compact-bottom"
        eyebrow="Struktur organisasi"
        title="Pimpinan"
      >
        <span className="banner-chip"><Icon name="calendar" size={16} />{periode ? `Periode ${periode}` : 'Periode belum tersedia'}</span>
        <span className="banner-chip"><Icon name="sitemap" size={16} />{list.length ? `${jumlahJabatan} jabatan` : 'Jabatan belum terisi'}</span>
      </PageHeader>
      <main className="page page-compact-top">
        {loading ? <MemuatBagan /> : (
          <>
            {error
              ? <Notice tone="error" title="Data pengurus gagal dimuat">{error} Kerangka susunan ditampilkan sementara.</Notice>
              : pakaiKerangka && <Notice title="Data pengurus belum tersedia">Susunan di bawah masih berupa kerangka. Nama bertanda “Xxx” akan terganti otomatis setelah admin mengisi data pengurus.</Notice>}
            {baris.length > 0 && (
              <section aria-labelledby="judul-bagan">
                <div className="judul-seksi"><div><span className="eyebrow">Pimpinan</span><h2 id="judul-bagan">Bagan struktur</h2></div></div>
                <Bagan baris={baris} />
              </section>
            )}
            {seksi.length > 0 && (
              <section className="seksi" aria-labelledby="judul-seksi-seksi">
                <div className="judul-seksi"><div><span className="eyebrow">Unsur pelaksana</span><h2 id="judul-seksi-seksi">Seksi-seksi</h2></div></div>
                <div ref={seksiRef} className={`grid-kelompok grid-seksi${seksiVisible ? ' is-visible' : ''}`}>{seksi.map(g => <KartuKelompok key={g.kunci} grup={g} />)}</div>
              </section>
            )}
          </>
        )}
      </main>
    </>
  );
}

/** Cuplikan pimpinan harian (ketua, sekretaris, bendahara) untuk halaman Profil. */
export function PengurusRingkas() {
  const [cardsRef, cardsVisible] = useScrollReveal();
  const { data, loading } = useApi('/pengurus/');
  const list = rows(data);
  const inti = kelompokkan(list.length ? list : KERANGKA_PENGURUS).filter(g => g.tingkat === 2 || g.tingkat === 3);
  return (
    <section className="seksi">
      <div className="judul-seksi">
        <div><h2>Pimpinan</h2></div>
        <Link className="text-link" to="/kepengurusan">Lihat struktur lengkap <Icon name="arrow-right" size={16} /></Link>
      </div>
      {loading ? <p className="state">Memuat data…</p> : (
        <div ref={cardsRef} className={`grid-kelompok grid-pimpinan${cardsVisible ? ' is-visible' : ''}`}>{inti.map((g, i) => <KartuKelompok key={g.kunci} grup={g} varian={g.tingkat === 2 && i === 0 ? 'utama' : ''} />)}</div>
      )}
    </section>
  );
}
