import { Link, useOutletContext } from 'react-router-dom';
import { DJANGO_ADMIN_URL } from '../../lib/api.js';
import { useAuth } from '../../lib/auth.jsx';
import Icon from '../../components/Icon.jsx';
import { Notice } from '../../components/ui.jsx';
import { KepalaHalaman } from './crud.jsx';
import { waktuRelatif } from './format.js';

function Stat({ to, href, icon, label, value, note, sorot }) {
  const isi = (
    <>
      <span className="k-stat-ikon"><Icon name={icon} /></span>
      <b>{value ?? '–'}</b>
      <span>{label}</span>
      {note && <small>{note}</small>}
    </>
  );
  const kelas = `k-stat${sorot ? ' sorot' : ''}`;
  return href ? <a className={kelas} href={href} target="_blank" rel="noreferrer">{isi}</a> : <Link className={kelas} to={to}>{isi}</Link>;
}

function Cek({ ok, judul, detail, aksi }) {
  return (
    <li className={ok ? 'ok' : 'belum'}>
      <span className="k-cek-ikon"><Icon name={ok ? 'check' : 'alert'} size={16} /></span>
      <div><b>{judul}</b><span>{detail}</span></div>
      {aksi}
    </li>
  );
}

const KONTEN_LAIN = [['profil', 'Profil organisasi'], ['berita', 'Berita'], ['layanan', 'Layanan'], ['agenda', 'Agenda'], ['tautanterkait', 'Tautan terkait']];

export default function Ringkasan() {
  const { user } = useAuth();
  const { ringkasan } = useOutletContext();
  const r = ringkasan.data;
  const sapaan = user?.first_name || user?.nama || 'Admin';

  return (
    <>
      <KepalaHalaman eyebrow="Ringkasan" judul={`Assalamu’alaikum, ${sapaan}`}
        aksi={<button type="button" className="k-btn k-btn-ghost" onClick={ringkasan.reload} disabled={ringkasan.loading}><Icon name="refresh" size={16} /> Muat ulang</button>}>
        Keadaan data website saat ini. Bagian yang belum lengkap tampil sebagai “Belum tersedia” atau “Xxx” di situs.
      </KepalaHalaman>
      {ringkasan.error && <Notice tone="error">{ringkasan.error}</Notice>}

      <div className="k-stats">
        <Stat sorot to="/kelola/pesan" icon="inbox" label="Pesan belum dibaca" value={r?.pesan.belum_dibaca} note={r && `${r.pesan.total} pesan seluruhnya`} />
        <Stat to="/kelola/pengurus" icon="sitemap" label="Pengurus terdata" value={r?.pengurus.total} note={r && (r.pengurus.belum_bernama ? `${r.pengurus.belum_bernama} belum bernama` : r.pengurus.total ? 'Semua sudah bernama' : 'Situs menampilkan kerangka')} />
        <Stat to="/kelola/amal-usaha" icon="building" label="Unit amal usaha" value={r?.amal_usaha.total} note={r && (r.amal_usaha.belum_lengkap ? `${r.amal_usaha.belum_lengkap} belum lengkap` : r.amal_usaha.total ? 'Data lengkap' : 'Situs menampilkan kerangka')} />
        <Stat href={`${DJANGO_ADMIN_URL}content/berita/`} icon="news" label="Berita terbit" value={r?.berita.terbit} note={r && `${r.berita.draf} draf`} />
      </div>

      <div className="k-grid-2">
        <section className="k-card">
          <h2>Kelengkapan data</h2>
          {!r ? <p className="k-muted">{ringkasan.loading ? 'Memuat…' : 'Data belum dapat dimuat.'}</p> : (
            <ul className="k-cek">
              <Cek ok={r.profil.belum_diisi.length === 0} judul="Profil & kontak resmi"
                detail={r.profil.belum_diisi.length ? `Belum diisi: ${r.profil.belum_diisi.join(', ')}.` : 'Lengkap.'}
                aksi={<a href={`${DJANGO_ADMIN_URL}content/profil/`} target="_blank" rel="noreferrer">Lengkapi ↗</a>} />
              <Cek ok={r.pengurus.total > 0 && r.pengurus.belum_bernama === 0} judul="Kepengurusan"
                detail={!r.pengurus.total ? 'Belum ada data. Halaman Kepengurusan menampilkan kerangka “Xxx”.' : r.pengurus.belum_bernama ? `${r.pengurus.belum_bernama} dari ${r.pengurus.total} pengurus masih “Xxx”/kosong.` : 'Semua pengurus sudah bernama.'}
                aksi={<Link to="/kelola/pengurus">Kelola</Link>} />
              <Cek ok={r.amal_usaha.total > 0 && r.amal_usaha.belum_lengkap === 0} judul="Amal usaha"
                detail={!r.amal_usaha.total ? 'Belum ada unit. Halaman Amal Usaha menampilkan kerangka “Xxx”.' : r.amal_usaha.belum_lengkap ? `${r.amal_usaha.belum_lengkap} unit belum punya nama, alamat, atau kontak.` : 'Semua unit lengkap.'}
                aksi={<Link to="/kelola/amal-usaha">Kelola</Link>} />
              <Cek ok={r.pesan.belum_dibaca === 0} judul="Pesan masuk"
                detail={r.pesan.belum_dibaca ? `${r.pesan.belum_dibaca} pesan menunggu dibaca.` : 'Tidak ada pesan yang menunggu.'}
                aksi={<Link to="/kelola/pesan">Buka</Link>} />
            </ul>
          )}
        </section>

        <div className="k-tumpuk">
          <section className="k-card">
            <div className="k-card-head"><h2>Pesan terbaru</h2><Link to="/kelola/pesan">Lihat semua →</Link></div>
            {r?.pesan_terbaru?.length ? (
              <ul className="k-pesan-mini">
                {r.pesan_terbaru.map(p => (
                  <li key={p.id} className={p.sudah_dibaca ? '' : 'baru'}>
                    <Link to={`/kelola/pesan?id=${p.id}`}><b>{p.subjek}</b><span>{p.nama} · {waktuRelatif(p.waktu_kirim)}</span></Link>
                  </li>
                ))}
              </ul>
            ) : <p className="k-muted">Belum ada pesan masuk.</p>}
          </section>
          <section className="k-card">
            <h2>Konten lainnya</h2>
            <p className="k-muted">Dikelola melalui Django Admin (masuk dengan akun yang sama).</p>
            <div className="k-tautan">
              {KONTEN_LAIN.map(([model, label]) => <a key={model} href={`${DJANGO_ADMIN_URL}content/${model}/`} target="_blank" rel="noreferrer">{label} <Icon name="external" size={14} /></a>)}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
