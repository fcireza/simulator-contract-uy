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

## Tasks

- [ ] T1 Titles and headings. S1-S2. Inline.
- [ ] T2 Topic pages. S3. Inline.
- [ ] T3 English site. S4. Inline.
- [ ] T4 Docs and checks. S1-S4. Inline.

## Log

- L1 User, 2026-12-30: "Solucioname estos puntos y mergea a main:" followed by "Lo que mejoraría en el código, por impacto:" and the four points quoted in S1-S4.
