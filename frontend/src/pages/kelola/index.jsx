import { Route, Routes } from 'react-router-dom';
import { AuthProvider, RequireAdmin } from '../../lib/auth.jsx';
import Masuk from '../Masuk.jsx';
import KelolaLayout from './KelolaLayout.jsx';
import Ringkasan from './Ringkasan.jsx';
import KelolaBerita from './KelolaBerita.jsx';
import KelolaPesan from './KelolaPesan.jsx';
import KelolaPengurus from './KelolaPengurus.jsx';
import KelolaAmalUsaha from './KelolaAmalUsaha.jsx';
import AksesAdmin from './AksesAdmin.jsx';

/** Halaman masuk dan dashboard pengurus; dimuat terpisah agar halaman publik tetap ringan. */
export default function AreaPengurus({ profile, notFound }) {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/masuk" element={<Masuk profile={profile} />} />
        <Route path="/kelola" element={<RequireAdmin><KelolaLayout profile={profile} /></RequireAdmin>}>
          <Route index element={<Ringkasan />} />
          <Route path="berita" element={<KelolaBerita />} />
          <Route path="pesan" element={<KelolaPesan />} />
          <Route path="pengurus" element={<KelolaPengurus />} />
          <Route path="amal-usaha" element={<KelolaAmalUsaha />} />
          <Route path="akses" element={<AksesAdmin />} />
          <Route path="*" element={notFound} />
        </Route>
        <Route path="*" element={notFound} />
      </Routes>
    </AuthProvider>
  );
}
