import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const { lessons } = JSON.parse(read("course.json"));
const published = lessons.filter(lesson => lesson.slug);

test("the roadmap has 18 ordered topics and no placeholder lessons", () => {
  assert.equal(lessons.length, 18);
  assert.equal(new Set(lessons.map(lesson => lesson.topic)).size, 18);
  assert.deepEqual(lessons.map(lesson => lesson.number), Array.from({ length: 18 }, (_, n) => n + 1));
  assert.deepEqual(lessons.slice(0, published.length), published);
  const files = readdirSync(new URL("../notes", import.meta.url)).filter(f => f.endsWith(".md")).sort();
  assert.deepEqual(files, published.map(entry => entry.slug + ".en.md"));
});

for (const lesson of published) {
  test(lesson.topic + " has a complete study note, five answers and linked references", () => {
    const note = read("notes/" + lesson.slug + ".en.md");
    assert.ok(note.startsWith("# " + lesson.topic + " — "));
    assert.equal(note.match(/^# /gm)?.length, 1);
    const [body, recall] = note.split("\n## Active recall\n");
    const [exercises, references] = recall.split("\n## References\n");
    assert.match(body, /\n## Summary\n/);
    assert.equal(exercises.match(/<details>/g)?.length, 5);
    assert.equal(exercises.match(/<\/details>/g)?.length, 5);
    for (let n = 1; n <= 5; n++) assert.ok(exercises.includes("<summary>" + n + ". "));
    assert.doesNotMatch(note, /\b(?:TODO|FIXME|TBD|PLACEHOLDER)\b/);
    assert.equal(note.match(/^\$\$$/gm)?.length % 2 || 0, 0);
    assert.doesNotMatch(note, /^\$\$.+/m, "Place each display delimiter on its own line");
    const targets = [...references.matchAll(/id="(ref-\d+)"/g)].map(match => match[1]);
    const used = [...note.matchAll(/\(#(ref-\d+)\)/g)].map(match => match[1]);
    assert.ok(targets.length >= 6 && targets.length === new Set(targets).size);
    assert.deepEqual(new Set(used), new Set(targets));
    assert.ok(references.includes("](https://"));
    for (const [, alt, file] of note.matchAll(/!\[([^\]]*)\]\(\.\.\/figures\/([^)]*)\)/g)) {
      assert.ok(alt.trim().length > 10);
      assert.match(file, /^[a-z0-9-]+\.svg$/);
      const svg = read("figures/" + file);
      assert.match(svg, /<desc/);
      assert.doesNotMatch(svg, /<script|(?:xlink:)?href="https?:/);
    }
    // Approximation for drafting. Count body, headings, captions and optional explanations.
    const prose = body.replace(/^# .*|^!\[.*|^\[Run .*|^<!--.*|^\|[- |]+$/gm, "")
      .replace(/<sup>.*?<\/sup>|<\/?(?:summary|details)>|[|#]/g, " ")
      .replace(/\$\$[^$]+\$\$|\$[^$]+\$/g, " formula ");
    const count = prose.trim().split(/\s+/).length;
    console.log(lesson.slug + " · approximately " + count + " words");
    assert.ok(count >= 1200 && count <= 1800);
  });
}
