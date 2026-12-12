# Art remake handoff

Ten groups of the game's art, to be remade by an image generator. Each folder has:

- `ref-*.png`: what it is in the game now. For the content only (what each thing is, what's in it), **not the style**.
- `guide-*.png`: the exact layout: the size, where things go, the blank spots the game writes on, and the 32 x 32 tile grid.
  Not the style either.
- `brief.txt`: the words to paste.

**The style comes from the tilesets** the campus was built from, the very first set you gave the image generator (the houses, offices, garden, harbour, station and
tree sets by TerribleJared, with VeonTrainer and Ekat99, and the shop set with HimuraKenshin2010's items). They aren't
in the repo. Give them at the start of the conversation; every brief points back to that first set, never to the
pictures attached since.

## How to use it

1. Open the conversation with the **tilesets** (once, as the very first set): they are the style reference.
2. Then attach the folder's `ref` and `guide` pictures and paste its brief (it starts with the style block below).
   Where a brief lists several pictures, ask for them one at a time.
3. Ask for the ratio the brief gives. The generator won't hit exact pixel sizes, and doesn't need to: send the
   results back and they get cut out, snapped to the pixel grid, shrunk to the final size, keyed off the magenta
   and put in the game.

## Style block (paste first, every time)

```text
STYLE REFERENCE: the tilesets I gave you ORIGINALLY, the very first set of pictures at the start of this conversation (houses, offices, garden, harbour, station, trees, shop items). Not any picture attached to this message or to any recent message. Take the style from that first set and only from it: the same pixel size, palette, outlines, shading and light, so the new art looks like it was cut from the same sets. The view is their high three-quarter angle unless the brief says otherwise (flat from above, or straight on). Use them for style only: none of their branded items (no Poke Balls, shop signs or creatures).
The pictures attached to this message are NOT style references. The ref pictures only show what each thing is and what's in it today; the guide pictures only show sizes and places. Do not copy their look, colours or pixel size.
Everything is crisp pixel art for a football club management game, original designs, not copied from any real club, stadium or brand. Campus pieces face us, as buildings do in the tilesets.
PIXEL GRID, STRICT: every pixel is exactly one flat colour. If the picture is bigger than the final size, every art pixel must be an exact square block of one identical colour, every block the same whole-number size, all lined up on one grid from the top-left corner. No anti-aliasing, no blur, no soft or blended edges, no in-between colours where two colours meet, no gradients or noise inside a block, no half blocks, no compression smudges. Dithering is fine, made of whole blocks. Use the tilesets' own small palette. Return PNG.
TILES ARE 32 x 32: work at exactly the tilesets' scale, where one tile is 32 x 32 pixels. Everything is as many pixels as the same kind of thing in the tilesets (a door, a window, a fence post, a tree, a person). Ground, paths, fences and anything that repeats are built from 32 x 32 tiles on the 32-pixel grid, joining with no seams. In the guides, the brighter lines are that 32 x 32 tile grid and the faint ones mark every 4 pixels.
Separate pieces go on flat magenta #FF00FF, with no magenta anywhere in the art and no cast shadows on the magenta (the game adds its own).
The guide pictures give sizes and places only: do not copy their boxes, grids, labels or colours. A white box in a guide is a blank panel: draw a plain plaque or board there with nothing on it. No text, logos or numbers anywhere unless the brief asks for them.
```

## What comes back, and its final size

| # | Item | Pictures | Final size (px) |
|---|------|----------|-----------------|
| 1 | Campus ground | ground (24 x 14 tiles), lawn tile | 768 x 448, 32 x 32 |
| 2 | Match pitch | 6 grass tiles; goal front, side, roof; corner flag | 32 x 32 each; 114 x 35, 20 x 35, 114 x 20; 8 x 20 |
| 3 | Press conference | 5 rooms, 5 crowds, manager (2 frames) | 128 x 80, 128 x 32, 32 x 26 |
| 4 | Clubhouse | 4 levels; training pitch 4 levels | 72 x 99, 96 x 98, 114 x 103, 225 x 192; 184 x 112 |
| 5 | Gameplan | top-down pitch; card frame (5 versions) | 760 x 1140; 84 x 36 |
| 6 | Stadium on the campus | 5 levels, 5 night-lights layers, inside pitch | 768 x 232, 768 x 232, 768 x 126 |
| 7 | Stands at the match | per level: backdrop, end, repeat, centre; fan sheet | 288 / 64 / 288 / 416 x 86; 104 x 78 (48 fans of 13 x 13) |
| 8 | Physio | plot + 4 levels; 4 insides | 100 x 50, 102 x 137; 400 x 100 |
| 9 | Scouting | plot + 3 levels; 3 insides | 100 x 50, 99 x 87; 400 x 100 |
| 10 | Academy | plot + 3 levels; 3 insides | 100 x 50, 104 x 98; 400 x 100 |

### Back in the game

- **6 Stadium on the campus**: in the game from Version 290. The pictures that came back are in
  `06-stadium/generated/`, and `tools/campus/stadium_remake.py` cuts them to the sizes above on a strict pixel grid.
  The night lights were rebuilt from the day pictures, since the generated ones weren't where the lamps are.

What the game itself paints, so the art leaves a blank for it: the club's crest and three letters (clubhouse,
academy, press room 2), the ground's name (stadium), the stand's name and the ad boards (match stands), the pitch
lines, the net's bulge and shadows (match pitch), everything on a player card, and the club's colours (press room).

## 01 Campus ground

```text
Item 1: the campus ground. What it is today (content only, not the style): ref-campus-now.png. Layout: guide-campus-768x448.png.
One picture, ratio 12:7 (final 768 x 448, which is 24 x 14 tiles of 32 x 32): the grounds of a small football club's training campus, seen from a high three-quarter angle, built from 32 x 32 tiles on the tile grid. Lawn, footpaths, low fences or hedges along the edges, a few flat flowerbeds by the paths.
The top 30% (the band marked STADIUM) will be covered by the stadium, so keep it plain lawn.
Keep the boxes in the guide as open, flat lawn: the buildings stand there later. Paths may lead up to the bottom edge of each box.
Nothing tall anywhere (no trees, lamps, benches or buildings): the player decorates the campus with those.
Second picture: one lawn tile, 32 x 32 (guide-lawn-tile-32x32.png), the same grass, that repeats with no seams in both directions.
```

## 02 Match pitch

```text
Item 2: the match pitch. What it is today (content only, not the style): ref-match-now.png.
A) Grass tiles, as guide-grass-tiles-32x32.png: six tiles, each 32 x 32, flat and seen from straight above, every one joining every other with no seam: a light mowing stripe, a dark mowing stripe, the run-off round the pitch (same grass, no stripes), the darker verge beyond it, and the run-off to verge edge and corner. No white lines, goals, flags or people. The game lays the tiles out as guide-turf-1280x960.png shows, draws the lines itself and tilts it all into the match camera, so no perspective.
B) The goal and the corner flag, as guide-goal-and-flag.png, on magenta: the goal's front (114 x 35: two white posts and a crossbar, the net behind), its side netting (20 x 35), its roof netting seen from above (114 x 20), and a corner flag on its pole (8 x 20). Every hole in the net is magenta.
```

## 03 Press conference

```text
Item 3: the press conference after a match. What it is today (content only, not the style): ref-press-now.png (five rooms that get grander as the club goes up the divisions). Layout: guide-press.png. Ratio 8:5, final 128 x 80, shown at twice that size.
For each room, 1 to 5, two pictures:
a) The room (128 x 80): the wall, the backdrop, the table and the microphones; no people.
 1: a shabby back room: a window, a calendar, a damp patch, a folding table, one microphone, a cup.
 2: a club room: a banner in the club colours with a blank crest panel, a tablecloth, two microphones.
 3: a sponsor wall of small blank logo tiles, a name plate, a water bottle, three microphones.
 4: the full room: a big white sponsor board, a long table, six microphones.
 5: the same full room in front of a starry navy cup-final backdrop.
b) The crowd (128 x 32, the bottom of the room, on magenta): reporters seen from behind, heads and shoulders, some with a hand up or a notepad. 2 in room 1, 4 in room 2, 6 in room 3, 13 in two rows in rooms 4 and 5. A TV camera on a stand at the side from room 3; photographers with cameras at the front in rooms 4 and 5.
And the manager (32 x 26, on magenta): sitting behind the table, seen from the front, in a suit and tie. Two frames: eyes open, eyes shut.
Club colours: paint the club's main colour as pure #00FF00 and its second colour as pure #00FFFF (the tie, the room 2 banner and tablecloth, some tiles on the sponsor wall). The game swaps in the real colours.
```

## 04 Clubhouse and training pitch

```text
Item 4: the clubhouse and the training pitch. What it is today (content only, not the style): ref-clubhouse-now.png. Layouts: guide-clubhouse.png and guide-training-pitch.png.
Every piece on magenta, seen from the campus angle (high three-quarter, the front facing us), standing on the bottom edge of its box.
The clubhouse, four levels, each grander than the last (today's idea, redrawn your way):
 1 The shed, 72 x 99: a small dark timber shed with big double doors.
 2 The cabin, 96 x 98: a log cabin with a side room.
 3 The clubhouse, 114 x 103: a painted timber clubhouse with a porch and a small bell tower.
 4 The hall, 225 x 192: a big two-storey timber hall with wings and a large round crest panel above the doors.
Leave the white spots in the guide as plain panels: a crest plaque (8 x 9 on levels 1 to 3, 16 x 18 on level 4) and a strip for the club's three letters (levels 2 and 4).
The training pitch, four levels, each 184 x 112, seen from above at the campus angle; it goes up a level with the clubhouse:
 1 a worn grass pitch with bare patches, small goals and a few cones;
 2 a striped pitch with full markings, poles and cones;
 3 the same with a wooden fence, four floodlights and a small dugout;
 4 the best: fence, floodlights, a long covered bench along the top, training dummies.
```

## 05 Gameplan pitch and player cards

```text
Item 5: the Gameplan pitch and the player cards. What it is today (content only, not the style): ref-gameplan-now.png. From now on it is flat and top-down: no 3-D tilt.
A) The pitch, as guide-gameplan-pitch-760x1140.png: ratio 2:3 (760 x 1140), seen straight from above, upright: our goal at the bottom, theirs at the top. Grass in stripes across the pitch, crisp white markings exactly where the guide has them (halfway line, centre circle, both penalty areas with their arcs and spots, both goal areas), the two goals seen from above just outside the goal lines, a darker verge all round. No players, no text. Pixel art on a 4-pixel grid.
B) The player card frame, as guide-player-card.png: 84 x 36, flat and top-down, a dark navy card with rounded corners, a light rim and a soft flat shadow underneath. Keep it empty: a face window on the left, room for the rating, position, surname and shirt number, and a thin strip along the bottom for the fitness bar. Five versions side by side: plain; picked (yellow ring); swap (orange ring); drop here (orange fill); on the bench (no face window).
```

## 06 Stadium on the campus

```text
Item 6: the stadium on the campus. What it is today (content only, not the style): ref-stadium-now.png. Layouts: guide-stadium-768x232.png and guide-inside-pitch-768x126.png.
Five levels, each 768 x 232 (ratio 10:3), on magenta, seen from the campus angle. The front of the stadium runs along the bottom (row 222) across the whole width, facing us.
 1 Bleachers: a metal bleacher beside a pitch, a fence and a gate, a ticket booth.
 2 Four stands: small stands all round, low walls, simple floodlights.
 3 Park: two-tier stands, a roof over the main stand, four floodlight towers.
 4 Covered stands: every stand under cover, the corners filled in, a long roof.
 5 Grand stadium: a huge bowl with a curved white roof and a glass front, big entrances.
The campus shows the bottom 136 rows. The top 96 rows are only seen in the end-of-day scene, against the sky, so roofs and floodlight towers may reach up into them.
White box: a blank board for the ground's name (a sign on the gate at levels 1 and 2, a board on the roof at 3 and 4, a big lettering board at 5).
For each level, also its night lights: the same 768 x 232 frame, magenta everywhere except what glows at night (windows, floodlights, signs), in exactly the same places as the day picture.
And the inside pitch, 768 x 126: the stadium's own pitch seen from above, which shows behind the stands. A whole picture, no magenta.
Optional: the parts bought within a level (a second bleacher, extensions, corners, VIP boxes, the roof) don't show on the campus today. To show them, draw each as its own overlay on the same 768 x 232 frame.
```

## 07 Stands at the match

```text
Item 7: the stands along the far side of the match pitch. What it is today (content only, not the style): ref-stands-now.png. Layouts: guide-stands-2110x86.png and guide-fans-13x13.png.
Seen from the pitch, straight on, 86 pixels tall. The strip is very long (2110), so draw it in pieces, each 86 tall, that the game puts together. One set per level, on magenta:
 BACKDROP 288 x 86 (levels 1 to 4): sky, trees, a town in the distance; repeats with no seam left to right.
 END 64 x 86 (levels 1 to 4): the stand's left end; the game mirrors it for the right.
 REPEAT 288 x 86: a section of the stand that repeats with no seam left to right.
 CENTRE 416 x 86: the middle of the stand, with a blank white panel for the stand's name where the guide puts it.
The levels: 1 a low metal bleacher, three rows of benches; 2 a longer stand, four rows; 3 a two-tier stand with a roof edge; 4 a covered stand under a deep roof; 5 a huge stand across the whole width, with a VIP band in its middle tier.
Draw every seat EMPTY, in rows 13 pixels tall where the guide shows them. Rows 70 to 84, all the way along every piece, are a plain low wall: the game hangs the sponsors' ad boards there.
The fans: one sheet of 48 different fans, each in a 13 x 13 cell (104 x 78 in all, on magenta): sitting, head and shoulders from the front, every skin tone, many hairstyles and clothes, no club shirts. The game seats them one by one as the crowd grows.
```

## 08 Physio

```text
Item 8: the physio. What it is today (content only, not the style): ref-physio-now.png. Layouts: guide-physio-building.png and guide-physio-inside-400x100.png.
A) The building, on magenta, seen from the campus angle, standing on the bottom edge of its box. Level 0 is the plot (100 x 50); every level after is 102 x 137 and fills more of the box as it grows:
 0 not built: a roped-off plot of bare earth with a small sign reading PHYSIO.
 1 a small timber treatment hut with a red cross;
 2 bigger, with a glass-fronted gym;
 3 a modern medical centre;
 4 a large sports-science clinic.
B) Inside, one picture per level, ratio 4:1 (400 x 100), a whole picture with no magenta: the treatment room. Phones see only the middle 150 x 100, so keep everything that matters there; wider screens see more each side.
 1 one massage table, a cupboard of tape and ice packs;
 2 adds exercise bikes and a physio at work on a player;
 3 adds ice baths and a hydrotherapy pool;
 4 a full sports-science floor: scanners, screens, a cryotherapy chamber, staff at work.
```

## 09 Scouting

```text
Item 9: the scouting department. What it is today (content only, not the style): ref-scouting-now.png. Layouts: guide-scouting-building.png and guide-scouting-inside-400x100.png.
A) The building, on magenta, seen from the campus angle, standing on the bottom edge of its box. Level 0 is the plot (100 x 50); every level after is 99 x 87:
 0 not built: a roped-off plot of bare earth with a small sign reading SCOUTS.
 1 a small stone office with a SCOUTS sign;
 2 a bigger two-storey office;
 3 a modern scouting headquarters with a satellite dish.
B) Inside, one picture per level, ratio 4:1 (400 x 100), a whole picture with no magenta: an office with all the scouts at a table. Phones see only the middle 150 x 100, so keep the table and the scouts there.
 1 two scouts at a small table with notebooks and a phone;
 2 four scouts round a table with laptops and a pinboard of player photos;
 3 the whole team at a long table, a wall of screens showing matches, a world map with pins.
```

## 10 Academy

```text
Item 10: the youth academy. What it is today (content only, not the style): ref-academy-now.png. Layouts: guide-academy-building.png and guide-academy-inside-400x100.png.
A) The building, on magenta, seen from the campus angle, standing on the bottom edge of its box. Level 0 is the plot (100 x 50); every level after is 104 x 98. Leave the white spot as a plain crest plaque (8 x 9).
 0 not built: a roped-off plot of bare earth with a small sign reading ACADEMY.
 1 a log cabin with a round window;
 2 a bigger lodge with classrooms;
 3 a proper academy building with its own boarding house.
B) Inside, one picture per level, ratio 4:1 (400 x 100), a whole picture with no magenta: the youngsters training. Phones see only the middle 150 x 100, so keep the action there.
 1 a few kids doing drills round cones on a patchy pitch;
 2 a full youth squad on a proper pitch with a coach and small goals;
 3 a top pitch under floodlights, several coaches, parents watching from a small stand.
```
