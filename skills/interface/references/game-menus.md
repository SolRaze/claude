game menus

console system menus, game menus, box + disc art, 2000s to 2020s | load when a brief names one, or a Play surface has no named look yet
media not included | file names below (`menu.mp4`, `jp-*`, `*-sheet.jpg`, `crops`) name the captures the notes were read from, record your own
private reference | evoke, never copy | no game or console art, font, sound or logo ships
PS2 memory card look has its own file: ps2-memcard.md | boot blocks + 448 line picture: ps2-boot.md

version | the creator's own language first
- Japanese-made console or game: read the Japanese version first, `jp-*` files | line breaks, type weight, vertical text and empty space were set for it | other versions show what translation changed
- western-made, Wipeout, Xbox, Halo, SSX: the original is English, `jp-*` there is the translation
- product text stays in the product's language | take spacing, weight and placement from the Japanese screen, never kana as decoration

use | one look per surface
1. pick by structure first, skin second: what does the product hold, how many levels, what is the one object on screen
2. open `*-sheet.jpg` to find the second, pull that frame from the mp4 at full size: `ffmpeg -ss <s> -i menu.mp4 -frames:v 1 f.png` | sheets are for finding, never for rules
3. crop each text role and state at 4x | three looks are already cropped, see measured looks | rows below with rgb were sampled from full-size frames, rows without were read off sheets and stills: structure only, crop before building
4. write the mapping before code: reference slot = product thing | slot with no product thing is dropped, never filled
5. build in own code, render beside the frame, fix or state each difference
6. taste.md translation table still applies | the look never removes a label, a way back or a contrast floor

worked example | browser for printable phone cases in the PS2 memory card look
- card icons = phone models | save detail = model, case, size | Copy + Delete slot = Edit + Print | Delete confirm flow = Print confirm | ghost icons = models with no finished case
- object is the interface: real part spins large, text stays at the edges
- text in real DOM for layout and hit areas, drawn on canvas at the console's line count | `ink.ts`
- background and 3D key light share one angle | `sky.ts`
- sounds synthesised to the measured length, pitch and envelope, no samples | `sound.ts`
- every colour in one theme file, same slots refilled for another brand | `themes/loud.json`

consoles
| System | Structure | Field | Pick | Other rows | Prompts |
|---|---|---|---|---|---|
| Dreamcast | 4 objects 2x2, one pill label each | sky to deep sea `16 150 195` to `17 103 154`, reflection under the objects | object animates in place | own pill hue per item | back is an icon on screen, no bar |
| PS2 main | 2 words beside a turning ring of lights | near black `2 3 8` | text only, `87 221 252` | grey `84 83 83` | glyph + word, left confirm, far right extra |
| PS2 settings | object ring left, title, name, value stacked | violet `80 64 127`, dark at centre | cyan name `66 190 231`, white value, yellow title | unpicked objects pale glass, picked one blue | same bar, clock on the top line |
| GameCube | glass cube, one choice per face, stick tilts to it | black | cube turns, face opens | white bold on each edge | glyph in a soft colour glow, dots, word |
| GameCube settings | one giant value made of square tiles | black, faint grid fading at the edges | full amber `226 170 16` | same hue dimmed `148 87 8` | same |
| GameCube card | icon grid left, name bar under it | black, grid | tile lifts into a pale glass block | flat tiles | same |
| Xbox | orb with a pod per item, panels hang off it by cables | dark green `14 52 2`, cell lines | lime plate `118 140 2` with dark text | dark plate, green text `137 177 78` | B left, A right, each on a wire from the panel |
| Xbox 360 blades | full-height curved panels side by side, names on the edges stay in view | one hue per blade: orange, green, blue, violet `185 120 255` | white sheen across the row, text stays black | hairline between rows | four glyphs in the pad's diamond, dead ones grey |
| Wii | 4x3 grid of channels, pointer | pale grey | pale blue outline | empty slots drawn too | two round buttons in a curved shelf |
| XMB, PSP + PS3 | categories across, items down, one crossing point | one hue per month, brightness by hour, slow wave | larger, full white, label appears | dimmed icons, no labels | few, options slide in from the right |
| Wii U | icon grid over a white page | near white | cyan frame, name bubble above | none | row of round system icons |
| Vita | loose bubbles on pages | blue, per page wallpaper | tap opens a card, peel the corner to close | same size | none, touch |
| Switch | one row of large squares, round system icons under it | flat `235` grey or dark | cyan frame, name in cyan above | same size | one line, bottom right |
| PS5 | small icon row on top, the picked game owns the whole screen | that game's art | icon grows, art, logo and Play follow | small icons | none on home |

