import { serviceFamilies } from './collections.ts';
import type { RecordKEV } from './catalog.ts';
export const areas = [
  'Código',
  'Hardware',
  'Sistemas',
  'Software',
  'Redes',
] as const;
export type Area = (typeof areas)[number];
export type Notice = {
  id: string;
  area: 'Código' | 'Hardware' | 'Software';
  family: string;
  product: string;
  kind: string;
  summary: string;
  action: string;
  fix: string;
  source: string;
  date: string;
  url: string;
};
type Branch = {
  area: Area;
  family: string;
  product: string;
  reason: string;
};
export type Entry = {
  id: string;
  kev?: RecordKEV;
  notices: Notice[];
  branches: Branch[];
};
const hosts = new Set([
  'www.amd.com',
  'www.mozilla.org',
  'www.intel.com',
  'support.apple.com',
  'kb.netgear.com',
  'docs.python.org',
  'pkg.go.dev',
  'rustsec.org',
  'nodejs.org',
  'logging.apache.org',
]);
export function verifiedLink(value: string) {
  try {
    const u = new URL(value);
    return (
      u.protocol === 'https:' &&
      !u.username &&
      !u.password &&
      !u.port &&
      (hosts.has(u.hostname) ||
        [
          'https://github.com/php/php-src/security/advisories/GHSA-3qgc-jrrr-25jv',
          'https://www.postgresql.org/support/security/CVE-2025-1094/',
          'https://www.oracle.com/security-alerts/cpuoct2026.html',
          'https://kotlinlang.org/docs/security.html',
        ].includes(u.href) ||
        u.href ===
          'https://developer.woocommerce.com/2023/03/23/critical-vulnerability-detected-in-woocommerce-payments-what-you-need-to-know/' ||
        u.href ===
          'https://github.com/luanti-org/luanti/security/advisories/GHSA-g596-mf82-w8c3')
    );
  } catch {
    return false;
  }
}
export function assemble(kev: RecordKEV[], selection: Notice[]) {
  const map = new Map<string, Entry>();
  const get = (id: string): Entry => {
    if (!map.has(id)) map.set(id, { id, notices: [], branches: [] });
    return map.get(id)!;
  };
  for (const n of selection) {
    if (!/^CVE-\d{4}-\d{4,9}$/.test(n.id) || !verifiedLink(n.url))
      throw Error('Aviso inválido');
    const e = get(n.id);
    e.notices.push(n);
    if (n.id === 'CVE-2024-8897')
      e.branches.push({
        area: 'Software',
        family: 'Navegadores',
        product: n.product,
        reason: n.kind,
      });
    e.branches.push({
      area: n.area,
      family: n.family,
      product: n.product,
      reason: n.kind,
    });
    if (n.area === 'Código')
      e.branches.push({
        area: 'Software',
        family: n.kind,
        product: n.product,
        reason: 'Implementación o paquete de ' + n.family,
      });
    if (n.product === 'NETGEAR R7000')
      e.branches.push({
        area: 'Redes',
        family: 'Routers',
        product: n.product,
        reason: 'Firmware del router',
      });
  }
  for (const r of kev) {
    const e = get(r.id);
    e.kev = r;
    const service = serviceFamilies.get(r.product);
    if (service)
      e.branches.push({
        area: 'Redes',
        family: service,
        product: r.product,
        reason:
          'Servicio o equipo identificado por el nombre de producto en KEV. No implica un defecto del protocolo.',
      });
    const application = /^(Acrobat and Reader|Reader and Acrobat)$/.test(
      r.product,
    )
      ? 'Aplicaciones de escritorio'
      : /^(SharePoint|Roller|Superset|Commerce and Magento)$/.test(r.product)
        ? 'Aplicaciones web'
        : /^(Internet Explorer|Chromium)$/.test(r.product)
          ? 'Navegadores'
          : '';
    if (application)
      e.branches.push({
        area: 'Software',
        family: application,
        product: r.product,
        reason: 'Tipo de aplicación del producto identificado en KEV',
      });
    const add = (area: Area, reason: string) =>
      e.branches.push({ area, family: r.vendor, product: r.product, reason });
    const os = /^(Windows|Kernel|iOS|FortiOS|IOS and IOS XE)/.test(r.product);
    const device =
      r.vendor === 'D-Link' || /Pixel|RV Series Routers/.test(r.product);
    const network =
      /Firewall|SD-WAN|VPN|NetScaler|FortiOS|Gateway|Connect Secure|Router|Access Point|IOS and IOS XE|Adaptive Security Appliance|FortiWeb|FortiProxy|HTTP Server|Application Delivery Controller|Expressway|Network/.test(
        r.product,
      );
    if (os) add('Sistemas', 'Sistema operativo o núcleo identificado en KEV');
    if (device)
      add(
        'Hardware',
        'Dispositivo afectado. La etiqueta no atribuye el defecto al silicio.',
      );
    if (network) add('Redes', 'Producto o servicio de infraestructura de red');
    if (!device && !os)
      add(
        'Software',
        r.product === 'Multiple Products'
          ? 'Aviso multiproducto de KEV sin desglose por plataforma'
          : 'Aplicación, servicio o componente de software',
      );
  }
  return [...map.values()];
}
export function search(
  entries: Entry[],
  query: string,
  area?: Area,
  family?: string,
  product?: string,
) {
  const q = query.trim().toLowerCase();
  return entries.filter(
    (e) =>
      e.branches.some(
        (b) =>
          (!area || b.area === area) &&
          (!family || b.family === family) &&
          (!product || b.product === product),
      ) &&
      [
        e.id,
        e.kev?.cwe,
        e.kev?.vendor,
        ...e.branches.flatMap((b) => [b.family, b.product, b.reason, b.area]),
        ...e.notices.flatMap((n) => [n.source, n.kind]),
      ]
        .join(' ')
        .toLowerCase()
        .includes(q),
  );
}
export function unique(values: string[]) {
  return [...new Set(values)];
}
