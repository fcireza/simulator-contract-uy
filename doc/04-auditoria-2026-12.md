# Auditoría: fallos y SEO

Fecha: 28/12/2026 · Commit base: `742c7c5` · Rama: `feat/general`

Cada hallazgo indica cómo se comprobó:

- **Ejecutado**: reproducido corriendo la app, el motor o un comando.
- **Código**: confirmado leyendo el código, sin ejecutarlo.
- **Verificado**: regla contrastada con la fuente oficial enlazada.
- **Relevado, sin contrastar**: surge de la investigación, pero falta una segunda revisión de la fuente.

## Resumen

| Prioridad | Qué | Por qué |
|---|---|---|
| P0 | Corregir juntos el IRPF (F1) y los aportes (F2) | La app cobra IRPF de menos y aportes de más; la comparación de regímenes no es confiable |
| P0 | Resolver con un contador las preguntas de F2 | La base jubilatoria puede cambiar el resultado de Unipersonal |
| P1 | Corregir los formularios (F3 a F10) | Dan resultados erróneos sin avisar |
| P1 | SEO básico (S1 a S4) | El sitio no tiene descripción, robots, sitemap ni URLs por sección |
| P1 | Preparar 2027 (F11) | El año y la BPC están fijos en 2026 |
| P2 | Repo, dependencias y accesibilidad | Ver las secciones correspondientes |

## Estado de los chequeos

| Chequeo | Resultado |
|---|---|
| Build y tipos | OK |
| ESLint | OK |
| Tests en Node 20 (el de CI) | 181 de 181 |
| Tests en Node 26 | 42 fallan: `localStorage` es `undefined` |
| Prettier (`format:check`) | 14 archivos sin formatear |
| `npm audit` | 24 avisos (2 críticos, 8 altos), todos de desarrollo; 0 en producción |
| Simulación inversa contra directa | Coinciden en los 9 escenarios probados (399 montos cada uno) |

Los tests pasan con el IRPF equivocado: validan la fórmula actual, no la de DGI.

## Fallos: cálculo

Investigación hecha el 28/12/2026. BPC 2026: $6.864. "Verificado" indica que la cita se contrastó con la página oficial; el resto está marcado en F2.

### Efecto conjunto

Unipersonal no profesional que exporta, sin cónyuge ni hijos, sin Fondo de Solidaridad, sin gastos y con FONASA solo por esta actividad. Dólar a $40, categoría mínima de BPS.

| Por mes | US$ 3.000 | US$ 5.000 | US$ 8.000 |
|---|---:|---:|---:|
| Jubilación + FRL | $4.594 | $4.594 | $4.594 |
| FONASA | $5.144 | $6.300 | $10.080 |
| IRPF | $3.706 | $15.347 | $35.386 |
| **Neto con las reglas relevadas** | **$106.556** | **$173.759** | **$269.940** |
| Neto en la app | $99.420 | $172.812 | $278.518 |
| Error de la app | -$7.136 | -$947 | +$8.578 |

La app cobra aportes de más e IRPF de menos. Los errores se compensan en parte: el neto sale bajo en ingresos medios y alto en ingresos altos. **Corregir solo el IRPF empeoraría el resultado en ingresos medios: hay que corregir ambos juntos.**

El IRPF descuenta el 15% personal y el FRL. Incluir también el 7,5% patronal lo bajaría unos $122.

### F1. El IRPF está mal calculado · P0 · Verificado