games | structure worth taking
| Title | Take |
|---|---|
| Persona 5 | each word cut from different letters on a black plate, list follows the hand behind it, one pick shape in red and black, transitions are the character moving | black, white, one red `85 5 0` to bright |
| Metaphor | words set large at their own angle and size in one serif, pick = paint stroke in that item's own hue, the hue then tints the next screen, letters scatter on exit |
| Persona 3 FES | one hue field `107 177 250`, rows in a darker tone of it, pick = near black `1 29 44` full bar with white text, title turned 90 degrees at the edge |
| Nier Automata | paper field `227 222 186`, everything in one brown, pick = same two colours swapped `85 81 69`, small side marker, one help line at the bottom |
| Wipeout HD | black, one red, grey tabs `108 100 100`, small technical label above each block, big lowercase event name as a logo, hexagon grid for progress |
| Halo 2 | list centred under the logo, pick = brighter text on a thin soft bar, panels with one cut corner, scene moves slowly behind |
| SSX 3 | menu is a device in the world: weather, time and radio at the edge | options as ticks |
| Silent Hill 3 | item large on black, name and one sentence under it, sections as underlined words around the edge |
| Metroid Prime | frame of the visor holds every screen, sections left, options right, living scene inside | file row turns into its own choices on the same line | map = wireframe rooms, visited orange, the rest blue, legend left, controls in one box |
| Ico | no menu frame: two or three words on the scene, the save is a bench the pair sits on | save card = white half for the message, black half for slot, stage, time |
| Shadow of the Colossus | pause is the paper map itself, two small words in its corner | options on one near black page, two columns, small triangle for the row, white for the set value, grey for the rest |
| Zone of the Enders 2 | black page cut by a few thin green lines, one line slides to the picked row | choices right aligned, small, explanation bottom left between two lines | lines move to build the next page |
| Rez | one orange line under an outline logo, small lowercase list under it, pick green and blinking | one hue per area square, stats as thin bars, the camera flies into the picked square |
| Jet Set Radio | picking a character moves the camera around one real room, name and own tag in the middle, neighbours each side | graffiti editor: canvas on top, one yellow tool tray under it, orange tray when painting, blue line names the tool |
| Jet Set Radio Future | flat orange and teal pages, icon row with one sentence under it | graffiti is picked on a wall in the world, piece shown large above and in place on the wall |
| Dead Space | panels are light thrown from the suit into the room, the game goes on behind | opens as a hexagon of scan lines | bench = weapon as a circuit, one node spent per point, gain written before the confirm |
| Bloodborne | dark stone panels, thin borders, icon strip of categories, help line then prompts | list, numbers, body = three fixed columns | changed numbers turn red or blue in place | confirm = black band over the dimmed page, gold streak behind the pick | title streak in console.md |
| Control | white block for the pick, small sans, documents shown as real paper pages |
| Death Stranding | thin cut panels around the 3D body, the load shows on the body and as a list grouped by where it hangs | English title large, Japanese small beside it | cyan bar for the pick, its help line opens inside the bar | hold to confirm = ring closing around the button | results count in row by row |
| Hades | one ornate frame per menu tied to its owner, plain rows inside it |
| Destiny 2 | free cursor, tabs on top, big title split `ARMOR / HUNTER`, details only in the tooltip |
| Splatoon 2 | tilted tabs, ink blots, one loud hue per section, thick round type |
| Persona 3 Reload | cyan, blue and white only, menu words in one heavy slant stacked over a figure under water, the picked word large behind its own screen |
| Persona 4 | flat yellow, vertical stripes of orange, green and pink as the only ornament, pick = black band across the page |
| Catherine | menu lives on the character's phone, pink pick bar on black and white print art, title page is one pink field |
| killer7 | pause page split in torn grey and red shapes, one per section, serif labels, no boxes |
| Metal Gear Solid 2 | questions as plain lines on black, unread ones nearly unlit, frame of thin green lines, radio = two faces and one meter |
| Gran Turismo 4 | home is a map of places, small icon and name each | races are photo strips |
| Viewtiful Joe | comic title, whole field changes hue on each step |
| Okami | paper, ink and one red sun, options hang as painted boards |
| Wind Waker | file page is cut paper and wood pieces, green plate for the pick, kana grid for the name |
| Mirror's Edge | white city, thin red lines across it, the picked line widens into the menu column |
| Def Jam Fight for NY | making a character = a police file filled in by hand, yellow marker shows the pick |

