import type { ReactNode } from 'react'
import type { PlacedBase } from '../types'
import { Box, Cyl, Ball, Ring, Cone } from './prims'
import { Lathe, Prof, Rod, Tire, Tube, type V3 } from './kit'
import { CineCamera, Camera } from './tools'

type M = { item: PlacedBase }

/**
 * Shop furniture and big station pieces. Like stations.tsx: back (-Z) to the
 * wall, working face toward +Z, work surfaces at 0.92 m.
 */
export const TOP = 0.92
const BLK = '#1f2024'
const STEEL = '#a9aeb6'
const CHR = '#d9dce1'
const WOOD = '#c9945a'
const BUTCHER = '#d8aa6c'

/** Deterministic pseudo-random for filler arrangements. */
function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function Legs4({ w, d, h, c, t = 0.05, inset = 0.04 }: { w: number; d: number; h: number; c: string; t?: number; inset?: number }) {
  return (
    <>
      {[
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([sx, sz]) => (
        <Box key={`${sx}${sz}`} c={c} s={[t, h, t]} rad={0.01} p={[sx * (w / 2 - inset), h / 2, sz * (d / 2 - inset)]} />
      ))}
    </>
  )
}

/** Plain bench: top at `h`, optional lower shelf. */
function Bench({ w, d, h = TOP, top = BUTCHER, frame = BLK, shelf = true, t = 0.05 }: { w: number; d: number; h?: number; top?: string; frame?: string; shelf?: boolean; t?: number }) {
  return (
    <group>
      <Box c={top} s={[w, t, d]} rad={0.012} p={[0, h - t / 2, 0]} />
      <Legs4 w={w} d={d} h={h - t} c={frame} />
      <Box c={frame} s={[w - 0.08, 0.05, 0.04]} rad={0.01} p={[0, h - t - 0.05, d / 2 - 0.04]} />
      {shelf && <Box c={frame === BLK ? '#3a3d44' : frame} s={[w - 0.06, 0.03, d - 0.06]} rad={0.008} p={[0, 0.18, 0]} />}
    </group>
  )
}

function Caster({ p }: { p: V3 }) {
  return (
    <group position={p}>
      <Box c="#3a3d44" s={[0.04, 0.04, 0.05]} rad={0.01} p={[0, 0.07, 0]} />
      <Cyl c={BLK} rt={0.04} h={0.03} p={[0, 0.04, 0]} r={[0, 0, Math.PI / 2]} />
    </group>
  )
}

/** Drawer fronts with pull bars. */
function Drawers({ w, h, n, c, p, gap = 0.012 }: { w: number; h: number; n: number; c: string; p: V3; gap?: number }) {
  const dh = (h - gap * (n + 1)) / n
  return (
    <group position={p}>
      {Array.from({ length: n }, (_, i) => {
        const y = -h / 2 + gap + dh / 2 + i * (dh + gap)
        return (
          <group key={i}>
            <Box c={c} s={[w - 0.02, dh, 0.02]} rad={0.006} p={[0, y, 0]} />
            <Box c={CHR} s={[w * 0.75, 0.018, 0.02]} rad={0.006} p={[0, y + dh / 2 - 0.03, 0.015]} />
          </group>
        )
      })}
    </group>
  )
}

// =====================================================================
// Mechanic: garage cabinet wall (lockers + worktop + wall cabinets)
// =====================================================================

export function MechCabinets({ item }: M) {
  const red = item.color ?? '#b8343c'
  const D = 0.6
  const lockerW = 0.92
  const benchW = 2.7
  const W = lockerW * 2 + benchW
  const xL = -W / 2 + lockerW / 2
  const xR = W / 2 - lockerW / 2
  const locker = (x: number) => (
    <group position={[x, 0, 0]}>
      <Box c={BLK} s={[lockerW, 2.05, D]} rad={0.012} p={[0, 1.1, 0]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box c={red} s={[lockerW / 2 - 0.03, 1.9, 0.02]} rad={0.008} p={[s * (lockerW / 4 - 0.005), 1.1, D / 2 + 0.005]} />
          <Box c={CHR} s={[0.035, 1.7, 0.015]} rad={0.006} p={[s * 0.035, 1.1, D / 2 + 0.02]} />
        </group>
      ))}
      {[-1, 1].map((s) => (
        <Box key={s} c={BLK} s={[0.06, 0.08, 0.06]} rad={0.01} p={[s * (lockerW / 2 - 0.06), 0.04, D / 2 - 0.06]} />
      ))}
    </group>
  )
  const units = [0.95, 0.9, 0.85]
  let ux = -benchW / 2
  return (
    <group>
      {locker(xL)}
      {locker(xR)}
      {/* base cabinets */}
      {units.map((uw, i) => {
        const cx = ux + uw / 2
        ux += uw
        return (
          <group key={i} position={[cx, 0, 0]}>
            <Box c={BLK} s={[uw, 0.84, D - 0.02]} rad={0.01} p={[0, 0.5, 0]} />
            <Box c={BLK} s={[uw - 0.1, 0.08, D - 0.1]} rad={0.01} p={[0, 0.04, 0]} />
            {i === 1 ? (
              [-1, 1].map((s) => (
                <group key={s}>
                  <Box c={red} s={[uw / 2 - 0.02, 0.78, 0.02]} rad={0.006} p={[s * (uw / 4), 0.5, D / 2 - 0.005]} />
                  <Box c={CHR} s={[0.03, 0.6, 0.015]} rad={0.006} p={[s * 0.03, 0.5, D / 2 + 0.01]} />
                </group>
              ))
            ) : (
              <Drawers w={uw} h={0.8} n={i === 0 ? 3 : 5} c={red} p={[0, 0.5, D / 2 - 0.005]} />
            )}
          </group>
        )
      })}
      {/* butcher-block worktop + white backsplash */}
      <Box c={BUTCHER} s={[benchW, 0.045, D + 0.02]} rad={0.01} p={[0, TOP - 0.022, 0]} />
      <Box c="#eceae4" s={[benchW, 0.6, 0.02]} rad={0.005} p={[0, TOP + 0.32, -D / 2 + 0.02]} />
      {/* wall cabinets */}
      {[0, 1, 2].map((i) => {
        const cw = benchW / 3
        const cx = -benchW / 2 + cw * (i + 0.5)
        return (
          <group key={i} position={[cx, 1.83, -0.12]}>
            <Box c={BLK} s={[cw - 0.02, 0.6, 0.36]} rad={0.01} />
            {[-1, 1].map((s) => (
              <group key={s}>
                <Box c={red} s={[cw / 2 - 0.04, 0.54, 0.02]} rad={0.006} p={[s * (cw / 4 - 0.01), 0, 0.185]} />
                <Box c={CHR} s={[0.03, 0.42, 0.015]} rad={0.006} p={[s * 0.03, 0, 0.2]} />
              </group>
            ))}
          </group>
        )
      })}
      {/* under-cabinet light */}
      <Box c="#fff6d8" s={[benchW - 0.2, 0.02, 0.05]} rad={0.008} p={[0, 1.52, 0.02]} />
    </group>
  )
}

/** Red rolling tool cart / small tool box, top at 0.92. */
export function ToolCart({ item }: M) {
  const c = item.color ?? '#c8202e'
  const w = 0.72
  const d = 0.46
  return (
    <group>
      <Box c={c} s={[w, 0.76, d]} rad={0.02} p={[0, 0.5, 0]} />
      <Box c={BLK} s={[w + 0.01, 0.04, d + 0.01]} rad={0.01} p={[0, 0.9, 0]} />
      <Drawers w={w} h={0.7} n={5} c={c} p={[0, 0.5, d / 2 + 0.002]} />
      <Box c={CHR} s={[0.03, 0.03, d]} rad={0.01} p={[w / 2 + 0.06, 0.82, 0]} />
      {[1, -1].map((s) => (
        <Box key={s} c={CHR} s={[0.06, 0.025, 0.025]} rad={0.008} p={[w / 2 + 0.03, 0.82, s * 0.2]} />
      ))}
      {[
        [1, 1],
        [-1, 1],
        [1, -1],
        [-1, -1],
      ].map(([sx, sz]) => (
        <Caster key={`${sx}${sz}`} p={[sx * (w / 2 - 0.06), 0, sz * (d / 2 - 0.06)]} />
      ))}
    </group>
  )
}

