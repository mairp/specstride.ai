#!/usr/bin/env node
// Generates the social card (public/og.png, 1200×630), the Apple touch icon and
// favicon.ico from the same mark geometry as the hero, on the site's paper
// (paper & ink: stock, graph grid, ink, sage for what is done, ochre for what runs).
// Fonts are the committed JetBrains Mono subsets in scripts/assets (OFL).
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import { geometry } from './mark.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fonts = ['Regular', 'Bold'].map((w) => join(root, `scripts/assets/JetBrainsMonoNL-${w}.ttf`));
const g = geometry();
const C = { bg: '#E7E3D9', paper: '#F2EFE8', fg: '#141413', text: '#26251F', muted: '#5E5D59', accent: '#7A5512', ok: '#3F6B58', border: '#C9C3B5', grid: '#D6D1C5', gridMajor: '#C8C2B4' };

/** The mark as SVG shapes: thick track (half a cell wide) and gate posts. */
function markShapes(x0, y0, unit, { gates = true, lit = 3 } = {}) {
  const half = unit / 2;
  const rects = g.segs.map(([ax, ay, bx, by]) => {
    const [X1, Y1, X2, Y2] = [ax * unit, ay * unit, bx * unit, by * unit];
    if (Y1 === Y2) {
      const l = Math.min(X1, X2), r = Math.max(X1, X2);
      return `<rect x="${x0 + l - (X1 === X2 ? half : 0)}" y="${y0 + Y1 - half}" width="${r - l}" height="${unit}" />`;
    }
    const t = Math.min(Y1, Y2), b = Math.max(Y1, Y2);
    return `<rect x="${x0 + X1 - half}" y="${y0 + t - half}" width="${unit}" height="${b - t + unit}" />`;
  });
  // gate order matches the hero: the S is driven from its top-right end
  const rows = [...new Set(g.gates.map(([, y]) => y))].sort((a, b) => a - b);
  const ordered = rows.flatMap((y, i) => {
    const row = g.gates.filter(([, gy]) => gy === y).sort((a, b) => a[0] - b[0]);
    return i % 2 === 0 ? row.toReversed() : row;
  });
  const posts = gates
    ? ordered.map(([x, y], i) => {
        const col = i < lit ? C.ok : i === lit ? C.accent : C.muted;
        const w = Math.max(2, unit * 0.22);
        return `<rect x="${x0 + x * unit - w / 2}" y="${y0 + y * unit - unit * 1.05}" width="${w}" height="${unit * 2.1}" fill="${col}" />`;
      })
    : [];
  return `<g fill="${C.fg}">${rects.join('')}</g>${posts.join('')}`;
}

function png(svg, width) {
  return new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    font: { fontFiles: fonts, loadSystemFonts: false, defaultFontFamily: 'JetBrains Mono NL' },
  }).render().asPng();
}

// ── social card ────────────────────────────────────────────────────────────
const unit = 24;
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <pattern id="minor" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="${C.grid}" stroke-width="1" /></pattern>
    <pattern id="major" width="120" height="120" patternUnits="userSpaceOnUse"><rect width="120" height="120" fill="url(#minor)" /><path d="M120 0H0V120" fill="none" stroke="${C.gridMajor}" stroke-width="1.2" /></pattern>
  </defs>
  <rect width="1200" height="630" fill="${C.bg}" />
  <rect width="1200" height="630" fill="url(#major)" />
  <rect x="24" y="24" width="1152" height="582" rx="8" fill="none" stroke="${C.border}" stroke-width="2" />
  <g font-family="JetBrains Mono NL">
    <text x="80" y="104" font-size="24" fill="${C.ok}">open source · runs on your machine · your models, your keys</text>
    ${markShapes(80, 160, unit)}
    <text x="540" y="200" font-size="30" font-weight="700" fill="${C.muted}">specstride</text>
    <text x="540" y="268" font-size="42" font-weight="700" fill="${C.fg}">“Done” that means done.</text>
    <text x="540" y="318" font-size="23" fill="${C.text}">Development governance for coding agents.</text>
    <text x="540" y="354" font-size="23" fill="${C.muted}">Every phase reviewed, signed and committed.</text>
    <text x="80" y="488" font-size="26" fill="${C.text}" xml:space="preserve">━━━━┿━━━━━━━━━┿━━━━━━━━━┿━━━━━━━━━┿╍╍╍╍╍╍╍╍╍┿╍╍╍╍</text>
    <text x="80" y="526" font-size="26" xml:space="preserve"><tspan fill="${C.ok}">    ✓ 1       ✓ 2       ✓ 3       </tspan><tspan fill="${C.accent}">• 4       </tspan><tspan fill="${C.muted}">· 5</tspan></text>
    <text x="1120" y="566" font-size="24" fill="${C.muted}" text-anchor="end">specstride.ai</text>
  </g>
</svg>`;
writeFileSync(join(root, 'public/og.png'), png(og, 1200));

// ── icons: the mark on paper ─────────────────────────────────
function icon(size, padUnits = 1.6) {
  const span = g.width + padUnits * 2;
  const u = size / span;
  const y0 = (size - g.height * u) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${size * 0.18}" fill="${C.paper}" />${markShapes(padUnits * u, y0, u, { gates: size >= 64 })}</svg>`;
}
writeFileSync(join(root, 'public/apple-touch-icon.png'), png(icon(180), 180));

// favicon.ico: one 32×32 PNG wrapped in an ICO header
const p32 = png(icon(32, 1.2), 32);
const ico = Buffer.alloc(22);
ico.writeUInt16LE(0, 0); ico.writeUInt16LE(1, 2); ico.writeUInt16LE(1, 4);
ico.writeUInt8(32, 6); ico.writeUInt8(32, 7); ico.writeUInt8(0, 8); ico.writeUInt8(0, 9);
ico.writeUInt16LE(1, 10); ico.writeUInt16LE(32, 12); ico.writeUInt32LE(p32.length, 14); ico.writeUInt32LE(22, 18);
writeFileSync(join(root, 'public/favicon.ico'), Buffer.concat([ico, p32]));
console.log('gen-og: public/og.png, public/apple-touch-icon.png, public/favicon.ico');
