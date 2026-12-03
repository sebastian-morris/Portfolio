# The Shop — portfolio v2

A first-person 3D warehouse you walk through. Projects, experiences and tools are
objects in the space; anything that glows can be clicked.

Built with Vite + React + TypeScript, Three.js via React Three Fiber, drei,
Rapier physics (walking/jumping/collisions) and postprocessing (hover outline).

## Run it

```bash
cd site
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build into dist/
```

## Controls

| Desktop | Mobile |
| --- | --- |
| WASD / arrows to move, mouse to look | left joystick to move, drag to look |
| Space jump, Shift run | ⤒ button to jump |
| Click what glows | tap what glows (or the Open button) |
| M / Tab: map & list, Esc: pause | ☰: map & list |

## Layout editor (dev server only)

Press **`** (backquote) or **F2**, or click **Edit layout** in the DEV pill.

- **Top view** (key 1): drag items, walls (blue bars), dividers (orange tabs),
  cranes, the two rolling **doors** (grey bars left of the west wall) and the green **spawn** marker.
- **Wall views** (keys 2–5 = N/E/S/W): drag stickers, posters, banners and titles
  anywhere on the wall, up and down.
- **Box-select:** left-drag on empty floor (or empty wall in a wall view) to select everything inside;
  Shift-drag / Shift-click adds or removes. Dragging any selected item moves the whole group, and
  rotating a group swings it around its centre. Click empty space to clear.
- **Ctrl + mouse wheel** rotates the selection 1° per notch; **Ctrl + Shift + wheel** steps 15°
  (a single item snaps to multiples of 15°). **Q / E** also rotate 15° (Shift for 1°), or type an angle in the inspector.
- **Arrows** nudge 0.1 m (Shift = 1 m), **Ctrl+D** duplicate, **Del** delete,
  **Ctrl+Z / Ctrl+Shift+Z** undo / redo, **G** toggle snap (Alt while dragging bypasses it).
- Right-drag pans, mouse wheel zooms.
- **Ctrl+S / Save layout** writes `src/data/layout.json`. Commit that file to publish.
- While walking (dev only), press **P** to set the spawn point to where you're standing and the way you're facing.

### Anchoring

Every item is stored as an offset from a building corner, so resizing the room
only moves the items pinned to the walls you drag:

- Projects → NW corner, Experiences → SW corner
- Tools → whichever east corner (NE / SE) is closer

The anchor is recomputed automatically whenever an item is moved.

## Content

- Write-ups: `src/content/projects/<slug>.md`, `src/content/experiences/<slug>.md` and
  `src/content/education/<slug>.md` (the school flags open these). Add `hidden: true` to the
  frontmatter to keep an entry out of the shop and the list (the Cybertruck CAD write-up is hidden this way).
  Frontmatter: `title`, `subtitle`, `role`, `date`, `summary`, `tags: [..]`,
  `media:` list (`- /media/x.webp | Caption`, `.mp4` works too), `links:` list (`- Label | https://…`).
- Link an object to a write-up with the inspector's **Opens** field (stored as `content`).
- Tools: set **Title** and **Hover text**; they highlight but don't open anything.
- Stickers: set **Link URL** (opens in a new tab) and **Image**. Images in `public/media/logos/sticker/`
  are die-cut PNGs (logo + white border following its outline, transparent outside); the sticker mesh is
  traced from that outline, so the hover glow follows the shape too. Any other PNG gets a plain white card.
  The app icons are the ones from the live site's "Tools & Apps" list.
- Area signs are ordinary wall **Signs** (Wall group): a one-line **Label** letters large (`MECHANIC`), a two-line one small (safety signs). A hanging, two-sided `zone-sign` also exists under Decor.
- Flags: **Color** is the field, **Image** the school logo, **Label** an optional trim-stripe hex (e.g. `#0e7c86`).

### Images

```bash
node scripts/optimize-images.mjs <sourceDir> media/<project> [file ...]
```

Resizes to max 1600 px WebP in `public/media/<project>/` and copies `.mp4`/`.webm` unchanged.
HEIC isn't supported; export JPG first.

## Models

All models are built in code at real-world size from rounded primitives, extruded
side profiles and lathed shapes with a toon material (`src/models/*`: `vehicles`,
`shop` for stations/furniture, `tools`, `decor`; helpers in `kit.tsx`), registered in
`src/models/catalog.ts`, which also sets their footprint/collider size. At runtime each
item's meshes are baked into one mesh per colour (`src/scene/Merged.tsx`) to keep draw
calls low. To swap one for a Blender model later: export `.glb`,
compress it with `gltf-transform`, load it with drei's `useGLTF` inside that
model's component, and keep the catalog entry.

## Deploy

`.github/workflows/static.yml` builds `site/` and publishes `site/dist` to
GitHub Pages on every push to `main`. The custom domain comes from `public/CNAME`.