/** 80-gallon vertical compressor with pump, belt guard and hose reel. */
export function Compressor({ item }: M) {
  const c = item.color ?? '#c8202e'
  return (
    <group>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2 + 0.5
        return <Box key={i} c={BLK} s={[0.06, 0.08, 0.18]} rad={0.01} p={[Math.sin(a) * 0.25, 0.04, Math.cos(a) * 0.25]} r={[0, a, 0]} />
      })}
      <Cyl c={c} rt={0.32} h={1.45} p={[0, 0.82, 0]} seg={24} />
      <Ball c={c} rad={0.32} p={[0, 1.54, 0]} scale={[1, 0.35, 1]} seg={24} />
      <Ball c={c} rad={0.32} p={[0, 0.1, 0]} scale={[1, 0.3, 1]} seg={24} />
      {/* pump head + motor + belt guard */}
      <Box c="#3a3d44" s={[0.5, 0.04, 0.5]} rad={0.01} p={[0, 1.66, 0]} />
      <Box c="#2a2c31" s={[0.24, 0.26, 0.22]} rad={0.03} p={[-0.1, 1.82, 0.05]} />
      {[0, 1].map((i) => (
        <Cyl key={i} c="#55595f" rt={0.07} h={0.18} p={[-0.1 + (i - 0.5) * 0.13, 2.0, 0.05]} seg={12} />
      ))}
      <Cyl c="#2a5fb0" rt={0.1} h={0.28} p={[0.15, 1.78, 0.0]} r={[Math.PI / 2, 0, 0]} />
      <Box c={c} s={[0.06, 0.24, 0.4]} rad={0.02} p={[0.03, 1.82, -0.12]} />
      <Box c="#3a3d44" s={[0.1, 0.12, 0.06]} rad={0.02} p={[0.25, 1.4, 0.3]} />
      <Cyl c="#f4f1ea" rt={0.04} h={0.02} p={[0.18, 1.3, 0.33]} r={[Math.PI / 2, 0, 0]} />
      <Box c="#f4f1ea" s={[0.24, 0.32, 0.005]} rad={0.004} p={[0, 0.85, 0.322]} />
      {/* wall hose reel */}
      <group position={[0.55, 1.2, -0.1]}>
        <Cyl c={c} rt={0.18} h={0.1} r={[0, 0, Math.PI / 2]} />
        <Cyl c="#c79a3a" rt={0.16} h={0.12} r={[0, 0, Math.PI / 2]} />
      </group>
    </group>
  )
}

/** Steel table for the air tools, with a regulator/filter on the leg. */
export function AirToolTable({ item }: M) {
  const c = item.color ?? '#3a3d44'
  return (
    <group>
      <Bench w={1.6} d={0.7} top="#7d838c" frame={c} />
      <group position={[0.75, 0.6, 0.32]}>
        <Box c="#2a5fb0" s={[0.06, 0.1, 0.06]} rad={0.015} />
        <Cyl c="#cfe0ea" rt={0.025} h={0.08} p={[0, -0.09, 0]} />
        <Cyl c={CHR} rt={0.025} h={0.015} p={[0.04, 0.03, 0]} r={[0, 0, Math.PI / 2]} />
      </group>
      <Rod a={[0.75, 0.62, 0.32]} b={[0.75, 2.0, -0.3]} r={0.01} c="#c79a3a" />
    </group>
  )
}

/**
 * Abrasive blast cabinet (modelled on a common shop unit): hopper-bottomed
 * cabinet on two square legs and a floor frame, black visor with a raked
 * window, two glove ports, side loading door, regulator box with gauge, foot
 * pedal and the media/dust drawer between the legs. Front faces +Z.
 */
export function SandBlaster({ item }: M) {
  const c = item.color ?? '#3a86b4'
  const W = 0.92 // cabinet width
  // side profile of the cabinet shell: [u forward, v up]
  const shell: [number, number][] = [
    [-0.34, 0.86],
    [-0.34, 1.72],
    [-0.02, 1.76],
    [0.28, 1.5],
    [0.3, 1.46],
    [0.3, 1.12],
    [0.08, 0.84],
    [-0.12, 0.8],
  ]
  const slope = Math.atan2(1.76 - 1.5, 0.28 + 0.02) // visor angle
  return (
    <group>
      {/* floor frame + legs */}
      <Box c={BLK} s={[1.0, 0.06, 0.06]} rad={0.012} p={[0, 0.03, 0.34]} />
      <Box c={BLK} s={[1.0, 0.06, 0.06]} rad={0.012} p={[0, 0.03, -0.34]} />
      {[1, -1].map((s) => (
        <group key={s}>
          <Box c={BLK} s={[0.06, 0.06, 0.74]} rad={0.012} p={[s * 0.47, 0.03, 0]} />
          <Box c={c} s={[0.1, 0.78, 0.1]} rad={0.015} p={[s * 0.38, 0.45, -0.18]} />
          <Box c={BLK} s={[0.1, 0.2, 0.1]} rad={0.015} p={[s * 0.38, 0.16, -0.18]} />
        </group>
      ))}
      {/* media / dust drawer between the legs, flexible hose up into the hopper */}
      <Box c={BLK} s={[0.62, 0.5, 0.4]} rad={0.02} p={[0, 0.36, -0.12]} />
      <Cyl c="#c8b48a" rt={0.05} h={0.3} p={[0.2, 0.72, -0.25]} r={[0.4, 0, 0]} seg={12} />
      {/* foot pedal on the frame */}
      <Box c={BLK} s={[0.34, 0.03, 0.18]} rad={0.01} p={[-0.15, 0.08, 0.36]} r={[0.15, 0, 0]} />
      <Box c="#f3b92f" s={[0.3, 0.03, 0.035]} rad={0.012} p={[-0.15, 0.1, 0.45]} />

      {/* cabinet shell */}
      <Prof pts={shell} w={W} c={c} bevel={0.025} />
      {/* black visor with the window */}
      <group position={[0, (1.76 + 1.5) / 2 + 0.012, (0.28 - 0.02) / 2 + 0.012]} rotation={[slope, 0, 0]}>
        <Box c={BLK} s={[W - 0.02, 0.02, 0.42]} rad={0.012} />
        <Box c="#9fc0d0" s={[W - 0.26, 0.006, 0.24]} rad={0.03} p={[0, 0.012, -0.01]} />
        {[1, -1].map((s) => (
          <Cyl key={s} c={BLK} rt={0.022} h={0.04} p={[s * 0.36, 0.03, 0.13]} seg={8} />
        ))}
      </group>
      {/* glove ports with the gloves hanging inside */}
      {[1, -1].map((s) => (
        <group key={s} position={[s * 0.21, 1.29, 0.3]} rotation={[Math.PI / 2, 0, 0]}>
          <Cyl c={BLK} rt={0.115} h={0.035} seg={24} />
          <Cyl c="#3b3d42" rt={0.09} h={0.04} seg={24} />
        </group>
      ))}
      {/* maker's plate */}
      <Box c="#f2f0ea" s={[0.18, 0.07, 0.01]} rad={0.006} p={[-0.27, 1.43, 0.305]} />
      <Box c="#c8202e" s={[0.12, 0.02, 0.012]} rad={0.004} p={[-0.27, 1.44, 0.308]} />
      {/* side loading door + handle */}
      <Box c={c} s={[0.02, 0.5, 0.48]} rad={0.012} p={[W / 2 + 0.01, 1.38, -0.06]} />
      <Box c={STEEL} s={[0.02, 0.12, 0.05]} rad={0.008} p={[W / 2 + 0.025, 1.38, 0.12]} />
      <Box c={c} s={[0.05, 0.02, 0.5]} rad={0.006} p={[W / 2 + 0.03, 1.1, -0.06]} />
      {/* regulator box with gauge + knob under the ports */}
      <group position={[0.05, 0.98, 0.26]} rotation={[-0.25, 0, 0]}>
        <Box c={c} s={[0.34, 0.12, 0.18]} rad={0.015} />
        <Cyl c="#f2f0ea" rt={0.03} h={0.012} p={[0, 0.065, 0.03]} />
        <Cyl c={BLK} rt={0.022} h={0.05} p={[0.09, 0.08, 0.03]} />
      </group>
      {/* air feed: ball valve + hose down the side */}
      <Cyl c="#c79a3a" rt={0.02} h={0.12} p={[-0.32, 0.98, 0.28]} r={[0, 0, Math.PI / 2]} />
      <Box c="#2a5fb0" s={[0.06, 0.02, 0.02]} rad={0.006} p={[-0.37, 1.0, 0.3]} />
      <Tube
        pts={[
          [-0.4, 0.98, 0.28],
          [-0.5, 1.2, 0.2],
          [-0.49, 1.5, 0.05],
          [-0.48, 1.35, -0.2],
        ]}
        r={0.014}
        c={BLK}
      />
    </group>
  )
}

