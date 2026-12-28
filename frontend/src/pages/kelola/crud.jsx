import { useEffect, useRef, useState } from 'react';
import { fieldErrors, rows } from '../../lib/api.js';
import { useAuth, useAuthApi } from '../../lib/auth.jsx';
import Icon from '../../components/Icon.jsx';
import { Field, Notice } from '../../components/ui.jsx';

const MAKS_FOTO = 2 * 1024 * 1024; // sama dengan batas di server

/** Daftar data + aksi simpan/hapus untuk satu endpoint panel admin, mis. '/kelola/pengurus/'. */
export function useKelola(endpoint) {
  const { authRequest } = useAuth();
  const daftar = useAuthApi(endpoint);
  const { reload } = daftar;
  const simpan = async (id, body) => {
    const hasil = await authRequest(id ? `${endpoint}${id}/` : endpoint, { method: id ? 'PATCH' : 'POST', body });
    reload();
    return hasil;
  };
  const hapus = async id => {
    await authRequest(`${endpoint}${id}/`, { method: 'DELETE' });
    reload();
  };
  return { ...daftar, items: rows(daftar.data), simpan, hapus };
}

function nilaiAwal(fields, awal, bawaan) {
  return Object.fromEntries(fields.filter(f => f.type !== 'image').map(f => {
    const nilai = awal?.[f.name] ?? bawaan?.[f.name] ?? f.default ?? '';
    return [f.name, nilai === null ? '' : String(nilai)];
  }));
}

