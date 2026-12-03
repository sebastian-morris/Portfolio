import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useThree, type ThreeEvent } from '@react-three/fiber'
import { OrthographicCamera, Text } from '@react-three/drei'
import * as THREE from 'three'
import { useStore } from '../store'
import { allItems, clamp, DEG, isWallItem, round, wallNormal, wallYaw, worldXZ } from '../layout'
import { FONT_BOLD } from '../fonts'
import type { Layout, WallId } from '../types'
import { rotateSelected, SPAWN_ID } from './ops'

export { SPAWN_ID }
const TOP_Y = 40 // handles float above everything in the top view
const MIN_ZONE = 4 // metres a wall must keep from a divider
/** Wall views look from this far in: nearby benches show for context, the rest is behind the camera. */
const WALL_VIEW_DIST = 3.5
/** Screen space taken by the editor chrome (px) so "fit" frames the free area. */
const CHROME = { left: 220, right: 290, top: 50, bottom: 34 }

function viewTarget(L: Layout, view: 'top' | WallId) {
  const b = L.building
  const cx = (b.x0 + b.x1) / 2
  const cz = (b.z0 + b.z1) / 2
  const H = b.height
  const w = b.x1 - b.x0
  const d = b.z1 - b.z0
  switch (view) {
    case 'top':
      return { pos: new THREE.Vector3(cx, 80, cz), look: new THREE.Vector3(cx, 0, cz), up: new THREE.Vector3(0, 0, -1), span: [w, d] }
    case 'N':
      return { pos: new THREE.Vector3(cx, H / 2, b.z0 + WALL_VIEW_DIST), look: new THREE.Vector3(cx, H / 2, b.z0), up: new THREE.Vector3(0, 1, 0), span: [w, H] }
    case 'S':
      return { pos: new THREE.Vector3(cx, H / 2, b.z1 - WALL_VIEW_DIST), look: new THREE.Vector3(cx, H / 2, b.z1), up: new THREE.Vector3(0, 1, 0), span: [w, H] }
    case 'W':
      return { pos: new THREE.Vector3(b.x0 + WALL_VIEW_DIST, H / 2, cz), look: new THREE.Vector3(b.x0, H / 2, cz), up: new THREE.Vector3(0, 1, 0), span: [d, H] }
    case 'E':
      return { pos: new THREE.Vector3(b.x1 - WALL_VIEW_DIST, H / 2, cz), look: new THREE.Vector3(b.x1, H / 2, cz), up: new THREE.Vector3(0, 1, 0), span: [d, H] }
  }
}

