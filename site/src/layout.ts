import type { Corner, FloorItem, Layout, PlacedBase, Role, SectionId, WallId, WallItem } from './types'

export const WALL_INSET = 0.22 // wall items sit just proud of the inner wall face
export const WALL_THICKNESS = 0.4

export function sectionAt(x: number, z: number, L: Layout): SectionId {
  if (x >= L.dividers.x) return 'tools'
  return z < L.dividers.z ? 'projects' : 'experiences'
}

/**
 * Anchoring rule from the brief:
 *  - Projects pin to the building's NW corner
 *  - Experiences pin to the SW corner
 *  - Tools is split: pin to whichever east corner (NE / SE) is closer
 * Moving a wall therefore drags along only the items pinned to its corners.
 */
export function anchorFor(x: number, z: number, L: Layout): Corner {
  const s = sectionAt(x, z, L)
  if (s === 'projects') return 'NW'
  if (s === 'experiences') return 'SW'
  const mid = (L.building.z0 + L.building.z1) / 2
  return z < mid ? 'NE' : 'SE'
}

export function cornerPos(c: Corner, L: Layout): [number, number] {
  const b = L.building
  switch (c) {
    case 'NW':
      return [b.x0, b.z0]
    case 'NE':
      return [b.x1, b.z0]
    case 'SW':
      return [b.x0, b.z1]
    case 'SE':
      return [b.x1, b.z1]
  }
}

export function isWallItem(item: PlacedBase): item is WallItem {
  return (item as WallItem).wall !== undefined
}

/** World [x, z] of an item (wall items are snapped onto their wall plane). */
export function worldXZ(item: PlacedBase, L: Layout): [number, number] {
  const [cx, cz] = cornerPos(item.anchor, L)
  let x = cx + item.offset[0]
  let z = cz + item.offset[1]
  if (isWallItem(item)) {
    const b = L.building
    const pad = 0.3
    const inset = item.inset ?? WALL_INSET
    switch (item.wall) {
      case 'N':
        z = b.z0 + inset
        x = clamp(x, b.x0 + pad, b.x1 - pad)
        break
      case 'S':
        z = b.z1 - inset
        x = clamp(x, b.x0 + pad, b.x1 - pad)
        break
      case 'W':
        x = b.x0 + inset
        z = clamp(z, b.z0 + pad, b.z1 - pad)
        break
      case 'E':
        x = b.x1 - inset
        z = clamp(z, b.z0 + pad, b.z1 - pad)
        break
    }
  }
  return [x, z]
}

/** Return a copy of `item` moved to world (x, z), re-anchored per the rule above. */
export function placeAt<T extends PlacedBase>(item: T, x: number, z: number, L: Layout): T {
  const b = L.building
  if (isWallItem(item)) {
    // keep the point on the wall line so anchor selection is sensible
    if (item.wall === 'N') z = b.z0 + WALL_INSET
    if (item.wall === 'S') z = b.z1 - WALL_INSET
    if (item.wall === 'W') x = b.x0 + WALL_INSET
    if (item.wall === 'E') x = b.x1 - WALL_INSET
  } else {
    x = clamp(x, b.x0 + 0.2, b.x1 - 0.2)
    z = clamp(z, b.z0 + 0.2, b.z1 - 0.2)
  }
  const anchor = anchorFor(x, z, L)
  const [cx, cz] = cornerPos(anchor, L)
  return { ...item, anchor, offset: [round(x - cx), round(z - cz)] }
}

/** Yaw (radians) that makes a wall item face into the room. */
export function wallYaw(w: WallId): number {
  switch (w) {
    case 'N':
      return 0
    case 'S':
      return Math.PI
    case 'W':
      return Math.PI / 2
    case 'E':
      return -Math.PI / 2
  }
}

/** Unit vector pointing from the wall into the room. */
export function wallNormal(w: WallId): [number, number] {
  switch (w) {
    case 'N':
      return [0, 1]
    case 'S':
      return [0, -1]
    case 'W':
      return [1, 0]
    case 'E':
      return [-1, 0]
  }
}

export function roleOf(item: PlacedBase): Role {
  if (item.content) return 'exhibit'
  if (item.url) return 'link'
  if (item.description || item.title) return 'info'
  return 'decor'
}

export function allItems(L: Layout): (FloorItem | WallItem)[] {
  return [...L.items, ...L.wallItems]
}

export function findItem(L: Layout, id: string): FloorItem | WallItem | undefined {
  return L.items.find((i) => i.id === id) ?? L.wallItems.find((i) => i.id === id)
}

export function sectionCenter(s: SectionId, L: Layout): [number, number] {
  const b = L.building
  const d = L.dividers
  if (s === 'projects') return [(b.x0 + d.x) / 2, (b.z0 + d.z) / 2]
  if (s === 'experiences') return [(b.x0 + d.x) / 2, (d.z + b.z1) / 2]
  return [(d.x + b.x1) / 2, (b.z0 + b.z1) / 2]
}

export function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v))
}

export function round(v: number, step = 0.01) {
  return Math.round(v / step) * step
}

export const DEG = Math.PI / 180

export function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 7)}`
}

/** Positions of the wall columns along each wall (x for N/S, z for E/W). Shared by the shell and painted titles. */
export const COLUMN_SPACING = 7.5
export const COLUMN_SIZE = 0.44
export function columnsAlong(L: Layout, wall: WallId): number[] {
  const b = L.building
  const spaced = (a: number, z: number) => {
    const n = Math.max(1, Math.round((z - a) / COLUMN_SPACING))
    return Array.from({ length: n + 1 }, (_, i) => a + ((z - a) * i) / n)
  }
  if (wall === 'E' || wall === 'W') return spaced(b.z0, b.z1)
  return spaced(b.x0, b.x1)
}
