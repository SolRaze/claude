---
name: object
description: Design, model, check, preview and slice printable parts, one skill from brief to sliced project. build123d source in ~/Projects/Assets/cad - new part, edit, variant, fit or clearance change, enclosure, bracket, mount, case, hinge, clip, thread, snap fit, STEP + STL export, coupon. Form and product design of physical objects in sol's taste, based on game objects and props from the 2000s to the 2020s. Preview images of any 3D model, part, STL or blend in the house style - all black on black, lit edges, pale outline - in any project. OrcaSlicer .3mf projects for Solder from own or downloaded models - plates, scale, orientation, supports, clear and hollow settings, print-in-place. Use before writing parts/*.py, rendering any 3D model, or building any Orca project.
---

object

brief | form | source | check | look | coupon | slice | record
source is the model | build123d Python | one file per part | STEP + STL out | no mesh edited by hand
this file holds the workflow + every shared rule | references hold detail | load only what the step needs

references
| Task | Load |
|---|---|
| new object, redesign, anything seen or held | `references/form.md` + `references/game-forms.md` |
| a scene or view composed onto a flat face: phone back, lid, plate | `references/compose.md` + `references/preview.md` |
| walls, joints, inserts, snaps, threads, text, print-in-place | `references/print.md` |
| any image of a 3D model | `references/preview.md` |
| a real object rebuilt from photos, downloaded meshes or STEPs | `references/from-images.md` |
| Orca project, plates, presets, downloaded model | `references/slice.md` |
| editing `pack3mf.py` or `build_pip.py`, checking a project load | `references/orca-internals.md` |
| frames, selectors, kernel depth, joints, drawings | upstream table below |
a fit change or a coupon needs `print.md` only | `form.md` never restyles an existing part unasked

where
repo `~/Projects/Assets/cad` | git, no remote | `README.md` parts table, layout, conventions | `ISSUES.md` unmeasured refs, unproven fits | pipeline map `~/Projects/Assets/README.md`
python `.venv/bin/python` | `./build` re-execs into it | OCP is a binary extension, the venv has to be the interpreter
`/usr/bin/python3` stops on the Xcode license prompt | never use it, never accept the license
dimensions `~/Reference/hardware/<item>/*.json` | parts read the JSON, never the PDF | its `unmeasured` key holds every guess
printer Solder | bed 235 x 235 x 200 | 0.8 nozzle fitted | state and limits in the printer's own notes, read them before trusting the nozzle here
another printer only when sol names it | Flux: its own bed and nozzle, `~/Projects/Devices/flux`

workflow
1. brief | what it does in one verb | what it touches | where it lives | what must survive later changes | from the prompt and the parts on disk, ask only what changes the result
2. dimensions | caliper, reference JSON, or `extract/` for a drawing PDF or pegboard photo: `pdf-text.py` `pdf-geometry.py` `pdf-crop` `phone-body.py` `skadis-measure.py` | every guess named in the file and in `ISSUES.md`
3. form | new object only | `references/form.md`, one base from `references/game-forms.md` | envelope boxes first, `preview.py mass` on them, `scripts/ratios.py` on them and on the reference mesh, `handheld.py` is the pattern | preview before detail
4. source `parts/<name>.py` | docstring: what it is, how it prints, the frame | constants at the top | sets module-level `part`, nothing else | no export, no show, no file I/O past reading a reference JSON
5. `./build --check <name>` | asserts valid, manifold, volume > 0, one solid | prints bounding box + volume, read both against what the part should be
6. `./build <name>` | `out/<name>.step` + `out/<name>.stl` | `out/` generated, gitignored, overwritten | every new shape kept in `~/Projects/Assets/models/<name>/<date>-<hash>/` with its `.py`, `latest` links the newest, `index.tsv` logs dims and git HEAD | an older revision: take it from there, never rebuild from history
7. `.venv/bin/python -I ${CLAUDE_SKILL_DIR}/scripts/check.py out/<name>.stl` | bed contact, overhang, thinnest wall | `--nozzle 0.4` when that is the target | reads the STL as it stands: a part the packer turns needs turning first | every LOOK is fixed, explained or named in `ISSUES.md`
8. look | `references/preview.md`, `review` mode | open the image, underside included | every render is archived, check the archive `index.tsv` before rendering again
9. coupon before part | `fit-gauge` gives the printer's scale error | a corner or slice of the real part proves a fit in minutes | patterns `case-17e-corner`, `rugged-corner-base`, the `CLIP` knob
10. slice | `references/slice.md`
11. record | README parts row: part, for, state | new guess or unproven fit into `ISSUES.md` | a printed result replaces `not printed` with material, nozzle, layer