`src/utils/taxCalculator.ts`, `calculateIRPF` y `calculateNetUnipersonal`. Regla según las fórmulas del [simulador bimestral 2026 de DGI](https://www.gub.uy/direccion-general-impositiva/politicas-y-gestion/simulador-irpf-bimestral-dependiente-2026-0?hrt=14638):

```text
base        = bruto sin IVA × 70%
impuesto    = escala(base)
deducciones = jubilación + FONASA + FRL + Caja + Fondo + hijos
tasa        = 8% si el bruto mensual supera 15 BPC ($102.960); si no, 14%
IRPF        = máximo(0, impuesto - deducciones × tasa)
```

| Punto | App | DGI |
|---|---|---|
| Tasa de 14% u 8% | Sobre todo el ingreso | Solo sobre las deducciones |
| Límite de 15 BPC | Sobre la base neta de aportes, más 6% | Sobre el bruto, antes del 30% |
| Hijos ($11.440 al mes; el doble con discapacidad) | Crédito del 100% | Una deducción más, al 14% u 8% |
| Aportes y Fondo | Restan de la base | Son deducciones |
| Incremento del 6% | Se suma a la base | Solo para sueldos en relación de dependencia |

La escala de tramos de la app es correcta.

### F2. Aportes, Caja, Fondo y SAS · P0

| Tema | App | Regla relevada | Respaldo |
|---|---|---|---|
| Jubilación, Unipersonal | 15% del 70% facturado, tope 15 BPC | Categoría ficta: 22,5% + 0,1% FRL. Mínimo 11 BFC, $4.594 al mes | Verificado: [BPS, montos 2026](https://www.bps.gub.uy/6665/industria-y-comercio.html) y [registro](https://www.bps.gub.uy/6115/registro-de-la-actividad.html) |
| FONASA, tasas | 8% o 9,5%, y +1,5% por cada hijo | Más de 2,5 BPC: 4,5%; con hijos 6%; con cónyuge 6,5%; ambos 8%. Hasta 2,5 BPC: 3%, o 5% con cónyuge | Verificado: [informe BPS 2026](https://www.bps.gub.uy/bps/file/24270/1/tributacion-y-recaudacion-de-contribuciones-especiales-de-seguridad-social.pdf) |
| FONASA, base | 70% facturado, tope 15 BPC | 70% facturado sin IVA; no se encontró ese tope | Base verificada: [BPS](https://www.bps.gub.uy/7524/base-de-calculo.html) |
| FONASA, mínimo | No existe | 75% del CPE si es la única cobertura: $5.144 con el CPE vigente de $6.858 | Verificado: [informe BPS 2026](https://www.bps.gub.uy/bps/file/24270/1/tributacion-y-recaudacion-de-contribuciones-especiales-de-seguridad-social.pdf) y [valores BPS](https://www.bps.gub.uy/bps/valores.jsp?contentid=5478) |
| Caja Profesional | 22,5% del 70% facturado, solo en SAS | 20,5% del sueldo ficto en 2026; 21,5% en 2027 y 22,5% en 2028. No depende de lo facturado | Tasas verificadas: [Decreto 244/025](https://www.impo.com.uy/bases/decretos/244-2025/1) |
| Fondo de Solidaridad | Según ingreso | Según duración de la carrera y años desde el egreso; el ingreso (más de 8 BPC) solo define si se paga | Verificado: [Ley 16.524](https://www.impo.com.uy/bases/leyes/16524-1994/3) |
| Adicional del Fondo | Siempre que hay Fondo | Solo carreras de UdelaR de 5 años o más, con ingreso de más de 6 BPC | Relevado, sin contrastar |
| IRAE por software | Exoneración "parcial" 50% o total | Servicios de desarrollo: 100%, si más del 50% de los costos directos son en Uruguay. No se halló respaldo para el 50% | Verificado: [Título 4](https://www.impo.com.uy/bases/todgi-2023/4-2024?tipoServicio=&verOriginal=1) |
| Dividendos de SAS | No se cobran | 7% de IRPF sobre los que provienen de renta gravada | Verificado: [Título 7](https://www.impo.com.uy/bases/todgi-2023/7-2024?tipoServicio=&verOriginal=1) |
| Aporte del administrador de SAS | 7,5% + FONASA sobre el 70% facturado | Ficto desde 15 BFC o la remuneración real, la mayor | Relevado, sin contrastar |

Montos anuales relevados del Fondo de Solidaridad, sin el adicional:

| Carrera | Años 5 a 9 | Desde el año 10 |
|---|---:|---:|
| Menos de 4 años | $3.432 | $6.864 |
| 4 años o más | $6.864 | $13.728 |

#### Para preguntarle a un contador

1. **¿Un contractor unipersonal puede aportar por la categoría mínima?** BPS pide el mayor valor entre la categoría y "la remuneración percibida", sin aclarar cómo se mide cuando se factura. Es la duda que más mueve el resultado.
2. ¿Un ingeniero en software o egresado de IT debe aportar a la Caja? No se encontró respuesta oficial.
3. ¿Cuáles son los sueldos fictos de la Caja en pesos de 2026? Solo se hallaron a valores de enero de 2025.
4. En una SAS: ¿qué FONASA paga el socio y se deducen del IRAE los aportes del administrador?
5. ¿Conviene modelar el IRAE ficto, el IRAE mínimo y el Impuesto al Patrimonio? La app no los incluye.

#### Cambios para 2027

- **BPC 2027**: no se encontró publicada al 28/12/2026. Debe poder actualizarse en un solo lugar.
- **Caja Profesional**: la tasa pasa a 21,5% el 1/1/2027.
- **Otras reformas**: la búsqueda fue limitada; que no aparezcan no confirma que no existan.

## Fallos: interfaz

| ID | Prioridad | Fallo | Dónde | Comprobado |
|---|---|---|---|---|
| F3 | P1 | Desmarcar "Hijos a cargo" no funciona: con 2 hijos queda marcado. Dos actualizaciones seguidas usan el mismo estado viejo | `Inputs.tsx:313`, `ReverseSim.tsx:305` | Ejecutado |
| F4 | P1 | Un costo vacío muestra "US$ NaN" | `Inputs.tsx:190-192`, `ReverseSim.tsx:194-196` | Ejecutado |
| F5 | P1 | Un costo negativo (-5000) sube el neto de US$ 2.485 a US$ 2.612 | Igual que F4 | Ejecutado |
| F6 | P1 | "5.000" se lee como 5: el neto da US$ 4 | `Inputs.tsx:90,161`, `ReverseSim.tsx:110,165` | Ejecutado |
| F7 | P1 | La escribana marcada en SAS se sigue cobrando en Unipersonal, donde la casilla no se ve: baja US$ 202 | `Inputs.tsx:188`, `ReverseSim.tsx:192` | Ejecutado |
| F8 | P1 | La inversa ignora en el resultado el dólar editado: con 45 y objetivo US$ 2.000 muestra US$ 2.750 de bruto, y son US$ 2.414 | `simulators.tsx`, bloque `reverseResult` | Ejecutado |
| F9 | P1 | La escribana es un pago único según el manual, pero se resta todos los meses | `calculateServiceCosts` | Código |
| F10 | P1 | Un ingreso en UYU se convierte con una cotización distinta a la del campo editado | `Inputs.tsx`, `ReverseSim.tsx` | Código |
| F11 | P1 | El año 2026 está fijo: desde el 1/1/2027 quedan mal los 5 años del Fondo de Solidaridad. También hay que actualizar la BPC | `taxCalculator.ts` (`CURRENT_YEAR`), `Inputs.tsx:368`, `ReverseSim.tsx:363` | Código |
| F12 | P2 | Cambiar familia, ingreso o servicios deja visible el resultado anterior, y "Comparar" mezcla datos nuevos y viejos | `simulators.tsx`, `handleFamilyChange`, `handleCompare` | Código |
| F13 | P2 | Clic en la moneda ya activa la cambia por la otra | `CurrencyToggle.tsx:27,36` | Código |
| F14 | P2 | El régimen elegido en la inversa no pasa a la directa | `ReverseSim.tsx:45` | Código |
| F15 | P2 | Calcular antes de que llegue la cotización deja fijo 39,5 (la API dio 41,42 el día de la auditoría) | `simulators.tsx`, `handleCalculate` | Código |
| F16 | P2 | El IVA se lista como descuento, pero no se resta del neto | `TaxBreakdown.tsx`, `RegimeComparison.tsx` | Código |
| F17 | P2 | Los estilos `dark:` siguen al sistema operativo, no al botón de la app | `index.css` | Código |
| F18 | P2 | Un dato guardado inválido (`simulator-family` = `null`) rompe la app en cada recarga | `usePersistedState.ts` | Ejecutado |
| F19 | P2 | La consulta del dólar no tiene límite de tiempo ni valida que el valor sea un número positivo | `useExchangeRate.ts` | Código |

### Textos que contradicen el cálculo

- `Results.tsx:427-428`: la deducción por hijo dice "$11,440 UYU/año"; ese monto es mensual.
- `guideData.ts:454-456`: el Fondo dice "0.5/1/2 BPC/mes"; el código toma esos montos como anuales y los divide entre 12.
- `guideData.ts` y `RegimeSelector.tsx:101`: dicen "BPS común 12,5%"; el código cobra 7,5% más FONASA de 8% o más.

### Accesibilidad · P2 · Código

- Varios campos no tienen la etiqueta asociada (ingreso, cotización, BPC, costos).
- El switch de Caja no tiene nombre ni estado accesible.
- Los acordeones no tienen `aria-expanded`.
- Los modales no retienen el foco y los tooltips no se alcanzan con teclado.

## SEO del sitio

| ID | Prioridad | Hallazgo | Arreglo |
|---|---|---|---|
| S1 | P1 | El HTML servido solo trae `<div id="root">`: sin JavaScript no hay contenido | Prerender en el build |
| S2 | P1 | No hay URLs: Guía y Acerca son pestañas y `/guia` da 404 | Rutas `/`, `/guia` y `/acerca`, con enlaces `<a href>` y su configuración en Vercel |
| S3 | P1 | Faltan meta description, canonical, Open Graph y Twitter Card. Al compartir el enlace no hay imagen ni descripción | Agregarlos por ruta, con una imagen de 1200×630 |
| S4 | P1 | `robots.txt` y `sitemap.xml` dan 404 | Crearlos en `public/` |
| S5 | P1 | El título está en inglés: "Contract Simulator - Contractors IT Uruguay" | Por ejemplo: "Simulador de sueldo neto para contractors IT en Uruguay 2027: Unipersonal vs SAS" |
| S6 | P2 | Guía y Acerca no tienen `h1` | Un `h1` por página |
| S7 | P2 | Las secciones cerradas de la Guía no están en el DOM | Ocultarlas con CSS o usar `<details>` |
| S8 | P2 | No hay datos estructurados | JSON-LD `WebApplication` |
| S9 | P2 | `lang="es"` genérico, sin `apple-touch-icon` ni manifest | `es-UY` e íconos |
| S10 | P2 | Un solo paquete JS de 322 kB (92 kB gzip) | Cargar Guía y Acerca aparte, junto con las rutas |

El contenido de la Guía es lo que más puede atraer búsquedas ("unipersonal o SAS", "IRPF independientes"), y hoy no tiene URL propia.

## SEO y salud del repositorio

| ID | Prioridad | Hallazgo |
|---|---|---|
| R1 | P1 | El enlace a GitHub del footer da 404: dice `simulador-contract-uy` y el repo es `simulator-contract-uy` (`Footer.tsx:56`) |
| R2 | P1 | El README declara licencia MIT, pero no existe `LICENSE`. GitHub lo muestra sin licencia |
| R3 | P1 | El repo no tiene descripción ni topics. El perfil de comunidad está en 14% |
| R4 | P2 | El README no enlaza la app publicada ni tiene captura |
| R5 | P2 | README desactualizado: `npm run test:ui` no existe, `npm test` queda en modo watch, dice 177 tests (son 181) y Node 18+ (CI usa 20). `doc/01` dice React 18 |
| R6 | P2 | CI no corre lint ni `format:check`, y `main` no está protegida |
| R7 | P2 | `.atl/skill-registry.md` está versionado aunque `.gitignore` lo excluye, y expone rutas locales |
| R8 | P2 | `.agents/skills` incluye guías de Next.js, que el proyecto no usa |
| R9 | P2 | `vite.config.ts` expone el servidor de desarrollo a la red y a `*.trycloudflare.com`. Vite 6.4.2 tiene un aviso de ejecución remota para ese caso |

Descripción sugerida: "Simulador de ingreso neto para contractors IT en Uruguay: Unipersonal vs SAS, IRPF, BPS, FONASA e IRAE."

Topics sugeridos: `uruguay`, `contractor`, `freelance`, `irpf`, `bps`, `tax-calculator`, `sueldo-neto`, `react`, `typescript`, `vite`.

## CI/CD

| ID | Prioridad | Hallazgo | Estado en `feat/general` |
|---|---|---|---|
| C1 | P1 | Releases y tags a mano: el commit `742c7c5` salió a producción sin versión | Cada merge a `main` publica tag y release |
| C2 | P1 | El sitio se publica aunque CI falle: Vercel despliega `main` por su cuenta y la rama no exige chequeos | Regla lista en `.github/rulesets/protect-main.json`. El archivo no se aplica solo: hay que cargarlo en GitHub |
| C3 | P1 | CI no corre lint, formato ni auditoría de dependencias | Agregados |
| C4 | P2 | El token de CI usa los permisos por defecto del repo | Sin permisos por defecto; solo `release` puede escribir |
| C5 | P2 | Acciones por etiqueta móvil (`@v4`), que puede cambiar de contenido | Fijadas por SHA |
| C6 | P2 | Sin límite de tiempo ni cancelación de corridas viejas | Agregados; una release en curso no se cancela |
| C7 | P2 | Node 20, sin soporte desde abril de 2026 | Node 24, tomado de `.nvmrc` |
| C8 | P2 | Nadie avisa de dependencias viejas | Dependabot semanal para npm y acciones |
| C9 | P2 | Nada revisa los propios workflows | `zizmor` en cada corrida |
| C10 | P2 | `package.json` dice 1.0.0 y la última release es v0.1.1 | La versión sale solo de los tags |

## Arquitectura

La base es sana: el cálculo está aislado de React, los valores del año viven en un solo archivo, la simulación inversa reutiliza la directa y no hay dependencias de más. No hace falta cambiar de framework ni agregar librerías.

| ID | Prioridad | Hallazgo | Estado |
|---|---|---|---|
| A1 | P1 | Dos sistemas de tema a la vez: unas 110 condiciones `darkMode ? ... : ...` y además clases `dark:`. Cada color se decide en cada componente, y por eso el contraste fallaba en decenas de lugares | Pendiente: tokens semánticos (`surface`, `text`, `muted`, `line`) en `index.css`. Conviene hacerlo junto con el rediseño |
| A2 | P1 | El resultado se guarda aparte del formulario y hay que invalidarlo comparando firmas JSON (`views/simulators.tsx`) | Pendiente: calcularlo en cada cambio elimina ese estado, la firma y el botón |
| A3 | P2 | El motor de líneas de impuestos tomaba un valor fiscal (`FONASA_MINIMUM`) de los textos de la guía | Corregido: vive en `taxParameters.ts` |
| A4 | P2 | `ErrorBoundary` duplicado en `main.tsx` y `App.tsx` | Corregido |
| A5 | P2 | `Guide.tsx` (627 líneas) y `Results.tsx` (más de 350) mezclan íconos, estado y presentación | Pendiente: separar íconos y diálogos al rediseñar |
| A6 | P2 | La dirección del sitio se repite en `seo/routes.ts`, `index.html`, `sitemap.xml` y `robots.txt` | Pendiente: solo importa si cambia el dominio |
| A7 | P2 | El dólar de respaldo es fijo (39,5) y ya quedó lejos del real (41,42) | Mitigado: la app avisa cuando lo usa |

## UX y UI

Medido en Chrome a 1280×800 y 375×800, en modo claro y oscuro, con axe-core 4 (WCAG 2.2 AA).

| ID | Prioridad | Hallazgo | Estado |
|---|---|---|---|
| U1 | P1 | Al tocar **Calcular**, el neto quedaba fuera de la pantalla: 25 px por encima en escritorio y 155 px por debajo en celular | Corregido: la vista y el foco van al resultado |
| U2 | P1 | Los dólares usaban formato de EE. UU. (`US$ 2,665`) y los pesos el uruguayo (`$110.369`). En Uruguay "2,665" es dos con sesenta y seis | Corregido: `US$ 2.665`, `88,8%` |
| U3 | P1 | 124 avisos de accesibilidad: contraste de hasta 1,76:1, sin región principal, tablas que no se recorren con teclado | Corregido: 0 avisos |
| U4 | P1 | Antes de calcular, media pantalla está vacía, y el formulario arranca por el régimen, que es justo lo que la persona no sabe elegir | Pendiente: rediseño |
| U5 | P1 | Comparar regímenes, la decisión principal, está escondido en un diálogo que aparece recién después de calcular. En celular no se ven dos regímenes a la vez | Pendiente: rediseño |
| U6 | P2 | BPC y categoría BPS, que casi nadie cambia, pesan lo mismo que el ingreso | Pendiente: rediseño, en "Ajustes avanzados" |
| U7 | P2 | El mismo dato aparece tres veces (88,8% neto, barra y 11,2% de tasa), mientras el detalle está plegado | Pendiente: rediseño |
| U8 | P2 | Paleta dispersa: verde, violeta, rojo, amarillo y grises ajenos a la marca | Pendiente: rediseño |
| U9 | P2 | La tabla marcaba "Baja" complejidad en rojo, como si fuera malo, y el desglose decía "(USD)" con montos en pesos | Corregido |

### Propuestas de diseño

En `design/simulador-ux/` hay tres pantallas que funcionan con el motor de cálculo real. Se abren en el navegador y resuelven U4 a U8:

| Archivo | Idea | A cambio |
|---|---|---|
| `01-resultado-en-vivo.html` (recomendada) | El neto siempre a la vista y cada régimen muestra el suyo al elegirlo | Es el cambio más cercano a lo actual |
| `02-comparar-primero.html` | Una tabla con los tres regímenes ocupa la pantalla | El detalle de un solo régimen pierde lugar |
| `03-recibo.html` | Un recibo, tomado del logo, muestra adónde va cada peso | Comparar queda en segundo plano |

## Orden sugerido

1. F1 y F2 para Unipersonal, juntos, con tests basados en el simulador oficial de DGI. Caja y SAS después de las respuestas del contador.
2. F3 a F8, F10 y F11, con un test por fallo. F9 requiere decidir cómo mostrar el pago único.
3. R1 a R3, S3 a S5 y `npm audit fix`: cambios chicos.
4. S1, S2, S6 y S7 juntos, porque dependen de las rutas.
5. El resto de los P2.

## Alcance

No se midió Lighthouse ni posicionamiento en Search Console. Las tablas de fallos, SEO y repositorio describen el commit base; lo corregido en la rama está en `odd/tasks/audit-corrections.md`.
