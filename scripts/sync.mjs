// Translate portable study notes into NotesX's regular Markdown collection.
// Only the subject registry entry in NotesX is maintained by hand.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const root = fileURLToPath(new URL("../", import.meta.url));
const check = process.argv.includes("--check");
const arg = process.argv.slice(2).find(value => !value.startsWith("--"));
const site = resolve(arg ?? join(root, "../notesx"));
const read = path => readFileSync(join(root, path), "utf8");
const { name, slug, lessons, origin } = JSON.parse(read("course.json"));
const files = new Map();
const num = value => String(value).padStart(2, "0");
const safe = text => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const base = `/${slug}`;
const pathTo = lesson => `${base}/${lesson.slug}/en/`;
assert.equal(slug, "multi-agent-systems");
assert.equal(lessons.length, 18);
assert.equal(JSON.parse(readFileSync(join(site, "package.json"), "utf8")).name, "notesx");
assert.ok(readFileSync(join(site, "src/config/subjects.ts"), "utf8").includes(`slug: "${slug}"`),
  "Register the self-learning subject in NotesX before syncing.");

function navigation(current) {
  const rows = lessons.map(lesson => {
    const label = `<span>${num(lesson.number)}</span> ${safe(lesson.topic)}`;
    return lesson.slug
      ? `<li><a href="${pathTo(lesson)}"${lesson === current ? ' aria-current="page"' : ""}>${label}</a></li>`
      : `<li>${label} <small>Upcoming</small></li>`;
  }).join("");
  return `<details class="cn-course" data-pagefind-ignore data-chapter="${num(current.number)}">
<summary>${safe(name)} <span>${num(current.number)} / ${lessons.length}</span></summary>
<nav aria-label="Course lessons"><ol>${rows}</ol></nav>
</details>`;
}

function picture(_, alt, file) {
  const drawing = read("figures/" + file);
  assert.ok(drawing.includes("<desc") && alt.trim(), "Provide a diagram description");
  const src = `${base}/figures/${file}`;
  const portrait = drawing.includes('<view id="portrait"') ?
    `<source media="(max-width: 580px)" srcset="${src}#portrait">` : "";
  const toggle = drawing.includes('<view id="test"') ?
    '<button class="cn-labels" type="button" hidden>Hide labels</button>' : "";
  return `<figure class="cn-figure" data-figure="${file.slice(0, -4)}">
<picture>${portrait}<img src="${src}" alt="${safe(alt).replaceAll('"', '&quot;')}"></picture>
${toggle}
</figure>`.replaceAll("\n", "");
}

function chapter(lesson) {
  const text = read(`notes/${lesson.slug}.en.md`).trim();
  const [, title, prose] = text.match(/^# ([^\n]+)\n\n([\s\S]+)$/) ?? [];
  assert.ok(title?.startsWith(lesson.topic), "Start the note with its topic as an H1");
  const modules = ["reading"];
  const body = prose
    .replace(/!\[([^\]]+)\]\(\.\.\/figures\/([a-z0-9-]+\.svg)\)/g, picture)
    .replace(/<!-- model:([a-z0-9-]+) -->\n\[.+?\]\((https:[^)]+)\)/g, (_, id, url) => {
      assert.ok(url.startsWith(origin + pathTo(lesson) + "#"), "Check the link to the live model");
      assert.ok(existsSync(join(root, "reader", id + ".js")), "Missing model script");
      modules.push(id);
      return `<div data-cn-${id} data-pagefind-ignore></div>`;
    });
  assert.doesNotMatch(body, /<!-- model:|\.\.\/figures\//, "Unresolved model or image");
  return `---
subject: "Self Learning"
chapter: ${lesson.number}
title: ${JSON.stringify(title)}
language: en
---

<!-- Source: github.com/Abdulla4akash/multi-agent-systems. Edit the original note. -->
<link rel="stylesheet" href="${base}/reader/lesson.css">

${navigation(lesson)}

${body}

<div class="cn-end" data-pagefind-ignore><button type="button" hidden aria-pressed="false">Mark lesson complete</button><a href="#top">Back to top ↑</a></div>

${modules.map(id => `<script type="module" src="${base}/reader/${id}.js"></script>`).join("\n")}
`;
}

for (const [index, lesson] of lessons.entries()) {
  assert.equal(lesson.number, index + 1);
  if (!lesson.slug) continue;
  assert.match(lesson.slug, new RegExp("^" + num(lesson.number) + "-[a-z0-9-]+$"));
  assert.ok(index === 0 || lessons[index - 1].slug, "Publish in order");
  files.set(`src/content/notes/${slug}/${lesson.slug}.en.md`, chapter(lesson));
}
assert.equal(readdirSync(join(root, "notes")).filter(file => file.endsWith(".en.md")).length,
  files.size, "The lesson files and course.json differ");
for (const folder of ["figures", "reader"]) {
  for (const file of readdirSync(join(root, folder))) {
    if (!/^[a-z0-9-]+\.(svg|css|js)$/.test(file)) continue;
    files.set(`public/${slug}/${folder}/${file}`, read(folder + "/" + file));
  }
}
for (const [path, data] of files) {
  const dest = join(site, path);
  if (existsSync(dest) && readFileSync(dest, "utf8") === data) continue;
  if (check) {
    console.error("Missing or out of date:", path);
    process.exitCode = 1;
    continue;
  }
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, data);
  console.log("Wrote", path);
}
if (!process.exitCode) console.log(`${files.size} NotesX files ${check ? "verified" : "synchronised"}.`);
