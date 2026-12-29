# Redesign: phrase and receipt (artboard 08)

Branch `feat/redesign`, base `feat/general` (PR #7). Visual spec: `design/simulador-ux/08-frase-y-recibo.html`, colors Tinta + celeste (dark, default) and Día (light).
The tax engine (`src/utils/taxCalculator.ts`, `src/data/`) does not change. Slices: T0+T1 shell, T2 simulator, T3 images.

## Specs

- **S1 Tokens.** Use the semantic utilities of `src/index.css` (`bg-canvas`, `bg-surface`, `bg-raised`, `bg-paper`, `bg-hill`, `bg-field`, `border-line`, `border-edge`, `text-ink`, `text-muted`, `text-key`, `bg-key`, `text-on-key`, `text-up`, `text-down`, `font-round` for headings, buttons, phrase and big numbers). They follow the mode, so new code needs neither `dark:` nor `darkMode ?` for them. The palette pickers of the artboard ("Fondo", "Color") are demo only and are not implemented.
- **S2 Header.** Logo and name (name visually hidden on narrow phones), nav pill with "Simulador" and "Guía" with `aria-current`, and a round light/dark button at the right with a sun or moon icon and the names "Cambiar a modo claro" / "Cambiar a modo oscuro". The nav fits at 320 px without a menu button. Real links as today.
- **S3 Footer.** `SunOfMay` rising exactly to its middle behind the hill; "¡Suerte con esa factura!"; "Tus datos quedan solo en tu navegador: no los vemos ni los guardamos."; buttons 48 px high: "Invitame un café" (href `VITE_DONATION_URL` trimmed; not rendered when missing or empty, the rest stays) and "Avisar de un error" (GitHub `issues/new` with the prefilled title and body of the artboard); then "Desarrollado por @fcireza" (https://fcireza.vercel.app) with the GitHub icon (repo) and the LinkedIn icon (https://linkedin.com/in/federico-cireza/) beside it. All external links open in a new tab with `rel="noopener noreferrer"` and say so to screen readers. A link to `/acerca` stays in the footer, since the nav no longer has it. The floating donation button is removed.
- **S4 Guide and About.** Same texts and behavior, restyled with the S1 tokens, cards and rounded headings. No text on a color below WCAG AA in either mode.
- **S5 Phrase.** The main sentence and "Más detalles" of the artboard, with every current input: mode, amount, regime, children, spouse, accountant and its cost, e-invoicing and its cost, clients, escribana and its cost (SAS), IRAE exemption (SAS), disabled children and other FONASA (not SAS con Caja), BPS category (Unipersonal from 11 BFC, SAS sin Caja from 15), Caja category (SAS con Caja), graduation year and career (Unipersonal), BPC. "Más detalles" shows how many of its options differ from the default. The state stays in `useSimulationForm` with the same storage keys, so stored data keeps working. Start from `src/components/simulator/CasePhrase.tsx`. In light mode the fixed text is `text-muted` and what can be edited is `text-ink` on `bg-field`; in dark mode the fixed text is `text-ink`. Selects have rounded corners; typed inputs have none.
- **S6 Currency and rate.** Pill "US$ dólares" / "$ pesos" and "1 dólar = $ [rate]" with "cotización de hoy" when it is the fetched one, "volver a X" when edited, and an honest text when the fetch failed and the default is used. "?" tooltip: "Es la cotización de referencia de ExchangeRate-API. Se actualiza una vez por día y la traemos cada vez que abrís la página. Si usás otra, escribila." Hover, focus and tap open it; Escape, blur and a press outside close it. Converting keeps the typed amount exact (`amountIn`), never through rounded dollars.
- **S7 Live receipt.** No "Calcular": the result updates while typing. With an invalid field its error is visible (`role="alert"`, tied to the field with `aria-describedby` and `aria-invalid`), its section stays open, and no figures from invalid data are presented as current. The receipt has the folded paper, the `SunOfMay` in the header (big, 70% opacity, never under the title), "Facturás", one line per contribution, tax and cost, "Te queda" with its percentage, the big number ("Te quedan" or "Tenés que facturar") and the same amount in the other currency. The lines add up to the total after rounding. VAT and the escribana ("una sola vez") are notes outside the net. When contributions exceed the income it says so. "Valores de 2026" uses `TAX_YEAR`; when the current year is later, the existing notice of outdated values stays. A polite live region announces the net about 800 ms after the last change.
- **S8 Other paths.** "Probá otros caminos" as in the artboard: the other two regimes, 20% more, one more child, with or without accountant. Each card shows the result and the difference and applies the change when pressed, then brings the receipt into view. The note says that SAS and Caja figures are estimates and that the BPS category starts at the minimum: confirm with an accountant.
- **S9 Reset.** "Empezar de nuevo" clears the stored simulation and keeps the light/dark choice.
- **S10 Quality.** Nothing overflows from 320 px up, visible focus, `prefers-reduced-motion` respected, targets of 44 px except the selects and inputs inside sentences, one `h1` per page, SSR prerender works (no `window` in render). Old components, tests and helpers that nothing uses are deleted. Tests keep every still-valid guarantee (tax golden values, storage, late rate, es-UY numbers), rewritten for the new interface.

## Tasks

- [x] T0 Tokens and `SunOfMay`. S1. Inline.
- [ ] T1 Shell: header, footer, guide, about. S1-S4, S10. Worker, parallel with T2.
- [ ] T2 Simulator. S1, S5-S10, and `doc/02-manual-usuario.md`. Worker, parallel with T1.
- [ ] T3 README, screenshot, social preview and Open Graph image. Inline, after T1 and T2.
- [ ] T4 Full checks, browser check, review and push. Inline.

## Log

- L1 User, 2026-12-29: "Bien, implementa el design 08 / actualiza el preview / Y sube los cambios".
- L2 Agent decision: Tinta with celeste, the artboard default, proposed twice to the user and not objected.
- L3 Agent decision: S7 replaces the "Calcular" flow and S8 the comparison dialog, because artboard 08 has neither.