function PratinjauFoto({ file, url }) {
  // Object URL hanya untuk file yang baru dipilih; tanpa file, langsung pakai url foto lama (tanpa frame basi).
  const [pratinjau, setPratinjau] = useState(null);
  useEffect(() => {
    if (!file) return undefined;
    const objectUrl = URL.createObjectURL(file);
    setPratinjau({ file, src: objectUrl });
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);
  const src = file ? (pratinjau?.file === file ? pratinjau.src : '') : url;
  return <span className="foto-pratinjau">{src ? <img src={src} alt="Pratinjau foto" /> : <Icon name="image" size={28} />}</span>;
}

function Kontrol({ f, id, nilai, onChange, galat }) {
  const umum = { id, name: f.name, value: nilai, onChange, 'aria-invalid': Boolean(galat), 'aria-describedby': galat || f.hint ? `${id}-pesan` : undefined };
  if (f.type === 'select') return <select {...umum}>{f.options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>;
  if (f.type === 'textarea') return <textarea rows={f.rows || 3} maxLength={f.maxLength} {...umum} />;
  return (
    <>
      <input type={f.type || 'text'} maxLength={f.maxLength} min={f.min} max={f.max} placeholder={f.placeholder} autoComplete={f.autoComplete || 'off'}
        list={f.list?.length ? `${id}-saran` : undefined} {...umum} />
      {f.list?.length > 0 && <datalist id={`${id}-saran`}>{f.list.map(item => <option key={item} value={item} />)}</datalist>}
    </>
  );
}

/**
 * Formulir tambah/ubah di panel samping.
 * fields: [{ name, label, type: text|email|url|tel|number|password|textarea|select|image, options, list, hint, default, wide, show(nilai) }]
 */
export function FormLaci({ judul, fields, awal, bawaan, onSimpan, onTutup }) {
  const [nilai, setNilai] = useState(() => nilaiAwal(fields, awal, bawaan));
  const [foto, setFoto] = useState(null);
  const [hapusFoto, setHapusFoto] = useState(false);
  const [galat, setGalat] = useState({});
  const [pesan, setPesan] = useState('');
  const [proses, setProses] = useState(false);
  const formRef = useRef(null);
  const fileRef = useRef(null);
  const tutupRef = useRef(onTutup);
  useEffect(() => { tutupRef.current = onTutup; });

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') tutupRef.current(); };
    document.addEventListener('keydown', onKey);
    document.body.classList.add('laci-terbuka');
    formRef.current?.querySelector('input:not([type=file]), select, textarea')?.focus();
    return () => { document.removeEventListener('keydown', onKey); document.body.classList.remove('laci-terbuka'); };
  }, []);

  const terlihat = fields.filter(f => !f.show || f.show(nilai));
  const ubah = e => {
    const { name, value } = e.target;
    setNilai(current => ({ ...current, [name]: value }));
    if (galat[name]) setGalat(current => ({ ...current, [name]: undefined }));
  };

  function pilihFoto(kolom, input) {
    const file = input.files?.[0] || null;
    const terlaluBesar = file && file.size > MAKS_FOTO;
    if (terlaluBesar) input.value = '';
    setFoto(terlaluBesar ? null : file);
    setHapusFoto(false);
    setGalat(current => ({ ...current, [kolom]: terlaluBesar ? `Ukuran foto ${(file.size / 1048576).toFixed(1)} MB. Maksimal 2 MB, kompres dulu.` : undefined }));
  }

  async function kirim(e) {
    e.preventDefault();
    const body = new FormData();
    for (const f of fields) {
      if (f.type === 'image') {
        if (foto) body.append(f.name, foto);
        else if (hapusFoto) body.append('hapus_foto', 'true');
        continue;
      }
      const tampil = !f.show || f.show(nilai);
      const isi = tampil ? nilai[f.name] : '';
      body.append(f.name, isi === '' && f.default !== undefined ? f.default : isi);
    }
    setProses(true);
    setGalat({});
    setPesan('');
    try {
      await onSimpan(body); // induk menutup laci bila berhasil
    } catch (error) {
      const perKolom = fieldErrors(error);
      setGalat(perKolom);
      setPesan(Object.keys(perKolom).length ? 'Periksa kembali isian yang ditandai.' : error.message);
      setProses(false);
    }
  }

  return (
    <div className="laci-latar" onMouseDown={e => { if (e.target === e.currentTarget) onTutup(); }}>
      <form ref={formRef} className="laci" onSubmit={kirim} noValidate role="dialog" aria-modal="true" aria-labelledby="laci-judul">
        <header className="laci-head">
          <h2 id="laci-judul">{judul}</h2>
          <button type="button" className="ikon-btn" onClick={onTutup} aria-label="Tutup formulir"><Icon name="x" /></button>
        </header>
        <div className="laci-isi">
          {pesan && <Notice tone="error">{pesan}</Notice>}
          <div className="laci-grid">
            {terlihat.map(f => {
              const id = `f-${f.name}`;
              if (f.type === 'image') {
                const fotoLama = awal?.[f.name];
                const keterangan = foto ? foto.name : hapusFoto ? 'Foto akan dihapus saat disimpan.' : fotoLama ? 'Foto saat ini terpasang.' : 'Belum ada foto.';
                const urungkan = () => { setFoto(null); if (fileRef.current) fileRef.current.value = ''; };
                return (
                  <Field key={f.name} id={id} label={f.label} error={galat[f.name]} hint={f.hint || 'Format JPG/PNG/WebP, maksimal 2 MB.'} className="lebar">
                    <div className="foto-field">
                      <PratinjauFoto file={foto} url={hapusFoto ? '' : fotoLama} />
                      <div className="foto-kontrol">
                        <div className="foto-tombol">
                          <label className="k-btn k-btn-ghost k-btn-kecil foto-pilih">
                            <Icon name="image" size={17} /> {foto || fotoLama ? 'Ganti foto' : 'Pilih foto'}
                            <input ref={fileRef} id={id} type="file" accept="image/*" onChange={e => pilihFoto(f.name, e.target)} aria-describedby={`${id}-pesan`} />
                          </label>
                          {foto && <button type="button" className="foto-urung" onClick={urungkan}>Batalkan pilihan</button>}
                        </div>
                        <span className="foto-nama" title={foto?.name}>{keterangan}</span>
                        {fotoLama && !foto && (
                          <label className="cek"><input type="checkbox" checked={hapusFoto} onChange={e => setHapusFoto(e.target.checked)} /> Hapus foto saat ini</label>
                        )}
                      </div>
                    </div>
                  </Field>
                );
              }
              return (
                <Field key={f.name} id={id} label={f.label} hint={f.hint} error={galat[f.name]} className={f.wide ? 'lebar' : ''}>
                  <Kontrol f={f} id={id} nilai={nilai[f.name] ?? ''} onChange={ubah} galat={galat[f.name]} />
                </Field>
              );
            })}
          </div>
        </div>
        <footer className="laci-aksi">
          <button type="button" className="k-btn k-btn-ghost" onClick={onTutup}>Batal</button>
          <button className="k-btn k-btn-primer" disabled={proses}>
            {proses ? <><span className="spinner" aria-hidden="true" /> Menyimpan…</> : <><Icon name="check" size={18} /> Simpan</>}
          </button>
        </footer>
      </form>
    </div>
  );
}

/** Judul halaman panel admin. */
export function KepalaHalaman({ eyebrow, judul, children, aksi }) {
  return (
    <header className="k-head">
      <div><span className="k-eyebrow">{eyebrow}</span><h1>{judul}</h1>{children && <p>{children}</p>}</div>
      {aksi && <div className="k-head-aksi">{aksi}</div>}
    </header>
  );
}
