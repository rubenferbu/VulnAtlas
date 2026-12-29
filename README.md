# VulnAtlas · Adelanto de V2

La edición pública es una muestra estática. La raíz dirige a [/explorar/](https://vulnatlas.vercel.app/explorar/). La actualización automática está en desarrollo.

- CISA KEV reúne vulnerabilidades con explotación documentada. La edición 2026.12.23 contiene 1.867 CVE. Se publicó el 23/12/2026 y se descargó el 25/12/2026.
- Las 29 publicaciones se revisaron el 28/12/2026. Las fechas de cada ficha dependen del comunicado. Las ubicaciones de referencia no identifican el origen de un ataque.
- El paquete se generó el 29/12/2026 a las 08:25 UTC. Sus 12 huellas se comprueban con `node scripts/static-rc3.mjs`. La salida es `dist/rc3`. SHA-256 del manifiesto `ab309c86906b8fac673d3003b748e528006615528d60adde1f18a877f460f9ef`.
- [Avisos y licencias](explorar/avisos.txt). La versión anterior queda en el historial. Los comandos de V1 que siguen son históricos y no generan la web activa.

## Archivo de V1

# VulnAtlas · RUBENS

Me interesa cómo se conectan el desarrollo, los sistemas y la ciberseguridad. Creé este mapa para seguir una vulnerabilidad desde un producto hasta su aviso y su corrección. Busca «PHP», abre una ficha y compara la versión con la fuente original. El nodo central vuelve un nivel. **Solo KEV** filtra por explotación conocida.

La copia de CISA del 23 de diciembre de 2026 contiene 1.867 CVE. Añadí 18 fichas editoriales, tres ya presentes en KEV. El mapa reúne **1.882 CVE únicas**. Hay 252 puntuaciones y 1.630 pendientes. Las relaciones entre categorías no implican que todo un lenguaje sea vulnerable.

Utilizo IA como herramienta de apoyo para el desarrollo y la revisión, pero las decisiones técnicas y la validación de los resultados son responsabilidad humana.

## Ejecutar / Run

Node.js 22.24 y npm 10. Las pruebas de navegador requieren Chrome y Edge instalados. / Browser tests require installed Chrome and Edge.

```sh
npm ci --ignore-scripts
npm test
npm start
```

[Mapa local](http://127.0.0.1:4173/) · `npm run build` genera el sitio estático en `dist/public`. React y TypeScript organizan la interfaz en `apps/web`. El dominio agrupa por CVE, el grafo pagina las ramas y los scripts validan los datos antes de compilar. Las pruebas están en `tests/web`. La copia se consulta sin actualización automática.

## English

I built VulnAtlas to follow a product from a vulnerability report to a documented fix. Search by product, select a branch or use the list. The centre node goes back one level. The local snapshot combines 1,867 KEV entries with 18 editorial notes, three overlapping, for 1,882 unique CVEs. Scores are available for 252. Check the linked vendor advisory before acting. The static build reads local data and does not poll upstream services.

I use AI to support development and review, but people remain responsible for technical decisions and for validating the results.

## Fuentes / Sources

- [CISA KEV](https://github.com/cisagov/kev-data) · [CC0 1.0](https://github.com/cisagov/kev-data/blob/develop/LICENSE). Los resúmenes en español son propios. Cada ficha incluye sus fuentes.
- [NVD](https://nvd.nist.gov/developers/start-here). This product uses data from the NVD API but is not endorsed or certified by the NVD.
- [CVSS](https://www.first.org/cvss/v3.1/specification-document) is owned by FIRST.Org, Inc. and used by permission. It measures severity, not overall risk.
- React, React DOM and Scheduler · MIT. The build includes the full notices in `avisos.txt`.

Rubén Fernández Buzón · RUBENS
