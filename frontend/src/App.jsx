import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { Link, Route, Routes, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { rows, useApi } from './lib/api.js';
import { SEO_HALAMAN, useSeo } from './lib/seo.js';
import { PublicLayout } from './components/Layout.jsx';
import { Isi, PageHeader, SimplePage, Status } from './components/ui.jsx';
import Kepengurusan, { PengurusRingkas } from './pages/Kepengurusan.jsx';
import AmalUsaha from './pages/AmalUsaha.jsx';
import Kontak from './pages/Kontak.jsx';
import Icon from './components/Icon.jsx';
import Unduhan from './pages/Unduhan.jsx';

const AreaPengurus = lazy(() => import('./pages/kelola/index.jsx'));

const VISI_SENTENCE = 'Menegakkan dan menjunjung tinggi Agama Islam sehingga terwujud masyarakat Islam yang sebenar-benarnya.';

function SectionTitle({ eyebrow, children, link }) { return <div className="section-title"><div><span className="eyebrow">{eyebrow}</span><h2>{children}</h2></div>{link && <Link to={link[0]} className="text-link">{link[1]} →</Link>}</div>; }
function Card({ item, kind }) {
  const title = item.judul || item.nama || item.nama_kegiatan;
  const image = item.gambar_sampul || item.gambar;
  const target = kind === 'Berita' ? `/berita/${item.slug}` : `/layanan/${item.slug}`;
  return <article className={`card${kind === 'Layanan' ? ' card-layanan' : ''}`}>{image ? <img className="card-image" src={image} alt="" /> : <div className="card-art"><span>{kind}</span></div>}<div className="card-body"><small>{item.tanggal_terbit ? new Date(item.tanggal_terbit).toLocaleDateString('id-ID', { dateStyle: 'long' }) : kind}</small><h3>{kind === 'Berita' && item.slug ? <Link className="card-title-link" to={target}>{title}</Link> : title}</h3><p>{item.ringkasan || item.keterangan || 'Informasi selengkapnya tersedia di halaman detail.'}</p>{kind === 'Layanan' && item.form_url && <a className="button button-green card-form-link" href={item.form_url} target="_blank" rel="noreferrer">Buka formulir ↗</a>}{(item.slug || (kind === 'Berita' && item.source_url)) && <div className="card-actions">{item.slug && <Link to={target}>{kind === 'Berita' ? 'Baca selengkapnya' : 'Baca selengkapnya →'}</Link>}{kind === 'Berita' && item.source_url && <a className="text-link" href={item.source_url} target="_blank" rel="noreferrer">Baca sumber berita ↗</a>}</div>}</div></article>;
}
function Cards({ data, loading, error, kind }) { const items = rows(data); return loading || error || !items.length ? <Status loading={loading} error={error} /> : <div className="cards">{items.map(item => <Card key={item.id} item={item} kind={kind} />)}</div>; }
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
    }, { threshold: .15, rootMargin: '0px 0px -40px 0px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);
  return [ref, visible];
}
function VisiTyping({ active }) {
  const [typed, setTyped] = useState('');
  useEffect(() => {
    if (!active) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setTyped(VISI_SENTENCE);
      return undefined;
    }
    let index = 0;
    setTyped('');
    const timer = window.setInterval(() => {
      index += 1;
      setTyped(VISI_SENTENCE.slice(0, index));
      if (index >= VISI_SENTENCE.length) window.clearInterval(timer);
    }, 28);
    return () => window.clearInterval(timer);
  }, [active]);
  return <p className="profil-visi"><span aria-hidden="true">{typed}</span><span className="sr-only">{VISI_SENTENCE}</span></p>;
}
function ServiceLinks({ data, loading, error }) {
  const items = rows(data);
  const ikonLayanan = { wakaf: 'hands', 'pendaftaran-ktam-online': 'user-plus', 'simpatisan-dan-volunteer': 'users', 'lowongan-takmir-masjid': 'building', 'surat-keringanan-biaya-sekolah': 'school', 'surat-rekomendasi-kerja': 'check-circle', 'surat-pengabdian-masyarakat': 'heart' };
  if (loading || error || !items.length) return <Status loading={loading} error={error} />;
  return <div className="service-links">{items.map(item => <a key={item.id} className="service-link" href={item.form_url || `/layanan/${item.slug}`} target={item.form_url ? '_blank' : undefined} rel={item.form_url ? 'noreferrer' : undefined}><span className="service-link-icon"><Icon name={ikonLayanan[item.slug] || 'external'} size={24} /></span><span className="service-link-text"><b>{item.nama}</b><small>{item.ringkasan || (item.form_url ? 'Buka formulir' : 'Lihat detail layanan')}</small></span><span className="service-link-go"><Icon name={item.form_url ? 'external' : 'arrow-right'} size={18} /></span></a>)}</div>;
}
function Home({ profile }) {
  const services = useApi('/layanan/'); const news = useApi('/berita/'); const agenda = useApi('/agenda/?waktu=akan-datang');
  const [layananSectionRef, layananSectionVisible] = useScrollReveal();
  const [beritaSectionRef, beritaSectionVisible] = useScrollReveal();
  const [agendaSectionRef, agendaSectionVisible] = useScrollReveal();
  const stats = [1, 2, 3].map(n => [profile?.[`angka_${n}_nilai`], profile?.[`angka_${n}_label`]]).filter(([v,l]) => v || l);
  const agendaPertama = rows(agenda.data)[0];
  const waktuAgenda = agendaPertama ? new Date(agendaPertama.waktu_mulai).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Jakarta' }) : '';
  return <><section className="hero"><div className="hero-foto" aria-hidden="true"><img src={profile?.gambar_utama || '/beranda-kajian.webp'} alt="" fetchPriority="high" /></div><div className="hero-copy"><h1>Pimpinan Ranting Muhammadiyah<br/><em>Jebres Timur</em></h1><p>Muhammadiyah Unggul Berkemajuan.</p><div className="hero-actions"><Link className="button button-light" to="/profil">Kenali Kami</Link><Link className="button button-outline" to="/kontak">Hubungi Kami</Link></div></div></section>
    <main>{stats.length > 0 && <section className="stats">{stats.map(([value,label],i)=><div key={i}><b>{value || '—'}</b><span>{label || 'Informasi'}</span></div>)}</section>}
    <section ref={layananSectionRef} className={`section scroll-reveal${layananSectionVisible ? ' is-visible' : ''}`}><SectionTitle eyebrow="YANG KAMI SEDIAKAN" link={['/layanan','Semua layanan']}>Layanan & program</SectionTitle><ServiceLinks {...services} data={rows(services.data).slice(0, 4)} /></section>
    <section ref={beritaSectionRef} className={`section section-tint scroll-reveal${beritaSectionVisible ? ' is-visible' : ''}`}><SectionTitle eyebrow="BERITA TERBARU" link={['/berita','Semua berita']}>Berita & informasi</SectionTitle><Cards {...news} kind="Berita" /></section>
    <section ref={agendaSectionRef} className={`section agenda-preview scroll-reveal${agendaSectionVisible ? ' is-visible' : ''}`}><div><span className="eyebrow">CATAT DI KALENDER</span><h2>Agenda mendatang</h2>{agenda.loading || agenda.error ? <Status {...agenda} /> : agendaPertama ? <p>{agendaPertama.nama_kegiatan} · {waktuAgenda} WIB</p> : <p>Belum ada agenda mendatang.</p>}</div><Link className="button button-green" to="/agenda">Lihat agenda →</Link></section></main></>;
}
function ProfilePage({ profile, loading, error }) {
  const [overviewRef, overviewVisible] = useScrollReveal();
  const [cardsRef, cardsVisible] = useScrollReveal();
  const [taskRef, taskVisible] = useScrollReveal();
  if (loading || error || !profile) return <SimplePage title="Profil organisasi" eyebrow="TENTANG KAMI"><Status loading={loading} error={error} empty="Profil belum diisi. Pengurus dapat melengkapinya melalui admin." /><PengurusRingkas /></SimplePage>;
  return <SimplePage title="Profil Organisasi" eyebrow={profile.jenis || 'TENTANG KAMI'}>
    <section ref={overviewRef} className={`profil-overview scroll-reveal${overviewVisible ? ' is-visible' : ''}`}>
      <div className="profil-overview-copy">
        <section><h2>Sejarah</h2><p><Isi value={profile.sejarah} /></p></section>
      </div>
      <aside className="profil-overview-aside" aria-label="Identitas organisasi">
        <img src="/muhammadiyah.svg" alt="Logo Muhammadiyah" />
      </aside>
    </section>
    <div ref={cardsRef} className={`profil-cards${cardsVisible ? ' is-visible' : ''}`}>
      <div className="profil-left-stack">
        <section className="profil-card profil-card-visi">
          <div className="profil-card-heading"><span className="profil-card-icon"><Icon name="eye" size={26} /></span><div><span className="profil-card-label">Maksud dan Tujuan · AD Bab III Pasal 6</span><h2>Visi</h2></div></div>
          <VisiTyping active={cardsVisible} />
        </section>
        <section ref={taskRef} className={`profil-card profil-card-task${taskVisible ? ' is-visible' : ''}`}>
          <div className="profil-card-heading"><span className="profil-card-icon"><Icon name="building" size={26} /></span><div><span className="profil-card-label">Peran di Tingkat Ranting · ART Pasal 15</span><h2>Tugas Pokok PRM</h2></div></div>
          <ul>
            <li>Menetapkan kebijakan lokal berdasar arahan pimpinan atas serta keputusan musyawarah ranting.</li>
            <li>Mengendalikan jalannya instruksi dari Pimpinan Pusat, Wilayah, Daerah, Cabang, dan unsur pembantunya.</li>
            <li>Membimbing serta meningkatkan aktivitas anggota Muhammadiyah di wilayah rantingnya.</li>
          </ul>
          <a className="profil-task-source" href="https://muhammadiyah.or.id/anggaran-rumah-tangga/" target="_blank" rel="noreferrer">Baca Anggaran Rumah Tangga ↗</a>
        </section>
      </div>
      <section className="profil-card profil-card-misi">
        <div className="profil-card-heading"><span className="profil-card-icon"><Icon name="sitemap" size={26} /></span><div><span className="profil-card-label">Usaha Persyarikatan</span><h2>Misi</h2></div></div>
        <ul>
          <li>Menanamkan keyakinan dan memperluas pemahaman ajaran Islam di berbagai aspek hidup.</li>
          <li>Mengkaji ajaran Islam secara mendalam untuk menjaga kemurnian dan kebenarannya.</li>
          <li>Mendorong semangat ibadah, jihad, zakat, infak, wakaf, sedekah, serta amal saleh.</li>
          <li>Meningkatkan martabat dan mutu sumber daya manusia agar berakhlak mulia serta berkemampuan tinggi.</li>
          <li>Memajukan bidang pendidikan, kebudayaan, penelitian, seni, serta ilmu pengetahuan dan teknologi.</li>
          <li>Memperbaiki kesejahteraan, kesehatan masyarakat, perekonomian, kewirausahaan, serta menjaga kelestarian lingkungan.</li>
        </ul>
      </section>
    </div>
    <PengurusRingkas />
  </SimplePage>;
}
const PER_HALAMAN = 6; // sama dengan page_size berita di API
function Paginasi({ halaman, jumlah, tautan }) {
  if (jumlah < 2) return null;
  return <nav className="paginasi" aria-label="Navigasi halaman berita">
    {halaman > 1 && <Link to={tautan(halaman - 1)} rel="prev">← Sebelumnya</Link>}
    {Array.from({ length: jumlah }, (_, i) => i + 1).map(n => <Link key={n} to={tautan(n)} aria-label={`Halaman ${n}`} aria-current={n === halaman ? 'page' : undefined}>{n}</Link>)}
    {halaman < jumlah && <Link to={tautan(halaman + 1)} rel="next">Berikutnya →</Link>}
  </nav>;
}
function Listing({ title, eyebrow, kind, endpoint }) {
  // Layanan dimuat sekaligus sehingga disaring langsung di browser; berita dicari lewat server setelah jeda ketik singkat.
  const lokal = kind === 'Layanan';
  // Kata kunci dan nomor halaman disimpan di URL (mis. /berita?q=pengajian&page=2) agar bisa dibagikan dan tombol kembali berfungsi.
  const [params, setParams] = useSearchParams();
  const query = lokal ? '' : (params.get('q') || '').trim();
  const halaman = lokal ? 1 : Math.max(1, Number.parseInt(params.get('page'), 10) || 1);
  const [search, setSearch] = useState(query);
  const kata = search.trim();
  const alamat = useCallback((q, page = 1) => {
    const isi = new URLSearchParams();
    if (q) isi.set('q', q);
    if (page > 1) isi.set('page', String(page));
    return isi;
  }, []);
  useEffect(() => { if (!lokal) setSearch(current => (current.trim() === query ? current : query)); }, [query, lokal]);
  useEffect(() => {
    if (lokal || kata === query) return undefined;
    const timer = setTimeout(() => setParams(alamat(kata), { replace: true }), kata ? 300 : 0);
    return () => clearTimeout(timer);
    // Hanya dipicu oleh ketikan; perubahan URL ditangani efek di atas.
  }, [kata]);
  const kueri = new URLSearchParams();
  if (query) kueri.set('search', query);
  if (halaman > 1) kueri.set('page', String(halaman));
  const result = useApi(`${endpoint}${kueri.size ? `?${kueri}` : ''}`);
  const semua = rows(result.data);
  const potongan = kata.toLowerCase().split(/\s+/);
  const items = lokal && kata ? semua.filter(item => { const teks = `${item.nama} ${item.ringkasan || ''} ${item.deskripsi || ''}`.toLowerCase(); return potongan.every(p => teks.includes(p)); }) : semua;
  const aktif = lokal ? kata : query;
  // Hasil lama tetap tampil selama pencarian berikutnya dimuat agar daftar tidak berkedip.
  const memuat = result.loading && !result.data;
  const siap = !memuat && !result.error;
  const tampil = { data: items, loading: memuat, error: result.error };
  return <SimplePage title={title} eyebrow={eyebrow}>
    <form className="toolbar" role="search" onSubmit={e => { e.preventDefault(); if (!lokal) setParams(alamat(kata)); }}>
      <input aria-label={`Cari ${kind.toLowerCase()}`} autoComplete="off" value={search} onChange={e => setSearch(e.target.value)} placeholder={`Cari ${kind.toLowerCase()}…`} />
      {search && <button type="button" onClick={e => { e.currentTarget.form.querySelector('input').focus(); setSearch(''); }}>Hapus</button>}
    </form>
    <p className="sr-only" role="status">{siap && aktif ? `${items.length} hasil ditampilkan untuk ${aktif}` : ''}</p>
    {siap && !items.length && aktif ? <p className="state">Tidak ada hasil untuk “{aktif}”.</p> : lokal ? <ServiceLinks {...tampil} /> : <Cards {...tampil} kind={kind} />}
    {siap && !lokal && <Paginasi halaman={halaman} jumlah={Math.ceil((result.data?.count || 0) / PER_HALAMAN)} tautan={n => `?${alamat(query, n)}`} />}
  </SimplePage>;
}
function NewsSidebar({ currentSlug }) {
  const result = useApi('/berita/');
  const otherNews = rows(result.data).filter(item => item.slug && item.slug !== currentSlug).slice(0, 4);
  return <aside className="berita-sidebar">
    <h2>Berita Lainnya</h2>
    {result.loading || result.error ? <Status loading={result.loading} error={result.error} empty="Belum ada berita lainnya." /> : otherNews.length ? <div className="berita-sidebar-list">{otherNews.map(item => <Link className="berita-sidebar-item" key={item.id} to={`/berita/${item.slug}`}>
      {item.tanggal_terbit && <time dateTime={item.tanggal_terbit}>{new Date(item.tanggal_terbit).toLocaleDateString('id-ID', { dateStyle: 'long' })}</time>}
      <strong>{item.judul || item.nama}</strong>
    </Link>)}</div> : <p className="berita-sidebar-empty">Belum ada berita lainnya.</p>}
  </aside>;
}
function Detail({ kind, endpoint }) {
  const { slug } = useParams();
  const result = useApi(`${endpoint}${encodeURIComponent(slug)}/`);
  const item = result.data;
  useSeo(item ? item.judul || item.nama : null, item?.ringkasan || item?.isi || item?.deskripsi);
  if (result.status === 404) return <NotFound />;
  return <>
    <PageHeader
      eyebrow={kind === 'Berita' ? undefined : kind.toUpperCase()}
      title={item?.judul || item?.nama || 'Detail informasi'}
      beforeTitle={kind === 'Berita' && <Link className="detail-back-link" to="/berita"><Icon name="arrow-left" size={18} />Kembali ke Berita</Link>}
    />
    <main className="page">
      {result.loading || result.error || !item ? <Status loading={result.loading} error={result.error} empty="Informasi tidak ditemukan." /> : kind === 'Berita' ? <div className="berita-detail-layout">
        <article className="content-panel berita-detail-content">
          {(item.gambar_sampul || item.gambar) && <img className="detail-image" src={item.gambar_sampul || item.gambar} alt="" />}
          <p>{item.tanggal_terbit && new Date(item.tanggal_terbit).toLocaleDateString('id-ID', { dateStyle: 'long' })}</p>
          <p>{item.isi || item.deskripsi || item.ringkasan}</p>
          {item.source_url && <a className="button button-green" href={item.source_url} target="_blank" rel="noreferrer">Baca artikel asli ↗</a>}
        </article>
        <NewsSidebar currentSlug={slug} />
      </div> : <article className="content-panel">
        {(item.gambar_sampul || item.gambar) && <img className="detail-image" src={item.gambar_sampul || item.gambar} alt="" />}
        <p>{item.tanggal_terbit && new Date(item.tanggal_terbit).toLocaleDateString('id-ID', { dateStyle: 'long' })}</p>
        <p>{item.isi || item.deskripsi || item.ringkasan}</p>
        {item.form_url && <a className="button button-green" href={item.form_url} target="_blank" rel="noreferrer">Buka formulir ↗</a>}
      </article>}
    </main>
  </>;
}
function Agenda() {
  const future = useApi('/agenda/?waktu=akan-datang');
  const past = useApi('/agenda/?waktu=selesai');
  const mendatang = rows(future.data);
  const lampau = rows(past.data);
  const list = (title, result, items, lampauSelesai = false) => <section className="agenda-section">
    <h2 className="agenda-section-title">{title}</h2>
    {result.loading || result.error ? <Status {...result}/> : items.length ? <div className="agenda-cards">{items.map(item => {
      const waktu = new Date(item.waktu_mulai);
      const tanggal = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(waktu);
      const formatJam = nilai => new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Jakarta' }).format(nilai);
      const jamMulai = formatJam(waktu);
      const jam = item.waktu_selesai ? `${jamMulai}\u2013${formatJam(new Date(item.waktu_selesai))} WIB` : `${jamMulai} WIB`;
      const teksJudulAgenda = teks => /^men+yambut datangnya bulan ramadan\.?$/i.test((teks || '').trim()) ? 'Menyambut datangnya Bulan Ramadan' : teks;
      const teksKeterangan = teks => {
        const bersih = (teks || '').trim();
        return bersih ? bersih[0].toLocaleUpperCase('id-ID') + bersih.slice(1) : '-';
      };
      const mapsUrl = item.tempat ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${item.tempat}, Jebres, Surakarta`)}` : '';
      const tanggalCard = Object.fromEntries(new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' }).formatToParts(waktu).map(bagian => [bagian.type, bagian.value]));
      return <article className={`agenda-card${lampauSelesai ? ' agenda-card-past' : ''}`} key={item.id}>
        <div className="agenda-date"><b>{tanggalCard.day}</b><span>{tanggalCard.month}</span><small>{tanggalCard.year}</small></div>
        <div className="agenda-card-copy"><h3>{teksJudulAgenda(item.nama_kegiatan)}</h3>
          <details className={`agenda-info${lampauSelesai ? ' agenda-info-past' : ''}`}>
            <summary><span className="agenda-info-arrow" aria-hidden="true" />Info selengkapnya</summary>
            <div className="agenda-info-content">
              <dl className="agenda-info-list">
                <div><dt>Hari, tanggal</dt><dd>{item.waktu_mulai ? tanggal : '-'}</dd></div>
                <div><dt>Waktu</dt><dd>{item.waktu_mulai ? jam : '-'}</dd></div>
                <div><dt>Tempat</dt><dd>{item.tempat ? <a className="text-link" href={mapsUrl} target="_blank" rel="noreferrer">{item.tempat}</a> : '-'}</dd></div>
                <div><dt>Keterangan</dt><dd>{teksKeterangan(item.keterangan)}</dd></div>
              </dl>
            </div>
          </details>
        </div>
      </article>;
    })}</div> : <p className="agenda-empty">Belum ada agenda {lampauSelesai ? 'yang sudah terlaksana' : 'mendatang'}.</p>}
  </section>;
  return <SimplePage title="Agenda kegiatan" eyebrow="JADWAL"><div className="agenda-columns">{list('Akan Datang', future, mendatang)}{list('Sudah Terlaksana', past, lampau, true)}</div></SimplePage>;
}
function NotFound() { useSeo('Halaman tidak ditemukan', 'Halaman yang dicari tidak ada.'); return <SimplePage title="Halaman tidak ditemukan" eyebrow="404"><Link className="button button-green" to="/">Kembali ke beranda</Link></SimplePage>; }
export default function App() {
  const profileState = useApi('/profil/');
  const profile = profileState.data && !Array.isArray(profileState.data) ? profileState.data : null;
  const links = rows(useApi('/tautan/').data);
  const { pathname } = useLocation();
  const [judulHalaman, deskripsiHalaman] = SEO_HALAMAN[pathname.replace(/\/+$/, '') || '/'] || [null];
  useSeo(judulHalaman, deskripsiHalaman);
  if (/^\/(masuk|kelola)(\/|$)/.test(pathname)) return <Suspense fallback={<p className="state">Memuat halaman pengurus…</p>}><AreaPengurus profile={profile} notFound={<NotFound />} /></Suspense>;
  return (
    <Routes>
      <Route element={<PublicLayout profile={profile} links={links} />}>
        <Route path="/" element={<Home profile={profile} />} />
        <Route path="/profil" element={<ProfilePage profile={profile} loading={profileState.loading} error={profileState.error} />} />
        <Route path="/kepengurusan" element={<Kepengurusan profile={profile} />} />
        <Route path="/amal-usaha" element={<AmalUsaha profile={profile} />} />
        <Route path="/layanan" element={<Listing key="layanan" title="Layanan & program" eyebrow="APA YANG KAMI SEDIAKAN" kind="Layanan" endpoint="/layanan/" />} />
        <Route path="/layanan/:slug" element={<Detail kind="Layanan" endpoint="/layanan/" />} />
        <Route path="/berita" element={<Listing title="Berita terbaru" eyebrow="BERITA" kind="Berita" endpoint="/berita/" />} />
        <Route path="/berita/:slug" element={<Detail kind="Berita" endpoint="/berita/" />} />
        <Route path="/agenda" element={<Agenda />} />
        <Route path="/unduhan" element={<Unduhan />} />
        <Route path="/kontak" element={<Kontak profile={profile} />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
