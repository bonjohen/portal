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
1. **Hero** (`hero`) — name, tagline, CTAs (projects section + GitHub profile)
2. **Featured Projects** (`projects`) — fifteen project cards, newest first; the current list and order are in `index.html` and `docs/project_design.md` §8.2
3. **Recent Lessons** (`recent-lessons`) — latest ten lessons from Lessons Hub
4. **How I Build** (`how-i-build`)
5. **What Ties These Together** (`approach`)
6. **About** (`about`)
7. **Footer** — GitHub and LinkedIn links, AI transparency note, copyright

Navigation: Home, Portfolio (`/portfolio/`), Projects, Process, About, GitHub.

## Sub-sites served from this repo

`ai-map/`, `inks-berry/`, `lorekiln/`, `aml-trial/`, `portfolio/`, `model-analysis/` and `ten-day-diff/` are separate pages served under johnboen.com. `ai-map/` is generated: its source is `bonjohen/inspector` (`ai-role/`), published with `python ai-role/tools/sync_to_portal.py --portal <this repo>`. Don't hand-edit it here.

## Project Card Data

Each project card needs: name, value statement, description, live site link, and repository link. All URLs and content requirements are specified in `docs/project_design.md` section 9. Always reference that document when updating project content.

## Design Direction

- Dark, clean, technical aesthetic
- Strong typography with clear hierarchy
- Project cards should feel substantial with subtle hover effects
- Portfolio feel, not blog feel
- Clarity first, then visual polish

## Key Constraints

- No server-side logic — everything must work as static files
- Must be easy to add new project cards without redesign
- Content tone: concise, professional, direct — accessible to both technical and non-technical visitors
- The portal should not duplicate functionality from linked projects
