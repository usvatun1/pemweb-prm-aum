import { Link, NavLink, Outlet } from 'react-router-dom';
import { DJANGO_ADMIN_URL } from '../../lib/api.js';
import { useAuth, useAuthApi } from '../../lib/auth.jsx';
import { useSeo } from '../../lib/seo.js';
import Icon, { SunMark } from '../../components/Icon.jsx';
import { Avatar } from '../../components/ui.jsx';
import '../../kelola.css';

const MENU_KELOLA = [
  { to: '/kelola', label: 'Ringkasan', icon: 'dashboard', end: true },
  { to: '/kelola/pesan', label: 'Pesan masuk', icon: 'inbox', badge: true },
  { to: '/kelola/berita', label: 'Berita', icon: 'news' },
  { to: '/kelola/pengurus', label: 'Kepengurusan', icon: 'sitemap' },
  { to: '/kelola/amal-usaha', label: 'Amal usaha', icon: 'building' },
  { to: '/kelola/akses', label: 'Akses admin', icon: 'shield' },
];

export default function KelolaLayout({ profile }) {
  const { user, logout } = useAuth();
  useSeo('Kelola situs', 'Dashboard pengurus PRM Jebres Timur.');
  const ringkasan = useAuthApi('/kelola/ringkasan/');
  const belumDibaca = ringkasan.data?.pesan?.belum_dibaca || 0;
  return (
    <div className="kelola">
      <aside className="kelola-side">
        <Link to="/kelola" className="kelola-brand">
          <SunMark size={34} />
          <span><b>Panel admin</b><small>{profile?.nama_singkat || profile?.nama || 'Website PRM/AUM'}</small></span>
        </Link>
        <nav className="kelola-menu" aria-label="Menu panel admin">
          {MENU_KELOLA.map(item => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              <Icon name={item.icon} size={19} /><span>{item.label}</span>
              {item.badge && belumDibaca > 0 && <em className="badge" aria-label={`${belumDibaca} belum dibaca`}>{belumDibaca}</em>}
            </NavLink>
          ))}
        </nav>
        <div className="kelola-luar">
          <a href={DJANGO_ADMIN_URL} target="_blank" rel="noreferrer"><Icon name="external" size={16} /> Django Admin</a>
          <Link to="/"><Icon name="home" size={16} /> Lihat situs</Link>
        </div>
        <div className="kelola-akun">
          <Avatar name={user?.nama} size={38} />
          <div><b>{user?.nama}</b><small>{user?.peran}</small></div>
          <button type="button" className="k-btn k-btn-ghost k-btn-kecil" onClick={logout} title="Keluar" aria-label="Keluar dari panel admin"><Icon name="logout" size={18} /> Keluar</button>
        </div>
      </aside>
      <main className="kelola-main">
        <Outlet context={{ ringkasan }} />
      </main>
    </div>
  );
}