/** Hydraulic floor jack. */
export function FloorJack({ item }: M) {
  const c = item.color ?? '#c8202e'
  return (
    <group>
      <Box c={c} s={[0.3, 0.12, 0.7]} rad={0.03} p={[0, 0.1, 0]} />
      <Box c={c} s={[0.2, 0.08, 0.35]} rad={0.02} p={[0, 0.2, 0.18]} r={[0.3, 0, 0]} />
      <Cyl c={CHR} rt={0.06} h={0.03} p={[0, 0.27, 0.32]} />
      {[0.25, -0.25].flatMap((z) => [1, -1].map((s) => <Cyl key={`${z}${s}`} c={BLK} rt={0.045} h={0.03} p={[s * 0.16, 0.045, z]} r={[0, 0, Math.PI / 2]} />))}
      <Rod a={[0, 0.15, -0.3]} b={[0, 0.75, -0.85]} r={0.018} c={c} />
      <Cyl c={BLK} rt={0.025} h={0.12} p={[0, 0.78, -0.88]} r={[0, 0, Math.PI / 2]} />
    </group>
  )
}

export function Creeper({ item }: M) {
  const c = item.color ?? '#c8202e'
  return (
    <group>
      <Box c={c} s={[0.48, 0.05, 1.0]} rad={0.04} p={[0, 0.1, 0]} />
      <Box c={BLK} s={[0.4, 0.04, 0.2]} rad={0.02} p={[0, 0.14, 0.38]} />
      {[0.4, -0.4].flatMap((z) => [1, -1].map((s) => <Caster key={`${z}${s}`} p={[s * 0.18, -0.02, z]} />))}
    </group>
  )
}

export function JackStand({ item }: M) {
  const c = item.color ?? '#c8202e'
  return (
    <group>
      <Cone c={c} rad={0.17} h={0.3} seg={4} p={[0, 0.15, 0]} r={[0, Math.PI / 4, 0]} />
      <Box c={STEEL} s={[0.05, 0.18, 0.05]} rad={0.01} p={[0, 0.36, 0]} />
      <Box c={STEEL} s={[0.1, 0.03, 0.06]} rad={0.01} p={[0, 0.46, 0]} />
    </group>
  )
}

// =====================================================================
// Welding
// =====================================================================

/** Heavy steel fixture table with a hole grid. */
export function WeldTable({ item }: M) {
  const c = item.color ?? '#5c626c'
  const holes: [number, number][] = []
  for (let x = -0.8; x <= 0.81; x += 0.2) for (let z = -0.4; z <= 0.41; z += 0.2) holes.push([x, z])
  return (
    <group>
      <Box c={c} s={[1.8, 0.06, 1.0]} rad={0.01} p={[0, TOP - 0.03, 0]} />
      {holes.map(([x, z]) => (
        <Cyl key={`${x}${z}`} c="#2f3238" rt={0.014} h={0.004} p={[x, TOP + 0.001, z]} seg={8} />
      ))}
      <Legs4 w={1.8} d={1.0} h={TOP - 0.06} c="#3a3d44" t={0.09} inset={0.08} />
      <Box c="#3a3d44" s={[1.6, 0.06, 0.06]} rad={0.01} p={[0, 0.25, 0.42]} />
      <Box c="#3a3d44" s={[1.6, 0.06, 0.06]} rad={0.01} p={[0, 0.25, -0.42]} />
      <Box c="#7d838c" s={[1.5, 0.02, 0.8]} rad={0.005} p={[0, 0.28, 0]} />
      {/* bench vise on the corner */}
      <group position={[0.75, TOP, 0.4]}>
        <Box c="#2a5fb0" s={[0.16, 0.08, 0.22]} rad={0.015} p={[0, 0.04, 0]} />
        <Box c="#2a5fb0" s={[0.16, 0.1, 0.05]} rad={0.012} p={[0, 0.12, 0.08]} />
        <Box c="#2a5fb0" s={[0.16, 0.1, 0.05]} rad={0.012} p={[0, 0.12, -0.02]} />
        <Cyl c={CHR} rt={0.012} h={0.2} p={[0, 0.12, 0.2]} r={[Math.PI / 2, 0, 0]} />
      </group>
      {/* scrap offcuts + tube underneath */}
      <Box c="#8d929b" s={[0.6, 0.05, 0.05]} rad={0.005} p={[-0.3, 0.32, 0.1]} />
      <Cyl c="#8d929b" rt={0.025} h={0.9} p={[0.1, 0.33, -0.15]} r={[0, 0, Math.PI / 2]} />
    </group>
  )
}

/** Welding screen + curtain against the wall. */
export function WeldScreen({ item }: M) {
  const c = item.color ?? '#b8442a'
  return (
    <group>
      {[1, -1].map((s) => (
        <group key={s}>
          <Box c="#3a3d44" s={[0.04, 1.85, 0.04]} rad={0.01} p={[s * 0.9, 0.95, 0]} />
          <Box c="#3a3d44" s={[0.05, 0.04, 0.5]} rad={0.01} p={[s * 0.9, 0.02, 0]} />
        </group>
      ))}
      <Box c="#3a3d44" s={[1.84, 0.04, 0.04]} rad={0.01} p={[0, 1.86, 0]} />
      <Box c={c} s={[1.76, 1.6, 0.01]} rad={0.004} p={[0, 1.02, 0]} />
    </group>
  )
}

// =====================================================================
// Woodworking
// =====================================================================

/** Long woodworking bench: thick top, front vise, shelf, pegboard back (pegboard front face 0.365 m behind centre). */
export function WoodBench({ item }: M) {
  const top = item.color ?? WOOD
  return (
    <group>
      <Box c={top} s={[2.4, 0.08, 0.8]} rad={0.015} p={[0, TOP - 0.04, 0]} />
      <Legs4 w={2.4} d={0.8} h={TOP - 0.08} c="#9c6a3a" t={0.09} inset={0.08} />
      <Box c="#9c6a3a" s={[2.2, 0.08, 0.06]} rad={0.012} p={[0, 0.25, 0.32]} />
      <Box c="#9c6a3a" s={[2.2, 0.08, 0.06]} rad={0.012} p={[0, 0.25, -0.32]} />
      <Box c="#b07a44" s={[2.2, 0.03, 0.66]} rad={0.008} p={[0, 0.3, 0]} />
      {/* face vise */}
      <group position={[-0.9, TOP - 0.1, 0.42]}>
        <Box c="#b07a44" s={[0.4, 0.18, 0.06]} rad={0.012} />
        <Rod a={[-0.12, 0, 0]} b={[-0.12, 0, 0.18]} r={0.014} c={CHR} />
        <Rod a={[0.12, 0, 0]} b={[0.12, 0, 0.18]} r={0.014} c={CHR} />
        <Rod a={[0, 0, 0]} b={[0, 0, 0.22]} r={0.016} c={CHR} />
        <Rod a={[-0.12, 0, 0.22]} b={[0.12, 0, 0.22]} r={0.01} c={CHR} />
      </group>
      {/* pegboard + shelf */}
      <group position={[0, 0, -0.38]}>
        <Box c="#d9b98c" s={[2.4, 1.1, 0.03]} rad={0.008} p={[0, 1.55, 0]} />
        {Array.from({ length: 15 }, (_, i) =>
          Array.from({ length: 7 }, (_, j) => <Box key={`${i},${j}`} c="#a8875c" s={[0.02, 0.02, 0.005]} rad={0.004} p={[-1.12 + i * 0.16, 1.07 + j * 0.16, 0.016]} />),
        )}
        <Box c={top} s={[2.4, 0.03, 0.25]} rad={0.008} p={[0, 2.12, 0.12]} />
        {/* the hand tools on this board are wall items (inset 0.51 m), so they can be moved */}
        {/* jars of screws */}
        {[-0.2, 0.0, 0.2, 0.4].map((x) => (
          <Cyl key={x} c="#cfe0ea" rt={0.04} h={0.1} p={[x, 2.19, 0.12]} />
        ))}
      </group>
    </group>
  )
}

