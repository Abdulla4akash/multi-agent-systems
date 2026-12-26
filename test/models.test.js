import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as m from "../reader/models.js";
import { renderChart } from "../reader/charts.js";
import { labs } from "../reader/experiments.js";

const close = (a, b, tolerance = 1e-8) => assert.ok(Math.abs(a - b) < tolerance, a + " differs from " + b);
const text = name => readFileSync(new URL("../" + name, import.meta.url), "utf8");
const { lessons } = JSON.parse(text("course.json"));

for (const [number, lab] of Object.entries(labs)) {
  test(number + " · default illustration matches source and example settings are valid", () => {
    const slug = lessons[number - 1].slug;
    const svg = renderChart(lab, lab.view(...lab.presets[0].slice(1)), 720, true);
    assert.equal(text("figures/" + slug + ".svg").trim(), svg, "Run npm run figures");
    const note = text("notes/" + slug + ".en.md");
    assert.ok(note.includes("<!-- model:labs -->") && note.includes("../figures/" + slug + ".svg"));
    for (const [, ...values] of lab.presets) {
      assert.equal(values.length, lab.controls.length);
      lab.controls.forEach(({ type, min, max, step }, j) => {
        if (type) return;
        const n = (values[j] - min) / step;
        assert.ok(values[j] >= min && values[j] <= max);
        close(n, Math.round(n));
      });
      const view = lab.view(...values);
      for (const width of [246, 364, 692]) {
        assert.doesNotMatch(renderChart(lab, view, width), /NaN|Infinity|undefined|<script/);
      }
      for (const p of view.panels.filter(p => p.lines)) {
        for (const [x, y] of p.lines.flatMap(l => l.points)) {
          assert.ok(x >= p.x[0] - 1e-8 && x <= p.x.at(-1) + 1e-8);
          assert.ok(y >= p.y[0] - 1e-8 && y <= p.y.at(-1) + 1e-8);
        }
      }
    }
  });
}

test("all reachable control settings give finite readouts and stay inside the plotted domains", () => {
  let total = 0;
  for (const lab of Object.values(labs)) {
    function visit(values) {
      const control = lab.controls[values.length];
      if (control) {
        const { min, max, step, type } = control;
        const count = type === "bits" ? 256 : type === "check" ? 2 : Math.round((max - min) / step) + 1;
        for (let k = 0; k < count; k++) {
          visit([...values, type ? k : Number((min + step * k).toFixed(6))]);
        }
        return;
      }
      total++;
      const { stats, panels, note } = lab.view(...values);
      assert.doesNotMatch(Object.values(stats).join(" ") + note, /NaN|Infinity|undefined/);
      for (const p of panels) {
        if (p.type === "bars") assert.ok(p.values.every(n => n >= -1 && n <= 2));
        if (!p.lines) continue;
        const inside = (x, y) => x >= p.x[0] - 1e-8 && x <= p.x.at(-1) + 1e-8 &&
          y >= p.y[0] - 1e-8 && y <= p.y.at(-1) + 1e-8;
        for (const series of p.lines) assert.ok(series.points.every(([x, y]) => inside(x, y)), lab.title + " " + values);
        for (const marker of p.marks) assert.ok(inside(marker.x, marker.y), lab.title + " " + values);
      }
    }
    visit([]);
  }
  console.log("Lessons 01–18 ·", total, "control combinations");
});

test("01-agents-and-teams", () => {
  assert.deepEqual(m.traffic(4, 2, 1), { calls: 12, messages: 12, tokens: 4800 });
  for (const t of [0, 1, 2]) assert.equal(m.traffic(1, 4, t).messages, 0);
  assert.equal(m.traffic(4, 2, 2).tokens, 6000);
});

test("02-voting-and-independent-errors", () => {
  close(m.majority(3, 0.7, 0.5), 0.742);
  close(m.majority(51, 0.6, 1), 0.6);
  close(m.majority(5, 0.6), 0.68256);
});

test("03-sequential-voting-and-stopping", () => {
  const r = m.stopping(0.75, 2);
  close(r.mean, 3.2);
  close(r.error, 0.1);
  close(r.fixed, 0.1509765625);
  close(m.stopping(0.5, 6).mean, 36);
});

test("04-multi-agent-debate", () => {
  close(m.debate(0.6, 0.1, 2)[2], 0.676);
  close(m.debate(0.3, 0, 10).at(-1), 0.3);
  close(m.debate(0, 1, 1)[1], 1);
});

test("05-conformity-and-persuasion", () => {
  close(m.revision(0.8, 0.4, 0.15).final, 0.76);
  close(m.revision(0.8, 0.4, 0.1).final, 0.8);
  close(m.revision(1, 1, 1).final, 0);
});

test("06-verification-and-checked-proofs", () => {
  const r = m.proofVote(0.75, 0.9, 0.8);
  close(r.pass, 0.275);
  close(r.yes, 8 / 11);
  close(r.no, 2 / 29);
  close(m.proofVote(0.65, 1, 1).yes, 1);
  close(m.proofVote(0.65, 0.5, 0.5).no, 0.35);
});

