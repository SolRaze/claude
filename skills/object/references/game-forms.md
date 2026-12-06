game forms

game objects, 2000s to 2020s, as the base for form | load with `form.md` for every new object or redesign
media `~/Reference/games/forms` | `<year of the version shown>-<object>`, page and file of each in `sources.tsv` | real meshes `~/Reference/games/fromsoft/assets/picks/<kind>/*.stl`, 758 in 24 kinds, `index.html` is the sheet, every other extracted part `../index.html`
private reference | take structure, proportion, edge rule | never a game's logo, name, emblem or a traced outline in a part that leaves the house
marks: `said` by the makers, source at the end | `seen` read off the image | `measured` from its pixels or its mesh | open the image again before copying any of it 1:1

use | one base per object
1. verb from `form.md` first, then the row in bases whose structure does that job | sol's named game wins
2. open that image and one from another era that solves the same job | write three lines: masses, edge rule, where the detail sits
3. mapping before code: their slot = our function | slot with no function is dropped, never filled
4. boxes, then `preview.py mass` | fails as a plain silhouette, no detail yet
5. rebuild under print limits with the translation table | their texture detail is not geometry
6. base from `picks`: `ratios.py` on its mesh and on the own STL, side by side | a game mesh beats its image, measure it
7. show beside the reference, state each difference

eras | what the machine allowed shaped the form
| Years | What carried the look | Take | Leave |
|---|---|---|---|
| 2000 to 2005 | few polygons, detail painted on, outline does the work | few large planes, long straight breaks, stepped top line, one hole as the grip | painted vents and bolts |
| 2006 to 2013 | surface detail maps, heavy layers | shell over a dark core, ribs as bands, tools that show how they work | plate on plate with no seam reason, bulk for its own sake |
| 2014 to 2019 | real material light, soft bevels | calm large faces, one bevel family, facets round one focus | wear, scratches, emissive strips |
| 2020 to now | scanned and engineered detail | parts that look made: cast ribs, frame outside a shell, hinges that could turn | micro panel lines, decals, rails with nothing on them |
older is closer to a print | a 0.8 nozzle cannot hold 2020s surface, it holds 2001 planes exactly | start from the old outline, add the new era's reason for each seam

bases | pick by structure
| Base | Reference | Form, seen | Fits |
|---|---|---|---|
| plain block, one line | `2001-halo-ma5b` | two long masses offset, top line steps twice, nose tapers, grip is a closed loop, side almost empty | handheld, remote, long case |
| faceted hull | `2003-fzero-blue-falcon` `2010-reach-warthog` | few flat planes meeting at wide angles, wedge low at the front, everything else hangs off it | lid, shell, dock, vehicle-like stand |
| shell over core | `2007-portal-gun` | smooth closed shell split on one sweeping line, dark plain cylinder shows between the halves | part with a visible tube, motor, battery |
| open frame tool | `2023-dead-space-remake-cutter` `2004-hl2-gravity-gun` | C-shaped bracket carries the work, grip and power hang behind, ribs on the grip only | clamp, jig, bracket, sensor head |
| rib bands | `2008-dead-space-rig` | even curved bands over a dark body, band follows the limb, gap constant | vent wall, grip, heat path, flexible part |
| frame round a shell | `2023-starfield-cutter` `2024-helldivers-liberator` | plain coloured shell, dark ribbed frame takes the load and protects the corners | rugged case, carry handle, stackable box |
| shards round one eye | `2014-destiny-ghost` | equal facets with one even gap, all aim at the round centre | knob, lamp, speaker, lens cover |
| one slab, one groove | `2019-control-service-weapon` | blocky upper, smooth grip, two thin breaks across, nothing else | desk object, switch box, quiet tool |
| tank on a tool | `2015-splatoon-splattershot` | one swollen volume held by a band, small hard parts under it, scale exaggerated | dispenser, reservoir, toy-like control |
| box on joints | `2017-nier-pod` `2014-titanfall-atlas` | plain chamfered box or panels, all complexity inside the joints | arm, stand, articulated mount |
| thin legs, small body | `2004-hl2-strider` `2007-tf2-sentry` | mass high, legs meet the ground at points | tripod, lamp, with a wider foot |
| curved biological machine | `2001-metal-gear-ray` `2004-metroid-prime2-gunship` `2003-zoe2-jehuty` | volumes swell and pinch like muscle, seams run along the limb, never across | organic case, knuckle, hand parts |
| slab with a carried motif | `2017-botw-sheikah-slate` | plain slab, one side open as a handle, inlay in one depth round one centre | handheld screen, tablet frame |
| gothic frame | `picks/lantern` `picks/pillar` `picks/railing` `picks/arch-door` | base, plain shaft, head; openings between members carry the ornament, posts run unbroken | lamp, cage, vent, stand |
| stepped stone | `picks/coffin` `picks/grave` | stack of fewer, wider steps toward the ground, long plain faces | weight, plinth, box |
| cage | `picks/cage` `picks/lantern` | even bars tied by bands, solid foot, closed cap | vent, lamp, guard, speaker cover |

