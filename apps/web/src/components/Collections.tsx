import { collections, update } from '../domain/collections';
import { search, type Entry, type Area } from '../domain/atlas';
export function Collections({
  consoleQuery,
  entries,
  open,
}: {
  entries: Entry[];
  consoleQuery: boolean;
  open: (a: Area, f: string) => void;
}) {
  return (
    <details className="collections" open={consoleQuery}>
      <summary>Colecciones · Consolas, banca, servicios de red</summary>
      <p>
        Recuentos del catálogo completo. Elegir una colección restablece los
        filtros. Una CVE puede figurar en varias familias.
      </p>
      {collections.map((c) => (
        <div key={c.title}>
          <h3>{c.title}</h3>
          {c.families.map((f) => {
            const n = search(entries, '', c.area, f).length;
            return n ? (
              <button key={f} onClick={() => open(c.area, f)}>
                {f} · {n} CVE
              </button>
            ) : (
              <span key={f}>{f} · sin CVE verificada</span>
            );
          })}
        </div>
      ))}
      <h3>Aviso de seguridad · Nintendo Switch</h3>
      <p>
        Nintendo advierte de una posible exposición de información por
        proximidad el 10/09/2026. Recomienda instalar la última actualización
        del sistema. Identificador y versiones concretas pendientes de
        verificar. Este aviso no suma una CVE.{' '}
        <a
          href="https://www.nintendo.com/security-advisories/en/index.html"
          target="_blank"
          rel="noopener noreferrer"
        >
          Avisos de Nintendo ↗
        </a>
      </p>
      <p>
        <a
          href="https://www.playstation.com/en-gb/legal/compliance/productsecuritydisclosures/"
          target="_blank"
          rel="noopener noreferrer"
        >
          PlayStation · periodos de soporte ↗
        </a>
        . La declaración de soporte no confirma una vulnerabilidad. Xbox sigue
        pendiente de un aviso verificado.
      </p>
      <h3>Actualizaciones generales sin CVE atribuida</h3>
      <p>
        {update.platform} · {update.name} {update.version} · {update.date}.
        Nintendo indica mejoras generales de juego. Sin confirmación de
        seguridad en estas notas.{' '}
        <a href={update.url} target="_blank" rel="noopener noreferrer">
          Notas de Nintendo ↗
        </a>
      </p>
      <p>
        PlayStation 5 ·{' '}
        <a
          href="https://www.playstation.com/en-gb/support/hardware/ps5/system-software/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Guía oficial de actualización del sistema ↗
        </a>
        . Sin asignar una vulnerabilidad.
      </p>
    </details>
  );
}
