# Model Analysis — data contract

The page at https://johnboen.com/model-analysis/ is static HTML. It reads these JSON files at load time from https://github.com/bonjohen/portal/tree/main/model-analysis/data. Any process that writes these files in this shape updates the page. No build step is needed.

Page code: `model-analysis/index.html`, `model-analysis/article.html`, `model-analysis/ma.js`, `model-analysis/ma.css`.

## articles.json

```json
{
  "updated": "YYYY-MM-DD",
  "sample": false,
  "window_days": 10,
  "articles": [
    {
      "id": "YYYY-MM-DD-slug",
      "title": "string",
      "date": "YYYY-MM-DD",
      "topics": ["topic-id"],
      "score": 0,
      "score_reason": "one line",
      "paragraphs": ["first paragraph", "..."],
      "sources": [{"publisher": "string", "title": "string", "url": "https://...", "date": "YYYY-MM-DD"}]
    }
  ]
}
```

- **Important now:** articles dated within `window_days` of the newest article, with `score` of 6 or more. Sorted by score, then by date, newest first. At most 5 are shown.
- **Teaser:** the first paragraph is shown in full. Up to 6 following sentences fade grayer and wider.
- **Article page:** `article.html?id=<id>` shows every paragraph and every source.
- **Banner:** `"sample": true` shows a "sample data" banner.

## topics.json

```json
{
  "updated": "YYYY-MM-DD",
  "sample": false,
  "topics": [
    {"id": "kebab-id", "name": "string", "follow": "all | normal | muted", "origin": "john | found", "keywords": ["..."], "last_seen": "YYYY-MM-DD"}
  ]
}
```

- `muted` hides any article whose only topics are muted.
- `all` lists every article on that topic under Topics, regardless of score or window.

## benchmarks.json

This file is generated. Don't write it by hand. Run:

```
python3 model-analysis/tools/make_benchmarks_json.py
```

- Inputs: `data/frontier_by_quarter.csv` and `data/benchmark-status.json`.
- Output: one series per benchmark, each with `id`, `name`, `status` (`active` / `saturated` / `retired`), `note`, `first_quarter`, `last_record_quarter`, `best`, and `points` (`{q, value, model, lab}`).
- Only benchmarks listed in `benchmark-status.json` appear on the page. To add or retire a benchmark, edit that file and rerun the script.

## trust.json

```json
{
  "updated": "YYYY-MM-DD",
  "lead": "one sentence",
  "items": [{"id": "kebab-id", "title": "string", "summary": "two sentences", "evidence": [{"publisher": "string", "url": "https://..."}]}]
}
```

## Unchanged files

The CSV files and the workbook are download links only.
