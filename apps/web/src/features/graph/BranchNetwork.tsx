import { useState, useLayoutEffect, useRef } from 'react';
import type { Entry } from '../../domain/atlas';
import { level, tiers, ranges } from '../../domain/severity';

type BranchNode = { name: string; rows: Entry[]; activate: () => void };
type Props = {
  back: () => void;
  destination: string;
  title: string;
  total: number;
  nodes: BranchNode[];
  active: string;
  leaf: boolean;
};
export function BranchNetwork({
  title,
  total,
  nodes,
  active,
  leaf,
  back,
  destination,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(900);
  const [offset, setOffset] = useState(() =>
    Math.max(
      0,
      nodes.findIndex((n) => n.name === active),
    ),
  );
  useLayoutEffect(() => {
    const el = ref.current!;
    const observer = new ResizeObserver(() => setWidth(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const mobile = width < 780;
  const size = mobile ? 8 : 12;

  const start = Math.floor(Math.min(offset, nodes.length - 1) / size) * size;
  const slice = nodes.slice(start, start + size);
  const h = mobile
    ? 150 + slice.length * 66
    : Math.min(610, Math.max(370, window.innerHeight - 340));
  const cx = mobile ? width / 2 : width * 0.5,
    cy = mobile ? 61 : h * 0.5;
  const label = mobile
    ? Math.min(width * 0.55, 208)
    : Math.min(width * 0.24, 260);
  const go = (n: number) => {
    setOffset(n);
    requestAnimationFrame(() => ref.current?.querySelector('button')?.focus());
  };
  return (
    <div ref={ref} className="network">
      <svg width={width} height={h} role="group" aria-label={'Red de ' + title}>
        {slice.map(({ name, rows, activate }, i) => {
          const side = mobile || i % 2 ? 1 : -1;
          const k = mobile ? i : Math.floor(i / 2);
          const count = mobile
            ? slice.length
            : Math.ceil((slice.length - (side === 1 ? 1 : 0)) / 2);
          const y = mobile
            ? 148 + k * 66
            : h / 2 + (k - (count - 1) / 2) * Math.min(118, (h - 14) / count);
          const edge = side === 1 ? width - label - 8 : label + 8;
          const hub = mobile ? 26 : cx + side * 74;
          const span = Math.abs(edge - hub);
          const dots = Math.max(
            1,
            Math.min(6, Math.floor(Math.sqrt(rows.length))),
          );
          const gap = Math.min(
            10,
            Math.max(1, span - 16) / Math.ceil(rows.length / dots),
            46 / dots,
          );
          const distribution = tiers
            .map((t, j) => {
              const n = rows.filter((r) => level(r.id) === j).length;
              return n ? n + ' ' + t : '';
            })
            .filter(Boolean)
            .join(', ');
          return (
            <g key={name} className="bundle">
              <path
                className="vein"
                d={
                  mobile
                    ? 'M' +
                      cx +
                      ' ' +
                      cy +
                      ' Q26 ' +
                      cy +
                      ' 26 110 V' +
                      y +
                      ' H' +
                      edge
                    : 'M' +
                      hub +
                      ' ' +
                      cy +
                      ' C' +
                      (hub + side * span * 0.39) +
                      ' ' +
                      cy +
                      ' ' +
                      (edge - side * span * 0.68) +
                      ' ' +
                      y +
                      ' ' +
                      edge +
                      ' ' +
                      y
                }
              />
              {rows.map((r, j) => {
                const x = edge - side * (14 + Math.floor(j / dots) * gap);
                const dy = y + ((j % dots) - (dots - 1) / 2) * gap;
                return (
                  <g key={r.id}>
                    <path
                      className="fiber"
                      d={
                        'M' +
                        hub +
                        ' ' +
                        (mobile ? y : cy) +
                        ' C' +
                        (hub + side * span * 0.36) +
                        ' ' +
                        (mobile ? y : cy) +
                        ' ' +
                        (hub + side * span * 0.35) +
                        ' ' +
                        dy +
                        ' ' +
                        x +
                        ' ' +
                        dy
                      }
                    />
                    <circle
                      className={'atom t' + level(r.id)}
                      cx={x}
                      cy={dy}
                      r={rows.length === 1 ? 5 : Math.min(3.4, gap * 0.39)}
                    >
                      <title>
                        {r.id} · {tiers[level(r.id)]}
                      </title>
                    </circle>
                  </g>
                );
              })}
              <foreignObject
                x={side === 1 ? edge : 8}
                y={y - 30}
                width={label}
                height={60}
              >
                <button
                  onClick={activate}
                  title={name + ' · ' + distribution}
                  aria-label={name + ' · ' + distribution}
                  aria-pressed={leaf ? active === name : undefined}
                >
                  <b>{name}</b>
                  {leaf ? tiers[level(name)] : rows.length + ' CVE'}
                </button>
              </foreignObject>
            </g>
          );
        })}
        <ellipse cx={cx} cy={cy} rx={86} ry={55} className="orbit" />
        <foreignObject x={cx - 82} y={cy - 51} width="164" height="102">
          <div className="hub">
            <h1 title={title}>{title}</h1>
            <span>{total} CVE</span>
            <button
              type="button"
              className="returnHub"
              aria-label={'Volver a ' + destination}
              title={'Volver a ' + destination}
              onClick={back}
            >
              ↶ Volver
            </button>
          </div>
        </foreignObject>
      </svg>
      {nodes.length > size && (
        <div className="pager">
          <button disabled={!start} onClick={() => go(start - size)}>
            Anterior
          </button>
          <span aria-live="polite">
            {start + 1}–{start + slice.length} de {nodes.length}
          </span>
          <button
            disabled={start + size >= nodes.length}
            onClick={() => go(start + size)}
          >
            Siguiente
          </button>
        </div>
      )}
      <div className="key">
        <b>CVSS · 1 punto por CVE en cada rama</b>
        {tiers.map((t, i) => (
          <span key={t}>
            <i className={'t' + i} />
            {t} {ranges[i]}
          </span>
        ))}
      </div>
    </div>
  );
}
