// Lofted bodies: a smooth shell swept along the car's length (+Z) through
// rounded-rectangle (superellipse) cross-sections. Gives car bodies the
// rounded sides, tumblehome and tapered noses that flat extrusions can't, and
// cuts wheel arches by lifting the underside over each axle.
import { useMemo } from 'react'
import * as THREE from 'three'
import { useMat } from './toon'
import type { V3 } from './kit'

export type Key = [number, number] // [u, value]

/** Smooth (Catmull-Rom) curve through key points, sorted by u. Clamped at the ends. */
export function curve(keys: Key[]): (u: number) => number {
  const k = [...keys].sort((a, b) => a[0] - b[0])
  return (u: number) => {
    if (u <= k[0][0]) return k[0][1]
    if (u >= k[k.length - 1][0]) return k[k.length - 1][1]
    let i = 0
    while (i < k.length - 2 && u > k[i + 1][0]) i++
    const p0 = k[Math.max(0, i - 1)]
    const p1 = k[i]
    const p2 = k[i + 1]
    const p3 = k[Math.min(k.length - 1, i + 2)]
    const t = (u - p1[0]) / (p2[0] - p1[0] || 1)
    // tangents scaled to the segment so uneven spacing doesn't overshoot much
    const m1 = ((p2[1] - p0[1]) / (p2[0] - p0[0] || 1)) * (p2[0] - p1[0])
    const m2 = ((p3[1] - p1[1]) / (p3[0] - p1[0] || 1)) * (p2[0] - p1[0])
    const t2 = t * t
    const t3 = t2 * t
    return (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[1] + (t3 - t2) * m2
  }
}

export interface LoftSpec {
  /** Length range [tail u, nose u]. */
  from: number
  to: number
  /** Upper edge height, lower edge height and half-width along u. */
  top: (u: number) => number
  bot: (u: number) => number
  half: (u: number) => number
  /** Superellipse exponent (2 = ellipse, higher = boxier). */
  n?: number
  /** How much the section narrows toward the top (tumblehome), 0..1. */
  tuck?: number
  /** How much it narrows toward the bottom, 0..1. */
  tuckBot?: number
  /** Wheel arches: underside lifted to clear a circle at each axle. */
  arches?: { u: number; hub: number; r: number }[]
  steps?: number
  seg?: number
}

export function loftGeometry(s: LoftSpec): THREE.BufferGeometry {
  const steps = s.steps ?? 64
  const seg = s.seg ?? 28
  const n = s.n ?? 3
  const tuck = s.tuck ?? 0.1
  const tuckBot = s.tuckBot ?? 0.06
  const pos: number[] = []
  const idx: number[] = []
  const bot = (u: number) => {
    let b = s.bot(u)
    for (const a of s.arches ?? []) {
      const d = u - a.u
      if (Math.abs(d) < a.r) b = Math.max(b, a.hub + Math.sqrt(a.r * a.r - d * d))
    }
    return Math.min(b, s.top(u) - 0.01)
  }
  // stations are denser near the arch edges so the cut stays round
  const us: number[] = []
  for (let i = 0; i <= steps; i++) us.push(s.from + ((s.to - s.from) * i) / steps)
  for (const a of s.arches ?? []) for (let k = -10; k <= 10; k++) us.push(a.u + (a.r * k) / 10)
  const U = [...new Set(us.filter((u) => u >= s.from && u <= s.to).map((u) => Math.round(u * 1e4) / 1e4))].sort((a, b) => a - b)

  const e = 2 / n
  for (const u of U) {
    const t = s.top(u)
    const b = bot(u)
    const yc = (t + b) / 2
    const a = (t - b) / 2
    const w = s.half(u)
    for (let j = 0; j < seg; j++) {
      const th = (j / seg) * Math.PI * 2
      const c = Math.cos(th)
      const sn = Math.sin(th)
      let x = w * Math.sign(c) * Math.abs(c) ** e
      const y = yc + a * Math.sign(sn) * Math.abs(sn) ** e
      x *= sn > 0 ? 1 - tuck * sn : 1 - tuckBot * -sn
      pos.push(x, y, u)
    }
  }
  const rings = U.length
  for (let i = 0; i < rings - 1; i++) {
    for (let j = 0; j < seg; j++) {
      const a = i * seg + j
      const b = i * seg + ((j + 1) % seg)
      const c = (i + 1) * seg + j
      const d = (i + 1) * seg + ((j + 1) % seg)
      idx.push(a, b, c, b, d, c) // outward-facing (CCW seen from outside)
    }
  }
  // end caps
  const cap = (ring: number, flip: boolean) => {
    let cx = 0
    let cy = 0
    for (let j = 0; j < seg; j++) {
      cx += pos[(ring * seg + j) * 3]
      cy += pos[(ring * seg + j) * 3 + 1]
    }
    const ci = pos.length / 3
    pos.push(cx / seg, cy / seg, U[ring])
    for (let j = 0; j < seg; j++) {
      const a = ring * seg + j
      const b = ring * seg + ((j + 1) % seg)
      if (flip) idx.push(ci, b, a)
      else idx.push(ci, a, b)
    }
  }
  cap(0, true)
  cap(rings - 1, false)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

/** A lofted shell. `deps` should change when the spec does (specs are usually static per model). */
export function Loft({ spec, c, p, r, deps = [] }: { spec: LoftSpec; c: string; p?: V3; r?: V3; deps?: unknown[] }) {
  const m = useMat()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const g = useMemo(() => loftGeometry(spec), deps)
  return <mesh geometry={g} material={m(c)} position={p} rotation={r} />
}