/** Mitre saw on a folding stand / table saw style station piece. */
export function SawStation({ item }: M) {
  const c = item.color ?? '#3a3d44'
  return (
    <group>
      <Bench w={1.8} d={0.6} top={WOOD} frame={c} shelf />
      <Box c={WOOD} s={[1.8, 0.04, 0.6]} rad={0.01} p={[0, 0.18, 0]} />
    </group>
  )
}

// =====================================================================
// Composites
// =====================================================================

export function CompositesBench({ item }: M) {
  const top = item.color ?? '#e9e6dc'
  return (
    <group>
      <Bench w={2.4} d={0.8} top={top} frame="#3a3d44" />
      {/* resin + hardener on the lower shelf */}
      {[-0.8, -0.55, -0.3].map((x, i) => (
        <Lathe key={x} c={i === 2 ? '#d9a23a' : '#e9e4d6'} pts={[[0, 0], [0.12, 0], [0.13, 0.28], [0, 0.28]]} seg={14} p={[x, 0.2, 0]} />
      ))}
      <Box c="#2a2c31" s={[0.5, 0.22, 0.4]} rad={0.03} p={[0.5, 0.31, 0]} />
      {/* fabric roll rack on the wall */}
      <group position={[0, 1.75, -0.3]}>
        {[1, -1].map((s) => (
          <Box key={s} c="#3a3d44" s={[0.04, 0.3, 0.2]} rad={0.01} p={[s * 0.9, 0, 0.05]} />
        ))}
        <Cyl c="#2a2c31" rt={0.09} h={1.6} p={[0, 0.02, 0.1]} r={[0, 0, Math.PI / 2]} seg={18} />
        <Cyl c="#e8e2c9" rt={0.07} h={1.4} p={[0, -0.18, 0.1]} r={[0, 0, Math.PI / 2]} seg={18} />
      </group>
      {/* paper towel + vacuum pump */}
      <Cyl c="#f4f1ea" rt={0.07} h={0.26} p={[1.05, TOP + 0.13, -0.25]} />
      <group position={[0.75, TOP, -0.2]}>
        <Box c="#2a5fb0" s={[0.28, 0.2, 0.2]} rad={0.03} p={[0, 0.1, 0]} />
        <Cyl c="#f4f1ea" rt={0.04} h={0.02} p={[0, 0.16, 0.105]} r={[Math.PI / 2, 0, 0]} />
      </group>
    </group>
  )
}

// =====================================================================
// Construction / landscaping
// =====================================================================

/**
 * Contractor tool wall: a 2x4-framed partition sheathed in plywood, standing
 * off the shop wall on blocking (flush with the column faces), with a heavy
 * bench in front. The power tools that hang on it are separate wall items
 * (inset 0.505 m) so they can be moved in the wall view.
 */
export function ConstructionBench({ item }: M) {
  const ply = item.color ?? '#d8b27a'
  const pine = '#e3c48f'
  const top = '#c99a5e'
  const W = 3.4
  const studX = [-1.66, -0.55, 0.55, 1.66]
  const PZ = -0.36 // plywood centre (front face at -0.345)
  const SZ = -0.42 // stud centre behind the sheathing
  return (
    <group>
      {/* framing: studs, bottom + top plates, stand-off blocks back to the shop wall */}
      {studX.map((x) => (
        <Box key={x} c={pine} s={[0.038, 2.6, 0.089]} rad={0.004} p={[x, 1.3, SZ]} />
      ))}
      <Box c={pine} s={[W + 0.04, 0.038, 0.089]} rad={0.004} p={[0, 0.019, SZ]} />
      <Box c={pine} s={[W + 0.04, 0.038, 0.089]} rad={0.004} p={[0, 2.62, SZ]} />
      {[-1.66, 1.66].map((x) => (
        <Box key={x} c={pine} s={[0.038, 0.089, 0.43]} rad={0.004} p={[x, 2.55, -0.68]} />
      ))}
      {/* plywood sheathing: three 4x8 sheets on end, seams + screw lines */}
      <Box c={ply} s={[W, 2.44, 0.03]} rad={0.004} p={[0, 0.1 + 1.22, PZ]} />
      {[-0.48, 0.74].map((x) => (
        <Box key={x} c="#a88452" s={[0.006, 2.44, 0.002]} rad={0.001} p={[x, 1.32, PZ + 0.0155]} />
      ))}
      {studX.flatMap((x) =>
        Array.from({ length: 8 }, (_, k) => <Box key={`${x},${k}`} c="#6b5a44" s={[0.008, 0.008, 0.002]} rad={0.001} p={[x, 0.25 + k * 0.3, PZ + 0.0155]} />),
      )}
      {/* LED shop light along the top + power strip above the bench */}
      <Box c="#e8eaed" s={[1.25, 0.045, 0.07]} rad={0.015} p={[0, 2.48, PZ + 0.05]} />
      <Box c="#fff6d8" s={[1.2, 0.012, 0.05]} rad={0.004} p={[0, 2.455, PZ + 0.05]} />
      <Box c="#8d929b" s={[0.42, 0.045, 0.04]} rad={0.01} p={[0.55, 1.08, PZ + 0.035]} />
      {[0.4, 0.48, 0.56, 0.64, 0.72].map((x) => (
        <Box key={x} c="#2a2c31" s={[0.03, 0.02, 0.004]} rad={0.002} p={[x, 1.08, PZ + 0.056]} />
      ))}
      {/* bench: 4x4 legs, 2x4 aprons, plywood top + shelf */}
      <Box c={top} s={[2.2, 0.04, 0.75]} rad={0.006} p={[0, TOP - 0.02, 0]} />
      <Box c="#b58650" s={[2.2, 0.006, 0.75]} rad={0.002} p={[0, TOP - 0.043, 0]} />
      {[1, -1].map((sz) => (
        <Box key={sz} c={pine} s={[2.12, 0.089, 0.038]} rad={0.004} p={[0, TOP - 0.09, sz * 0.33]} />
      ))}
      <Legs4 w={2.12} d={0.7} h={TOP - 0.04} c={pine} t={0.089} inset={0.05} />
      <Box c={top} s={[2.0, 0.02, 0.62]} rad={0.004} p={[0, 0.25, 0]} />
      {[1, -1].map((sz) => (
        <Box key={sz} c={pine} s={[2.0, 0.089, 0.038]} rad={0.004} p={[0, 0.2, sz * 0.31]} />
      ))}
      {/* 2x4 offcuts on the shelf, bench vise, can of screws */}
      {[0, 1, 2, 3].map((k) => (
        <Box key={k} c={k % 2 ? '#ead2a2' : '#e2c48e'} s={[1.8, 0.038, 0.089]} rad={0.004} p={[-0.05, 0.28 + (k > 1 ? 0.038 : 0), -0.15 + (k % 2) * 0.1]} />
      ))}
      <group position={[-0.88, TOP, 0.28]}>
        <Box c="#2f4f8f" s={[0.16, 0.05, 0.14]} rad={0.012} p={[0, 0.025, 0]} />
        <Box c="#2f4f8f" s={[0.15, 0.08, 0.05]} rad={0.01} p={[0, 0.09, -0.03]} />
        <Box c="#2f4f8f" s={[0.15, 0.08, 0.05]} rad={0.01} p={[0, 0.09, 0.06]} />
        <Rod a={[0, 0.08, 0.08]} b={[0, 0.08, 0.2]} r={0.009} c={CHR} />
        <Rod a={[-0.07, 0.08, 0.2]} b={[0.07, 0.08, 0.2]} r={0.007} c={CHR} />
      </group>
      <Cyl c="#9aa0a8" rt={0.055} h={0.12} p={[0.82, TOP + 0.06, -0.2]} seg={16} />
    </group>
  )
}

