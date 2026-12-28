import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';
import Icon, { SunMark } from '../components/Icon.jsx';
import { Field, Notice } from '../components/ui.jsx';
import '../kelola.css';

function pesanGagal(error) {
  if (error.status === 401) return 'Nama pengguna atau kata sandi salah.';
  if (error.status === 429) return 'Terlalu banyak percobaan masuk. Tunggu satu menit, lalu coba lagi.';
  return error.message; // 403: akun bukan staf, atau server tidak dapat dihubungi
}

export default function Masuk({ profile }) {
  const { status, login, notice } = useAuth();
  const location = useLocation();
  const [nilai, setNilai] = useState({ username: '', password: '' });
  const [lihat, setLihat] = useState(false);
  const [proses, setProses] = useState(false);
  const [galat, setGalat] = useState('');

  if (status === 'authenticated') return <Navigate to={location.state?.from || '/kelola'} replace />;

  const ubah = e => setNilai(current => ({ ...current, [e.target.name]: e.target.value }));
  async function kirim(e) {
    e.preventDefault();
    if (!nilai.username.trim() || !nilai.password) { setGalat('Isi nama pengguna dan kata sandi.'); return; }
    setProses(true);
    setGalat('');
    try {
      await login(nilai.username.trim(), nilai.password); // berhasil → otomatis diarahkan ke dasbor
    } catch (error) {
      setGalat(pesanGagal(error));
      setProses(false);
    }
  }

  return (
    <div className="masuk">
      <section className="masuk-panel">
        <Link className="masuk-brand" to="/">
          <SunMark size={42} />
          <span><b>{profile?.nama_singkat || profile?.nama || 'Website PRM/AUM'}</b><small>Panel admin</small></span>
        </Link>
        <div className="masuk-copy">
          <span className="eyebrow light">Khusus pengurus</span>
          <h1>Kelola informasi organisasi dari satu tempat.</h1>
          <ul>
            <li><Icon name="inbox" /> Baca dan tindak lanjuti pesan masuk</li>
            <li><Icon name="news" /> Tulis dan terbitkan berita</li>
            <li><Icon name="sitemap" /> Perbarui susunan kepengurusan</li>
            <li><Icon name="building" /> Lengkapi data amal usaha</li>
            <li><Icon name="shield" /> Atur akun yang boleh mengakses panel</li>
          </ul>
        </div>
        <Link className="masuk-kembali" to="/"><Icon name="arrow-left" size={16} /> Kembali ke situs</Link>
      </section>

      <section className="masuk-form-wrap">
        <form className="masuk-form" onSubmit={kirim} noValidate>
          <span className="masuk-kunci"><Icon name="lock" size={22} /></span>
          <div>
            <h2>Masuk admin</h2>
            <p>Gunakan akun staf yang terdaftar di Django.</p>
          </div>
          {galat ? <Notice tone="error">{galat}</Notice> : notice && <Notice tone={notice.tone}>{notice.text}</Notice>}
          <Field id="masuk-username" label="Nama pengguna">
            <input id="masuk-username" name="username" value={nilai.username} onChange={ubah} autoComplete="username" autoCapitalize="none" spellCheck={false} autoFocus />
          </Field>
          <Field id="masuk-password" label="Kata sandi">
            <div className="input-sandi">
              <input id="masuk-password" name="password" type={lihat ? 'text' : 'password'} value={nilai.password} onChange={ubah} autoComplete="current-password" />
              <button type="button" onClick={() => setLihat(value => !value)} aria-label={lihat ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} aria-pressed={lihat}>
                <Icon name={lihat ? 'eye-off' : 'eye'} size={18} />
              </button>
            </div>
          </Field>
          <button className="button button-green button-block" disabled={proses || status === 'checking'}>
            {proses ? <><span className="spinner" aria-hidden="true" /> Memeriksa…</> : <>Masuk <Icon name="arrow-right" size={18} /></>}
          </button>
          <p className="masuk-catatan">Belum punya akun? Minta superadmin menambahkannya lewat menu <b>Akses admin</b>, atau buat superadmin pertama dengan <code>python manage.py createsuperuser</code>.</p>
        </form>
      </section>
    </div>
  );
}
