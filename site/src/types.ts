export type Corner = 'NW' | 'NE' | 'SW' | 'SE'
export type WallId = 'N' | 'E' | 'S' | 'W'
export type SectionId = 'projects' | 'experiences' | 'tools'

/**
 * World axes: +X runs west → east (left → right on the floor plan),
 * +Z runs north → south (top → bottom on the floor plan), +Y is up.
 */
export interface Building {
  x0: number
  z0: number
  x1: number
  z1: number
  height: number
}

/** Painted floor lines. Absolute world coordinates. */
export interface Dividers {
  /** Vertical line splitting Projects/Experiences (west) from Tools (east). */
  x: number
  /** Horizontal line splitting Projects (north) from Experiences (south). */
  z: number
}

/** Fields shared by everything placed in the shop. */
export interface PlacedBase {
  id: string
  kind: string
  /** Building corner this item is pinned to. Recomputed whenever it is moved. */
  anchor: Corner
  /** [dx, dz] metres from the anchor corner. */
  offset: [number, number]
  /** Floor items: elevation of the base. Wall items: height of the centre. */
  y?: number
  /** Degrees. Floor items: yaw. Wall items: roll (spin on the wall). */
  rot?: number
  scale?: number
  title?: string
  /** Short "what it is" line shown on hover (tools / skills). */
  description?: string
  /** Content slug (src/content/**). Clicking opens the info panel. */
  content?: string
  /** Clicking opens this URL in a new tab (stickers). */
  url?: string
  /** Main colour override for the model. */
  color?: string
  /** Text printed on stickers / posters / wall titles. */
  label?: string
  /** Image shown on posters / stickers (path under /public). */
  image?: string
}

export type FloorItem = PlacedBase

export interface WallItem extends PlacedBase {
  wall: WallId
  /**
   * Metres out from the wall face (default WALL_INSET). Tools hanging on a
   * pegboard or tool panel that stands off the wall sit on that board's face.
   */
  inset?: number
}

export interface Spawn {
  x: number
  z: number
  /** Degrees. 0 looks north (-Z), -90 looks east (+X). */
  yaw: number
}

export interface Layout {
  version: 1
  building: Building
  dividers: Dividers
  spawn: Spawn
  /** Bridge crane positions as a fraction (0–1) of the building depth. */
  cranes: number[]
  /** Rolling door positions as a fraction (0–1) along the west wall. */
  doors?: number[]
  items: FloorItem[]
  wallItems: WallItem[]
  /** One-time layout migrations already applied (src/data/migrate.ts). */
  migrations?: string[]
}

export type Role = 'exhibit' | 'link' | 'info' | 'decor'

export type Mode = 'intro' | 'play' | 'paused' | 'panel' | 'edit'

export type EditView = 'top' | WallId
