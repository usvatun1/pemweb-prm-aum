import { useEffect, useState } from 'react';
import { DJANGO_ADMIN_URL, rows } from '../../lib/api.js';
import { useAuth, useAuthApi } from '../../lib/auth.jsx';
import Icon from '../../components/Icon.jsx';
import { Avatar, Notice } from '../../components/ui.jsx';
import { FormLaci, KepalaHalaman } from './crud.jsx';
import { formatWaktu } from './format.js';

const FIELDS_AKUN = [
  { name: 'username', label: 'Nama pengguna *', maxLength: 150, hint: 'Huruf, angka, dan @ . + - _ saja.', autoComplete: 'off' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'first_name', label: 'Nama depan', maxLength: 150 },
  { name: 'last_name', label: 'Nama belakang', maxLength: 150 },
  { name: 'password', label: 'Kata sandi *', type: 'password', autoComplete: 'new-password', hint: 'Minimal 8 karakter, tidak hanya angka, dan tidak mirip nama pengguna.' },
  { name: 'password_ulang', label: 'Ulangi kata sandi *', type: 'password', autoComplete: 'new-password' },
];

function Peran({ akun }) {
  const kelas = akun.is_superuser ? 'super' : akun.is_staff ? 'admin' : 'tanpa';
  return <span className={`k-peran ${kelas}`}>{akun.is_superuser && <Icon name="shield" size={13} />}{akun.peran}</span>;
}

export default function AksesAdmin() {
  const { user, authRequest } = useAuth();
  const akun = useAuthApi('/kelola/akun/');
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(false);
  const [info, setInfo] = useState(null);
  const superadmin = Boolean(user?.is_superuser);

  useEffect(() => { if (akun.data) setItems(rows(akun.data)); }, [akun.data]);
  const saya = items.find(a => a.id === user?.id) || user;

  async function ubah(target, field, nilai) {
    const aksi = field === 'is_active' ? (nilai ? 'mengaktifkan' : 'menonaktifkan') : (nilai ? 'memberi akses admin' : 'mencabut akses admin');
    if (!nilai && !window.confirm(`Yakin ${aksi} untuk "${target.username}"? Sesi login akun tersebut akan langsung diakhiri.`)) return;
    try {
      const hasil = await authRequest(`/kelola/akun/${target.id}/`, { method: 'PATCH', body: { [field]: nilai } });
      setItems(list => list.map(a => (a.id === hasil.id ? hasil : a)));
      setInfo({ tone: 'success', text: `Berhasil ${aksi} untuk ${hasil.username}.` });
    } catch (error) {
      setInfo({ tone: 'error', text: error.message });
    }
  }
  async function tambah(body) {
    const hasil = await authRequest('/kelola/akun/', { method: 'POST', body });
    setForm(false);
    akun.reload();
    setInfo({ tone: 'success', text: `Akun admin "${hasil.username}" dibuat. Akun ini sudah bisa masuk ke panel admin.` });
  }

  return (
    <>
      <KepalaHalaman eyebrow="Keamanan" judul="Akses admin"
        aksi={superadmin && <button type="button" className="k-btn k-btn-primer" onClick={() => setForm(true)}><Icon name="user-plus" size={18} /> Tambah admin</button>}>
        Hanya akun staf yang dapat masuk ke panel ini. Akun yang dinonaktifkan atau dicabut aksesnya langsung keluar dari semua sesi.
      </KepalaHalaman>
      {info && <Notice tone={info.tone}>{info.text}</Notice>}
      {akun.error && <Notice tone="error">{akun.error}</Notice>}

      <div className="k-grid-2">
        <section className="k-card">
          <div className="k-akun-saya">
            <Avatar name={saya?.nama} size={64} />
            <div>
              <h2>{saya?.nama}</h2>
              <span className="k-muted">@{saya?.username}</span>
            </div>
            {saya && <Peran akun={saya} />}
          </div>
          <dl className="k-dl">
            <div><dt>Email</dt><dd>{saya?.email || <span className="kosong">Belum tersedia</span>}</dd></div>
            <div><dt>Login terakhir</dt><dd>{formatWaktu(saya?.last_login)}</dd></div>
            <div><dt>Terdaftar</dt><dd>{formatWaktu(saya?.date_joined)}</dd></div>
          </dl>
          <p className="k-muted k-catatan-kecil">Ganti kata sandi atau email melalui <a href={`${DJANGO_ADMIN_URL}password_change/`} target="_blank" rel="noreferrer">Django Admin ↗</a>.</p>
        </section>
        <section className="k-card">
          <h2>Hak akses</h2>
          <div className="k-hak">
            <div>
              <h3><span className="k-peran admin">Admin</span></h3>
              <ul><li>Membaca & menandai pesan masuk</li><li>Mengelola kepengurusan</li><li>Mengelola amal usaha</li><li>Melihat daftar akun</li></ul>
            </div>
            <div>
              <h3><span className="k-peran super"><Icon name="shield" size={13} />Superadmin</span></h3>
              <ul><li>Semua hak admin</li><li>Menambah akun admin</li><li>Menonaktifkan / mengaktifkan akun</li><li>Mencabut / memberi akses admin</li></ul>
            </div>
          </div>
        </section>
      </div>

      <section className="k-card k-tabel-kartu">
        <div className="k-card-head">
          <div><h2>Daftar akun</h2><span className="k-muted">{items.length} akun terdaftar</span></div>
          {!superadmin && <span className="k-muted">Hanya superadmin yang dapat mengubah akses.</span>}
        </div>
        <div className="k-tabel-wrap">
          <table className="k-tabel">
            <thead><tr><th>Akun</th><th>Peran</th><th>Status</th><th>Login terakhir</th>{superadmin && <th>Aksi</th>}</tr></thead>
            <tbody>
              {akun.loading && !items.length && <tr><td colSpan={5} className="k-kosong">Memuat daftar akun…</td></tr>}
              {items.map(a => {
                const bisaUbah = superadmin && a.id !== user?.id && !a.is_superuser;
                return (
                  <tr key={a.id}>
                    <td><div className="k-tabel-akun"><Avatar name={a.nama} size={36} /><div><b>{a.nama}{a.id === user?.id && ' (Anda)'}</b><small>@{a.username}</small></div></div></td>
                    <td><Peran akun={a} /></td>
                    <td><span className={`k-status ${a.is_active ? 'aktif' : 'nonaktif'}`}>{a.is_active ? 'Aktif' : 'Nonaktif'}</span></td>
                    <td className="k-muted">{a.last_login ? formatWaktu(a.last_login) : 'Belum pernah'}</td>
                    {superadmin && (
                      <td>
                        {bisaUbah ? (
                          <div className="k-aksi-akun">
                            <button type="button" className="k-btn k-btn-ghost" onClick={() => ubah(a, 'is_active', !a.is_active)}>{a.is_active ? 'Nonaktifkan' : 'Aktifkan'}</button>
                            <button type="button" className={`k-btn ${a.is_staff ? 'k-btn-bahaya' : 'k-btn-ghost'}`} onClick={() => ubah(a, 'is_staff', !a.is_staff)}>{a.is_staff ? 'Cabut akses' : 'Beri akses'}</button>
                          </div>
                        ) : <span className="k-muted">{a.id === user?.id ? 'Akun Anda' : 'Ubah di Django Admin'}</span>}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {form && <FormLaci judul="Tambah akun admin" fields={FIELDS_AKUN} onSimpan={tambah} onTutup={() => setForm(false)} />}
    </>
  );
}