/** Cluster of 5-gallon buckets. */
export function BucketGroup({ item }: M) {
  const cols = [item.color ?? '#e8742a', '#f4f1ea', '#e8742a', '#3d6fb6']
  const spots: [number, number][] = [
    [0, 0],
    [0.34, 0.08],
    [-0.3, 0.12],
    [0.12, 0.38],
  ]
  return (
    <group>
      {spots.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Lathe c={cols[i]} pts={[[0, 0.01], [0.13, 0], [0.15, 0.37], [0.152, 0.38], [0.14, 0.38], [0.125, 0.05], [0, 0.05]]} seg={18} />
          <Cyl c={cols[i]} rt={0.148} h={0.015} p={[0, 0.3, 0]} seg={18} />
          <Cyl c={cols[i]} rt={0.154} h={0.02} p={[0, 0.355, 0]} seg={18} />
          <Ring c="#9aa0a8" rad={0.15} t={0.004} arc={Math.PI} p={[0, 0.36, 0]} r={[0, (i * 0.9) % Math.PI, 0]} />
          <Cyl c="#2a2c31" rt={0.012} h={0.08} p={[0, 0.51, 0]} r={[0, (i * 0.9) % Math.PI, Math.PI / 2]} seg={8} />
        </group>
      ))}
      <Lathe c="#3a3d44" pts={[[0, 0.37], [0.13, 0.37], [0.13, 0.39], [0, 0.39]]} seg={18} p={[-0.3, 0, 0.12]} />
    </group>
  )
}

// =====================================================================
// Photo / video
// =====================================================================

function FillerCase({ p, s, c }: { p: V3; s: V3; c: string }) {
  return (
    <group position={p}>
      <Box c={c} s={s} rad={0.025} p={[0, s[1] / 2, 0]} />
      <Box c="#3a3d44" s={[s[0] + 0.004, 0.015, s[2] + 0.004]} rad={0.006} p={[0, s[1] * 0.62, 0]} />
      <Box c="#f2b705" s={[0.035, 0.035, 0.015]} rad={0.006} p={[s[0] * 0.3, s[1] * 0.62, s[2] / 2 + 0.004]} />
      <Box c="#f2b705" s={[0.035, 0.035, 0.015]} rad={0.006} p={[-s[0] * 0.3, s[1] * 0.62, s[2] / 2 + 0.004]} />
    </group>
  )
}

function FillerShelfItems({ w, seed, y, d }: { w: number; seed: number; y: number; d: number }) {
  const r = rng(seed)
  const out: ReactNode[] = []
  let x = -w / 2 + 0.05
  let k = 0
  while (x < w / 2 - 0.15) {
    const kind = Math.floor(r() * 5)
    const c = ['#2a2c31', '#3a3d44', '#4a5a3a', '#2f3a4a', '#b8343c'][Math.floor(r() * 5)]
    if (kind <= 1) {
      const sw = 0.22 + r() * 0.3
      if (x + sw > w / 2 - 0.03) break
      out.push(<FillerCase key={k++} p={[x + sw / 2, y, 0]} s={[sw, 0.12 + r() * 0.16, Math.min(d - 0.06, 0.2 + r() * 0.2)]} c={c} />)
      x += sw + 0.03
    } else if (kind === 2) {
      out.push(
        <group key={k++} position={[x + 0.15, y, 0]}>
          <Box c={c} s={[0.28, 0.36, 0.18]} rad={0.06} p={[0, 0.18, 0]} />
          <Box c={c} s={[0.22, 0.14, 0.05]} rad={0.03} p={[0, 0.12, 0.1]} />
        </group>,
      )
      x += 0.33
    } else if (kind === 3) {
      out.push(
        <group key={k++} position={[x + 0.12, y, 0]}>
          {[0, 1, 2].map((i) => (
            <Box key={i} c="#2a2c31" s={[0.22, 0.035, 0.15]} rad={0.01} p={[0, 0.02 + i * 0.04, 0]} />
          ))}
          <Box c="#f8f4e4" s={[0.2, 0.004, 0.13]} rad={0.002} p={[0, 0.122, 0]} />
        </group>,
      )
      x += 0.27
    } else {
      // folded light stands / tripods lying lengthwise
      const len = Math.min(0.7, w / 2 - x - 0.05)
      if (len < 0.3) break
      out.push(
        <group key={k++} position={[x + len / 2, y + 0.04, 0]}>
          {[-0.03, 0, 0.03].map((dz) => (
            <Cyl key={dz} c="#2a2c31" rt={0.014} h={len} p={[0, 0, dz]} r={[0, 0, Math.PI / 2]} />
          ))}
        </group>,
      )
      x += len + 0.04
    }
  }
  return <>{out}</>
}

function ShelfUnit({ w, h, d, levels, seed, p, frame = BLK }: { w: number; h: number; d: number; levels: number[]; seed: number; p: V3; frame?: string }) {
  return (
    <group position={p}>
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <Box key={`${sx}${sz}`} c={frame} s={[0.04, h, 0.04]} rad={0.008} p={[sx * (w / 2 - 0.02), h / 2, sz * (d / 2 - 0.02)]} />))}
      {levels.map((y, i) => (
        <group key={y}>
          <Box c="#5c626c" s={[w, 0.025, d]} rad={0.006} p={[0, y, 0]} />
          <FillerShelfItems w={w} d={d} y={y + 0.013} seed={seed + i * 7} />
        </group>
      ))}
    </group>
  )
}

/**
 * Photo / video gear wall: shelving towers left and right, a workbench in
 * the middle with two shelves above it, everything loaded with cases, bags,
 * stands and lights. Cameras and lenses on the bench are separate items.
 */
export function PhotoShelves({ item }: M) {
  const top = item.color ?? BUTCHER
  const D = 0.55
  return (
    <group>
      <ShelfUnit w={1.3} h={2.3} d={D} levels={[0.12, 0.62, 1.12, 1.62, 2.1]} seed={11} p={[-1.95, 0, 0]} />
      <ShelfUnit w={1.3} h={2.3} d={D} levels={[0.12, 0.62, 1.12, 1.62, 2.1]} seed={29} p={[1.95, 0, 0]} />
      {/* centre bench */}
      <Box c={top} s={[2.5, 0.05, 0.7]} rad={0.012} p={[0, TOP - 0.025, 0.06]} />
      <Box c={BLK} s={[0.6, 0.82, 0.62]} rad={0.012} p={[-0.92, 0.44, 0.04]} />
      <Drawers w={0.6} h={0.78} n={4} c="#3a3d44" p={[-0.92, 0.45, 0.36]} />
      <Box c={BLK} s={[0.6, 0.82, 0.62]} rad={0.012} p={[0.92, 0.44, 0.04]} />
      <Drawers w={0.6} h={0.78} n={4} c="#3a3d44" p={[0.92, 0.45, 0.36]} />
      <FillerCase p={[0, 0, 0.05]} s={[0.62, 0.26, 0.45]} c="#2a2c31" />
      <FillerCase p={[0, 0.27, 0.05]} s={[0.5, 0.2, 0.36]} c="#3a3d44" />
      {/* pegboard + shelves above the bench */}
      <Box c="#2f3238" s={[2.5, 1.3, 0.03]} rad={0.006} p={[0, 1.6, -0.25]} />
      {[1.55, 2.0].map((y, i) => (
        <group key={y} position={[0, 0, -0.1]}>
          <Box c="#5c626c" s={[2.5, 0.025, 0.32]} rad={0.006} p={[0, y, 0]} />
          <FillerShelfItems w={2.5} d={0.32} y={y + 0.013} seed={53 + i * 13} />
        </group>
      ))}
      {/* cables + batteries on the pegboard */}
      {[-0.8, -0.4, 0.4, 0.8].map((x, i) => (
        <Ring key={x} c={['#2a2c31', '#c8202e', '#3d6fb6', '#f2b705'][i]} rad={0.1} t={0.012} p={[x, 1.22, -0.22]} />
      ))}
      {/* tripods + light stands leaning at the ends */}
      {[-2.75, 2.75].map((x, i) => (
        <group key={x} position={[x, 0, 0.0]} rotation={[0, 0, i ? -0.08 : 0.08]}>
          {[0, 1, 2].map((k) => {
            const a = (k / 3) * Math.PI * 2
            return <Rod key={k} a={[Math.cos(a) * 0.03, 0, Math.sin(a) * 0.03]} b={[0, 1.7, 0]} r={0.013} c="#2a2c31" />
          })}
          <Box c="#3a3d44" s={[0.08, 0.1, 0.08]} rad={0.02} p={[0, 1.75, 0]} />
        </group>
      ))}
    </group>
  )
}

/**
 * Studio light: rectangular softbox (60 × 90 cm, portrait) on a three-leg
 * light stand, modelled on a standard continuous-light kit. Black tapered
 * shell to a speed ring, white diffuser on the front, lamp head + tilt bracket
 * behind, cable down the column. The diffuser faces +Z.
 */
