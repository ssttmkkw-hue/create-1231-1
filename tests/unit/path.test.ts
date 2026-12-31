import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { buildPathSkirt, buildPathSlab } from '../../src/render/path';
import { buildRoute } from '../../src/core/route';
import { loadChart, miniChart, shippedLevels } from './helpers';

const style = () => ({ top: new THREE.MeshStandardMaterial(), side: new THREE.MeshStandardMaterial(), thickness: 0.5, bevel: 0.07, uvScale: 1 });

/**
 * Regression: until round 3 the chamfer and side faces were wound inwards, so the faces towards the
 * camera were culled and the road looked like a sheet of paper.
 */
describe('path slab', () => {
  for (const [name, chart] of [['mini', miniChart()], ...shippedLevels().map((id) => [id, loadChart(id)] as const)] as const) {
    it(`${name}: every face is wound outwards and matches its normal`, () => {
      const geo = buildPathSlab(buildRoute(chart), -Infinity, Infinity, style()).geometry;
      const p = geo.getAttribute('position');
      const n = geo.getAttribute('normal');
      const idx = geo.getIndex()!;
      const [a, b, c, v] = [0, 0, 0, 0].map(() => new THREE.Vector3());
      let wrong = 0;
      for (let i = 0; i < idx.count; i += 3) {
        a.fromBufferAttribute(p, idx.getX(i));
        b.fromBufferAttribute(p, idx.getX(i + 1)).sub(a);
        c.fromBufferAttribute(p, idx.getX(i + 2)).sub(a);
        v.fromBufferAttribute(n, idx.getX(i));
        // relative to the edge lengths: float rounding leaves zero-width slivers along straight edges
        const size = b.length() * c.length();
        if (b.cross(c).dot(v) < -1e-5 * size) wrong++;
      }
      expect(wrong).toBe(0);
    });
  }

  it('the contact skirt fades to nothing at its outer edge', () => {
    const geo = buildPathSkirt(buildRoute(miniChart()), -Infinity, Infinity, -1).geometry;
    const col = geo.getAttribute('color');
    expect(col.itemSize).toBe(4);
    expect(col.getW(0)).toBe(1);
    expect(col.getW(col.count - 1)).toBe(0);
  });
});
