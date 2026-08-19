// Generates the PWA icon set from one SVG. Run: npm run icons
// Uses @resvg/resvg-wasm (pure WebAssembly) so there is no native module to
// compile and nothing platform-specific to install.
import { Resvg, initWasm } from '@resvg/resvg-wasm';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public', 'icons');
mkdirSync(outDir, { recursive: true });

await initWasm(readFileSync(require.resolve('@resvg/resvg-wasm/index_bg.wasm')));

// A terminal prompt caret over a violet field — reads clearly at 48px on a
// home screen, which is the only size that actually matters here.
const glyph = (maskable) => `
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#7c5cff"/>
      <stop offset="100%" stop-color="#4b2fd6"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="${maskable ? 0 : 112}" fill="url(#g)"/>
  <g transform="translate(256 256) scale(${maskable ? 0.76 : 1}) translate(-256 -256)"
     stroke="#ffffff" stroke-width="34" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="M150 178 L232 256 L150 334"/>
    <path d="M274 342 L380 342"/>
  </g>
</svg>`;

const jobs = [
  ['icon-192.png', 192, false],
  ['icon-512.png', 512, false],
  ['icon-maskable-512.png', 512, true],
];

for (const [name, size, maskable] of jobs) {
  const png = new Resvg(glyph(maskable).trim(), {
    fitTo: { mode: 'width', value: size },
  })
    .render()
    .asPng();
  writeFileSync(join(outDir, name), png);
  console.log('wrote', name, `${size}x${size}`);
}

writeFileSync(join(root, 'public', 'favicon.svg'), glyph(false).trim());
console.log('wrote favicon.svg');
