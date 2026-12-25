import { actions } from './actions.ts';
import { impact } from './impact.ts';
import { weakness } from './weakness.ts';
import type { RecordKEV } from './catalog.ts';
export type Original = {
  cwes?: string[];
  shortDescription?: string;
  requiredAction?: string;
};
export function links(id: string) {
  if (!/^CVE-\d{4}-\d{4,9}$/.test(id)) return [];
  const targets = [
    [
      'CISA KEV',
      'https://www.cisa.gov/known-exploited-vulnerabilities-catalog?search_api_fulltext=' +
        id,
    ],
    ['NVD', 'https://nvd.nist.gov/vuln/detail/' + id],
  ];
  if (id === 'CVE-2025-43300')
    targets.push(['Apple', 'https://support.apple.com/es-es/124925']);
  return targets;
}
export function advisory(row: RecordKEV, source?: Original) {
  const text = source?.shortDescription?.trim();
  return {
    summary:
      text && weakness[row.cwe]
        ? row.product + ' presenta un problema de ' + weakness[row.cwe] + '.'
        : text
          ? 'CISA registra explotación conocida en ' +
            row.vendor +
            ' · ' +
            row.product +
            '. Resumen técnico pendiente de revisión.'
          : 'Resumen en español no disponible.',
    scope:
      (text && impact[row.id]) ||
      'Alcance e impacto sin traducción verificada.',
    action: source?.requiredAction
      ? (actions.get(source.requiredAction) ??
        'Traducción pendiente. Consulta la medida original.')
      : 'La fuente local no incluye una medida.',
    fix:
      row.id === 'CVE-2025-43300'
        ? 'Apple confirma la corrección en iOS 18.6.2 y iPadOS 18.6.2. Este aviso no cubre macOS.'
        : 'Sin versión corregida verificada en esta ficha.',
  };
}
