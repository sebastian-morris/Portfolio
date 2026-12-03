// Helpers for tools modelled from side-on reference photos: outlines are
// traced in the XY plane (x right, y up, metres at real size) and extruded
// toward the viewer (+Z). A hanging tool's back sits on z = 0, the face of the
// wall / pegboard / tool panel it hangs on.
import type { ReactNode } from 'react'
import * as THREE from 'three'
import { geo, useMat } from './toon'
import { Box, Cyl } from './prims'
import { Rod, type V3 } from './kit'

export type P2 = [number, number]

const r4 = (v: number) => Math.round(v * 1e4) / 1e4

/** Arc of points around (cx, cy), angles in degrees, inclusive of both ends. */
export function arc(cx: number, cy: number, r: number, a0: number, a1: number, n = 10): P2[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180
    return [r4(cx + r * Math.cos(a)), r4(cy + r * Math.sin(a))] as P2
  })
}

/** Rounded rectangle outline. */
export function rrect(x0: number, y0: number, x1: number, y1: number, r: number, n = 3): P2[] {
  return [...arc(x1 - r, y0 + r, r, -90, 0, n), ...arc(x1 - r, y1 - r, r, 0, 90, n), ...arc(x0 + r, y1 - r, r, 90, 180, n), ...arc(x0 + r, y0 + r, r, 180, 270, n)]
}

/** Smooth closed outline through the traced key points (centripetal Catmull-Rom). */
export function smooth(pts: P2[], per = 5, closed = true): P2[] {
  const c = new THREE.CatmullRomCurve3(
    pts.map(([x, y]) => new THREE.Vector3(x, y, 0)),
    closed,
    'centripetal',
  )
  const n = (closed ? pts.length : pts.length - 1) * per
  return c.getSpacedPoints(n).slice(0, closed ? n : n + 1).map((v) => [r4(v.x), r4(v.y)] as P2)
}

/** Points from a to b with triangular teeth on the left of the direction a→b (side = -1 for the right). */
export function teeth(a: P2, b: P2, pitch: number, h: number, side: 1 | -1 = 1): P2[] {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const len = Math.hypot(dx, dy)
  const n = Math.max(1, Math.round(len / pitch))
  const ux = dx / len
  const uy = dy / len
  const nx = -uy * side
  const ny = ux * side
  const out: P2[] = []
  for (let i = 0; i < n; i++) {
    const t0 = (i / n) * len
    const t1 = ((i + 0.7) / n) * len
    out.push([r4(a[0] + ux * t0), r4(a[1] + uy * t0)])
    out.push([r4(a[0] + ux * t1 + nx * h), r4(a[1] + uy * t1 + ny * h)])
  }
  out.push(b)
  return out
}

/** Extruded outline: `o` = outline, `h` = holes, `t` = thickness, centred on z. */
export function Slab({ o, h, t, c, z = 0, b = 0.003, bend = 0, p, r }: { o: P2[]; h?: P2[][]; t: number; c: string; z?: number; b?: number; bend?: number; p?: P2; r?: V3 }) {
  const m = useMat()
  return <mesh geometry={geo.slab(o, h ?? [], t, b, bend)} material={m(c)} position={[p?.[0] ?? 0, p?.[1] ?? 0, z]} rotation={r} />
}

/** Cylinder whose axis runs along X from x0 to x1 (radius r0 → r1). */
export function XCyl({ x0, x1, r0, r1 = r0, y = 0, z = 0, c, seg = 16 }: { x0: number; x1: number; r0: number; r1?: number; y?: number; z?: number; c: string; seg?: number }) {
  return <Cyl c={c} rt={r1} rb={r0} h={Math.abs(x1 - x0)} seg={seg} p={[(x0 + x1) / 2, y, z]} r={[0, 0, x1 > x0 ? -Math.PI / 2 : Math.PI / 2]} />
}

/** Disc / short cylinder facing the viewer (+Z), front face at z. */
export function ZDisc({ x, y, z, r, t, c, seg = 24 }: { x: number; y: number; z: number; r: number; t: number; c: string; seg?: number }) {
  return <Cyl c={c} rt={r} h={t} seg={seg} p={[x, y, z - t / 2]} r={[Math.PI / 2, 0, 0]} />
}

export const ZINC = '#b9bdc4'
export const HOOK_BLK = '#2a2c31'

/** Pegboard J-hook: straight out from the board to `len`, tip turned up. */
export function Peg({ x, y, len = 0.06, c = ZINC }: { x: number; y: number; len?: number; c?: string }) {
  return (
    <>
      <Rod a={[x, y, -0.008]} b={[x, y, len]} r={0.0032} c={c} seg={6} />
      <Rod a={[x, y, len]} b={[x, y + 0.016, len + 0.006]} r={0.0032} c={c} seg={6} />
    </>
  )
}

/** Screwed-on steel tool hook for heavy tools: base plate on the panel, arm out to `len`, upturned tip. */
export function Hook({ x, y, len, c = HOOK_BLK }: { x: number; y: number; len: number; c?: string }) {
  return (
    <>
      <Box c={c} s={[0.04, 0.07, 0.008]} rad={0.003} p={[x, y + 0.02, 0.004]} />
      <Rod a={[x, y, 0.004]} b={[x, y, len]} r={0.0065} c={c} seg={8} />
      <Rod a={[x, y, len]} b={[x, y + 0.035, len + 0.012]} r={0.0065} c={c} seg={8} />
    </>
  )
}

/** Wall fork for long-handled tools: plate on the wall, two prongs the handle drops between. */
export function Fork({ x, y, len = 0.08, gap = 0.045, c = HOOK_BLK }: { x: number; y: number; len?: number; gap?: number; c?: string }) {
  return (
    <>
      <Box c={c} s={[gap + 0.06, 0.05, 0.006]} rad={0.003} p={[x, y, 0.003]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Rod a={[x + (s * gap) / 2 + s * 0.006, y, 0.006]} b={[x + (s * gap) / 2 + s * 0.006, y, len]} r={0.006} c={c} seg={8} />
          <Rod a={[x + (s * gap) / 2 + s * 0.006, y, len]} b={[x + (s * gap) / 2 + s * 0.006, y + 0.025, len + 0.008]} r={0.006} c={c} seg={8} />
        </group>
      ))}
    </>
  )
}

/** Shift a model drawn in its own coordinates so its bounding-box centre lands on the origin. */
export function Centred({ c, children }: { c: P2; children: ReactNode }) {
  return <group position={[-c[0], -c[1], 0]}>{children}</group>
}
