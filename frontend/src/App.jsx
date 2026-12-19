import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useParams } from 'react-router-dom';

const api = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '');
const nav = [['/', 'Beranda'], ['/profil', 'Profil'], ['/layanan', 'Layanan'], ['/berita', 'Berita'], ['/agenda', 'Agenda'], ['/kontak', 'Kontak']];

function useApi(path, options = {}) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  useEffect(() => {
    let active = true;
    fetch(`${api}${path}`, options).then(async response => {
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.detail || 'Permintaan ke server gagal.');
      return data;
    }).then(data => active && setState({ data, loading: false, error: '' }))
      .catch(error => active && setState({ data: null, loading: false, error: error.message }));
    return () => { active = false; };
  }, [path]);
  return state;
}
const rows = value => Array.isArray(value) ? value : value?.results || [];
function Status({ loading, error, empty = 'Belum ada data yang dipublikasikan.' }) {
  if (loading) return <p className="state">Memuat data…</p>;
  if (error) return <p className="state error">{error} Pastikan server Django sedang berjalan.</p>;
  return <p className="state">{empty}</p>;
}
function Header({ profile }) {
  const name = profile?.nama_singkat || profile?.nama || 'Website PRM/AUM';
  return <header className="header"><Link className="brand" to="/"><span className="brand-mark">M</span><span><b>{name}</b><small>{profile?.tagline || profile?.jenis || 'Informasi organisasi'}</small></span></Link><nav>{nav.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>)}<NavLink className="login" to="/masuk">Masuk pengurus</NavLink></nav></header>;
}
function Footer({ profile, links }) {
  return <footer><div className="footer-grid"><div><b>{profile?.nama || 'Informasi organisasi'}</b><p>{profile?.alamat || 'Alamat resmi belum tersedia'}</p><p>{profile?.email || profile?.telepon || 'Kontak resmi belum tersedia'}</p></div><div><b>Tautan terkait</b>{links.length ? links.map(item => <p key={item.id}><a href={item.url} target="_blank" rel="noreferrer">{item.nama} ↗</a></p>) : <p>Tautan resmi belum tersedia.</p>}</div></div><div className="disclaimer">Website template tugas Pemrograman Web. Konten organisasi ditampilkan setelah tersedia dan diverifikasi.</div></footer>;
}
function SectionTitle({ eyebrow, children, link }) { return <div className="section-title"><div><span className="eyebrow">{eyebrow}</span><h2>{children}</h2></div>{link && <Link to={link[0]} className="text-link">{link[1]} →</Link>}</div>; }
function Card({ item, kind }) {
  const title = item.judul || item.nama || item.nama_kegiatan;
  const image = item.gambar_sampul || item.gambar;
  const target = kind === 'Berita' ? `/berita/${item.slug}` : `/layanan/${item.slug}`;
  return <article className="card">{image ? <img className="card-image" src={image} alt="" /> : <div className="card-art"><span>{kind}</span></div>}<div className="card-body"><small>{item.tanggal_terbit ? new Date(item.tanggal_terbit).toLocaleDateString('id-ID', { dateStyle: 'long' }) : kind}</small><h3>{title}</h3><p>{item.ringkasan || item.keterangan || 'Informasi selengkapnya tersedia di halaman detail.'}</p>{item.slug && <Link to={target}>Baca selengkapnya →</Link>}</div></article>;
}
function Cards({ data, loading, error, kind }) { const items = rows(data); return loading || error || !items.length ? <Status loading={loading} error={error} /> : <div className="cards">{items.map(item => <Card key={item.id} item={item} kind={kind} />)}</div>; }
function Home({ profile }) {
  const services = useApi('/layanan/'); const news = useApi('/berita/'); const agenda = useApi('/agenda/?waktu=akan-datang');
  const stats = [1, 2, 3].map(n => [profile?.[`angka_${n}_nilai`], profile?.[`angka_${n}_label`]]).filter(([v,l]) => v || l);
  return <><section className="hero" style={profile?.gambar_utama ? { backgroundImage: `linear-gradient(90deg, #174c37ed, #174c37a6), url("${profile.gambar_utama}")` } : undefined}><div className="hero-copy"><span className="eyebrow light">{profile?.jenis || 'PIMPINAN RANTING / AMAL USAHA MUHAMMADIYAH'}</span><h1>{profile?.nama || 'Ruang informasi'}<br/><em>{profile?.tagline || 'organisasi Anda.'}</em></h1><p>{profile?.tentang || 'Profil, layanan, kabar, dan agenda organisasi akan ditampilkan di sini.'}</p><div className="hero-actions"><Link className="button button-light" to="/profil">Kenali organisasi ↗</Link><Link className="button button-outline" to="/kontak">Hubungi kami</Link></div></div><div className="hero-note"><span className="sunburst">✳</span><span>{profile?.organisasi_induk || 'Informasi resmi'}<br/>Konten terverifikasi</span></div></section>
    <main>{stats.length > 0 && <section className="stats">{stats.map(([value,label],i)=><div key={i}><b>{value || '—'}</b><span>{label || 'Informasi'}</span></div>)}</section>}
    <section className="section"><SectionTitle eyebrow="YANG KAMI LAKUKAN" link={['/layanan','Semua layanan']}>Layanan & program</SectionTitle><Cards {...services} kind="Layanan" /></section>
    <section className="section section-tint"><SectionTitle eyebrow="KABAR TERBARU" link={['/berita','Semua berita']}>Berita & informasi</SectionTitle><Cards {...news} kind="Berita" /></section>
    <section className="section agenda-preview"><div><span className="eyebrow">CATAT DI KALENDER</span><h2>Agenda mendatang</h2>{agenda.loading || agenda.error ? <Status {...agenda} /> : rows(agenda.data).length ? <p>{rows(agenda.data)[0].nama_kegiatan} · {new Date(rows(agenda.data)[0].waktu_mulai).toLocaleString('id-ID')}</p> : <p>Belum ada agenda mendatang.</p>}</div><Link className="button button-green" to="/agenda">Lihat agenda →</Link></section></main></>;
}
function SimplePage({ title, eyebrow, children }) { return <main className="page"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{children}</main>; }
function ProfilePage({ profile, loading, error }) {
  const staff = useApi('/pengurus/');
  if (loading || error || !profile) return <SimplePage title="Profil organisasi" eyebrow="TENTANG KAMI"><Status loading={loading} error={error} empty="Profil belum diisi. Pengurus dapat melengkapinya melalui admin." /></SimplePage>;
  return <SimplePage title={profile.nama || 'Profil organisasi'} eyebrow={profile.jenis || 'TENTANG KAMI'}><div className="content-panel"><h2>Tentang</h2><p>{profile.tentang || 'Belum tersedia.'}</p><h2>Sejarah</h2><p>{profile.sejarah || 'Belum tersedia.'}</p><h2>Visi</h2><p>{profile.visi || 'Belum tersedia.'}</p><h2>Misi</h2>{profile.misi ? <ul>{profile.misi.split('\n').filter(Boolean).map((item,i)=><li key={i}>{item}</li>)}</ul> : <p>Belum tersedia.</p>}{profile.alamat ? <div><h2>Alamat</h2><p>{profile.alamat}</p></div> : null}</div><section className="section"><SectionTitle eyebrow="TIM KAMI">Pengurus</SectionTitle><Cards data={staff.data} loading={staff.loading} error={staff.error} kind="Pengurus" /></section></SimplePage>;
}
function Listing({ title, eyebrow, kind, endpoint }) {
  const [search, setSearch] = useState(''); const [query, setQuery] = useState('');
  const path = `${endpoint}${query ? `?search=${encodeURIComponent(query)}` : ''}`; const result = useApi(path);
  const items = rows(result.data);
  return <SimplePage title={title} eyebrow={eyebrow}><form className="toolbar" onSubmit={e=>{e.preventDefault();setQuery(search.trim());}}><input aria-label="Cari" value={search} onChange={e=>setSearch(e.target.value)} placeholder={`Cari ${kind.toLowerCase()}…`}/><button type="submit">Cari</button></form><Cards {...result} kind={kind}/>{!result.loading && !result.error && result.data?.next && <p className="muted">Hasil dibatasi per halaman. Gunakan pencarian untuk menemukan berita lainnya.</p>}{!result.loading && !result.error && !items.length && query && <p className="muted">Tidak ada hasil untuk “{query}”.</p>}</SimplePage>;
}
function Detail({ kind, endpoint }) { const { slug } = useParams(); const result = useApi(`${endpoint}${encodeURIComponent(slug)}/`); const item = result.data; return <SimplePage title={item?.judul || item?.nama || 'Detail informasi'} eyebrow={kind.toUpperCase()}>{result.loading || result.error || !item ? <Status loading={result.loading} error={result.error} empty="Informasi tidak ditemukan."/> : <article className="content-panel">{(item.gambar_sampul || item.gambar) && <img className="detail-image" src={item.gambar_sampul || item.gambar} alt=""/>}<p>{item.tanggal_terbit && new Date(item.tanggal_terbit).toLocaleDateString('id-ID',{dateStyle:'long'})}</p><p>{item.isi || item.deskripsi || item.ringkasan}</p></article>}</SimplePage>; }
function Agenda() { const future=useApi('/agenda/?waktu=akan-datang'); const past=useApi('/agenda/?waktu=selesai'); const list=(title,result)=> <div className="content-panel"><h2>{title}</h2>{result.loading || result.error ? <Status {...result}/> : rows(result.data).length ? rows(result.data).map(item=><article className="agenda-item" key={item.id}><h3>{item.nama_kegiatan}</h3><p>{new Date(item.waktu_mulai).toLocaleString('id-ID',{dateStyle:'full',timeStyle:'short'})}{item.tempat && ` · ${item.tempat}`}</p>{item.keterangan && <p>{item.keterangan}</p>}</article>) : <p>Belum ada agenda.</p>}</div>; return <SimplePage title="Agenda kegiatan" eyebrow="JADWAL"><div className="agenda-columns">{list('Akan datang',future)}{list('Sudah terlaksana',past)}</div></SimplePage>; }
function Contact({ profile }) { const [message,setMessage]=useState('');const [state,setState]=useState(''); const submit=async e=>{e.preventDefault();setState('Mengirim…');try{const form=new FormData(e.currentTarget);const response=await fetch(`${api}/pesan/`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(form))});const data=await response.json();if(!response.ok)throw new Error(Object.values(data).flat().join(' '));setState('Pesan berhasil dikirim. Terima kasih.');e.currentTarget.reset();}catch(error){setState(error.message||'Pesan gagal dikirim.');}};return <SimplePage title="Mari terhubung" eyebrow="KONTAK"><div className="contact-layout"><div className="content-panel"><h2>Informasi resmi</h2><p>Alamat: {profile?.alamat || 'belum tersedia'}</p><p>Jam layanan: {profile?.jam_layanan || 'belum tersedia'}</p><p>Email: {profile?.email || 'belum tersedia'}</p><p>Telepon: {profile?.telepon || 'belum tersedia'}</p></div><form className="form" onSubmit={submit}><h2>Kirim pesan</h2><label>Nama<input name="nama" required maxLength="120"/></label><label>Email<input name="email" type="email" required/></label><label>Subjek<input name="subjek" required maxLength="180"/></label><label>Pesan<textarea name="pesan" required minLength="20" rows="5"/></label><button className="button button-green">Kirim pesan</button><small role="status">{message || state}</small></form></div></SimplePage>; }
function Login() { const [message,setMessage]=useState('');const submit=async e=>{e.preventDefault();const f=new FormData(e.currentTarget);try{const res=await fetch(`${api}/auth/token/`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:f.get('username'),password:f.get('password')})});const data=await res.json();if(!res.ok)throw new Error('Nama pengguna atau kata sandi salah.');sessionStorage.setItem('access',data.access);sessionStorage.setItem('refresh',data.refresh);location.href='/kelola';}catch(error){setMessage(error.message);}};return <SimplePage title="Masuk pengurus" eyebrow="DASHBOARD"><form className="form narrow" onSubmit={submit}><label>Nama pengguna<input name="username" autoComplete="username" required/></label><label>Kata sandi<input name="password" type="password" autoComplete="current-password" required/></label><button className="button button-green">Masuk</button><small role="status">{message}</small></form></SimplePage>; }
function Manage() { const [message,setMessage]=useState('Memuat…');useEffect(()=>{fetch(`${api}/kelola/berita/`,{headers:{Authorization:`Bearer ${sessionStorage.getItem('access')}`}}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>setMessage(`Login berhasil. ${rows(data).length} berita dapat dikelola melalui Django Admin.`)).catch(()=>setMessage('Sesi tidak valid. Silakan masuk kembali.'));},[]);return <SimplePage title="Kelola konten" eyebrow="DASHBOARD"><div className="content-panel"><p>{message}</p><a className="button button-green" href={`${api.replace('/api','')}/admin/`}>Buka Django Admin</a></div></SimplePage>; }
function NotFound() { return <SimplePage title="Halaman tidak ditemukan" eyebrow="404"><Link className="button button-green" to="/">Kembali ke beranda</Link></SimplePage>; }
export default function App() {
  const profileState=useApi('/profil/'); const profile=profileState.data && !Array.isArray(profileState.data) ? profileState.data : null; const linkState=useApi('/tautan/'); const links=rows(linkState.data);
  useEffect(()=>{document.title=`${profile?.nama || 'Website PRM/AUM'} — Informasi resmi`;},[profile]);
  return <><Header profile={profile}/><Routes><Route path="/" element={<Home profile={profile}/>}/><Route path="/profil" element={<ProfilePage profile={profile} loading={profileState.loading} error={profileState.error}/>}/><Route path="/layanan" element={<Listing title="Layanan & program" eyebrow="APA YANG KAMI SEDIAKAN" kind="Layanan" endpoint="/layanan/"/>}/><Route path="/layanan/:slug" element={<Detail kind="Layanan" endpoint="/layanan/"/>}/><Route path="/berita" element={<Listing title="Kabar terbaru" eyebrow="BERITA" kind="Berita" endpoint="/berita/"/>}/><Route path="/berita/:slug" element={<Detail kind="Berita" endpoint="/berita/"/>}/><Route path="/agenda" element={<Agenda/>}/><Route path="/kontak" element={<Contact profile={profile}/>}/><Route path="/masuk" element={<Login/>}/><Route path="/kelola" element={<Manage/>}/><Route path="*" element={<NotFound/>}/></Routes><Footer profile={profile} links={links}/></>;
}
