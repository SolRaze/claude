from images

a real object rebuilt as a model from photos, downloads and a few measurements

source ladder | take the highest rung that exists, per part
1. official CAD or drawing | `~/Reference/hardware/<item>/`, maker site
2. community 1:1 STEP measured on the real thing | MakerWorld, Printables, GrabCAD | `scripts/step2parts.py` splits it to one STL per solid
3. community mesh at a known scale | a 1:2 replica scaled x2 | `scripts/mw3mf.py` reads a Bambu 3mf one mesh per item
4. photos | two views at least, a known length in frame: a scale, a part from rungs 1 to 3, the SKADIS board through `Assets/cad/extract/skadis-measure.py`
5. caliper on the real object | beats every rung above for a dimension that sets a fit
search the job before the brand | replicas sold as covers, toys or 1:13 minis are not sources, say so and move down a rung

assembly
- one script places every part in one world frame and writes one STL per part, `assemble.py` is the pattern | never edit an STL, placements live in the script
- `parts.json`: per part source, licence, pose note, bounds | the ledger for what is measured and what is read off a photo
- mating features found on the mesh, not eyeballed | `scripts/pins.py` finds pin bosses and holes by a vote on face normals
- downloads kept with `SHA256SUMS` | BY-NC and exclusive meshes stay local, never in a repo

photos to numbers
- scale from the longest known length in the photo, never the shortest
- read only faces square to the camera | a slanted face is a guess, named
- two photos from different sides agree within 1 mm or the number is a guess
- every number read off a photo goes in the guesses list with its photo name

check
- render beside the photo at the same angle, `preview.md` look, one image | every difference fixed or listed
- compare two sources of one part when both exist
- README lists guesses and what is not modelled, current state only
