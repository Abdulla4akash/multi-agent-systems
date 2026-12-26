// Make the examples in a plain Markdown reader match the initial interactive state.
import { readFileSync, writeFileSync } from "node:fs";
import { labs } from "../reader/experiments.js";
import { renderChart } from "../reader/charts.js";

const root = new URL("../", import.meta.url);
const { lessons } = JSON.parse(readFileSync(new URL("course.json", root), "utf8"));
for (const [chapter, lab] of Object.entries(labs)) {
  const { slug } = lessons[chapter - 1];
  const target = new URL("figures/" + slug + ".svg", root);
  const svg = renderChart(lab, lab.view(...lab.presets[0].slice(1)), 720, true);
  writeFileSync(target, svg + "\n");
  console.log("Rendered", slug);
}
