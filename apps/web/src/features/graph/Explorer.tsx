import { useState } from 'react';
import {
  areas,
  search,
  unique,
  type Entry,
  type Area,
} from '../../domain/atlas';
import { Collections } from '../../components/Collections';
import { NoticeCard } from '../../components/NoticeCard';
import { BranchNetwork } from './BranchNetwork';
import { Galaxies } from './Galaxies';
declare const KEV_DETAILS: { entries: Record<string, { cwes?: string[] }> };
import { tiers, level, ranges } from '../../domain/severity';
const hints = {
  Código:
    'Lenguajes y componentes. La vulnerabilidad pertenece a la implementación o dependencia indicada.',
  Hardware:
    'CPU, microarquitectura y dispositivos. El firmware es software integrado en un equipo.',
  Sistemas: 'Sistemas operativos y núcleos identificados en KEV.',
  Software: 'Aplicaciones, bibliotecas, servicios y avisos multiproducto.',
  Redes: 'Infraestructura de red, servicios y equipos de comunicación.',
};
export function Explorer({ entries }: { entries: Entry[] }) {
  const [area, setArea] = useState<Area>(),
    [family, setFamily] = useState(''),
    [product, setProduct] = useState(''),
    [query, setQuery] = useState(''),
    [id, setId] = useState(''),
    [limit, setLimit] = useState(6),
    [vendor, setVendor] = useState(''),
    [kev, setKev] = useState(false),
    [flat, setFlat] = useState(false);
  const [severity, setSeverity] = useState('');
  const base = entries.filter(
    (e) => !kev || (e.kev && (!vendor || e.kev.vendor === vendor)),
  );
  const cwe = query.trim().toUpperCase();
  const matching = /^CWE-\d+$/.test(cwe)
    ? base.filter(
        (e) =>
          (KEV_DETAILS.entries[e.id]?.cwes ?? [e.kev?.cwe]).includes(cwe) ||
          e.notices.some((n) => n.kind.split(' ').includes(cwe)),
      )
    : search(base, query);
  const all = matching.filter(
      (e) => !severity || tiers[level(e.id)] === severity,
    ),
    filtered = search(all, '', area, family, product);
  const active = filtered.find((e) => e.id === id);
  function navigate(a?: Area, f = '', p = '') {
    setArea(a);
    if (!a) setList(false);
    if (a)
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLElement>('.network button,.tree button')
          ?.focus({ preventScroll: true }),
      );
    setFamily(f);
    setProduct(p);
    setId('');
    setLimit(6);
    setFlat(false);
  }
  const groups = new Map<string, Entry[]>();
  if (area && !product && !query.trim() && !flat)
    for (const entry of filtered) {
      const names = unique(
        entry.branches
          .filter((b) => b.area === area && (!family || b.family === family))
          .map((b) => (family ? b.product : b.family)),
      );
      for (const name of names) {
        const members = groups.get(name) ?? [];
        members.push(entry);
        groups.set(name, members);
      }
    }
  const families = Array.from(groups.keys());
  const select = (entry: Entry) => {
    setId(entry.id);
    requestAnimationFrame(() =>
      document.querySelector('.reading')?.scrollIntoView({ block: 'nearest' }),
    );
  };
  const [list, setList] = useState(false);
  const network = !!area && !list && !flat;
  const [returnMap, setReturnMap] = useState(false);
  const home = !area && !flat && !product && (!query.trim() || returnMap);
  const destination = active
    ? product || family || area || 'resultados'
    : product
      ? family
      : family
        ? area!
        : 'Universo';
  function back() {
    if (active) setId('');
    else if (product) setProduct('');
    else if (family) setFamily('');
    else {
      setReturnMap(true);
      setArea(undefined);
    }
    requestAnimationFrame(() => {
      const target =
        document.querySelector<HTMLElement>('.returnHub,.returnList') ??
        document.querySelector<HTMLElement>(
          '.sky [aria-label="Explorar ' + area + '"]',
        );
      target?.focus();
    });
  }
  const showList = flat || Boolean(product) || Boolean(query.trim());
  return (
    <main
      className={
        home
          ? 'universe atlas landing'
          : network
            ? 'universe atlas inside'
            : 'universe atlas'
      }
    >
      <nav>
        <input
          type="search"
          aria-label="Buscar en el universo"
          placeholder="Buscar CVE, producto, lenguaje o componente…"
          maxLength={80}
          value={query}
          onChange={(e) => {
            setReturnMap(false);
            setQuery(e.target.value);
            setId('');
            setLimit(6);
          }}
        />
        <select
          aria-label="Ámbito"
          value={area ?? ''}
          onChange={(e) => navigate((e.target.value as Area) || undefined)}
        >
          <option value="">Universo completo</option>
          {areas.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
        <button
          className="kevFilter"
          aria-pressed={kev}
          onClick={() => {
            setKev(!kev);
            setVendor('');
            setId('');
            setLimit(6);
          }}
        >
          Solo KEV
        </button>
        {kev && (
          <select
            aria-label="Fabricante o proyecto"
            value={vendor}
            onChange={(e) => {
              setVendor(e.target.value);
              setId('');
              setLimit(6);
            }}
          >
            <option value="">Todos los fabricantes</option>
            {unique(entries.flatMap((e) => (e.kev ? [e.kev.vendor] : [])))
              .sort()
              .map((v) => (
                <option key={v}>{v}</option>
              ))}
          </select>
        )}
        {!home && (
          <select
            aria-label="Severidad CVSS"
            value={severity}
            onChange={(e) => {
              setSeverity(e.target.value);
              setId('');
            }}
          >
            <option value="">Toda severidad</option>
            {tiers.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        )}
        <button
          onClick={() => {
            setFlat(!flat);
            setId('');
            setLimit(6);
          }}
        >
          {flat ? 'Vista por niveles' : 'Lista de CVE'}
        </button>
        <button
          onClick={() => {
            navigate();
            setSeverity('');
            setVendor('');
            setKev(false);
            setQuery('');
          }}
        >
          Limpiar
        </button>
      </nav>
      <div className="trail">
        <button
          onClick={() => {
            setQuery('');
            navigate();
            setSeverity('');
            setVendor('');
            setKev(false);
          }}
        >
          Inicio
        </button>
        {area && <button onClick={() => navigate(area)}>› {area}</button>}
        {family && (
          <button onClick={() => navigate(area, family)}>› {family}</button>
        )}
        {product && <span>› {product}</span>}
        {area && !flat && (
          <div className="switch">
            <button aria-pressed={!list} onClick={() => setList(false)}>
              Red
            </button>
            <button
              aria-pressed={list}
              onClick={() => {
                setList(true);
                if (active) setLimit(Math.max(6, filtered.indexOf(active) + 1));
              }}
            >
              Lista
            </button>
          </div>
        )}
        <span aria-live="polite">
          {filtered.length} CVE {filtered.length === 1 ? 'única' : 'únicas'}
        </span>
      </div>
      <section className={active ? 'selected' : ''}>
        <div className="cosmos">
          {home ? (
            <Galaxies catalog={entries} results={all} open={navigate} />
          ) : (
            <div className="branch">
              {!network && (
                <>
                  <small>{area ?? 'Universo completo'}</small>
                  <h1>{product || family || area || 'Catálogo'}</h1>
                  {area && <p>{hints[area]}</p>}
                </>
              )}
              {!family &&
                !showList &&
                (area === 'Sistemas' || area === 'Hardware') && (
                  <p className="pending">
                    {area === 'Hardware'
                      ? 'Consolas · dispositivos y firmware'
                      : 'Sistemas de consola'}{' '}
                    · Sin registros CVE verificados. Consulta los avisos de
                    consola en Colecciones.
                  </p>
                )}
              {area && !flat && (!network || !filtered.length) && (
                <button className="returnList" onClick={back}>
                  ↶ Volver a {destination}
                </button>
              )}
              {!filtered.length ? (
                <p>
                  Sin CVE para esta selección. Consulta también las colecciones.
                </p>
              ) : network ? (
                <BranchNetwork
                  back={back}
                  destination={destination}
                  key={JSON.stringify([
                    area,
                    family,
                    product,
                    query,
                    severity,
                    kev,
                    vendor,
                  ])}
                  title={product || family || area!}
                  total={filtered.length}
                  active={id}
                  leaf={showList}
                  nodes={
                    showList
                      ? filtered.map((e) => ({
                          name: e.id,
                          rows: [e],
                          activate: () => select(e),
                        }))
                      : families.map((f) => ({
                          name: f,
                          rows: groups.get(f)!,
                          activate: () =>
                            family
                              ? navigate(area, family, f)
                              : navigate(area, f),
                        }))
                  }
                />
              ) : showList ? (
                <div className="tree">
                  {filtered.slice(0, limit).map((e) => (
                    <button
                      key={e.id}
                      aria-pressed={active === e}
                      onClick={() => select(e)}
                    >
                      <b>{e.id}</b>
                      {e.kev && ' · KEV'} ·{' '}
                      {e.notices[0]?.product ?? e.kev?.product}
                    </button>
                  ))}
                  {filtered.length > limit && (
                    <button onClick={() => setLimit(limit + 6)}>
                      Mostrar más avisos
                    </button>
                  )}
                </div>
              ) : (
                <div className="tree">
                  {families.slice(0, Math.max(24, limit)).map((f) => {
                    const rows = groups.get(f)!;
                    return (
                      <button
                        key={f}
                        onClick={() =>
                          family ? navigate(area, family, f) : navigate(area, f)
                        }
                      >
                        <b>{f}</b> · {rows.length} CVE{' '}
                        {rows[0]?.notices[0] && ' · ' + rows[0].notices[0].kind}
                      </button>
                    );
                  })}
                  {families.length > Math.max(24, limit) && (
                    <button onClick={() => setLimit(Math.max(24, limit) + 24)}>
                      Mostrar más grupos
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
        {active ? (
          <NoticeCard key={active.id} entry={active} />
        ) : (
          !home &&
          !network && (
            <div className="detail">
              <small>RUBENS / ATLAS</small>
              <h2>Cambiar de ámbito</h2>
              <p>
                Una misma CVE puede relacionar varios ámbitos. Los totales se
                cuentan por identificador único.
              </p>
              {areas.map((a) => (
                <button
                  key={a}
                  aria-pressed={a === area}
                  onClick={() => navigate(a)}
                >
                  {a} · {search(all, '', a).length} CVE
                </button>
              ))}
              <p>
                CVSS mide severidad técnica. KEV indica explotación conocida.
              </p>
            </div>
          )
        )}
      </section>
      {home && (
        <div
          className="scale"
          aria-label="Filtrar por severidad CVSS"
          role="group"
        >
          {tiers.map((t, i) => (
            <button
              key={t}
              aria-pressed={severity === t}
              onClick={() => setSeverity(t === severity ? '' : t)}
            >
              <i className={'t' + i} />
              {t} <span>{ranges[i]}</span>{' '}
              <b>{matching.filter((e) => level(e.id) === i).length}</b>
            </button>
          ))}
        </div>
      )}
      {!home && (
        <Collections
          consoleQuery={
            !kev && /nintendo|switch|consola|playstation|xbox/i.test(query)
          }
          key={JSON.stringify([area, family, product])}
          entries={entries}
          open={(a, f) => {
            setQuery('');
            setSeverity('');
            setVendor('');
            setKev(false);
            navigate(a, f);
            window.scrollTo(0, 0);
          }}
        />
      )}
      <footer>
        Rubén Fernández Buzón · Datos de CISA KEV y avisos técnicos. Comprueba
        siempre la rama con soporte de tu producto.
      </footer>
    </main>
  );
}
