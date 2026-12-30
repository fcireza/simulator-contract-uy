<p align="center"><img src="brand/png/banner.png" alt="Contract Simulator, simulador de ingresos para contractors IT en Uruguay" width="760"></p>

Español | [English](README.en.md)

**Poné lo que facturás y mirá lo que te queda.** **Contract Simulator** es un simulador de ingresos de código abierto para **contractors IT en Uruguay**: calcula tu neto por mes después de IRPF, BPS, FONASA e IRAE, y compara **Unipersonal**, **SAS con Caja Profesional** y **SAS sin Caja**. Gratis, sin registro, y tus datos quedan solo en tu navegador.

<p align="center">
  <a href="https://github.com/fcireza/simulator-contract-uy/releases/latest"><img src="https://img.shields.io/github/v/release/fcireza/simulator-contract-uy?style=flat-square&color=F2BE3B&label=release" alt="Última versión"></a>
  <a href="https://github.com/fcireza/simulator-contract-uy/actions/workflows/release.yml"><img src="https://img.shields.io/github/actions/workflow/status/fcireza/simulator-contract-uy/release.yml?branch=main&style=flat-square&label=CI" alt="Estado de CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/fcireza/simulator-contract-uy?style=flat-square" alt="Licencia MIT"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Unipersonal-IRPF-0E2A4E?labelColor=0E2A4E&color=4B8CC8&style=for-the-badge" alt="Unipersonal, con IRPF">
  <img src="https://img.shields.io/badge/SAS-con%20o%20sin%20Caja-0E2A4E?labelColor=0E2A4E&color=F2BE3B&style=for-the-badge" alt="SAS con o sin Caja Profesional">
  <img src="https://img.shields.io/badge/valores-2026-0E2A4E?labelColor=0E2A4E&color=235E9D&style=for-the-badge" alt="Valores de 2026">
  <img src="https://img.shields.io/badge/gratis%20%C2%B7%20sin%20registro-0E2A4E?labelColor=0E2A4E&color=8E8E93&style=for-the-badge" alt="Gratis, sin registro">
</p>

<p align="center"><img src="doc/images/simulador.png" alt="El simulador: una frase para completar con tu caso y un recibo con cada aporte, los impuestos y lo que te queda" width="760"></p>

<p align="center">
  <a href="https://simulator-contract-uy.vercel.app"><b>Abrir el simulador</b></a> · <a href="https://simulator-contract-uy.vercel.app/guia">Leer la guía</a> · <a href="https://simulator-contract-uy.vercel.app/unipersonal-vs-sas">Unipersonal vs SAS</a> · <a href="https://simulator-contract-uy.vercel.app/irpf-para-contractors">IRPF para contractors</a> · <a href="https://github.com/fcireza/simulator-contract-uy/issues/new?template=error.md">Avisar de un error</a>
</p>

