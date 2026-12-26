# Multi-Agent Systems · Release record

Local development only. The first topic without a slug in [course.json](course.json) is next. Read [AGENTS.md](AGENTS.md), the preceding note, [curriculum](CURRICULUM.md) and [style guide](STYLE_GUIDE.md). Finish the sequence in order, running figures, tests, chapter links, sync, verify, NotesX build and check:build for each. Commit each chapter in both repositories. Before publication run the complete checks in AGENTS including Chrome and route comparison. Release only the complete course using README. Verify live before marking published.

## Decisions

Use the existing shared chart and chapter components from the first lesson. Keep shared selectors and isolate saved state under notesx:mas. Register only the subject in NotesX. Keep future topics unlinked in the menu. Use original illustrative parameters and cite arXiv versions where those are the texts checked. The baseline NotesX commit is 2c5c305 with 274 index routes and four existing lecture PDFs. Leave those materials untouched.

## Chapter log

| Note | Course commit | NotesX commit | Decisions and source exceptions |
| --- | --- | --- | --- |
| [01-agents-and-teams](notes/01-agents-and-teams.en.md) | eddd28a | ffad293 | Count directed deliveries and charge the prompt once per call. Use a free final selector. Baseline route inventory saved. No source gaps for this chapter. |
| [02-voting-and-independent-errors](notes/02-voting-and-independent-errors.en.md) | 00f0990 | 5ce6e8a | Use a common-draw mixture and a counterexample for pairwise independence. Ladha (1992) metadata located, full text unconfirmed. Use Romaniega for the jury theorem and derive the covariance and dependence examples directly. |
| [03-sequential-voting-and-stopping](notes/03-sequential-voting-and-stopping.en.md) | 9c7268f | 59e2788 | Match expected cost by randomising between adjacent odd panels before sampling. Wald (1945) full text unavailable. Use Fischer and Ramdas on SPRT and derive the exact lattice results. |
| [04-multi-agent-debate](notes/04-multi-agent-debate.en.md) | 9745cd1 | 8c87972 | Plot the exact mean of a copying process with external checks. Keep Choi and Wu as checked arXiv versions. SVR-MAD confirmed in Findings of EMNLP. |
| [05-conformity-and-persuasion](notes/05-conformity-and-persuasion.en.md) | 5d68636 | 155c8e6 | Condition gains and losses on opposite initial states. All supplied conformity identifiers resolved. Use separate controls for spontaneous changes, speaker cues and content. |
| [06-verification-and-checked-proofs](notes/06-verification-and-checked-proofs.en.md) | 2506d2d | 1e2115c | Use specificity as the adjustable analogue of soundness and successful proof production as sensitivity. Distinguish impossible outcomes from negative evidence. All named verification sources confirmed. |
| [07-judges-and-reviewers](notes/07-judges-and-reviewers.en.md) | f6a7047 | 4fc2d4a | Treat a flag as an automatic rejection in the lab. Checked all supplied judge works, including the four 2026 preprints. Use a matched algebra pair as an original shortcut test. |
| [08-abstract-argumentation](notes/08-abstract-argumentation.en.md) | d31664f | 52db29b | Use a chain and a mutual attack with an optional bridge. Show changes relative to the first preset. Dung checked against the journal scan. Added a native SVG graph panel. |
| [09-quantitative-argumentation](notes/09-quantitative-argumentation.en.md) | d60ad28 | e71a516 | Use removal effects and an acyclic equilibrium for quadratic energy. Cite checked preprints for Freedman, Gorur and Potyka’s network paper, retaining arXiv titles. ARGORA and MArgE confirmed. |
| [10-combining-evidence](notes/10-combining-evidence.en.md) | 7d9aeba | 43e62b5 | Fix prior at one half for three binary reports. Brier (1950) full text unavailable at tested links, use Gneiting and Raftery. Genest and Zidek (1986) lead yielded a discussion scan, use Koliander et al. Guo et al. supply the stated-accuracy experiment. |
| [11-source-dependence-and-provenance](notes/11-source-dependence-and-provenance.en.md) | 5be6482 | 7403154 | Use two positive reports with hidden parent observations, comparing one retained marginal report with full marginalisation. All dependence leads checked. Albinhassan concerns grammar control only. |
| [12-revision-and-conflicting-evidence](notes/12-revision-and-conflicting-evidence.en.md) | 8c81aa9 | ce31fa0 | Treat a correction as explicit replacement, with ignorable selection. The original AGM (1985) PDF timed out, use Souza, Moreira and Vieira. FEVER, Xie, CONFACT and Han verified. |
| [13-distributed-information-and-communication](notes/13-distributed-information-and-communication.en.md) | 1a3052a | c002be6 | Model one pivotal fact with repeated independent delivery opportunities per link. Confirmed Sun, TeamGym, RiskLab, AggAgent (Lee et al., 2604.11753) and τ-Rec-Books (Narasimhan and Narasimhan, 2611.04459). |
