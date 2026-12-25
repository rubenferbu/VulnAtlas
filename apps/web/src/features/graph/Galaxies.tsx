import { areas, type Area, type Entry } from '../../domain/atlas';
import { level } from '../../domain/severity';
import { useState, useEffect } from 'react';
declare const KEV_DETAILS: {
  dateReleased: string;
  fetchedAt?: string;
  count?: number;
};
const point = (a: number, r: number) =>
  [Math.cos(a) * r, Math.sin(a) * r].join(' ');
const arc = (a: number, b: number, r: number) =>
  'M' +
  point(a, r) +
  ' A' +
  r +
  ' ' +
  r +
  ' 0 ' +
  Number(b - a > Math.PI) +
  ' 1 ' +
  point(b, r);
function layout(results: Entry[], catalog: Entry[]) {
  const groups = areas.map((area) => {
    const rows = results
      .flatMap((e) => {
        const branch = e.branches.find((b) => b.area === area);
        return branch ? [{ family: branch.family, id: e.id }] : [];
      })
      .sort((a, b) => a.family.localeCompare(b.family));
    return {
      area,
      rows,
      weight:
        Math.sqrt(
          catalog.filter((e) => e.branches.some((b) => b.area === area)).length,
        ) + (catalog.length > 500 ? 9 : 2),
    };
  });
  const sum = groups.reduce((s, g) => s + g.weight, 0);
  let angle = -1.83;
  const links = new Map<string, number[]>();
  const sectors = groups.map(({ area, rows, weight }) => {
    const start = angle,
      end = start + ((Math.PI * 2 - 0.35) * weight) / sum;
    angle = end + 0.07;
    const step = (end - start) / Math.max(1, rows.length);
    const groups = new Map<string, { first: number; count: number }>();
    rows.forEach(({ family }, i) => {
      const item = groups.get(family) ?? { first: i, count: 0 };
      item.count++;
      groups.set(family, item);
    });
    const families = [...groups].map(([f, { first, count }]) => {
      return {
        name: f,
        a: start + first * step,
        b: start + (first + count) * step,
      };
    });
    const bounds = new Map(families.map((f) => [f.name, f]));
    const leaves = rows.map(({ family, id }, i) => {
      const { a, b } = bounds.get(family)!;
      const tip = start + step * (i + 0.5),
        hub = (a + b) / 2,
        root = hub * 0.67 + tip * 0.33;
      links.set(id, [...(links.get(id) ?? []), root]);
      return { tip, root, hub, id, family };
    });
    return { area, start, end, mid: (start + end) / 2, leaves, families };
  });
  return { sectors, links };
}
export function Galaxies({
  catalog,
  results,
  open,
}: {
  catalog: Entry[];
  results: Entry[];
  open: (a: Area) => void;
}) {
  const [small, setSmall] = useState(innerWidth < 700);
  useEffect(() => {
    const resize = () => setSmall(innerWidth < 700);
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);
  const { sectors, links } = layout(results, catalog);
  return (
    <>
      <div className="mapTitle">
        <h1>VulnAtlas</h1>
        <span aria-live="polite">
          {results.length} CVE únicas ·{' '}
          {Array.from(links.values()).filter((l) => l.length > 1).length}{' '}
          compartidas
        </span>
        <div className="fresh">
          CISA KEV · {KEV_DETAILS.dateReleased.slice(0, 10)} ·{' '}
          {KEV_DETAILS.count ?? 240} avisos
          <br />{' '}
          {KEV_DETAILS.fetchedAt
            ? 'Sincronizado ' + KEV_DETAILS.fetchedAt.slice(0, 10)
            : 'Selección histórica'}{' '}
          · Revisión parcial
        </div>
      </div>
      <svg
        className="sky"
        role="group"
        aria-label="Explorar por ámbito"
        viewBox={small ? '-340 -350 680 700' : '-475 -305 950 610'}
      >
        {Array.from(links, ([id, points]) =>
          points.flatMap((a, i) =>
            points
              .slice(i + 1)
              .map((b) => (
                <path
                  className="thread"
                  key={id + a + b}
                  d={
                    'M' +
                    point(a, 129) +
                    ' C' +
                    point(a, 42) +
                    ' ' +
                    point(b, 42) +
                    ' ' +
                    point(b, 129)
                  }
                />
              )),
          ),
        )}
        {sectors.map(({ area, start, end, mid, leaves, families }, index) => {
          const x = small
              ? [0, 240, 240, -90, -240][index]
              : Math.cos(mid) * 380 - (area === 'Software' ? 46 : 0),
            y = small
              ? [-305, -249, 251, 305, -251][index]
              : Math.sin(mid) * 279;
          return (
            <g
              key={area}
              className={'sector s' + index}
              onClick={() => open(area)}
            >
              <path d={arc(start, end, 249)} strokeWidth="3" />
              <path
                d={arc(start, end, 190)}
                strokeWidth="117"
                stroke="transparent"
              />
              {families.map(({ name, a, b }) => (
                <path
                  key={name}
                  d={arc(a + 0.001, b - 0.001, 129)}
                  strokeWidth="5"
                >
                  <title>{name}</title>
                </path>
              ))}
              <path
                opacity=".58"
                strokeWidth={Math.min(
                  1.1,
                  ((end - start) * 170) / Math.max(leaves.length, 1),
                )}
                d={leaves
                  .map(
                    ({ tip, root, hub }) =>
                      'M' +
                      point(root, 133) +
                      ' Q' +
                      point(hub, 165) +
                      ' ' +
                      point(tip, 195) +
                      ' L' +
                      point(tip, 230),
                  )
                  .join(' ')}
              />
              {[0, 1, 2, 3, 4, 5].map((t) => (
                <path
                  key={t}
                  className={'t' + t}
                  strokeWidth={Math.min(
                    2.1,
                    ((end - start) * 220) / Math.max(leaves.length, 1),
                  )}
                  d={leaves
                    .filter((l) => level(l.id) === t)
                    .map(
                      ({ tip }) =>
                        'M' + point(tip, 234) + ' L' + point(tip, 242),
                    )
                    .join(' ')}
                />
              ))}
              <path
                opacity=".75"
                d={'M' + point(mid, 251) + ' L' + x + ' ' + y}
              />
              <g
                role="button"
                aria-label={'Explorar ' + area}
                tabIndex={0}
                transform={'translate(' + x + ' ' + y + ')'}
                onKeyDown={(e) => {
                  if (['Enter', ' '].includes(e.key)) {
                    e.preventDefault();
                    open(area);
                  }
                }}
              >
                <rect
                  x={small ? -91 : -71}
                  y={small ? -37 : -25}
                  width={small ? 182 : 142}
                  height={small ? 74 : 50}
                  rx="8"
                />
                <text y="-3">{area}</text>
                <text className="amount" y={small ? 25 : 17}>
                  {leaves.length} CVE
                </text>
              </g>
            </g>
          );
        })}
      </svg>
      <div className="guide">
        Severidad CVSS · Selecciona un ámbito · Cada marca representa una CVE en
        ese ámbito. Las curvas unen coincidencias.
      </div>
    </>
  );
}
