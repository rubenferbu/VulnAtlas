import { scores, level, tiers } from '../domain/severity';
export function Score({ id }: { id: string }) {
  const r = scores[id];
  return r ? (
    <div className="rating">
      <b>
        CVSS {r.version} · {r.score.toFixed(1)} · {tiers[level(id)]}
      </b>
      <br />
      NVD · {r.source} · {r.asOf}
      <br />
      <code>{r.vector}</code>
      <span>
        <br />
        CVSS es propiedad de FIRST.Org, Inc. y se usa con su permiso.
      </span>
      <br />
      Severidad técnica. El riesgo depende del contexto.
    </div>
  ) : (
    <p>CVSS · Sin valoración</p>
  );
}
