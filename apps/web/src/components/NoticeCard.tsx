import type { Entry } from '../domain/atlas';
import { AdvisoryCard } from './AdvisoryCard';
import { Score } from './Score';
export function NoticeCard({ entry }: { entry: Entry }) {
  return (
    <div
      className="detail reading"
      role="region"
      aria-label="Ficha seleccionada"
    >
      {entry.notices.map((n) => (
        <div className="advisory" key={n.source + n.product}>
          <small>
            {n.kind} · {n.family}
          </small>
          <h2 aria-live="polite">{n.id}</h2>
          <Score id={n.id} />
          <b>{n.product}</b>
          <h3>Alcance e impacto</h3>
          <p>{n.summary}</p>
          <div className="remedy">
            <h3>Qué hacer</h3>
            <p>{n.action}</p>
          </div>
          <h3>Versiones y correcciones</h3>
          <p>{n.fix}</p>
          <p className="credit">
            Resumen de RUBENS · {n.source} · {n.date}
          </p>
          <div className="sources">
            <a href={n.url} rel="noopener noreferrer" target="_blank">
              Aviso original ↗
            </a>
            <a
              href={'https://nvd.nist.gov/vuln/detail/' + n.id}
              rel="noopener noreferrer"
              target="_blank"
            >
              NVD ↗
            </a>
          </div>
        </div>
      ))}
      {entry.kev &&
        (entry.notices.length ? (
          <details>
            <summary>También en CISA KEV</summary>
            <AdvisoryCard row={entry.kev} />
          </details>
        ) : (
          <AdvisoryCard row={entry.kev} />
        ))}
      <h3>Relaciones</h3>
      {entry.branches.map((b) => (
        <p key={b.area + b.family + b.product}>
          <b>
            {b.area} · {b.family}
          </b>
          <br />
          {b.reason}
        </p>
      ))}
    </div>
  );
}
