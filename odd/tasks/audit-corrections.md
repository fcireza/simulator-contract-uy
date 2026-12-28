# Audit corrections: tax engine, UI, SEO, repository

Branch `feat/general` (renamed from `audit/bugs-and-seo`), base `742c7c5`. Findings and sources: `doc/04-auditoria-2026-12.md`.
Delivery: work-unit commits on the branch. No push, no PR, no GitHub settings change without the user's word.

## Specs

- **S1 Constants.** One module `src/data/taxParameters.ts` owns every yearly value: year 2026, BPC 6864, BFC 1847.96, CPE 6858, retirement 22.5% + FRL 0.1% (personal part 15% + 0.1%), Caja rate by year {2026: 20.5%, 2027: 21.5%, 2028+: 22.5%}, BFC categories 11/15/20/25/30/36/42/48/54/60, Caja notional salaries (January 2025 values, licensed before 2026) 34660/65565/92916/116552/136470/152872/165708/174761/180255/182018, dividend rate 7%. No other module repeats them. The calculation year defaults to the current calendar year and is injectable; no hardcoded 2026 in age or rate logic. When the current year is later than the parameters' year, the UI says the values are from 2026.
- **S2 Unipersonal retirement.** `round(categoryBfc * BFC * 0.226)`; category selectable, default 11 BFC. Independent of billing. 11 BFC = 4594, 15 BFC = 6265.
- **S3 FONASA, unipersonal.** Base = 70% of billing without VAT, no cap. Base up to 2.5 BPC: 3%, 5% with spouse. Above: 4.5%; children 6%; spouse 6.5%; spouse and children 8%. The children surcharge is flat, any number, disabled or not. Minimum `round(0.75 * CPE)` = 5144 unless the user has other FONASA coverage. Zero income gives zero contributions of every kind, so an empty simulation does not go negative.
- **S4 IRPF, independents (DGI 2026 spreadsheet).** scale(70% of gross) minus deductions x rate, floor 0, rounded. Rate 8% when gross > 15 BPC, else 14%. Deductions: personal retirement 15% + FRL 0.1% of the notional base, FONASA paid, Fondo and its additional, children 20 BPC/12 each, 40 BPC/12 if disabled. No 6% increase. Contributions do not reduce the scale base.
- **S5 Fondo de Solidaridad.** Career `under4`, `fourPlus` (default) or `udelar5plus`. Gross > 8 BPC and 5 to 9 years since graduation: 0.5 BPC a year for `under4`, else 1 BPC; from 10 years: 1 and 2 BPC. Nothing before year 5 nor from year 30 on (25 years of contributions). Additional 5/6 BPC a year only for `udelar5plus` with gross > 6 BPC, same years. Monthly = annual / 12. Unipersonal only.
- **S6 SAS sin Caja.** Administrator: `round(15 BFC base * 0.226)` = 6265 (category selectable, minimum 15) plus fixed monthly FONASA by family from the BPS 2026 Industria y Comercio table: no spouse/no children 4239, children 4908, spouse 5131, spouse and children 5800; 0 with other coverage. By analogy, flagged in the UI as an estimate.
- **S7 SAS con Caja.** Caja = Caja rate of the year x notional salary of the selected category, default 2nd. Category 2 in 2026 = 13441. Independent of billing.
- **S8 IRAE and dividends.** IRAE 25% of (income - monthly deductible services); contributions are not deducted (unconfirmed, conservative). Exemption is `none` or `full`; `partial` is removed and a stored `partial` reads as `none`. Dividend tax 7% of (income - services - contributions - IRAE) when positive and exemption is `none`; 0 when `full`. New result field, shown as its own line, included in totals and effective rate.
- **S9 Escribana.** One-off SAS cost: never subtracted from the monthly net nor from the IRAE base; reported separately as "Pago único". Never sent nor shown for Unipersonal.
- **S10 Reverse.** Same rules through the same forward function: returns the smallest gross found by bisection whose net reaches the target within 1 UYU. No second copy of the tax rules.
- **S11 Golden values, rate 40, exterior, no services, default category, year 2026.**
  Unipersonal single: 120000 -> retirement 4594, FONASA 5144, IRPF 3706, net 106556; 200000 -> 4594, 6300, 15347, net 173759; 320000 -> 4594, 10080, 35386, net 269940. Spouse + 2 children at 200000 -> FONASA 11200, IRPF 13125, net 171081.
  SAS sin Caja at 200000: 6265 + 4239, IRAE 50000, dividends 9765, net 129731; `full`: net 189496. SAS con Caja at 200000: 13441, IRAE 50000, dividends 9559, net 127000.
