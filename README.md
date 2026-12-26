# Multi-Agent Systems

[Curriculum](CURRICULUM.md) · [Progress and source notes](PROGRESS.md) · [Notation](STYLE_GUIDE.md#notation)

Eighteen English lessons on decisions made by interacting agents. Follow one proposal through voting, debate, checking and revision, then ask what the team could achieve under a deadline. Each chapter pairs a hand calculation with an adjustable experiment and five worked recall questions.

## How the notes reach the reader

This repository is the source of the notes. [NotesX](https://github.com/Abdulla4akash/notesx) provides the existing Astro reader, KaTeX, themes, chapter navigation, search and static hosting on Vercel. The notes use the Markdown subset of the lesson template that both GitHub and NotesX can read. There is no second site to deploy.

| Path | Role |
| --- | --- |
| [course.json](course.json) | Ordered topics and published slugs. Only written topics have slugs. |
| [notes/](notes/) | One English Markdown source per published lesson. |
| [figures/](figures/) | Original SVG figures with text descriptions and optional portrait views. |
| [reader/](reader/) | Course-specific styles, reading progress, controls, mathematical models and responsive chart rendering. |
| [scripts/sync.mjs](scripts/sync.mjs) | Generates native NotesX frontmatter, course navigation, figure markup and module references. |
| [scripts/figures.mjs](scripts/figures.mjs) | Generates the portable SVG versions of the experiments in Lessons 01–18. |
| [scripts/check-build.mjs](scripts/check-build.mjs) | Compares rendered mathematics, routes, chapter menus, anchors, recall questions and public assets with the source. |
| [test/](test/) | Source checks and analytic model tests using Node's test runner. |

## Installation and development

Use Node.js 22 or later. NotesX production uses Node.js 24. Install Git and npm. The notes repository uses only built-in Node modules. To work with the whole reader, check out the repositories side by side.

```sh
git clone https://github.com/Abdulla4akash/multi-agent-systems.git
git clone https://github.com/Abdulla4akash/notesx.git
cd multi-agent-systems
npm run figures
npm test
node scripts/check-links.mjs
npm run sync
npm run verify
cd ../notesx
PUPPETEER_SKIP_DOWNLOAD=true npm ci
npm run dev
```

Open `/multi-agent-systems/01-agents-and-teams/en/` on the development server. For a different checkout path, use `npm run sync -- <checkout>` and `npm run verify -- <checkout>`. Sync updates only the course chapter files and their public assets. It never deletes files. Check both Git diffs before committing.

## Production and publication

Run these commands from the NotesX checkout after syncing. The production build includes Pagefind.

```sh
npm run build
npm --prefix ../multi-agent-systems run check:build
npm run preview
```

Verify the course index, changed chapters and neighbouring links. Commit the source in this repository and its generated copy in NotesX, then push the reviewed changes to both default branches. Publishing uses the existing Vercel project `notesx`. A Git push alone does not update the current production deployment.

For an authorised release, use the Vercel CLI from a clean export of the tested NotesX commit. Confirm the signed-in account has access to the existing project. The following commands use a temporary export so local credentials, caches and generated output stay out of the upload.

```sh
release=$(mktemp -d)
git archive HEAD | tar -xf - -C "$release"
cd "$release"
npx vercel project inspect notesx --scope akash-1590
npx vercel deploy --dry --prod --project notesx --scope akash-1590
npx vercel deploy --prod --project notesx --scope akash-1590 --yes
```

Run `npm run check:build -- --live` from this source repository. Verify the [production reader](https://notesx-sandy.vercel.app/self-learning/) and direct chapter URL, then record the release in [PROGRESS.md](PROGRESS.md). Reading position and completion are stored only in the reader’s browser.

## Maintaining the course

For a revision, start with [AGENTS.md](AGENTS.md) and [PROGRESS.md](PROGRESS.md). The [style guide](STYLE_GUIDE.md) specifies scientific claims, notation, diagrams and accessibility. [LESSON_TEMPLATE.mdx](LESSON_TEMPLATE.mdx) documents the portable Markdown format for any explicitly requested extension.

Lessons 01–18 share a renderer. Keep formulas in [reader/models.js](reader/models.js), example parameters in [reader/experiments.js](reader/experiments.js), chart geometry in [reader/charts.js](reader/charts.js) and browser controls in [reader/labs.js](reader/labs.js). Run `npm run figures` when changing a model, chart or preset. The tests compare each saved illustration with the interactive model at its first setting.