/** Orthographic editor camera: wheel = zoom to cursor, right/middle drag = pan. */
function EditorCamera() {
  const view = useStore((s) => s.editView)
  const cam = useRef<THREE.OrthographicCamera>(null)
  const { gl, size } = useThree()

  useEffect(() => {
    const c = cam.current
    if (!c) return
    const t = viewTarget(useStore.getState().layout, view)
    c.position.copy(t.pos)
    c.up.copy(t.up)
    c.lookAt(t.look)
    const availW = Math.max(200, size.width - CHROME.left - CHROME.right)
    const availH = Math.max(200, size.height - CHROME.top - CHROME.bottom)
    c.zoom = Math.min(availW / (t.span[0] + 8), availH / (t.span[1] + 8))
    c.near = 0.1
    c.far = 300
    c.updateMatrixWorld()
    // shift so the building sits in the middle of the free area, not under the panels
    const right = new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 0)
    const up = new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 1)
    c.position
      .addScaledVector(right, (CHROME.right - CHROME.left) / 2 / c.zoom)
      .addScaledVector(up, (CHROME.top - CHROME.bottom) / 2 / c.zoom)
    c.updateProjectionMatrix()
    ;(window as unknown as { __editorCam?: THREE.Camera }).__editorCam = c
    // fit once per view switch
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view])

  useEffect(() => {
    const el = gl.domElement
    let panning: { x: number; y: number } | null = null
    const axes = () => {
      const c = cam.current!
      const right = new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 0)
      const up = new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 1)
      return { right, up }
    }
    const onWheel = (e: WheelEvent) => {
      const c = cam.current
      if (!c) return
      e.preventDefault()
      // Ctrl+wheel rotates the selection 1° per notch; Ctrl+Shift+wheel in 15° steps.
      // (Shift turns the wheel into deltaX in some browsers.)
      if (e.ctrlKey || e.metaKey) {
        const d = e.deltaY !== 0 ? e.deltaY : e.deltaX
        if (d === 0) return
        const step = e.shiftKey ? 15 : 1
        rotateSelected(d < 0 ? step : -step, e.shiftKey)
        return
      }
      const rect = el.getBoundingClientRect()
      const px = e.clientX - rect.left - rect.width / 2
      const py = -(e.clientY - rect.top - rect.height / 2)
      const z0 = c.zoom
      const z1 = clamp(z0 * Math.exp(-e.deltaY * 0.0015), 2, 400)
      const { right, up } = axes()
      const k = 1 / z0 - 1 / z1
      c.position.addScaledVector(right, px * k).addScaledVector(up, py * k)
      c.zoom = z1
      c.updateProjectionMatrix()
    }
    const onDown = (e: PointerEvent) => {
      if (e.button === 1 || e.button === 2) {
        panning = { x: e.clientX, y: e.clientY }
        el.setPointerCapture(e.pointerId)
      }
    }
    const onMove = (e: PointerEvent) => {
      const c = cam.current
      if (!panning || !c) return
      const { right, up } = axes()
      c.position.addScaledVector(right, -(e.clientX - panning.x) / c.zoom).addScaledVector(up, (e.clientY - panning.y) / c.zoom)
      panning = { x: e.clientX, y: e.clientY }
    }
    const onUp = (e: PointerEvent) => {
      if (panning) el.releasePointerCapture(e.pointerId)
      panning = null
    }
    const noMenu = (e: Event) => e.preventDefault()
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('contextmenu', noMenu)
    return () => {
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('contextmenu', noMenu)
    }
  }, [gl])

  return <OrthographicCamera ref={cam} makeDefault />
}

/** A draggable thing in the top view. Reports world (x, z) on a horizontal plane. */
function Handle({
  position,
  onStart,
  onDrag,
  children,
}: {
  position: [number, number, number]
  onStart?: () => void
  onDrag: (x: number, z: number, e: ThreeEvent<PointerEvent>) => void
  children: ReactNode
}) {
  const plane = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), -position[1]))
  const dragging = useRef(false)
  const [hover, setHover] = useState(false)
  return (
    <group
      position={position}
      scale={hover ? 1.08 : 1}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHover(true)
        document.body.style.cursor = 'grab'
      }}
      onPointerOut={() => {
        setHover(false)
        document.body.style.cursor = ''
      }}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        e.stopPropagation()
        dragging.current = true
        useStore.getState().checkpoint()
        onStart?.()
        ;(e.target as unknown as Element).setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        if (!dragging.current) return
        e.stopPropagation()
        const hit = e.ray.intersectPlane(plane.current, new THREE.Vector3())
        if (hit) onDrag(hit.x, hit.z, e)
      }}
      onPointerUp={(e) => {
        dragging.current = false
        ;(e.target as unknown as Element).releasePointerCapture(e.pointerId)
      }}
    >
      {children}
    </group>
  )
}

const HANDLE = '#38bdf8'
const DIVIDER = '#f59e0b'

function Bar({ w, d, color, label }: { w: number; d: number; color: string; label?: string }) {
  return (
    <>
      <mesh>
        <boxGeometry args={[w, 0.2, d]} />
        <meshBasicMaterial color={color} transparent opacity={0.85} />
      </mesh>
      {label && (
        <Text font={FONT_BOLD} fontSize={0.7} color="#0b1220" rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.15, 0]} anchorX="center" anchorY="middle">
          {label}
        </Text>
      )}
    </>
  )
}

function snapV(v: number, e: ThreeEvent<PointerEvent>, step = 0.5) {
  const snap = useStore.getState().snap && !e.nativeEvent.altKey
  return snap ? Math.round(v / step) * step : round(v, 0.05)
}

