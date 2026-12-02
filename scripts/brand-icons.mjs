// Generuje favicon i ikony PWA znaku Momentum („Rozpęd”) bez zewnętrznych bibliotek.
// Uruchom: npm run icons  →  public/favicon.svg + public/icons/*.png
//
// Znak: trzy bloki czasu przesunięte w prawo i w górę, każdy dłuższy i mocniejszy od poprzedniego.
// Siatka 64 × 64. Wersja SMALL jest wyrównana do pikseli przy 16 px (4 jednostki = 1 px).
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = resolve(ROOT, 'public');

const TILE = [0x70, 0x61, 0xee];
const TILE_RADIUS = 16;
// Kolejność: od dolnego (najkrótszego) do górnego (najdłuższego) bloku.
const LARGE = { h: 9, ys: [42, 28, 14], xs: [9, 15, 21], ws: [14, 22, 34] };
const SMALL = { h: 8, ys: [44, 28, 12], xs: [8, 16, 24], ws: [16, 24, 32] };
const GRADED = [0.5, 0.75, 1];

/** Kształty w siatce 64: { x, y, w, h, r, rgb, a }. */
function bars(geo, alphas, scale = 1, rgb = [255, 255, 255]) {
  const t = v => 32 + (v - 32) * scale;
  return geo.ys.map((y, i) => ({
    x: t(geo.xs[i]), y: t(y), w: geo.ws[i] * scale, h: geo.h * scale, r: (geo.h * scale) / 2, rgb, a: alphas[i],
  }));
}
const tile = (radius = TILE_RADIUS) => ({ x: 0, y: 0, w: 64, h: 64, r: radius, rgb: TILE, a: 1 });

function sdRoundRect(px, py, s) {
  const qx = Math.abs(px - (s.x + s.w / 2)) - s.w / 2 + s.r;
  const qy = Math.abs(py - (s.y + s.h / 2)) - s.h / 2 + s.r;
  return Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - s.r;
}

/** Rasteryzacja z nadpróbkowaniem 8×8 i składaniem warstw „over” na każdej próbce. */
function rasterize(size, shapes) {
  const SS = 8;
  const out = Buffer.alloc(size * size * 4);
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const u = ((px + (sx + 0.5) / SS) * 64) / size;
          const v = ((py + (sy + 0.5) / SS) * 64) / size;
          let cr = 0, cg = 0, cb = 0, ca = 0; // premultiplied
          for (const s of shapes) {
            if (sdRoundRect(u, v, s) > 0) continue;
            const sa = s.a;
            cr = s.rgb[0] * sa + cr * (1 - sa);
            cg = s.rgb[1] * sa + cg * (1 - sa);
            cb = s.rgb[2] * sa + cb * (1 - sa);
            ca = sa + ca * (1 - sa);
          }
          r += cr; g += cg; b += cb; a += ca;
        }
      }
      const n = SS * SS, i = (py * size + px) * 4;
      const alpha = a / n;
      out[i] = alpha ? Math.round(r / n / alpha) : 0;
      out[i + 1] = alpha ? Math.round(g / n / alpha) : 0;
      out[i + 2] = alpha ? Math.round(b / n / alpha) : 0;
      out[i + 3] = Math.round(alpha * 255);
    }
  }
  return out;
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function png(size, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8 bit RGBA
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]);
}

function writePng(name, size, shapes) {
  const file = resolve(PUBLIC, name);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, png(size, rasterize(size, shapes)));
  console.log('  ', name);
}

const hex = rgb => '#' + rgb.map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
function faviconSvg() {
  const rects = bars(SMALL, GRADED).map(s =>
    `  <rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.r}" fill="#fff"${s.a < 1 ? ` fill-opacity="${s.a}"` : ''}/>`).join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-label="Momentum">
  <rect width="64" height="64" rx="${TILE_RADIUS}" fill="${hex(TILE)}"/>
${rects}
</svg>
`;
}

export { bars, tile, rasterize, png, SMALL, LARGE, GRADED };

function main() {
console.log('Momentum — ikony znaku:');
writeFileSync(resolve(PUBLIC, 'favicon.svg'), faviconSvg());
console.log('   favicon.svg');
writePng('icons/favicon-32.png', 32, [tile(), ...bars(SMALL, GRADED)]);
// Ikony „any”: znak lekko pomniejszony, żeby miał oddech w kaflu.
writePng('icons/icon-192.png', 192, [tile(), ...bars(LARGE, GRADED, 0.9)]);
writePng('icons/icon-512.png', 512, [tile(), ...bars(LARGE, GRADED, 0.9)]);
// Maskable: pełny kwadrat, znak w bezpiecznym kole (promień 40% boku).
writePng('icons/icon-maskable-512.png', 512, [tile(0), ...bars(LARGE, GRADED, 0.74)]);
// iOS sam zaokrągla rogi; przezroczyste narożniki zrobiłyby się czarne.
writePng('icons/apple-touch-icon.png', 180, [tile(0), ...bars(LARGE, GRADED, 0.9)]);
// Odznaka powiadomień na Androidzie: liczy się tylko kanał alfa.
writePng('icons/badge-96.png', 96, bars(LARGE, [1, 1, 1], 1.12));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
