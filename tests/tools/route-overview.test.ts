/**
 * Documentation generator (run with `npm run docs:routes`): writes a top-down SVG of every
 * shipped route plus a stats JSON, using the real route builder.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { it } from 'vitest';
import { buildRoute } from '../../src/core/route';
import { buildProfile, toUV } from '../../src/core/profile';
import { validateChart } from '../../src/core/validate';
import { loadChart, shippedLevels } from '../unit/helpers';

it('writes route overviews', () => {
  const outDir = join(process.cwd(), 'docs', 'levels');
  mkdirSync(outDir, { recursive: true });
  const all: Record<string, unknown> = {};
  for (const id of shippedLevels()) {
    const chart = loadChart(id);
    const route = buildRoute(chart);
    const prof = buildProfile(route);
    const rep = validateChart(chart);
    // Rotate into the (u, v) frame so the journey reads left to right.
    const poly = route.outlineBetween(-Infinity, Infinity).map(([x, z]) => toUV(x, z));
    const us = poly.map((p) => p[0]);
    const vs = poly.map((p) => p[1]);
    const minU = Math.min(...us) - 4;
    const maxU = Math.max(...us) + 4;
    const minV = Math.min(...vs) - 6;
    const maxV = Math.max(...vs) + 6;
    const sc = 6;
    const X = (u: number) => ((u - minU) * sc).toFixed(1);
    const Y = (v: number) => ((v - minV) * sc).toFixed(1);
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${((maxU - minU) * sc).toFixed(0)} ${((maxV - minV) * sc).toFixed(0)}" font-family="sans-serif" font-size="11">`;
    svg += `<rect width="100%" height="100%" fill="#101820"/>`;
    for (const ph of chart.phrases) {
      const u = prof.uAtTime(route.tempo.beatToSec(ph.beat));
      svg += `<line x1="${X(u)}" x2="${X(u)}" y1="0" y2="100%" stroke="#33485a" stroke-dasharray="4 4"/>`;
      svg += `<text x="${(Number(X(u)) + 4).toFixed(1)}" y="14" fill="#8fb3c8">${ph.id} · beat ${ph.beat}</text>`;
    }
    svg += `<polygon points="${poly.map(([u, v]) => `${X(u)},${Y(v)}`).join(' ')}" fill="#e8dcc2" stroke="#b79c6a" stroke-width="0.6"/>`;
    for (const p of route.pickups) {
      const [u, v] = toUV(p.x, p.z);
      svg += `<circle cx="${X(u)}" cy="${Y(v)}" r="2.4" fill="#49d0c0"/>`;
    }
    for (const o of route.obstacles) {
      const [u, v] = toUV(o.x, o.z);
      svg += `<circle cx="${X(u)}" cy="${Y(v)}" r="${Math.max(2, o.radius * sc).toFixed(1)}" fill="${o.openTime !== undefined ? '#f0a030' : '#e0506a'}"/>`;
    }
    for (const c of route.corners) {
      const [u, v] = toUV(c.x, c.z);
      svg += `<circle cx="${X(u)}" cy="${Y(v)}" r="1.1" fill="#b0402a"/>`;
    }
    svg += '</svg>';
    writeFileSync(join(outDir, `${id}-route.svg`), svg);
    let spanMax = 0;
    const centers: number[] = [];
    for (let u = prof.uMin; u <= prof.uMax; u += 10) {
      spanMax = Math.max(spanMax, prof.spanAt(u));
      centers.push(Math.round(prof.centerAt(u) * 10) / 10);
    }
    all[id] = {
      ...rep.stats,
      warnings: rep.warnings,
      uLength: Math.round(prof.uMax - prof.uMin),
      maxWindowSpan: Math.round(spanMax * 10) / 10,
      centerEvery10u: centers,
      cornerToleranceMs: {
        min: Math.round(rep.stats.minToleranceMs),
        max: Math.round(rep.stats.maxToleranceMs),
      },
    };
  }
  writeFileSync(join(outDir, 'route-stats.json'), JSON.stringify(all, null, 1));
});
