#!/usr/bin/env node
// Guards the design-token contract in css/tokens.css:
//   1. every var(--x) referenced must be defined somewhere
//   2. every defined token must be referenced at least once
//   3. every ink/surface pairing clears its WCAG AA floor, in both themes,
//      including the chrome surfaces, and every solid fill its matched ink;
//      a field's edge and the logo clear 3:1 on every ground they sit on
//   4. no colour literal (hex, rgb(), hsl()) outside css/tokens.css
// A `var()` naming a token nobody defined resolves to nothing, so the whole
// declaration is silently dropped — invisible buttons, missing focus rings.
// Contrast is arithmetic, not taste: this check's first run (in flezha_market)
// found a shipped light-theme green sitting at 3.87:1 on the hover surface.
//
// Usage: node scripts/check-tokens.mjs [--config <file>] [extra-source-dir ...]
// Without a config it grades the stylebook's own tokens and always scans its
// css/ and js/; extra dirs (a consuming site's src/, resolved from the
// current working directory) join both the reference scan and the definition
// scan. `vendor/` directories hold third-party code, not the site's styling,
// and are skipped.
//
// A site with token names of its own passes `--config`, a JSON file naming
// its token file (relative to the config), the light and dark selectors in
// it, the prefix it owns (`own`) or the prefixes it leaves to another run
// (`ignore`), the surfaces, inks, fills and solid pairs to grade, any other
// run's token files whose literals this run tolerates (`exempt`), and a
// `base` token file whose palettes sit under its own, for roles that alias
// another file's tokens (`{tokens, light, dark}`). With
// a config only the given dirs and token file are read; every key it leaves
// out keeps the stylebook's own value.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

// Tokens consumed by a compiler or third-party stylesheet the walk cannot
// see (e.g. Shiki emits inline var(--astro-code-*) styles at build time, and a
// Phoenix site's heroicon plugin builds var(--hero-<name>) per icon).
const EXTERNAL_PREFIXES = ['--astro-code', '--altcha-', '--hero-'];

// The data-series palette: chart lines, drawings and per-item marks.
const STYLEBOOK_SERIES = Array.from({ length: 8 }, (_, i) => `--series-${i + 1}`);

// Tokens no stylebook rule consumes but that exist for consuming sites: the
// syntax roles a site's highlighter maps onto and its marked line, the inverse
// accent for a site's own pieces on an inverse band, the ink for a solid
// success fill, the chrome's sunken shade for a site's own chrome piece, and
// the chrome band for a banner and the header over it.
// Exempt from the unused check.
const PARITY_TOKENS = [
  ...STYLEBOOK_SERIES,
  '--accent-inverse',
  '--text-on-positive',
  '--purple-chrome-sunken',
  '--chrome-band',
  '--code-highlight',
  '--code-comment',
  '--code-constant',
  '--code-keyword',
  '--code-link',
  '--code-parameter',
  '--code-string',
];

const ROOT = new URL('../', import.meta.url).pathname;

const argv = process.argv.slice(2);
const configAt = argv.indexOf('--config');
const configPath = configAt >= 0 ? resolve(argv[configAt + 1] ?? '') : null;
const config = configPath ? JSON.parse(readFileSync(configPath, 'utf8')) : {};
const dirs = argv.filter((_arg, i) => configAt < 0 || (i !== configAt && i !== configAt + 1));

const TOKENS_FILE = configPath
  ? resolve(dirname(configPath), config.tokens ?? 'tokens.css')
  : join(ROOT, 'css', 'tokens.css');
const SCAN_DIRS = [
  ...(configPath ? [] : [join(ROOT, 'css'), join(ROOT, 'js')]),
  ...dirs.map((d) => resolve(d)),
];

// A name outside the config's contract belongs to another run's token file.
const OWN = config.own ?? null;
const IGNORED = config.ignore ?? [];
const graded = (n) => (!OWN || n.startsWith(OWN)) && !IGNORED.some((p) => n.startsWith(p));

const walk = (dir) =>
  readdirSync(dir).flatMap((e) => {
    if (e === 'node_modules' || e === 'vendor' || e.startsWith('.')) return [];
    const p = join(dir, e);
    return statSync(p).isDirectory()
      ? walk(p)
      : /\.(css|scss|js|mjs|ts|html|astro|heex|ex)$/.test(p)
        ? [p]
        : [];
  });

