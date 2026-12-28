const relatif = new Intl.RelativeTimeFormat('id', { numeric: 'auto' });
const SATUAN = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];

export function formatWaktu(iso) {
  return iso ? new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '—';
}

/** Waktu WIB dalam format nilai <input type="datetime-local">; server membacanya sebagai Asia/Jakarta. */
export function untukInputWaktu(waktu) {
  return new Date(waktu).toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' }).slice(0, 16).replace(' ', 'T');
}

/** "5 menit yang lalu", "kemarin", dst. */
export function waktuRelatif(iso) {
  if (!iso) return '—';
  const detik = (new Date(iso).getTime() - Date.now()) / 1000;
  for (const [unit, panjang] of SATUAN) if (Math.abs(detik) >= panjang) return relatif.format(Math.round(detik / panjang), unit);
  return 'baru saja';
}