how sol works
- do exactly what was named | no bonus feature, no adjacent redesign
- current version shown first as the baseline | variants after, judged against it | real alternates, not near-identical ones | sol names the winner
- a winner fixes that idea, not the next round | every new round opens with one frame that is not the winner
- keep the current part | a variant is a knob, a new print setting is a new `.3mf`, neither overwrites
- rejected element never returns | read `ISSUES.md` and the part's docstring before reintroducing one
- measure or use the reference | guessed geometry and near 1:1 get rejected
- parts on hand before parts to buy | bought parts sized from drawing or caliper, never from memory

source rules
- constants carry the reason in a trailing comment | no magic numbers in the body
- one dimension chain | outside, wall, clearance, component, mating plane all derived | both halves of a joint read the same constant
- thin spots asserted by name, `rugged.py` `MIN_WALL` table is the pattern | an assert outlives a look
- clearance, not nominal | `M3_CLEAR = 3.4` | `BOSS_DIA = 23.0` for a 22 mm boss
- fit numbers in use: `grep -rnE '^[A-Z_]*(_FIT|CLEAR|CLR|PUSH|SLACK)[A-Z_]* *=' parts knuckle pencil`, then each one's state in `ISSUES.md` | reuse a proven one before inventing
- fasteners, threads, bearings: `bd_warehouse` is in the venv
- variants are knobs in the base file, set by thin `<base>-<variant>.py` files | asserts reject clashing sets | `case-17e.py` is the pattern
- plate orientation lives in the packer, not in the part file
- a mesh under CC BY-NC or of unknown source never enters a repo and is never published | parts cut from one stay local

assembly | more than one part, or a bought part inside
- insertion path, not only the final pose | a part that fits closed may have no way in
- every screw: which side the driver comes from, at which step, still reachable after the next part
- located first, then clamped | a lip, tongue or pin places it, screws only hold it
- bought part gets its use envelope: plug overmold, cable bend, fingers, connector travel
- moving parts: clearance over the whole travel, not only at rest | step the pose, `a.distance_to(b)` at each, 0 is contact or overlap, then `&` volume tells which | a stop has to exist as geometry
- serviceable by default: screws into inserts, no glue, unless sol asks

kernel traps | build123d on OCCT
- `is_valid` passes a Boolean that kept the wrong region | on lofted or spline solids hold the result to its bounding box and volume
- a Boolean that removes everything returns an empty `Compound`, `&` of two solids returns None | test `.solids()` before placing or labelling
- `fillet(edges, r)` rounds the solid the edges came from | edges picked before a cut return the solid without the cut, no error | pick them from the last result
- cutter runs past both faces | a face flush or tangent to the body leaves slivers
- `align=None` keeps the raw datum | cylinder based at Z=0, box at a corner
- `.located()` replaces the location | `.moved()` and `Location * shape` compose it
- `Polygon` points clockwise seen from +Z face -Z and `extrude` runs down | list them anticlockwise or give `dir`
- 3D fillet on a tangent chain can fail or crash | bevel in the profile instead
- a smooth loft goes where no section says | space sections evenly or `ruled=True` | measure clearance from the solid, never from the sections

upstream reading | `~/Projects/Code/upstream/text-to-cad/skills/cad/references/`
its `cad` server, viewer and `cad model dfm` are not installed here | take the rules, not the commands
refresh `git -C ~/Projects/Code/upstream/text-to-cad pull --ff-only`
| Task | File |
|---|---|
| selectors, placement and frame pitfalls, kernel pitfalls | `build123d-modeling.md` |
| FDM design numbers, what a print check reads | `manufacturing-printing.md` |
| placing parts against each other, mating datums | `positioning.md` |
| measuring, clearance and contact checks | `inspection-and-validation.md` |
| 2D profiles, flat patterns, DXF | `2d-profiles-and-dxf.md` |
| joints, stops, swept poses | `kinematics.md` |
first draft from a description plus dimensions: `~/Projects/Code/upstream/amagine3d`

blender | mesh measure and print checks
`blender -b -P <script>` runs the cad profile headless, full traceback | `print3d_toolbox` walls, overhangs, manifold
never the bare `Contents/MacOS/Blender` binary without `--factory-startup` | profile wiring in the blender profile notes

report
at most 5 lines | what was made, size, what checks said, what is guessed, the next print | a check not run is `not checked`, never passed
