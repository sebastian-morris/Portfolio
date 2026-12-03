import { useMemo } from 'react'
import * as THREE from 'three'
import { geo, useMat } from './toon'

/**
 * Modelling kit on top of prims: extruded side profiles (car bodies, panels),
 * lathe shapes (tires, buckets, tanks), tubes between two points (frames,
 * stands) and painted decals drawn on canvas.
 */

export type V3 = [number, number, number]
export type P2 = [number, number]

/** Side profile [u = forward (+Z), v = up] extruded to width w across X. */
export function Prof({ pts, w, c, bevel = 0.03, p, r, s }: { pts: P2[]; w: number; c: string; bevel?: number; p?: V3; r?: V3; s?: V3 }) {
  const m = useMat()
  return <mesh geometry={geo.extrude(pts, w, bevel)} material={m(c)} position={p} rotation={r} scale={s} />
}

/** Lathe around Y from [radius, y] points. `half` keeps one half (a half-shell lying flat after a -90° Z roll). */
export function Lathe({ pts, c, seg = 28, p, r, half = false }: { pts: P2[]; c: string; seg?: number; p?: V3; r?: V3; half?: boolean }) {
  const m = useMat()
  return <mesh geometry={half ? geo.lathe(pts, seg, Math.PI, Math.PI) : geo.lathe(pts, seg)} material={m(c)} position={p} rotation={r} />
}

/** Rectangular beam from a to b with cross-section w × h. */
export function Beam({ a, b, w = 0.1, h = 0.1, c, rad = 0.02 }: { a: V3; b: V3; w?: number; h?: number; c: string; rad?: number }) {
  const m = useMat()
  const t = useMemo(() => {
    const va = new THREE.Vector3(...a)
    const vb = new THREE.Vector3(...b)
    const d = vb.clone().sub(va)
    const len = Math.max(d.length(), 1e-4)
    const q = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())
    return { pos: va.add(vb).multiplyScalar(0.5), q, len }
  }, [a[0], a[1], a[2], b[0], b[1], b[2]]) // eslint-disable-line react-hooks/exhaustive-deps
  return <mesh geometry={geo.rbox(w, t.len + h * 0.6, h, rad)} material={m(c)} position={t.pos} quaternion={t.q} />
}

const UP = new THREE.Vector3(0, 1, 0)

/** Round tube from a to b. */
export function Rod({ a, b, r = 0.02, c, seg = 10 }: { a: V3; b: V3; r?: number; c: string; seg?: number }) {
  const m = useMat()
  const t = useMemo(() => {
    const va = new THREE.Vector3(...a)
    const vb = new THREE.Vector3(...b)
    const d = vb.clone().sub(va)
    const len = Math.max(d.length(), 1e-4)
    const q = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())
    return { pos: va.add(vb).multiplyScalar(0.5), q, len }
  }, [a[0], a[1], a[2], b[0], b[1], b[2]]) // eslint-disable-line react-hooks/exhaustive-deps
  return <mesh geometry={geo.cyl(r, r, 1, seg)} material={m(c)} position={t.pos} quaternion={t.q} scale={[1, t.len, 1]} />
}

/** Polyline of tubes. */
export function Tube({ pts, r = 0.02, c, closed = false }: { pts: V3[]; r?: number; c: string; closed?: boolean }) {
  const segs = pts.slice(0, closed ? pts.length : -1).map((a, i) => [a, pts[(i + 1) % pts.length]] as const)
  return (
    <>
      {segs.map(([a, b], i) => (
        <Rod key={i} a={a} b={b} r={r} c={c} />
      ))}
    </>
  )
}

// ---------------------------------------------------------------- canvas decals

const decalCache = new Map<string, THREE.CanvasTexture>()

