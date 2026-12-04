ps2-memcard

PS2 memory card browser look | captures not included: `delete.mp4` = a 600x480 clean capture of opening and deleting a save, record your own
used only when brief names memcard or PS2 browser | sol design taste does not apply on top

field
- card list: lit grey, bright top left to dark bottom right
- item open: field colour from that save's own icon data (green in `delete.mp4` is VF4 Evo's) | never a fixed theme colour

text roles | read from 4x crops of `delete.mp4`, frames 1 s (card list) and 4 s (item open)
| role | fill | border | outside border |
|---|---|---|---|
| header `Memory Card (PS2)/1`, free space, date, size | pale grey ~210 | black, 1 px at 480 lines | pale halo ~2 px on the grey field, reads as a plate behind the words |
| item name | yellow `243 228 122` | black | soft dark drop shadow down right |
| menu option selected | sky blue `118 206 248` | black | none |
| menu option other | dark grey ~70, recessed | black | none |
| prompt word `Entrer` | pale grey | black | dark drop shadow |
| prompt glyph | cross blue, circle red ring, triangle green | dark round disc behind each glyph | none |
- every role bordered black | never white or pale border | sans, regular weight, no glow on text
- yellow only on the item name

layout
- header top left beside a card icon, two lines | item name top right on the card list, centred above the menu when open
- options one per line, centred under the item name | confirm `Oui Non` one line, same colour rule
- selection = text colour only | no band, box, pill or streak behind the row
- focus on an icon: white floor glow under it, others plain
- prompts bottom, one line

sampling
- capture is dim composite video: scale sampled values about 1.25 to match source brightness, keep hue
- crop each text role at 4x before writing a rule | fill, border, halo or shadow named per role

small screens | 3DS 240 lines and below
- border at whole-pixel offsets fills small glyphs: offset 0.6 to 0.8 px, linear sampling makes a thin border | halo dropped, it turns to mush below 480 lines
- check on the device itself, never from the source capture alone
