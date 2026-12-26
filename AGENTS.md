# Multi-Agent Systems · Agent instructions

## Standing task

Read this file, [PROGRESS.md](PROGRESS.md), [CURRICULUM.md](CURRICULUM.md) and [STYLE_GUIDE.md](STYLE_GUIDE.md). All eighteen lessons are complete. Check the release status in PROGRESS before acting. For a revision, change the requested chapters and preserve their permalinks. A request to prepare or review a draft alone does not authorise publication.

The reader has a BSc and MSc in computer science and an MSc in AI. Assume calculus, linear algebra, probability, optimisation and deep learning. Introduce game theory, argumentation, decision theory, social choice and queues from first principles.

## Repository boundaries

This public repository holds the canonical notes. Publish them inside the existing [NotesX](https://github.com/Abdulla4akash/notesx) **Self Learning** section. The site runs on Vercel at [notesx-sandy.vercel.app](https://notesx-sandy.vercel.app/). The site already exists. Keep using it. Do not create another website, Pages deployment, repository or Vercel project for subsequent lessons.

- [course.json](course.json) is the ordered roster. A `slug` means a real English lesson exists. Keep any unwritten topics unlinked and labelled Upcoming. Never generate placeholder pages.
- [notes/](notes/) contains one `NN-slug.en.md` per lesson. [LESSON_TEMPLATE.mdx](LESSON_TEMPLATE.mdx) uses the Markdown subset accepted by NotesX. Use the structure, replacing every placeholder. Read the preceding note to preserve notation and the level of explanation.
- [figures/](figures/) holds original SVGs. For Lessons 01–18 edit [models.js](reader/models.js), [experiments.js](reader/experiments.js), [charts.js](reader/charts.js) or [labs.js](reader/labs.js) as needed. The first preset drives both the interactive starting state and a static figure generated with `npm run figures`. Never hand-edit those generated SVGs. Use unique descriptive names. [reader/](reader/) holds course-only CSS and native ES modules. No new dependencies, backend, analytics or remote runtime services are needed.
- [scripts/sync.mjs](scripts/sync.mjs) generates NotesX frontmatter, the course menu, figure markup, optional model imports and reading controls. It writes only matching files under `src/content/notes/multi-agent-systems/` and `public/multi-agent-systems/` in NotesX. Re-sync all notes so older menus know about a newly published lesson.
- NotesX already registers this subject in `src/config/subjects.ts`. Its Astro pages supply the chapter heading, table of contents, theme selector, previous/next links, KaTeX and Pagefind. Use chapter numbers 1–18. Keep subject code `Self Learning` and language `en`.
- Keep both repositories free of private data, credentials, local paths, downloaded papers, build products and browser captures. Preserve unrelated edits. Never reset, clean, force-push or overwrite another contributor's work.

## Authoring checklist

1. Fetch both default branches, check status and compare the current commits with their remotes. Work from up-to-date clean files or a fresh worktree, leaving unrelated changes alone. Check the production lesson index and any pending release noted in PROGRESS before creating new material.
2. Follow the requested curriculum entry. Choose a concrete question and state the learning outcome through the explanation. Give the result of a perturbation or worked example. Keep prerequisites focused. Record future ideas only as roadmap items.
3. Read authoritative textbooks and primary papers. Verify every material claim, measurement, symbol and source. Distinguish evidence, hypotheses and model predictions explicitly. Never invent citations or imply that illustrative parameters came from an experiment. Check every reference link and identity.
4. Keep each note paired with its matching slug in `course.json`. For an explicitly requested expansion, update the curriculum, ordered roster, chapter-count checks and progress record together. Use one H1 of the form `Topic — Descriptive subtitle` and short, distinct H2 headings. Keep existing slugs and anchors stable. Add linked citations, original diagrams where useful, an optional mathematical derivation, a short summary and exactly five expandable questions with worked answers.
5. Write equations with inline dollar pairs or display delimiters on separate lines. Keep each expression on one source line. Include only small interactive demonstrations that teach the lesson's mechanism. Provide a numerical example readable without JavaScript. Label approximations, units and omissions. Test an independent limiting case.
6. Use Markdown image paths `../figures/name.svg` followed by an italic caption. For a model use a `<!-- model:name -->` line immediately followed by a Markdown link to its live section. Supply `reader/name.js` that enhances the generated `[data-cn-name]` container. Keep pure mathematics in an independently testable module. The shared `labs` renderer expects one static preview, caption and model marker per chapter. Its registry uses the lesson number as key and its SVG uses the lesson slug as filename.

## Build and release

Use side-by-side checkouts named `multi-agent-systems` and `notesx`, or pass the actual NotesX checkout path to sync and verify. Use Node.js 22 or later. Node.js 24 matches production.

```sh
npm run figures
npm test
node scripts/check-links.mjs
npm run sync
npm run verify
cd ../notesx
PUPPETEER_SKIP_DOWNLOAD=true npm ci
npm run build
npm --prefix ../multi-agent-systems run check:build
npm run preview
```

- Pass a chapter number to `node scripts/check-links.mjs` to restrict an interim check. Check all links for a full release. Review any flagged links manually. A successful HTTP response alone cannot establish scientific support.
- Inspect the generated HTML for exactly one chapter H1, correct anchors, reference destinations, real MathML and zero `katex-error` elements. Check all previous and next links. The build check compares every TeX annotation with its Markdown source.
- Use the installed Google Chrome for browser tests. Follow the local `check:chrome` instructions in README or use Chrome DevTools MCP where available. Check the actual URLs from Self Learning, course and neighbouring lesson links, global search, equation layout, narrow and wide screens, light and dark modes, keyboard operation, diagrams, every answer, model cases, saved position and completion. Keep new course assets scoped to this subject.
- Review both diffs and run `git diff --check` before committing. Commit and push the reviewed source and the generated NotesX files. Keep [README.md](README.md) and [PROGRESS.md](PROGRESS.md) accurate. Record the tested NotesX revision.
- For a publish request, follow [the release commands in README](README.md#production-and-publication) using a clean export of the tested, pushed NotesX revision. The project is `notesx` in the existing Vercel scope `akash-1590`. Check the project and dry-run the upload. Do not change account settings or create a replacement deployment project.
- Wait for Ready and verify the production alias, direct lesson URL, scripts and figures. Inspect the live note and search in Chrome. Verify both remote commits. Run `npm run check:build -- --live` from the course repository. Only then mark the revision published and push the updated record. On a genuine blocker, record the exact last successful step and avoid claiming publication.
- Report the live course or note URL, course repository, scope of the release, build and deployment result and any remaining issues. Record both chapter commits after each build.
