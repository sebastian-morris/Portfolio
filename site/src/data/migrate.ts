// One-time layout migrations, applied when the layout loads. Each records its
// id in `layout.migrations`, so it runs once: things you later move or delete
// stay that way, and a stale editor tab that saves an older layout simply gets
// migrated again on the next load. Self-contained (type imports only) so it
// can also be run on layout.json from Node.
import type { Corner, FloorItem, Layout, WallId, WallItem } from '../types'

type Wall = { wall: WallId; along: number; inset: number; y: number; rot?: number; title?: string; description?: string }

function cornerXZ(c: Corner, L: Layout): [number, number] {
  const b = L.building
  return [c.endsWith('W') ? b.x0 : b.x1, c.startsWith('N') ? b.z0 : b.z1]
}

function anchorAt(x: number, z: number, L: Layout): Corner {
  if (x < L.dividers.x) return z < L.dividers.z ? 'NW' : 'SW'
  return z < (L.building.z0 + L.building.z1) / 2 ? 'NE' : 'SE'
}

/** A wall item pinned the same way the editor pins it (anchor + offset from the wall line). */
function wallItem(base: Omit<WallItem, 'anchor' | 'offset' | 'wall' | 'y'>, w: Wall, L: Layout): WallItem {
  const b = L.building
  const line = 0.22 // the editor's anchor line (WALL_INSET); `inset` sets the real depth
  const [x, z] =
    w.wall === 'N' ? [w.along, b.z0 + line] : w.wall === 'S' ? [w.along, b.z1 - line] : w.wall === 'W' ? [b.x0 + line, w.along] : [b.x1 - line, w.along]
  const anchor = anchorAt(x, z, L)
  const [cx, cz] = cornerXZ(anchor, L)
  const r2 = (v: number) => Math.round(v * 100) / 100
  const out: WallItem = { ...base, wall: w.wall, y: w.y, inset: w.inset, anchor, offset: [r2(x - cx), r2(z - cz)] }
  if (w.rot) out.rot = w.rot
  if (w.title) out.title = w.title
  if (w.description) out.description = w.description
  return out
}

function worldOf(i: FloorItem, L: Layout): [number, number] {
  const [cx, cz] = cornerXZ(i.anchor, L)
  return [cx + i.offset[0], cz + i.offset[1]]
}

/** Kinds that used to be floor items and now hang on a wall. */
const NOW_HUNG = new Set(['chainsaw', 'leaf-blower', 'hedge-trimmer', 'weed-eater', 'shovel', 'rake', 'pickaxe', 'sledgehammer'])

/**
 * Where the construction tools go on the construction tool wall (S wall,
 * x = along the wall). x/y keep the spots they were dragged to; depth is the
 * tool wall's plywood face, or the brick for the long-handled tools.
 */
const CONSTRUCTION: Record<string, Omit<Wall, 'wall'>> = {
  'cn-blower': { along: 24.4, y: 1.75, inset: 0.505 },
  'cn-chainsaw': { along: 25.45, y: 2.0, inset: 0.505 },
  'cn-hedge': { along: 26.45, y: 1.85, inset: 0.505 },
  'cn-weed': { along: 27.05, y: 1.42, inset: 0.505 },
  'cn-shovel': { along: 20.3, y: 0.95, inset: 0.02 },
  'cn-rake': { along: 20.8, y: 1.05, inset: 0.02 },
  'cn-pick': { along: 23.05, y: 1.2, inset: 0.02 },
  'cn-sledge': { along: 23.45, y: 1.2, inset: 0.02 },
}

/** Hand tools for the two woodworking pegboards (E wall, pegboard face 0.51 m out). */
const PEGBOARD: { id: string; kind: string; title: string; along: number; y: number }[] = [
  // bench A (z 22.2–24.6)
  { id: 'peg-saw', kind: 'hang-saw', title: 'Hand saw', along: 22.55, y: 1.56 },
  { id: 'peg-hammer', kind: 'hang-hammer', title: 'Claw hammer', along: 22.95, y: 1.5 },
  { id: 'peg-clamp-1', kind: 'hang-clamp', title: 'Bar clamp', along: 23.25, y: 1.5 },
  { id: 'peg-clamp-2', kind: 'hang-clamp', title: 'Bar clamp', along: 23.42, y: 1.5 },
  { id: 'peg-clamp-3', kind: 'hang-clamp', title: 'Bar clamp', along: 23.59, y: 1.5 },
  { id: 'peg-level', kind: 'hang-level', title: '24" level', along: 23.35, y: 1.98 },
  { id: 'peg-mallet', kind: 'hang-mallet', title: 'Rubber mallet', along: 24.05, y: 1.52 },
  // bench B (z 24.7–27.1)
  { id: 'peg-chisels', kind: 'chisel-rack', title: 'Chisel set', along: 25.1, y: 1.62 },
  { id: 'peg-drivers', kind: 'screwdriver-rack', title: 'Screwdrivers', along: 25.55, y: 1.62 },
  { id: 'peg-square', kind: 'hang-square', title: 'Speed square', along: 26.0, y: 1.64 },
  { id: 'peg-tape', kind: 'hang-tape', title: 'Tape measure', along: 26.35, y: 1.66 },
  { id: 'peg-clamp-4', kind: 'hang-clamp', title: 'Bar clamp', along: 26.65, y: 1.5 },
  { id: 'peg-clamp-5', kind: 'hang-clamp', title: 'Bar clamp', along: 26.82, y: 1.5 },
]

