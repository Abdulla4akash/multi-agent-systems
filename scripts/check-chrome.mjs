// Run against the local Astro preview. Use NotesX's existing Puppeteer dependency
// and an explicitly selected Google Chrome installation, with a fresh profile.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { labs } from "../reader/experiments.js";

const require = createRequire(new URL("../../notesx/package.json", import.meta.url));
const { default: puppeteer } = await import(pathToFileURL(require.resolve("puppeteer")));
const { slug, lessons } = JSON.parse(readFileSync(new URL("../course.json", import.meta.url)));
const origin = new URL(process.argv[2] || "http://127.0.0.1:4321");
assert.ok(["localhost", "127.0.0.1"].includes(origin.hostname), "Use a local preview");
const paths = lessons.filter(l => l.slug).map(l => `/${slug}/${l.slug}/en/`);
assert.ok(process.env.CHROME_PATH, "Set CHROME_PATH to the installed Google Chrome executable");
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH, headless: true, args: [
    "--disable-dev-shm-usage", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1"
  ]
});
try {
  console.log(await browser.version());
  const page = await browser.newPage();
  await page.setBypassServiceWorker(true);
  const errors = [];
  page.on("pageerror", e => errors.push(String(e)));
  const visit = async path => {
    const res = await page.goto(new URL(path, origin).href, { waitUntil: "load" });
    assert.ok([200, 304].includes(res.status()), path + " HTTP " + res.status());
  };
  const follow = async (selector, path) => {
    const link = await page.waitForSelector(selector);
    await link.focus();
    await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.keyboard.press("Enter")]);
    assert.equal(new URL(page.url()).pathname, path);
  };
  await visit("/self-learning/");
  await follow(`a[href="/${slug}/"]`, "/" + slug + "/");
  assert.deepEqual(await page.$$eval(".chapter-list a", links => links.map(a => a.pathname)), paths);
  await follow(".chapter-list a", paths[0]);
  let inputs = 0, answers = 0, presets = 0;
  for (const [i, path] of paths.entries()) {
    if (i) await follow(`.chapter-nav-bottom a[href="${path}"]`, path);
    const lab = labs[i + 1];
    await page.waitForSelector(".cn-canvas svg");
    const menu = await page.$(".cn-course summary");
    await menu.focus();
    await page.keyboard.press("Enter");
    assert.equal(await page.$$eval(".cn-course[open] a", links => links.length), paths.length);
    await page.keyboard.press("Enter");
    assert.deepEqual(await page.evaluate(() => Array.from(document.querySelectorAll('a[href^="#"]'))
      .filter(a => a.hash && !document.getElementById(decodeURIComponent(a.hash.slice(1)))).map(a => a.hash)), [], path);
    for (const [width, theme] of [[1440, "light"], [320, "dark"]]) {
      await page.setViewport({ width, height: 850 });
      await page.focus(".theme-select");
      await page.keyboard.press("End");
      await page.keyboard.press("Home");
      if (theme === "dark") await page.keyboard.press("ArrowDown");
      await page.waitForFunction(t => document.documentElement.dataset.theme === t, {}, theme);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(() => Math.abs(document.querySelector(".cn-canvas svg").viewBox.baseVal.width -
        document.querySelector(".cn-canvas").clientWidth) < 2);
      const layout = await page.evaluate(() => {
        const svg = document.querySelector(".cn-canvas svg"), box = svg.getBoundingClientRect();
        const outside = [...svg.querySelectorAll("text")].filter(node => {
          const r = node.getBoundingClientRect();
          return r.left < box.left - 4 || r.right > box.right + 4;
        }).map(node => node.textContent);
        return { outside, overflow: document.documentElement.scrollWidth - innerWidth,
          equations: document.querySelectorAll("math").length,
          errors: document.querySelectorAll(".katex-error").length };
      });
      assert.equal(layout.overflow, 0, path + " layout " + width);
      assert.ok(layout.equations > 0 && !layout.errors);
      assert.deepEqual(layout.outside, [], path + " chart " + width);
    }
    const buttons = await page.$$(".cn-presets button");
    assert.equal(buttons.length, lab.presets.length);
    for (const [j, button] of buttons.entries()) {
      await button.focus();
      await page.keyboard.press("Enter");
      assert.equal(await button.evaluate(b => b.getAttribute("aria-pressed")), "true");
      const result = lab.view(...lab.presets[j].slice(1));
      assert.deepEqual(await page.$$eval(".cn-measurements dd", nodes => nodes.map(n => n.textContent)),
        Object.values(result.stats).map(String), path);
      presets++;
    }
    const controls = await page.$$(".cn-variables input");
    assert.equal(controls.length, lab.controls.length);
    for (const control of controls) {
      const state = () => control.evaluate(c => c.type === "checkbox" ? c.checked : c.valueAsNumber);
      const old = await state();
      assert.ok(await control.evaluate(c => c.labels.length && c.labels[0].textContent.trim()));
      await control.focus();
      await page.keyboard.press(typeof old === "boolean" ? "Space" :
        await control.evaluate(c => c.valueAsNumber === Number(c.max)) ? "ArrowLeft" : "ArrowRight");
      assert.notEqual(await state(), old, path);
      inputs++;
    }
    const recall = await page.$$("article details:not(.cn-course) > summary");
    assert.equal(recall.length, 5);
    for (const summary of recall) {
      await summary.focus();
      await page.keyboard.press("Space");
      assert.ok(await summary.evaluate(s => s.parentElement.open &&
        s.parentElement.innerText.length > s.innerText.length + 10));
      answers++;
    }
    await page.focus(".cn-end button");
    await page.keyboard.press("Enter");
    await page.evaluate(() => document.querySelector("#experiment").scrollIntoView({ behavior: "instant" }));
    await page.waitForFunction(() => document.querySelector(".cn-progress").value > 0);
    await visit("/self-learning/");
    const saved = await page.evaluate(p => JSON.parse(localStorage.getItem("notesx:mas:position:" + p)), path);
    assert.equal(saved?.id, "experiment", path);
    await visit(path);
    await page.waitForSelector('.cn-end button[aria-pressed="true"]');
    await page.waitForFunction(() => scrollY > 100 && Math.abs(document.querySelector("#experiment")
      .getBoundingClientRect().top) < 155 && document.querySelector('.cn-course [aria-current="page"][data-complete]'));
    console.log("Checked", path);
  }
  for (const path of paths.slice(0, -1).reverse()) {
    await follow(`.chapter-nav-bottom a[href="${path}"]`, path);
  }
  await visit("/");
  const search = await page.waitForSelector(".pagefind-ui__search-input");
  await search.type("martingale", { delay: 45 });
  await page.waitForSelector(`.pagefind-ui__result a[href*="${paths[3]}"]`);
  const missing = await page.evaluate(async routes => {
    const index = await import(location.origin + "/pagefind/pagefind.js");
    const results = await index.search("experiment");
    const urls = await Promise.all(results.results.map(async r => (await r.data()).url));
    return routes.filter(path => !urls.some(url => url.includes(path)));
  }, paths);
  assert.deepEqual(missing, [], "Search coverage");
  const subjects = await page.evaluate(async () => {
    const markup = await (await fetch("/msc-ai-manchester/")).text();
    const doc = new DOMParser().parseFromString(markup, "text/html");
    return [...new Set([...doc.querySelectorAll('a[href^="/comp"]')].map(a => a.getAttribute("href").split("/")[1]))];
  });
  assert.equal(subjects.length, 9, "MSc subjects");
  for (const course of ["computational-neuroscience", "reinforcement-learning", ...subjects]) {
    await visit("/" + course + "/");
    const target = await page.$eval('a[href$="/en/"]', a => a.pathname);
    await visit(target);
    assert.ok(await page.$eval("article", a => a.innerText.trim().length > 100), target);
    console.log("Regression sample", target);
  }
  assert.deepEqual(errors, []);
  console.log({ inputs, presets, answers, lessons: paths.length });
} finally {
  await browser.close();
}
