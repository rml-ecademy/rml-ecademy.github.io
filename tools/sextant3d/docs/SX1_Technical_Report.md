# ECADEMY Sextant Simulator — SX-1 Technical Report

**Stage:** SX-1, 3D Sextant Core Model
**Date:** 1 December 2026
**Status:** Complete, ready for review. Work stopped at SX-1 as instructed.

## 1. What was built

A browser-based 3D marine micrometer sextant with twelve separately named components, working pivots, a learning mode for beginners, an exploded view and a see-through mode.

- Separate project (`sx1-sextant/`). It shares no code or files with the COLREG simulator or the ECADEMY hub and has not been placed on the live site.
- No celestial observation, optical ray tracing or navigation calculation is included. The only number shown is the instrument reading (arc degrees plus drum minutes).
- One self-contained file, `dist/index.html` (about 0.7 MB). It opens by double-click, needs no internet and no server, and works with mouse or touch.

## 2. Technology

| Item | Choice |
|---|---|
| 3D engine | Three.js r170, bundled into the page |
| Model | Built in code from named meshes (no external model file) |
| Scale markings | Drawn in code as textures, so arc and drum stay sharp when zoomed |
| Lighting | Studio environment reflections, one shadow-casting key light |
| Build | `node tools/build.mjs` produces `dist/index.html` |
| Renders | `node tools/render.mjs` produces the PNG files in `renders/` |
| Checks | `node tools/test.mjs` runs the interaction checks |

Units are 1 = 1 cm. The frame lies in the X-Y plane with the pivot at the origin. The mirror, shade and telescope side faces +Z; the handle is on -Z.

## 3. Mechanical model

| Property | Value in the model |
|---|---|
| Arc radius (to scale line) | 16.2 cm |
| Scale | -5 deg to 125 deg, numbered every 10 deg, tick every 1 deg |
| Arm travel used by the trainer | 0 deg to 120 deg |
| Arm rotation | Half the scale angle (120 deg of scale = 60 deg of arm), about the pivot |
| Rack | One tooth per degree of scale on the outer edge of the arc |
| Micrometer drum | 60 divisions, one turn = 1 deg of scale = 0.5 deg of arm |
| Index mirror | Stands on the index arm over the pivot axis, turns with the arm |
| Horizon mirror | Fixed to the frame, half silvered (frame side), half clear |
| Mirrors at 0 deg | Parallel (computed from the pivot, horizon mirror and telescope line) |
| Telescope | Fixed, axis on the dividing line of the horizon mirror |

**Coarse and fine movement work as on the real instrument.** Squeezing the clamp lifts the worm off the rack and the arm slides freely while the drum stays still. On release the worm drops into the nearest tooth, so the degrees change by whole teeth and the drum minutes are kept. Turning the drum moves the arm slowly and rolls over into the next degree after 60 minutes.

**Verified by test:** at a 90 deg reading the arm has turned 45.000 deg and the index mirror 45.000 deg. A big move from 10 deg 27.0' to about 47.8 deg locks at 47 deg 27.0'. Tap-to-select, exploded view and shade hinges respond correctly. No page errors.

## 4. Named components

Fixed: `frame`, `arc`, `horizonMirror`, `telescope`, `handle`.

### Named moving parts

| Name in model | Part | Motion | Pivot / axis |
|---|---|---|---|
| `indexArm` | Index arm | Swings 0 to 60 deg (0 to 120 deg on the scale) | Pivot at top of frame, axis square to the frame |
| `indexMirror` | Index mirror | Rides on the index arm, same rotation | Same pivot axis (the axis lies in the mirror face) |
| `clamp` (`clamp_lever_upper`, `clamp_lever_lower`) | Clamp / release levers | Squeeze together to free the arm | Pin at the foot of the index arm |
| `worm_carrier` | Worm carrier | Lifts the worm clear of the rack while the clamp is squeezed | Slides on the arm |
| `tangentScrew` | Tangent screw (worm) | Turns with the drum, drives the arm along the rack | Its own shaft, tangent to the arc |
| `drum` | Micrometer drum | Turns, 60 minutes per turn | Same shaft as the tangent screw |
| `indexShades` (`index_shade_1` to `_4`) | Index shades | Each swings in or out of the light path | Hinge pin parallel to the mirror-to-mirror light path |
| `horizonShades` (`horizon_shade_1` to `_3`) | Horizon shades | Each swings in or out of the line of sight | Hinge pin parallel to the telescope axis |