/** Construction power tools on the right half of the construction tool wall (S wall, plywood face). */
const POWER_HUNG: { id: string; kind: string; title: string; description: string; along: number; y: number }[] = [
  { id: 'cn-skilsaw', kind: 'worm-saw', title: 'Skilsaw', description: 'Worm-drive circular saw for framing and form boards', along: 22.75, y: 2.08 },
  { id: 'cn-drill', kind: 'power-drill', title: 'Cordless drill', description: 'Drilling and driving on every job', along: 22.38, y: 1.6 },
  { id: 'cn-framing-hammer', kind: 'framing-hammer', title: 'Framing hammer', description: '16" steel, straight claw', along: 22.78, y: 1.5 },
  { id: 'cn-drilling-hammer', kind: 'drilling-hammer', title: 'Drilling hammer', description: '3 lb, for stakes and chisels', along: 23.05, y: 1.46 },
]

/** Floor equipment: [id, kind, title, description, world x, world z, rot, y]. */
const POWER_FLOOR: [string, string, string, string, number, number, number, number?][] = [
  // on the construction bench's lower shelf, blade facing the room
  ['cn-concrete-saw', 'concrete-saw', 'Concrete saw', '14" cut-off saw for slabs, pavers and curbs', 23.35, 33.9, 180, 0.26],
  ['cn-jackhammer', 'jackhammer', 'Jackhammer', 'Breaking out old concrete and footings', 26.05, 34.5, 0],
  ['bay-tiller', 'rototiller', 'Honda rototiller', 'Rear-tine tiller for breaking ground before planting', 12.55, 31.45, -80],
]

const MIGRATIONS: { id: string; run: (L: Layout) => Layout }[] = [
  {
    // Dec 2026: construction tools rebuilt as wall-hung tools, pegboard hand
    // tools as movable items, and a huge vertical US flag on the west wall.
    id: 'hung-tools-and-flag',
    run: (L) => {
      const ids = new Set([...L.items, ...L.wallItems].map((i) => i.id))
      const items: FloorItem[] = []
      const wallItems: WallItem[] = [...L.wallItems]
      for (const it of L.items) {
        if (!NOW_HUNG.has(it.kind)) {
          items.push(it)
          continue
        }
        const spot = CONSTRUCTION[it.id]
        const [x, z] = worldOf(it, L)
        const b = L.building
        // nearest wall for anything not in the table
        const d = { N: z - b.z0, S: b.z1 - z, W: x - b.x0, E: b.x1 - x }
        const wall = (Object.keys(d) as WallId[]).reduce((a, k) => (d[k] < d[a] ? k : a), 'S' as WallId)
        const along = wall === 'N' || wall === 'S' ? x : z
        const { anchor: _a, offset: _o, y: _y, rot: _r, ...rest } = it
        void _a, _o, _y, _r
        wallItems.push(wallItem(rest, spot ? { wall: 'S', ...spot } : { wall, along, y: Math.max(1.2, (it.y ?? 0) + 0.6), inset: 0.05 }, L))
      }
      for (const p of PEGBOARD) {
        if (ids.has(p.id)) continue
        wallItems.push(wallItem({ id: p.id, kind: p.kind }, { wall: 'E', along: p.along, y: p.y, inset: 0.51, title: p.title }, L))
      }
      if (!ids.has('us-flag')) {
        const mid = (L.building.z0 + L.building.z1) / 2
        wallItems.push(wallItem({ id: 'us-flag', kind: 'us-flag' }, { wall: 'W', along: mid, y: 5.2, inset: 0.85 }, L))
      }
      return { ...L, items, wallItems }
    },
  },
  {
    // Dec 2026: more construction tools (Skilsaw, drill, hammers, concrete saw,
    // jackhammer), a Honda tiller by the skid steer, and the studio is now Morris Productions.
    id: 'power-tools-and-tiller',
    run: (L) => {
      const ids = new Set([...L.items, ...L.wallItems].map((i) => i.id))
      const r2 = (v: number) => Math.round(v * 100) / 100
      const items: FloorItem[] = L.items.map((i) => (i.id === 'sebs-productions' && i.title === 'Sebs Productions' ? { ...i, title: 'Morris Productions' } : i))
      const wallItems: WallItem[] = [...L.wallItems]
      for (const t of POWER_HUNG) {
        if (ids.has(t.id)) continue
        wallItems.push(wallItem({ id: t.id, kind: t.kind }, { wall: 'S', along: t.along, y: t.y, inset: 0.505, title: t.title, description: t.description }, L))
      }
      for (const [id, kind, title, description, x, z, rot, y] of POWER_FLOOR) {
        if (ids.has(id)) continue
        const anchor = anchorAt(x, z, L)
        const [cx, cz] = cornerXZ(anchor, L)
        items.push({ id, kind, title, description, rot, ...(y ? { y } : {}), anchor, offset: [r2(x - cx), r2(z - cz)] })
      }
      return { ...L, items, wallItems }
    },
  },
]

export function migrate(L: Layout): Layout {
  let out = L
  for (const m of MIGRATIONS) {
    if (out.migrations?.includes(m.id)) continue
    out = m.run(out)
    out = { ...out, migrations: [...(out.migrations ?? []), m.id] }
  }
  return out
}