// One reading of a custom-property declaration, shared by both passes. Values
// may wrap across lines (the font stacks do), so they run to the semicolon.
const declarations = (text) => text.matchAll(/^\s*(--[a-z0-9-]+)\s*:\s*([^;]+);/gm);

const files = SCAN_DIRS.flatMap(walk);
const defined = new Set();
const referenced = new Map();
// The token file defines names wherever it lives — a config's may sit in an
// installed package the walk skips — but only what the walk reaches is held
// to the unused check: a dependency's tokens are its own gate's business.
const tokenFileNames = new Set(
  [...declarations(readFileSync(TOKENS_FILE, 'utf8'))].map(([, name]) => name),
);

for (const f of files) {
  const text = readFileSync(f, 'utf8');
  for (const [, name] of declarations(text)) defined.add(name);
  for (const [, name] of text.matchAll(/var\(\s*(--[a-z0-9-]+)/g))
    (referenced.get(name) ?? referenced.set(name, []).get(name)).push(f);
}

// A build-time token name is invisible to the walk in both directions: it is
// referenced by markup nobody wrote down, and named by a template literal that
// is not a declaration. So the prefix exemption covers both checks.
const external = (n) => EXTERNAL_PREFIXES.some((p) => n.startsWith(p)) || !graded(n);
const parity = config.parity ?? PARITY_TOKENS;
const undef = [...referenced.keys()]
  .filter((n) => !defined.has(n) && !tokenFileNames.has(n) && !external(n))
  .sort();
const unused = [...defined]
  .filter((n) => !referenced.has(n) && !parity.includes(n) && !external(n))
  .sort();

for (const n of undef)
  console.error(`undefined token ${n} — referenced in ${[...new Set(referenced.get(n))].join(', ')}`);
for (const n of unused) console.error(`unused token ${n} — defined but never referenced`);

// ── Colour literals ──
// A literal outside tokens.css is a colour the themes cannot flip and the
// contrast check cannot see. An `href="#…"` anchor, a `url(#…)` reference,
// an `&#…;` entity and a comment are not colours; nor is a literal a
// build-time token declaration carries.
const LITERAL =
  /(?<![\w&#(\\.-])(?<!href=["'])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/gi;
// Blanked rather than removed, so a finding keeps its line number.
const blank = (s) => s.replace(/[^\n]/g, ' ');
const LITERAL_EXEMPT = new Set([
  TOKENS_FILE,
  ...(config.exempt ?? []).map((p) => resolve(dirname(configPath), p)),
]);
const literals = [];
for (const f of files) {
  if (LITERAL_EXEMPT.has(f)) continue;
  const text = readFileSync(f, 'utf8')
    .replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|<%!--[\s\S]*?--%>/g, blank)
    .replace(/(?<![\w-])(--[a-z0-9-]+)\s*:\s*([^;]+);/g, (decl, name) =>
      external(name) ? blank(decl) : decl,
    );
  for (const m of text.matchAll(LITERAL))
    literals.push(`${f}:${text.slice(0, m.index).split('\n').length} ${m[0]}`);
}
for (const l of literals) console.error(`colour literal ${l}`);

// ── Contrast ──
// Every surface a foreground can land on, including transient states: a hover
// row is as readable-or-not as a resting one.
const SURFACES = config.surfaces ?? ['--surface-base', '--surface-raised', '--surface-sunken', '--surface-hover', '--surface-sheet'];
const INK = config.inks ?? [
  '--text-primary',
  '--text-secondary',
  '--text-muted',
  '--text-brand',
  // Content links are set in the accent, at rest and under the pointer.
  '--accent-solid',
  '--accent-solid-hover',
  '--positive',
  '--warning',
  '--negative',
];
// Solid fills identify a control by their edge, so they answer to 1.4.11's 3:1.
const FILLS = config.fills ?? ['--brand-solid', '--accent-solid'];
// Body text floor first, then the UI-component floor.
const GRADED = [...INK.map((t) => [t, 4.5]), ...FILLS.map((t) => [t, 3])];

// The chrome follows the theme, so its pairings are graded in each.
const CHROME_SURFACES = config.chromeSurfaces ?? ['--purple-chrome', '--purple-chrome-raised', '--purple-chrome-sunken'];
const CHROME_GRADED = config.chromeInks ?? [
  ['--text-on-chrome', 4.5],
  ['--text-on-chrome-muted', 4.5],
  ['--chrome-accent', 3],
];

// Highlighted code keeps its own ground, so its syntax inks are graded there.
const CODE_SURFACES = config.codeSurfaces ?? ['--code-ground', '--code-highlight'];
const CODE_INKS = config.codeInks ?? [
  '--code-ink',
  '--code-comment',
  '--code-constant',
  '--code-function',
  '--code-keyword',
  '--code-link',
  '--code-parameter',
  '--code-punctuation',
  '--code-string',
];

// Graphics that identify a control or the brand, each with the grounds it
// sits on: they answer to 1.4.11's 3:1, so a field never fades into a card.
const EDGES = config.edges ?? [
  ['--field-border', ['--field-bg', '--surface-raised', '--surface-sheet', '--surface-base']],
  ['--logo-ink', ['--purple-chrome', '--surface-sheet', '--surface-base']],
];

// Series are graphics too: 3:1 on every ground a chart or a mark sits on.
const SERIES = config.series ?? STYLEBOOK_SERIES;
const SERIES_GROUNDS = config.seriesGrounds ?? ['--surface-base', '--surface-raised'];

// A solid fill and the ink matched to it in tokens.css's pairing table: the
// text on a button or bar painted with that fill.
const SOLID_PAIRS = config.solidPairs ?? [
  ['--brand-solid', '--text-on-brand'],
  ['--accent-solid', '--text-on-accent'],
  ['--chrome-accent', '--text-on-chrome-accent'],
  ['--gold', '--text-on-gold'],
  ['--notice', '--text-on-notice'],
  ['--chrome-inverse', '--text-on-accent'],
  ['--warning', '--text-on-warning'],
  ['--negative-solid', '--text-on-negative'],
  ['--positive', '--text-on-positive'],
];

const styles = readFileSync(TOKENS_FILE, 'utf8');
// Neither block nests braces; a brace-counting parser would be dead weight.
const escape = (selector) => selector.replace(/[[\]().*+?^$|\\]/g, '\\$&');
const block = (text, selector) =>
  text.match(new RegExp(`${escape(selector)}\\s*\\{([^}]*)\\}`))?.[1] ?? '';
const palette = (text, selector) =>
  new Map([...declarations(block(text, selector))].map(([, k, v]) => [k, v.trim()]));

const base = config.base;
const baseStyles = base ? readFileSync(resolve(dirname(configPath), base.tokens), 'utf8') : '';
const baseLight = base ? palette(baseStyles, base.light ?? ':root') : new Map();
const baseDark = base ? palette(baseStyles, base.dark ?? "[data-theme='dark']") : new Map();
const ownLight = palette(styles, config.light ?? ':root');
const ownDark = palette(styles, config.dark ?? "[data-theme='dark']");

const light = new Map([...baseLight, ...ownLight]);
const dark = new Map([...baseLight, ...baseDark, ...ownLight, ...ownDark]);

const rgb = (hex) => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
};

// sRGB hex <-> OKLab, so a shade mixed with color-mix(in oklab, ...) is graded
// as the browser paints it.
const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const toOklab = (hex) => {
  const [r, g, b] = rgb(hex).map((c) => toLinear(c / 255));
  const [l, m, s] = [
    0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b,
    0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b,
    0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b,
  ].map(Math.cbrt);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};
const fromOklab = ([L, a, b]) => {
  const [l, m, s] = [L + 0.3963377774 * a + 0.2158037573 * b, L - 0.1055613458 * a - 0.0638541728 * b, L - 0.0894841775 * a - 1.291485548 * b].map((x) => x ** 3);
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return `#${lin.map((c) => Math.round(Math.min(1, Math.max(0, toGamma(c))) * 255).toString(16).padStart(2, '0')).join('')}`;
};

const NAMED = { black: '#000000', white: '#ffffff' };
const MIX = /^color-mix\(\s*in oklab\s*,\s*(.+?)(?:\s+([\d.]+)%)?\s*,\s*(.+?)(?:\s+([\d.]+)%)?\s*\)$/;

// A value resolves through var() aliases and oklab mixes down to a hex:
// `--surface-raised: var(--purple-chrome)` must yield a hex, not a var() string.
const resolveValue = (theme, v, seen) => {
  const alias = v.match(/^var\(\s*(--[a-z0-9-]+)\s*\)$/);
  if (alias) return resolveToken(theme, alias[1], seen);
  const mix = v.match(MIX);
  if (!mix) return NAMED[v] ?? v;
  const [a, b] = [mix[1], mix[3]].map((x) => resolveValue(theme, x, new Set(seen)));
  if (!/^#(?:[0-9a-f]{3}|[0-9a-f]{6,8})$/i.test(a ?? '') || !/^#(?:[0-9a-f]{3}|[0-9a-f]{6,8})$/i.test(b ?? ''))
    return undefined;
  const pb = mix[4] !== undefined ? +mix[4] : mix[2] !== undefined ? 100 - +mix[2] : 50;
  const pa = mix[2] !== undefined ? +mix[2] : 100 - pb;
  const [la, lb] = [toOklab(a), toOklab(b)];
  return fromOklab(la.map((x, i) => (x * pa + lb[i] * pb) / (pa + pb)));
};
const resolveToken = (theme, name, seen = new Set()) => {
  const v = theme.get(name);
  if (v === undefined || seen.has(name)) return undefined;
  return resolveValue(theme, v, seen.add(name));
};
const channel = (c) => (c / 255 <= 0.03928 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);
const luminance = (hex) => {
  const [r, g, b] = rgb(hex).map(channel);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const contrast = [];
// A token that will not resolve to a hex is reported, never skipped: skipping
// would silently drop every pairing it takes part in and still print "ok".
// A translucent colour is reported too: what it shows depends on what lies
// beneath it, so no ratio computed from it is true.
const hexOf = (theme, themeName, name) => {
  const value = resolveToken(theme, name);
  if (/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value ?? '')) return value;
  const line = /^#(?:[0-9a-f]{4}|[0-9a-f]{8})$/i.test(value ?? '')
    ? `${themeName}: ${name} ${value} is translucent — grade an opaque colour`
    : `${themeName}: ${name} does not resolve to a hex (got ${value ?? 'nothing'})`;
  if (!contrast.includes(line)) contrast.push(line);
  return undefined;
};

// Every pairing graded, as [ink, surface, floor]: each ink on each surface it
// can land on, and each solid fill under the ink matched to it.
const PAIRINGS = [
  ...SURFACES.flatMap((surface) => GRADED.map(([ink, floor]) => [ink, surface, floor])),
  ...CHROME_SURFACES.flatMap((surface) => CHROME_GRADED.map(([ink, floor]) => [ink, surface, floor])),
  ...CODE_SURFACES.flatMap((surface) => CODE_INKS.map((ink) => [ink, surface, 4.5])),
  ...SOLID_PAIRS.map(([fill, ink]) => [ink, fill, 4.5]),
  ...EDGES.flatMap(([edge, grounds]) => grounds.map((ground) => [edge, ground, 3])),
  ...SERIES.flatMap((series) => SERIES_GROUNDS.map((ground) => [series, ground, 3])),
];

for (const [themeName, theme] of [
  ['light', light],
  ['dark', dark],
]) {
  for (const [ink, surface, floor] of PAIRINGS) {
    const [bg, fg] = [hexOf(theme, themeName, surface), hexOf(theme, themeName, ink)];
    if (!bg || !fg) continue;
    const r = ratio(fg, bg);
    if (r < floor)
      contrast.push(`${themeName}: ${ink} ${fg} on ${surface} ${bg} — ${r.toFixed(2)}:1, needs ${floor}:1`);
  }
}
for (const line of contrast) console.error(`contrast ${line}`);

if (undef.length || unused.length || contrast.length || literals.length) {
  console.error(
    `\n${undef.length} undefined, ${unused.length} unused, ${contrast.length} contrast failures, ${literals.length} colour literals. Fix them.`,
  );
  process.exit(1);
}
const pairs = 2 * PAIRINGS.length;
console.log(
  `design tokens ok — ${defined.size} defined, all referenced, ${pairs} contrast pairings clear AA, no colour literals`,
);
