# Multi-Agent Systems

[Curriculum](CURRICULUM.md) · [Progress and source notes](PROGRESS.md) · [Notation](STYLE_GUIDE.md#notation)

Eighteen English lessons on decisions made by interacting agents. Follow one proposal through voting, debate, checking and revision, then ask what the team could achieve under a deadline. Each chapter pairs a hand calculation with an adjustable experiment and five worked recall questions.

## Lessons

### I. Teams and votes

- 01 · [Agents and Teams — Who needs to hear the warning?](notes/01-agents-and-teams.en.md)
- 02 · [Voting and Independent Errors — When does another vote help?](notes/02-voting-and-independent-errors.en.md)
- 03 · [Sequential Voting and Stopping — How much is a two-vote lead worth?](notes/03-sequential-voting-and-stopping.en.md)

### II. Debate, criticism and verification

- 04 · [Multi-Agent Debate — Can discussion rescue a minority answer?](notes/04-multi-agent-debate.en.md)
- 05 · [Conformity and Persuasion — Which changes of mind help?](notes/05-conformity-and-persuasion.en.md)
- 06 · [Verification and Checked Proofs — When should a proof overturn two votes?](notes/06-verification-and-checked-proofs.en.md)
- 07 · [Judges and Reviewers — What does a passing grade certify?](notes/07-judges-and-reviewers.en.md)

### III. Argumentation

- 08 · [Abstract Argumentation — Which objections survive a reply?](notes/08-abstract-argumentation.en.md)
- 09 · [Quantitative Argumentation — How much does an objection matter?](notes/09-quantitative-argumentation.en.md)

### IV. Evidence

- 10 · [Combining Evidence — When should the minority win?](notes/10-combining-evidence.en.md)
- 11 · [Source Dependence and Provenance — How many observations reached the reader?](notes/11-source-dependence-and-provenance.en.md)
- 12 · [Revision and Conflicting Evidence — What survives a correction?](notes/12-revision-and-conflicting-evidence.en.md)

### V. Information, cost and time

- 13 · [Distributed Information and Communication — Where did the decisive fact disappear?](notes/13-distributed-information-and-communication.en.md)
- 14 · [Value of Information — Which question is worth asking?](notes/14-value-of-information.en.md)
- 15 · [Second Opinions Under Deadlines — Can a better answer arrive too late?](notes/15-second-opinions-under-deadlines.en.md)

### VI. Learning, populations and evaluation

- 16 · [Multi-Agent Reinforcement Learning — Which convention will two learners discover?](notes/16-multi-agent-reinforcement-learning.en.md)
- 17 · [Opinion Dynamics and Simulated Populations — Can two similar populations vote differently?](notes/17-opinion-dynamics-and-simulated-populations.en.md)
- 18 · [Evaluating Multi-Agent Systems — What would count as a gain?](notes/18-evaluating-multi-agent-systems.en.md)

## How the notes reach the reader

This repository is the source of the notes. [NotesX](https://github.com/Abdulla4akash/notesx) provides the existing Astro reader, KaTeX, themes, chapter navigation, search and static hosting on Vercel. The notes use the Markdown subset of the lesson template that both GitHub and NotesX can read. There is no second site to deploy.

| Path | Role |
| --- | --- |
| [course.json](course.json) | Ordered topics and stable slugs for all eighteen notes. |
| [notes/](notes/) | One English Markdown source per lesson. |
| [figures/](figures/) | Original SVG figures with text descriptions and optional portrait views. |
| [reader/](reader/) | Course-specific styles, reading progress, controls, mathematical models and responsive chart rendering. |
| [scripts/sync.mjs](scripts/sync.mjs) | Generates native NotesX frontmatter, course navigation, figure markup and module references. |
| [scripts/figures.mjs](scripts/figures.mjs) | Generates the portable SVG versions of the experiments in Lessons 01–18. |
| [scripts/check-build.mjs](scripts/check-build.mjs) | Compares rendered mathematics, routes, chapter menus, anchors, recall questions and public assets with the source. |
| [scripts/check-chrome.mjs](scripts/check-chrome.mjs) | Exercises the local reader, lessons and search in the installed Google Chrome. |
| [test/](test/) | Source checks and analytic model tests using Node's test runner. |

## Installation and development

Use Node.js 22 or later. NotesX production uses Node.js 24. Install Git and npm. The source tests use only built-in Node modules. The browser checks use Puppeteer from NotesX. To work with the whole reader, check out the repositories side by side.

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

With the local preview running, use a second terminal in the course checkout.
Set `CHROME_PATH` to the installed Google Chrome executable. The browser test
uses the NotesX copy of Puppeteer and accepts only a loopback preview URL.

```sh
npm run check:chrome -- http://127.0.0.1:4321
```

The test checks both navigation directions, reading position, completion, themes,
every preset, keyboard controls, all recall answers, Pagefind and sample pages
from the other subjects. Stop the preview afterwards. If an incremental build
shows older menus, repeat the clean install and build before release.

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