/** Text painted on a transparent canvas; returns texture + aspect. */
export function textTexture(text: string, opts: { color?: string; font?: string; weight?: number; italic?: boolean; stroke?: string } = {}) {
  const key = `${text}|${JSON.stringify(opts)}`
  let t = decalCache.get(key)
  if (!t) {
    const c = document.createElement('canvas')
    const ctx = c.getContext('2d')!
    const px = 128
    const font = `${opts.italic ? 'italic ' : ''}${opts.weight ?? 800} ${px}px ${opts.font ?? 'Fredoka, Arial, sans-serif'}`
    ctx.font = font
    const lines = text.split('\n')
    const w = Math.ceil(Math.max(...lines.map((l) => ctx.measureText(l).width))) + 24
    c.width = w
    c.height = Math.ceil(px * 1.15 * lines.length) + 16
    ctx.font = font
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    lines.forEach((l, i) => {
      const y = 8 + px * 1.15 * (i + 0.5)
      if (opts.stroke) {
        ctx.lineWidth = 14
        ctx.strokeStyle = opts.stroke
        ctx.strokeText(l, c.width / 2, y)
      }
      ctx.fillStyle = opts.color ?? '#ffffff'
      ctx.fillText(l, c.width / 2, y)
    })
    t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 4
    t.userData.aspect = c.width / c.height
    decalCache.set(key, t)
  }
  return t
}

/** Lettering around a circle (tire sidewalls). */
export function ringTextTexture(text: string, color = '#ffffff', repeat = 2) {
  const key = `ring|${text}|${color}|${repeat}`
  let t = decalCache.get(key)
  if (!t) {
    const c = document.createElement('canvas')
    c.width = c.height = 512
    const ctx = c.getContext('2d')!
    ctx.translate(256, 256)
    ctx.fillStyle = color
    ctx.font = '800 46px Fredoka, Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const R = 200
    for (let k = 0; k < repeat; k++) {
      const chars = [...text]
      const span = 0.11 * chars.length
      chars.forEach((ch, i) => {
        const a = (k * Math.PI * 2) / repeat - span / 2 + (i + 0.5) * 0.11
        ctx.save()
        ctx.rotate(a)
        ctx.translate(0, -R)
        ctx.fillText(ch, 0, 0)
        ctx.restore()
      })
    }
    t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    decalCache.set(key, t)
  }
  return t
}

/** Flat painted text decal facing +Z, height h (width from the text's aspect). */
export function Decal({ text, h, color = '#ffffff', p, r, italic, stroke, maxW }: { text: string; h: number; color?: string; p?: V3; r?: V3; italic?: boolean; stroke?: string; maxW?: number }) {
  const tex = textTexture(text, { color, italic, stroke })
  let w = h * (tex.userData.aspect as number)
  let hh = h
  if (maxW && w > maxW) {
    hh = (h * maxW) / w
    w = maxW
  }
  return (
    <mesh position={p} rotation={r}>
      <planeGeometry args={[w, hh]} />
      <meshBasicMaterial map={tex} transparent alphaTest={0.3} toneMapped={false} depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  )
}

// ---------------------------------------------------------------- wheels

export type RimStyle = 'five' | 'steel' | 'race' | 'alloy' | 'jeep' | 'wire'

/**
 * Tire + rim, axle along X, origin at the hub centre.
 * side = +1 / -1 which way the outer face points (so lettering faces out).
 */
export function Tire({
  p,
  R = 0.33,
  W = 0.22,
  rimR,
  rim = 'alloy',
  rimC = '#c9ccd4',
  tire = '#26262d',
  white,
  letters,
  side = 1,
  spin = 0,
}: {
  p: V3
  R?: number
  W?: number
  rimR?: number
  rim?: RimStyle
  rimC?: string
  tire?: string
  /** whitewall band */
  white?: boolean
  /** sidewall lettering (e.g. HOOSIER) */
  letters?: string
  side?: 1 | -1
  spin?: number
}) {
  const m = useMat()
  const rr = rimR ?? R * 0.62
  const hw = W / 2
  const tireGeo = geo.lathe(
    [
      [rr, -hw * 0.9],
      [R * 0.9, -hw],
      [R * 0.985, -hw * 0.85],
      [R, -hw * 0.6],
      [R, hw * 0.6],
      [R * 0.985, hw * 0.85],
      [R * 0.9, hw],
      [rr, hw * 0.9],
    ],
    28,
  )
  const face = hw * 0.92
  return (
    <group position={p} rotation={[spin, 0, 0]}>
      <group rotation={[0, 0, Math.PI / 2]}>
        <mesh geometry={tireGeo} material={m(tire)} />
        {/* rim barrel + face */}
        <mesh geometry={geo.cyl(rr, rr, W * 0.86, 24)} material={m(rim === 'steel' || rim === 'jeep' ? rimC : '#9da2ab')} />
      </group>
      {[1, -1].map((sd) => (
        <group key={sd} position={[sd * face, 0, 0]} rotation={[0, (sd * Math.PI) / 2, 0]}>
          {sd === side && <RimFace style={rim} r={rr} c={rimC} />}
          {sd !== side && <mesh geometry={geo.cyl(rr * 0.9, rr * 0.9, 0.01, 20)} material={m('#7d828c')} rotation={[Math.PI / 2, 0, 0]} />}
          {white && (
            <mesh geometry={geo.annulus(rr + (R - rr) * 0.12, rr + (R - rr) * 0.62, 36)} material={m('#f4f1ea')} position={[0, 0, hw * 0.1]} />
          )}
          {letters && sd === side && <SidewallText text={letters} R={R} z={hw * 0.1} />}
        </group>
      ))}
    </group>
  )
}

