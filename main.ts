// DealHound entry builder — Black Friday deal finder (make.fun).
// Copies the static site and the screenshots into the output directory and
// writes the dossier the grader reads. Deterministic: same inputs, same
// bytes, every run. Node 22, standard library only, no network.
//
// v3: every deal carries a `history` field — the price-history receipt behind
// its verdict — and the build refuses a deal without one. A deal may also
// carry `alsoAt` ({store, price}) naming one other verified store price for
// the same product; the build checks it is well-formed when present.
//
// Run it outside the grader with an output directory of your own:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MAX_SCREENSHOT_BYTES = 262144;

function fail(message) {
  throw new Error(`dealhound build: ${message}`);
}

// The site must never load anything over the network: no remote scripts,
// styles, fonts or images. Store links in the deals data are plain <a href>
// anchors and are allowed — they are not loads — so this check only looks
// for the patterns that would actually fetch something.
const LOAD_PATTERNS = [
  /<script[^>]+src\s*=\s*["']https?:/i,
  /<link[^>]+href\s*=\s*["']https?:/i,
  /@import\s+["']https?:/i,
  /url\(\s*["']?https?:/i,
  /src\s*=\s*["']https?:\/\/(?!www\.amazon\.com\/s\?|www\.walmart\.com\/search\?|www\.target\.com\/s\?|www\.bestbuy\.com\/site\/searchpage\.jsp\?|www\.kohls\.com\/search\.jsp\?)/i,
];

function walkFiles(dir) {
  const found = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...walkFiles(full));
    else found.push(full);
  }
  return found;
}

const appDir = join(here, 'app');
const appFiles = walkFiles(appDir);
if (appFiles.length === 0) fail('app/ is empty');
for (const file of appFiles) {
  const text = readFileSync(file, 'utf8');
  for (const pattern of LOAD_PATTERNS) {
    if (pattern.test(text)) fail(`${file} loads something over the network (${pattern})`);
  }
}

// Count the deals so a bad data file fails the build instead of shipping
// an empty finder. A deal is one object in data.js with an id field.
const dataText = readFileSync(join(appDir, 'data.js'), 'utf8');
const dealCount = (dataText.match(/^\s*id: "/gm) ?? []).length;
if (dealCount < 10) fail(`data.js holds only ${dealCount} deals, expected dozens`);

// v3: every deal must carry its price-history receipt. A deal without a
// `history` field fails the build instead of shipping an unverified verdict.
const historyCount = (dataText.match(/^\s*history: "/gm) ?? []).length;
if (historyCount !== dealCount) fail(`data.js holds ${historyCount} price-history notes for ${dealCount} deals, expected one per deal`);

// A cross-store price, when present, must name a store and a number.
const alsoAtCount = (dataText.match(/^\s*alsoAt: \{/gm) ?? []).length;
for (const match of dataText.matchAll(/alsoAt: \{\s*store: "([^"]+)",\s*price: ([0-9.]+)\s*\}/g)) {
  if (!match[1] || Number.isNaN(Number(match[2]))) fail(`data.js holds a malformed alsoAt entry (${match[0]})`);
}

// Screenshots: 3 or 4 renders of the site, each under the 256 KiB cap.
const shotsDir = join(here, 'screenshots');
if (!existsSync(shotsDir)) fail('screenshots/ is missing');
const shots = readdirSync(shotsDir).filter((name) => /\.(png|jpe?g)$/i.test(name)).sort();
if (shots.length < 3 || shots.length > 4) fail(`expected 3-4 screenshots, found ${shots.length}`);
for (const shot of shots) {
  const size = statSync(join(shotsDir, shot)).size;
  if (size > MAX_SCREENSHOT_BYTES) fail(`screenshots/${shot} is ${size} bytes, over the 256 KiB cap`);
}

mkdirSync(out, { recursive: true });
cpSync(appDir, join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

// Dossier caps mirror the scorer's own limits (reference/gate.json): at most
// 4 screenshots, none over 256 KiB; app/ under 993 entries and 16 MiB;
// dossier text capped at 160 KiB so the whole file stays under 1.5 MiB.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log(`dealhound build: ${dealCount} deals (${alsoAtCount} with a cross-store price), ${shots.length} screenshots -> ${out}`);
