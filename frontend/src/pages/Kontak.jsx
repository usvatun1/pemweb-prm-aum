import { useState } from 'react';
import { fieldErrors, request } from '../lib/api.js';
import Icon from '../components/Icon.jsx';
import { Field, Isi, Notice, PageHeader } from '../components/ui.jsx';

const KOSONG = { nama: '', email: '', subjek: '', pesan: '', situs_web: '' };
const TOPIK = ['Informasi umum', 'Kerja sama', 'Kritik & saran', 'Amal usaha', 'Lainnya'];
const MIN = 20;
const MAKS = 3000;

function validasi(nilai) {
  const galat = {};
  if (!nilai.nama.trim()) galat.nama = 'Nama wajib diisi.';
  if (!nilai.email.trim()) galat.email = 'Email wajib diisi.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nilai.email.trim())) galat.email = 'Format email belum benar, contoh: nama@gmail.com.';
  if (!nilai.subjek.trim()) galat.subjek = 'Subjek wajib diisi atau pilih salah satu topik.';
  const panjang = nilai.pesan.trim().length;
  if (panjang < MIN) galat.pesan = `Pesan minimal ${MIN} karakter (kurang ${MIN - panjang} lagi).`;
  return galat;
}

function InfoKontak({ profile }) {
  const telepon = profile?.telepon || '';
  const whatsapp = telepon.replace(/\D/g, '');
  const baris = [
    ['pin', 'Alamat', <Isi key="a" value={profile?.alamat} />],
    ['phone', 'WhatsApp', <Isi key="t" value={telepon}><a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer">{telepon}</a></Isi>],
    ['mail', 'Email', <Isi key="e" value={profile?.email}><a href={`mailto:${profile?.email}`}>{profile?.email}</a></Isi>],
    ['external', 'Instagram', <Isi key="i" value={profile?.instagram}><a href={profile?.instagram} target="_blank" rel="noreferrer">@prm_jebres_timur</a></Isi>],
    ['clock', 'Jam layanan', <Isi key="j" value={profile?.jam_layanan} />],
  ];
  return (
    <aside className="kontak-info">
      <div className="info-kartu">
        <h2>Informasi resmi</h2>
        <ul className="info-list">
          {baris.map(([icon, label, isi]) => (
            <li key={label}><span className="info-ikon"><Icon name={icon} size={19} /></span><div><small>{label}</small>{isi}</div></li>
          ))}
        </ul>
      </div>
      <div className="alur">
        <h3>Ke mana pesan Anda pergi?</h3>
        <ol>
          <li><b>Kirim formulir</b><span>Isi nama, email, subjek, dan pesan.</span></li>
          <li><b>Tersimpan di sistem</b><span>Pesan masuk ke kotak pesan panel admin.</span></li>
          <li><b>Ditindaklanjuti</b><span>Admin membaca dan membalas ke email Anda.</span></li>
        </ol>
      </div>
    </aside>
  );
}

export default function Kontak({ profile }) {
  const [nilai, setNilai] = useState(KOSONG);
  const [galat, setGalat] = useState({});
  const [pesanGalat, setPesanGalat] = useState('');
  const [tahap, setTahap] = useState('isi'); // isi | kirim | sukses
  const [terkirim, setTerkirim] = useState(null);

  const ubah = e => {
    const { name, value } = e.target;
    setNilai(current => ({ ...current, [name]: value }));
    if (galat[name]) setGalat(current => ({ ...current, [name]: undefined }));
  };
  const pilihTopik = topik => { setNilai(current => ({ ...current, subjek: topik })); setGalat(current => ({ ...current, subjek: undefined })); };
  const describe = name => (galat[name] ? `kontak-${name}-pesan` : undefined);

  async function kirim(e) {
    e.preventDefault();
    const cek = validasi(nilai);
    setGalat(cek);
    setPesanGalat('');
    if (Object.keys(cek).length) {
      document.getElementById(`kontak-${Object.keys(cek)[0]}`)?.focus();
      return;
    }
    setTahap('kirim');
    const data = { ...nilai, nama: nilai.nama.trim(), email: nilai.email.trim(), subjek: nilai.subjek.trim(), pesan: nilai.pesan.trim() };
    try {
      await request('/pesan/', { method: 'POST', body: data });
      setTerkirim({ nama: data.nama, email: data.email });
      setNilai(KOSONG);
      setTahap('sukses');
    } catch (error) {
      const perKolom = fieldErrors(error);
      setGalat(perKolom);
      setPesanGalat(error.status === 429
        ? 'Batas pengiriman tercapai (5 pesan per jam). Silakan coba lagi nanti.'
        : Object.keys(perKolom).length ? 'Periksa kembali isian yang ditandai.' : error.message);
      setTahap('isi');
    }
  }

  const panjang = nilai.pesan.trim().length;
  const alamat = profile?.alamat || '';
  const petaEmbed = `https://maps.google.com/maps?q=${encodeURIComponent(alamat)}&output=embed`;
  const petaLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(alamat)}`;
  return (
    <>
      <PageHeader eyebrow="Kontak" title="Kirim pesan" lead="Sampaikan pertanyaan, saran, atau permohonan kerja sama. Pesan tersimpan di sistem dan dibaca langsung oleh admin." />
      <main className="page">
        <div className="kontak-layout">
          <InfoKontak profile={profile} />
          {tahap === 'sukses' ? (
            <div className="kontak-sukses" role="status">
              <span className="sukses-ikon"><Icon name="check" size={32} /></span>
              <h2>Pesan terkirim</h2>
              <p>Terima kasih, <b>{terkirim?.nama}</b>. Pesan Anda sudah tersimpan dan akan dibaca oleh admin. Balasan dikirim ke <b>{terkirim?.email}</b>.</p>
              <button type="button" className="button button-ghost" onClick={() => setTahap('isi')}>Kirim pesan lain</button>
            </div>
          ) : (
            <form className="form-kontak" onSubmit={kirim} noValidate>
              <div className="form-head"><h2>Formulir pesan</h2><p>Kolom bertanda * wajib diisi.</p></div>
              <div className="field-grid">
                <Field id="kontak-nama" label="Nama lengkap *" error={galat.nama}>
                  <input id="kontak-nama" name="nama" value={nilai.nama} onChange={ubah} maxLength={120} autoComplete="name" aria-invalid={Boolean(galat.nama)} aria-describedby={describe('nama')} />
                </Field>
                <Field id="kontak-email" label="Email *" error={galat.email}>
                  <input id="kontak-email" name="email" type="email" value={nilai.email} onChange={ubah} autoComplete="email" inputMode="email" aria-invalid={Boolean(galat.email)} aria-describedby={describe('email')} />
                </Field>
              </div>
              <fieldset className="field topik">
                <legend>Topik</legend>
                <div className="chips">
                  {TOPIK.map(topik => <button type="button" key={topik} className="chip" aria-pressed={nilai.subjek === topik} onClick={() => pilihTopik(topik)}>{topik}</button>)}
                </div>
              </fieldset>
              <Field id="kontak-subjek" label="Subjek *" error={galat.subjek} hint="Pilih topik di atas atau tulis sendiri.">
                <input id="kontak-subjek" name="subjek" value={nilai.subjek} onChange={ubah} maxLength={180} aria-invalid={Boolean(galat.subjek)} aria-describedby={`kontak-subjek-pesan`} />
              </Field>
              <Field id="kontak-pesan" label="Pesan *" error={galat.pesan}>
                <textarea id="kontak-pesan" name="pesan" rows={6} value={nilai.pesan} onChange={ubah} maxLength={MAKS} aria-invalid={Boolean(galat.pesan)} aria-describedby={`kontak-pesan-hitung ${describe('pesan') || ''}`.trim()} />
                <span className="penghitung" id="kontak-pesan-hitung">{panjang < MIN ? `Minimal ${MIN} karakter · ` : ''}{panjang}/{MAKS}</span>
              </Field>
              {/* Honeypot anti-spam: disembunyikan dari pengunjung, biasanya hanya diisi bot. */}
              <div className="hp" aria-hidden="true">
                <label htmlFor="kontak-situs">Jangan diisi</label>
                <input id="kontak-situs" name="situs_web" tabIndex={-1} autoComplete="off" value={nilai.situs_web} onChange={ubah} />
              </div>
              {pesanGalat && <Notice tone="error">{pesanGalat}</Notice>}
              <button className="button button-green" disabled={tahap === 'kirim'}>
                {tahap === 'kirim' ? <><span className="spinner" aria-hidden="true" /> Mengirim…</> : <>Kirim pesan <Icon name="send" size={18} /></>}
              </button>
              <p className="form-catatan"><Icon name="lock" size={14} /> Pesan hanya dapat dibaca oleh admin dan tidak ditampilkan di situs.</p>
            </form>
          )}
        </div>
        {alamat && <section className="kontak-peta" aria-labelledby="judul-peta-kontak">
          <div className="kontak-peta-head">
            <div><span className="eyebrow">LOKASI</span><h2 id="judul-peta-kontak">Temukan kami</h2><p>{alamat}</p></div>
            <a className="button button-ghost" href={petaLink} target="_blank" rel="noreferrer">Buka di Google Maps <Icon name="external" size={17} /></a>
          </div>
          <iframe
            className="kontak-peta-frame"
            title="Peta lokasi PRM Jebres Timur di Masjid Syukur"
            src={petaEmbed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </section>}
      </main>
    </>
  );
}
