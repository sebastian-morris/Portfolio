import { createContext, useContext, type ReactNode } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

/**
 * Cartoon look: MeshToonMaterial with a 3-step ramp gives flat bands of shade
 * instead of smooth gradients. Materials and geometries are cached and shared.
 */
const ramp = (() => {
  const data = new Uint8Array([120, 200, 255])
  const tex = new THREE.DataTexture(data, data.length, 1, THREE.RedFormat)
  tex.minFilter = THREE.NearestFilter
  tex.magFilter = THREE.NearestFilter
  tex.generateMipmaps = false
  tex.needsUpdate = true
  return tex
})()

const matCache = new Map<string, THREE.MeshToonMaterial>()

/**
 * How a hovered object is highlighted:
 * - `info`: has a label but opens nothing → a soft white lift
 * - `open`: opens a panel or a link → a warm yellow glow
 * `true` (editor selection) brightens in the object's own colour.
 */
export type Lit = boolean | 'info' | 'open'

const GLOW = new THREE.Color('#ffc21a')

export function toon(color: string, lit: Lit = false, map?: THREE.Texture): THREE.MeshToonMaterial {
  const key = `${color}|${lit === false ? 0 : lit}|${map?.uuid ?? ''}`
  let m = matCache.get(key)
  if (!m) {
    m = new THREE.MeshToonMaterial({ color, gradientMap: ramp, map: map ?? null })
    if (lit === 'open') {
      m.emissive = new THREE.Color(color).lerp(GLOW, 0.75)
      m.emissiveIntensity = 0.55
    } else if (lit === 'info') {
      m.emissive = new THREE.Color('#ffffff')
      m.emissiveIntensity = 0.22
    } else if (lit) {
      m.emissive = new THREE.Color(color)
      m.emissiveIntensity = 0.45
    }
    m.userData.merge = true
    matCache.set(key, m)
  }
  return m
}

const basicCache = new Map<string, THREE.MeshBasicMaterial>()
export function flat(color: string, opts: { transparent?: boolean; opacity?: number } = {}) {
  const key = `${color}|${opts.opacity ?? 1}`
  let m = basicCache.get(key)
  if (!m) {
    m = new THREE.MeshBasicMaterial({ color, transparent: opts.transparent ?? false, opacity: opts.opacity ?? 1 })
    m.userData.merge = true
    basicCache.set(key, m)
  }
  return m
}

/** Whether the surrounding object is highlighted (hovered). Models read this. */
const LitContext = createContext<Lit>(false)
export function LitProvider({ lit, children }: { lit: Lit; children: ReactNode }) {
  return <LitContext.Provider value={lit}>{children}</LitContext.Provider>
}
export function useMat() {
  const lit = useContext(LitContext)
  return (color: string, map?: THREE.Texture) => toon(color, lit, map)
}

// ---------- cached geometries ----------
const geoCache = new Map<string, THREE.BufferGeometry>()
function cached<T extends THREE.BufferGeometry>(key: string, make: () => T): T {
  let g = geoCache.get(key) as T | undefined
  if (!g) {
    g = make()
    geoCache.set(key, g)
  }
  return g
}

export const geo = {
  rbox: (w: number, h: number, d: number, r: number) =>
    cached(`rb${w},${h},${d},${r}`, () => {
      const rr = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)
      return new RoundedBoxGeometry(w, h, d, 2, Math.max(rr, 0.001))
    }),
  cyl: (rt: number, rb: number, h: number, seg: number) =>
    cached(`cy${rt},${rb},${h},${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg)),
  sphere: (r: number, seg: number) => cached(`sp${r},${seg}`, () => new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.6))),
  torus: (r: number, t: number, arc: number) =>
    cached(`to${r},${t},${arc}`, () => new THREE.TorusGeometry(r, t, 10, 24, arc)),
  capsule: (r: number, len: number) => cached(`ca${r},${len}`, () => new THREE.CapsuleGeometry(r, len, 4, 12)),
  cone: (r: number, h: number, seg: number) => cached(`co${r},${h},${seg}`, () => new THREE.ConeGeometry(r, h, seg)),
  plane: (w: number, h: number) => cached(`pl${w},${h}`, () => new THREE.PlaneGeometry(w, h)),
  annulus: (ri: number, ro: number, seg = 32) => cached(`an${ri},${ro},${seg}`, () => new THREE.RingGeometry(ri, ro, seg)),
  /**
   * Side profile extruded across X. Points are [u, v]: u = along the model's +Z (front),
   * v = up. `w` is the total width including the rounded bevel.
   */
  extrude: (pts: [number, number][], w: number, bevel: number) =>
    cached(`ex${pts.join(';')}|${w}|${bevel}`, () => {
      const shape = new THREE.Shape(pts.map(([u, v]) => new THREE.Vector2(u, v)))
      const bt = Math.min(bevel, w / 2 - 0.002)
      const depth = Math.max(w - 2 * bt, 0.002)
      const g = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: bevel > 0,
        bevelThickness: bt,
        bevelSize: bevel,
        bevelOffset: -bevel,
        bevelSegments: 3,
        curveSegments: 6,
      })
      g.translate(0, 0, -depth / 2)
      g.rotateY(-Math.PI / 2)
      return g
    }),
  /**
   * Flat outline in the XY plane (x right, y up) with optional holes, extruded
   * `depth` along Z and centred on z = 0. Used for tools traced from side-on
   * reference photos. `bend` dishes the slab (z += bend · x²), e.g. a shovel blade.
   */
  slab: (outer: [number, number][], holes: [number, number][][], depth: number, bevel: number, bend = 0) =>
    cached(`sl${outer.join(';')}|${holes.map((h) => h.join(';')).join('/')}|${depth}|${bevel}|${bend}`, () => {
      const shape = new THREE.Shape(outer.map(([x, y]) => new THREE.Vector2(x, y)))
      for (const h of holes) shape.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))))
      const bt = Math.max(0, Math.min(bevel, depth / 2 - 0.0005))
      const d = Math.max(depth - 2 * bt, 0.0005)
      const g = new THREE.ExtrudeGeometry(shape, {
        depth: d,
        bevelEnabled: bt > 0,
        bevelThickness: bt,
        bevelSize: bt,
        bevelOffset: -bt,
        bevelSegments: 2,
        curveSegments: 8,
      })
      g.translate(0, 0, -d / 2)
      if (bend) {
        const p = g.attributes.position
        for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + bend * p.getX(i) * p.getX(i))
        g.computeVertexNormals()
      }
      return g
    }),
  /** Lathe around Y from [radius, y] points. */
  lathe: (pts: [number, number][], seg = 28, phiStart = 0, phiLength = Math.PI * 2) =>
    cached(`la${pts.join(';')}|${seg}|${phiStart}|${phiLength}`, () => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg, phiStart, phiLength)),
}
