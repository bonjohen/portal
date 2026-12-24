# johnboen.com redesign plan

John, 2026-12-23: run a Claude Design session to evaluate johnboen.com. The root page becomes a new page about John and what he does. Everything the homepage shows today moves to a portal page. Both pages take the Signal brand already agreed: colours, fonts and theme. This document is the plan; nothing is designed or built yet.

**Updated 2026-12-23 15:06 with John's decisions (section 8).** The old homepage moves to `/work/`, the animated J mark is in the first release, the new site is built in `bonjohen/JohnBoen`, and one session (`site`, batch S3 in the inspector queue) owns the work.

**Updated 2026-12-23 19:25. These replace anything below that disagrees:**

- **Design picked:** hero B, the line running full width under the role line (canvas: https://claude.ai/artifact/28NVvJEm2zEZJTnqYPnThC).
- **Mark:** no animated J. The mark is a pulse between John's first and last name that goes down, then up. The certification site and the AI map still use the older pulse; change all of them together.
- **Selected work at release:** the Builder's Map, the playbooks, LoreKiln and the certification site. Artemis is no longer one of the four.
- **Portfolio demos** appear on `/work/`. There is no second portfolio site.

## 1. Where things stand

The current homepage (`index.html`, last changed 2026-12-21):

- **Look:** dark background, blue accent, Inter. That doesn't match the Signal brand that the AI map, the playbooks and the lenses use. Readers who click through from the homepage land somewhere that looks like a different site.
- **Message:** the hero is good ("AI Engineer: agentic workflows on a 30-year data foundation" plus a short pitch). Everything under it is a project catalogue: five featured cards, twelve more, recent lessons, how I build, the approach, about. It reads as a portfolio, not as a page that speaks for John when he isn't there.
- **Contact:** none. No email, form or booking link.
- **Mark:** no header logo or link-preview image. Both arrive with the J-spike mark in this release.
- **Cards:** uneven. Twelve More projects cards; "Last updated" and "Last pushed" mixed; several dates from last spring; small copy slips (MD Reader's "Past & Play", a sentence starting in lower case).
- **Not mentioned:** the lens page, the strongest new piece.

An earlier Signal draft exists in `bonjohen/johnboen` (`index.html`, 2026-12-02). It is GTM-only ("I build the AI agents that turn buyer signals into pipeline") and predates the broader AI engineer positioning, but its structure is a useful start: a one-line role, a short pitch, what I build, the foundation, contact.

## 2. The brand to apply

The "John Boen" Design System artifact (https://claude.ai/artifact/KdpEgbaP5yrsiYSgLsAyAs) and `bonjohen/johnboen/css/tokens.css` define the brand:

- **Colours, light (the default):**
  - surface #F4F1EA, raised #FBF9F4, rule #D9D4C7
  - ink #14161A, muted #62666D
  - signal #E0531F; signal text #C2410C
- **Colours, dark** (follows the reader's system setting):
  - surface #0F1115, raised #171A1F, rule #2A2D33
  - ink #ECE8DF, muted #9A9EA5
  - signal #FF6A2B; signal text #FF8A57
- **Type:** Newsreader (serif) for headings and pitch, Geist (sans) for body, Geist Mono for labels and numbers.
- **Shape:** square corners (radius 0 to 4 px), 8 px spacing grid, hairline rules. Motion: one 200 ms fade as a section enters, plus the hero's J mark (below). Nothing else moves.
- **Mark:** the J-spike, "J for John", replaces the pulse mark everywhere. One continuous line: flat, down and around into a capital J with no top bar, up to the top of the J, then straight down to the flat line and on. It must not read as a heartbeat trace.
- **Mark animation (the page's one showpiece):** a vermilion dot runs along the flat line and draws the J as it passes, then the line settles. It plays once on load, in the home hero only, and never delays the text or the Contact button. With reduced motion on, or without JavaScript, the finished mark shows still. Header, favicon and link previews use the still mark.

## 3. Information architecture

| Address | Becomes |
|---|---|
| `/` | New page: about John and what he does (section 4) |
| `/work/` | Today's homepage content: featured projects, more projects, recent lessons, how I build, approach. Restyled to Signal; content unchanged in this pass |
| `/#projects`, `/#more-projects`, `/#recent-lessons`, `/#how-i-build`, `/#approach` | Still work: a small script on `/` sends old anchors to `/work/#…` |
| `/portfolio/` | Redirects to `/work/#projects` (today it goes to `/#projects`) |
| `/ai-map/`, `/lorekiln/`, `/inks-berry/`, `/aml-trial/`, `/model-analysis/`, `/ten-day-diff/` | Unchanged. Their "John Boen · johnboen.com" back-links now land on the new page; the AI map's rail "JB" link too |

Navigation on both pages: Home (`/`), Work (`/work/`), the AI map (`/ai-map/`), About (`/#about`), Contact (`/#contact`), GitHub.

## 4. The new root page

Sections, top to bottom. The copy below is a starting point drawn from the current hero and the earlier draft; the design session refines it.

1. **Hero.** "John Boen", role line "AI engineer: agentic workflows on a 30-year data foundation", the current pitch, and one primary action (Contact) plus one secondary (See the work → `/work/`).
2. **What I do.** Three or four offers, each one line with an outcome:
   - pipelines and agents that take repeatable work off people's desks;
   - GTM engineering: intent signals through research to outreach;
   - keeping AI cheap and measured: evals, cost, monitoring;
   - the data layer underneath, done properly.
3. **Selected work.** Four cards, not seventeen:
   - the Builder's Map of AI and its lenses;
   - the playbooks;
   - LoreKiln;
   - one data project (Artemis or Model Analysis).

   Each card gets one line and one link, then "All projects" → `/work/`.
4. **How I work.** The approach in three to five short points: decide what's worth automating, build the smallest pipeline that pays, measure it, hand it over. Links to the P1 and U1 playbooks as proof.
5. **Foundation / about.** Thirty years of data work, from Microsoft (1999–2000, data infrastructure) to four years at Getty Images to recent GTM and AI engineering contracts; now working through his own LLC. Remote, Pacific time.
6. **Contact.** One clear way in. The design uses a placeholder address; the page doesn't go live until John's real one is in. Engagements named: contract, full-time and fixed-scope work.
7. **Footer.** GitHub, LinkedIn, the AI-transparency note, copyright.

Phone first: every section reads at 390 px, and the primary action shows without scrolling.

## 5. Steps

How it fits together: the source is an Astro project in `bonjohen/JohnBoen`. A publish script copies the built pages into this repo, the way `ai-map/` is already published from inspector. This repo keeps the domain, the sub-sites and its no-build setup.

1. **Claude Design session** (John)
   - **Inputs:** section 7's brief, the Design System artifact, a screenshot of today's homepage.
   - **Process:** design the home page and the work page at desktop and phone width, in light and dark, with two hero directions and the J mark.
   - **Output:** a Design artifact, with John's pick.
2. **Project setup**
   - **Inputs:** the setup tested in `C:\Projects\site-lab`; the tokens in `bonjohen/JohnBoen/css/tokens.css`.
   - **Process:** turn JohnBoen into an Astro project that builds static pages. Name the build's asset folder `site-assets`, because GitHub Pages can skip folders that start with an underscore.
   - **Output:** JohnBoen builds a blank page in the Signal look.
3. **J mark and its animation**
   - **Inputs:** the chosen design; section 2's mark rules.
   - **Process:** draw the mark as one SVG path; animate it with GSAP; make the still versions.
   - **Output:** hero animation, header logo, favicon, and link-preview images for `/` and `/work/`.
4. **Work page**
   - **Inputs:** today's `index.html`; the chosen design.
   - **Process:** move the content to `/work/`; restyle it; keep every card, id and link.
   - **Output:** `/work/`, matching the design.
5. **Home page**
   - **Inputs:** the chosen design; section 4's copy as John edits it.
   - **Process:** build the page and add the anchor forwarding script.
   - **Output:** the new `/`, not yet live.
6. **Checks**
   - **Inputs:** both built pages.
   - **Process:**
     - 390 px and 1280 px, light and dark: no horizontal scroll;
     - every link resolves and the old anchors forward;
     - text contrast meets WCAG AA in both themes;
     - reduced motion and no-JavaScript both show the finished mark and all text;
     - Lighthouse at 90 or above on performance and accessibility.
   - **Output:** a check log in the work queue.
7. **Publish**
   - **Inputs:** pages that passed, John's contact address, John's go-ahead.
   - **Process:** write and run the publish script; point `/portfolio/` at `/work/#projects`; check sub-site back-links and the map's "JB" link; update `CLAUDE.md`, `README.md` and `docs/project_design.md`.
   - **Output:** both pages live, no broken old address.

## 6. Out of scope for this pass

- Rewriting the project cards. Dates, the twelve More projects and the copy slips are a follow-up batch.
- The lens page itself.
- Payments, Stripe and the booking tool's setup beyond a link.
- Rendering the animated mark to video.
- A "how this site was built" page and a live AI demo: good follow-ups, not in the first release.

## 7. Brief for the Claude Design session (paste-ready)

Design two pages for johnboen.com, the personal site of John Boen, an AI engineer. Use the "John Boen" design system (the Signal brand): warm paper #F4F1EA, ink #14161A, one vermilion accent #E0531F, Newsreader headings, Geist body, Geist Mono labels, square corners, hairline rules and an 8 px grid. Use the system's dark tokens for the dark version.

The mark is new: a J-spike, "J for John". It is one continuous line that runs flat, goes down and around into a capital J with no top bar, up to the top of the J, then drops straight back to the flat line and runs on. It must read as a J, not a heartbeat trace. Draw it large for the hero and small for the header and favicon. In the hero it animates once on load: a vermilion dot runs along the line and draws the J as it passes. Show three frames: start, middle and finished. This is the only showpiece on the site; everything else stays still apart from a short fade.

Page 1 is the home page. It speaks for John when he isn't there, to a hiring manager or client deciding in a minute whether to contact him. Sections:

1. Hero: his name, the role line "AI engineer: agentic workflows on a 30-year data foundation", a three-sentence pitch, a Contact button and a "See the work" link.
2. What I do: four one-line offers with outcomes.
3. Selected work: four cards, each one line and a link: the Builder's Map of AI, the AI map playbooks, LoreKiln, and Artemis. The layout must take two more later.
4. How I work: four short points.
5. About: thirty years of data work, Microsoft, Getty Images, GTM and AI engineering contracts, his own LLC, remote on Pacific time.
6. Contact: one clear way in, using the placeholder hello@example.com, and the line "Open to contract, full-time and fixed-scope work."
7. Footer: GitHub, LinkedIn and an AI-transparency note.

Page 2 is the work page, at /work/. It is a catalogue of seventeen project cards (five featured, twelve more), a recent-lessons list, and short "how I build" and "approach" sections. Each card has a title, a one-line value, a why line, a description, tags, a last-updated date, links and an expandable details area.

Show each page at 1280 px and 390 px wide, in light and dark. On the phone, the Contact button shows without scrolling. Offer two directions for the home hero: one led by large serif type and generous paper, one where the J mark's line runs the full width under the role line. No stock photos, gradients or rounded pill buttons. Don't invent numbers, clients, quotes or testimonials.

## 8. Decisions

From John, 2026-12-23:

1. **Owner:** one session takes over the homepage from the earlier `site` session.
2. **Mark:** a pulse between his first and last name, down then up. Replaces the animated J mark decided earlier the same day.
3. **Old homepage's new address:** `/work/`.
4. **Engagements to name:** all of them: contract, full-time and fixed-scope work.
5. **Contact:** placeholders for now; John sets up email on johnboen.com himself.
6. **Selected work:** at least three at release, LoreKiln among them, with two more later.

Settled from the above, and easy to change:

7. **Selected work at release:** the Builder's Map, the playbooks, LoreKiln and the certification site (John, 2026-12-23 19:25).
8. **Theme:** follow the reader's system setting, as the tokens already do.
