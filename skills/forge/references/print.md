print

numbers for FDM on Solder | 0.8 nozzle fitted, 0.4 when refitted | line widths read from the live presets
state: `preset` read from a profile | `published` a guide's figure | `guess` nobody's | only a coupon on this printer makes one proven, and only for its material, nozzle and layer

by nozzle
| | 0.4 | 0.8 | state |
|---|---|---|---|
| line width | 0.45 | 0.85 | preset |
| layer, first layer | 0.20, 0.24 | 0.30, 0.30 | preset, `Opaque` |
| least wall, two lines | 0.90 | 1.70 | preset |
| wall that takes force, three lines | 1.35 | 2.55 | published |
| skin in the layer plane, two layers | 0.40 | 0.60 | published |
| pin, least | 1.0 | 1.7 | published, two lines |
| text stroke, two lines | 0.9 | 1.7 | published |
other process: `grep -E 'line_width|layer_height|inherits' "<preset>.json"`, user presets `~/Library/Application Support/OrcaSlicer/user/default/process`, parents in `~/Projects/Code/upstream/orcaslicer-profiles`
thin walls are whole lines | 1.1 on a 0.4 nozzle is two lines and a gap
heights that mate are first layer + whole layers | `rugged.py` snaps `SPLIT` this way
a part drawn for 0.4 is rechecked before it prints on 0.8 | `check.py` both ways

shape
- model as it prints | Z up, largest flat face down | orientation stated in the docstring
- load and flex run along layers | springs, clips, snap arms bend in-plane, never across layers
- overhang 45 deg or steeper | flat bridge 5 mm, `rugged.py` holds 3 on the 0.8 until one is measured
- horizontal round hole to 10 mm | wider gets a teardrop or a turn
- hole starting over a cavity prints shut | roof the cavity at 45 deg up to the hole, or close it in three layers: two strips, a square, then the round
- no knife edges | a chamfer meeting a face under 45 deg is blunted to the wall minimum
- a round edge never runs tangent into the top face | meet it at about 30 deg, or chamfer
- plan corners rounded on wide flat parts | lifting starts at a sharp corner
- bed: contact under 100 mm2 or height over 4x the narrow side of the footprint wants a brim or another orientation
- bed edge that mates gets a 0.3 chamfer | first layer spreads 0.15 to 0.3 | the slice takes back 0.1, `elefant_foot_compensation`
- text raised on a vertical face, engraved on a horizontal one
- thinner or closer than the table is a named risk in `ISSUES.md`, never silent

fits | per side
- holes print 0.1 to 0.3 under on the diameter, presets compensate 0 | the model carries it
- mating parts printed apart: 0.3 start | under it unproven until a coupon prints
- print-in-place: 0.76 published | 0.40 in `build_pip.py`, 0.4 nozzle | tighter is a coupon first
- coupon is a ladder, 0.05 steps in XY, same material, nozzle and layer as the part | a ladder stepping in Z is cut by the layer, rungs slice alike
- the result goes into the constant's comment and `ISSUES.md` with material, nozzle, layer

joints
| Joint | Numbers | State |
|---|---|---|
| M3 through | 3.4 hole, head 6.4 | published |
| heat-set insert | pilot `dc`, length `m`, least wall round the pilot `material_thickness`, per brand in `bd_warehouse/data/heatset_nut_parameters.csv` | published |
| M3 x 5.7 insert | pilot 4.0, wall 1.6, boss 7.2 or wider, blind hole 1 mm deeper, straight, no chamfer | published |
| M3 plastic screw | pilot 2.6, boss 7.5, engagement 6, tip gap 0.8, 1.2 closed under it | published, 0.4 nozzle |
| screw to edge | hole diameter or twice the thickness, larger wins | published |
| lip or tongue | `rugged.py`: two lines thick, 4.2 deep, 0.3 clear | guess, coupon `rugged-corner-*` |
| stacking pin | 5.0, 0.15 per side, 0.6 lead-in | guess |

snap arm
deflection at the tip `y = 0.67 * strain * L**2 / h` | L length, h thickness at the root, rectangular arm, L over 10 h or the formula drifts
strain to start: 0.02 for PETG opened often | guess, published limits are for moulded plastic along the grain
root filleted half of h or more | lead-in 30 deg | return 45 deg to release, 90 to hold | stop behind the arm so it cannot be overbent
arm rests unloaded | a loaded one creeps, worse warm

seal, heat, weight
- PETG softens near 80 C, ABS near 100 C | beside a heater, motor or sun: material named by sol
- gasket groove needs its squeeze drawn in | printed TPU bead stands about 0.2 under its drawing
- simple solid blocks beat cored ones | infill is already the inside