> Los resultados son estimaciones y no reemplazan a un contador. Mirá las [limitaciones](#limitaciones).

El sitio está en español y en [inglés](https://simulator-contract-uy.vercel.app/en).

## Instalación rápida

Para usarlo no hay que instalar nada: abrí [simulator-contract-uy.vercel.app](https://simulator-contract-uy.vercel.app). Para correrlo en tu máquina necesitás Node.js 24 (`.nvmrc`):

```sh
git clone https://github.com/fcireza/simulator-contract-uy.git
cd simulator-contract-uy
npm ci
npm run dev        # http://localhost:5173
```

## Documentación

- [Manual de usuario](doc/02-manual-usuario.md): cada dato, cómo se calcula y un ejemplo.
- [Cotización del dólar](doc/03-cotizacion-dolar.md): de dónde sale y sus reglas.
- [Auditoría](doc/04-auditoria-2026-12.md): las reglas de 2026 con sus fuentes oficiales (DGI, BPS e IMPO).
- [Objetivos](doc/01-objetivos.md): qué busca el proyecto y sus límites.

## Cómo se usa

1. **Completá la frase:** "Facturo US$ 3.000 por mes con una unipersonal…". Tocá lo resaltado para cambiarlo. Con "Quiero cobrar" calcula cuánto tenés que facturar.
2. **Mirá tu recibo:** se actualiza mientras escribís, con cada aporte e impuesto por separado y lo que te queda.
3. **Probá otros caminos:** otro régimen, un 20% más, un hijo más o un contador, con la diferencia a la vista.

Más en el [manual de usuario](doc/02-manual-usuario.md).

## Ajustes

En la frase, en **Más detalles** y en la barra de moneda podés cambiar:

- la **moneda** en que ves los montos y el **tipo de cambio**, que se carga solo;
- los **clientes** y los **gastos**, como contador y facturación;
- la **familia y salud**: cónyuge, hijos y cobertura FONASA por otra actividad;
- los **aportes y el título**: categoría de BPS o de Caja Profesional y Fondo de Solidaridad;
- la **SAS**: exoneración de IRAE y escribana.

Cada dato y su efecto están explicados en el [manual](doc/02-manual-usuario.md#datos-que-cambian-el-resultado).

## Regímenes

| Régimen | Impuestos | Aportes |
| --- | --- | --- |
| **Unipersonal** | IRPF | Jubilación por categoría de BPS y FONASA |
| **SAS sin Caja** | IRAE y dividendos | Administrador a BPS y FONASA |
| **SAS con Caja** | IRAE y dividendos | Caja Profesional según tu categoría |

### Limitaciones

- Usa los valores de 2026. La BPC y las tasas cambian cada año.
- En Unipersonal parte de la categoría mínima de BPS. Confirmá con un contador cuál te corresponde.
- Las cifras de SAS y de Caja Profesional son aproximadas.
- No contempla otros ingresos, IRAE ficto o mínimo, Impuesto al Patrimonio ni la liquidación anual.

## Desarrollo

Hecho con React 19, TypeScript, Vite, Tailwind CSS 4 y Vitest.

| Comando | Qué hace |
| --- | --- |
| `npm run test:run` | Corre los tests una vez |
| `npm test` | Tests en modo watch |
| `npm run lint` | ESLint |
| `npm run format` | Da formato con Prettier |
| `npm run build` | Compila y genera el HTML de cada página en `dist/` |
| `npm run preview` | Sirve el build local |

### Botón de donación

El link sale de la variable de entorno `VITE_DONATION_URL`, que Vite lee al compilar. Sin ella, el botón no aparece. Para verlo en local:

```sh
VITE_DONATION_URL=https://example.com/donar npm run dev
```

### Actualizar los valores del año

BPC, BFC, CPE, tasas y categorías están en [`src/data/taxParameters.ts`](src/data/taxParameters.ts). Cambialos ahí junto con `TAX_YEAR` y ajustá los valores esperados de los tests. Actualizá también la fecha de la guía: `GUIDE_UPDATED` en [`src/seo/routes.ts`](src/seo/routes.ts) y `lastmod` en [`public/sitemap.xml`](public/sitemap.xml).

### Páginas e idiomas

Las direcciones, títulos y descripciones están en [`src/seo/routes.ts`](src/seo/routes.ts), y el idioma sale de la dirección. Una página nueva lleva su versión en español y en inglés, y las dos van en [`public/sitemap.xml`](public/sitemap.xml). Si cambiás un texto de la guía, cambialo en [`guideData.ts`](src/data/guideData.ts) y en [`guideData.en.ts`](src/data/guideData.en.ts).

### Versiones

Cada merge a `main` que pasa los chequeos publica solo un tag y una [release](https://github.com/fcireza/simulator-contract-uy/releases). Vercel publica el sitio por su cuenta. El número sale de los commits:

| Commit | Versión |
| --- | --- |
| `feat: ...` | `0.1.1` → `0.2.0` |
| `feat!: ...` o `BREAKING CHANGE:` | `0.1.1` → `0.2.0`; desde la 1.0, `1.2.3` → `2.0.0` |
| Cualquier otro | `0.1.1` → `0.1.2` |

### Contribuir

1. Hacé un fork y creá una rama.
2. Usá [Conventional Commits](https://www.conventionalcommits.org/).
3. Antes del pull request, corré `npm run lint`, `npm run test:run` y `npm run build`.

Si encontrás un error de cálculo, [avisá con esta plantilla](https://github.com/fcireza/simulator-contract-uy/issues/new?template=error.md). Es pública: usá montos de ejemplo y, si podés, sumá la fuente oficial.

## Licencia

Copyright © 2026 Federico Cireza. [MIT](LICENSE): usalo, modificalo y compartilo, conservando el aviso de copyright.

---

<p align="center">
  <strong>Poné lo que facturás y mirá lo que te queda.</strong><br>
  Si te sirvió, dejá una ⭐ en <a href="https://github.com/fcireza/simulator-contract-uy">GitHub</a>.
</p>
<p align="center"><img src="public/logo.svg" alt="Contract Simulator" width="60"></p>

<p align="center"><sub>By <a href="https://github.com/fcireza">@fcireza</a> · <a href="https://fcireza.vercel.app">Web</a> · <a href="https://linkedin.com/in/federico-cireza/">LinkedIn</a></sub></p>
