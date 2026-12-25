import type { Notice } from '../domain/atlas.ts';
export const selection: Notice[] = [
  {
    id: 'CVE-2023-28121',
    area: 'Software',
    family: 'Pagos',
    product: 'WooCommerce Payments',
    kind: 'Banca y finanzas · software de pagos',
    summary:
      'El complemento activo podía dar acceso de administrador sin iniciar sesión. WooCommerce señaló las tiendas fuera de WordPress.com con el complemento activo desde 4.8.0 sin el parche de su rama.',
    action:
      'Actualiza WooPayments a una versión mantenida. Revisa las cuentas de administrador y las publicaciones inesperadas.',
    fix: 'La actualización automática abarcó de 4.8.0 a 5.6.1. Dentro de ese intervalo también hay versiones corregidas. Parches por rama según WooCommerce · 4.8.2, 4.9.1, 5.0.4, 5.1.3, 5.2.2, 5.3.1, 5.4.1, 5.5.2 y 5.6.2.',
    source: 'WooCommerce',
    date: '2023-03-23',
    url: 'https://developer.woocommerce.com/2023/03/23/critical-vulnerability-detected-in-woocommerce-payments-what-you-need-to-know/',
  },
  {
    id: 'CVE-2024-8897',
    area: 'Software',
    family: 'Aplicaciones móviles',
    product: 'Firefox para Android',
    kind: 'Navegador móvil',
    summary:
      'En Firefox para Android, ciertas redirecciones podían mostrar una dirección engañosa en la barra del navegador. El aviso excluye otras ediciones de Firefox.',
    action:
      'Actualiza Firefox para Android desde el canal oficial a una versión mantenida con la corrección.',
    fix: 'Mozilla documenta la corrección en Firefox para Android 130.0.1.',
    source: 'Mozilla · MFSA 2024-45',
    date: '2024-09-17',
    url: 'https://www.mozilla.org/en-US/security/advisories/mfsa2024-45/',
  },
  {
    id: 'CVE-2026-41196',
    area: 'Software',
    family: 'Videojuegos',
    product: 'Luanti',
    kind: 'Motor de videojuegos',
    summary:
      'El aislamiento de las modificaciones del juego puede fallar cuando Luanti utiliza LuaJIT. Una modificación maliciosa podría acceder a los archivos del usuario y ejecutar código fuera de su entorno restringido.',
    action:
      'Actualiza Luanti y comprueba la versión antes de volver a habilitar modificaciones. El aviso identifica el componente de Luanti, sin atribuir el fallo al lenguaje Lua.',
    fix: 'Desde 5.0.0 hasta antes de 5.15.2 con LuaJIT. Corrección en 5.15.2 o posterior.',
    source: 'Luanti · GHSA-g596-mf82-w8c3',
    date: '2026-04-14',
    url: 'https://github.com/luanti-org/luanti/security/advisories/GHSA-g596-mf82-w8c3',
  },
  {
    id: 'CVE-2023-20593',
    area: 'Hardware',
    family: 'CPU',
    product: 'AMD Zen 2',
    kind: 'Microarquitectura',
    summary:
      'Ciertos procesadores Zen 2 pueden exponer datos entre procesos o hilos por un estado residual en registros vectoriales.',
    action:
      'Comprueba el modelo con el fabricante del equipo y aplica el microcódigo o la BIOS correspondiente.',
    fix: 'Para EPYC 7002 Rome, AMD indica microcódigo 0x0830107B o posterior. Otros modelos tienen requisitos distintos.',
    source: 'AMD-SB-7008',
    date: '2023-07-24',
    url: 'https://www.amd.com/en/resources/product-security/bulletin/amd-sb-7008.html',
  },
  {
    id: 'CVE-2022-40982',
    area: 'Hardware',
    family: 'CPU',
    product: 'Intel · GDS',
    kind: 'Microarquitectura',
    summary:
      'En determinadas CPU Intel, el estado de las unidades vectoriales tras ejecución transitoria puede revelar información a un usuario local autenticado.',
    action:
      'Consulta la lista de procesadores y actualiza el firmware del fabricante. Si utilizas SGX, revisa el método de carga de microcódigo de Intel.',
    fix: 'La revisión depende del procesador. No hay una versión común verificada.',
    source: 'INTEL-SA-00828',
    date: '2023-08-08',
    url: 'https://www.intel.com/content/www/us/en/security-center/advisory/intel-sa-00828.html',
  },
  {
    id: 'CVE-2024-27867',
    area: 'Hardware',
    family: 'Dispositivos',
    product: 'AirPods y Beats',
    kind: 'Firmware',
    summary:
      'En modelos compatibles de AirPods, Powerbeats Pro y Beats Fit Pro, un dispositivo cercano podía suplantar una conexión Bluetooth vinculada durante la reconexión.',
    action:
      'Mantén los auriculares vinculados y cerca del equipo para recibir la actualización. Verifica la versión según el modelo.',
    fix: 'AirPods 6A326 o 6F8 según modelo. Beats 6F8.',
    source: 'Apple',
    date: '2024-06-25',
    url: 'https://support.apple.com/es-lamr/120907',
  },
  {
    id: 'CVE-2016-6277',
    area: 'Hardware',
    family: 'Dispositivos',
    product: 'NETGEAR R7000',
    kind: 'Firmware',
    summary:
      'El componente web de varios routers, entre ellos el R7000, podía permitir la ejecución de comandos sin autenticación. El fallo corresponde al software del equipo.',
    action:
      'Instala el firmware de producción indicado por NETGEAR para la revisión exacta del router.',
    fix: 'El fabricante enlaza descargas por modelo. Sin número de compilación verificado aquí.',
    source: 'NETGEAR · revisión',
    date: '2025-10-17',
    url: 'https://kb.netgear.com/000036386',
  },
  {
    id: 'CVE-2020-10735',
    area: 'Código',
    family: 'Python',
    product: 'CPython',
    kind: 'Intérprete',
    summary:
      'La conversión de enteros muy largos desde o hacia cadenas decimales puede agotar tiempo de CPU y degradar el servicio.',
    action:
      'Usa una versión mantenida que incorpore la mitigación y conserva el límite de dígitos en datos no fiables.',
    fix: 'Mitigación verificada en la rama 3.10 desde 3.10.7.',
    source: 'Python Software Foundation',
    date: '2022-09-05',
    url: 'https://docs.python.org/es/3.10/whatsnew/changelog.html',
  },
  {
    id: 'CVE-2026-27144',
    area: 'Código',
    family: 'Go',
    product: 'cmd/compile',
    kind: 'Compilador',
    summary:
      'El compilador podía determinar incorrectamente si dos zonas de memoria se solapaban. El programa generado podía corromper memoria durante la ejecución.',
    action:
      'Actualiza la cadena de herramientas y recompila los binarios afectados.',
    fix: 'Go anteriores a 1.25.9 y la rama 1.26 desde 1.26.0-0 hasta antes de 1.26.2. Correcciones en 1.25.9 y 1.26.2.',
    source: 'Go Vulnerability Database · GO-2026-4867',
    date: '2026-04-07',
    url: 'https://pkg.go.dev/vuln/GO-2026-4867',
  },
  {
    id: 'CVE-2021-45710',
    area: 'Código',
    family: 'Rust',
    product: 'Tokio · oneshot',
    kind: 'Dependencia',
    summary:
      'Una condición de carrera en el canal oneshot de Tokio podía comprometer la seguridad de memoria al cerrar el receptor durante operaciones concurrentes.',
    action:
      'Actualiza Tokio, revisa la versión resuelta en Cargo.lock y recompila.',
    fix: 'Correcciones desde 1.8.4 hasta antes de 1.9.0, o desde 1.13.1. Las anteriores a 0.1.14 se declaran no afectadas.',
    source: 'RustSec · RUSTSEC-2021-0124',
    date: '2021-11-17',
    url: 'https://rustsec.org/advisories/RUSTSEC-2021-0124.html',
  },
  {
    id: 'CVE-2024-22019',
    area: 'Código',
    family: 'JavaScript',
    product: 'Node.js · HTTP',
    kind: 'Runtime',
    summary:
      'La gestión sin límite de extensiones en solicitudes HTTP fragmentadas podía agotar recursos y provocar una denegación de servicio.',
    action:
      'Actualiza Node.js a una rama con soporte que incorpore el parche y reinicia los servicios que lo usan.',
    fix: 'Corrección verificada en Node.js 20.11.1 para la rama 20.',
    source: 'Node.js',
    date: '2024-02-14',
    url: 'https://nodejs.org/en/blog/release/v20.11.1/',
  },
  {
    id: 'CVE-2024-21892',
    area: 'Código',
    family: 'JavaScript',
    product: 'Node.js · Linux',
    kind: 'Runtime',
    summary:
      'Un tratamiento incorrecto de capacidades de Linux en Node.js podía permitir inyección de código y elevación de privilegios en procesos con capacidades especiales.',
    action:
      'Actualiza el runtime y limita las capacidades concedidas al proceso.',
    fix: 'Corrección verificada en Node.js 20.11.1 para la rama 20.',
    source: 'Node.js',
    date: '2024-02-14',
    url: 'https://nodejs.org/en/blog/release/v20.11.1/',
  },
  {
    id: 'CVE-2021-45046',
    area: 'Código',
    family: 'Java',
    product: 'Log4j Core',
    kind: 'Dependencia',
    summary:
      'En configuraciones no predeterminadas de log4j-core, datos del contexto de registro podían provocar fuga de información o ejecución de código. Usar solo log4j-api no implica este fallo.',
    action:
      'Actualiza la dependencia directa o transitiva y revisa los artefactos empaquetados.',
    fix: 'Correcciones históricas en 2.3.1 para Java 6, 2.12.3 para Java 7 y 2.16.0 para Java 8 o posterior.',
    source: 'Apache Logging Services · consulta',
    date: '2026-12-25',
    url: 'https://logging.apache.org/security.html',
  },
  {
    id: 'CVE-2024-4577',
    area: 'Código',
    family: 'PHP',
    product: 'PHP-CGI en Windows',
    kind: 'Intérprete · GHSA-3qgc-jrrr-25jv',
    summary:
      'En ciertas configuraciones de Windows, PHP-CGI podía interpretar parte de una petición como opciones del intérprete y permitir ejecución de código.',
    action:
      'Actualiza PHP a una rama mantenida con las correcciones posteriores de CGI.',
    fix: 'En las ramas 8.1, 8.2 y 8.3, versiones anteriores a 8.1.29, 8.2.20 y 8.3.8 respectivamente. Son los primeros parches de este aviso.',
    source: 'PHP · publicación GHSA',
    date: '2024-09-28',
    url: 'https://github.com/php/php-src/security/advisories/GHSA-3qgc-jrrr-25jv',
  },
  {
    id: 'CVE-2025-1094',
    area: 'Código',
    family: 'SQL',
    product: 'PostgreSQL · libpq y herramientas',
    kind: 'Biblioteca cliente · CWE-89',
    summary:
      'Bajo condiciones de codificación concretas, el tratamiento de comillas en herramientas cliente podía permitir inyección SQL. CWE-89 clasifica este tipo de fallo. No implica que todo motor SQL esté afectado.',
    action:
      'Actualiza también las bibliotecas y herramientas cliente. Comprueba qué versión carga cada aplicación.',
    fix: 'Ramas 13 a 17 anteriores a sus correcciones respectivas 13.19, 14.16, 15.11, 16.7 y 17.3.',
    source: 'PostgreSQL',
    date: '2025-02-13',
    url: 'https://www.postgresql.org/support/security/CVE-2025-1094/',
  },
  {
    id: 'CVE-2026-91484',
    area: 'Código',
    family: 'Java',
    product: 'Oracle Java SE · Java Plug-in',
    kind: 'Complemento del entorno de ejecución',
    summary:
      'Oracle identifica un fallo local del complemento de Java SE que puede comprometer la confidencialidad y la integridad.',
    action:
      'Aplica la actualización crítica de Oracle de octubre de 2026 o una posterior compatible con tu instalación.',
    fix: 'La matriz identifica 8u503 y 8u503-perf. Número exacto de la versión corregida pendiente de verificar.',
    source: 'Oracle · consulta de la matriz de octubre de 2026',
    date: '2026-12-25',
    url: 'https://www.oracle.com/security-alerts/cpuoct2026.html',
  },
  {
    id: 'CVE-2022-3171',
    area: 'Código',
    family: 'Kotlin',
    product: 'Protobuf integrado en Kotlin',
    kind: 'Dependencia · protobuf-javalite',
    summary:
      'Kotlin confirma que su variante de Protobuf puede consumir tiempo excesivo al leer metadatos de clases no fiables presentes en la ruta de clases. El impacto es una posible denegación de servicio.',
    action:
      'Evita dependencias con clases de origen no fiable y revisa la procedencia de los artefactos.',
    fix: 'Algunos artefactos incluyen una variante de protobuf-javalite 2.6.1. Rango exacto de Kotlin y versión corregida pendientes de confirmar.',
    source: 'Kotlin · documentación de seguridad',
    date: '2026-12-17',
    url: 'https://kotlinlang.org/docs/security.html',
  },
  {
    id: 'CVE-2022-3510',
    area: 'Código',
    family: 'Kotlin',
    product: 'Protobuf integrado en Kotlin',
    kind: 'Dependencia · protobuf-javalite',
    summary:
      'Kotlin confirma que su variante de Protobuf puede consumir tiempo excesivo al leer metadatos de clases no fiables presentes en la ruta de clases. El impacto es una posible denegación de servicio.',
    action:
      'Evita dependencias con clases de origen no fiable y revisa la procedencia de los artefactos.',
    fix: 'Algunos artefactos incluyen una variante de protobuf-javalite 2.6.1. Rango exacto de Kotlin y versión corregida pendientes de confirmar.',
    source: 'Kotlin · documentación de seguridad',
    date: '2026-12-17',
    url: 'https://kotlinlang.org/docs/security.html',
  },
];
import { assemble } from '../domain/atlas.ts';
import { catalog } from '../domain/catalog.ts';
export function atlas(tsv: string) {
  return assemble(catalog(tsv), selection);
}
