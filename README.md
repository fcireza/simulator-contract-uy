<p align="center"><img src="brand/png/banner.png" alt="Contract Simulator, simulador de ingresos para contractors IT en Uruguay" width="760"></p>

<h1 align="center">Simulador de ingresos para contractors IT en Uruguay</h1>

**¿Cuánto te queda por mes como contractor IT en Uruguay?** Poné lo que facturás y mirá tu neto después de IRPF, BPS, FONASA e IRAE. Compará **Unipersonal**, **SAS con Caja Profesional** y **SAS sin Caja**. Gratis, sin registro, y tus datos quedan solo en tu navegador.

<p align="center">
  <a href="https://simulator-contract-uy.vercel.app"><b>Abrir el simulador</b></a> · <a href="https://simulator-contract-uy.vercel.app/guia">Leer la guía</a> · <a href="https://github.com/fcireza/simulator-contract-uy/issues/new?template=error.md">Avisar de un error</a>
</p>

<p align="center">
  <a href="https://github.com/fcireza/simulator-contract-uy/releases/latest"><img src="https://img.shields.io/github/v/release/fcireza/simulator-contract-uy?style=flat-square&color=F2BE3B&label=release" alt="Última versión"></a>
  <a href="https://github.com/fcireza/simulator-contract-uy/actions/workflows/release.yml"><img src="https://img.shields.io/github/actions/workflow/status/fcireza/simulator-contract-uy/release.yml?branch=main&style=flat-square&label=CI" alt="Estado de CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/fcireza/simulator-contract-uy?style=flat-square" alt="Licencia MIT"></a>
</p>

<p align="center"><img src="doc/images/simulador.png" alt="El simulador: una frase para completar con tu caso y un recibo con cada aporte, los impuestos y lo que te queda" width="760"></p>

> Los resultados son estimaciones y no reemplazan a un contador. Mirá las [limitaciones](#limitaciones).

## Cómo se usa

1. **Completá la frase:** "Facturo US$ 3.000 por mes con una unipersonal…". Tocá lo resaltado para cambiarlo. Con "Quiero cobrar" calcula cuánto tenés que facturar.
2. **Mirá tu recibo:** se actualiza mientras escribís, con cada aporte e impuesto por separado y lo que te queda. La cotización del dólar se carga sola y la podés cambiar.
3. **Sumá más detalles** si los necesitás: clientes, gastos, familia, categoría de BPS o Caja y título.
4. **Probá otros caminos:** otro régimen, un 20% más, un hijo más o un contador, con la diferencia a la vista.

El detalle está en el [manual de usuario](doc/02-manual-usuario.md).

## Limitaciones

- Usa los valores de 2026. La BPC y las tasas cambian cada año.
- En Unipersonal parte de la categoría mínima de BPS. Confirmá con un contador cuál te corresponde.
- Las cifras de SAS y de Caja Profesional son aproximadas.
- No contempla otros ingresos, IRAE ficto o mínimo, Impuesto al Patrimonio ni la liquidación anual.

Las reglas y sus fuentes oficiales (DGI, BPS e IMPO) están en la [auditoría](doc/04-auditoria-2026-12.md).

## Desarrollo

Necesitás Node.js 24 (`.nvmrc`).

```bash
git clone https://github.com/fcireza/simulator-contract-uy.git
cd simulator-contract-uy
npm ci
npm run dev        # http://localhost:5173
```

| Comando | Qué hace |
|---|---|
| `npm run test:run` | Corre los tests una vez |
| `npm test` | Tests en modo watch |
| `npm run lint` | ESLint |
| `npm run format` | Da formato con Prettier |
| `npm run build` | Compila y genera el HTML de cada página en `dist/` |
| `npm run preview` | Sirve el build local |

Hecho con React 19, TypeScript, Vite, Tailwind CSS 4 y Vitest.

### Botón de donación

El link sale de la variable de entorno `VITE_DONATION_URL`, que Vite lee al compilar. Sin ella, el botón no aparece. Para verlo en local:

```bash
VITE_DONATION_URL=https://link.mercadopago.com.uy/donafcdev npm run dev
```

### Actualizar los valores del año

BPC, BFC, CPE, tasas y categorías están en [`src/data/taxParameters.ts`](src/data/taxParameters.ts). Cambialos ahí junto con `TAX_YEAR` y ajustá los valores esperados de los tests.

## Versiones

Cada merge a `main` que pasa los chequeos publica solo un tag y una [release](https://github.com/fcireza/simulator-contract-uy/releases). El número sale de los commits:

| Commit | Versión |
|---|---|
| `feat: ...` | `0.1.1` → `0.2.0` |
| `feat!: ...` o `BREAKING CHANGE:` | `0.1.1` → `0.2.0`; desde la 1.0, `1.2.3` → `2.0.0` |
| Cualquier otro | `0.1.1` → `0.1.2` |

Vercel publica el sitio por su cuenta con cada merge.

## Contribuir

1. Hacé un fork y creá una rama.
2. Usá [Conventional Commits](https://www.conventionalcommits.org/).
3. Antes del pull request, corré `npm run lint`, `npm run test:run` y `npm run build`.

Si encontrás un error de cálculo, [avisá con esta plantilla](https://github.com/fcireza/simulator-contract-uy/issues/new?template=error.md). Es pública: usá montos de ejemplo y, si podés, sumá la fuente oficial.

## Apoyar el proyecto

Si te sirvió, podés [invitarme un café](https://link.mercadopago.com.uy/donafcdev) o darle una estrella al repo.

## Licencia

[MIT](LICENSE). Desarrollado por [@fcireza](https://fcireza.vercel.app) · [GitHub](https://github.com/fcireza) · [LinkedIn](https://linkedin.com/in/federico-cireza/)
