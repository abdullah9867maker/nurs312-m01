# NURS 312 case study: the web presentation

**Sickle Cell Disease with Vaso-occlusive Crisis in a 6-Year-Old Boy: A Family-Centred Pediatric Nursing Case Study**
NURS 312, Pediatric Health Nursing Clinical, College of Nursing, Sulaiman Alrajhi University.

We present the web page. We submit the .pptx and the PDF that the exporter makes from it.

---

## How to present

1. Copy this whole folder to the laptop. Keep the folders together.
2. Double-click **index.html**. It opens in Chrome or Edge, and it works without internet.
3. Press **F** for full screen. The first screen is quiet on purpose. The first click starts the talk.
4. On a laptop connected to the projector, press **P** to open the **presenter view**. Drag it onto the laptop screen and leave the show full screen on the projector.
   - If nothing opens, allow pop-ups for this page and press P again.
5. On a weak or old PC (for example the classroom PC), open the show with the light version: add `?lite` to the address, as in `.../index.html?lite`. It uses far fewer dots.

**If something goes wrong:** press F5 or reload. The show reopens on the same click.

### Controls

| Key or button | What it does |
|---|---|
| → ↓ PageDown Space N Enter, left-click | Next click |
| ← ↑ PageUp Backspace, right-click | Back one click |
| F or F5 | Full screen on/off (F5 does not reload) |
| B or . | Black screen. The next Next, Back or click only brings the picture back. |
| W or , | White screen (same rule) |
| P | Open the presenter view |
| G or O | Overview of every click. Arrows or the clicker move, Enter jumps, Esc closes. |
| Type a page number, then Enter | Jump to that page, fully built. Useful when the instructor asks about an earlier page. |
| Home / End | First / last click |
| H or ? | Help |
| D | Key tester. Shows the name of each key your clicker sends. |
| L | Progress line along the bottom, with a mark where each presenter starts |
| Esc | Close any overlay |

Keys pressed with Ctrl, Alt or Cmd are ignored. The mouse pointer hides after two seconds.

**Check your clicker first:** open the show, press **D**, and press every clicker button. Each one should show "next", "back" or "black screen". If one says "not mapped", tell the builder which key it sent.

### The presenter view (P)

- **Top bar:** click number, page number, page title, who is presenting, the time of day, and the total time against 20:00. The timer starts on the first click.
- **Now:** a live copy of what the audience sees.
- **Next click:** the next picture. **"Next presenter: name"** appears three clicks before a handover.
- **Time per part:** each presenter's time against their target. It turns amber near the target and red past it.
- **Speaker notes** for the current click, in large type.
- **Buttons:** Back, Next, Black, Reset timer. The clicker and the arrow keys also work when this window is in front.

---

## Who presents what (group M01)

| Part | Presenter | Target | Pages |
|---|---|---|---|
| 1 | Rakan Alrashidi | 2:15 | 1–3: title, child introduction, disease overview and statistics |
| 2 | Abdullah Alsalamah | 3:30 | 4–8: A&P, pathogenesis, textbook vs. F.S., two schematic diagrams |
| 3 | Abdulaziz Alrashidi | 2:30 | 9–11: chief complaint, history, genogram and family |
| 4 | Rakan Alsuwaida | 2:30 | 12–14: physical assessment, growth, development |
| 5 | Ibrahim Alabiky | 2:45 | 15–17: labs, medications and dose calculations |
| 6 | Salman Alayyaf | 4:30 | 18–24: clusters, diagnoses, goals and interventions, evaluation |
| 7 | Ahmad Alheji | 2:00 | 25–27: METHOD discharge and education, reflection, references |

Total 20:00. Change names or targets in **settings.js**.

## What is on each page

