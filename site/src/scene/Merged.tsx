import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const tmp = new THREE.Matrix4()
const noRaycast = () => {}

/** Same attribute set + index on every piece so they can be merged. */
function normalize(src: THREE.BufferGeometry, m: THREE.Matrix4): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', src.attributes.position.clone())
  if (src.attributes.normal) g.setAttribute('normal', src.attributes.normal.clone())
  else {
    g.computeVertexNormals()
  }
  const n = g.attributes.position.count
  g.setAttribute('uv', src.attributes.uv ? src.attributes.uv.clone() : new THREE.BufferAttribute(new Float32Array(n * 2), 2))
  if (src.index) g.setIndex(src.index.clone())
  else g.setIndex(Array.from({ length: n }, (_, i) => i))
  g.applyMatrix4(m)
  return g
}

const Rebake = createContext<(() => void) | null>(null)

/**
 * Call from a component that appears late (e.g. after Suspense resolves) so the
 * surrounding Merged re-bakes and drops any fallback geometry it had baked.
 */
export function useRebake() {
  const rebake = useContext(Rebake)
  useLayoutEffect(() => {
    rebake?.()
  }, [rebake])
}

/**
 * Renders its children once, then bakes every mesh that uses a shared toon
 * material into one mesh per material (one draw call per colour instead of
 * one per primitive). Text, images and other special materials stay live.
 * Re-bakes whenever `bakeKey` changes.
 */
export function Merged({ bakeKey, children }: { bakeKey: string; children: ReactNode }) {
  const src = useRef<THREE.Group>(null)
  const out = useRef<THREE.Group>(null)
  const [tick, setTick] = useState(0)
  const [bump] = useState(() => () => setTick((t) => t + 1))
  useLayoutEffect(() => {
    const root = src.current
    const dst = out.current
    if (!root || !dst) return
    for (const c of [...dst.children]) {
      ;(c as THREE.Mesh).geometry.dispose()
      dst.remove(c)
    }
    root.updateMatrixWorld(true)
    const inv = root.matrixWorld.clone().invert()
    const buckets = new Map<THREE.Material, THREE.BufferGeometry[]>()
    root.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh || Array.isArray(mesh.material)) return
      const mat = mesh.material as THREE.Material
      if (!mat.userData.merge) return
      if (!mesh.visible && !mesh.userData.baked) return
      tmp.multiplyMatrices(inv, mesh.matrixWorld)
      if (tmp.determinant() < 0) return // mirrored: leave live
      let list = buckets.get(mat)
      if (!list) buckets.set(mat, (list = []))
      list.push(normalize(mesh.geometry, tmp))
      mesh.visible = false
      mesh.userData.baked = true
      mesh.raycast = noRaycast
    })
    for (const [mat, parts] of buckets) {
      const g = parts.length === 1 ? parts[0] : mergeGeometries(parts, false)
      if (parts.length > 1) parts.forEach((p) => p.dispose())
      if (!g) continue
      g.computeBoundingSphere()
      dst.add(new THREE.Mesh(g, mat))
    }
  }, [bakeKey, tick])
  return (
    <Rebake.Provider value={bump}>
      <group ref={src}>{children}</group>
      <group ref={out} />
    </Rebake.Provider>
  )
}
