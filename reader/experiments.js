// Controls, worked settings and descriptions for the 18 interactive figures.
// A preset is [label, ...input values] in control order. The first one defines
// the static illustration as well as the initial state in the reader.
import * as m from "./models.js";

const slider = (label, min, max, step, unit = "") => ({ label, min, max, step, unit });
const fmt = (x, digits = 2) => (Math.abs(x) < 0.5 * 10 ** -digits ? 0 : x)
  .toFixed(digits).replace("-", "−");
const pct = x => fmt(x * 100, 1) + "%";
const line = (points, style = "main", label = "") => ({ points, style, label });
const dot = (x, y, style = "main", shape = "solid") => ({ x, y, style, shape });
const sample = (lo, hi, fn, n = 120) => Array.from({ length: n + 1 }, (_, j) => {
  const x = lo + j / n * (hi - lo);
  return [x, fn(x)];
});
const panel = (xLabel, yLabel, x, y, lines, marks = []) => ({ xLabel, yLabel, x, y, lines, marks });
const chart = (stats, note, ...panels) => ({ stats, note, panels });
function scale(values, min = 0) {
  const lo = Math.min(0, ...values), hi = Math.max(min, ...values);
  const step = [0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 4, 5, 10, 20, 25, 50, 100]
    .find(size => (hi - lo) / size <= 5) ?? 200;
  const a = Math.floor(lo / step), b = Math.ceil(hi / step);
  return Array.from({ length: Math.max(2, b - a + 1) }, (_, j) => +((a + j) * step).toFixed(4));
}

export const labs = {
};
