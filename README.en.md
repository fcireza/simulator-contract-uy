<p align="center"><img src="brand/png/banner.png" alt="Contract Simulator, income simulator for IT contractors in Uruguay" width="760"></p>

[Español](README.md) | English

**Enter what you invoice and see what you keep.** **Contract Simulator** is an open-source income simulator for **IT contractors in Uruguay**: it works out your monthly net income after IRPF, BPS, FONASA and IRAE, and compares **Unipersonal** (sole proprietorship), **SAS with Caja Profesional** and **SAS without Caja** (simplified company, with or without the professionals' pension fund). Free, no sign-up, and your data stays in your browser.

<p align="center">
  <a href="https://github.com/fcireza/simulator-contract-uy/releases/latest"><img src="https://img.shields.io/github/v/release/fcireza/simulator-contract-uy?style=flat-square&color=F2BE3B&label=release" alt="Latest release"></a>
  <a href="https://github.com/fcireza/simulator-contract-uy/actions/workflows/release.yml"><img src="https://img.shields.io/github/actions/workflow/status/fcireza/simulator-contract-uy/release.yml?branch=main&style=flat-square&label=CI" alt="CI status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/fcireza/simulator-contract-uy?style=flat-square" alt="MIT license"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Unipersonal-IRPF-0E2A4E?labelColor=0E2A4E&color=4B8CC8&style=for-the-badge" alt="Unipersonal, with IRPF">
  <img src="https://img.shields.io/badge/SAS-with%20or%20without%20Caja-0E2A4E?labelColor=0E2A4E&color=F2BE3B&style=for-the-badge" alt="SAS with or without Caja Profesional">
  <img src="https://img.shields.io/badge/values-2026-0E2A4E?labelColor=0E2A4E&color=235E9D&style=for-the-badge" alt="2026 values">
  <img src="https://img.shields.io/badge/free%20%C2%B7%20no%20sign--up-0E2A4E?labelColor=0E2A4E&color=8E8E93&style=for-the-badge" alt="Free, no sign-up">
</p>

<p align="center"><img src="doc/images/simulador.png" alt="The simulator: a sentence to fill in with your case and a receipt with each contribution, the taxes and what you keep" width="760"></p>

<p align="center">
  <a href="https://simulator-contract-uy.vercel.app/en"><b>Open the simulator</b></a> · <a href="https://simulator-contract-uy.vercel.app/en/guide">Read the guide</a> · <a href="https://simulator-contract-uy.vercel.app/en/unipersonal-vs-sas">Unipersonal vs SAS</a> · <a href="https://simulator-contract-uy.vercel.app/en/irpf-for-contractors">IRPF for contractors</a> · <a href="https://github.com/fcireza/simulator-contract-uy/issues/new?template=error.md">Report an error</a>
</p>

> Results are estimates and do not replace an accountant. See the [limitations](#limitations). The site is in English and [Spanish](https://simulator-contract-uy.vercel.app); the documentation is in Spanish.

## Quick install

There is nothing to install to use it: open [simulator-contract-uy.vercel.app/en](https://simulator-contract-uy.vercel.app/en). To run it on your machine you need Node.js 24 (`.nvmrc`):

```sh
git clone https://github.com/fcireza/simulator-contract-uy.git
cd simulator-contract-uy
npm ci
npm run dev        # http://localhost:5173
```

## Documentation

In Spanish:

- [User manual](doc/02-manual-usuario.md): every input, how the result is calculated and an example.
- [Dollar exchange rate](doc/03-cotizacion-dolar.md): where it comes from and its rules.
- [Audit](doc/04-auditoria-2026-12.md): the 2026 rules with their official sources (DGI, BPS and IMPO).
- [Goals](doc/01-objetivos.md): what the project aims for and its limits.

## How to use it

1. **Fill in the sentence:** "I invoice US$ 3,000 a month as a Unipersonal…". Tap the highlighted parts to change them. With "I want to take home" it works out how much you have to invoice.
2. **Check your receipt:** it updates as you type, with each contribution and tax on its own line and what you keep.
3. **Try other paths:** another regime, 20% more, one more child or an accountant, with the difference in plain sight.

More in the [user manual](doc/02-manual-usuario.md).

## Settings

In the sentence, under **More details** and in the currency bar you can change:

- the **currency** amounts are shown in and the **exchange rate**, which loads by itself;
- your **clients** and **expenses**, such as accountant and invoicing;
- **family and health**: spouse, children and FONASA coverage from another job;
- **contributions and degree**: BPS or Caja Profesional category and Fondo de Solidaridad;
- the **SAS**: IRAE exemption and notary.

Every input and its effect are explained in the [manual](doc/02-manual-usuario.md#datos-que-cambian-el-resultado).

## Regimes

| Regime | Taxes | Contributions |
| --- | --- | --- |
| **Unipersonal** | IRPF (personal income tax) | Pension by BPS category, and FONASA (health) |
| **SAS without Caja** | IRAE (corporate income tax) and dividends | Administrator's BPS and FONASA |
| **SAS with Caja** | IRAE and dividends | Caja Profesional by category |

### Limitations

- It uses 2026 values. The BPC (the tax reference unit) and the rates change every year.
- Unipersonal starts from the minimum BPS category. Check with an accountant which one applies to you.
- SAS and Caja Profesional figures are approximate.
- It does not cover other income, notional or minimum IRAE, wealth tax or the annual tax return.

## Development

Built with React 19, TypeScript, Vite, Tailwind CSS 4 and Vitest.

| Command | What it does |
| --- | --- |
| `npm run test:run` | Runs the tests once |
| `npm test` | Tests in watch mode |
| `npm run lint` | ESLint |
| `npm run format` | Formats with Prettier |
| `npm run build` | Builds and writes each page's HTML to `dist/` |
| `npm run preview` | Serves the local build |

### Donation button

The link comes from the `VITE_DONATION_URL` environment variable, which Vite reads at build time. Without it, the button is not shown. To see it locally:

```sh
VITE_DONATION_URL=https://example.com/donate npm run dev
```

### Updating the yearly values

BPC, BFC, CPE, rates and categories are in [`src/data/taxParameters.ts`](src/data/taxParameters.ts). Change them there together with `TAX_YEAR` and adjust the expected values in the tests. Update the guide date as well: `GUIDE_UPDATED` in [`src/seo/routes.ts`](src/seo/routes.ts) and `lastmod` in [`public/sitemap.xml`](public/sitemap.xml).

### Pages and languages

URLs, titles and descriptions are in [`src/seo/routes.ts`](src/seo/routes.ts), and the language comes from the URL. A new page needs its Spanish and English versions, both listed in [`public/sitemap.xml`](public/sitemap.xml). If you change a text of the guide, change it in [`guideData.ts`](src/data/guideData.ts) and in [`guideData.en.ts`](src/data/guideData.en.ts).

### Versions

Every merge to `main` that passes the checks publishes a tag and a [release](https://github.com/fcireza/simulator-contract-uy/releases) by itself. Vercel deploys the site separately. The number comes from the commits:

| Commit | Version |
| --- | --- |
| `feat: ...` | `0.1.1` → `0.2.0` |
| `feat!: ...` or `BREAKING CHANGE:` | `0.1.1` → `0.2.0`; from 1.0 on, `1.2.3` → `2.0.0` |
| Anything else | `0.1.1` → `0.1.2` |

### Contributing

1. Fork the repo and create a branch.
2. Use [Conventional Commits](https://www.conventionalcommits.org/).
3. Before the pull request, run `npm run lint`, `npm run test:run` and `npm run build`.

If you find a calculation error, [report it with this template](https://github.com/fcireza/simulator-contract-uy/issues/new?template=error.md). It is public: use sample amounts and, if you can, add the official source.

## License

Copyright © 2026 Federico Cireza. [MIT](LICENSE): use it, change it and share it, keeping the copyright notice.

---

<p align="center">
  <strong>Enter what you invoice and see what you keep.</strong><br>
  If it helped you, leave a ⭐ on <a href="https://github.com/fcireza/simulator-contract-uy">GitHub</a>.
</p>
<p align="center"><img src="public/logo.svg" alt="Contract Simulator" width="60"></p>

<p align="center"><sub>By <a href="https://github.com/fcireza">@fcireza</a> · <a href="https://fcireza.vercel.app">Web</a> · <a href="https://linkedin.com/in/federico-cireza/">LinkedIn</a></sub></p>
