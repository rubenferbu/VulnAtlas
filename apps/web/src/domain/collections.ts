import type { Area } from './atlas.ts';
export const collections: { title: string; area: Area; families: string[] }[] =
  [
    {
      title: 'Banca y finanzas',
      area: 'Software',
      families: ['Pagos', 'Sistemas financieros', 'Dependencias financieras'],
    },
    {
      title: 'Consolas',
      area: 'Software',
      families: [
        'PlayStation',
        'Xbox',
        'Nintendo',
        'Firmware de consola',
        'Sistemas de consola',
        'Aplicaciones de consola',
      ],
    },
    {
      title: 'Redes y servicios',
      area: 'Redes',
      families: [
        'VPN',
        'HTTP',
        'Correo',
        'Equipos de red',
        'DNS',
        'DHCP',
        'TLS',
        'Enrutamiento',
        'Otros protocolos',
      ],
    },
  ];
export const serviceFamilies = new Map([
  ['FortiOS and FortiProxy SSL-VPN', 'VPN'],
  ['HTTP Server', 'HTTP'],
  ['Exchange Server', 'Correo'],
  ['Small Business RV Series Routers', 'Equipos de red'],
]);
type ConsoleUpdate = {
  platform: string;
  kind: 'aplicación' | 'firmware' | 'sistema';
  name: string;
  version: string;
  date: string;
  url: string;
  securityConfirmed: false;
};
export const update: ConsoleUpdate = {
  platform: 'Nintendo 3DS',
  kind: 'aplicación',
  name: 'Mario Kart 7',
  version: '1.2',
  date: '2022-12-13',
  url: 'https://es-americas-support.nintendo.com/app/answers/detail/a_id/24462/~/c%C3%B3mo-instalar-la-actualizaci%C3%B3n-de-mario-kart-7',
  securityConfirmed: false,
};
