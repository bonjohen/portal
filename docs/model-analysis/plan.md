# Model Analysis — plan

What has to happen for the page to run itself. Design files: `docs/model-analysis/user-requirements.md` and `docs/model-analysis/physical-design.md` in https://github.com/bonjohen/portal.

## Build (once)

```mermaid
flowchart TD
  A[Move build script into model-analysis/tools/build_dataset.py] --> B[Seed data files: topics.json, rubric.md, sources.json, benchmark-trust.md, schedules.json]
  B --> C[Write build_page.py and validate.py]
  C --> D[Dry run of all six jobs in a Claude session]
  D --> E{validate.py passes and the page looks right?}
  E -- no --> C
  E -- yes --> F[Create the daily and on-demand scheduled tasks]
  F --> G[First scheduled run]
  G --> H[Check runs.json and the live page]
```

## Each run

```mermaid
flowchart TD
  S[Scheduled task fires: daily, John's cron, or on demand] --> P[Clone and pull portal main]
  P --> Q{Commands in the run text? topic, feedback or schedule}
  Q -- yes --> R[Apply them to topics.json, feedback.json, rubric.md or schedules.json]
  Q -- no --> J
  R --> J[Run the listed jobs in order]
  J --> G1[gather]
  G1 --> G2[group]
  G2 --> G3[score]
  G3 --> G4[synthesize]
  G4 --> G5[benchmarks]
  G5 --> G6[publish]
  G6 --> V{validate.py}
  V -- fails --> X[Write the error to runs.json, commit only runs.json, push]
  V -- passes --> C[Commit and push to main]
  C --> L[GitHub Pages serves the new page]
```

A job list can name any subset of the jobs. Each job reads only files, so a partial run works from the last committed state.

## Jobs

| Job | Inputs | Process | Outputs |
| --- | --- | --- | --- |
| gather | `sources.json`; `topics.json` (keywords of topics set to `all` and `normal`); last run time | Searches and fetches anything new since the last run. Skips topics set to `muted`. Writes each item's summary in its own words. | `items/YYYY-MM-DD.json` |
| group | New items; `stories.json`; `topics.json` | Merges items about the same event into one story. Attaches each story to existing topics, or adds a new topic set to `normal`. | `stories.json`; `topics.json` |
| score | `stories.json`; `rubric.md`; `feedback.json` | Scores each new story 0 to 10 against the rubric, with a one-line reason | `score` and `score_reason` in `stories.json` |
| synthesize | Top stories by score within the 10-day window, plus every story on topics set to `all` | Writes one original article per story, drawing on all its sources and linking each. At most one short quote per source. | `articles/*.md`; `article` paths in `stories.json` |
| benchmarks | Leaderboards and launch posts in `sources.json`; the dataset | Adds new launch and independent scores, each with method and source. Rebuilds the CSV files with `build_dataset.py`. Appends new trust evidence. | Dataset files; `benchmark-trust.md` |
| publish | All data files | Runs `build_page.py`, then `validate.py` | `model-analysis/index.html`; `model-analysis/articles/*.html`; `runs.json` |
