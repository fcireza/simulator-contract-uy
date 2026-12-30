# SEO: titles, topic pages and English site

Branch `feat/seo-topics-english`, base `main`. The tax engine and its values do not change.

## Specs

- **S1 Home title.** "Título de la home: no incluye "calculadora" ni "ingreso neto". Propongo "Calculadora de ingreso neto para contractors IT en Uruguay"."
- **S2 Guide headings.** ""Estructuras Detalladas" o "Impuestos" no dicen de qué tratan. Funcionarían mejor "Unipersonal o SAS: diferencias" y "Cuánto IRPF, BPS y FONASA paga un contractor". El título principal tampoco menciona Uruguay."
- **S3 Topic pages.** "Una página propia para "Unipersonal vs SAS" y otra para "IRPF para contractors" apuntarían a búsquedas concretas."
- **S4 English site.** "Versión en inglés del sitio: el README ya la tiene, pero las tres páginas del sitemap están en español."

## Design

- `src/seo/routes.ts` owns every URL with its page and locale; `pathFor(page, locale)` gives the URL of a page. Spanish: `/`, `/guia`, `/unipersonal-vs-sas`, `/irpf-para-contractors`, `/acerca`. English: `/en`, `/en/guide`, `/en/unipersonal-vs-sas`, `/en/irpf-for-contractors`, `/en/about`. Existing URLs and guide anchors stay.
- The locale comes from the route. Each component keeps its two texts side by side; the guide has `guideData.ts` and `guideData.en.ts`.
- Each page has `hreflang` links (`es`, `en`, `x-default` to Spanish), its own `<html lang>`, canonical and structured data.
- The language link is a normal page load, so the simulator starts again from the stored values. Stored amounts are shown in the format of the page ("3.000" or "3,000").
- Figures in the topic pages come from the engine and `taxParameters.ts`.

### Routes and head (T3 base, used by T2)

- `ROUTES: Record<RoutePath, { page, locale, title, description }>` with `page` one of `home | guide | structures | irpf | about` and `locale` `es | en`. `ROUTE_PATHS` lists the ten URLs, Spanish first. `toRoutePath` keeps sending unknown paths to `/`.
- `useLocale()` reads the locale of `useRoute()`; the context default stays `/`, so components rendered alone are Spanish. `App` picks the view by `page`.
- `getHeadTags`: canonical, `hreflang` alternates with `hreflang` as the FIRST attribute (`applyHead` selects by the first one), `og:locale` `es_UY` / `en_US`, translated image alt. `applyHead` also sets `document.documentElement.lang`. JSON-LD: `WebSite`/`WebApplication` on both homes, `Article` on guide, structures and irpf, with `inLanguage` `es-UY` / `en`; new pages are published on 2026-12-30.
- `scripts/prerender.mjs` creates folders and replaces `<html lang="es-UY">` with the locale of the page; it must fail if the marker is missing, like the other markers.
- Sitemap: the ten URLs in `ROUTE_PATHS` order; `lastmod` = `GUIDE_UPDATED` on guide, structures and irpf in both languages.

### Texts and numbers

- One `TEXT = { es, en }` per component. The English of Uruguayan terms keeps the name and explains it once (Unipersonal = sole proprietorship; SAS = simplified company; Caja Profesional = professionals' pension fund; IRPF = personal income tax), as in `README.en.md`.
- `src/utils/format.ts` functions take a REQUIRED `locale`, so the compiler finds a forgotten call: `es` formats as `es-UY`, `en` as `en-US`. Engine and `parseNumber` do not change: "3.000" and "3,000" both read as 3000.
- `buildRequest`, `amountIn`, `buildReceipt` and `LEAD_LABEL` give their texts in the locale. Spanish texts stay byte for byte as they are.
- Storage keys and stored formats do not change. A stored amount that is exactly the other language's format of its number is shown in the format of the page; anything else is left as typed.
- The language link is in the navbar on every page: a plain `<a hreflang lang>` to the same page in the other language, 44 px target, accessible name in the target language ("English" / "Español"), visible text "EN" / "ES". No horizontal overflow at 320 px.
- `ErrorBoundary`, footer, issue template, tooltips, `aria-label`s and `sr-only` texts are translated too. English anchors in the guide use the same ids.

### Topic pages (T2)

- `structures`: h1 "Unipersonal o SAS para contractors IT en Uruguay". Answer first, then: comparison table (existing `comparisonTableRows`), net per month by income for the three regimes without and with total IRAE exemption (engine, same assumptions as `incomeRules`), what each one pays, what to check with an accountant, sources, links to simulator, guide and the other topic page.
- `irpf`: h1 "IRPF para contractors IT en Uruguay". Answer first (who pays it, on which 70%), then: brackets table in BPC and pesos, deductions, a worked example step by step whose lines match the engine, IRPF per month at US$ 3.000, 5.000 and 8.000, what a SAS pays instead, sources, links.
- Content is original for these pages, not a copy of the guide cards, and always visible (no toggles). No tax claim that is not already in `guideData.ts`, `doc/04-auditoria-2026-12.md` or the engine. Any sentence that says which regime leaves more must be true for the computed figures and pinned by a test.
- Same author, date and disclaimer as the guide. Links to both pages from the footer (all pages) and from the matching section of the guide, outside the cards.

## Tasks

- [x] T1 Titles and headings. S1-S2. Inline. Commit: cc204bb
- [x] T2 Topic pages. S3. Worker. Commit: a22539f
- [x] T3 English site. S4. Worker. Commit: a22539f
- [x] T4 Docs and checks. S1-S4. Inline.

## Log

- L1 User, 2026-12-30: "Solucioname estos puntos y mergea a main:" followed by "Lo que mejoraría en el código, por impacto:" and the four points quoted in S1-S4.
- L2 Evidence, 2026-12-30: 492 tests passed; the ten built pages have their own lang and title, and none overflows at 320 and 390 px in the browser.
- L3 Independent verification, 2026-12-30: S1-S4 pass, no Spanish regressions. Its two wording defects (deductions read as taken from the base; an unsourced claim about who pays Fondo de Solidaridad) are fixed.
- L4 Native review did not start: `lens_context_budget_exceeded`, the change is larger than its budget.
