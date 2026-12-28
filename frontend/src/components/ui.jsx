import Icon from './Icon.jsx';

const PLACEHOLDER = /^\s*x{2,}\s*$/i;

/** Data dianggap belum tersedia bila kosong atau masih berisi isian sementara "Xxx". */
export const isKosong = value => value === null || value === undefined || String(value).trim() === '' || PLACEHOLDER.test(String(value));

/**
 * Tampilkan nilai apa adanya, atau keterangan "Belum tersedia" bila datanya belum diisi.
 * Isian "Xxx" tetap ditampilkan sebagai "Xxx" dengan gaya penanda.
 */
export function Isi({ value, fallback = 'Belum tersedia', children }) {
  if (isKosong(value)) {
    const teks = PLACEHOLDER.test(String(value ?? '')) ? String(value).trim() : fallback;
    return <span className="kosong">{teks}</span>;
  }
  return children ?? value;
}

export function inisial(nama) {
  if (isKosong(nama)) return '';
  // Gelar di belakang koma (", S.Pd.", ", SHI") dan singkatan bertitik di depan ("Drs.", "H.") tidak dipakai.
  const inti = nama.split(',')[0].trim() || nama.trim();
  const kata = inti.split(/\s+/).filter(w => /^[\p{L}]/u.test(w) && !w.endsWith('.'));
  return (kata.length ? kata : [inti]).slice(0, 2).map(w => w[0].toUpperCase()).join('');
}

export function Avatar({ src, name, size = 56 }) {
  const huruf = inisial(name);
  return (
    <span className="avatar" style={{ '--size': `${size}px` }}>
      {src ? <img src={src} alt="" loading="lazy" /> : huruf || <Icon name="user" />}
    </span>
  );
}

/** Banner judul halaman dengan gradasi samudra → zamrud dan motif sinar. */
export function PageHeader({ title, lead, children, className = '', beforeTitle }) {
  const kataJudul = typeof title === 'string' ? title.trim().split(/\s+/) : [];
  const batasJudul = Math.ceil(kataJudul.length / 2);
  const judulDuaWarna = kataJudul.length > 1
    ? <><span>{kataJudul.slice(0, batasJudul).join(' ')}</span>{' '}<span className="judul-aksen">{kataJudul.slice(batasJudul).join(' ')}</span></>
    : kataJudul.length === 1 ? <span className="judul-satu">{title}</span> : title;
  return (
    <section className={`banner${className ? ` ${className}` : ''}`}>
      <div className="banner-inner">
        {beforeTitle}
        <h1>{judulDuaWarna}</h1>
        {lead && <p className="banner-lead">{lead}</p>}
        {children && <div className="banner-extra">{children}</div>}
      </div>
    </section>
  );
}

export function SimplePage({ title, eyebrow, children }) {
  return <><PageHeader eyebrow={eyebrow} title={title} /><main className="page">{children}</main></>;
}

export function Notice({ tone = 'info', title, children }) {
  const icon = { error: 'alert', success: 'check-circle' }[tone] || 'info';
  return (
    <div className={`notice notice-${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon name={icon} />
      <div>{title && <b>{title}</b>}<p>{children}</p></div>
    </div>
  );
}

export function Status({ loading, error, empty = 'Belum ada data yang dipublikasikan.' }) {
  if (loading) return <p className="state">Memuat data…</p>;
  if (error) return <p className="state error">{error}</p>;
  return <p className="state">{empty}</p>;
}

/** Label + kontrol + pesan bantuan/galat. */
export function Field({ id, label, hint, error, className = '', children }) {
  return (
    <div className={`field${error ? ' has-error' : ''}${className ? ` ${className}` : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? <small className="field-error" id={`${id}-pesan`}>{error}</small> : hint ? <small id={`${id}-pesan`}>{hint}</small> : null}
    </div>
  );
}