export function Softbox({ item }: M) {
  const c = item.color ?? BLK
  const H = 1.75 // bracket height
  const legR = 0.42
  const collar = 0.62
  return (
    <group>
      {/* stand: three legs from the collar, braces to the column, telescoping column */}
      {[0, 1, 2].map((k) => {
        const a = (k / 3) * Math.PI * 2 + Math.PI / 3
        const foot: V3 = [Math.sin(a) * legR, 0.01, Math.cos(a) * legR]
        return (
          <group key={k}>
            <Rod a={[Math.sin(a) * 0.02, collar, Math.cos(a) * 0.02]} b={foot} r={0.011} c={c} />
            <Rod a={[Math.sin(a) * 0.18, 0.4, Math.cos(a) * 0.18]} b={[0, 0.3, 0]} r={0.007} c={c} />
            <Box c={c} s={[0.03, 0.015, 0.04]} rad={0.005} p={foot} />
          </group>
        )
      })}
      <Cyl c={c} rt={0.014} h={collar} p={[0, collar / 2, 0]} />
      <Cyl c={c} rt={0.026} h={0.05} p={[0, collar, 0]} />
      <Cyl c={c} rt={0.016} h={0.6} p={[0, collar + 0.3, 0]} />
      <Cyl c={c} rt={0.024} h={0.05} p={[0, collar + 0.6, 0]} />
      <Cyl c={c} rt={0.012} h={H - collar - 0.6} p={[0, (H + collar + 0.6) / 2, 0]} />
      <Box c={c} s={[0.035, 0.03, 0.02]} rad={0.008} p={[0.03, collar + 0.6, 0]} />
      {/* tilt bracket */}
      <Box c={c} s={[0.06, 0.1, 0.05]} rad={0.012} p={[0, H + 0.03, 0]} />
      <Cyl c={c} rt={0.03} h={0.03} p={[0.045, H + 0.05, 0]} r={[0, 0, Math.PI / 2]} />
      {/* softbox, tipped slightly down toward the subject */}
      <group position={[0, H + 0.18, 0.04]} rotation={[0.12, 0, 0]}>
        {/* lamp head behind the speed ring */}
        <Cyl c={c} rt={0.06} rb={0.07} h={0.16} p={[0, 0, -0.12]} r={[Math.PI / 2, 0, 0]} />
        {/* tapered shell: four sides, front 0.6 × 0.9, back 0.16 square */}
        <group rotation={[-Math.PI / 2, 0, 0]}>
          <group scale={[0.6 / 0.62, 1, 0.9 / 0.62]}>
            <Cyl c={c} rt={0.12} rb={0.44} h={0.34} seg={4} r={[0, Math.PI / 4, 0]} p={[0, -0.17, 0]} />
          </group>
        </group>
        {/* diffuser with a black rim */}
        <Box c={c} s={[0.62, 0.92, 0.02]} rad={0.01} p={[0, 0, 0.34]} />
        <Box c="#fbf8ee" s={[0.57, 0.87, 0.02]} rad={0.008} p={[0, 0, 0.35]} />
      </group>
      {/* power cable down the column */}
      <Tube
        pts={[
          [0.06, H + 0.12, -0.12],
          [0.07, H - 0.3, -0.03],
          [0.05, 0.9, -0.03],
          [0.25, 0.3, -0.1],
          [0.45, 0.005, -0.2],
        ]}
        r={0.005}
        c={c}
      />
    </group>
  )
}

/** Seamless white paper backdrop on stands, sweeping onto the floor. */
export function PhotoBackdrop({ item }: M) {
  const paper = item.color ?? '#fbfaf6'
  const W = 3.0
  return (
    <group>
      {[1, -1].map((s) => (
        <group key={s} position={[s * (W / 2 + 0.1), 0, -0.1]}>
          {[0, 1, 2].map((k) => {
            const a = (k / 3) * Math.PI * 2
            return <Rod key={k} a={[Math.sin(a) * 0.35, 0, Math.cos(a) * 0.35]} b={[0, 0.5, 0]} r={0.012} c={BLK} />
          })}
          <Cyl c={BLK} rt={0.016} h={2.4} p={[0, 1.6, 0]} />
        </group>
      ))}
      <Cyl c={BLK} rt={0.02} h={W + 0.3} p={[0, 2.75, -0.1]} r={[0, 0, Math.PI / 2]} />
      <Cyl c={paper} rt={0.07} h={W} p={[0, 2.75, -0.1]} r={[0, 0, Math.PI / 2]} seg={18} />
      {/* hanging sheet + curved sweep + floor run */}
      <Box c={paper} s={[W - 0.04, 2.3, 0.01]} rad={0.003} p={[0, 1.55, -0.03]} />
      <group position={[0, 0.4, 0.37]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.4, 0.4, W - 0.04, 16, 1, true, Math.PI, Math.PI / 2]} />
          <meshToonMaterial color={paper} side={2} />
        </mesh>
      </group>
      <Box c={paper} s={[W - 0.04, 0.01, 1.6]} rad={0.003} p={[0, 0.005, 1.17]} />
      {/* sandbags */}
      {[1, -1].map((s) => (
        <Box key={s} c="#b8343c" s={[0.25, 0.1, 0.16]} rad={0.04} p={[s * (W / 2 + 0.1), 0.05, 0.2]} />
      ))}
    </group>
  )
}

/** Camera on a video tripod at eye height. label "FX6" → cinema body, otherwise mirrorless. */
export function CameraTripod({ item }: M) {
  const cine = (item.label ?? '').toUpperCase().includes('FX6')
  const h = 1.3
  return (
    <group>
      {[0, 1, 2].map((k) => {
        const a = (k / 3) * Math.PI * 2 + Math.PI
        return <Rod key={k} a={[Math.sin(a) * 0.42, 0, Math.cos(a) * 0.42]} b={[0, h - 0.1, 0]} r={0.016} c="#2a2c31" />
      })}
      <Tube pts={[[0.2, 0.35, 0.12], [-0.2, 0.35, 0.12], [0, 0.35, -0.23]]} closed r={0.008} c="#2a2c31" />
      <Cyl c="#3a3d44" rt={0.06} h={0.1} p={[0, h - 0.05, 0]} />
      <Box c="#2a2c31" s={[0.12, 0.08, 0.14]} rad={0.02} p={[0, h + 0.04, 0]} />
      <Rod a={[0.05, h + 0.06, -0.05]} b={[0.25, h - 0.08, -0.45]} r={0.012} c="#2a2c31" />
      <group position={[0, h + 0.08, 0]}>{cine ? <CineCamera item={item} /> : <Camera item={item} />}</group>
    </group>
  )
}

export function Stool({ item }: M) {
  const c = item.color ?? '#2a2c31'
  return (
    <group>
      {[0, 1, 2, 3].map((k) => {
        const a = (k / 4) * Math.PI * 2 + Math.PI / 4
        return <Rod key={k} a={[Math.sin(a) * 0.22, 0, Math.cos(a) * 0.22]} b={[Math.sin(a) * 0.13, 0.64, Math.cos(a) * 0.13]} r={0.014} c={c} />
      })}
      <Ring c={c} rad={0.18} t={0.01} p={[0, 0.25, 0]} r={[Math.PI / 2, 0, 0]} />
      <Cyl c="#b07a44" rt={0.18} h={0.04} p={[0, 0.66, 0]} seg={20} />
    </group>
  )
}

