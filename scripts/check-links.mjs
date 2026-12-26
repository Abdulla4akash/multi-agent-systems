// Network check, kept separate from the repeatable offline tests.
// A success checks delivery only. Always read the actual source as well.
import { readFileSync } from "node:fs";
const root = new URL("../", import.meta.url);
const read = path => readFileSync(new URL(path, root), "utf8");
const { lessons } = JSON.parse(read("course.json"));
const query = process.argv[2];
const selected = lessons.filter(l => l.slug && (!query || l.number === Number(query)));
if (!selected.length) throw new Error("Expected a published lesson number");

const urls = new Set();
for (const lesson of selected) {
  const references = read("notes/" + lesson.slug + ".en.md").split("## References")[1];
  for (const match of references.matchAll(/\]\((https:\/\/[^)]+)\)/g)) urls.add(match[1]);
}
const queue = [...urls];
let ok = 0;
async function worker() {
  while (queue.length) {
    const url = queue.shift();
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(25000),
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; NotesXLinkCheck/1.0; +https://github.com/Abdulla4akash/multi-agent-systems)",
          "Accept": "text/html,application/xhtml+xml,application/pdf;q=0.9,*/*;q=0.8"
        }
      });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const data = Buffer.from(await response.arrayBuffer());
      const pdf = data.subarray(0, 5).toString() === "%PDF-";
      const body = pdf ? "" : data.toString();
      const title = body.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1].trim();
      if (data.byteLength < 1000 ||
          /checking your browser|cookies must be enabled|captcha|access denied|not found|just a moment/i.test(title ?? "")) {
        throw new Error("Check response manually (" + (title || "short response") + ")");
      }
      if (!pdf && !title && !/Deep Feedforward|feedforward/i.test(body)) {
        throw new Error("Expected an academic HTML page or PDF");
      }
      console.log(response.status, title || (pdf ? "PDF" : "Book chapter"), url);
      ok++;
    } catch (error) {
      process.exitCode = 1;
      console.error("Review", url, error.message);
    }
  }
}
await Promise.all([worker(), worker(), worker()]);
console.log(ok + " of " + urls.size + " links returned readable resources.");
