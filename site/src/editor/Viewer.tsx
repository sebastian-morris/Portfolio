// Dev-only model viewer: /?viewer=kind1,kind2&view=front|side|iso|top&gap=1.2
// Lays the listed catalog kinds out in a row on a grid so models can be
// screenshotted and compared against reference photos.
import { Canvas } from '@react-three/fiber'
import { OrthographicCamera, PerspectiveCamera } from '@react-three/drei'
import { Selection } from '@react-three/postprocessing'
import { Warehouse } from '../scene/Warehouse'
import { Items } from '../scene/Placed'
import { kindDef } from '../models/catalog'
import { LitProvider } from '../models/toon'
import type { PlacedBase } from '../types'

/** /?viewer=@scene&cam=x,y,z&look=x,y,z&fov=60 — the real shop from a fixed camera. */
function SceneShot({ q }: { q: URLSearchParams }) {
  const v = (k: string, d: string) => (q.get(k) ?? d).split(',').map(Number) as [number, number, number]
  const cam = v('cam', '15,1.7,18')
  const look = v('look', '15,1.7,10')
  return (
    <div style={{ position: 'fixed', inset: 0 }}>
      <Canvas flat dpr={1} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <PerspectiveCamera makeDefault position={cam} fov={Number(q.get('fov') ?? 60)} near={0.05} far={250} onUpdate={(c) => c.lookAt(...look)} />
        <color attach="background" args={['#cfe3f2']} />
        <hemisphereLight args={['#ffffff', '#b8ab96', 1.65]} />
        <directionalLight position={[12, 30, 8]} intensity={1.55} />
        <directionalLight position={[-10, 6, -14]} intensity={0.35} />
        <Selection>
          <Warehouse hideOverhead={false} />
          <Items />
        </Selection>
      </Canvas>
    </div>
  )
}

export default function Viewer() {
  const q = new URLSearchParams(location.search)
  if (q.get('viewer') === '@scene') return <SceneShot q={q} />
  const kinds = (q.get('viewer') ?? '').split(',').filter(Boolean)
  const view = q.get('view') ?? 'iso'
  const defs = kinds.map((k) => ({ k, d: kindDef(k) }))
  const gap = Number(q.get('gap') ?? 0.3)
  // lay out along X by footprint width (hanging tools: by their drawn width)
  let x = 0
  const placed = defs.map(({ k, d }) => {
    const w = Math.max(d.size[0], 0.1)
    const px = x + w / 2
    x += w + gap
    return { k, d, px }
  })
  const span = Math.max(x - gap, 0.5)
  const tall = Math.max(0.3, ...defs.map(({ d }) => d.size[1] + (d.y && d.y < 1.5 ? 0 : 0)))
  const cx = span / 2
  const cy = tall / 2
  const dist = 20
  const pos: [number, number, number] =
    view === 'front' ? [cx, cy, dist] : view === 'side' ? [cx + dist, cy, 0] : view === 'top' ? [cx, dist, 0.001] : [cx + dist * 0.55, cy + dist * 0.45, dist * 0.7]
  const zoom = Math.min(innerWidth / (span * 1.15), innerHeight / (tall * 1.4))
  return (
    <div style={{ position: 'fixed', inset: 0, background: '#e8edf2' }}>
      <Canvas flat dpr={1} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <OrthographicCamera makeDefault position={pos} zoom={zoom} near={0.01} far={200} onUpdate={(c) => c.lookAt(cx, cy, 0)} />
        <color attach="background" args={['#e8edf2']} />
        <hemisphereLight args={['#ffffff', '#b8ab96', 1.65]} />
        <directionalLight position={[12, 30, 8]} intensity={1.55} />
        <directionalLight position={[-10, 6, -14]} intensity={0.35} />
        <gridHelper args={[40, 400, '#9aa4ae', '#cfd6dd']} position={[cx, 0, 0]} />
        <mesh position={[cx, cy, -0.6]}>
          <planeGeometry args={[span + 4, tall + 4]} />
          <meshBasicMaterial color="#f4f6f8" />
        </mesh>
        {placed.map(({ k, d, px }) => {
          const item: PlacedBase = { id: k, kind: k, anchor: 'NW', offset: [0, 0] }
          const c = d.center ?? [0, 0]
          return (
            <group key={k} position={[px - c[0], d.wall || (d.y ?? 0) > 1.2 ? d.size[1] / 2 : 0, -c[1]]}>
              <LitProvider lit={false}>
                <d.C item={item} />
              </LitProvider>
            </group>
          )
        })}
      </Canvas>
      <div style={{ position: 'fixed', left: 8, top: 6, font: '12px monospace', color: '#333' }}>
        {placed.map(({ k }) => k).join('  ·  ')} — 1 grid = 10 cm
      </div>
    </div>
  )
}
