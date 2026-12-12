# Model Analysis — physical design

All paths are in the public repo https://github.com/bonjohen/portal (branch `main`). GitHub Pages serves that repo at https://johnboen.com.

## Services

| Service | Use | Notes |
| --- | --- | --- |
| GitHub, repo `bonjohen/portal` | Stores all data, code and generated pages. Each run commits to `main` and pushes. | No branches or pull requests. Pull before work, push when done. |
| GitHub Pages | Serves https://johnboen.com/model-analysis/ | Static files only. No server-side logic (portal `CLAUDE.md`). |
| Claude scheduled tasks, on John's Claude account | Run the jobs. Each firing starts a fresh cloud session. | Cron with `CRON_TZ=America/Los_Angeles`. Minimum interval is normally hourly. Runs that start between 6 and 9 a.m. Pacific can be delayed. |
| WebSearch and WebFetch, inside the scheduled session | Gather news and benchmark pages | The shell cannot reach most websites, so all fetching uses these tools. |
| Python 3, standard library only | Every script under `model-analysis/tools/` | Same rule as `ten-day-diff/tools/add_episode.py` |

## Scheduled tasks

| Name | Schedule | Prompt does |
| --- | --- | --- |
| Model Analysis — daily | `CRON_TZ=America/Los_Angeles 47 4 * * *` | Runs all six jobs in order |
| Model Analysis — on demand | None (fire-only) | Runs the jobs named in the text passed when it fires, e.g. `jobs: gather,group,score`. Also applies topic, feedback and schedule commands passed the same way. |
| Any extra schedule John adds | His cron line, e.g. `CRON_TZ=America/Los_Angeles 0 6 * * 1,3,5` | Runs the job list he names |

- **Run now:** "run now" fires the on-demand task. The text passed when it fires carries the job list.
- **Record of schedules:** every task is also listed in `model-analysis/data/schedules.json`. That file is a record only. The scheduled tasks themselves are what fire.

## Data files (`model-analysis/data/`)

| File | Holds | Written by |
| --- | --- | --- |
| `topics.json` | One entry per topic: `id`, `name`, `keywords[]`, `follow` (`all` / `normal` / `muted`), `created`, `last_seen`, `origin` (`found` / `john`) | group job; John's chat commands |
| `rubric.md` | John's importance criteria, plus worked examples drawn from his feedback | Seeded from `docs/model-analysis/user-requirements.md`; feedback appends examples |
| `feedback.json` | `{story_id, date, verdict: up/down, note}` | On-demand task, from chat |
| `sources.json` | Pages and searches the gather job uses | John or Claude |
| `items/YYYY-MM-DD.json` | Raw items found per run: `url`, `title`, `publisher`, `published`, `summary` (own words, 1 to 2 sentences) | gather |
| `stories.json` | Stories in the window: `id`, `title`, `topic_ids[]`, `item_urls[]`, `first_seen`, `score` (0 to 10), `score_reason`, `article` (path or null) | group, score, synthesize |
| `articles/YYYY-MM-DD-slug.md` | One synthesized article per story | synthesize |
| `releases_wide.csv`, `scores_long.csv`, `frontier_by_quarter.csv`, `lab_best_by_year.csv`, `llm-releases-and-benchmarks-2023-2026.xlsx` | Benchmark dataset (exists) | benchmarks |
| `benchmark-trust.md` | The "Why benchmarks drift" section, with links | Seeded from the questions doc of 2026-12-12; benchmarks job appends new evidence |
| `runs.json` | One entry per run: start, end, jobs, counts, errors | Every run |

## Code (`model-analysis/tools/`)

| Script | Does |
| --- | --- |
| `build_dataset.py` | Rebuilds the four CSV files and the workbook from `scores_long.csv` plus new rows. This is today's build script, moved into the repo. |
| `build_page.py` | Renders `model-analysis/index.html` and `model-analysis/articles/*.html` from the data files. Draws charts as inline SVG, so no chart library is needed. |
| `validate.py` | Checks JSON shapes, dates, links and the window. Fails the run before the commit if anything is wrong. |

Language-model steps (gather, group, score, synthesize) are done by the Claude session itself. Each step writes the JSON or Markdown shapes above, and `validate.py` checks them. No step is done by hand.

## Page pieces (`model-analysis/`)

- `index.html` — built by `build_page.py`. Uses `/css/styles.css` plus a small inline style block.
- **Teaser fade** — the first paragraph is shown normally. The next one or two paragraphs sit in a block with:
  - `mask-image: linear-gradient(black, transparent)` and its `-webkit-` form. `mask-image` has been Baseline since December 2023 ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/mask-image)).
  - Sentence spans that step down in color toward the muted gray and step up in `letter-spacing`, from 0.02em to 0.25em.
- `articles/*.html` — one page per article, with all source links.
- Linked from https://johnboen.com/portfolio/.
