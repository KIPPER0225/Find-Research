# STEM Tree (Florida ChemE v1)

An open-source, interactive research discovery tool built to help high school students explore STEM majors, browse active university research groups, and skim recent faculty papers in plain English.

---

## Project Overview

University department pages are often cluttered, inconsistent, and hard for high school students to navigate, while academic search tools are built for graduate researchers. **STEM Tree** bridges that gap by turning research exploration into a visual, step-by-step path:

1. **Pick a Major Branch** — Start at **STEM** and explore major disciplines (launching with **Chemical Engineering**, with other STEM majors planned as upcoming branches).
2. **Choose a Sub-Discipline** — Drill down into focused research niches (such as *Catalysis & Reaction Engineering*, *Electrochemistry & Energy*, *Polymers & Biomaterials*, *Separations & Clean Water*, and *Bioprocess Engineering*).
3. **Browse Active Labs** — View standardized cards for Florida university research groups, sorted by most recent publication.
4. **Skim Recent Papers** — Access **both** a direct link to the actual published paper and an optional, expandable **Plain-English Breakdown** explaining the goal, method, and takeaway without heavy academic jargon.

---

## Current Scope (v1)

* **Target Audience:** High school students curious about STEM research.
* **Initial Major:** Chemical Engineering.
* **Initial Region:** Florida universities (with plans to expand to additional states and STEM disciplines over time).
* **Data Strategy:** `data.js` contains clearly labeled fictional lab samples and a starter shelf for three supplied papers; verify university, lab, and paper metadata before publication.
* **Cost & Access:** Free, open-source, and completely account-free.

---

## Features

* **Interactive World STEM Tree** — Clickable branching navigation from `STEM` → `Major` → `Sub-Discipline`, complete with a responsive mobile fallback and breadcrumb path.
* **Search, Filter & Sort** — Filter labs by university or sub-discipline, search by professor/keyword/paper title, and sort by publication recency.
* **Dual-Mode Paper Reader** — Direct links to real published papers paired with toggleable plain-English summaries (*The Problem*, *How They Tested It*, *Why It Matters*).
* **No Login Required** — Zero accounts, tracking, or personal data collection.

---

## Tech Stack

Built with **Vanilla HTML, CSS, and JavaScript** for fast loading, simplicity, and zero build dependencies:

* `index.html` — Semantic page structure (header, hero, STEM tree, filters, lab cards, and footer).
* `styles.css` — Responsive, mobile-first layout, clean science-inspired palette, and tree branch styling.
* `data.js` — Structured dataset for the tree nodes, Florida ChemE labs, recent papers, and plain-English breakdowns.
* `app.js` — Interactive tree filtering, search/sort logic, and expandable paper breakdowns.

---

## Run locally and verify before publishing

Open `index.html` in a modern browser. The prototype uses plain HTML, CSS, and JavaScript with no build step, backend, logins, or personal data collection. Paper links point to public publisher or conference pages; source PDF files are not bundled.

The lab names, people, university associations, descriptions, dates, and lab links are fictional sample data. Verify them against official university `.edu` pages before publication. Confirm paper authors, publication records, and summaries against each source. Active publishing does not guarantee high school lab openings; students should verify university policies and consult a parent, guardian, or teacher before contacting labs. The project is free and open source and does not list paid research brokerage programs.
