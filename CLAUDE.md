# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is **johnboen.com** — a single-page static landing site that serves as the entry point to a collection of GitHub Pages projects by John Boen. It is a lightweight project portal, not a blog or deep application.

The design document lives at `docs/project_design.md` and is the authoritative source for content requirements, project descriptions, link URLs, and visual direction.

## Technical Stack

- Static HTML/CSS/JS site — no frameworks, no server-side logic, no build step
- Hosted on GitHub Pages at the root domain johnboen.com
- Must be responsive (desktop and mobile)
- Must load fast with minimal dependencies

## Site Structure

Single-page layout with these sections in order (ids in parentheses):
1. **Hero** (`hero`) — name, the headline "AI Engineer: agentic workflows on a 30-year data foundation", and a short pitch
2. **Featured Projects** (`projects`) — John's chosen featured cards first (Builder's Map of AI, AI Map Playbooks, Certification, LoreKiln, Artemis; two more to come), then a **More projects** grid (`more-projects`) with the rest in the same card format. Featured picks are John's call.
3. **Recent Lessons** (`recent-lessons`) — latest ten lessons from Lessons Hub
4. **How I Build** (`how-i-build`)
5. **What Ties These Together** (`approach`)
6. **About** (`about`)
7. **Footer** — GitHub and LinkedIn links, AI transparency note, copyright

Navigation: Home, Projects, Process, About, GitHub. `/portfolio/` was merged into Projects (Model Analysis is a More projects card) and now redirects to `/#projects`.

## Sub-sites served from this repo

`ai-map/`, `inks-berry/`, `lorekiln/`, `aml-trial/`, `model-analysis/`, `sinawali/` and `ten-day-diff/` are separate pages served under johnboen.com. `ai-map/` is generated: its source is `bonjohen/inspector` (`ai-role/`), published with `python ai-role/tools/sync_to_portal.py --portal <this repo>`. Don't hand-edit it here.

`papers/` is generated too: its source is `bonjohen/papers`, published with `python tools/publish_paper.py <paper folder> --portal <this repo>` in `bonjohen/ramblereels`. Don't hand-edit it here.

`prototype/` is generated too: its source is `bonjohen/prototype`, built with `python tools/build_site.py <this repo>/prototype`. Do not hand-edit it here.

## Project Card Data

Each project card needs: name, value statement, description, live site link, and repository link. All URLs and content requirements are specified in `docs/project_design.md` section 9. Always reference that document when updating project content.

## Design Direction

- Dark, clean, technical aesthetic
- Strong typography with clear hierarchy
- Project cards should feel substantial with subtle hover effects
- Portfolio feel, not blog feel
- Clarity first, then visual polish

## Coordination

Several Claude sessions push to this repo (the AI map sessions sync `ai-map/`). The homepage and the other sub-sites belong to the `site` session; its queue is batch S1 and later in https://github.com/bonjohen/inspector/blob/main/ai-role/docs/WORKQUEUE.md. Pull before work, push after. The favicon is the pulse mark, `favicon.svg`, copied from `ai-role/docs/assets/favicon.svg` in inspector.

## Search the lessons first

Before you start a task or fix a bug, search John's lessons for it. Describe the problem in plain words, and run this from the repo root:

```bash
node ../lessons/scripts/find-lesson.mjs "links 404 after moving the site"
```

`bonjohen/lessons` needs to be cloned beside this repo, and pulled. If it is missing, clone it. If you can't, say so and carry on. When a lesson fits, follow it and name it in your report.

## Key Constraints

- No server-side logic — everything must work as static files
- Must be easy to add new project cards without redesign
- Content tone: concise, professional, direct — accessible to both technical and non-technical visitors
- The portal should not duplicate functionality from linked projects