what holds across them
- one selection treatment per system, one channel loud: text colour, plate, frame or size | never two at once
- unpicked rows stay in the pick's own family, dimmed | grey only on black or white fields
- the field is one hue or one image | hue marks the place (blades, Metaphor), not decoration
- prompts on one fixed line, glyph before or after the word on every screen, dead ones dimmed or gone
- a single object or figure carries identity | type and panels stay plain unless the type is the figure
- empty slots are drawn when the count is fixed, hidden when it is not

the system remembers | clock, history, hidden boots
| System | What it keeps | How it shows |
|---|---|---|
| PS2 | `history` on the card, 21 titles, launch count, last date | boot towers, one per title, taller with launches, no card = empty grid, least used then oldest evicted |
| PS3 XMB | clock only | field hue follows the month, shifts near the 15th and 24th, brightness follows the hour, brightest ~10:00, darkest ~2:00, date and time top right |
| PSP | clock only | field hue follows the month |
| Wii | play time per title per day | Message Board writes one log entry a day, time per game, totals kept, cannot be cleared |
| Switch | play time per title | profile line "Played for X hours or more", exact hour to 5 h, then 5 h steps, under 1 h "a little while" |
| DS | birthday, favourite colour, calendar | menu tinted in the profile colour, calendar on the top screen |
| GameCube | none | hold Z at power on: squeaky boot sound, Z on four pads: a third sound |
- history drawn as a place, never a table: towers, a log page, one sentence
- coarse on purpose: steps and words ("or more", "a little while") instead of exact numbers
- empty state is the first impression: empty grid, blank board, it fills by use alone
- clock drives the field slowly, never a visible timer | month and hour as hue and light
- hidden boot variant by held input: one secret per product, harmless, findable

motion | measured: run of frames that change more than the idle scene, 30 or 60 fps captures
| System | Pick moves | Screen changes |
|---|---|---|
| Wii U | 83 to 100 ms | 320 to 370 ms |
| PS5 | 130 ms | 320 to 370 ms, whole art swap 530 ms |
| GameCube | 75 ms | 350 to 370 ms, into a face 620 to 830 ms |
| PS2 | 83 ms | 500 ms cross fade, into a card 1470 ms |
| Xbox 360 blades | 230 ms | 500 to 570 ms per blade |
| Vita | 100 ms | page 480 ms, app open 1000 ms+ |
| Xbox | 180 ms | 1030 ms camera move, every level |
| Metaphor | 130 to 150 ms | 480 to 770 ms |
- pick under 150 ms in most of them | travel carries the style, the pick never waits for it
- products used daily: keep the pick time, cut the screen change to SKILL.md Motion numbers | full length only for a first open
- console times are for a pad on a TV | reduced motion: cross fade or cut
- Persona 5 clip is emulated: use for shapes and order, not timing

measured looks | read from 4x crops | rgb as captured

GameCube | `gamecube/crops` | source `jp-menu` 958x720, card screens from `menu` 1620x1080
| Role | Fill | Detail |
|---|---|---|
| field | black | grid lines `83 83 83` at the centre, gone before the screen edge, about 23 px pitch at 720 lines |
| cube face | `65 81 81` to `24 41 58`, green top, blue bottom | glass, wide bevel with thin blue, violet and white lines, corners rounded |
| cube label | white, heavy sans | lies on the face and tilts with it, side labels set vertical in Japanese, rotated in English |
| help line | white, regular weight | one line at the top, centred |
| row name | green `138 187 153`, calendar `228 237 115` | small, above its value, never dims |
| value, row picked | `124 218 51`, calendar `227 187 11` | built of square tiles with dark gaps, tiles have depth, the word rocks slowly left and right |
| value, row not picked | `43 116 11`, calendar `154 90 2` | same tiles, flat, no depth |
| value being changed | `179 252 2`, digit `243 250 2` | larger, faces front, arrows of the same tiles both sides, changing digit breaks into tiles |
| press start | `250 131 158` | same tiles |
| prompts | white glyph + three dots + white word | letter glyph sits in a soft glow, B `74 0 19`, A `3 73 52`, no button ring |
| save tile | blue glass around the icon | empty slot `0 36 115` smaller and flat, picked tile pale ice, bigger, tilted |
| save bar | `0 5 139` top to `51 9 91` bottom | 1 px pale border, banner left, name over block count in a thin box |
- one hue per room: green settings, amber calendar, blue card, pink or violet game | three steps of it carry rest, row, edit
- value is the biggest thing on the screen, its name the smallest