function SidewallText({ text, R, z }: { text: string; R: number; z: number }) {
  const tex = ringTextTexture(text)
  const s = R * 2 * 0.98
  return (
    <mesh position={[0, 0, z + 0.002]}>
      <planeGeometry args={[s, s]} />
      <meshBasicMaterial map={tex} transparent alphaTest={0.4} toneMapped={false} depthWrite={false} />
    </mesh>
  )
}

/** Wheel face in the XY plane, facing +Z. */
function RimFace({ style, r, c }: { style: RimStyle; r: number; c: string }) {
  const m = useMat()
  const disc = (rad: number, z: number, col: string, h = 0.02) => (
    <mesh geometry={geo.cyl(rad, rad, h, 22)} material={m(col)} position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]} />
  )
  const spokes = (n: number, w: number, col: string, z: number, len = r * 0.9) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2
      return (
        <mesh
          key={i}
          geometry={geo.rbox(w, len, 0.03, Math.min(w / 2 - 0.001, 0.01))}
          material={m(col)}
          position={[Math.sin(a) * len * 0.5, Math.cos(a) * len * 0.5, z]}
          rotation={[0, 0, -a]}
        />
      )
    })
  switch (style) {
    case 'five': // polished five-spoke (Cragar-style)
      return (
        <group>
          {disc(r * 0.98, -0.01, '#8d929b')}
          <mesh geometry={geo.torus(r * 0.94, r * 0.05, Math.PI * 2)} material={m('#e6e8ec')} />
          {spokes(5, r * 0.32, '#e6e8ec', 0.01)}
          {disc(r * 0.28, 0.02, '#f2f3f5', 0.05)}
        </group>
      )
    case 'steel':
    case 'jeep':
      return (
        <group>
          {disc(r * 0.98, 0, c)}
          {Array.from({ length: 6 }, (_, i) => {
            const a = (i / 6) * Math.PI * 2
            return <mesh key={i} geometry={geo.cyl(r * 0.1, r * 0.1, 0.03, 10)} material={m('#3a3d44')} position={[Math.sin(a) * r * 0.62, Math.cos(a) * r * 0.62, 0.005]} rotation={[Math.PI / 2, 0, 0]} />
          })}
          {disc(r * 0.32, 0.015, '#3a3d44', 0.03)}
        </group>
      )
    case 'race': // centre-lock 10" race wheel
      return (
        <group>
          {disc(r * 0.98, -0.01, '#3a3f48')}
          <mesh geometry={geo.torus(r * 0.93, r * 0.05, Math.PI * 2)} material={m(c)} />
          {spokes(10, r * 0.1, c, 0.0)}
          {disc(r * 0.24, 0.02, '#d6a73b', 0.05)}
        </group>
      )
    case 'wire':
      return (
        <group>
          {disc(r * 0.98, -0.01, '#5c6068')}
          {spokes(24, r * 0.03, '#e6e8ec', 0.0)}
          {disc(r * 0.3, 0.02, '#e6e8ec', 0.05)}
        </group>
      )
    default: // alloy multi-spoke
      return (
        <group>
          {disc(r * 0.98, -0.01, '#4a4e56')}
          <mesh geometry={geo.torus(r * 0.93, r * 0.05, Math.PI * 2)} material={m(c)} />
          {spokes(7, r * 0.2, c, 0.0)}
          {disc(r * 0.22, 0.02, c, 0.04)}
        </group>
      )
  }
}
