import { memo, useEffect, useMemo, useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { Select } from '@react-three/postprocessing'
import * as THREE from 'three'
import { useStore } from '../store'
import { kindDef } from '../models/catalog'
import { LitProvider, type Lit } from '../models/toon'
import { DEG, findItem, isWallItem, placeAt, roleOf, round, wallYaw, worldXZ } from '../layout'
import { registry } from './registry'
import { Merged } from './Merged'
import { moveGroup, type DragStart } from '../editor/ops'
import type { FloorItem, Layout, WallItem } from '../types'

const HOVER_SCALE = 1.07

/** All floor + wall items. */
export function Items() {
  const floorIds = useStore((s) => s.layout.items.map((i) => i.id).join('|'))
  const wallIds = useStore((s) => s.layout.wallItems.map((i) => i.id).join('|'))
  return (
    <>
      {floorIds.split('|').filter(Boolean).map((id) => <PlacedItem key={id} id={id} />)}
      {wallIds.split('|').filter(Boolean).map((id) => (
        <PlacedItem key={id} id={id} />
      ))}
    </>
  )
}

interface Drag {
  plane: THREE.Plane
  start: THREE.Vector3
  x: number
  z: number
  y: number
  /** Everything that moves with this drag (the item itself, or its whole selected group). */
  group: DragStart[]
}

const PlacedItem = memo(function PlacedItem({ id }: { id: string }) {
  const item = useStore((s) => findItem(s.layout, id)) as FloorItem | WallItem | undefined
  const building = useStore((s) => s.layout.building)
  const mode = useStore((s) => s.mode)
  const editView = useStore((s) => s.editView)
  const hovered = useStore((s) => s.hovered === id)
  const selected = useStore((s) => s.mode === 'edit' && s.selection.includes(id))
  const outer = useRef<THREE.Group>(null)
  const inner = useRef<THREE.Group>(null)
  const drag = useRef<Drag | null>(null)

  // register for raycasting
  useEffect(() => {
    const g = inner.current
    if (!g) return
    g.userData.itemId = id
    registry.set(id, g)
    return () => {
      registry.delete(id)
    }
  }, [id])

  const def = item ? kindDef(item.kind) : null
  const role = item ? roleOf(item) : 'decor'
  const interactive = role !== 'decor'
  // things that open something glow yellow; label-only things just lift white
  const clickable = role === 'exhibit' || role === 'link'
  const lit: Lit = selected ? true : hovered && interactive ? (clickable ? 'open' : 'info') : false

  // positions only depend on the building corners, so items don't re-render on unrelated edits
  const [x, z] = useMemo(() => (item ? worldXZ(item, { building } as Layout) : [0, 0]), [item, building])

  // smooth hover "pop"
  useFrame((_, dt) => {
    const g = inner.current
    if (!g) return
    const target = hovered && clickable ? HOVER_SCALE : 1
    const k = 1 - Math.exp(-dt * 14)
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, target, k))
  })

  if (!item || !def) return null

  const wall = isWallItem(item)
  const s = item.scale ?? 1
  const y = item.y ?? def.y ?? (wall ? 2.4 : 0)
  const rot = (item.rot ?? 0) * DEG

  // ---------- editor dragging ----------
  // floor items are only draggable from the top view; wall views show them for context
  const editing = mode === 'edit' && (editView === 'top' || wall)
  const onDown = (e: ThreeEvent<PointerEvent>) => {
    if (!editing || e.button !== 0) return
    e.stopPropagation()
    const st = useStore.getState()
    // Shift-click adds/removes from the selection without dragging
    if (e.nativeEvent.shiftKey) {
      st.toggleSelect(id)
      return
    }
    // clicking a member of the current group drags the whole group
    if (st.selection.includes(id)) useStore.setState({ selected: id })
    else st.select(id)
    const view = st.editView
    let plane: THREE.Plane
    if (view === 'top') plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -y)
    else {
      const n = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), wallYaw(view))
      plane = new THREE.Plane().setFromNormalAndCoplanarPoint(n, new THREE.Vector3(x, y, z))
    }
    const start = e.ray.intersectPlane(plane, new THREE.Vector3())
    if (!start) return
    st.checkpoint()
    const L = st.layout
    const group: DragStart[] = useStore
      .getState()
      .selection.map((gid) => findItem(L, gid))
      .filter((it): it is FloorItem | WallItem => !!it)
      .map((it) => {
        const [gx, gz] = worldXZ(it, L)
        return { id: it.id, x: gx, z: gz, y: it.y ?? kindDef(it.kind).y ?? (isWallItem(it) ? 2.4 : 0) }
      })
    drag.current = { plane, start, x, z, y, group }
    ;(e.target as unknown as Element).setPointerCapture(e.pointerId)
  }
  const onMove = (e: ThreeEvent<PointerEvent>) => {
    const d = drag.current
    if (!d) return
    e.stopPropagation()
    const hit = e.ray.intersectPlane(d.plane, new THREE.Vector3())
    if (!hit) return
    const st = useStore.getState()
    const snap = st.snap && !e.nativeEvent.altKey
    const step = wall ? 0.1 : 0.25
    const q = (v: number) => (snap ? Math.round(v / step) * step : round(v))
    // snap the grabbed item's position, then move every group member by the same offset
    const dx = q(d.x + hit.x - d.start.x) - d.x
    const dz = q(d.z + hit.z - d.start.z) - d.z
    const dy = st.editView !== 'top' ? Math.max(0.2, q(d.y + hit.y - d.start.y)) - d.y : null
    if (d.group.length > 1) {
      moveGroup(d.group, dx, dz, dy)
      return
    }
    const cur = findItem(st.layout, id)
    if (!cur) return
    const moved = placeAt(cur, d.x + dx, d.z + dz, st.layout)
    if (wall && dy !== null) moved.y = d.y + dy
    st.updateItem(id, moved)
  }
  const onUp = (e: ThreeEvent<PointerEvent>) => {
    if (!drag.current) return
    drag.current = null
    ;(e.target as unknown as Element).releasePointerCapture(e.pointerId)
  }

  const labelY = wall ? y + (def.size[1] * s) / 2 + 0.3 : y + def.size[1] * s + 0.35
  const showLabel = hovered && interactive && mode === 'play'

  // re-bake merged geometry only when something visual changes (not on moves)
  const bakeKey = `${lit === false ? 0 : lit}|${item.kind}|${item.color ?? ''}|${item.label ?? ''}|${item.image ?? ''}|${wall ? item.wall : ''}`
  const content = (
    <group ref={inner}>
      <group scale={s}>
        <LitProvider lit={lit}>
          <Merged bakeKey={bakeKey}>
            <def.C item={item} />
          </Merged>
        </LitProvider>
      </group>
    </group>
  )

  return (
    <group ref={outer} position={[x, 0, z]}>
      <group
        position={[0, y, 0]}
        rotation={wall ? [0, wallYaw(item.wall), 0] : [0, rot, 0]}
        onPointerDown={editing ? onDown : undefined}
        onPointerMove={editing ? onMove : undefined}
        onPointerUp={editing ? onUp : undefined}
      >
        {wall ? (
          <group rotation={[0, 0, rot]}>
            <Select enabled={lit !== false}>{content}</Select>
          </group>
        ) : (
          <Select enabled={lit !== false}>{content}</Select>
        )}
        {selected && !wall && <Footprint size={def.size} s={s} center={def.center} />}
      </group>
      {showLabel && (
        <Html position={[0, labelY, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div className={`label label-${role}`}>
            <div className="label-title">{item.title ?? def.label}</div>
            {item.description && <div className="label-desc">{item.description}</div>}
            <div className="label-hint">
              {role === 'exhibit' ? 'Click to open' : role === 'link' ? 'Click to visit site ↗' : ''}
            </div>
          </div>
        </Html>
      )}
    </group>
  )
})

function Footprint({ size, s, center = [0, 0] }: { size: [number, number, number]; s: number; center?: [number, number] }) {
  const w = size[0] * s
  const d = size[2] * s
  return (
    <group position={[center[0] * s, 0.03, center[1] * s]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w, d]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.22} depthWrite={false} />
      </mesh>
      {/* front marker */}
      <mesh position={[0, 0.01, d / 2 + 0.25]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]}>
        <circleGeometry args={[0.15, 3]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>
    </group>
  )
}
