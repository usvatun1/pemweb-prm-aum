import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import Icon from './Icon.jsx';
import { Isi } from './ui.jsx';

export const MENU = [
  ['/', 'Beranda'], ['/profil', 'Profil'], ['/kepengurusan', 'Pimpinan'], ['/amal-usaha', 'Amal Usaha'],
  ['/layanan', 'Layanan'], ['/berita', 'Berita'], ['/agenda', 'Agenda'], ['/unduhan', 'Unduhan'], ['/kontak', 'Kontak'],
];

function Brand({ profile, sub }) {
  return (
    <Link className="brand" to="/">
      <span className="brand-mark"><img src="/muhammadiyah.svg" alt="" /></span>
      <span className="brand-text">
        <b>{profile?.nama_singkat || profile?.nama || 'PRM Jebres Timur'}</b>
        {sub && <small>{sub}</small>}
      </span>
    </Link>
  );
}

function Header({ profile, theme, onToggleTheme }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Brand profile={profile} sub="Muhammadiyah Unggul Berkemajuan" />
        <button type="button" className="menu-toggle" aria-expanded={open} aria-controls="menu-utama" onClick={() => setOpen(value => !value)}>
          <Icon name={open ? 'x' : 'menu'} /><span className="sr-only">{open ? 'Tutup menu' : 'Buka menu'}</span>
        </button>
        <nav id="menu-utama" className={`menu${open ? ' is-open' : ''}`} aria-label="Menu utama">
          {MENU.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>)}
        </nav>
        <button
          type="button"
          className="theme-toggle"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Aktifkan tema terang' : 'Aktifkan tema gelap'}
          aria-pressed={theme === 'dark'}
          title={theme === 'dark' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={22} />
        </button>
      </div>
    </header>
  );
}

function FooterIcon({ name, label }) {
  const [spinKey, setSpinKey] = useState(0);
  return (
    <button
      type="button"
      className="footer-icon-button"
      aria-label={`Ikon ${label}`}
      onPointerDown={() => setSpinKey(value => value + 1)}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') setSpinKey(value => value + 1);
      }}
    >
      <Icon key={spinKey} name={name} size={18} className={spinKey ? 'footer-icon-spin' : undefined} />
    </button>
  );
}

const TAUTAN_BAWAAN = [
  { nama: 'Pimpinan Pusat Muhammadiyah', url: 'https://muhammadiyah.or.id/' },
  { nama: 'Pimpinan Wilayah Muhammadiyah Jawa Tengah', url: 'https://muhammadiyahjateng.or.id/' },
  { nama: 'Pimpinan Daerah Muhammadiyah Kota Surakarta', url: 'https://muhammadiyahjateng.or.id/pimpinan-daerah-muhammadiyah-kota-surakarta/' },
];

function Footer({ profile, links }) {
  const tautan = links?.length ? links : TAUTAN_BAWAAN; // dari /api/tautan/; bawaan dipakai bila API kosong atau mati
  const email = profile?.email?.trim() || 'prmjebrestimur@gmail.com';
  const alamatFooter = 'Jl. Ki Hajar Dewantara No.61, Jebres, Kec. Jebres, Kota Surakarta, Jawa Tengah 57126';
  const mapsAlamat = 'https://www.google.com/maps/place/Masjid+Syukur/@-7.5553649,110.85903,17z/data=!3m1!4b1!4m6!3m5!1s0x2e7a171cc4e8272f:0x94d921325c5b2a6f!8m2!3d-7.5553649!4d110.85903!16s%2Fg%2F11b6v645v7?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D';
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Brand profile={profile} />
          <ul className="footer-contact">
            <li><FooterIcon name="pin" label="alamat" /><span><a className="footer-contact-link" href={mapsAlamat} target="_blank" rel="noreferrer">{alamatFooter}</a></span></li>
            <li><FooterIcon name="phone" label="telepon" /><span><span className="footer-contact-link footer-phone-text">083866255728</span></span></li>
            <li><FooterIcon name="mail" label="email" /><span><a className="footer-contact-link" href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`} target="_blank" rel="noreferrer" aria-label={`Kirim email ke ${email}`}>{email}</a></span></li>
            <li><FooterIcon name="instagram" label="Instagram" /><span><a className="footer-contact-link" href="https://www.instagram.com/prm_jebres_timur/" target="_blank" rel="noreferrer">@prm_jebres_timur</a></span></li>
          </ul>
        </div>
        <div>
          <h2>Jelajahi</h2>
          <ul className="footer-links">{[['/profil', 'Profil'], ['/kepengurusan', 'Pimpinan'], ['/amal-usaha', 'Amal Usaha'], ['/layanan', 'Layanan']].map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
        </div>
        <div>
          <h2>Informasi</h2>
          <ul className="footer-links">{[['/berita', 'Berita'], ['/agenda', 'Agenda'], ['/unduhan', 'Unduhan'], ['/kontak', 'Kontak']].map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
        </div>
        <div>
          <h2>Tautan Persyarikatan</h2>
          <ul className="footer-links">{tautan.map(item => <li key={item.url}><a className="footer-external-link" href={item.url} target="_blank" rel="noreferrer">{item.nama} <Icon name="external" size={14} /></a></li>)}</ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p>Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework, bukan website resmi PRM Jebres Timur. <Link to="/masuk">Masuk pengurus</Link></p>
        <p className="logo-attribution">Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, melalui <a href="https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg" target="_blank" rel="noreferrer">Wikimedia Commons</a>, lisensi <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>.</p>
      </div>
    </footer>
  );
}

export function PublicLayout({ profile, links }) {
  const { pathname } = useLocation();
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('prm-theme') === 'dark' ? 'dark' : 'light'; }
    catch { return 'light'; }
  });
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('prm-theme', theme); } catch { /* Tema tetap aktif sampai halaman ditutup. */ }
  }, [theme]);
  return (
    <>
      <a className="skip-link" href="#konten">Langsung ke konten</a>
      <Header profile={profile} theme={theme} onToggleTheme={() => setTheme(value => value === 'dark' ? 'light' : 'dark')} />
      <div id="konten"><Outlet /></div>
      <Footer profile={profile} links={links} />
    </>
  );
}
