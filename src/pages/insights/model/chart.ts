/** A round axis maximum (5, 10, 15, 20, …) with headroom above `value`. */
export function niceAxisMax(value: number, step = 5) {
  return Math.max(step, Math.ceil((value * 1.1) / step) * step);
}

/** Indices of about `count` evenly spaced axis labels; the last point is always labelled. */
export function labelIndices(length: number, count: number) {
  if (length <= count) return Array.from({ length }, (_, index) => index);
  const every = Math.ceil((length - 1) / (count - 1));
  const indices = [];
  for (let index = 0; index < length - every; index += every) indices.push(index);
  return [...indices, length - 1];
}

/**
 * Axis labels for a chart whose width follows the screen: `wide` labels from md up and
 * `narrow` ones below it. Each index comes with the classes that show it at the right widths.
 */
export function responsiveLabelIndices(length: number, wide: number, narrow: number) {
  const onWide = new Set(labelIndices(length, wide));
  const onNarrow = new Set(labelIndices(length, narrow));
  return [...new Set([...onWide, ...onNarrow])]
    .sort((a, b) => a - b)
    .map((index) => ({
      index,
      className: !onNarrow.has(index) ? "hidden md:block" : !onWide.has(index) ? "md:hidden" : "",
    }));
}

/**
 * Smooth SVG path through the points that never overshoots them
 * (monotone cubic interpolation, as d3's `curveMonotoneX`). Points are sorted by x.
 */
export function monotonePath(points: readonly (readonly [number, number])[]) {
  const n = points.length;
  const [first] = points;
  if (!first) return "";
  if (n === 1) return `M${first[0]},${first[1]}`;
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const at = (values: readonly number[], index: number) => values[index] ?? 0;
  const width = (i: number) => at(xs, i + 1) - at(xs, i);
  const slope = (i: number) => (at(ys, i + 1) - at(ys, i)) / width(i);
  const tangent = (i: number) => {
    if (i === 0) return slope(0);
    if (i === n - 1) return slope(n - 2);
    const [left, right] = [slope(i - 1), slope(i)];
    const blended = (left * width(i) + right * width(i - 1)) / (width(i - 1) + width(i));
    return (
      (Math.sign(left) + Math.sign(right)) *
      Math.min(Math.abs(left), Math.abs(right), 0.5 * Math.abs(blended))
    );
  };
  const tangents = xs.map((_, i) => tangent(i));
  let path = `M${first[0]},${first[1]}`;
  for (let i = 0; i < n - 1; i++) {
    const dx = width(i) / 3;
    const [x0, y0, x1, y1] = [at(xs, i), at(ys, i), at(xs, i + 1), at(ys, i + 1)];
    path += `C${x0 + dx},${y0 + at(tangents, i) * dx},${x1 - dx},${y1 - at(tangents, i + 1) * dx},${x1},${y1}`;
  }
  return path;
}
