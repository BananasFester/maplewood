# Maplewood

A cozy life sim for phones (first called Maple Lane), in the spirit of The Sims 3, with pixel art and a procedurally
generated town. It runs as a single self-contained web page.

<p>
<img src="docs/screens/welcome.png" width="200" alt="Title screen with the Harts' cottage">
<img src="docs/screens/pick-a-home.png" width="200" alt="Choosing where to live on the town map">
<img src="docs/screens/starter-home.png" width="200" alt="A starter home, furnished or unfurnished">
<img src="docs/screens/town.png" width="200" alt="The town with the lake, park and downtown">
</p>

## What's in it

- **Life on the lot.** Sims with needs, moods, traits, skills, wishes and careers. Cook, sleep,
  chat with neighbors, garden, pay the bills at the mailbox.
- **People with a story.** Everyone has two passions, one thing they can't stand, and a favorite
  food, season and color, all of which change how they feel. Each person chases a lifelong dream in
  four steps (Master Chef, Rock Star, Soulmate, Dream Home and more). The Story tab remembers the
  moments that matter: first kisses, weddings, promotions, a first painting, the Golden Carp. Talk
  with neighbors to learn what they love, and big moments leave keepsakes to hang at home.
- **A family that grows.** Everyone goes from baby to child, teen, adult and elder, with a birthday
  and a new trait at each step. Couples can try for a baby, or anyone grown can adopt a baby, child
  or teen. Babies sleep in a crib and need feeding, changing, rocking and play. Kids and teens take
  the bus to school on weekdays, do homework and bring home grades. After a long life an elder passes
  away peacefully, and a memorial portrait joins the keepsakes. Aging can be set to Normal, Long or
  Off in the menu.
- **Build and buy.** Drag out rooms, add doors and windows, paint floors and walls, and furnish
  from a catalog. Most furniture turns to face any way. A front door gets a stone path to the
  sidewalk. The house button switches between walls down, cutaway (walls up except in front of
  rooms) and walls up with the roof on, where you pick the siding, roof, shutters and front door.
  Build a second story on top of the house and add stairs to reach it. The turn buttons show the
  lot from the street, either side or the back.
- **Decorate.** About 130 things to buy, from a $45 stool to a $12,500 concert grand, each marked
  Basic, Classic, Luxury or Dream. Sort the shop by price or show only what you can afford. Hang
  curtains on windows and chandeliers from the ceiling, lay parquet or onyx, and paper the walls in
  damask or gilded panels. Finer things feel better: a room goes from Plain to Cozy, Lovely and
  Stunning and lifts everyone's mood, a spa shower or a hot tub for two pampers, and a library or a
  grand piano teaches skills faster. Top jobs pay about ten times a starting wage, and the fourth
  rung of each career comes with a one of a kind gift from work.
- **A career at your own pace.** Life starts modest. Work goes better with a good mood, skills built
  ahead and a night of preparing at a desk, so a hard worker climbs about twice as fast as someone
  coasting, and each rung up takes a little longer than the last.
- **A procedural town.** Every new household gets its own town: streets, a lake, a park, a
  downtown and neighbors. Start on an empty lot, or in a starter home that comes furnished or
  unfurnished. Everything fits the $20,000 starting budget.
- **Things to do in town.** Travel to the lake or the park with some of the family and play
  there yourself: fish off the dock (a Fishing skill, six kinds of fish), toss a coin in the
  fountain, play chess, grill, and meet the townspeople who come and go. The house waits just
  as you left it. Or send someone on a quick trip to the cafe, library, gym or museum, and
  catch the weekly events: book club, fishing derby, farmers market and a park picnic.
- **A town full of people.** Every house has a family, the same in every game. They have jobs,
  fall in love, marry and move, and the weekly Gazette prints the news, yours included. Knock
  on any door from the town map to meet them.
- **Made for touch.** Press and hold anything for a tooltip, pinch to zoom, guided tours for the
  sample family (the Harts) and for new households.
- **Plays on a PC too.** Hover for tooltips, right-drag to move the camera, scroll to zoom, click to
  place furniture. Keys: Space pauses, 1 to 3 set the speed, arrows or WASD move the camera, + and -
  zoom, Q and E turn the view, R turns an item, Esc backs out.
