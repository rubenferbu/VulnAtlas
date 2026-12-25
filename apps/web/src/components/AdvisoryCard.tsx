import type { RecordKEV } from '../domain/catalog';
import { advisory, links, type Original } from '../domain/advisory';
declare const KEV_DETAILS: {
  catalogVersion: string;
  entries: Record<string, Original>;
};
import { Score } from './Score';
export function AdvisoryCard({ row }: { row: RecordKEV }) {
  const original = KEV_DETAILS.entries[row.id];
  const info = advisory(row, original);
  return (
    <div className="advisory">
      <small>CISA KEV · {row.vendor}</small>
      <h2 aria-live="polite">{row.id}</h2>
      <Score id={row.id} />
      <div className="stamp">Explotación conocida · {row.cwe}</div>
      {(original?.cwes?.length ?? 0) > 1 && (
        <p>Clasificaciones CISA · {original?.cwes?.join(', ')}</p>
      )}
      <h3>Qué es</h3>
      <p>{info.summary}</p>
      <h3>Alcance e impacto</h3>
      <p>{info.scope}</p>
      <div className="remedy">
        <h3>Medida de CISA</h3>
        <p>{info.action}</p>
      </div>
      <h3>Versión corregida</h3>
      <p>{info.fix}</p>
      <p className="credit">
        {info.scope.includes('sin traducción')
          ? 'Resumen automático por categoría, sin revisión individual.'
          : 'Síntesis en español de RUBENS.'}{' '}
        Medida traducida solo cuando hay correspondencia con CISA. Original de
        CISA · No es una traducción oficial. Inclusión en KEV{' '}
        <time>{row.date}</time> · Catálogo {KEV_DETAILS.catalogVersion}
      </p>
      <details>
        <summary>Original de CISA en inglés</summary>
        <p lang="en">
          {original?.shortDescription || 'Description unavailable.'}
        </p>
        <p lang="en">{original?.requiredAction || 'Action unavailable.'}</p>
      </details>
      <div className="sources">
        {links(row.id).map(([name, url]) => (
          <a key={name} href={url} target="_blank" rel="noopener noreferrer">
            {name} ↗
          </a>
        ))}
      </div>
    </div>
  );
}
