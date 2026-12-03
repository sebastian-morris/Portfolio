import { useStore } from './store'
import { clamp, DEG, findItem, isWallItem, sectionCenter, wallNormal, worldXZ } from './layout'
import { kindDef } from './models/catalog'
import { enterPlay } from './controls'
import type { SectionId } from './types'

/** Facing (radians) for the forward vector (fx, fz). Forward at yaw θ is (-sin θ, -cos θ). */
const yawFor = (fx: number, fz: number) => Math.atan2(-fx, -fz)

/** Stand a couple of metres in front of an item, looking at it. */
export function goToItem(id: string) {
  const st = useStore.getState()
  const L = st.layout
  const item = findItem(L, id)
  if (!item) return
  const [x, z] = worldXZ(item, L)
  const b = L.building
  let fx: number
  let fz: number
  let dist: number
  if (isWallItem(item)) {
    ;[fx, fz] = wallNormal(item.wall)
    dist = 3.2
  } else {
    const r = (item.rot ?? 0) * DEG
    fx = Math.sin(r)
    fz = Math.cos(r)
    dist = (kindDef(item.kind).size[2] * (item.scale ?? 1)) / 2 + 2.2
  }
  const px = clamp(x + fx * dist, b.x0 + 0.8, b.x1 - 0.8)
  const pz = clamp(z + fz * dist, b.z0 + 0.8, b.z1 - 0.8)
  st.requestTeleport({ x: px, z: pz, yaw: yawFor(x - px, z - pz) })
  st.closePanel()
  enterPlay()
}

const FACING: Record<SectionId, number> = { projects: 0, experiences: 180, tools: -90 }

export function goToSection(s: SectionId) {
  const st = useStore.getState()
  const [x, z] = sectionCenter(s, st.layout)
  st.requestTeleport({ x, z, yaw: FACING[s] * DEG })
  enterPlay()
}

/** First layout item that opens a given content entry. */
export function itemForContent(slug: string) {
  const L = useStore.getState().layout
  return [...L.items, ...L.wallItems].find((i) => i.content === slug)
}
