/**
 * Generates every raster brand asset from vector source, so the identity stays
 * crisp at any size. Run `npm run assets` after changing the mark.
 *
 * Art direction: an ink field-notebook tile, a cream hand-drawn check and a
 * slightly rotated ember stamp. Flat colour only — no gradients, no glow.
 */
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const OUT = 'assets';
await mkdir(OUT, { recursive: true });

const INK = '#17150F';
const INK_SOFT = '#0F0E0B';
const INK_LINE = '#3A342A';
const PAPER = '#FBF7EE';
const EMBER = '#E2542C';

/** The check + ember stamp, parameterised for each canvas. */
const mark = ({ check, strokeWidth, stroke, stamp, stampFill = EMBER }) => `
  <path d="${check}" fill="none" stroke="${stroke}" stroke-width="${strokeWidth}"
    stroke-linecap="round" stroke-linejoin="round" />
  <rect x="${stamp.x}" y="${stamp.y}" width="${stamp.size}" height="${stamp.size}"
    rx="${(stamp.size * 0.2).toFixed(1)}" fill="${stampFill}"
    transform="rotate(12 ${stamp.x + stamp.size / 2} ${stamp.y + stamp.size / 2})" />
`;

const iconSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <rect width="1024" height="1024" fill="${INK}" />
  <rect x="56" y="56" width="912" height="912" rx="92" fill="none" stroke="${INK_LINE}" stroke-width="8" />
  ${mark({
    check: 'M288 548 L444 704 L744 368',
    strokeWidth: 100,
    stroke: PAPER,
    stamp: { x: 724, y: 186, size: 124 },
  })}
</svg>`;

const splashSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="768" height="768" viewBox="0 0 768 768">
  ${mark({
    check: 'M224 402 L334 512 L550 286',
    strokeWidth: 68,
    stroke: PAPER,
    stamp: { x: 536, y: 148, size: 84 },
  })}
</svg>`;

const foregroundSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  ${mark({
    check: 'M330 540 L438 648 L654 402',
    strokeWidth: 68,
    stroke: PAPER,
    stamp: { x: 640, y: 296, size: 88 },
  })}
</svg>`;

const backgroundSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <rect width="1024" height="1024" fill="${INK}" />
</svg>`;

const monochromeSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  ${mark({
    check: 'M330 540 L438 648 L654 402',
    strokeWidth: 68,
    stroke: '#FFFFFF',
    stamp: { x: 640, y: 296, size: 88 },
    stampFill: '#FFFFFF',
  })}
</svg>`;

const faviconSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 1024 1024">
  <rect width="1024" height="1024" rx="224" fill="${INK_SOFT}" />
  <rect x="56" y="56" width="912" height="912" rx="176" fill="none" stroke="${INK_LINE}" stroke-width="10" />
  ${mark({
    check: 'M292 548 L444 700 L736 374',
    strokeWidth: 96,
    stroke: PAPER,
    stamp: { x: 724, y: 186, size: 124 },
  })}
</svg>`;

const jobs = [
  ['icon.png', iconSvg, 1024],
  ['splash-icon.png', splashSvg, 768],
  ['android-icon-foreground.png', foregroundSvg, 1024],
  ['android-icon-background.png', backgroundSvg, 1024],
  ['android-icon-monochrome.png', monochromeSvg, 1024],
  ['favicon.png', faviconSvg, 128],
];

for (const [name, svg, size] of jobs) {
  await sharp(Buffer.from(svg))
    .resize(size, size, { fit: 'contain' })
    .png({ compressionLevel: 9 })
    .toFile(`${OUT}/${name}`);
  console.log(`✓ ${name}`);
}
