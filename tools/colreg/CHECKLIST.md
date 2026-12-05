# COLREG Interactive Learning Module · Phase 1 · development checklist

Status of the website copy: **owner only** (`OWNER_ONLY = true` in `build.mjs`). Not open to students until approved.
Source of the lessons: `data/*.js` (one entry per provision). Build: `node build.mjs ../../colreg.html`.

Legend: C = educational content complete · T = original text entered · V = original text verified word for word against an authoritative consolidated edition · Q = knowledge checks complete · M = realistic visual material · S = simulation · A = instructor approval

| Part | Rule | Provisions | C | T | V | Q | M | S | A |
|---|---|---|---|---|---|---|---|---|---|
| A | 1 Application | (a) (b) (c) (d) (e) | done | done | **pending** | done | pending | pending | pending |
| A | 2 Responsibility | (a) (b) | done | done | done | done | pending | pending | pending |
| A | 3 General definitions | (a) to (m) | done | done | done | done | pending | pending | pending |
| B I | 4 Application | whole rule | done | done | done | done | pending | pending | pending |
| B I | 5 Look-out | whole rule | done | done | done | done | pending | pending | pending |
| B I | 6 Safe speed | main, (a), (b) | done | done | done | done | pending | pending | pending |
| B I | 7 Risk of collision | (a) (b) (c) (d) | done | done | done | done | pending | pending | pending |
| B I | 8 Action to avoid collision | (a) to (f) | done | done | done | done | pending | pending | pending |
| B I | 9 Narrow channels | (a) to (g) | done | done | done | done | pending | pending | pending |
| B I | 10 Traffic separation schemes | (a) to (l) | done | done | done | done | pending | pending | pending |
| B II | 11 Application | whole rule | done | done | done | done | pending | pending | pending |
| B II | 12 Sailing vessels | (a), (b) | done | done | done | done | pending | pending | pending |
| B II | 13 Overtaking | (a) to (d) | done | done | done | done | pending | pending | pending |
| B II | 14 Head-on situation | (a) to (c) | done | done | done | done | pending | pending | pending |
| B II | 15 Crossing situation | whole rule | done | done | done | done | pending | pending | pending |
| B II | 16 Action by give-way vessel | whole rule | done | done | done | done | pending | pending | pending |
| B II | 17 Action by stand-on vessel | (a) to (d) | done | done | done | done | pending | pending | pending |
| B II | 18 Responsibilities between vessels | (a) to (f) | done | done | done | done | pending | pending | pending |
| B III | 19 Restricted visibility | (a) to (e) | done | done | **pending** | done | pending | pending | pending |
| C | 20 Application | (a) to (e) | done | done | done | done | pending | pending | pending |
| C | 21 Definitions | (a) to (f) | done | done | done | done | pending | pending | pending |
| C | 22 Visibility of lights | (a) to (d), one lesson | done | done | done | done | pending | pending | pending |
| C | 23 Power-driven vessels underway | (a) to (d) | done | done | done | done | pending | pending | pending |
| C | 24 Towing and pushing | (a) to (i) | done | done | done | done | pending | pending | pending |
| C | 25 Sailing vessels and vessels under oars | (a) to (e) | done | done | done | done | pending | pending | pending |
| C | 26 Fishing vessels | (a) to (e) | done | done | partly pending | done | pending | pending | pending |
| C | 27 NUC and RAM | (a) to (h) | done | done | done | done | pending | pending | pending |
| C | 28 Constrained by draught | whole rule | done | done | done | done | pending | pending | pending |
| C | 29 Pilot vessels | (a), (b) | done | done | done | done | pending | pending | pending |
| C | 30 Anchored and aground | (a) to (f) | done | done | done | done | pending | pending | pending |
| C | 31 Seaplanes | whole rule | done | done | done | done | pending | pending | pending |
| D | 32 Definitions | (a) to (c), one lesson | done | done | done | done | pending | pending | pending |
| D | 33 Equipment for sound signals | (a), (b) | done | done | done | done | pending | pending | pending |
| D | 34 Manoeuvring and warning signals | (a) to (f) | done | done | partly pending | done | pending | pending | pending |
| D | 35 Sound signals in restricted visibility | (a) to (k) | done | done | done | done | pending | pending | pending |
| D | 36 Signals to attract attention | whole rule | done | done | done | done | pending | pending | pending |
| D | 37 Distress signals | whole rule | done | done | done | done | pending | pending | pending |
| E | 38 Exemptions | (a) to (h), one lesson | done | done | done | done | pending | pending | pending |
| F | 39 Definitions | (a) to (d), one lesson | done | done | **pending** | done | pending | pending | pending |
| F | 40 Application | whole rule | done | done | **pending** | done | pending | pending | pending |
| F | 41 Verification of compliance | (a) to (d), one lesson | done | done | **pending** | done | pending | pending | pending |
| Annex | II Fishing vessels in close proximity | 1, 2, 3 | done | done | partly pending | done | pending | pending | pending |
| Annex | IV Distress signals | 1, 2, 3 | done | done | done | done | pending | pending | pending |
| Annex | I Positioning and technical details of lights and shapes | 1–14 (2 and Annex III 1 split in two lessons) | done | done | done | done | pending | pending | pending |
| Annex | III Technical details of sound signal appliances | 1(a)–(g), 2, 3 | done | done | done | done | pending | pending | pending |

Notes
- Verification (5 Dec 2026): checked word for word by script against the USCG Navigation Rules Handbook (corrected 08-08-2024), International text, supplied by the owner. 158 of 166 provisions identical apart from US/IMO spelling. Still pending: 1(e), 19(e), 26(d), 34(b), Annex II 1 (one-word differences, IMO wording kept until confirmed), and Rules 39 to 41 (not in the handbook). Annex IV 1(d) and 1(o) corrected to the handbook wording. Annex I (sections 1–14) and Annex III (1–3) added from the handbook text in IMO spelling; all 19 lessons identical apart from spelling, with the Annex I intensity table, colour coordinates, the high-speed craft formula and the Annex III whistle table checked against the rendered handbook pages. Total now 185 lessons, 177 verified.
- Part F lessons are adapted to their administrative purpose: no Officer of the Watch scenario is forced.
- Verification (V): every provision carries `verified: false` and shows "PENDING VERIFICATION" to the owner only. Set `verified: "<edition>"` per provision once checked against the owner's authoritative copy.
- Rule 3(g): sub-paragraphs (i) to (vi) are shown in the original text and explained one by one inside the single lesson for paragraph (g).
- Wording follows the International COLREGs (IMO spelling: harbours, manoeuvre, draught). No US Inland Rules text.
- Internal only (never student headings): each provision has a competency map `kup: [K, U, P]` and each question a tag `t: "k" | "u"`, used for the assessment record. Proficiency is not credited from written questions.
- Media containers and development notes are hidden from students; they show only to the owner.