function TopHandles() {
  const L = useStore((s) => s.layout)
  const update = useStore((s) => s.update)
  const selected = useStore((s) => s.selected)
  const b = L.building
  const dv = L.dividers
  const cx = (b.x0 + b.x1) / 2
  const cz = (b.z0 + b.z1) / 2
  const w = b.x1 - b.x0
  const d = b.z1 - b.z0
  const sp = L.spawn

  const setB = (patch: Partial<Layout['building']>) => update((L) => ({ ...L, building: { ...L.building, ...patch } }))
  const setD = (patch: Partial<Layout['dividers']>) => update((L) => ({ ...L, dividers: { ...L.dividers, ...patch } }))

  return (
    <group>
      {/* walls */}
      <Handle position={[cx, TOP_Y, b.z0 - 0.6]} onDrag={(_, z, e) => setB({ z0: Math.min(snapV(z + 0.6, e), dv.z - MIN_ZONE) })}>
        <Bar w={w * 0.5} d={0.8} color={HANDLE} label="drag wall" />
      </Handle>
      <Handle position={[cx, TOP_Y, b.z1 + 0.6]} onDrag={(_, z, e) => setB({ z1: Math.max(snapV(z - 0.6, e), dv.z + MIN_ZONE) })}>
        <Bar w={w * 0.5} d={0.8} color={HANDLE} label="drag wall" />
      </Handle>
      <Handle position={[b.x0 - 0.6, TOP_Y, cz]} onDrag={(x, _, e) => setB({ x0: Math.min(snapV(x + 0.6, e), dv.x - MIN_ZONE) })}>
        <group rotation={[0, Math.PI / 2, 0]}>
          <Bar w={d * 0.5} d={0.8} color={HANDLE} label="drag wall" />
        </group>
      </Handle>
      <Handle position={[b.x1 + 0.6, TOP_Y, cz]} onDrag={(x, _, e) => setB({ x1: Math.max(snapV(x - 0.6, e), dv.x + MIN_ZONE) })}>
        <group rotation={[0, Math.PI / 2, 0]}>
          <Bar w={d * 0.5} d={0.8} color={HANDLE} label="drag wall" />
        </group>
      </Handle>

      {/* dividers: small grab tabs so they don't swallow clicks on items */}
      <Handle position={[dv.x, TOP_Y, b.z1 + 2.2]} onDrag={(x, _, e) => setD({ x: clamp(snapV(x, e), b.x0 + MIN_ZONE, b.x1 - MIN_ZONE) })}>
        <Bar w={1.4} d={2.4} color={DIVIDER} label="↔" />
      </Handle>
      <Handle position={[dv.x, TOP_Y, b.z0 - 2.2]} onDrag={(x, _, e) => setD({ x: clamp(snapV(x, e), b.x0 + MIN_ZONE, b.x1 - MIN_ZONE) })}>
        <Bar w={1.4} d={2.4} color={DIVIDER} label="↔" />
      </Handle>
      <Handle position={[b.x0 - 2.2, TOP_Y, dv.z]} onDrag={(_, z, e) => setD({ z: clamp(snapV(z, e), b.z0 + MIN_ZONE, b.z1 - MIN_ZONE) })}>
        <Bar w={2.4} d={1.4} color={DIVIDER} label="↕" />
      </Handle>
      {/* divider preview lines */}
      <mesh position={[dv.x, TOP_Y - 1, cz]}>
        <boxGeometry args={[0.08, 0.05, d + 4.4]} />
        <meshBasicMaterial color={DIVIDER} />
      </mesh>
      <mesh position={[(b.x0 - 2.2 + dv.x) / 2, TOP_Y - 1, dv.z]}>
        <boxGeometry args={[dv.x - b.x0 + 2.2, 0.05, 0.08]} />
        <meshBasicMaterial color={DIVIDER} />
      </mesh>

      {/* cranes */}
      {L.cranes.map((t, i) => (
        <Handle
          key={i}
          position={[b.x1 + 2.4, TOP_Y, b.z0 + d * t]}
          onDrag={(_, z) =>
            update((L) => ({ ...L, cranes: L.cranes.map((c, j) => (j === i ? clamp(round((z - b.z0) / d, 0.005), 0.04, 0.96) : c)) }))
          }
        >
          <Bar w={2.2} d={1.6} color="#f3b92f" label={`crane ${i + 1}`} />
        </Handle>
      ))}

      {/* rolling doors (west wall) */}
      {(L.doors ?? [0.25, 0.75]).map((t, i) => (
        <Handle
          key={`door${i}`}
          position={[b.x0 - 4.2, TOP_Y, b.z0 + d * t]}
          onDrag={(_, z) =>
            update((L) => ({
              ...L,
              doors: (L.doors ?? [0.25, 0.75]).map((c, j) => (j === i ? clamp(round((z - b.z0) / d, 0.005), 0.08, 0.92) : c)),
            }))
          }
        >
          <Bar w={1.6} d={5.4} color="#94a3b8" label={`door ${i + 1}`} />
        </Handle>
      ))}

      {/* spawn point */}
      <Handle
        position={[sp.x, TOP_Y, sp.z]}
        onStart={() => useStore.getState().select(SPAWN_ID)}
        onDrag={(x, z, e) =>
          update((L) => ({
            ...L,
            spawn: { ...L.spawn, x: clamp(snapV(x, e, 0.25), b.x0 + 0.6, b.x1 - 0.6), z: clamp(snapV(z, e, 0.25), b.z0 + 0.6, b.z1 - 0.6) },
          }))
        }
      >
        <group rotation={[0, sp.yaw * DEG, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.9, 32]} />
            <meshBasicMaterial color={selected === SPAWN_ID ? '#22c55e' : '#16a34a'} transparent opacity={0.9} />
          </mesh>
          {/* arrow points along view direction (-Z at yaw 0) */}
          <mesh position={[0, 0.1, -1.2]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
            <circleGeometry args={[0.6, 3]} />
            <meshBasicMaterial color="#22c55e" />
          </mesh>
          <Text font={FONT_BOLD} fontSize={0.42} color="#052e16" rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.15, 0]} anchorX="center" anchorY="middle">
            SPAWN
          </Text>
        </group>
      </Handle>
    </group>
  )
}