- **S12 Forms (audit F3-F8, F10, F12-F19).** Unchecking "Hijos a cargo" clears both counts and the count can be retyped. Costs, BPC and rate must be finite and non-negative (rate and BPC positive), with a visible error; never NaN. es-UY numbers: "5.000" and "5,000" are 5000, "39,5" and "39.5" are 39.5, "1.234,56" is 1234.56. An empty income is an error in both currencies. UYU converts with the rate in the form, without rounding through integer USD. Results use the rate they were calculated with. Changing any input clears the result and the comparison. Clicking the active currency does nothing. The regime is one shared state for both modes. A rate the user did not edit follows the fetched one. VAT is shown as added on the invoice, not as a deduction, equally in all regimes. `dark:` follows the app toggle. Wrong-shaped stored data falls back to defaults. The rate fetch has a timeout and accepts only finite positive numbers. "Limpiar datos" keeps the dark mode choice.
- **S13 Texts and accessibility.** Guide, tooltips and docs match S2-S9 (no 12.5% BPS, no 15 BPC cap, no per-year child amounts, no income-based Fondo). Every field has an associated label; the Caja switch has name and state; accordions `aria-expanded`; toggles `aria-pressed`; dialogs trap and restore focus and close on Escape; tooltips reachable by keyboard. The regime comparison says that SAS and Caja figures are estimates to confirm with an accountant, as is the minimum BPS category.
- **S14 SEO.** URLs `/`, `/guia`, `/acerca` with real links, Back and reload working. Static HTML with full content per route at build. Per route: one `h1`, Spanish title, description, canonical, Open Graph and Twitter tags. 1200x630 image, `robots.txt`, `sitemap.xml`, `WebApplication` JSON-LD, `lang="es-UY"`, touch icon and manifest. Collapsed guide content stays in the HTML. Unknown URLs still answer 404. No new runtime dependency.
- **S15 Repository.** Footer link to `simulator-contract-uy`; MIT `LICENSE`; README, `doc/01`-`03` up to date with the app link; CI runs lint and format check; Node version declared and tests pass on it; `.atl/skill-registry.md` untracked; unused Next.js skills removed; dev server local by default; `npm audit` clean without major upgrades where possible.
- **S16 CI/CD.** Every merge to `main` that passes the checks creates a tag and a published release: breaking or `feat` is a minor below 1.0, anything else a patch. Re-runs do not release twice. Least permissions, actions pinned by SHA, timeouts, Dependabot.
- **S17 README and brand.** README understandable at a glance, following ceibo-cap and ceibo-shot: banner, badges, screenshot, how to use, limits. The existing logo is adapted (no empty margin, app icons, banner) and a repository social preview is generated.
- **S18 Architecture and UX/UI.** Audit both; fix the defects that do not depend on a redesign; propose the rest as a design. After calculating, the net is in view. Money uses es-UY format. No axe-core WCAG 2.2 AA violations.

## Tasks

- [x] T1 Tax engine and its tests. S1-S11. Worker. Commit: 163544f
- [x] T2 Forms, results, texts, accessibility. S1 notice, S9, S12, S13. Worker, after T1. Commit: c6c6fed
- [x] T3 Routes, prerender and metadata. S14. Worker, parallel with T1. Commit: 7ccdcc0
- [x] T4 Repository, docs and dependencies. S15. Inline. Commit: 38e1d1c, 0b38978 and the docs commit
- [x] T6 CI/CD audit and automatic release. S16. Inline. Commit: 957c91d
- [x] T7 README, logo variants, previews. S17. Inline. Commit: the docs commit
- [x] T8 Architecture audit and direct fixes. S18. Inline. Commit: 67d8850
- [x] T9 UX/UI audit, direct fixes and design proposals. S18. Inline. Commit: 67d8850
- [ ] T5 Full checks, browser check, RDD review and branch audit. Inline and verifier.

## Log

- L1 User, 2026-12-28: "Genera una rama, y aplica una auditoria a todo el proyecto. Tanto a nivel de fallo, como SEO (codigo y repo)". Then: "hace un research para Uruguay si falta informacion". Then: "empieza a corregir todo, luego aplica un rdd y una audtoria sobre los cambios de la rama".
- L2 Sources rechecked: dividends 7% (Título 7, art. 37 B); FONASA minimum is 75% of CPE (BPS 2026 report) and CPE is 6858 (BPS current values), so 5144 replaces the secondary-source 5020.
- L3 Decisions by the agent: the escribana fee leaves the monthly net; SAS FONASA uses the published Industria y Comercio amounts by analogy; Caja values are January 2025 because the 2026 pesos were not found.
- L4 User, 2026-12-28: "cambia el nombre de la rama a feat/general. Y agrega una auditoria para los CI/CD para mejorarlos, que con cada marge a mian sea automatica la Release y Tag, un README entendible. Puedes validar los proyecto de Ceibo-* para esto ultimo, el logo del simulator ya esta en el repo adaptemoslo a lo necesario y generemos la preview para el ismo".
- L5 Decision by the agent: unlike Ceibo, docs or chore merges also release (a patch), because the user asked for a release on every merge. Release notes stay GitHub-generated, as in v0.0.1 to v0.1.1.
- L6 User, 2026-12-28: "Si, debe exigir el CI. Ademas audita la arquitectura y UX/UI, si ves necesario crea un design con los cambios".
- L7 Design: `design/simulador-ux/` with 01-resultado-en-vivo (recommended), 02-comparar-primero and 03-recibo. Not implemented; the user chooses.
- L8 User, 2026-12-28: run `gentle-ai sync` and then the RDD; no redesign for now.
- L9 Independent branch audit: engine confirmed by hand on 20+ cases and 162 reverse targets. Fixed: a three-decimal exchange rate read as thousands, a possible missing release with three quick merges (release.yml with `queue: max`), stale docs. Known limits: the prerendered page is dark until JavaScript loads; editing a converted amount can read "25,325" as thousands (S12 rule).
- L10 The native review refused the whole branch (lens_context_budget_exceeded), so it runs on a chain of slices with the final content.
- L11 Native review, first chain: engine, CI, form state and form fields approved. Routing and results asked for corrections that came from the split (`vercel.json`, the dialog navigation and the removed "partial" exemption were in other slices), plus one valid: Cloudflare tunnel access to the dev server, restored. Fixed from its advisories: a late exchange rate no longer drops the result, a section no longer closes while its field is corrected, pesos are never labelled as dollars.
