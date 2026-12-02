---
title: "Site revisions v4: Claude Code change list"
subtitle: "PSY1120 portfolio site. Supersedes earlier prompts wherever they conflict."
geometry: margin=2.2cm
fontsize: 10.5pt
---

# How to use this

Paste everything from **"Instructions for Claude Code"** onwards into Claude Code, in the existing project folder. Commit first (VS Code: Source Control, Commit) so you can roll back. A plain-text copy of this file is attached as `site_revisions_v4.md` for pasting.

# Instructions for Claude Code

The site in this folder exists and runs. **Do not rebuild it.** Edit it. Where this list conflicts with earlier instructions, this list wins. Do not invent findings, data, quotes or citations.

## The direction in one paragraph

This is a portfolio that is **predominantly writing**. It should read like a well-designed long document with a few good visuals, not a dashboard. Strip out decorative components and give every section generous room for paragraphs. Keep the existing colours, type and header.

## Global rules

1. **Feature components: keep five, no more.** (1) intro video, (2) Just Eat image conveyor, (3) classmate recording with quotes, (4) Spot the slop, (5) persona cards. The route map stays as navigation. Everything else is prose, figures (an image plus caption) and at most **three small tables on the whole site**: the specimen table, the GenAI audit table and the screenshot sources table.
2. **Remove every em dash** (the long dash) from all text, captions, labels and placeholders. Figure captions use the form "Figure 3: what it shows."
3. **Remove all bracketed instruction notes.** Replace each with a short neutral placeholder the author can search for, in the form `[Write here: context, paragraph 1]`. The writing guidance now lives in a separate document.
4. **Layout:** change the two-column split from roughly 33/67 to **30/70** (left: section number and title; right: content). Keep prose readable with a max width of about 72 characters inside the right column.
5. **Paragraph blocks:** every prose placeholder is a real paragraph block (`<p>`), not a one-line caption. Where this list says "2 paragraph blocks", create two.
6. **Editable text.** Wrap every prose block in a comment marker, e.g. `<!-- EDIT: overview / context 1 -->`, so it is easy to find in VS Code. Then, if it can be done in one pass, add an **edit mode**: visiting the page with `?edit=1` makes **all visible text** editable in the browser (paragraphs, headings, subtitles, captions, quotes, persona fields, route map rows, table cells and Spot the slop text; mark them all `data-editable`), outlines each editable element, and shows a floating button "Download updated page" that saves `index.html` with the edits and with the edit-mode UI stripped out. Normal visitors never see it. Explain in the README how to use it (edit, download, replace `index.html`, commit). If edit mode does not work cleanly first time, drop it and keep the comment markers.
7. **Figures:** the four figure files are already supplied in `images/` (`fig-01-framework.png`, `fig-04-empathy-map.png`, `fig-05-journey-current.png`, `fig-06-journey-future.png`). Display them full content width, with a click to open the full-size image in a new tab, because they hold small text. Keep automatic numbering, so captions and file names never disagree.
8. **Transcripts:** only show a collapsed "Transcript" box if transcript text has been supplied. Hide it when empty.

## Hero (top of page)

- Keep the title, the intro video and the overall look.
- Subtitle line under "Slop on the Menu": placeholder `[Write here: subtitle line]`.
- Author line: "PSY1120 · Psychology of User Experience portfolio". No personal name anywhere on the site.
- **Under the video:** 2 paragraph blocks of normal prose. This is not a transcript.

## Specimen analysis block (currently "Specimens from the field audit")

- Rename the heading **"Specimen analysis"**, and make the heading text easy to change to "Proposed specimen analysis".
- **Square it off:** 6 tiles in a 3 × 2 grid on desktop and 2 columns on mobile. Each tile is **square** (1:1, `object-fit: cover`), with equal gaps and aligned edges. Files: `images/specimen-01.jpg` to `images/specimen-06.jpg`.
- Under each tile: one small caption line, `Specimen A: [source type], [date]`, plus one tag: "Labelled AI", "Unlabelled, [n]/8" or "Photographed". Never tag an image "AI" without a label or source.
- Under the grid: subheading "What a specimen analysis is" with 2 paragraph blocks, then subheading "How it was done" with 1 paragraph block.
- **Remove the stat row** ([N] adverts audited, think-aloud participants, trust drop, design iterations).

## 01 Overview: "The problem on the plate"

- Keep the subsections: Context, The design challenge, Problem statement, Who this is for, Route map, Research questions.
- **Context:** 2 paragraph blocks. **Design challenge:** 2 paragraph blocks.
- **Problem statement:** keep the coloured block.
- **Who this is for:** change from three cards across to **three full-width rows stacked vertically**: Primary user, Secondary user, Stakeholder. Each row has a small label, a larger title (22–24px) and 1 paragraph block at body size. Make the section feel spacious.
- **Route map:** keep it but make it larger: one row per section (section name plus a 1–2 line description) across the full content width. Add 1 paragraph block **above** it (how to read the site) and 1 paragraph block **below** it (how the sections build on each other).
- **Research questions:** three numbered lines, each a placeholder.
- **Delete** any line saying that references and the appendix are at the end. Keep the References and Appendix sections themselves at the end of the page.

## 02 Evidence: "What we already know"

