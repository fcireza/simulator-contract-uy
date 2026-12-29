# Contract Simulator design system

Synced from the simulator's sources on 2026-12-28. Only values found in the code.

## Colors

Source: `src/index.css` (`@theme`)

| Token | Value | Usage |
|---|---|---|
| `--color-primary-50` | `#EBF4FA` | Light background |
| `--color-primary-100` | `#D2E6F4` | Light background, soft lines |
| `--color-primary-200` | `#A8CDE9` | Secondary text on dark |
| `--color-primary-300` | `#8EC3EA` | Logo paper, highlights |
| `--color-primary-400` | `#6AAAD6` | Borders on dark |
| `--color-primary-500` | `#4B8CC8` | Logo paper, data |
| `--color-primary-600` | `#3D7FBE` | Actions; white text on it is 4.21:1, below AA |
| `--color-primary-700` | `#235E9D` | Actions, hover, logo fold |
| `--color-primary-800` | `#163F74` | Dark surface, logo strokes |
| `--color-primary-900` | `#0E2A4E` | Dark background, light text |
| `--color-accent` | `#F2BE3B` | Logo sun, key figure on dark |

The app also uses Tailwind's default grays, green, red, yellow and indigo. The proposals drop them for the brand palette.

## Typography

Source: `src/index.css` (`body`): `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', sans-serif`.

## Spacing and radius

Tailwind CSS 4 defaults; cards use `rounded-xl` (12px), fields `rounded-lg` (8px).

## Shadows

Tailwind defaults: `shadow-md` on cards, `shadow-2xl` on dialogs.

## Motion

Only `transition-colors` and `transition-opacity`, with Tailwind defaults.

## Component rules

- Dark mode is the default; the user can switch and the choice is stored.
- Numbers use the es-UY format: `US$ 2.665`, `$ 110.369`, `88,8%`.

## Dark palettes (Tinta with sky blue is in `src/index.css` since 2026-12-29; the others were alternatives)

The user asked for alternatives to blue on blue. Tried in `design/simulador-ux/04` to `06`; surfaces are neutral like Ceibo, and the logo's sun carries the accent.

| Palette | Background | Surface | Raised | Text | Muted |
|---|---|---|---|---|---|
| Tinta (from Ceibo Shot) | `#14161d` | `#1c1e27` | `#292c39` | `#f4f2f3` | `#b7b5bf` |
| Ciruela (Ceibo ink) | `#1a1218` | `#271c25` | `#372833` | `#f9f1f5` | `#cdbbc5` |
| Monte | `#0f1a17` | `#182723` | `#243732` | `#f0f7f3` | `#b0c6bd` |
| Brasa | `#1b1613` | `#29211c` | `#392e27` | `#faf3ec` | `#d0c1b3` |

Data colors on dark: yours `#F2BE3B`, pension `#8EC3EA`, health `#FF9473`, income tax `#B9A5F7`, dividends `#F39BC6`, accountant `#85D6AE`. Headings use Ceibo's rounded stack: `ui-rounded, "SF Pro Rounded", Nunito, "Segoe UI", system-ui`.
