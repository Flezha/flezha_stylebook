# Flezha stylebook

The shared visual identity of the Flezha group — **Royal Purple + Gold** — as
framework-agnostic design tokens, base styles, component recipes, and
dependency-free behaviors. This repo is the single source of truth for how
Flezha sites look. flezha.com (`flezha_home`) is the reference
implementation: when in doubt about how a piece should look, it looks the way
it does there.

Consumers today: `flezha_home` (flezha.com), `flezha_console` (Phoenix
LiveView console), `flezha_trader` (Angular).

## What's in the box

| Path | Contents |
|---|---|
| `css/tokens.css` | All color, spacing, type-scale, and effect tokens, for both themes. **The only file where color literals are allowed.** |
| `css/fonts.css` | The three `@font-face` rules. `base.css` imports it; a site with a reset of its own imports it alone. |
| `css/base.css` | Fonts (through `fonts.css`), reset, document defaults (a full-height column so the footer sits at the bottom; content links in the accent, plum in light and gold in dark, whose underline firms up on hover), form baseline (inputs, selects, textareas, checkboxes, radios and `.flz-dropdown-trigger`), focus ring, utilities (`.visually-hidden`, `.table-scroll`, `.flz-hide-mobile`), reduced-motion guard. |
| `css/components.css` | `.flz-*` component classes: the **site layer** and the **app layer** below. |
| `js/theme-hydrate.js` | Sets `data-theme` before first paint: the visitor's stored choice, else the device's colour scheme. Inline it in `<head>`. |
| `js/theme.js` | ES module: `toggleTheme()`, `bindThemeToggles()` (which also follows the device's scheme while no choice is stored), `flz-theme-change` event. |
| `js/tabs.js` | ES module: accessible tabs (`initTabs()`) for the `.flz-tab*` markup. |
| `js/dropdown.js` | ES module: menu-button dropdowns (`initDropdowns()`) for the `.flz-dropdown*` markup — open/close, keyboard, click-away. |
| `fonts/` | Self-hosted variable woff2 subsets: Space Grotesk (display), Inter (body), JetBrains Mono (code/data). |
| `assets/flezha-icon-{purple,gold}.svg` | The F mark, true vector, self-colored gradient (purple #6D34E1→#5418C4, gold #EEB533→#D09616). |
| `assets/flezha-icon-mono-{white,dark}.svg` | The F mark in a single flat color (`white` #FFFFFF, `dark` #0B0F1E). |
| `assets/flezha-favicon-{purple,gold}.svg` | Favicon: rounded square, gradient background, white F mark. |
| `assets/flezha-favicon-purple-{32,180}.png` | Raster favicon fallbacks, for consumers that still need a non-SVG icon. |
| `assets/flezha-logo-{purple,gold}-on-{dark,light}.svg` | FLEZHA wordmark lockups (true vector): gradient F + letters (`on-dark` = white letters, `on-light` = #0B0F1E letters). |
| `assets/flezha-logo-mono-{white,dark}.svg` | FLEZHA wordmark lockups in a single flat color, for surfaces where the gradient F would clash. |
| `assets/logo/` | The honey-badger marks, the current brand logo: `flezha-badger-*` (the bare badger), `flezha-badger-line-text-*` (badger over the FLEZHA name), `flezha-console-badger-line-text-white.svg` (that lockup with CONSOLE beside it at FLEZHA's cap height, centred on its height, for Flezha Console; not square, so set its `aspect-ratio` from its viewBox), `flezha-trader-badger-line-text-white.svg` (that lockup with TRADER beside it, sized and centred the way CONSOLE is, for Flezha Trader; also not square), badger favicons including an adaptive SVG that follows the browser theme and `flezha-favicon-badger-mark-{dark,white}-32.png`, its background-free raster fallbacks for light and dark. Use the `white` variants as masks through `.flz-logo`, so they take `--logo-ink` in either theme. |
| `assets/honey-badger/` | Mascot renders, one per pose (`conductor.png`, `wrench.png`, …): gold-palette transparent PNGs for illustration. Some poses also come as a full-size `.webp` (`laptop`, `not-found`, `bicycle`, …) for sites that serve the file as it is rather than through an image pipeline. |
| `scripts/check-tokens.mjs` | CI gate: undefined tokens, dead tokens, colour literals outside `tokens.css`, and WCAG AA contrast for every ink/surface pairing in both themes. |

## The site layer

What every Flezha page shares, whatever its header looks like.

| Class | What it is |
|---|---|
| `.flz-container`, `.flz-section`, `.flz-section-head` | Page width, section rhythm, and a section's eyebrow-title-lede head. |
| `.flz-display`, `.flz-title-xl`, `.flz-title-lg`, `.flz-label` | Display headings and the uppercase micro-label. |
| `.flz-button` + `--sm`/`--md`/`--lg`/`--block`, `--secondary`, `--ghost`, `--accent`, `--warning`, `--danger`, `--chrome-solid`, `--chrome-outline` | Buttons. The two `--chrome-*` variants are for the chrome only. |
| `.flz-card`, `.flz-card--link`, `.flz-callout` | Raised cards, and a note with the accent down its leading edge. |
| `.flz-tile`, `.flz-tile-foot` | An indicator tile: a raised figure under its label, in fixed rows (label, figure, body, foot) so a row of tiles lines up. `data-tone="positive\|warning\|negative"` colours its top edge; an `<a class="flz-tile">` lifts on hover and rings on focus. |
| `.flz-figure-fit`, `.flz-figure-value`, `.flz-figure-unit` | A figure that fits its box: the holder is a size container, the value shrinks to a floor and is cut with an ellipsis rather than wrapped or spilled, and a unit sits small beside it. Put the full value in the value's `title`. |
| `.flz-pill` + `--positive`/`--warning`/`--negative`, `.flz-chip` | Outlined status pill, and a monospace tag. |
| `.flz-facts` | A definition-list grid of figures. |
| `.flz-header`, `.flz-brand`, `.flz-logo`, `.flz-nav`, `.flz-nav-link`, `.flz-chrome-icon-btn`, `.flz-theme-sun`/`.flz-theme-moon`, `.flz-hamburger`, `.flz-chrome-menu`, `.flz-mobile-panel` | Chrome: the sticky header in the chrome band, a mask-tinted logo, navigation, icon buttons, the theme-toggle icons, and the phone menu. A site sets its own header height and layout. |
| `.flz-footer`, `.flz-footer-inner`, `.flz-footer-tagline`, `.flz-footer-links`, `.flz-footer-copy` | The footer on the chrome. |
| `.flz-notice`, `.flz-notice-close` | A sand announcement bar stuck above the header; it sets `--notice-height`, which the header and anchor offsets count with. |
| `.flz-band` + `--gold`, `--inverse` | Full-bleed sections in brand gold or in the other theme's chrome; `--band-muted` is the band's supporting ink. |
| `.flz-tablist`, `.flz-tab`, `.flz-tabpanel`, `details.flz-accordion` | In-page tabs and a no-JS disclosure. |
| `.flz-code`, `.flz-code--wrap`, `.flz-code-caption` | A code block on the code ground. A highlighter emitting inline colors should map onto the `--code-*` roles. `--wrap` wraps long lines, for payloads, tokens and schemas that must stay in view. |
| `.flz-command` | A command with a copy button, as one selectable chip in the other theme's chrome. Icons: `.flz-icon-copy`, `.flz-icon-copied`, toggled by `data-copied` on the button. |
| `.flz-terminal`, `.flz-terminal-head`, `.flz-terminal-body`, `.flz-terminal-line`, `.flz-terminal-prompt` | A terminal window with a titled head and a transcript whose lines arrive one by one. |

## The relay graph

How every Flezha surface draws a relay, in SVG. The site lays the graph out
and sets its text geometry; these classes give each role its shape and colour.

| Class | What it is |
|---|---|
| `.flz-graph-node` + `--plugin`, `--tasklet`, `--cells`, `--state`, `--runner`, `--cell` | A node, as a `<g>` holding a `rect` and its `text`. |
| `.flz-graph-node--dead`, `.flz-graph-node--recovering`, `.flz-graph-node--cell.is-lit`, `.flz-graph-node.is-new` | Node states: gone (dashed red, struck through), recovering (amber edge), a cell just written, a node just arrived. |
| `.flz-graph-wire` + `--state`, `--fail` | A connection: a message path, a binding to state (dotted), a failure path (dashed red). |
| `.flz-graph-dot` + `--retry`, `--fail` | A message riding a wire. |
| `.flz-graph-cell`, `.flz-graph-mark` + `--cell`, `--tick`, `--fail`, `--undo` | A cell in a grid, and the marks that land on one. |
| `.flz-graph-note` | A small caption inside the graph. |
| `.flz-graph-legend`, `.flz-graph-legend-{plugin,tasklet,dot,fail,tick}` | A legend under the graph, with a swatch per role. |

## The app layer

A console needs more than a marketing page does, so `components.css` also
carries the data-dense vocabulary — written against tokens that already
exist, so nothing here widens the palette.

| Class | What it is |
|---|---|
| `.flz-app`, `.flz-app-main`, `.flz-canvas` | The shell: a full-height chrome rail beside the page, whose content scrolls on a sheet painted `--surface-sheet`. It has three modes: desk (1024px and up) as described; compact (600–1023px) and phone, where the rail is a drawer over a `--scrim`, opened while `.flz-app` carries `data-nav-open`, the topbar keeps one sticky row and the page scrolls as a whole, held still while the drawer is open. The shell pads for the device's safe areas. `.flz-app` sets `--topbar-height` and `--tabbar-height`. |
| `[data-shell-at]` | Shows a part of the shell only in the modes it names: `data-shell-at="desk compact"`. One rule per mode hides any part that does not name it. |
| `.flz-tabbar`, `.flz-tabbar-item` | A phone's bottom bar of main destinations, chrome like the rail, clear of the home indicator; `[aria-current]` takes an accent bar on its top edge. The canvas pads its bottom to clear it. |
| `.flz-corner-badge` | A count riding the corner of an icon control's icon, such as a bar item or a menu control. |
| `.flz-sidebar`, `.flz-sidebar-brand`, `.flz-sidebar-nav`, `.flz-sidebar-link`, `.flz-sidebar-foot` | The navigation rail, the shell's only chrome; the accent marks hover, and `[aria-current]` takes an accent bar on its left edge, a faint accent wash and bold text. The brand slot sizes a `.flz-logo` mask. |
| `.flz-topbar`, `.flz-topbar-muted`, `.flz-topbar-group` | The bar above the canvas, painted `--surface-sheet` with a hairline under it, so it belongs to the page rather than joining the rail into a frame. Its two groups of controls wrap at desk width and hold one row below it. On a coarse pointer the shell's chrome icon buttons, rail links and small buttons grow to 44px. |
| `.flz-sidebar-section`, `.flz-sidebar-hint` | The heading over a group of rail destinations, quieter than the destinations, full-strength gold with `data-current` when the current screen is inside it; the hint that stands in when the group has no scope to point at. |
| `.flz-breadcrumb`, `.flz-breadcrumb-item`, `.flz-breadcrumb-sep` | Where a screen sits, in words. The last crumb carries `aria-current` and is not a link. |
| `.flz-tabstrip`, `.flz-tabstrip-link` | A tab strip whose items are anchors to sibling routes, active marked by `aria-current`. Shares its appearance with `.flz-tablist`/`.flz-tab`, which show and hide panels in one page instead. |
| `.flz-panel`, `.flz-panel-head`, `.flz-panel-title`, `.flz-panel-body` | A titled section of a screen. |
| `.flz-panel-fold`, `.flz-fold-mark` | Turns a panel's title into the control that folds it: a button reporting `aria-expanded`, a marker that turns with it, and `data-open="false"` on the panel to drop the head's seam. |
| `.flz-menu`, `.flz-menu-item`, `.flz-menu-sep` | An account or scope menu: the dropdown panel box with rows that act rather than choose. A row is a panel row, not a chrome link, so it keeps the canvas ink the panel sits on. |
| `.flz-palette`, `.flz-palette-input`, `.flz-palette-list`, `.flz-palette-option` | A command palette over the modal scrim, hanging from the top of the viewport. |
| `.flz-table`, `.flz-num` | Data table: uppercase headers, hairline row rules, hover, and tabular monospace figures. |
| `.flz-stats`, `.flz-stat`, `.flz-stat--boxed` | A grid of labelled figures. Wrap a `<dt>`/`<dd>` pair; `--boxed` gives a figure its own tile. A `<dt class="flz-num">` term is an identifier and keeps its case. |
| `.flz-meter`, `.flz-meter-fill` + `.flz-meter--warning`, `--negative` | How full something is. The site sets the fill's width inline. |
| `.flz-badge` + `--positive`, `--warning`, `--negative`, `.flz-badge-dot` | Status in a cell: a tint per outcome, the plain badge for a state that is no outcome. Brand and accent are never a status. |
| `.flz-modal`, `.flz-modal-surface`, `.flz-modal-head`, `.flz-modal-title`, `.flz-modal-body`, `.flz-modal-foot` | Dialog over a scrim of the chrome; the surface scales in. |
| `.flz-toast` + `--positive`, `--negative`, `--warning`, `--info`, `.flz-toast-stack` | One recipe, two placements: in flow it is an inline notice, in the stack it is a floating flash. Inside `.flz-app` the stack floats below the topbar. |
| `.flz-field`, `.flz-field-label`, `.flz-field-hint`, `.flz-field-error` | A labelled control and what sits under it. The control itself is already skinned by `base.css`. |
| `.flz-segmented`, `.flz-segmented-option` | A short set of exclusive choices. The chosen one is marked `aria-pressed`. |
| `.flz-dropdown-trigger`, `.flz-dropdown`, `.flz-dropdown-option` | The trigger-and-panel shape for the cases a native `select` cannot carry. The trigger takes its box from `base.css`, so it and a `select` match. |
| `.flz-empty`, `.flz-empty-icon` | What a listing shows when it has nothing in it. |

## Consuming it

Install (unpublished — use a path or git dependency):

```json
"dependencies": { "@flezha/stylebook": "file:../flezha_stylebook" }
```

Import the three layers in order, then hydrate the theme before paint and
bind behaviors after load:

```js
import '@flezha/stylebook/css/tokens.css';
import '@flezha/stylebook/css/base.css';
import '@flezha/stylebook/css/components.css';
```

```html
<!-- in <head>, BEFORE any paint — inline the file's contents -->
<script>/* contents of js/theme-hydrate.js */</script>
```

```js
import { bindThemeToggles } from '@flezha/stylebook/js/theme.js';
import { initTabs } from '@flezha/stylebook/js/tabs.js';
bindThemeToggles();
initTabs();
```

Per framework:

- **Astro / Vite**: the imports above just work; inline the hydrate script
  with `import hydrate from '@flezha/stylebook/js/theme-hydrate.js?raw'` and
  `<script is:inline set:html={hydrate} />`.
- **Angular**: add the three CSS files to `angular.json` `"styles"`; keep
  component SCSS consuming `var(--…)` only.
- **Phoenix**: import the CSS from `assets/css/app.css` (esbuild resolves
  `node_modules`); Tailwind can consume the custom properties directly.

Wrap components thinly: an Angular `flz-button`, a Phoenix
`<.button>`, and an Astro `<Button>` should all just render
`class="flz-button flz-button--md"` — the styling lives here, once.

## The rules that keep it coherent

1. **No color literals outside `css/tokens.css`.** Sites consume `var(--…)`
   only. The quality gate fails on a hex colour or a colour function
   (`rgb()`, `hsl()`, `oklch()`, …) anywhere it scans, outside comments (flezha_trader also runs stylelint's `color-no-hex`).
2. **Solid fills use their matched foreground token** — the pairing table is
   in the header of `tokens.css`. Never gold background + white text.
3. **`--brand-solid` is a fill, never a `color:`** — brand-colored text is
   `--text-brand`.
4. **The chrome follows the theme.** Header, footer and rail are pale in
   light and deep plum in dark, painted flat in `--purple-chrome` (a site's
   banner and the header over it may wear `--chrome-band`); their ink and
   accent are the canvas's own. A logo is a mask (`.flz-logo`) painted in
   `--logo-ink` — the dark mark in light, white in dark, the only two colours
   the logo files come in — never a brand or accent ink.
5. **The accent marks interaction** (hover, active nav, accent CTAs): deep
   plum in light, gold in dark. Magenta is the brand fill, and `--gold` is the
   brand constant for bands; the notice bar takes the softer `--notice`. They
   are not interchangeable.
6. **One 1px line per seam.** Hairline borders do the separating; shadows
   stay restrained (and purple-tinted in light theme).
7. **Corners are nearly square.** Controls (buttons, fields, badges) take
   `--radius-control`, a slight 4px softening; cards, panels and the sheet
   take `--radius-surface`, which is `0`. Only dots and the graph legend's
   node shapes stay round.
8. **Fields are large and edged.** A field is 44px tall with `--font-md`
   text, and its `--field-border` clears 3:1 against the field and every
   surface it sits on — the token gate checks it.
9. **Breakpoints are literal values** (media queries cannot read custom
   properties): mobile ≤ 599px, tablet 600–1023px, desktop ≥ 1024px,
   wide ≥ 1440px.
10. **Theme contract**: attribute `data-theme="light|dark"` on `<html>`,
   storage key `flezha-theme`. Without a stored choice the theme follows
   `prefers-color-scheme`, dark when the device states none. A toggle stores
   the visitor's choice with no expiry, unless it lands on the device's own
   scheme, which clears it so the theme follows the device again.
11. **Motion**: 0.15s transitions on interactive elements, 0.2s on the body
    theme swap; every animation honors `prefers-reduced-motion` (base.css
    guards this globally).
12. **Data colours come from `--series-1` … `--series-8`**, in that order
    when they rotate: a chart line, a drawing, a mark per item. They tell
    data apart and are never a status; an outcome is `--positive`,
    `--warning` or `--negative`. A canvas reads a token's value with
    `getComputedStyle`; the gate grades each at 3:1 on the base and
    raised surfaces of both themes.

## The quality gate

```
npm run check                 # the stylebook alone
node scripts/check-tokens.mjs src   # from a consuming site's repo root
```

Fails on: a `var(--x)` nobody defines, a defined token nobody references,
a colour literal outside `css/tokens.css`, any ink/surface pairing below
WCAG AA (4.5:1 text, 3:1 UI fills) in either theme — including the chrome
surfaces — or a solid fill whose matched ink falls below 4.5:1 on it. It skips `node_modules/` and `vendor/` directories, whose code is
not the site's own. Run it in every consumer's CI.

## License

The stylebook is under the [Mozilla Public License 2.0](LICENSE). The fonts in
`fonts/` keep their own SIL Open Font License, 1.1, with their copyright
notices in [`fonts/OFL.txt`](fonts/OFL.txt).
