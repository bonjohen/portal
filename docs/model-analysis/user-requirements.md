# Model Analysis — user requirements

Page: https://johnboen.com/model-analysis/
Owner: John Boen. Decided 2026-12-12.

The page exists to save John's time: it tells him which AI developments he needs to understand or act on, and how far the benchmark numbers behind them can be trusted. Lower cost comes second.

## What John does with it

1. **Reads the top of the page.** About five synthesized articles sit at the top, most important first among recent ones. Each shows its first paragraph, then fades out. He opens the ones that matter.
2. **Steers topics in chat.** He tells Claude "all the news on agent memory" or "mute acquisitions". Claude edits the topic file and commits it. He never edits files or visits GitHub to do this.
3. **Corrects the importance scoring in chat.** He says "that one mattered" or "that one didn't". Claude records it as a worked example in the rubric, so the scoring learns where his instincts were right.
4. **Runs jobs now.** He says "run gather, group and score now". Claude fires the on-demand scheduled task with those job names.
5. **Changes schedules in chat.** He gives a cron line and a job list, e.g. `0 6 * * 1,3,5` for gather through publish. Claude updates the scheduled task and the schedule file.
6. **Shares the page.** Anyone can open it without signing in. It sits on his Portfolio page.

## What counts as important to John

- **High:** things an AI engineering professional has to understand or will switch to.
  - Emerging de facto standards, the way MCP was. He used MCP as soon as he knew of it.
  - New techniques, the way vector RAG was before vendors offered it.
  - Large price and performance shifts, such as 10 times the tokens per dollar.
  - Changes to tools he uses: Claude Code, Codex, GitHub, Cloudflare.
- **Low:** acquisitions, funding rounds, valuations and stock news. He is not investing at the moment.
- His own guesses are sometimes right and sometimes way off. The scoring should show its reason, so he can see where it disagrees with him.

## Page contents, top to bottom

1. **Important now.** Up to five articles. Each shows its first paragraph in full. The next lines turn grayer and spread wider until they can't be read, followed by a "Read more" link to the full article page.
2. **Topics you follow.** Every story in the last 10 days on topics marked "all".
3. **Benchmark charts.** The best score reached each quarter on the active benchmarks, plus a chart showing benchmarks retiring as they saturate.
4. **Why benchmarks drift.** A standing section kept current. It covers:
   - training on the test questions
   - saturation
   - the harness wrapped around the model changing scores
   - wrong answer keys
   - safety-filter fallbacks counted as passes
5. **Data downloads.** The CSV files and the workbook.

## Rules

- Articles are original syntheses that draw on every publication covering a story. They link to each source. They quote at most one short phrase from any one source.
- No email or podcast. The page is the product.
- The rolling window is 10 days.
- Nothing waits on John. Decisions that follow from these rules are made and logged.
