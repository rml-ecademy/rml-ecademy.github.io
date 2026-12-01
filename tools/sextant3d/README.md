# ECADEMY Sextant Simulator — SX-1 (3D Sextant Core Model)

Separate project. Not connected to the COLREG simulator or the ECADEMY hub.

## To view
Open `dist/index.html` in any browser (double-click). No internet or installation needed.

## Folder
- `dist/index.html` — the interactive prototype (single file)
- `renders/` — review renders and prototype screenshots
- `docs/SX1_Technical_Report.md` — technical report, moving parts list, SX-2 note
- `src/` — source code
- `tools/` — build, render and test scripts

## For a developer
```
npm install
node tools/build.mjs     # rebuilds dist/index.html
node tools/render.mjs    # regenerates renders/ (needs Chrome + Playwright)
node tools/test.mjs      # interaction checks
```
