import { lazy, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { EffectComposer, Outline, Selection } from '@react-three/postprocessing'
import { useStore } from '../store'
import { findItem, roleOf } from '../layout'
import { Warehouse } from './Warehouse'
import { Items } from './Placed'
import { Player } from './Player'
import { Colliders } from './Colliders'
import { Targeting } from './Targeting'

// Editor is dev-only: in production builds this branch (and its import) is removed.
const EditorScene = import.meta.env.DEV ? lazy(() => import('../editor/EditorScene')) : null

export function Scene() {
  const mode = useStore((s) => s.mode)
  const editing = mode === 'edit'
  // outline colour follows what's under the crosshair: yellow if it opens something, white if not
  const clickable = useStore((s) => {
    const it = s.hovered ? findItem(s.layout, s.hovered) : undefined
    const r = it ? roleOf(it) : 'decor'
    return r === 'exhibit' || r === 'link'
  })
  const edge = editing ? 0x38bdf8 : clickable ? 0xffc21a : 0xffffff

  return (
    <Canvas
      flat
      dpr={[1, 2]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ fov: 72, near: 0.05, far: 250, position: [0, 1.7, 0] }}
      onPointerMissed={() => editing && useStore.getState().select(null)}
    >
      <color attach="background" args={['#cfe3f2']} />
      <hemisphereLight args={['#ffffff', '#b8ab96', 1.65]} />
      <directionalLight position={[12, 30, 8]} intensity={1.55} />
      <directionalLight position={[-10, 6, -14]} intensity={0.35} />

      <Selection>
        <EffectComposer autoClear={false} multisampling={4}>
          <Outline
            blur
            edgeStrength={editing ? 6 : 9}
            width={1400}
            visibleEdgeColor={edge}
            hiddenEdgeColor={edge}
            xRay={false}
          />
        </EffectComposer>

        <Warehouse hideOverhead={editing} />
        <Items />
      </Selection>

      <Suspense fallback={null}>
        <Physics gravity={[0, -20, 0]} paused={editing}>
          <Player />
          {!editing && <Colliders />}
        </Physics>
      </Suspense>

      <Targeting />
      {EditorScene && editing && (
        <Suspense fallback={null}>
          <EditorScene />
        </Suspense>
      )}
    </Canvas>
  )
}