- **Framing:** 2 paragraph blocks.
- **Psychological theory:** keep the three theory cards as they are (processing fluency, expectations, uncanny valley).
- Replace the subheading "UX / HCI literature" with **"UX / HCI: [Word]"**, where [Word] is a placeholder the author fills in, followed by **3 paragraph blocks**.
- **Framework figure:** `images/fig-01-framework.png`, with caption placeholder.
- **Delete the principles table.** Replace it with the subheading "The principles this case turns on" and **3 paragraph blocks**. No table, no list of laws.
- **Just Eat conveyor:** keep it here, with 1 paragraph block above it. CSS only, pauses on hover and focus, becomes a still scrollable strip under `prefers-reduced-motion`. Each card has a one-line source and date.

## 03 Methods: "How I looked"

- **Delete:** the method cards (Case Study A and B, or the three strand cards), the "Field notes: the tells" tiles, and any triangulation box.
- New structure, all prose with three supporting elements:
  1. Intro: 1 paragraph block.
  2. Subheading "Specimen analysis": 2 paragraph blocks, then a compact **"Coding scheme" card**. This is not a big table: 8 short lines, each with the marker name in bold and one line of definition (symmetry, gloss, lighting, portion abundance, texture impossibility, hand and utensil artefacts, text corruption, orientation). End with the line "Each marker scores 0 or 1. A score is a count of visible markers, not proof that an image is AI-generated."
  3. Subheading "Talking it through with classmates": 2 paragraph blocks, then the **classmate recording player**. It must accept either an audio or a video file: `media/classmates.mp3` or `media/classmates.mp4`. One large pull quote above the player and one below.
  4. Subheading "Stakeholder review": 1 paragraph block.
  5. Subheading "Limits of this approach": 2 paragraph blocks.
- **Move Spot the slop out of Methods** to Design (see below).

## 04 Findings: "What I found"

- Headline: 2 paragraph blocks.
- **Delete** the large Table 1 (conditions, measures) and the `fig-03-results.png` placeholder.
- Add one compact specimen table, **maximum 6 rows, 4 columns:** Specimen | Markers seen | Label | Note.
- **"In their words":** 4 to 6 quote cards (more quotes than now). Attribution "Classmate A, audio talk", "Classmate B, audio talk" or "Stakeholder reviewer". Under each quote, a one-line placeholder: `[Write here: what this quote shows]`. No themes, no theme table.
- **Key insights:** keep 3 callouts, each with a short title plus **1 full paragraph block** (not one or two lines). Keep them visually lighter than now.
- **"What this evidence can show":** 3 paragraph blocks. Directly **below** it, **"What it cannot show":** 3 paragraph blocks. Plain prose, no bullets, no boxes, stacked top to bottom.
- **"What this means for the design":** 1 paragraph block.

## 05 Design: "What I made"

- Intro: 2 paragraph blocks.
- **Personas:** keep both cards (goals, frustrations, behaviours, quote).
- **Empathy map:** `images/fig-04-empathy-map.png` with caption, plus 1 paragraph block below.
- **Journey maps:** `images/fig-05-journey-current.png`, then 1 paragraph block, then `images/fig-06-journey-future.png`, then 1 paragraph block. Stacked, full content width.
- **Wireframes:** three images, `images/wire-01.png` to `wire-03.png`, then 1 paragraph block.
- **Replace the before/after toggle component** with a plain block, "Wireframes: version 1 and version 2": the v1 image, then the v2 image, **stacked top to bottom**, each with a caption, then 1 paragraph block "What changed and why". No toggle, no slider.
- **Evaluation (stakeholder review):** stacked top to bottom, never side by side. One short line "What was evaluated", then a paragraph block "What they said" (with room for one quote), then a paragraph block "What I changed".
- **Delete the Prototype section** entirely: the `fig-07-prototype.png` placeholder and the "Open the interactive prototype" button.
- **Spot the slop** moves here, titled "Spot the slop". It is not called a prototype anywhere.
  - Drive it from a single list in `js/spot-pairs.js`, so adding a pair means adding two images and one entry, e.g. `{ a: "images/spot-01-a.jpg", b: "images/spot-01-b.jpg", ai: "b", note: "..." }`.
  - Flow: the reader picks the image they think is AI, then presses Reveal. Show "Next pair" and a final count ("You spotted 3 of 5").
  - Keyboard accessible. Works for 1 to 8 pairs. Write in the README exactly how to add a pair.
  - One paragraph block above it. Below it, a fixed line: "This is a demonstration of the detection test, not data."

## 06 Reflection and ethics: "What it cost, and what I'd change"

**Simplify heavily.** It should read like a short document.

- **Delete:** the design tension cards, the dark ethics callout, the participation card (ladder and transparency points) and any separate positionality block.
- New structure, plain prose only:
  - "Reflection": 3 paragraph blocks.
  - "Ethics": 2 paragraph blocks (consent and anonymity; how AI was used).
  - "Wider ethics": 1 paragraph block.

## References and appendix

- **References:** alphabetical APA 7th list with hanging indent. In-text citations are author–date and link to their entry.
- **Appendix:** keep the GenAI audit table (asset | tool | prompt | date | where used) and the screenshot sources table (image | platform | URL | date captured). Placeholders only.

## Finish

1. Remove anything that is no longer referenced (old images, CSS for deleted components, unused JS).
2. Check at phone width: no horizontal scroll, and the square tiles stay square.
3. List every placeholder and every asset path the author needs to supply, grouped by section.
4. Commit with a clear message.
