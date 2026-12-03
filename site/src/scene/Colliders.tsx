import { CuboidCollider, RigidBody } from '@react-three/rapier'
import { useStore } from '../store'
import { collides, kindDef } from '../models/catalog'
import { DEG, WALL_THICKNESS, worldXZ } from '../layout'

/**
 * Static physics for the building and every solid floor item (one box per
 * item from its catalog footprint). Remounted whenever the layout changes;
 * only mounted outside the editor.
 */
export function Colliders() {
  const L = useStore((s) => s.layout)
  const b = L.building
  const w = b.x1 - b.x0
  const d = b.z1 - b.z0
  const cx = (b.x0 + b.x1) / 2
  const cz = (b.z0 + b.z1) / 2
  const T = WALL_THICKNESS
  const H = b.height
  const key = JSON.stringify([b, L.items.map((i) => [i.kind, i.anchor, i.offset, i.rot, i.scale, i.y])])

  return (
    <RigidBody key={key} type="fixed" colliders={false}>
      {/* floor + ceiling */}
      <CuboidCollider args={[w / 2 + 2, 0.5, d / 2 + 2]} position={[cx, -0.5, cz]} />
      <CuboidCollider args={[w / 2 + 2, 0.5, d / 2 + 2]} position={[cx, H + 0.5, cz]} />
      {/* walls */}
      <CuboidCollider args={[w / 2 + T, H / 2, T / 2]} position={[cx, H / 2, b.z0 - T / 2]} />
      <CuboidCollider args={[w / 2 + T, H / 2, T / 2]} position={[cx, H / 2, b.z1 + T / 2]} />
      <CuboidCollider args={[T / 2, H / 2, d / 2 + T]} position={[b.x0 - T / 2, H / 2, cz]} />
      <CuboidCollider args={[T / 2, H / 2, d / 2 + T]} position={[b.x1 + T / 2, H / 2, cz]} />
      {L.items
        .filter((i) => collides(i.kind))
        .map((i) => {
          const def = kindDef(i.kind)
          const s = i.scale ?? 1
          const [x, z] = worldXZ(i, L)
          const y = i.y ?? def.y ?? 0
          const [sw, sh, sd] = def.size
          // rotate the model-space footprint centre into world space
          const [ox, oz] = def.center ?? [0, 0]
          const r = (i.rot ?? 0) * DEG
          const wx = x + (ox * Math.cos(r) + oz * Math.sin(r)) * s
          const wz = z + (-ox * Math.sin(r) + oz * Math.cos(r)) * s
          return (
            <CuboidCollider
              key={i.id}
              args={[(sw * s) / 2, (sh * s) / 2, (sd * s) / 2]}
              position={[wx, y + (sh * s) / 2, wz]}
              rotation={[0, (i.rot ?? 0) * DEG, 0]}
            />
          )
        })}
    </RigidBody>
  )
}