Each part is a named group; its sub-pieces are named too (for example `arc_scale`, `arc_rack_teeth`, `arm_index_mark`, `horizon_mirror_silvered_half`, `horizon_mirror_clear_half`, `telescope_objective_lens`).

## 5. Teaching features

- **Tap a part** on the model or in the list: it glows, a name tag appears, the camera moves in, and a three-line explanation shows (what it is, what it does, watch it move). Wording is written for a young beginner.
- **Learning colours and arrows:** moving parts are colour coded (arm orange, index mirror yellow, drum green, tangent screw teal, clamp red, shades purple and blue). Fixed parts keep their real finish. Arrows show the direction of each motion. Switching it off gives the realistic finish.
- **Big move / Fine move** sliders, each with a "Show me" demonstration.
- **Sextant reading** panel: arc degrees plus drum minutes.
- **Exploded view** and **See-through frame** (preparation for the cutaway mode).
- **Views:** Front, Rear, Side, 3/4, Reset. Rotate, pan and zoom by mouse or touch. Layout adapts to phones.

## 6. Deliverables

| Item | Location |
|---|---|
| Interactive prototype | `dist/index.html` |
| Source | `src/` (`sextant.js` model, `textures.js` scales, `parts.js` names and texts, `main.js` viewer) |
| Renders | `renders/01_front`, `02_rear`, `03_side`, `05_closeup_arc`, `06_closeup_drum`, `07_closeup_mirrors`, `08_closeup_telescope`, plus `04` learning view, `09` exploded, `10` see-through, `11`/`12` prototype screens |
| This report | `docs/SX1_Technical_Report.md` |

## 7. Known limits of SX-1

1. The mirrors show a studio reflection, not a true reflected scene. Real reflection belongs to SX-2.
2. The drum reads to 0.1'. No separate vernier scale is modelled beside the drum yet.
3. The drum is slightly smaller than on a real instrument (2.2 cm against about 3.5 cm) so that it clears the arc in a single plane. The markings are enlarged to compensate.
4. Readings below 0 deg ("off the arc") are engraved on the scale but the trainer stops at 0 deg. Needed later for index error.
5. Adjusting screws on both mirrors are modelled but do not turn yet. Needed later for the error-correction lessons.
6. Proportions follow a typical micrometer sextant, not one specific maker's drawing. A reference instrument or photos from the Captain can be matched in a later pass.

## 8. How SX-2 will connect optical rays and celestial object behaviour

SX-1 was built so that the optics can be added without changing the model.

1. **Ray path from existing anchors.** The model already holds the three things a ray needs: the index mirror plane (turning on the pivot), the horizon mirror plane (fixed) and the telescope axis. SX-2 will read their live positions each frame and draw the ray: body to index mirror, to horizon mirror, to telescope, plus the direct ray from the horizon through the clear half.
2. **Law of reflection, shown not calculated.** Because the index mirror turns with the arm at half the scale rate, the drawn ray will swing by twice the arm movement. This gives the visual proof of why the arc is numbered at double the arm angle.
3. **Celestial object and horizon.** A sky and sea environment is placed around the instrument with a sun or star at a set altitude. The body's reflected image rises or falls as the arm moves, and "touches" the horizon when the reading equals its altitude.
4. **Telescope view.** A second camera on the telescope axis renders the split field: horizon through the clear half, reflected body in the silvered half.
5. **Shades.** Each shade already swings into the correct light path, so in SX-2 it only needs to dim the ray and the telescope image that passes through it.
6. **Program hook.** The page exposes `window.SX1` (set reading, select part, shade in/out, direct access to the named parts), which SX-2 modules will use.

Navigation calculations (corrections, sight reduction) stay out of SX-2 and are left for a later stage.