/** Grip cart loaded with cases, a drone, stands and sandbags. */
export function GripCart({ item }: M) {
  const c = item.color ?? '#2a2c31'
  const W = 1.1
  const D = 0.6
  return (
    <group>
      {[0.25, 0.8].map((y) => (
        <Box key={y} c="#5c626c" s={[W, 0.03, D]} rad={0.006} p={[0, y, 0]} />
      ))}
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <Box key={`${sx}${sz}`} c={c} s={[0.035, 0.85, 0.035]} rad={0.008} p={[sx * (W / 2 - 0.02), 0.5, sz * (D / 2 - 0.02)]} />))}
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <Caster key={`${sx}${sz}`} p={[sx * (W / 2 - 0.05), 0.0, sz * (D / 2 - 0.05)]} />))}
      <Rod a={[-W / 2 - 0.02, 0.9, -0.25]} b={[-W / 2 - 0.02, 0.9, 0.25]} r={0.015} c={c} />
      <FillerCase p={[0.22, 0.265, 0]} s={[0.55, 0.22, 0.42]} c="#2a2c31" />
      <FillerCase p={[-0.28, 0.265, 0.02]} s={[0.4, 0.3, 0.36]} c="#3a3d44" />
      <FillerCase p={[0.25, 0.815, 0.02]} s={[0.42, 0.14, 0.3]} c="#2f3a4a" />
      {/* drone on top */}
      <group position={[-0.25, 0.815, 0]}>
        <Box c="#7d828c" s={[0.09, 0.06, 0.2]} rad={0.025} p={[0, 0.05, 0]} />
        {[
          [1, 1],
          [-1, 1],
          [1, -1],
          [-1, -1],
        ].map(([sx, sz]) => (
          <Box key={`${sx}${sz}`} c="#7d828c" s={[0.14, 0.015, 0.02]} rad={0.006} p={[sx * 0.09, 0.06, sz * 0.06]} r={[0, sx * sz * 0.5, 0]} />
        ))}
      </group>
      {/* stands strapped upright at the back */}
      {[-0.35, -0.2, 0.0, 0.2].map((x) => (
        <Cyl key={x} c="#2a2c31" rt={0.018} h={1.5} p={[x, 1.0, -D / 2 + 0.06]} />
      ))}
      {[0.35, 0.45].map((x) => (
        <Box key={x} c="#b8343c" s={[0.2, 0.08, 0.14]} rad={0.035} p={[x, 0.05, 0.1]} />
      ))}
    </group>
  )
}

// =====================================================================
// 3D printing
// =====================================================================

/** Original Prusa i3 MK3S on a small table. */
export function Printer3D({ item }: M) {
  const orange = item.color ?? '#f26b2a'
  const h = 0.75
  return (
    <group>
      <Box c="#e9e6dc" s={[0.8, 0.04, 0.7]} rad={0.012} p={[0, h - 0.02, 0]} />
      <Legs4 w={0.8} d={0.7} h={h - 0.04} c="#3a3d44" t={0.04} />
      <group position={[0, h, 0]}>
        {/* Y frame + bed */}
        <Box c={BLK} s={[0.4, 0.04, 0.5]} rad={0.01} p={[0, 0.06, 0]} />
        {[-1, 1].map((s) => (
          <Box key={s} c={BLK} s={[0.03, 0.04, 0.5]} rad={0.006} p={[s * 0.18, 0.02, 0]} />
        ))}
        <Box c="#2a2c31" s={[0.26, 0.01, 0.24]} rad={0.003} p={[0, 0.1, 0.04]} />
        <Box c="#c9b98c" s={[0.25, 0.003, 0.23]} rad={0.001} p={[0, 0.106, 0.04]} />
        {/* aluminium upright frame */}
        <Box c="#2a2c31" s={[0.44, 0.42, 0.02]} rad={0.008} p={[0, 0.27, -0.02]} />
        <Box c="#3a3d44" s={[0.3, 0.28, 0.025]} rad={0.008} p={[0, 0.24, -0.02]} />
        {/* Z rods + X carriage with orange printed parts */}
        {[-1, 1].map((s) => (
          <group key={s}>
            <Cyl c={CHR} rt={0.005} h={0.38} p={[s * 0.18, 0.29, 0.02]} />
            <Box c={orange} s={[0.06, 0.05, 0.05]} rad={0.01} p={[s * 0.18, 0.47, 0.02]} />
            <Box c={orange} s={[0.06, 0.06, 0.05]} rad={0.01} p={[s * 0.18, 0.24, 0.03]} />
          </group>
        ))}
        <Cyl c={CHR} rt={0.004} h={0.36} p={[0, 0.25, 0.04]} r={[0, 0, Math.PI / 2]} />
        <Box c={orange} s={[0.07, 0.09, 0.07]} rad={0.012} p={[0.03, 0.24, 0.07]} />
        <Box c={BLK} s={[0.05, 0.04, 0.04]} rad={0.008} p={[0.03, 0.3, 0.07]} />
        {/* LCD on the front */}
        <Box c={orange} s={[0.18, 0.06, 0.03]} rad={0.008} p={[0, 0.06, 0.27]} r={[-0.35, 0, 0]} />
        <Box c="#2b4f8f" s={[0.11, 0.035, 0.005]} rad={0.002} p={[0, 0.065, 0.287]} r={[-0.35, 0, 0]} />
        {/* spool on top */}
        <group position={[0, 0.55, -0.02]} rotation={[0, 0, Math.PI / 2]}>
          <Cyl c="#f26b2a" rt={0.09} h={0.055} />
          <Cyl c="#2a2c31" rt={0.1} h={0.006} p={[0, 0.03, 0]} />
          <Cyl c="#2a2c31" rt={0.1} h={0.006} p={[0, -0.03, 0]} />
        </group>
        {/* a print in progress */}
        <Cyl c="#3fb37f" rt={0.03} rb={0.045} h={0.05} p={[0.03, 0.13, 0.05]} seg={6} />
      </group>
    </group>
  )
}