/** Plane coordinates for the current view: (u, v) = (x, z) from the top, (along, height) on a wall. */
function viewCoords(view: 'top' | WallId, p: THREE.Vector3): [number, number] {
  if (view === 'top') return [p.x, p.z]
  return [view === 'N' || view === 'S' ? p.x : p.z, p.y]
}

/**
 * Left-drag on empty space draws a selection box; everything whose origin is
 * inside gets selected (Shift adds to the current selection). A plain click on
 * empty space clears the selection.
 */
function BoxSelect() {
  const view = useStore((s) => s.editView)
  const L = useStore((s) => s.layout)
  const [box, setBox] = useState<{ a: THREE.Vector3; b: THREE.Vector3 } | null>(null)
  const startPx = useRef<{ x: number; y: number } | null>(null)
  const b = L.building
  const cx = (b.x0 + b.x1) / 2
  const cz = (b.z0 + b.z1) / 2

  // The catcher sits *behind* everything clickable, so items and handles win.
  let catcher: { pos: [number, number, number]; rot: [number, number, number]; size: [number, number] }
  let plane: THREE.Plane
  if (view === 'top') {
    catcher = { pos: [cx, -0.05, cz], rot: [-Math.PI / 2, 0, 0], size: [b.x1 - b.x0 + 60, b.z1 - b.z0 + 60] }
    plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  } else {
    const [nx, nz] = wallNormal(view)
    const wx = view === 'W' ? b.x0 : view === 'E' ? b.x1 : cx
    const wz = view === 'N' ? b.z0 : view === 'S' ? b.z1 : cz
    const span = view === 'N' || view === 'S' ? b.x1 - b.x0 : b.z1 - b.z0
    catcher = { pos: [wx - nx * 0.05, b.height / 2, wz - nz * 0.05], rot: [0, wallYaw(view), 0], size: [span + 60, b.height + 60] }
    plane = new THREE.Plane().setFromNormalAndCoplanarPoint(new THREE.Vector3(nx, 0, nz), new THREE.Vector3(wx, 0, wz))
  }

  const finish = (shift: boolean) => {
    const st = useStore.getState()
    const bx = box
    setBox(null)
    if (!bx) return
    const [u0, v0] = viewCoords(view, bx.a)
    const [u1, v1] = viewCoords(view, bx.b)
    const [ua, ub] = [Math.min(u0, u1), Math.max(u0, u1)]
    const [va, vb] = [Math.min(v0, v1), Math.max(v0, v1)]
    const L = st.layout
    const ids = allItems(L)
      .filter((it) => (view === 'top' ? true : isWallItem(it) && it.wall === view))
      .filter((it) => {
        const [x, z] = worldXZ(it, L)
        const [u, v] = viewCoords(view, new THREE.Vector3(x, it.y ?? 2.4, z))
        return u >= ua && u <= ub && v >= va && v <= vb
      })
      .map((it) => it.id)
    st.selectMany(ids, shift)
  }

  // rectangle visual
  let rect: ReactNode = null
  if (box) {
    const [u0, v0] = viewCoords(view, box.a)
    const [u1, v1] = viewCoords(view, box.b)
    const w = Math.max(0.01, Math.abs(u1 - u0))
    const h = Math.max(0.01, Math.abs(v1 - v0))
    const mu = (u0 + u1) / 2
    const mv = (v0 + v1) / 2
    let pos: [number, number, number]
    let rot: [number, number, number]
    if (view === 'top') {
      pos = [mu, TOP_Y - 2, mv]
      rot = [-Math.PI / 2, 0, 0]
    } else {
      const [nx, nz] = wallNormal(view)
      const wx = view === 'W' ? b.x0 : view === 'E' ? b.x1 : mu
      const wz = view === 'N' ? b.z0 : view === 'S' ? b.z1 : mu
      pos = [wx + nx * 0.8, mv, wz + nz * 0.8]
      rot = [0, wallYaw(view), 0]
    }
    rect = (
      <group position={pos} rotation={rot}>
        <mesh renderOrder={10}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.16} depthTest={false} depthWrite={false} />
        </mesh>
        <lineSegments renderOrder={11}>
          <edgesGeometry args={[new THREE.PlaneGeometry(w, h)]} />
          <lineBasicMaterial color="#38bdf8" depthTest={false} />
        </lineSegments>
      </group>
    )
  }

  return (
    <>
      <mesh
        position={catcher.pos}
        rotation={catcher.rot}
        onPointerDown={(e) => {
          if (e.button !== 0) return
          e.stopPropagation()
          const hit = e.ray.intersectPlane(plane, new THREE.Vector3())
          if (!hit) return
          startPx.current = { x: e.nativeEvent.clientX, y: e.nativeEvent.clientY }
          setBox({ a: hit, b: hit.clone() })
          ;(e.target as unknown as Element).setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (!box) return
          const hit = e.ray.intersectPlane(plane, new THREE.Vector3())
          if (hit) setBox({ a: box.a, b: hit })
        }}
        onPointerUp={(e) => {
          if (!box) return
          ;(e.target as unknown as Element).releasePointerCapture(e.pointerId)
          const s = startPx.current
          const moved = s ? Math.hypot(e.nativeEvent.clientX - s.x, e.nativeEvent.clientY - s.y) : 0
          if (moved < 4) {
            setBox(null)
            if (!e.nativeEvent.shiftKey) useStore.getState().select(null)
            return
          }
          finish(e.nativeEvent.shiftKey)
        }}
      >
        <planeGeometry args={catcher.size} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {rect}
    </>
  )
}

export default function EditorScene() {
  const view = useStore((s) => s.editView)
  return (
    <>
      <EditorCamera />
      <BoxSelect />
      {view === 'top' && <TopHandles />}
    </>
  )
}
