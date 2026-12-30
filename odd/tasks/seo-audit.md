# SEO audit fixes

Branch `fix/seo-audit`, base `fix/remove-donation-link`. The tax engine and its values do not change.

## Specs

- **S1 Hydration.** The prerendered page is hydrated (`hydrateRoot`), not replaced. The first render uses the defaults and stored data loads right after. A saved light mode shows from the first paint. No hydration errors, also after the year changes.
- **S2 Guide headings.** Every regime and tax is an `h3`; no level is skipped.
- **S3 Guide sources.** Each section links its official source (DGI, BPS, IMPO). Sections about the app link to the simulator instead of citing the app as a source.
- **S4 Guide trust.** Visible author and update date, and a link to the simulator.
- **S5 Stale text.** The "Situación Familiar" section describes the current interface.
- **S6 Anchors.** `/guia#irpf` opens and shows that section, on load, from a link and on hash change.
- **S7 Home.** A short text explains the three regimes and their taxes, with links to the guide sections.
- **S8 Structured data.** `WebSite` and `WebApplication` only on the home page, `Article` on the guide.
- **S9 Hosting.** Long cache for `/assets`, `/guia/` redirects to `/guia`, `lastmod` for the guide in the sitemap.
- **S10 2027 values.** Load them in `src/data/taxParameters.ts` once DGI and BPS publish them.

## Design

- **Hydration (S1).** `src/entry-server.tsx` and `src/main.tsx` render the same tree (`StrictMode` > `App` + `Analytics`), or `useId` differs. `main.tsx` calls `hydrateRoot` with `serverPath={toRoutePath(location.pathname)}` when `#root` has children and `createRoot` otherwise (`npm run dev`).
- A `useHydrating()` hook, `useSyncExternalStore(noop, () => false, () => true)`, is true only on the server and in the hydration render. `usePersistedState` and `useDarkMode` start from the default while it is true and read storage in the next render; otherwise they read it in the initializer as today. Defaults are never written to storage before the stored value is loaded, also under StrictMode.
- `simulators.tsx` uses `TAX_YEAR` as the current year while hydrating.
- A small inline script right after `#root` in `index.html` removes the `dark` class of the app root when `simulator-it-dark-mode` is `"false"`; that element gets `suppressHydrationWarning`.
- **Structured data (S8).** `src/seo/routes.ts` owns the JSON-LD per route, `renderHead` prints it (with `<` escaped) and `applyHead` replaces or removes it on client navigation. It leaves `index.html`.
- **Hosting (S9).** `vercel.json`: `trailingSlash: false` and `Cache-Control: public, max-age=31536000, immutable` for `/assets/(.*)`. The sitemap `lastmod` of the guide equals `GUIDE_UPDATED`; a test pins it. No `lastmod` for the other pages.
- **Guide (S2, S6).** One `GuideCard` component replaces the three copies of the toggle; its button is inside an `h3`. The card wrapper (never hidden) has the anchor id: `unipersonal`, `sas-con-caja`, `sas-sin-caja`, `bps`, `fonasa`, `irpf`, `irae`, `iva`, `family`, `fondo-solidaridad`, `bpc`, `simulacion`, `reverse`, `compare`. Panel ids keep the `guide-` prefix. The hash is read on mount and on `hashchange`; unknown hashes are ignored; after opening, the card scrolls into view.
- `Link` takes an optional `hash` and `navigate` an optional hash; without it both behave as today.
- **Sources (S3).** `source` becomes a list of `{ label, url }`, rendered as links that open in a new tab and say so, as in `Footer.tsx`. All these answered 200 on 2026-12-29: intro https://www.bps.gub.uy/10305/aporte-jubilatorio.html; bps https://www.bps.gub.uy/6665/industria-y-comercio.html; fonasa https://www.bps.gub.uy/bps/file/24270/1/tributacion-y-recaudacion-de-contribuciones-especiales-de-seguridad-social.pdf; irpf https://www.gub.uy/direccion-general-impositiva/politicas-y-gestion/simulador-irpf-bimestral-dependiente-2026-0; irae https://www.impo.com.uy/bases/todgi-2023/4-2024 and https://www.impo.com.uy/bases/todgi-2023/7-2024; iva https://www.impo.com.uy/bases/todgi-2023/10-2024 and https://www.impo.com.uy/bases/decretos/220-1998/34; family: those of fonasa and irpf; fondo-solidaridad https://www.impo.com.uy/bases/leyes/16524-1994/3; bpc https://www.bps.gub.uy/bps/valores.jsp?contentid=5478. The label names what the page is.
- **Trust (S4).** Under the guide title: author linked to `AUTHOR.url`, `<time>` with `GUIDE_UPDATED`, "valores de" `TAX_YEAR`, and a link to the simulator. `/acerca` names the author too.
- **Home (S7).** A section after `OtherPaths`, always rendered: an `h2`, one short text per regime with a link to its guide card, and links to the taxes. Figures come from `taxParameters.ts`. It uses the semantic colors and works from 320 px.

## Tasks

- [x] T1 Hydration. S1. Worker. Commit: 393ba1f
- [x] T2 Guide and home. S2-S7. Worker. Commit: 7c2f9f1
- [x] T3 Head, sitemap and hosting. S8-S9. Worker. Commit: 393ba1f
- [ ] T4 2027 values. S10. Blocked: not published on 2026-12-29.

## Log

- L3 Evidence, 2026-12-29: full suite 395 passed; production build checked in headless Chrome: no hydration errors on the three pages nor with the clock in 2027, stored values and light mode kept, anchors open and scroll, no overflow at 320 px.
- L4 Known limit: text typed before the JavaScript loads is still replaced by the default or stored value. `vercel.json` can only be verified on a deployment.

- L1 User, 2026-12-29: "Aplica una Auditoria de SEO, ademas actualiza el README en una rama de fixs, para que no figure el link de donacion en cualquier seccion del repo".
- L2 User, 2026-12-29, about the ten findings of the audit: "Hace todos en esa rama".
