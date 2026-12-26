import { rows, useApi } from '../lib/api.js';
import Icon from '../components/Icon.jsx';
import { SimplePage, Status } from '../components/ui.jsx';

function labelBerkas(item) {
  if (!item.file) return 'TAUTAN';
  const sumber = item.file;
  const nama = sumber.split(/[?#]/, 1)[0];
  const ekstensi = nama.split('.').pop();
  return ekstensi && ekstensi !== nama ? ekstensi.toUpperCase() : 'BERKAS';
}

export default function Unduhan() {
  const result = useApi('/unduhan/');
  const items = rows(result.data);
  return (
    <SimplePage title="Unduhan" eyebrow="DOKUMEN & BERKAS">
      {result.loading || result.error ? <Status loading={result.loading} error={result.error} /> : items.length ? (
        <div className="download-list">
          {items.map(item => {
            const href = item.file || item.url;
            return (
              <article className="download-item" key={item.id}>
                <span className="download-icon"><Icon name="news" size={22} /></span>
                <div className="download-copy">
                  <h2>{item.nama}</h2>
                  <p>{item.keterangan || 'Dokumen resmi untuk diunduh.'}</p>
                  <small>{labelBerkas(item)}</small>
                </div>
                {href && <a className="button button-green" href={href} target="_blank" rel="noreferrer" aria-label={`Unduh ${item.nama}`}><Icon name="external" size={17} />Unduh</a>}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="download-empty"><span><Icon name="news" size={28} /></span><h2>Belum ada dokumen</h2><p>Dokumen yang tersedia akan muncul di sini.</p></div>
      )}
    </SimplePage>
  );
}
