# johnboen.com

The front door to a collection of GitHub Pages projects by John Boen.

**Live site:** [johnboen.com](https://johnboen.com)

---

## What This Is

A single-page site that introduces John Boen as an AI engineer and seventeen of his projects, from AI engineering reference sheets and a leukemia trial watch to certification study, labor market analysis, markdown tooling, document-scale RAG and story structure. Each project started as a personal tool to answer a real question, then grew into something others can use. Several of them are served from this repository as sub-sites (see Repository Structure).

The portal communicates what was built, why it was built, and how it was built — serving as both a personal resource hub and a professional technology portfolio.

## Featured Projects

| Project | What It Does | Links |
|---|---|---|
| **The Builder's Map of AI** | Nine two-sided, print-ready reference sheets for people who build AI pipelines; every claim linked to its source | [Live](https://johnboen.com/ai-map/) / [PDF](https://johnboen.com/ai-map/pdf/00-overview.pdf) |
| **AI Map Playbooks** | Step-by-step routes for putting AI to work, layer by layer, pointing into the Builder's Map; first is O4, back office to pipeline | [Live](https://johnboen.com/ai-map/p-o4-back-office.html) |
| **Your Attention Is the Expensive Part** | Short paper and narrated slides on how many AI agents one person can keep up with | [Paper](https://johnboen.com/papers/attention/) / [Slides](https://johnboen.com/papers/attention/play/) |
| **Inks&Berry** | Storefront for a small Pacific Northwest maker of soaps, candles, sewing and crafts | [Live](https://johnboen.com/inks-berry/) |
| **LoreKiln** | Sixty-second guided tour of story archetypes as emotional shapes across six dimensions | [Live](https://johnboen.com/lorekiln/) / [Player](https://johnboen.com/lorekiln/player/) |
| **AML-TRIAL** | Leukemia trial watch ranked for one patient, with the open questions for her care team | [Live](https://johnboen.com/aml-trial/) |
| **I2I — Idea to Implementation** | Structured, prompt-driven SDLC workflow from idea through phased delivery | [Live](https://sdlc.johnboen.com/) / [Repo](https://github.com/bonjohen/sdlc) |
| **SOC 2 Readiness** | Educational guide to SOC 2 readiness for technology company leaders | [Live](https://soc2.johnboen.com/) / [Repo](https://github.com/bonjohen/soc2) |
| **HAx — Human Advantage Experiments** | Actionable experiments extracted from TED Talks, organized by evidence and persona | [Live](https://hax.johnboen.com/) / [Repo](https://github.com/bonjohen/hax) |
| **Lessons Hub** | Searchable, AI-powered library of lessons learned across projects, with RAG chatbot and voice reader | [Live](https://lessons.johnboen.com/) / [Repo](https://github.com/bonjohen/Lessons) |
| **Artemis** | Calendar optimization from 12,000 NASA Artemis II photos using CLIP, Elo, and Hungarian algorithm | [Live](https://artemis.johnboen.com/) / [Repo](https://github.com/bonjohen/Artemis) |
| **JobClass** | Labor market data pipeline with 57+ table DuckDB warehouse, 21 lessons learned, Pipeline Explorer | [Live](https://jobclass.johnboen.com/) / [Repo](https://github.com/bonjohen/jobclass) |
| **Certification** | Scenario-based certification study across providers and exams | [Live](https://certification.johnboen.com/) / [Repo](https://github.com/bonjohen/certification) |
| **MD Reader** | Browser-based markdown reader with text-to-speech, editing, and playlist navigation | [Live](https://mdreader.johnboen.com/) / [Repo](https://github.com/bonjohen/mdreader) |
| **Epstein DOJ Disclosures** | RAG system for AI-powered search over 4,000+ DOJ disclosure PDFs | [Docs](https://epstein.johnboen.com/) / [Repo](https://github.com/bonjohen/epstein) |
| **AI Usage Trust Paradox** | Visual exploration of the gap between AI adoption and trust | [Live](https://aiusage.johnboen.com/) / [Repo](https://github.com/bonjohen/ai_usage) |
| **Story Structure Explorer** | Story arc evaluation, worldbuilding, and agentic dialogue generation (BYOK) | [Live](https://bonjohen.github.io/story_v5/) / [Repo](https://github.com/bonjohen/story_v5) |

On the page, five are featured first (Builder's Map, Playbooks, Certification, LoreKiln, Artemis); the rest sit under More projects.

## Technical Stack

- **Static HTML/CSS/JS** — no frameworks, no build step, no server-side logic
- **Inter** (Google Fonts) for typography
- **GitHub Pages** for hosting with custom domain via CNAME
- **~80 KB total** homepage weight (HTML + CSS + JS)

## Site Features

- Dark, technical aesthetic with responsive layout (mobile, tablet, desktop)
- Fixed navigation (Home, Projects, Process, About, GitHub) with smooth scroll and mobile hamburger menu
- Project cards with technology tags, motivation lines, freshness dates, and expandable detail panels (architecture, tech stack, lessons learned)
- "Recent Lessons" list of the latest ten lessons harvested from Lessons Hub
- "How I Build" section covering AI-assisted development, agentic workflows, structured pipelines, and local model infrastructure
- "What Ties These Together" section connecting the engineering approach to the work, then a short About
- Footer with GitHub and LinkedIn links and an AI transparency note

## Repository Structure

```
index.html              Single-page site
404.html                Not-found page
css/styles.css          Complete stylesheet (custom properties, responsive)
js/main.js              Nav toggle, scroll tracking, card expansion
CNAME                   GitHub Pages custom domain (johnboen.com)
CLAUDE.md               Claude Code project instructions
ai-map/                 The Builder's Map of AI (8 sheets, assets/, pdf/). Generated: source is
                        bonjohen/inspector ai-role/; publish with ai-role/tools/sync_to_portal.py
inks-berry/             Inks&Berry shop (source: inks-berry repo)
lorekiln/               LoreKiln tour and player
aml-trial/              AML Trial Watch
portfolio/              Redirect to /#projects (merged into Projects)
model-analysis/         Model analysis page and data (More projects card)
sinawali/               Sinawali player: real-time Eskrima stick patterns (engine.js motion, draw.js picture, motion.js stored poses; not linked from the homepage)
papers/                 Papers and their slides. Generated: source is bonjohen/papers; publish with
                        tools/publish_paper.py in bonjohen/ramblereels
ten-day-diff/           The Ten-Day Diff news brief (episodes, scripts, tools; not linked from the homepage)
docs/
  project_design.md     Authoritative design document (content, URLs, visual direction)
  project_plan.md       v1 build workqueue (completed)
  new_requirements.md   v2 enhancement requirements
  new_features.md       Feature ideas and rationale
  new_plan.md           v2 enhancement workqueue (completed)
  portal_update_plan.md Later portal update plan
  epstein_plan.md       Epstein project notes
  review-2026-05-11.md  Site review notes
  johnboen.md           Professional profile content (source for About section)
  model-analysis/       Model analysis plan, requirements, physical design, data contract
```

## Local Development

No build step required. Open `index.html` directly or start any static server:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## How It Was Built

This site was built using AI-assisted development with Claude as the primary coding platform. The process followed structured workqueue documents (`docs/project_plan.md` and `docs/new_plan.md`) that tracked phased implementation from scaffolding through deployment readiness. The design document (`docs/project_design.md`) served as the authoritative source for all content and visual direction.

## License

Copyright 2026 John Boen. All rights reserved.
