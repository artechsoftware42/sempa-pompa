/** A smooth water surface in normalized coordinates, shared by water and type. */
export function fluidSurface(level: number, amplitude: number, time: number) {
  const height = (x: number) => level + amplitude * (
    Math.sin(x * 8.2 + time * 1.15) * .62 +
    Math.sin(x * 14 - time * .88) * .28 +
    Math.cos(x * 3.6 + time * .56) * .29 +
    Math.sin(x * 26 - time * 2.2) * .04
  );
  const slope = (x: number) => amplitude * (
    Math.cos(x * 8.2 + time * 1.15) * 8.2 * .62 +
    Math.cos(x * 14 - time * .88) * 14 * .28 -
    Math.sin(x * 3.6 + time * .56) * 3.6 * .29 +
    Math.cos(x * 26 - time * 2.2) * 26 * .04
  );
  const n = (value: number) => value.toFixed(5);
  const segments = 16;
  const step = 1.1 / segments;
  // Evaluate each wave node once; both cubic edges reuse its height and tangent.
  const points = Array.from({ length: segments + 1 }, (_, index) => {
    const x = -.05 + step * index;
    return { x, y: height(x), slope: slope(x) };
  });
  const outline: [number, number][] = [];
  let edge = 'M-.05 ' + n(points[0].y);
  for (let i = 0; i < segments; i++) {
    const a = points[i];
    const b = points[i + 1];
    for (let sample = 0; sample < 4; sample++) {
      const t = sample / 4;
      const s = 1 - t;
      outline.push([a.x + step * t, s*s*s*a.y + 3*s*s*t*(a.y + a.slope * step / 3) + 3*s*t*t*(b.y - b.slope * step / 3) + t*t*t*b.y]);
    }
    edge += 'C' + n(a.x + step / 3) + ' ' + n(a.y + a.slope * step / 3) + ' ' +
      n(b.x - step / 3) + ' ' + n(b.y - b.slope * step / 3) + ' ' + n(b.x) + ' ' + n(b.y);
  }
  // A narrow lens of water directly beneath the surface, rather than a
  // second, visibly separate wave. Its thickness stays responsive in SVG.
  const thickness = .012;
  let ribbon = edge + 'L1.05 ' + n(points[segments].y + thickness);
  for (let i = segments - 1; i >= 0; i--) {
    const a = points[i];
    const b = points[i + 1];
    ribbon += 'C' + n(b.x - step / 3) + ' ' + n(b.y + thickness - b.slope * step / 3) + ' ' +
      n(a.x + step / 3) + ' ' + n(a.y + thickness + a.slope * step / 3) + ' ' + n(a.x) + ' ' + n(a.y + thickness);
  }
  outline.push([1.05, points[segments].y], [1.05, 1.1], [-.05, 1.1]);
  const polygon = 'polygon(' + outline.map(([x, y]) => `${(x * 100).toFixed(3)}% ${(y * 100).toFixed(3)}%`).join(',') + ')';
  return { edge, fill: edge + 'L1.05 1.1H-.05Z', ribbon: ribbon + 'Z', polygon };
}

/** Map the viewport water geometry onto the logo without refraction or scaling offsets. */
export function logoWaterMatrix(x: number, y: number, width: number, height: number) {
  return [684 / width, 0, 0, 184 / height, -x * 684 / width, -y * 184 / height];
}
