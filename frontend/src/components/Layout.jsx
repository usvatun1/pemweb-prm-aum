import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import Icon from './Icon.jsx';
import { Isi } from './ui.jsx';

export const MENU = [
  ['/', 'Beranda'], ['/profil', 'Profil'], ['/kepengurusan', 'Kepengurusan'], ['/amal-usaha', 'Amal Usaha'],
  ['/layanan', 'Layanan'], ['/berita', 'Berita'], ['/agenda', 'Agenda'], ['/unduhan', 'Unduhan'], ['/kontak', 'Kontak'],
];

function Brand({ profile, sub }) {
  return (
    <Link className="brand" to="/">
      <span className="brand-mark"><img src="/muhammadiyah.svg" alt="" /></span>
      <span className="brand-text">
        <b>{profile?.nama_singkat || profile?.nama || 'PRM Jebres Timur'}</b>
        <small>{sub}</small>
      </span>
    </Link>
  );
}

function Header({ profile }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Brand profile={profile} sub={profile?.tagline || 'Informasi organisasi'} />
        <button type="button" className="menu-toggle" aria-expanded={open} aria-controls="menu-utama" onClick={() => setOpen(value => !value)}>
          <Icon name={open ? 'x' : 'menu'} /><span className="sr-only">{open ? 'Tutup menu' : 'Buka menu'}</span>
        </button>
        <nav id="menu-utama" className={`menu${open ? ' is-open' : ''}`} aria-label="Menu utama">
          {MENU.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>)}
        </nav>
      </div>
    </header>
  );
}

function Footer({ profile }) {
  const telepon = profile?.telepon || '';
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Brand profile={profile} sub={profile?.organisasi_induk || profile?.jenis || 'Informasi organisasi'} />
          <ul className="footer-contact">
            <li><Icon name="pin" size={18} /><span><Isi value={profile?.alamat} fallback="Alamat belum tersedia" /></span></li>
            <li><Icon name="phone" size={18} /><span><Isi value={telepon} fallback="WhatsApp belum tersedia"><a href={`https://wa.me/${telepon.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">WhatsApp {telepon}</a></Isi></span></li>
            <li><Icon name="mail" size={18} /><span><Isi value={profile?.email} fallback="Email belum tersedia"><a href={`mailto:${profile?.email}`}>{profile?.email}</a></Isi></span></li>
            <li><Icon name="instagram" size={18} /><span><Isi value={profile?.instagram} fallback="Instagram belum tersedia"><a href={profile?.instagram} target="_blank" rel="noreferrer">@prm_jebres_timur</a></Isi></span></li>
          </ul>
        </div>
        <div>
          <h2>Jelajahi</h2>
          <ul className="footer-links">{[['/profil', 'Profil'], ['/kepengurusan', 'Kepengurusan'], ['/amal-usaha', 'Amal Usaha'], ['/layanan', 'Layanan']].map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
        </div>
        <div>
          <h2>Informasi</h2>
          <ul className="footer-links">{[['/berita', 'Berita'], ['/agenda', 'Agenda'], ['/unduhan', 'Unduhan'], ['/kontak', 'Kontak']].map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
        </div>
        <div>
          <h2>Tautan Persyarikatan</h2>
          <ul className="footer-links">
            <li><a href="https://muhammadiyah.or.id/" target="_blank" rel="noreferrer">Pimpinan Pusat Muhammadiyah <Icon name="external" size={14} /></a></li>
            <li><a href="https://muhammadiyahjateng.or.id/" target="_blank" rel="noreferrer">Pimpinan Wilayah Muhammadiyah Jawa Tengah <Icon name="external" size={14} /></a></li>
            <li><a href="https://muhammadiyahjateng.or.id/pimpinan-daerah-muhammadiyah-kota-surakarta/" target="_blank" rel="noreferrer">Pimpinan Daerah Muhammadiyah Kota Surakarta <Icon name="external" size={14} /></a></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p>Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework, bukan website resmi PRM Jebres Timur.</p>
        <p className="logo-attribution">Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0.</p>
        <p>© {new Date().getFullYear()} {profile?.nama || 'Website PRM/AUM'}</p>
      </div>
    </footer>
  );
}

export function PublicLayout({ profile, links }) {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <>
      <a className="skip-link" href="#konten">Langsung ke konten</a>
      <Header profile={profile} />
      <div id="konten"><Outlet /></div>
      <Footer profile={profile} />
    </>
  );
}