measured from the extracted meshes | `scripts/ratios.py`, clean hand-picked parts only, ids are file name endings in `picks/<kind>`
| Family | Ids | Numbers |
|---|---|---|
| column | `pillar` 100039 110039 010103 010105 006090 | height 2.5 to 4 times the widest part, foot 1.3 to 2 and head 1.5 to 2.1 times the shaft, each 5 to 25% of the height, shaft straight |
| openwork column | `pillar` 000403 000860 000861 | 16 to 28% see-through, corner posts unbroken, foot left solid |
| gravestone | `grave` 000207 009709 o210202 000320 | height 1.6 to 2.1 widths, foot 1.2 to 1.4 times the slab, 7 to 29% of the height, face flat |
| plinth | `coffin` 300152 000051 009148 | height 0.4 to 0.7 widths, outline fills 0.91 to 0.95 of its hull |
| lantern | `lantern` o001510 o319010 o502007 o399111 | height 1.5 to 2.8 widths, 22 to 33% see-through, roof steps in and ends in one ring or point |
| cage | `cage` 003200_1, `lantern` 003201 008322 o312000 | height about 2 widths, 36 to 52% see-through, bar 0.6 to 0.85 of the gap, bar 6 to 8% of the width, bands tie the bars at even heights |
| gate | `cage` o5140 o8540 o390302 o390303 o310300 | 44 to 62% see-through, bar 0.3 to 0.6 of the gap, frame thicker than the bars |
| baluster row | `railing` 000183 109010 000233 000485 | post 0.4 to 0.7 of the gap, rail above and below |
| spike | `fang-horn` o459000_0 | 7.5 lengths to the base width, straight cone, radius falls evenly, tip 14% of the base |
| spine row | `fang-horn` m32_00_00_00_000134 | 9 even teeth, pitch 0.1 of the length, tooth 0.13 of the body radius |
| segmented body | `centipede` c5202 000110 000114 001505 m5080B0A14, `ribcage` 006400 | 8 to 15 segments, pitch 0.06 to 0.12 of the length, groove 0.15 to 0.32 of the radius, pitch even or closing up 10 to 20% toward the ends |
| rib arch | `ribcage` 005029 007514 000820 | span 2 to 2.6 times the rise, rib 0.2 to 0.35 of the outline's hull |
| dead tree | `thorns` m4000B2A10 to m4013B2A10, o314001 | trunk narrowest in the lower third, root flare 2 to 3 times it, crown widest at 50 to 80% of the height, outline fills 0.24 to 0.41 |
| candlestick | `candle` o320010_0 o320011_0 o320011_1 | height 2.3 to 4.2 widths, foot the widest, stem 0.3 to 0.6 of it, 3 or 4 knops at uneven heights, outline fills 0.46 to 0.48 |
| standing candelabra | `candle` o220502_0 o240550 o381006 o359106_1 | height 2 to 3.6 widths, stem 0.04 to 0.12 of the widest, the width sits in the feet or the arms at 60 to 90% of the height, never both, outline fills 0.17 to 0.32 |
| pedestal table | `candle` o304889_0 o512017_1 | height about 2 widths, top the widest, stem 0.1 to 0.25 of it, outline fills 0.30 |
| crown | `crown` o240552 | height 0.8 of the width, band within 13% of one width, points the top 20%, outline fills 0.60 |
| robed statue | `statue` m34_00_00_00_007038, m34_01_00_00_109311, m37_00_00_00_006505, o7700 | height 2.2 to 3.8 widths, plinth the widest, body 0.5 to 0.75 of it, outline fills 0.60 to 0.71, 39 to 61% of crease length under 30 deg |
| groin vault bay | `vault` m30_00_00_00_100044, m30_01_00_00_110040 112740 309040 | span 1.4 to 2.6 times the rise, outline fills 0.34 to 0.59, 42 to 59% of crease length sharper than 60 deg, all on the ribs |
| quadruped | `bloodborne/chars` c1000 c1160 c1240 c1270 | length 1.8 to 2.4 heights, outline fills 0.45 to 0.81, 68 to 86% of crease length under 30 deg, 0 to 6% sharper than 60 |
organic: `--axis` mode, numbers along the longest axis whatever the pose
cage bars are read through the whole body, near and far bars together | one side alone is more open

what they teach
- own parts fail here: `magpack` and `macropad` fill 1.00 of their hull, width never changes, 95 to 98% of crease length is square
- columns, plinths and gravestones: 30 to 60 deg creases carry 11 to 78% of the length, mostly a third or more | a slope between two masses, not a chamfer on every edge
- one wider foot or head is enough to leave the box | outline still fills 0.6 to 0.95 of its hull
- vents: bar about half the gap reads as a grille, measured on gates | at 0.8 nozzle bar 1.7, gap 2.8 to 3.4, guess until printed
- organic is rhythm, not noise: segments repeat at one pitch, closing up toward an end at most, groove a fifth of the radius
- a spike tapers straight, radius falls evenly to the tip, no hollow flank | one measured, the rest of `fang-horn` is mixed | tip blunted to the wall minimum anyway
- thorns and trees spend 30 to 39% of crease length sharper than 100 deg, columns 0 to 5% | print blunts it, so the outline carries the spike, not the edge
- thin stems: candelabra and tables carry their width at one end only, the stem a tenth of it | a printed stem that thin needs the wall minimum and a foot heavy enough to stand
- statues and beasts keep most crease length under 30 deg, vault ribs half over 60 | soft reads as body, sharp as built
- numbers are a compass | a fit, a wall or a bought part wins