| Page | Title | Presenter | Clicks |
|---|---|---|---|
| 1 | Title | Rakan Alrashidi | 3 |
| 2 | Meet F.S. | Rakan Alrashidi | 4 |
| 3 | Disease and numbers | Rakan Alrashidi | 4 |
| 4 | Why children | Abdullah Alsalamah | 4 |
| 5 | From gene to crisis | Abdullah Alsalamah | 4 |
| 6 | Textbook vs. F.S. | Abdullah Alsalamah | 4 |
| 7 | Book-based schematic | Abdullah Alsalamah | 5 |
| 8 | Patient-based schematic | Abdullah Alsalamah | 5 |
| 9 | Chief complaint and HPI | Abdulaziz Alrashidi | 5 |
| 10 | Past health history | Abdulaziz Alrashidi | 5 |
| 11 | Family and genogram | Abdulaziz Alrashidi | 5 |
| 12 | Physical assessment | Rakan Alsuwaida | 5 |
| 13 | Growth | Rakan Alsuwaida | 4 |
| 14 | Development | Rakan Alsuwaida | 5 |
| 15 | Laboratory findings | Ibrahim Alabiky | 6 |
| 16 | Medications A | Ibrahim Alabiky | 4 |
| 17 | Medications B | Ibrahim Alabiky | 4 |
| 18 | Data clusters | Salman Alayyaf | 5 |
| 19 | Nursing diagnoses | Salman Alayyaf | 6 |
| 20 | Plan: acute pain | Salman Alayyaf | 4 |
| 21 | Plan: fluid volume | Salman Alayyaf | 3 |
| 22 | Plan: infection | Salman Alayyaf | 3 |
| 23 | Plan: family self-management | Salman Alayyaf | 4 |
| 24 | Evaluation | Salman Alayyaf | 5 |
| 25 | METHOD discharge plan | Ahmad Alheji | 5 |
| 26 | Group reflection | Ahmad Alheji | 5 |
| 27 | References | Ahmad Alheji | 1 |

**27 pages** (course rule: 22–28), 117 clicks. Every click has speaker notes (presenter view, and in the .pptx notes).

**Still to write by the group:** page 26 (Gibbs reflection and one learning point per member) is a placeholder marked in yellow. Send it and it goes in.

---

## Making the files to submit (.pptx and PDF)

The LMS needs a PowerPoint file named `NURS312_CaseStudy_GroupNo_Diagnosis.pptx`. The group leader uploads it at least 24 hours before the presentation.

1. The group number (M01) is already in **settings.js**.
2. Install **Node.js 22 or newer** (the LTS version from nodejs.org). You need it only for the tools, not for presenting.
3. Double-click **tools/export-pptx (Windows).bat**, or **tools/export-pptx (Mac).command** on a Mac.
   - Mac: the first time, right-click the file, choose Open, then Open again.
4. The files appear in the **export** folder:
   - `NURS312_CaseStudy_<group>_<diagnosis>.pptx`: one full-page picture per slide, with the speaker notes in each slide's notes.
   - The same pages as a `.pdf`.

The tool takes a full-size picture of the **final state** of every page. The Test page is skipped.

> The slides in the .pptx are **pictures**, so the text is not editable in PowerPoint. If your instructor needs editable text, tell the builder.

## Refreshing the overview pictures

Double-click **tools/make-thumbnails (Windows).bat** or **(Mac).command**. It saves a small picture of every click in `assets/thumbs/`. Reload the show to see them in the overview (G). Run it again after any slide changes.

---

## Folder map

| Path | What it is |
|---|---|
| index.html | The show: stage, page markup, overlays |
| presenter.html | The presenter view |
| settings.js | Group number, diagnosis, members, who presents each part, target minutes |
| css/ | Look and fonts |
| js/engine.js | Clicks, navigation, keys, overlays, presenter link |
| js/particles.js | The moving background of dots |
| js/deck.js | The running order of the parts |
| js/scenes-part1.js … part7.js | One file per presenter's part |
| js/scenes-test.js | The Test page (to be deleted) |
| vendor/gsap.min.js | GSAP 3 animation library (core only) |
| assets/fonts | Inter Tight, Instrument Serif, JetBrains Mono, IBM Plex Sans Arabic |
| assets/thumbs | Overview pictures (made by the tool) |
| assets/logo | University logo (to come) |
| tools/ | Snapshot maker, exporter and their launchers. tools/dev holds the builder's checks. |
| docs/sources.md | Where every fact on the slides comes from (APA 7th) |
| docs/rubric-check.md | Each rubric criterion and the page that meets it |

## What has been tested and what has not

Tested in a hidden Chrome window: no console errors; all 118 clicks give identical pictures whether you click forward, click back or jump straight there; no text below 18 pt (slides) or 12 pt (tables, diagrams, labels); 27 pages; no identifying patient details found; the presenter view, black screen, page jump and overview work; the .pptx (27 slides with notes) opens in LibreOffice.

**Not tested:** your real clicker, the classroom projector and PC, Microsoft PowerPoint itself, and the LMS upload. Rehearse once on the real equipment.