Xbox 360 blades | `xbox-360/crops` | source `blades` 1920x1080, `jp-blades` is the translated dashboard
| Role | Fill | Detail |
|---|---|---|
| page | violet `142 91 227`, blue `37 156 255`, green `59 203 41`, orange `255 196 51` | soft large swirl in the same hue, header and foot bands darker, violet header `138 82 209` |
| page sides | curve inward, dark line then white rim | the page reads as a bent sheet |
| tabs | white to grey `210 213 210`, dark gap between | vertical lower case name, the open page's tab takes the page hue, others grey |
| title | white on the header band | regular weight, thin dark shadow |
| row | dark text, pale icon in the page hue | 1 px darker rule between rows, no box |
| row picked | light sheen `194 137 255` fading to both ends | text colour and size do not change, the list edge line breaks around it |
| profile card | near white tint of the page hue, rounded, thin line | name strip greyer, numbers right aligned |
| text right | dark, regular | explains the picked row, changes with it |
| disc tray | full-width pill, circle at its left end | outline only, sheen when picked |
| prompts | white word beside its button | X and Y left, B and A right, placed as on the pad, unused buttons shrink to a pale letter disc |
- hue says where you are, light says what is picked | nothing else changes

Wipeout HD | `games/wipeout-hd/crops` | source `menu` 1280x720
| Role | Fill | Detail |
|---|---|---|
| field | black | one slow red and yellow light streak behind, never under small text for long |
| block label | grey, tiny capitals, small square before it | names every block: SCREEN TITLE, STATISTICS |
| screen title | `160 157 157`, heavy wide capitals | half-cut arrow block before it, 2 px rule under it the full width |
| tab | `101 100 101`, light border, top right corner stepped down | white heavy capitals set at the top left |
| tab picked | `116 2 14`, wider than the rest | same white text, short white bar under it blinks |
| event panel | `74 0 0` flat, one cut corner, notched side | hazard stripe `255 0 1` on one edge only |
| event name | white, lower case, tight, the largest type | the only lower case on the screen |
| field pair | grey name above, white value below | small arrow before the name, corner marks around the icon instead of a box |
| hexagon map | empty black with thin line, open grey, done gold, locked white padlock | picked gets a white outline |
| stat bar | `99 99 99` in the tab shape | difference to the last ship in `178 3 26`, number above its end |
| result row, own | `169 6 18` full bar, white text | other rows `98 107 110` text, no bar |
| prompts | grey line icons and capitals | bottom left under a full-width rule |
- corner marks replace boxes, rules replace panels | red only for the pick, the event and the change
- title letters fade in and out in scattered order, about half a second, label and rule stay put | keep it to the title in a daily product

box + disc art | scans under `games/*/box*.jpg`, `disc*.jpg`
- platform band fixed (top on a PS2 box, bottom arc on a PS2 disc), the game owns the rest | fixed system strip + free content field is the reusable idea
- front: one figure, one logo, flat or quiet ground | all copy, small shots, legal and codes go to the back
- spine repeats logo and band so a shelf reads as one set
- disc: cover art cropped bigger, logo on the upper arc, hole planned around, small marks along the rim | a two-disc set keeps the layout and changes art and texture
- Metroid Prime JP disc: two inks on black, line drawing of the menu's own visor frame | disc, box and menu share one motif
- round prints, coasters, case backs: leave the centre empty by design, put marks on the arc, test at real size

generated art | panels, buttons, icon sheets from an image model
- check existing and free assets first | generate only what is missing
- first accepted image = style reference for every later call | one direction per project
- prompt: one object or one sheet | project colours named | transparent outside the shape | no text, no outer shadow, no surrounding frame | labels stay live text
- panel: interior empty and uniform, so it stretches | restrained brief names each thing to leave out: ornate rim, gold, corner brackets, rivets, crest, bevel, glow, inner frame
- icon sheet: 4 by 2 grid, wide transparent gaps so none touch, icons listed in order | split on empty rows + columns, trim, name from the list, keep native aspect
- palette check before placing | strays from project colours get recoloured or redone | negative colour words can return another wrong hue
- two variants: pick by how it slices, not by eye | stray edge marks pin the stretch band
- 9-slice: measure borders on the shipped file size, never the original | `border-image` on web | preview at the largest real size
- never put a CSS background, border or shadow under art that has its own shape | never stretch unsliced art off its aspect
- one panel changes family = sweep buttons, cards, modals too | mixed families read as two games
- done = screen beside the reference, differences listed, fixed, compared again