test("07-judges-and-reviewers", () => {
  const r = m.judge(0.1, 0.9, 0.95);
  close(r.precision, 2 / 3);
  close(r.missed, 0.01);
  close(r.falseAlarm, 0.045);
  close(m.judge(0.01, 1, 1).precision, 1);
});

test("08-abstract-argumentation", () => {
  assert.deepEqual(m.grounded(1, 1, 0, 1, 1).accepted, ["A", "C"]);
  assert.deepEqual(m.grounded(1, 1, 1, 1, 1).accepted, ["A", "C", "E"]);
  assert.deepEqual(m.grounded(0, 0, 0, 0, 0).accepted, [..."ABCDE"]);
  assert.deepEqual(m.grounded(0, 1, 1, 1, 1).accepted, ["A", "B"]);
});

test("09-quantitative-argumentation", () => {
  const r = m.strength(0.5, 0.6, 0.5, 0.4);
  close(r.root, 0.7);
  close(r.quadratic, 0.5 + 0.245 / 1.49);
  [0.15, 0.1, -0.2].forEach((v, i) => close(r.contributions[i], v));
  close(m.strength(0.7, 0.6, 0.5, 0.8).root, 0.7);
  close(m.strength(0.7, 0, 0, 1).root, 0);
});

test("10-combining-evidence", () => {
  close(m.posterior(0.5, [0.6, 0.6, 0.9], [1, 1, 0]), 0.2);
  close(m.posterior(0.3, [0.9, 0.9], [1, 0]), 0.3);
  close(m.posterior(0.8, [0.5], [0]), 0.8);
});

test("11-source-dependence-and-provenance", () => {
  const r = m.relays(0.8, 0.9, 1);
  close(r.exact, 65 / 82);
  close(r.once, 0.74);
  close(r.naive, 0.5476 / 0.6152);
  close(m.relays(0.8, 1, 1).exact, 0.8);
  close(m.relays(0.8, 1, 0).exact, 16 / 17);
  close(m.relays(0.9, 0.5, 1).exact, 0.5);
});

test("12-revision-and-conflicting-evidence", () => {
  const r = m.timeline(0.8, 0.9, 1);
  close(r.exact[3], 0.1);
  close(r.excess, 0.49);
  close(m.timeline(0.8, 0.9, 0).excess, 0);
  close(m.timeline(0.95, 0.5, 1).exact[2], 0.5);
});

test("13-distributed-information-and-communication", () => {
  close(m.delivery(4, 0.8, 1, 1), 0.512);
  close(m.delivery(4, 0.8, 2, 1), 0.96 ** 3);
  close(m.delivery(9, 0.8, 1, 0), 0.8);
  close(m.delivery(2, 0.3, 3, 0), m.delivery(2, 0.3, 3, 1));
});

test("14-value-of-information", () => {
  const v = m.information(0.7, 0.85, 0.05);
  close(v.perfect, 0.3);
  close(v.sample, 0.15);
  close(v.net, 0.1);
  close(m.information(0.9, 0.8, 0).sample, 0);
  close(m.information(0.4, 1, 0).sample, 0.4);
});

test("15-second-opinions-under-deadlines", () => {
  const r = m.timely(0.5, 0.4, 3);
  close(r.utilisation, 0.6);
  close(r.correct, 75 * (1 - Math.exp(-0.8)));
  close(m.timely(1, 0.1, 0).correct, 0);
  assert.throws(() => m.timely(1, 0.5, 3), RangeError);
});

test("16-multi-agent-reinforcement-learning", () => {
  const h = m.coordinate(0.7, 0.6, 1);
  close(h[1][1], 0.618);
  assert.ok(h.at(-1).every(p => p > 0.99));
  assert.ok(m.coordinate(0.7, 0.6, 3).at(-1).every(p => p < 0.01));
  close(m.coordinate(0.6, 0.6, 1).at(-1)[0], 0.6);
  assert.deepEqual(m.coordinate(0, 1, 2).at(-1), [0, 1]);
});

test("17-opinion-dynamics-and-simulated-populations", () => {
  const r = m.opinions(0.1, 0, 4);
  assert.equal(r.clusters, 2);
  close(r.history[1][0], 0.16);
  close(r.history[4][3], 0.75);
  assert.equal(r.yes, 2);
  assert.equal(m.opinions(0.1, 1, 4).yes, 3);
  assert.equal(m.opinions(0, 1, 4).clusters, 5);
  for (const x of m.opinions(0.7, 1, 1).history[1]) close(x, 0.42);
});

test("18-evaluating-multi-agent-systems", () => {
  assert.deepEqual(m.comparison(3, 10), { vote: 66, team: 62, delta: -4, low: -10, high: 2 });
  close(m.comparison(5, 5).delta, 0);
  close(m.comparison(9, 10).low, 2);
  close(m.comparison(4, 0).high, -2);
});