rules that hold across them
- outline first: each object known from its filled shape alone, then interior lines | said, the 2007 class shooter checked its figures this way
- interior lines repeat the outline's own directions | said, same source
- big, medium, small: one large form, a few chunks on it, small detail last | said, TennoGen guide
- about 2 to 1 between neighbouring forms, nothing split in half, spacing not all equal | said, same guide | a functional pitch stays even
- detail grouped at joins and the point of use, other faces left open | said, same guide
- repetition suggested by a few, not filled in | said, 2007 class shooter
- full forms with a sharp crease between read better than flat or hollow ones | said, TennoGen guide | in matte black this is the only contrast a part has
- fewer, larger interlocking shapes read as better made than many bolted bits | said, 2009 racing ship diary | gaps and grooves make a bulky part lighter at the same size
- ribs earn their light: ribbing was there to catch shadow and to tie the suit to the ship | said, 2008 horror suit | here a rib also stiffens, vents or grips
- core first, then the parts that attach to it | said, 1997 mech series | family parts share the core's joint and planes
- a physical model settles a machine's form | said, 1998 stealth game mech | a 1:3 print of the boxes does this
- the side used most gets the most care, often the back | said, TennoGen guide
- filled share of the outline's convex hull, measured: handheld and vehicle 0.70 to 0.94, limbed machine 0.41 to 0.70, spindly 0.12 | the view is not always square on, a compass, not a target | an object for the hand under 0.7 is probably spiky

translation | theirs to a print
| Theirs | Print |
|---|---|
| panel line | real joint, or a groove two lines wide and two layers deep, placed on a plane break, none on a face with no joint near |
| soft bevel on every edge | one chamfer family, 45 deg, ranked as in `form.md` |
| facet | flat plane, 15 deg or more from its neighbour so the edge catches light on matte, 45 deg or steeper from the bed |
| cast rib pattern | ribs three lines wide on the loaded face, pockets between, run where force runs |
| hose, cable | the real cable, in a channel with its bend radius, never a modelled one |
| emissive strip | real LED behind a thin wall or slot; no LED, no strip |
| two colours | two parts, or one colour and a depth step, paint is not assumed |
| wear, dirt, decals | nothing |
| spike, blade tip | blunted to the wall minimum, radius where a hand reaches |
| thin legs | 4 to 1 height to foot at most, tip moment stated |
line widths and layers per nozzle: `print.md` | the 15 deg facet, two-layer groove and 4 to 1 foot are starting guesses until one prints

mixing
one base for the masses, at most one second reference for the edge rule or the joint | three references is a collage
gothic or bone goes with: gothic frame, rib bands, curved biological machine | clean goes with: one slab, shell over core, plain block

fails on sight
- recognised as the prop before its own use is clear, unless sol asked for the prop
- greebles: detail that survives its own removal
- 2020s density on a 2001 outline, prints as noise
- chunky without load, armour on a thing nobody drops

sources | read
https://www.advances.realtimerendering.com/s2007/Mitchell-IllustrativeRenderingInTF2(Siggraph07%20Course%20Notes).pdf
https://www.warframe.com/en/steamworkshop/basic-art-guide
https://blog.playstation.com/2009/07/03/wipeout-fury-developer-diary-ship-design-ethos/
https://80.lv/articles/the-technological-reason-behind-the-ribbed-suit-design-in-dead-space
search summary only, page not read: https://www.pcgamer.com/fromsoftware-still-has-at-least-one-secret-up-its-sleeve-for-armored-core-6-the-mecha-designers | 1998 mech model, https://www.pcgamer.com/games/action/resurfaced-metal-gear-solid-interview-shows-how-kojima-made-yoji-shinkawas-designs-the-games-beating-heart-hell-yeah-a-cyborg-ninja

gaps
meshes not read yet: `ds1r` and `ds3` `chars`, Elden Ring helms (only `.blend` in `eldenring/helms`, export first) | not usable as posed: `wing` dragons, cloaked and T-posed `chars`, spread-leg orb bodies, arms or legs set the outline | branching is seen, not measured: no branch angle or branch-to-parent width yet | kinds are mixed folders, look at the sheet before trusting a median
eras table is a reading of the images, no maker said it | no good image yet of a 2000s armored core, a Covenant or Combine prop, a 2020s mech in plain view | `2023-ac6-nightfall` is a menu screenshot
new image: same name form, one row in `sources.tsv`, then a row above only if its structure is new
