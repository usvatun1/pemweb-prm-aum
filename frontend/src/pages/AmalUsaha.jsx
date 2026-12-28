import { useState } from 'react';
import { rows, useApi } from '../lib/api.js';
import { KERANGKA_AUM } from '../data/kerangka.js';
import Icon from '../components/Icon.jsx';
import { Isi, Notice, PageHeader, isKosong } from '../components/ui.jsx';

export const BIDANG_AUM = [
  { key: 'pendidikan', label: 'Pendidikan', icon: 'school', contoh: 'TK, sekolah, madrasah, pesantren, perguruan tinggi' },
  { key: 'kesehatan', label: 'Kesehatan', icon: 'heart', contoh: 'Klinik, balai pengobatan, rumah sakit' },
  { key: 'sosial', label: 'Sosial', icon: 'hands', contoh: 'Panti asuhan, panti werdha, layanan sosial' },
  { key: 'ekonomi', label: 'Ekonomi', icon: 'coins', contoh: 'BMT, koperasi, unit usaha' },
  { key: 'lainnya', label: 'Lainnya', icon: 'grid', contoh: 'Lembaga dan unit lainnya' },
];
export const infoBidang = key => BIDANG_AUM.find(b => b.key === key) || BIDANG_AUM[BIDANG_AUM.length - 1];

function KartuUnit({ unit }) {
  const bidang = infoBidang(unit.bidang);
  const kontak = [unit.telepon, unit.email].filter(value => !isKosong(value));
  const mapsUrl = unit.maps_url || (unit.alamat ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(unit.alamat)}` : '');
  return (
    <article className={`unit${isKosong(unit.nama) ? ' is-kosong' : ''}`} data-bidang={bidang.key}>
      <div className="unit-media">
        {unit.foto ? <img src={unit.foto} alt={`Foto ${unit.nama}`} loading="lazy" /> : <span className="unit-ikon"><Icon name={bidang.icon} size={34} /></span>}
        <span className="unit-bidang">{bidang.label}</span>
      </div>
      <div className="unit-body">
        <span className="unit-jenis">
          <Isi value={unit.jenis} fallback="Jenis unit belum tersedia" />{unit.tahun_berdiri ? ` · Berdiri ${unit.tahun_berdiri}` : ''}
        </span>
        <h3><Isi value={unit.nama} fallback="Nama unit belum tersedia" /></h3>
        <p className="unit-deskripsi"><Isi value={unit.deskripsi} fallback="Deskripsi unit belum tersedia." /></p>
        <dl className="unit-meta">
          <div><dt><Icon name="user" size={16} /><span className="sr-only">Pimpinan unit</span></dt><dd><Isi value={unit.pimpinan} fallback="Pimpinan unit belum tersedia" /></dd></div>
          <div><dt><Icon name="pin" size={16} /><span className="sr-only">Alamat</span></dt><dd>{!isKosong(unit.alamat) ? <a className="unit-alamat" href={mapsUrl} target="_blank" rel="noreferrer">{unit.alamat}</a> : <Isi value={unit.alamat} fallback="Alamat belum tersedia" />}</dd></div>
          <div><dt><Icon name="phone" size={16} /><span className="sr-only">Kontak</span></dt><dd>{kontak.length ? kontak.join(' · ') : <span className="kosong">Kontak belum tersedia</span>}</dd></div>
        </dl>
        {!isKosong(unit.situs) && <a className="text-link" href={unit.situs} target="_blank" rel="noreferrer">Kunjungi situs <Icon name="external" size={14} /></a>}
      </div>
    </article>
  );
}

export default function AmalUsaha({ profile }) {
  const { data, loading, error } = useApi('/amal-usaha/');
  const list = rows(data);
  const pakaiKerangka = !loading && !list.length;
  const units = pakaiKerangka ? KERANGKA_AUM : list;
  const [bidang, setBidang] = useState('semua');
  const [cari, setCari] = useState('');

  const jumlah = Object.fromEntries(BIDANG_AUM.map(b => [b.key, list.filter(u => u.bidang === b.key).length]));
  const kata = cari.trim().toLowerCase();
  const tampil = units.filter(u => (bidang === 'semua' || u.bidang === bidang)
    && (!kata || [u.nama, u.jenis, u.alamat, u.pimpinan, u.deskripsi].some(v => (v || '').toLowerCase().includes(kata))));

  return (
    <>
      <PageHeader
        className="banner-compact-bottom"
        eyebrow="Amal Usaha Muhammadiyah"
        title="Amal usaha & lembaga"
        lead={`Unit pelayanan di lingkungan ${profile?.nama || 'organisasi ini'} — pendidikan, kesehatan, sosial, dan ekonomi.`}
      >
        <span className="banner-chip"><Icon name="building" size={16} />{list.length ? `${list.length} unit terdata` : 'Jumlah unit belum tersedia'}</span>
      </PageHeader>
      <main className="page page-compact-top">
        <section className="aum-intro">
          <div>
            <span className="eyebrow">Tentang AUM</span>
            <h2>Dakwah yang hadir dalam bentuk pelayanan</h2>
            <p>
              Amal Usaha Muhammadiyah (AUM) adalah lembaga yang didirikan dan dikelola Persyarikatan sebagai sarana dakwah
              dan pelayanan umat. Setiap unit bergerak di bidangnya masing-masing: mendidik, merawat, menyantuni, dan
              menggerakkan ekonomi masyarakat.
            </p>
          </div>
          <ul className="aum-bidang" aria-label="Jumlah unit per bidang">
            {BIDANG_AUM.map(b => (
              <li key={b.key} data-bidang={b.key}>
                <span className="aum-bidang-ikon"><Icon name={b.icon} /></span>
                <div><b>{b.label}</b><small>{b.contoh}</small></div>
                <strong title={list.length ? `${jumlah[b.key]} unit` : 'Belum tersedia'}>{list.length ? jumlah[b.key] : '–'}</strong>
              </li>
            ))}
          </ul>
        </section>

        {error
          ? <Notice tone="error" title="Data amal usaha gagal dimuat">{error} Kerangka unit ditampilkan sementara.</Notice>
          : pakaiKerangka && <Notice title="Data amal usaha belum tersedia">Kartu bertanda “Xxx” adalah kerangka. Daftar unit terisi otomatis setelah admin menambahkan data amal usaha.</Notice>}

        <div className="aum-toolbar">
          <div className="chips" aria-label="Saring menurut bidang">
            {[{ key: 'semua', label: 'Semua' }, ...BIDANG_AUM].map(b => (
              <button type="button" key={b.key} className="chip" aria-pressed={bidang === b.key} onClick={() => setBidang(b.key)}>
                {b.label}{list.length > 0 && <span>{b.key === 'semua' ? list.length : jumlah[b.key]}</span>}
              </button>
            ))}
          </div>
          <label className="cari">
            <Icon name="search" size={18} /><span className="sr-only">Cari unit</span>
            <input type="search" value={cari} onChange={e => setCari(e.target.value)} placeholder="Cari nama, jenis, atau alamat…" />
          </label>
        </div>

        {loading
          ? <div className="grid-unit">{[1, 2, 3].map(i => <div key={i} className="kilau" style={{ height: 380 }} />)}</div>
          : tampil.length
            ? <div className="grid-unit">{tampil.map(unit => <KartuUnit key={unit.id} unit={unit} />)}</div>
            : <p className="state">{kata ? `Tidak ada unit yang cocok dengan “${cari.trim()}”.` : 'Belum ada unit pada bidang ini.'}</p>}
      </main>
    </>
  );
}
