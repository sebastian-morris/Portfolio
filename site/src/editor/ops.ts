// Editor operations that act on the current selection (one item or a box-selected group).
import { useStore } from '../store'
import { DEG, findItem, isWallItem, placeAt, round, uid, worldXZ } from '../layout'
import type { FloorItem, Layout, WallId, WallItem } from '../types'

export const SPAWN_ID = '__spawn'

type AnyItem = FloorItem | WallItem

export function normDeg(d: number) {
  return round(((((d + 180) % 360) + 360) % 360) - 180, 0.1)
}

/** Replace every item whose id is in `next` (one layout update, so one undo step). */
function patchItems(L: Layout, next: Map<string, AnyItem>): Layout {
  return {
    ...L,
    items: L.items.map((i) => (next.get(i.id) as FloorItem | undefined) ?? i),
    wallItems: L.wallItems.map((i) => (next.get(i.id) as WallItem | undefined) ?? i),
  }
}

function selectedItems(): AnyItem[] {
  const st = useStore.getState()
  return st.selection.map((id) => findItem(st.layout, id)).filter((i): i is AnyItem => !!i)
}

let lastRotate = 0

/**
 * Rotate the selection. One item spins in place; a group swings around its
 * centre so the arrangement keeps its shape. `snap` lands a single item on
 * multiples of the step (used for the 15° mode).
 */
export function rotateSelected(deg: number, snap = false) {
  const st = useStore.getState()
  // wheel bursts collapse into a single undo step
  const now = performance.now()
  const checkpoint = now - lastRotate > 600
  lastRotate = now
  const turn = (r: number) => normDeg(snap ? Math.round((r + deg) / Math.abs(deg)) * Math.abs(deg) : r + deg)

  if (st.selected === SPAWN_ID) {
    st.update((L) => ({ ...L, spawn: { ...L.spawn, yaw: turn(L.spawn.yaw) } }), checkpoint)
    return
  }
  const items = selectedItems()
  if (!items.length) return
  if (items.length === 1) {
    st.updateItem(items[0].id, (i) => ({ ...i, rot: turn(i.rot ?? 0) }), checkpoint)
    return
  }
  const L = st.layout
  const floor = items.filter((i) => !isWallItem(i))
  const pts = floor.map((i) => worldXZ(i, L))
  const cx = pts.reduce((a, p) => a + p[0], 0) / Math.max(1, pts.length)
  const cz = pts.reduce((a, p) => a + p[1], 0) / Math.max(1, pts.length)
  const c = Math.cos(deg * DEG)
  const s = Math.sin(deg * DEG)
  const next = new Map<string, AnyItem>()
  floor.forEach((it, k) => {
    const dx = pts[k][0] - cx
    const dz = pts[k][1] - cz
    // same convention as Object3D.rotation.y
    const moved = placeAt(it, cx + dx * c + dz * s, cz - dx * s + dz * c, L)
    next.set(it.id, { ...moved, rot: normDeg((it.rot ?? 0) + deg) })
  })
  st.update((L) => patchItems(L, next), checkpoint)
}

/** Nudge the selection: screen-right/up in the current view. */
export function nudgeSelected(dx: number, dy: number) {
  const st = useStore.getState()
  const view = st.editView
  if (st.selected === SPAWN_ID) {
    st.update((L) => ({ ...L, spawn: { ...L.spawn, x: round(L.spawn.x + dx), z: round(L.spawn.z - dy) } }), true)
    return
  }
  const items = selectedItems()
  if (!items.length) return
  const L = st.layout
  const along: Record<WallId, [number, number]> = { N: [1, 0], S: [-1, 0], W: [0, -1], E: [0, 1] }
  const next = new Map<string, AnyItem>()
  for (const it of items) {
    const [x, z] = worldXZ(it, L)
    if (view === 'top') next.set(it.id, placeAt(it, x + dx, z - dy, L))
    else {
      const [ax, az] = along[view]
      const moved = placeAt(it, x + ax * dx, z + az * dx, L)
      if (isWallItem(moved)) moved.y = Math.max(0.2, round((it.y ?? 2.4) + dy))
      next.set(it.id, moved)
    }
  }
  st.update((L) => patchItems(L, next), true)
}

/**
 * Move a dragged group: every member gets the same world offset from where
 * the drag started. Wall members stay on their wall (placeAt clamps them).
 */
export interface DragStart {
  id: string
  x: number
  z: number
  y: number
}
export function moveGroup(starts: DragStart[], dx: number, dz: number, dy: number | null) {
  const st = useStore.getState()
  const L = st.layout
  const next = new Map<string, AnyItem>()
  for (const s of starts) {
    const it = findItem(L, s.id)
    if (!it) continue
    const moved = placeAt(it, s.x + dx, s.z + dz, L)
    if (dy !== null && isWallItem(moved)) moved.y = Math.max(0.2, round(s.y + dy, 0.01))
    next.set(it.id, moved)
  }
  st.update((L) => patchItems(L, next))
}

export function removeSelected() {
  const st = useStore.getState()
  const ids = new Set(st.selection)
  if (!ids.size) return
  st.update((L) => ({ ...L, items: L.items.filter((i) => !ids.has(i.id)), wallItems: L.wallItems.filter((i) => !ids.has(i.id)) }), true)
  st.select(null)
}

export function duplicateSelected() {
  const st = useStore.getState()
  const L = st.layout
  const items = selectedItems()
  if (!items.length) return
  const copies = items.map((it) => {
    const [x, z] = worldXZ(it, L)
    return placeAt({ ...structuredClone(it), id: uid(it.kind) }, x + 0.6, z + 0.6, L)
  })
  st.update(
    (L) => ({
      ...L,
      items: [...L.items, ...(copies.filter((c) => !isWallItem(c)) as FloorItem[])],
      wallItems: [...L.wallItems, ...(copies.filter(isWallItem) as WallItem[])],
    }),
    true,
  )
  st.selectMany(copies.map((c) => c.id))
}