/** Print farm bench behind the printer: filament shelves, second printer, bins. */
export function PrinterWorkstation({ item }: M) {
  const top = item.color ?? '#e9e6dc'
  const spoolCols = ['#f26b2a', '#2a2c31', '#f4f1ea', '#3fb37f', '#3d6fb6', '#c8202e', '#f2b705', '#7d5bc9']
  return (
    <group>
      <Bench w={2.2} d={0.7} top={top} frame="#3a3d44" />
      {/* enclosure with a second printer */}
      <group position={[-0.65, TOP, 0]}>
        <Box c="#3a3d44" s={[0.62, 0.62, 0.6]} rad={0.02} p={[0, 0.31, 0]} />
        <Box c="#bcd8e6" s={[0.54, 0.54, 0.01]} rad={0.01} p={[0, 0.32, 0.301]} />
        <Box c="#f26b2a" s={[0.36, 0.3, 0.3]} rad={0.02} p={[0, 0.2, 0]} />
      </group>
      {/* parts bins + laptop + calipers live on the right */}
      {[0.2, 0.4, 0.6].map((x, i) => (
        <Box key={x} c={['#3d6fb6', '#c8202e', '#f2b705'][i]} s={[0.16, 0.1, 0.24]} rad={0.015} p={[x, TOP + 0.05, -0.15]} />
      ))}
      <group position={[0.65, TOP + 0.01, 0.12]} rotation={[0, -0.3, 0]}>
        <Box c="#b8bcc4" s={[0.34, 0.015, 0.24]} rad={0.008} />
        <Box c="#b8bcc4" s={[0.34, 0.22, 0.015]} rad={0.008} p={[0, 0.11, -0.12]} r={[-0.25, 0, 0]} />
        <Box c="#1f2a38" s={[0.3, 0.18, 0.004]} rad={0.003} p={[0, 0.11, -0.11]} r={[-0.25, 0, 0]} />
      </group>
      {/* filament wall shelf */}
      {[1.45, 1.85].map((y, row) => (
        <group key={y} position={[0, y, -0.25]}>
          <Box c="#5c626c" s={[2.2, 0.025, 0.26]} rad={0.006} />
          {Array.from({ length: 8 }, (_, i) => (
            <group key={i} position={[-0.95 + i * 0.27, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
              <Cyl c={spoolCols[(i + row * 3) % spoolCols.length]} rt={0.09} h={0.06} />
              <Cyl c="#2a2c31" rt={0.1} h={0.005} p={[0, 0.032, 0]} />
              <Cyl c="#2a2c31" rt={0.1} h={0.005} p={[0, -0.032, 0]} />
            </group>
          ))}
        </group>
      ))}
    </group>
  )
}

// =====================================================================
// Elite Designs — draftsman desk + blueprint cubbies, big drafting table
// =====================================================================

function Monitor({ p, ry = 0 }: { p: V3; ry?: number }) {
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <Box c={BLK} s={[0.22, 0.015, 0.16]} rad={0.006} p={[0, 0.008, 0]} />
      <Box c={BLK} s={[0.04, 0.3, 0.03]} rad={0.008} p={[0, 0.16, -0.03]} />
      <Box c={BLK} s={[0.62, 0.38, 0.03]} rad={0.012} p={[0, 0.34, 0.0]} />
      <Box c="#1f2a38" s={[0.58, 0.34, 0.005]} rad={0.004} p={[0, 0.34, 0.016]} />
      {/* CAD floor plan on screen */}
      <Box c="#7fd3ff" s={[0.4, 0.004, 0.003]} rad={0.001} p={[0, 0.42, 0.019]} />
      <Box c="#7fd3ff" s={[0.004, 0.2, 0.003]} rad={0.001} p={[-0.2, 0.32, 0.019]} />
      <Box c="#7fd3ff" s={[0.25, 0.004, 0.003]} rad={0.001} p={[0.075, 0.27, 0.019]} />
    </group>
  )
}

export function DraftDesk({ item }: M) {
  const top = item.color ?? '#e9e6dc'
  const h = 0.75
  return (
    <group>
      {/* desk */}
      <group position={[-0.55, 0, 0]}>
        <Box c={top} s={[1.6, 0.04, 0.75]} rad={0.012} p={[0, h - 0.02, 0]} />
        <Box c="#3a3d44" s={[0.04, h - 0.04, 0.68]} rad={0.008} p={[-0.78, (h - 0.04) / 2, 0]} />
        <Box c="#3a3d44" s={[0.45, 0.62, 0.62]} rad={0.012} p={[0.5, 0.33, 0]} />
        <Drawers w={0.45} h={0.6} n={3} c="#5c626c" p={[0.5, 0.33, 0.315]} />
        <Monitor p={[-0.1, h, -0.15]} />
        <Box c={BLK} s={[0.44, 0.02, 0.14]} rad={0.008} p={[-0.1, h + 0.01, 0.15]} />
        <Box c={BLK} s={[0.06, 0.03, 0.1]} rad={0.02} p={[0.22, h + 0.015, 0.16]} />
        <Box c={BLK} s={[0.2, 0.42, 0.42]} rad={0.02} p={[-0.6, 0.21, 0.0]} />
        {/* desk lamp */}
        <Rod a={[-0.6, h, -0.25]} b={[-0.5, h + 0.45, -0.2]} r={0.01} c="#3a3d44" />
        <Cone c="#3a3d44" rad={0.07} h={0.1} p={[-0.42, h + 0.43, -0.12]} r={[0.8, 0, 0]} />
      </group>
      {/* cubby tower full of blueprint rolls */}
      <group position={[0.85, 0, -0.08]}>
        <Box c="#b07a44" s={[1.1, 1.9, 0.55]} rad={0.012} p={[0, 0.95, 0]} />
        {Array.from({ length: 4 }, (_, i) =>
          Array.from({ length: 6 }, (_, j) => {
            const x = -0.4 + i * 0.267
            const y = 0.22 + j * 0.3
            const r = rng(i * 17 + j * 5 + 3)
            return (
              <group key={`${i},${j}`} position={[x, y, 0.2]}>
                <Box c="#5a3a1f" s={[0.23, 0.26, 0.2]} rad={0.004} p={[0, 0, 0.0]} />
                {Array.from({ length: 3 + Math.floor(r() * 3) }, (_, k) => (
                  <Cyl
                    key={k}
                    c={['#f1ead6', '#dfe9f2', '#e9e1c8', '#cfe0ea'][Math.floor(r() * 4)]}
                    rt={0.028}
                    h={0.3 + r() * 0.12}
                    p={[-0.07 + (k % 3) * 0.07, -0.08 + Math.floor(k / 3) * 0.06, 0.02 + r() * 0.04]}
                    r={[Math.PI / 2, 0, 0]}
                    seg={10}
                  />
                ))}
              </group>
            )
          }),
        )}
      </group>
    </group>
  )
}

/** Big flat layout table with a full blueprint sheet. */
export function DraftingTable({ item }: M) {
  const top = item.color ?? '#e9e6dc'
  const h = 0.95
  const W = 2.4
  const D = 1.4
  return (
    <group>
      <Box c={top} s={[W, 0.05, D]} rad={0.012} p={[0, h - 0.025, 0]} />
      <Box c="#3a3d44" s={[W - 0.2, 0.5, D - 0.2]} rad={0.02} p={[0, 0.45, 0]} />
      {Array.from({ length: 3 }, (_, i) => (
        <Box key={i} c="#5c626c" s={[W - 0.28, 0.12, 0.02]} rad={0.006} p={[0, 0.3 + i * 0.14, D / 2 - 0.09]} />
      ))}
      {/* blueprint */}
      <Box c="#2a5a9c" s={[1.9, 0.004, 1.15]} rad={0.001} p={[0, h + 0.002, 0]} />
      {[-0.7, -0.3, 0.1, 0.5].map((x) => (
        <Box key={x} c="#cfe2f5" s={[0.006, 0.002, 0.9]} rad={0.001} p={[x, h + 0.005, -0.02]} />
      ))}
      {[-0.35, 0.05, 0.3].map((z) => (
        <Box key={z} c="#cfe2f5" s={[1.5, 0.002, 0.006]} rad={0.001} p={[-0.1, h + 0.005, z]} />
      ))}
      <Box c="#cfe2f5" s={[0.5, 0.002, 0.3]} rad={0.001} p={[0.55, h + 0.005, 0.32]} />
      <Box c="#2a5a9c" s={[0.47, 0.003, 0.27]} rad={0.001} p={[0.55, h + 0.006, 0.32]} />
      {/* weights, scale ruler, pencil, rolls */}
      {[
        [-0.93, -0.55],
        [0.93, -0.55],
        [-0.93, 0.55],
      ].map(([x, z]) => (
        <Cyl key={`${x}${z}`} c="#3a3d44" rt={0.04} h={0.05} p={[x, h + 0.025, z]} />
      ))}
      <Cone c="#e9e6dc" rad={0.025} h={0.5} seg={3} p={[0.2, h + 0.015, -0.2]} r={[0, 0, Math.PI / 2]} />
      <Cyl c="#f2b705" rt={0.005} h={0.18} p={[-0.3, h + 0.008, 0.2]} r={[0, 0, Math.PI / 2]} />
      {[0, 1, 2].map((i) => (
        <Cyl key={i} c={['#f1ead6', '#dfe9f2', '#e9e1c8'][i]} rt={0.035} h={0.8} p={[-0.6 + i * 0.08, h + 0.035, 0.62]} r={[0, 0, Math.PI / 2]} />
      ))}
    </group>
  )
}

/** Drafting chair on casters. */
export function Chair({ item }: M) {
  const c = item.color ?? '#2a2c31'
  return (
    <group>
      {[0, 1, 2, 3, 4].map((k) => {
        const a = (k / 5) * Math.PI * 2
        return (
          <group key={k}>
            <Box c={BLK} s={[0.04, 0.03, 0.3]} rad={0.012} p={[Math.sin(a) * 0.15, 0.06, Math.cos(a) * 0.15]} r={[0, a, 0]} />
            <Cyl c={BLK} rt={0.025} h={0.03} p={[Math.sin(a) * 0.3, 0.025, Math.cos(a) * 0.3]} r={[0, 0, Math.PI / 2]} />
          </group>
        )
      })}
      <Cyl c={CHR} rt={0.025} h={0.5} p={[0, 0.33, 0]} />
      <Ring c={CHR} rad={0.2} t={0.01} p={[0, 0.35, 0]} r={[Math.PI / 2, 0, 0]} />
      <Box c={c} s={[0.46, 0.08, 0.44]} rad={0.04} p={[0, 0.62, 0]} />
      <Box c={c} s={[0.42, 0.42, 0.07]} rad={0.04} p={[0, 0.95, -0.2]} r={[-0.1, 0, 0]} />
      <Box c={BLK} s={[0.04, 0.3, 0.04]} rad={0.012} p={[0, 0.72, -0.22]} />
    </group>
  )
}

// =====================================================================
// Formula / race shop
// =====================================================================

/** Stack of four spare FSAE slicks on rims. */
export function TireStack({ item }: M) {
  const n = 4
  return (
    <group>
      {Array.from({ length: n }, (_, i) => (
        <group key={i} position={[0, 0.095 + i * 0.19, 0]} rotation={[0, i * 0.7, Math.PI / 2]}>
          <Tire p={[0, 0, 0]} R={0.205} W={0.19} rimR={0.127} rim="race" rimC={item.color ?? '#c5c9cf'} letters="HOOSIER" side={1} />
        </group>
      ))}
    </group>
  )
}

/** Free-standing steel-top bench (island). */
export function SteelBench({ item }: M) {
  return <Bench w={1.8} d={0.7} top={item.color ?? '#8d939c'} frame="#3a3d44" />
}