- **Original music.** Five songs composed in code, with day, night and build playlists.

## Run it

Needs `sh`, `python3` and `node` (node is only used for a syntax check).

```sh
sh build.sh
python3 -m http.server 8765 -d dist
```

Then open http://localhost:8765. Use a local server rather than opening the file directly, so
the music can load. Phone-sized windows (around 390x844) show it as intended; landscape and
tablet sizes work too.

`build.sh` writes two builds:

- `dist/index.html` keeps `window.__ML`, a debug hook the tests use.
- `dist/release/index.html` has the hook stripped. Publish this one, together with `music/`.
  It is static, so any static host works (GitHub Pages, Netlify). It's also published as a
  [claude.ai artifact](https://claude.ai/artifact/HaxB9ykWVRW4eo4vyF4YmC).

`.github/workflows/pages.yml` builds and publishes the release build to GitHub Pages on every
push to `main`. To turn it on, set the repo's Settings > Pages > Source to "GitHub Actions".

On a phone or tablet the published site installs as an app: in Chrome, open the menu and pick
Install app (or Add to Home screen), or use Install as an app in the game's own menu. The files
for that are in `web/` (manifest, service worker, icons) and `build.sh` copies them next to the
page. Redraw the icons with `python3 tools/icons/make_icons.py` after a build.

## Project layout

```
src/            the game, concatenated in order into one page by build.sh
  00_head.html    page shell and all CSS
  01_core.js      constants and data: needs, traits, skills, moods, catalog, careers, neighbors
  01b_shop.js     the bigger catalog: tiers, luxury furniture, floors, wallpaper, career gifts
  02_art.js       pixel art drawn in code: furniture, sims, portraits, icons
  02b_furniture.js art for the newer furniture, curtains, wall art, floor and wall patterns
  03_world.js     the lot grid, walls, floors, rooms, placing objects
  03b_town.js     town generator, house designs, prices, places, events, fish
  03c_folk.js     the townspeople, their daily lives, town news and the Gazette
  04_sim.js       sims: needs, actions, queues, pathfinding, moods, trips away
  04b_story.js    personality, lifelong dreams, life stories, getting to know people, keepsakes
  04c_life.js     life stages, birthdays, babies, school, growing old
  04d_home.js     room levels, finer-things moods, pay steps, career gifts, home actions
  05_game.js      time, bills, seasons, saves, starting a household
  06_render.js    lot renderer and camera
  06b_gl.js       WebGL pass that smooths the pixel art
  07_ui.js        HUD, panels, modals, toasts, create-a-sim, phone
  07b_tips.js     press-and-hold tooltips
  07c_tut.js      guided tours and the home checklist
  07d_town.js     town map view, outings, moving house
  07e_trip.js     trips to the lake and the park (community lots), fishing
  08_modes.js     buy and build tools, touch input, music player, sound effects
  08b_desktop.js  mouse and keyboard: hover, right-drag camera, strip scrolling, mouse wording
  09_main.js      start-up, frame loop, debug hook
  99_tail.html    closing tags
music/          the soundtrack (MP3)
tests/          Playwright scenario scripts, see tests/README.md
tools/music/    how the soundtrack was composed and rendered, see tools/music/README.md
docs/screens/   screenshots
```

## Saves

The game autosaves to `localStorage`. Each household has its own save slot (up to 8), so several
people can play on one device: the first slot keeps the original key `mapleLane.save.v1` and slot
*n* uses `mapleLane.save.v1.n`. The start menu lists every save (household, where they live, day,
money, last played) to pick from, and starts new games (the Harts, or a household of your own) in
a new slot, so nothing gets replaced. A save is only removed with its Delete button, after a
warning. Main menu in the game's menu goes back to it. When it runs as a claude.ai
artifact it also keeps a copy in the artifact's storage, so a save follows the player between
devices. Anywhere else that part is skipped.

## Credits

Fonts: Nunito and Pixelify Sans (Google Fonts). The soundtrack was rendered with the
GeneralUser GS soundfont by S. Christian Collins.
