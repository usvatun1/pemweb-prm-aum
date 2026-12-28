import { useState } from 'react';
import { rows, useApi } from '../lib/api.js';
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

function KartuUnit({ unit, featured = false }) {
  const bidang = infoBidang(unit.bidang);
  const isMasjid = /masjid/i.test(`${unit.jenis || ''} ${unit.nama || ''}`);
  const labelUnit = isMasjid ? 'Masjid' : bidang.label;
  const ikonUnit = isMasjid ? 'building' : bidang.icon;
  const kontak = [unit.telepon, unit.email].filter(value => !isKosong(value));
  const mapsUrl = unit.maps_url || (unit.alamat ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(unit.alamat)}` : '');
  return (
    <article className={`unit${featured ? ' unit-featured' : ''}${isKosong(unit.nama) ? ' is-kosong' : ''}`} data-bidang={bidang.key}>
      <div className="unit-media">
        {unit.foto ? <img src={unit.foto} alt={`Foto ${unit.nama}`} loading="lazy" /> : <span className="unit-ikon"><Icon name={ikonUnit} size={34} /></span>}
        <span className="unit-bidang">{labelUnit}</span>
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
        {featured && mapsUrl && <a className="button button-green unit-map-button" href={mapsUrl} target="_blank" rel="noreferrer"><Icon name="pin" size={17} />Lihat Lokasi</a>}
        {!isKosong(unit.situs) && <a className="text-link" href={unit.situs} target="_blank" rel="noreferrer">Kunjungi situs <Icon name="external" size={14} /></a>}
      </div>
    </article>
  );
}

export default function AmalUsaha() {
  const { data, loading, error } = useApi('/amal-usaha/');
  const list = rows(data);
  const [cari, setCari] = useState('');
  const [saranTerbuka, setSaranTerbuka] = useState(false);
  const [saranAktif, setSaranAktif] = useState(-1);
  const masjidUnits = list.filter(unit => /masjid/i.test(`${unit.nama || ''} ${unit.jenis || ''} ${unit.deskripsi || ''}`));
  const kata = cari.trim().toLowerCase();
  const cocok = unit => !kata
    || [unit.nama, unit.jenis, unit.alamat, unit.pimpinan, unit.deskripsi].some(value => (value || '').toLowerCase().includes(kata));
  const tampil = masjidUnits.filter(cocok);
  const saran = kata ? masjidUnits.filter(cocok).slice(0, 6) : [];
  const satuUnit = masjidUnits.length === 1;
  const pilihSaran = unit => {
    setCari(unit.nama || unit.jenis || 'Masjid');
    setSaranTerbuka(false);
    setSaranAktif(-1);
  };

  return (
    <>
      <PageHeader
        className="banner-compact-bottom"
        eyebrow="Amal Usaha Muhammadiyah"
        title="Amal usaha & lembaga"
        lead="Masjid sebagai pusat ibadah, dakwah, dan kebersamaan umat."
      >
        <span className="banner-chip"><Icon name="building" size={16} />{masjidUnits.length ? `${masjidUnits.length} masjid terdata` : 'Data masjid belum tersedia'}</span>
      </PageHeader>
      <main className="page page-compact-top">
        <section className="aum-single-intro">
          <h2>Masjid, pusat ibadah dan kebersamaan</h2>
          <p>Satu tempat untuk beribadah, belajar, dan mempererat hubungan warga.</p>
        </section>

        {error && <Notice tone="error" title="Data amal usaha gagal dimuat">{error}</Notice>}

        <div className="aum-toolbar aum-toolbar-search-only">
          <div className="masjid-search">
            <label className="cari">
              <Icon name="search" size={18} /><span className="sr-only">Cari masjid</span>
              <input
                type="search"
                value={cari}
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={saranTerbuka && saran.length > 0}
                aria-controls="masjid-suggestions"
                aria-activedescendant={saranAktif >= 0 ? `masjid-suggestion-${saranAktif}` : undefined}
                onFocus={() => { if (kata) setSaranTerbuka(true); }}
                onChange={event => { setCari(event.target.value); setSaranTerbuka(true); setSaranAktif(-1); }}
                onKeyDown={event => {
                  if (event.key === 'ArrowDown' && saran.length) { event.preventDefault(); setSaranTerbuka(true); setSaranAktif(index => Math.min(index + 1, saran.length - 1)); }
                  if (event.key === 'ArrowUp' && saran.length) { event.preventDefault(); setSaranAktif(index => Math.max(index - 1, 0)); }
                  if (event.key === 'Enter' && saranAktif >= 0 && saran[saranAktif]) { event.preventDefault(); pilihSaran(saran[saranAktif]); }
                  if (event.key === 'Escape') { setSaranTerbuka(false); setSaranAktif(-1); }
                }}
                placeholder="Cari masjid, alamat, atau pengurus…"
              />
            </label>
            {saranTerbuka && kata && <div id="masjid-suggestions" className="masjid-suggestions" role="listbox" aria-label="Saran masjid">
              {saran.length ? saran.map((unit, index) => (
                <button
                  id={`masjid-suggestion-${index}`}
                  key={unit.id}
                  type="button"
                  role="option"
                  aria-selected={saranAktif === index}
                  onMouseDown={event => event.preventDefault()}
                  onClick={() => pilihSaran(unit)}
                >
                  <span>{unit.nama || unit.jenis || 'Masjid'}</span>
                  {unit.alamat && <small>{unit.alamat}</small>}
                </button>
              )) : <p>Tidak ada masjid yang cocok.</p>}
            </div>}
          </div>
        </div>

        {loading
          ? <div className="grid-unit grid-unit-single"><div className="kilau" style={{ height: 380 }} /></div>
          : satuUnit && tampil.length
            ? <div className="grid-unit grid-unit-single"><KartuUnit unit={tampil[0]} featured /></div>
            : tampil.length
            ? <div className="grid-unit">{tampil.map(unit => <KartuUnit key={unit.id} unit={unit} />)}</div>
            : <p className="state">{kata ? `Tidak ada masjid yang cocok dengan “${cari.trim()}”.` : 'Informasi masjid belum tersedia.'}</p>}
      </main>
    </>
  );
}
