---
title: HW6 Project Proposal — TAILR
---
# Homework 6 Project Proposal Page

  ## What & Why
  Build a self-contained HTML submission package (hw_6_project_proposal/) for a course assignment. The project being proposed is TAILR — a social urban navigator app for NYC. The deliverables include a polished single-page HTML file with exactly three tabs (Overview, Team, Storyboard), three AI-generated storyboard scene images, and a downloadable zip.

  ## Done looks like
  - Folder `hw_6_project_proposal/` exists at the repo root containing `index.html`, `scene_01.png`, `scene_02.png`, `scene_03.png`
  - `index.html` has a clear header (title + subtitle), exactly three tabs labeled Overview, Team, and Storyboard; only one tab panel is visible at a time via JavaScript
  - Overview tab has 2–3 well-written paragraphs covering motivation, user/business value, and planned components
  - Team tab shows team name "Tailr.map" prominently, followed by a table with columns First name, Last name, Email, SIS ID — one row per team member (6 members)
  - Storyboard tab has a table with at least 3 scenes; each row shows the anchor image (scene_XX.png), scene description, and narration text
  - Visual design is intentional: custom fonts, TAILR brand colors (#9B2335 burgundy, #fdfbf7 cream), readable and polished — not default browser styling
  - All image paths are relative so the page works when opened locally

  ## Out of scope
  - Bonus video file (hype_reel.mp4) — not included unless explicitly requested later
  - Backend or deployment of the proposal page
  - Any changes to the main TAILR app code

  ## Tasks
  1. **Generate storyboard scene images** — Use the media-generation skill to create 3 AI-generated images representing the TAILR app story: (1) person lost/overwhelmed in NYC, (2) TAILR app UI discovery moment, (3) friends connecting/celebrating at a curated spot.

  2. **Build index.html** — Create the full HTML file with header, JS-powered 3-tab interface (Overview, Team, Storyboard), TAILR brand styling (Cormorant Garamond + Inter, cream/burgundy palette), and all required content sections.

  3. **Assemble and verify the folder** — Confirm all files exist at hw_6_project_proposal/ root (index.html + 3 scene PNGs), relative image paths work, and zip the folder for submission.

  ## Team details (for the Team tab)
  - Team name: Tailr.map
  - Furui Guan | furui.guan@yale.edu | fg436
  - Annabella Yuan | annabella.yuan@yale.edu | jy782
  - David Schmidt | david.schmidt@yale.edu | dps69
  - Yichen Li | max.li.yl2847@yale.edu | yl2847
  - Marco Mendola | marco.mendola@yale.edu | mm4729
  - Camille Chretien | camille.chretien@yale.edu | cjc284

  ## Relevant files
  - `client/src/pages/Landing.tsx`
  - `replit.md`