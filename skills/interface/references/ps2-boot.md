ps2-boot

PS2 boot tower field + the 448 line picture | captures not included, record your own from a real console
load when brief names PS2 boot, towers, blocks that grow with use, or a 3D scene that looks too sharp or too clean

what the console does
- 14 x 9 slots, 21 titles, 6 slots each | first block at launch 1, more at 14, 24, 34, 44, 54 | unearned slot stays empty
- block 4 x 4 on a 5.2 pitch, every footprint equal, up to 60 long | size difference comes from depth only
- camera looks straight down the blocks, 35 degree horizontal view, roll -0.12 rad and slowly turning | a wide lens turns the field into a spiky burst
- brightness per slot 32 to 220, brightest near two centres, jitter on top | neighbours differ a lot, some caps near black
- cap brightest, sides 0.8 of it, far end black | wall texture shows about 59 texels per face
- blue fog in 6 added layers IN FRONT of the blocks, strongest near the middle | black void behind, no ground, no island
- still-growing block rocks 10 degrees either way, 6 s round | finished ones stand still
- lights = small coloured disc, white core, thin fading trail | never a big flat glow
- no outline anywhere, no halo round a block | bright means lit

rules for our version | sol's words
- field runs past every screen edge | grid columns picked from the screen shape, one dark ring of blocks outside it, camera leans 20% to the pick
- a real console leaves unearned slots empty | ours draws them deep and dark so the screen stays full
- pick = its own blocks rise and light up, texture still readable | outlines, glow squares and blown white rejected | this wins over the white selection light rule for block fields only
- finished or special = a brighter block of the same material, never flat white
- zooming in spreads the same layout, links fade in | text and links hidden from above

448 line picture
- whole scene at 448 lines: `renderer.setPixelRatio(clamp(448 / innerHeight, .2, 1))`, `setSize(w, h, false)`, `antialias: false`, canvas CSS `image-rendering: pixelated`
- page text drawn into a second canvas at the same ratio, same CSS | DOM text stays for layout, clicks, screen readers, `-webkit-text-fill-color: transparent`
- word: black ring `3 / ratio` under the fill, letter spacing .02em
- text sizes go up or it breaks: 21px body, 20px legend, 25px names, 40px title at 900 high | phone 18, 17, 20, 30 | under 17 css px letters fall apart
- textures to 128 px, `magFilter = NearestFilter`, mipmaps kept, no anisotropy | fine panel lines dropped, soft mottling instead
- sharp scene under sharp text, or both at 448 | mixing the two looks like a sticker
- redraw text on change only (`MutationObserver`, resize, fonts ready), never each frame

check
- render beside a full field capture at the same size, one image | look for: void at the edges, spiky perspective, caps all one brightness, white with no texture
- names under the card or legend are hidden, not overlapped
