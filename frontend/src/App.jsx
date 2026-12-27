import { useEffect, useState } from 'react';
import { Link, Route, Routes, useParams } from 'react-router-dom';
import { rows, useApi } from './lib/api.js';
import { PublicLayout } from './components/Layout.jsx';
import { SimplePage, Status } from './components/ui.jsx';
import Kepengurusan, { PengurusRingkas } from './pages/Kepengurusan.jsx';
import AmalUsaha from './pages/AmalUsaha.jsx';
import Kontak from './pages/Kontak.jsx';
import Icon from './components/Icon.jsx';
import Unduhan from './pages/Unduhan.jsx';

function SectionTitle({ eyebrow, children, link }) { return <div className="section-title"><div><span className="eyebrow">{eyebrow}</span><h2>{children}</h2></div>{link && <Link to={link[0]} className="text-link">{link[1]} →</Link>}</div>; }
function Card({ item, kind }) {
  const title = item.judul || item.nama || item.nama_kegiatan;
  const image = item.gambar_sampul || item.gambar;
  const target = kind === 'Berita' ? `/berita/${item.slug}` : `/layanan/${item.slug}`;
  return <article className="card">{image ? <img className="card-image" src={image} alt="" /> : <div className="card-art"><span>{kind}</span></div>}<div className="card-body"><small>{item.tanggal_terbit ? new Date(item.tanggal_terbit).toLocaleDateString('id-ID', { dateStyle: 'long' }) : kind}</small><h3>{title}</h3><p>{item.ringkasan || item.keterangan || 'Informasi selengkapnya tersedia di halaman detail.'}</p>{kind === 'Layanan' && item.form_url && <a className="button button-green card-form-link" href={item.form_url} target="_blank" rel="noreferrer">Buka formulir ↗</a>}{item.slug && <Link to={target}>Baca selengkapnya →</Link>}{kind === 'Berita' && item.source_url && <a className="text-link" href={item.source_url} target="_blank" rel="noreferrer">Baca sumber berita ↗</a>}</div></article>;
}
function Cards({ data, loading, error, kind }) { const items = rows(data); return loading || error || !items.length ? <Status loading={loading} error={error} /> : <div className="cards">{items.map(item => <Card key={item.id} item={item} kind={kind} />)}</div>; }
function ServiceLinks({ data, loading, error }) {
  const items = rows(data);
  const ikonLayanan = { wakaf: 'hands', 'pendaftaran-ktam-online': 'user-plus', 'simpatisan-dan-volunteer': 'users', 'lowongan-takmir-masjid': 'building', 'surat-keringanan-biaya-sekolah': 'school', 'surat-rekomendasi-kerja': 'check-circle', 'surat-pengabdian-masyarakat': 'heart' };
  if (loading || error || !items.length) return <Status loading={loading} error={error} />;
  return <div className="service-links">{items.map(item => <a key={item.id} className="service-link" href={item.form_url || `/layanan/${item.slug}`} target={item.form_url ? '_blank' : undefined} rel={item.form_url ? 'noreferrer' : undefined}><span className="service-link-icon"><Icon name={ikonLayanan[item.slug] || 'external'} size={24} /></span><span className="service-link-text"><b>{item.nama}</b><small>{item.ringkasan || (item.form_url ? 'Buka formulir' : 'Lihat detail layanan')}</small></span><span className="service-link-go"><Icon name={item.form_url ? 'external' : 'arrow-right'} size={18} /></span></a>)}</div>;
}
function Home({ profile }) {
  const services = useApi('/layanan/'); const news = useApi('/berita/'); const agenda = useApi('/agenda/?waktu=akan-datang');
  const stats = [1, 2, 3].map(n => [profile?.[`angka_${n}_nilai`], profile?.[`angka_${n}_label`]]).filter(([v,l]) => v || l);
  return <><section className="hero"><div className="hero-foto" aria-hidden="true"><img src={profile?.gambar_utama || '/beranda-kajian.webp'} alt="" fetchPriority="high" /></div><div className="hero-copy"><span className="eyebrow light">{profile?.jenis || 'PIMPINAN RANTING / AMAL USAHA MUHAMMADIYAH'}</span><h1>{profile?.nama || 'Ruang informasi'}<br/><em>{profile?.tagline || 'organisasi Anda.'}</em></h1><p>{profile?.tentang || 'Profil, layanan, kabar, dan agenda organisasi akan ditampilkan di sini.'}</p><div className="hero-actions"><Link className="button button-light" to="/profil">Kenali organisasi ↗</Link><Link className="button button-outline" to="/kontak">Hubungi kami</Link></div></div></section>
    <main>{stats.length > 0 && <section className="stats">{stats.map(([value,label],i)=><div key={i}><b>{value || '—'}</b><span>{label || 'Informasi'}</span></div>)}</section>}
    <section className="section"><SectionTitle eyebrow="YANG KAMI LAKUKAN" link={['/layanan','Semua layanan']}>Layanan & program</SectionTitle><ServiceLinks {...services} data={rows(services.data).slice(0, 4)} /></section>
    <section className="section section-tint"><SectionTitle eyebrow="KABAR TERBARU" link={['/berita','Semua berita']}>Berita & informasi</SectionTitle><Cards {...news} kind="Berita" /></section>
    <section className="section agenda-preview"><div><span className="eyebrow">CATAT DI KALENDER</span><h2>Agenda mendatang</h2>{agenda.loading || agenda.error ? <Status {...agenda} /> : rows(agenda.data).length ? <p>{rows(agenda.data)[0].nama_kegiatan} · {new Date(rows(agenda.data)[0].waktu_mulai).toLocaleString('id-ID')}</p> : <p>Belum ada agenda mendatang.</p>}</div><Link className="button button-green" to="/agenda">Lihat agenda →</Link></section></main></>;
}
function ProfilePage({ profile, loading, error }) {
  if (loading || error || !profile) return <SimplePage title="Profil organisasi" eyebrow="TENTANG KAMI"><Status loading={loading} error={error} empty="Profil belum diisi. Pengurus dapat melengkapinya melalui admin." /><PengurusRingkas /></SimplePage>;
  return <SimplePage title="Profil Organisasi" eyebrow={profile.jenis || 'TENTANG KAMI'}><div className="content-panel"><h2>Tentang</h2><p>{profile.tentang || 'Belum tersedia.'}</p><h2>Sejarah</h2><p>{profile.sejarah || 'Belum tersedia.'}</p><h2>Visi</h2><p>{profile.visi || 'Belum tersedia.'}</p><h2>Misi</h2>{profile.misi ? <ul>{profile.misi.split('\n').filter(Boolean).map((item,i)=><li key={i}>{item}</li>)}</ul> : <p>Belum tersedia.</p>}{profile.alamat ? <div><h2>Alamat</h2><p>{profile.alamat}</p></div> : null}</div><PengurusRingkas /></SimplePage>;
}
function Listing({ title, eyebrow, kind, endpoint }) {
  // Layanan dimuat sekaligus sehingga disaring langsung di browser; berita dicari lewat server setelah jeda ketik singkat.
  const lokal = kind === 'Layanan';
  const [search, setSearch] = useState(''); const [query, setQuery] = useState('');
  const kata = search.trim();
  useEffect(() => {
    if (lokal) return undefined;
    const timer = setTimeout(() => setQuery(kata), kata ? 300 : 0);
    return () => clearTimeout(timer);
  }, [kata, lokal]);
  const result = useApi(`${endpoint}${query ? `?search=${encodeURIComponent(query)}` : ''}`);
  const semua = rows(result.data);
  const potongan = kata.toLowerCase().split(/\s+/);
  const items = lokal && kata ? semua.filter(item => { const teks = `${item.nama} ${item.ringkasan || ''} ${item.deskripsi || ''}`.toLowerCase(); return potongan.every(p => teks.includes(p)); }) : semua;
  const aktif = lokal ? kata : query;
  // Hasil lama tetap tampil selama pencarian berikutnya dimuat agar daftar tidak berkedip.
  const memuat = result.loading && !result.data;
  const siap = !memuat && !result.error;
  const tampil = { data: items, loading: memuat, error: result.error };
  return <SimplePage title={title} eyebrow={eyebrow}>
    <form className="toolbar" role="search" onSubmit={e => { e.preventDefault(); setQuery(kata); }}>
      <input aria-label={`Cari ${kind.toLowerCase()}`} autoComplete="off" value={search} onChange={e => setSearch(e.target.value)} placeholder={`Cari ${kind.toLowerCase()}…`} />
      {search && <button type="button" onClick={e => { e.currentTarget.form.querySelector('input').focus(); setSearch(''); }}>Hapus</button>}
    </form>
    <p className="sr-only" role="status">{siap && aktif ? `${items.length} hasil ditampilkan untuk ${aktif}` : ''}</p>
    {siap && !items.length && aktif ? <p className="state">Tidak ada hasil untuk “{aktif}”.</p> : lokal ? <ServiceLinks {...tampil} /> : <Cards {...tampil} kind={kind} />}
    {siap && result.data?.next && <p className="muted">Hasil dibatasi per halaman. Gunakan pencarian untuk menemukan berita lainnya.</p>}
  </SimplePage>;
}
function Detail({ kind, endpoint }) { const { slug } = useParams(); const result = useApi(`${endpoint}${encodeURIComponent(slug)}/`); const item = result.data; return <SimplePage title={item?.judul || item?.nama || 'Detail informasi'} eyebrow={kind.toUpperCase()}>{result.loading || result.error || !item ? <Status loading={result.loading} error={result.error} empty="Informasi tidak ditemukan."/> : <article className="content-panel">{(item.gambar_sampul || item.gambar) && <img className="detail-image" src={item.gambar_sampul || item.gambar} alt=""/>}<p>{item.tanggal_terbit && new Date(item.tanggal_terbit).toLocaleDateString('id-ID',{dateStyle:'long'})}</p><p>{item.isi || item.deskripsi || item.ringkasan}</p>{kind === 'Layanan' && item.form_url && <a className="button button-green" href={item.form_url} target="_blank" rel="noreferrer">Buka formulir ↗</a>}{kind === 'Berita' && item.source_url && <a className="button button-green" href={item.source_url} target="_blank" rel="noreferrer">Baca artikel asli ↗</a>}</article>}</SimplePage>; }
function Agenda() {
  const future = useApi('/agenda/?waktu=akan-datang');
  const past = useApi('/agenda/?waktu=selesai');
  const mendatang = rows(future.data);
  const lampau = rows(past.data);
  const list = (title, result, items, lampauSelesai = false) => <section className="agenda-section">
    <h2 className="agenda-section-title">{title}</h2>
    {result.loading || result.error ? <Status {...result}/> : items.length ? <div className="agenda-cards">{items.map(item => {
      const waktu = new Date(item.waktu_mulai);
      const adaJam = waktu.getHours() !== 0 || waktu.getMinutes() !== 0;
      const tanggal = adaJam ? waktu.toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' }) : waktu.toLocaleDateString('id-ID', { dateStyle: 'full' });
      const mapsUrl = item.tempat ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${item.tempat}, Jebres, Surakarta`)}` : '';
      return <article className={`agenda-card${lampauSelesai ? ' agenda-card-past' : ''}`} key={item.id}>
        <div className="agenda-date"><b>{String(waktu.getDate()).padStart(2, '0')}</b><span>{waktu.toLocaleDateString('id-ID', { month: 'short' })}</span><small>{waktu.getFullYear()}</small></div>
        <div className="agenda-card-copy"><h3>{item.nama_kegiatan}</h3><p className="agenda-card-meta"><span>{tanggal}</span>{item.tempat && <><span aria-hidden="true">·</span><a className="text-link" href={mapsUrl} target="_blank" rel="noreferrer">{item.tempat}</a></>}</p>{item.keterangan && <p className="agenda-card-note">{item.keterangan}</p>}</div>
      </article>;
    })}</div> : <p className="agenda-empty">Belum ada agenda {lampauSelesai ? 'yang sudah terlaksana' : 'mendatang'}.</p>}
  </section>;
  return <SimplePage title="Agenda kegiatan" eyebrow="JADWAL"><div className="agenda-columns">{list('Akan datang', future, mendatang)}{list('Sudah terlaksana', past, lampau, true)}</div></SimplePage>;
}
function NotFound() { return <SimplePage title="Halaman tidak ditemukan" eyebrow="404"><Link className="button button-green" to="/">Kembali ke beranda</Link></SimplePage>; }
export default function App() {
  const profileState = useApi('/profil/');
  const profile = profileState.data && !Array.isArray(profileState.data) ? profileState.data : null;
  const links = rows(useApi('/tautan/').data);
  useEffect(() => { document.title = `${profile?.nama || 'Website PRM/AUM'} — Informasi resmi`; }, [profile]);
  return (
    <Routes>
      <Route element={<PublicLayout profile={profile} links={links} />}>
        <Route path="/" element={<Home profile={profile} />} />
        <Route path="/profil" element={<ProfilePage profile={profile} loading={profileState.loading} error={profileState.error} />} />
        <Route path="/kepengurusan" element={<Kepengurusan profile={profile} />} />
        <Route path="/amal-usaha" element={<AmalUsaha profile={profile} />} />
        <Route path="/layanan" element={<Listing key="layanan" title="Layanan & program" eyebrow="APA YANG KAMI SEDIAKAN" kind="Layanan" endpoint="/layanan/" />} />
        <Route path="/layanan/:slug" element={<Detail kind="Layanan" endpoint="/layanan/" />} />
        <Route path="/berita" element={<Listing title="Kabar terbaru" eyebrow="BERITA" kind="Berita" endpoint="/berita/" />} />
        <Route path="/berita/:slug" element={<Detail kind="Berita" endpoint="/berita/" />} />
        <Route path="/agenda" element={<Agenda />} />
        <Route path="/unduhan" element={<Unduhan />} />
        <Route path="/kontak" element={<Kontak profile={profile} />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
