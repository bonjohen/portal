# johnboen.com redesign plan

John, 2026-12-23: run a Claude Design session to evaluate johnboen.com. The root page becomes a new page about John and what he does. Everything the homepage shows today moves to a portal page. Both pages take the Signal brand already agreed: colours, fonts and theme. This document is the plan; nothing is designed or built yet.

## 1. Where things stand

The current homepage (`index.html`, last changed 2026-12-21):

- **Look:** dark background, blue accent, Inter. That doesn't match the Signal brand that the AI map, the playbooks and the lenses use. Readers who click through from the homepage land somewhere that looks like a different site.
- **Message:** the hero is good ("AI Engineer: agentic workflows on a 30-year data foundation" plus a short pitch). Everything under it is a project catalogue: five featured cards, twelve more, recent lessons, how I build, the approach, about. It reads as a portfolio, not as a page that speaks for John when he isn't there.
- **Contact:** none. No email, form or booking link.
- **Mark:** no header logo or link-preview image. Both wait for the J-spike mark.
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
- **Shape:** square corners (radius 0 to 4 px), 8 px spacing grid, hairline rules. Motion limited to a single fade.
- **Mark:** the pulse mark is the favicon now. It is being redrawn as the J-spike ("J for John"); header and link previews use it once it exists.

## 3. Information architecture

| Address | Becomes |
|---|---|
| `/` | New page: about John and what he does (section 4) |
| `/portal/` | Today's homepage content: featured projects, more projects, recent lessons, how I build, approach. Restyled to Signal; content unchanged in this pass |
| `/#projects`, `/#more-projects` | Still work: a small script on `/` sends old project anchors to `/portal/#…` |
| `/portfolio/` | Redirects to `/portal/#projects` (today it goes to `/#projects`) |
| `/ai-map/`, `/lorekiln/`, `/inks-berry/`, `/aml-trial/`, `/model-analysis/`, `/ten-day-diff/` | Unchanged. Their "John Boen · johnboen.com" back-links now land on the new page; the AI map's rail "JB" link too |

Navigation on both pages: Home (`/`), Work (`/portal/`), the AI map (`/ai-map/`), About (`/#about`), Contact (`/#contact`), GitHub.

## 4. The new root page

Sections, top to bottom. The copy below is a starting point drawn from the current hero and the earlier draft; the design session refines it.

1. **Hero.** "John Boen", role line "AI engineer: agentic workflows on a 30-year data foundation", the current pitch, and one primary action (Contact) plus one secondary (See the work → `/portal/`).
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

   Each card gets one line and one link, then "All projects" → `/portal/`.
4. **How I work.** The approach in three to five short points: decide what's worth automating, build the smallest pipeline that pays, measure it, hand it over. Links to the P1 and U1 playbooks as proof.
5. **Foundation / about.** Thirty years of data work, from Microsoft (1999–2000, data infrastructure) to four years at Getty Images to recent GTM and AI engineering contracts; now working through his own LLC. Remote, Pacific time.
6. **Contact.** One clear way in: email, a form or a booking link (decision 1). Engagement types: contract, full-time, fixed-scope offers.
7. **Footer.** GitHub, LinkedIn, the AI-transparency note, copyright.

Phone first: every section reads at 390 px, and the primary action shows without scrolling.

## 5. Steps

Each step lists its inputs, process and outputs.

1. **Decisions from John**
   - **Inputs:** section 8.
   - **Process:** John answers in chat.
   - **Output:** answers logged in the work queue.
2. **Claude Design session**
   - **Inputs:** section 7's brief, the Design System artifact, a screenshot of today's homepage.
   - **Process:** design the new root page and the portal page, each at desktop and phone width, in light and dark; two directions for the hero.
   - **Output:** a Design artifact John reviews and picks from.
3. **Portal page**
   - **Inputs:** today's `index.html`, the chosen design.
   - **Process:** move the content to `portal/index.html`; restyle with the Signal tokens; keep every card, id and link.
   - **Output:** `/portal/` live, matching the design.
4. **New root page**
   - **Inputs:** the chosen design, section 4's copy as John edits it, the contact decision.
   - **Process:** build `index.html` from the design; add the anchor forwarding script.
   - **Output:** new `/` live.
5. **Redirects and links**
   - **Inputs:** section 3's table.
   - **Process:** point `/portfolio/` at `/portal/#projects`. Check sub-site back-links and the map's "JB" link. Update `CLAUDE.md`, `README.md` and `docs/project_design.md` (sections 7 and 8) to the new structure.
   - **Output:** no broken old address.
6. **Checks**
   - **Inputs:** both pages.
   - **Process:**
     - phone (390 px) and desktop (1280 px), light and dark: no horizontal scroll;
     - every link resolves;
     - text contrast meets WCAG AA in both themes;
     - the old anchors forward;
     - Lighthouse at 90 or above on performance and accessibility.
   - **Output:** a check log in the work queue.
7. **Later, when the J-spike exists**
   - **Inputs:** the mark.
   - **Process:** header logo, favicon swap, link-preview image for `/` and `/portal/`.
   - **Output:** finished brand.

## 6. Out of scope for this pass

- Rewriting the project cards. Dates, the twelve More projects and the copy slips are a follow-up batch.
- The lens page itself.
- Payments, Stripe and the booking tool's setup beyond a link.
- The animated mark.

## 7. Brief for the Claude Design session (paste-ready)

Design two pages for johnboen.com, the personal site of John Boen, an AI engineer, using the "John Boen" design system (Signal brand: warm paper #F4F1EA, ink #14161A, one vermilion accent #E0531F, Newsreader headings, Geist body, Geist Mono labels, square corners, hairline rules, an 8 px grid, motion limited to one fade; dark variant from the system's dark tokens).

Page 1 is the new home page, about John and what he does. It must speak for him when he isn't there, to a hiring manager or a client deciding in a minute whether to contact him. Sections:

1. A hero with his name, the role line "AI engineer: agentic workflows on a 30-year data foundation", a three-sentence pitch, a Contact button and a "See the work" link.
2. What I do: four one-line offers with outcomes.
3. Selected work: four cards, each one line with a link: the Builder's Map of AI, the AI map playbooks, LoreKiln, Artemis.
4. How I work: four short points.
5. About: thirty years of data work, Microsoft, Getty Images, GTM and AI engineering contracts, his own LLC, remote on Pacific time.
6. Contact: one clear way in.
7. Footer: GitHub, LinkedIn and an AI-transparency note.

Page 2 is the portal: a catalogue of seventeen project cards (five featured, twelve more), a recent-lessons list, and short "how I build" and "approach" sections, restyled from a dark, blue-accented page into the same Signal look. Cards: title, one-line value, a why line, description, tags, a last-updated date, links, and an expandable details area.

Show each page at desktop (1280 px) and phone (390 px) width, in light and dark. Offer two directions for the home hero: one typographic (large serif name, generous paper), one with a pulse-line motif running under the role line. No stock photos, no gradients, no rounded pill buttons.

## 8. Decisions John needs to make

1. **Contact:** email (the earlier draft used boen38@gmail.com), a form, a booking link (Google Calendar's free booking page), or a mix.
2. **Selected work on the home page:** the four in the brief, or others.
3. **Engagements to name:** contract, full-time, fixed-scope offers, or a mix.
4. **Portal address:** `/portal/` or another name, such as `/work/`.
5. **Theme:** follow the reader's system setting (light or dark), or light only.
