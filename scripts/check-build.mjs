// Offline by default. Pass --live after release to verify the same production
// chapters, equations, course menu, reference anchors and static resources.
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const root = fileURLToPath(new URL("../", import.meta.url));
const source = path => readFileSync(join(root, path), "utf8");
const { origin, slug, lessons } = JSON.parse(source("course.json"));
const live = process.argv.includes("--live");
const dir = process.argv.slice(2).find(arg => !arg.startsWith("--"));
const dist = join(resolve(dir || join(root, "../notesx")), "dist");
const routes = lessons.filter(l => l.slug).map(l => `/${slug}/${l.slug}/en/`);
const decode = text => text.replace(/&(#x[\da-f]+|#\d+|quot|apos|lt|gt|amp);/gi, (_, c) => {
  if (c.startsWith("#")) return String.fromCodePoint(Number(c.slice(1).replace(/^x/i, "0x")));
  return ({ apos: "'", quot: '"', lt: "<", gt: ">", amp: "&" })[c];
});

async function get(path) {
  if (!live) return readFileSync(join(dist, path, path.endsWith("/") ? "index.html" : ""), "utf8");
  const response = await fetch(origin + path, { signal: AbortSignal.timeout(30000) });
  assert.ok(response.ok, `${path} returned ${response.status}`);
  return await response.text();
}

const course = await get(`/${slug}/`);
let total = 0, answers = 0;
for (const [i, path] of routes.entries()) {
  const html = await get(path);
  const md = source("notes/" + lessons[i].slug + ".en.md");
  assert.ok(course.includes(`href="${path}"`), "Missing index entry " + path);
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  assert.ok(html.includes('class="cn-course"') && html.includes(`data-chapter="${String(i + 1).padStart(2, "0")}"`));
  assert.doesNotMatch(html, /katex-error|<!-- model:|\.\.\/figures\//);
  const anchors = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
  for (const match of md.matchAll(/<!-- model:[a-z0-9-]+ -->\n\[.+?\]\(https:\/\/[^#]+#([^)]+)\)/g)) {
    assert.ok(anchors.has(match[1]), "Broken model destination " + match[1]);
  }
  for (const match of html.matchAll(/href="#(ref-\d+)"/g)) assert.ok(anchors.has(match[1]));
  const urls = [...md.split("## References")[1].matchAll(/\]\((https:\/\/[^)]+)\)/g)].map(m => m[1]);
  const bibliography = html.split('<h2 id="references">')[1].split('<div class="cn-end"')[0];
  assert.deepEqual([...bibliography.matchAll(/href="(https:\/\/[^"]+)"/g)].map(m => decode(m[1])),
    urls, "Reference destinations differ on " + path);
  assert.deepEqual([...html.matchAll(/href="#(ref-\d+)"/g)].map(m => m[1]),
    [...md.matchAll(/\]\(#(ref-\d+)\)/g)].map(m => m[1]), "Rendered citations differ on " + path);
  const menu = html.match(/<details class="cn-course"[\s\S]*?<\/details>/)?.[0] || "";
  assert.deepEqual([...menu.matchAll(/href="([^"]+)"/g)].map(m => m[1]), routes);
  assert.ok(menu.includes(`href="${path}" aria-current="page"`));
  const nav = html.match(/<nav class="chapter-nav chapter-nav-bottom".*?<\/nav>/s)?.[0] || "";
  assert.deepEqual([...nav.matchAll(/href="([^"]+)"/g)].map(m => m[1]), [routes[i - 1], routes[i + 1]].filter(Boolean));
  const recall = html.match(/<h2 id="active-recall">([\s\S]*?)<h2 id="references">/)?.[1] || "";
  const count = recall.match(/<summary>\d\./g)?.length;
  assert.equal(count, 5, "Recall answers in " + path);
  answers += count;
  const original = [...md.matchAll(/\$\$?([^$]+?)\$\$?/g)].map(m => m[1].trim());
  assert.ok(original.length > 0, "No mathematics on " + path);
  const rendered = [...html.matchAll(/<annotation encoding="application\/x-tex">([\s\S]*?)<\/annotation>/g)]
    .map(m => decode(m[1]).trim());
  assert.deepEqual(rendered, original, "KaTeX source differs on " + path);
  assert.equal(html.match(/<math\b/g)?.length, rendered.length);
  total += rendered.length;
  console.log(lessons[i].slug, rendered.length, "expressions");
}
let assets = 0;
for (const folder of ["reader", "figures"]) {
  for (const file of readdirSync(join(root, folder))) {
    if (!/^[a-z0-9-]+\.(svg|js|css)$/.test(file)) continue;
    const path = folder + "/" + file;
    const body = await get("/" + slug + "/" + path);
    assert.ok(body === source(path), "Changed or missing asset " + path);
    assets++;
  }
}
console.log(live ? origin : "Local build", "·", routes.length, "lessons ·", total,
  "math expressions ·", answers, "answers ·", assets, "matching assets");
