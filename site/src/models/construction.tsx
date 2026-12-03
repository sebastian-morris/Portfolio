// Construction / landscape tools, rebuilt from reference photos:
//   chainsaw      Stihl MS 271 Farm Boss, 20" bar (Wikimedia: "Stihl Farm Boss Chainsaw")
//   leaf blower   Stihl BG 86 handheld (Wikimedia: "Moscow, Stihl BG 86 leaf blower")
//   hedge trimmer petrol double-sided trimmer, 24" blade (Stihl HS 56 proportions)
//   string trimmer Stihl FS-series loop-handle trimmer (Wikimedia: "Stihl FS350")
//   pickaxe, bow rake, round-point shovel, 10 lb sledge, contractor wheelbarrow,
//   forward plate compactor (Wikimedia: "Plate compactor", Honda GX engine)
// Side outlines are traced at real size in metres (see trace.tsx). The hanging
// tools are wall items: drawn in the wall plane, back on z = 0, centred on the origin.
import { useMemo } from 'react'
import * as THREE from 'three'
import type { PlacedBase } from '../types'
import { Box, Cyl, Ball, Ring } from './prims'
import { Lathe, Prof, Rod, Tire, Tube, type V3 } from './kit'
import { useMat } from './toon'
import { arc, Centred, Fork, Hook, rrect, Slab, smooth, teeth, XCyl, ZDisc, type P2 } from './trace'

type M = { item: PlacedBase }

const ORANGE = '#f26b1d'
const HOUSING = '#e7e5df'
const BLACK = '#25272c'
const RUBBER = '#2f3137'
const BAR = '#cfd3d8'
const CHAIN = '#4a4d54'
const STEEL = '#a9aeb6'
const BRIGHT = '#d4d8de'
const FORGED = '#3f434a'
const HICKORY = '#c99a5e'
const FUEL = '#d9cfa6'

/** Short run of tube with ball joints so bends don't show gaps. */
function Pipe({ pts, r, c, closed = false }: { pts: V3[]; r: number; c: string; closed?: boolean }) {
  return (
    <>
      <Tube pts={pts} r={r} c={c} closed={closed} />
      {pts.map((p, i) => (
        <Ball key={i} c={c} rad={r} p={p} seg={8} />
      ))}
    </>
  )
}

// =====================================================================
// Chainsaw — hangs on a hook through the top handle, bar to the side
// =====================================================================

const CS_REAR = smooth([[0.02, 0.17], [0.0, 0.115], [0.008, 0.05], [0.04, 0.015], [0.16, 0.008], [0.17, 0.1], [0.16, 0.19], [0.1, 0.205], [0.05, 0.198]])
const CS_REAR_HOLE = smooth([[0.04, 0.06], [0.125, 0.048], [0.13, 0.15], [0.08, 0.165], [0.045, 0.145]])
const CS_BODY = smooth([[0.15, 0.012], [0.39, 0.006], [0.43, 0.03], [0.44, 0.11], [0.42, 0.155], [0.32, 0.172], [0.15, 0.172]], 4)
const CS_SHROUD = smooth([[0.14, 0.15], [0.15, 0.2], [0.2, 0.232], [0.29, 0.235], [0.35, 0.205], [0.37, 0.16], [0.3, 0.142]])
const CS_GUARD: P2[] = [[0.405, 0.17], [0.43, 0.165], [0.475, 0.285], [0.452, 0.298]]
const CS_CLUTCH = smooth([[0.33, 0.016], [0.47, 0.02], [0.5, 0.055], [0.49, 0.118], [0.43, 0.14], [0.345, 0.125]])
const CS_BAR: P2[] = [[0.4, 0.038], [0.88, 0.056], ...arc(0.88, 0.075, 0.019, -90, 90, 8), [0.4, 0.104]]
const CS_CHAIN: P2[] = [[0.4, 0.03], [0.88, 0.049], ...arc(0.88, 0.075, 0.026, -90, 90, 8), [0.4, 0.112]]
const CS_TRIGGER: P2[] = [[0.07, 0.158], [0.108, 0.155], [0.1, 0.128], [0.076, 0.13]]

export function Chainsaw({ item }: M) {
  const c = item.color ?? ORANGE
  const Z = 0.13
  return (
    <Centred c={[0.453, 0.152]}>
      <Hook x={0.3} y={0.25} len={0.2} />
      <Slab o={CS_REAR} h={[CS_REAR_HOLE]} t={0.05} c={c} z={Z} b={0.012} />
      <Slab o={CS_TRIGGER} t={0.03} c={BLACK} z={Z} b={0.004} />
      <Slab o={CS_BODY} t={0.2} c={HOUSING} z={Z} b={0.025} />
      <Slab o={CS_SHROUD} t={0.21} c={c} z={Z} b={0.03} />
      <Cyl c={BLACK} rt={0.016} h={0.02} p={[0.235, 0.238, Z]} />
      <Pipe pts={[[0.1, 0.198, Z], [0.16, 0.248, Z], [0.25, 0.272, Z], [0.37, 0.272, Z], [0.405, 0.25, Z], [0.415, 0.19, Z]]} r={0.013} c={BLACK} />
      <Slab o={CS_GUARD} t={0.21} c={BLACK} z={Z} b={0.006} />
      {/* bar + chain run out from under the clutch cover */}
      <Slab o={CS_CHAIN} t={0.006} c={CHAIN} z={0.205} b={0} />
      <Slab o={CS_BAR} t={0.009} c={BAR} z={0.205} b={0} />
      <Box c={BLACK} s={[0.2, 0.012, 0.002]} rad={0.001} p={[0.62, 0.07, 0.2105]} />
      <Box c={BLACK} s={[0.06, 0.012, 0.002]} rad={0.001} p={[0.77, 0.072, 0.2105]} />
      <Slab o={CS_CLUTCH} t={0.045} c={HOUSING} z={Z + 0.095} b={0.012} />
      <ZDisc x={0.41} y={0.07} z={0.255} r={0.011} t={0.012} c={STEEL} seg={6} />
      <ZDisc x={0.45} y={0.072} z={0.255} r={0.011} t={0.012} c={STEEL} seg={6} />
      <Box c="#8d929b" s={[0.035, 0.06, 0.1]} rad={0.01} p={[0.448, 0.125, Z - 0.03]} />
      {/* caps + side badge */}
      <ZDisc x={0.2} y={0.045} z={0.235} r={0.018} t={0.01} c={BLACK} seg={12} />
      <ZDisc x={0.26} y={0.04} z={0.235} r={0.015} t={0.01} c={BLACK} seg={12} />
      <Box c={c} s={[0.1, 0.026, 0.004]} rad={0.002} p={[0.27, 0.105, 0.231]} />
    </Centred>
  )
}

// =====================================================================
// Leaf blower — hangs by its top handle, blower tube angled down
// =====================================================================

const BL_BODY = smooth([[-0.17, -0.125], [0.08, -0.135], [0.15, -0.095], [0.17, -0.02], [0.15, 0.075], [0.08, 0.125], [-0.05, 0.14], [-0.15, 0.1], [-0.185, 0.0]])
const BL_TANK = rrect(-0.12, -0.172, 0.07, -0.12, 0.02)
const BL_TRIGGER: P2[] = [[-0.045, 0.218], [0.0, 0.214], [-0.01, 0.19], [-0.038, 0.19]]

export function LeafBlower({ item }: M) {
  const c = item.color ?? ORANGE
  const Z = 0.14
  return (
    <Centred c={[0.405, -0.01]}>
      <Hook x={-0.02} y={0.214} len={0.2} />
      <Slab o={BL_BODY} t={0.24} c={HOUSING} z={Z} b={0.045} />
      <Slab o={BL_TANK} t={0.2} c={FUEL} z={Z} b={0.015} />
      {/* intake side: round orange fan cover with grille rings */}
      <ZDisc x={0.01} y={0.0} z={0.275} r={0.108} t={0.035} c={c} seg={32} />
      {[0.088, 0.066, 0.044].map((r) => (
        <Ring key={r} c="#7d3a12" rad={r} t={0.0045} p={[0.01, 0, 0.276]} />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <Box key={i} c={c} s={[0.006, 0.1, 0.006]} rad={0.002} p={[0.01, 0, 0.277]} r={[0, 0, (i * Math.PI) / 8]} />
      ))}
      <ZDisc x={0.01} y={0} z={0.284} r={0.022} t={0.012} c={RUBBER} seg={16} />
      {/* handle + trigger */}
      <Pipe pts={[[-0.13, 0.095, Z], [-0.105, 0.2, Z], [-0.02, 0.235, Z], [0.07, 0.215, Z], [0.115, 0.12, Z]]} r={0.016} c={RUBBER} />
      <Slab o={BL_TRIGGER} t={0.024} c={BLACK} z={Z} b={0.004} />
      <Box c={BLACK} s={[0.02, 0.06, 0.02]} rad={0.008} p={[-0.192, 0.02, Z + 0.06]} />
      {/* outlet, flex joint and two-piece tube */}
      <group position={[0.16, -0.08, Z]} rotation={[0, 0, -0.2]}>
        <XCyl x0={-0.02} x1={0.09} r0={0.044} c={RUBBER} />
        {[0.012, 0.032, 0.052, 0.072].map((x) => (
          <Ring key={x} c={BLACK} rad={0.044} t={0.006} p={[x, 0, 0]} r={[0, Math.PI / 2, 0]} />
        ))}
        <XCyl x0={0.09} x1={0.48} r0={0.041} r1={0.036} c="#3a3d44" />
        <XCyl x0={0.47} x1={0.5} r0={0.043} c={RUBBER} />
        <XCyl x0={0.5} x1={0.8} r0={0.036} r1={0.031} c="#3a3d44" />
        <Box c={RUBBER} s={[0.06, 0.034, 0.07]} rad={0.014} p={[0.82, 0, 0]} />
      </group>
    </Centred>
  )
}

// =====================================================================
// Hedge trimmer — hangs level on two hooks
// =====================================================================

const HT_REAR = smooth([[0.0, 0.065], [0.03, 0.135], [0.1, 0.165], [0.2, 0.155], [0.245, 0.11], [0.245, 0.025], [0.05, 0.012]])
const HT_REAR_HOLE = smooth([[0.04, 0.065], [0.07, 0.115], [0.13, 0.13], [0.195, 0.115], [0.205, 0.055], [0.07, 0.045]])
const HT_BODY = smooth([[0.22, 0.005], [0.42, 0.005], [0.465, 0.04], [0.455, 0.12], [0.38, 0.15], [0.24, 0.14]])
const HT_COVER = smooth([[0.25, 0.11], [0.28, 0.168], [0.36, 0.178], [0.425, 0.145], [0.44, 0.1], [0.34, 0.095]])
const HT_GEARBOX: P2[] = [[0.44, 0.02], [0.56, 0.03], [0.585, 0.07], [0.565, 0.09], [0.45, 0.085]]
const HT_BLADE: P2[] = [
  ...teeth([0.56, 0.035], [1.04, 0.035], 0.034, 0.02, -1),
  ...arc(1.04, 0.05, 0.015, -90, 90, 6),
  ...teeth([1.04, 0.065], [0.56, 0.065], 0.034, 0.02, -1),
]

export function HedgeTrimmer({ item }: M) {
  const c = item.color ?? ORANGE
  const Z = 0.12
  return (
    <Centred c={[0.54, 0.1]}>
      <Hook x={0.13} y={0.122} len={0.17} />
      <Hook x={0.86} y={0.006} len={0.17} />
      <Slab o={HT_REAR} h={[HT_REAR_HOLE]} t={0.045} c={c} z={Z} b={0.012} />
      <Slab o={HT_BODY} t={0.2} c={HOUSING} z={Z} b={0.03} />
      <Slab o={HT_COVER} t={0.205} c={c} z={Z} b={0.03} />
      <Slab o={HT_GEARBOX} t={0.07} c="#8d929b" z={Z} b={0.01} />
      {/* wrap-around front handle + hand guard */}
      <Ring c={RUBBER} rad={0.11} t={0.012} arc={(220 * Math.PI) / 180} p={[0.49, 0.09, Z]} r={[0, Math.PI / 2, (-20 * Math.PI) / 180]} />
      <Box c="#3d4046" s={[0.008, 0.17, 0.2]} rad={0.004} p={[0.528, 0.11, Z]} />
      {/* double-sided cutter bar */}
      <Slab o={HT_BLADE} t={0.006} c={BAR} z={Z} b={0} />
      <Box c="#3a3d44" s={[0.48, 0.016, 0.012]} rad={0.003} p={[0.8, 0.05, Z]} />
      <Slab o={rrect(1.045, 0.03, 1.08, 0.07, 0.012)} t={0.016} c={c} z={Z} b={0.004} />
    </Centred>
  )
}

// =====================================================================
// String trimmer — hangs vertically from its loop handle, engine up
// =====================================================================

const ST_BODY = smooth([[-0.07, 1.42], [0.06, 1.42], [0.1, 1.48], [0.11, 1.62], [0.07, 1.7], [-0.02, 1.73], [-0.09, 1.67], [-0.1, 1.52]])
const ST_COVER = smooth([[-0.085, 1.56], [-0.03, 1.715], [0.07, 1.695], [0.105, 1.6], [0.04, 1.55]])
const ST_GRIP = smooth([[-0.022, 1.17], [0.022, 1.17], [0.028, 1.27], [0.026, 1.36], [-0.026, 1.36], [-0.028, 1.27]])
const ST_TRIGGER: P2[] = [[0.026, 1.24], [0.058, 1.26], [0.055, 1.31], [0.027, 1.325]]
const ST_GUARD: P2[] = [[0.01, 0.075], ...arc(0.01, 0.075, 0.15, 95, 265, 12)]

export function WeedEater({ item }: M) {
  const c = item.color ?? ORANGE
  const Z = 0.1
  return (
    <Centred c={[0.055, 0.865]}>
      <Hook x={0.17} y={1.152} len={0.15} />
      <Cyl c="#c4c8ce" rt={0.013} h={1.32} p={[0, 0.78, Z]} seg={12} />
      {/* engine */}
      <Slab o={rrect(-0.06, 1.36, 0.07, 1.43, 0.02)} t={0.15} c={FUEL} z={Z} b={0.015} />
      <Slab o={ST_BODY} t={0.18} c={HOUSING} z={Z} b={0.03} />
      <Slab o={ST_COVER} t={0.185} c={c} z={Z} b={0.03} />
      <Box c={BLACK} s={[0.025, 0.07, 0.025]} rad={0.01} p={[-0.115, 1.58, Z + 0.04]} />
      {/* throttle grip + loop handle */}
      <Slab o={ST_GRIP} t={0.05} c={BLACK} z={Z} b={0.012} />
      <Slab o={ST_TRIGGER} t={0.02} c={BLACK} z={Z} b={0.004} />
      <Box c={c} s={[0.014, 0.014, 0.02]} rad={0.004} p={[-0.03, 1.33, Z + 0.01]} />
      <Pipe pts={[[0.015, 0.93, Z], [0.12, 0.955, Z], [0.215, 1.03, Z], [0.225, 1.12, Z], [0.17, 1.17, Z], [0.085, 1.11, Z], [0.015, 0.99, Z]]} r={0.012} c={BLACK} closed />
      <Box c={BLACK} s={[0.05, 0.07, 0.05]} rad={0.012} p={[0.005, 0.96, Z]} />
      {/* gearhead, guard, cutting head + line */}
      <Box c="#5c626c" s={[0.04, 0.07, 0.05]} rad={0.015} p={[0, 0.115, Z]} r={[0, 0, 0.35]} />
      <Slab o={ST_GUARD} t={0.03} c={c} z={Z + 0.01} b={0.008} />
      <Cyl c="#3a3d44" rt={0.055} h={0.055} p={[0, 0.05, Z]} seg={20} />
      <Cyl c={c} rt={0.024} h={0.022} p={[0, 0.012, Z]} seg={14} />
      <Box c="#f2a33a" s={[0.22, 0.004, 0.004]} rad={0.001} p={[0, 0.05, Z]} />
    </Centred>
  )
}

// =====================================================================
// Long-handled tools — hang head-up in wall forks / on hooks
// =====================================================================

const SH_BLADE = smooth([[-0.115, 1.18], [0.115, 1.18], [0.12, 1.255], [0.1, 1.34], [0.055, 1.415], [0.0, 1.47], [-0.055, 1.415], [-0.1, 1.34], [-0.12, 1.255]], 4)
const SH_SOCKET: P2[] = [[-0.024, 1.02], [0.024, 1.02], [0.032, 1.2], [-0.032, 1.2]]

export function Shovel({ item }: M) {
  const Z = 0.03
  const blade = '#3b3f46'
  return (
    <Centred c={[0, 0.735]}>
      <Fork x={0} y={1.16} gap={0.07} len={0.07} />
      <Cyl c={item.color ?? HICKORY} rt={0.017} h={1.04} p={[0, 0.52, Z]} seg={12} />
      <Slab o={SH_SOCKET} t={0.036} c={blade} z={Z} b={0.008} />
      <ZDisc x={0} y={1.06} z={Z + 0.02} r={0.005} t={0.004} c={BRIGHT} seg={8} />
      <Slab o={SH_BLADE} t={0.004} c={blade} z={Z} b={0.001} bend={1.4} />
      <Box c={blade} s={[0.236, 0.014, 0.022]} rad={0.004} p={[0, 1.182, Z + 0.012]} />
    </Centred>
  )
}

export function Rake({ item }: M) {
  const Z = 0.03
  const steel = '#4a4e56'
  return (
    <Centred c={[0, 0.816]}>
      <Fork x={0} y={1.42} gap={0.034} len={0.07} />
      <Cyl c={item.color ?? HICKORY} rt={0.016} h={1.43} p={[0, 0.715, Z]} seg={12} />
      <Cyl c="#5c626c" rt={0.019} h={0.07} p={[0, 1.46, Z]} seg={12} />
      {[-1, 1].map((s) => (
        <Pipe key={s} pts={[[s * 0.19, 1.615, Z], [s * 0.15, 1.575, Z], [s * 0.07, 1.515, Z], [s * 0.012, 1.49, Z]]} r={0.0055} c={steel} />
      ))}
      <Box c={steel} s={[0.4, 0.024, 0.012]} rad={0.004} p={[0, 1.62, Z]} />
      {Array.from({ length: 16 }, (_, i) => (
        <Box key={i} c={steel} s={[0.007, 0.007, 0.08]} rad={0.002} p={[-0.1875 + i * 0.025, 1.605, Z + 0.045]} r={[0.35, 0, 0]} />
      ))}
    </Centred>
  )
}

const PK_HEAD = smooth(
  [[-0.315, 0.855], [-0.22, 0.905], [-0.1, 0.94], [-0.04, 0.958], [0.04, 0.958], [0.1, 0.938], [0.22, 0.905], [0.315, 0.872], [0.318, 0.85], [0.22, 0.878], [0.1, 0.9], [0.04, 0.902], [-0.04, 0.902], [-0.1, 0.9], [-0.22, 0.88], [-0.31, 0.848]],
  3,
)
const PK_ADZE: P2[] = [[0.17, 0.882], [0.318, 0.85], [0.315, 0.872], [0.17, 0.912]]
const PK_EDGE: P2[] = [[0.29, 0.856], [0.32, 0.849], [0.317, 0.873], [0.29, 0.879]]
const PK_POINT: P2[] = [[-0.318, 0.852], [-0.27, 0.862], [-0.27, 0.885], [-0.31, 0.862]]

export function Pickaxe({ item }: M) {
  const Z = 0.035
  return (
    <Centred c={[0, 0.479]}>
      {[-1, 1].map((s) => (
        <Hook key={s} x={s * 0.075} y={0.893} len={0.07} />
      ))}
      <Lathe c={item.color ?? HICKORY} pts={[[0, 0], [0.021, 0], [0.024, 0.025], [0.022, 0.1], [0.017, 0.45], [0.0175, 0.75], [0.021, 0.9], [0, 0.9]]} seg={14} p={[0, 0, Z]} />
      <Slab o={PK_HEAD} t={0.042} c={FORGED} z={Z} b={0.006} />
      <Slab o={PK_ADZE} t={0.07} c={FORGED} z={Z} b={0.006} />
      <Slab o={PK_EDGE} t={0.072} c={BRIGHT} z={Z} b={0.004} />
      <Slab o={PK_POINT} t={0.03} c={BRIGHT} z={Z} b={0.004} />
      <Box c={FORGED} s={[0.075, 0.085, 0.058]} rad={0.01} p={[0, 0.93, Z]} />
    </Centred>
  )
}

export function Sledgehammer({ item }: M) {
  const Z = 0.035
  return (
    <Centred c={[0, 0.462]}>
      {[-1, 1].map((s) => (
        <Hook key={s} x={s * 0.05} y={0.852} len={0.075} />
      ))}
      <Lathe c={item.color ?? '#f2b705'} pts={[[0, 0], [0.02, 0], [0.022, 0.015], [0.019, 0.3], [0.0175, 0.8], [0, 0.8]]} seg={14} p={[0, 0, Z]} />
      <Lathe c={BLACK} pts={[[0, 0], [0.023, 0], [0.024, 0.02], [0.0215, 0.26], [0, 0.26]]} seg={14} p={[0, -0.002, Z]} />
      <Cyl c={BLACK} rt={0.02} rb={0.026} h={0.09} p={[0, 0.81, Z]} seg={14} />
      <Box c="#2b2d31" s={[0.19, 0.066, 0.066]} rad={0.012} p={[0, 0.89, Z]} />
      <XCyl x0={0.093} x1={0.103} r0={0.029} y={0.89} z={Z} c={BRIGHT} seg={8} />
      <XCyl x0={-0.093} x1={-0.103} r0={0.029} y={0.89} z={Z} c={BRIGHT} seg={8} />
    </Centred>
  )
}

// =====================================================================
// Contractor wheelbarrow (floor). Wheel toward +Z, handles toward -Z.
// =====================================================================

type R3 = [number, number, number]
/** Rounded-rectangle ring (superellipse) at height y. */
function ring(y: number, hw: number, hl: number, cz: number, N = 36, n = 3.2): R3[] {
  const e = 2 / n
  return Array.from({ length: N }, (_, j) => {
    const th = (j / N) * Math.PI * 2
    const c = Math.cos(th)
    const s = Math.sin(th)
    return [hw * Math.sign(c) * Math.abs(c) ** e, y, cz + hl * Math.sign(s) * Math.abs(s) ** e] as R3
  })
}

/** Open steel tub with wall thickness, both windings so every face shows from either side. */
function tubGeometry(): THREE.BufferGeometry {
  const oT = ring(0.66, 0.34, 0.5, 0.06)
  const oB = ring(0.37, 0.19, 0.22, -0.1)
  const iT = ring(0.655, 0.328, 0.488, 0.06)
  const iB = ring(0.382, 0.18, 0.21, -0.1)
  const pos: number[] = []
  const tri = (a: R3, b: R3, c: R3) => {
    pos.push(...a, ...b, ...c, ...a, ...c, ...b)
  }
  const band = (A: R3[], B: R3[]) => {
    for (let j = 0; j < A.length; j++) {
      const k = (j + 1) % A.length
      tri(A[j], A[k], B[j])
      tri(A[k], B[k], B[j])
    }
  }
  const cap = (A: R3[], c: R3) => A.forEach((p, j) => tri(p, A[(j + 1) % A.length], c))
  band(oT, oB)
  band(iT, iB)
  band(iT, oT)
  cap(oB, [0, 0.37, -0.1])
  cap(iB, [0, 0.382, -0.1])
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.computeVertexNormals()
  return g
}
let tubGeo: THREE.BufferGeometry | null = null

export function Wheelbarrow({ item }: M) {
  const tray = item.color ?? '#2e6b45'
  const m = useMat()
  const geom = (tubGeo ??= tubGeometry())
  const rim = useMemo(() => ring(0.662, 0.342, 0.502, 0.06, 24), [])
  const wood = '#b98a52'
  return (
    <group>
      <mesh geometry={geom} material={m(tray)} />
      <Pipe pts={rim} r={0.012} c="#275c3b" closed />
      <Tire p={[0, 0.2, 0.6]} R={0.2} W={0.09} rim="steel" rimC={tray} />
      {[1, -1].map((s) => (
        <group key={s}>
          {/* handles run from the axle under the tub to the grips */}
          <Rod a={[s * 0.1, 0.25, 0.62]} b={[s * 0.24, 0.4, -0.4]} r={0.021} c={wood} />
          <Ball c={wood} rad={0.021} p={[s * 0.24, 0.4, -0.4]} seg={8} />
          <Rod a={[s * 0.24, 0.4, -0.4]} b={[s * 0.28, 0.52, -0.95]} r={0.021} c={wood} />
          <Rod a={[s * 0.271, 0.494, -0.83]} b={[s * 0.283, 0.524, -0.96]} r={0.025} c={BLACK} />
          {/* axle bracket + front brace */}
          <Rod a={[s * 0.055, 0.2, 0.6]} b={[s * 0.11, 0.27, 0.56]} r={0.012} c={BLACK} />
          <Rod a={[s * 0.07, 0.21, 0.6]} b={[s * 0.2, 0.6, 0.5]} r={0.009} c={BLACK} />
          {/* leg, foot and brace */}
          <Rod a={[s * 0.24, 0.4, -0.42]} b={[s * 0.245, 0.0, -0.47]} r={0.014} c={BLACK} />
          <Rod a={[s * 0.245, 0.01, -0.47]} b={[s * 0.245, 0.01, -0.36]} r={0.014} c={BLACK} />
          <Rod a={[s * 0.242, 0.2, -0.445]} b={[s * 0.19, 0.335, -0.1]} r={0.009} c={BLACK} />
        </group>
      ))}
      <Rod a={[-0.18, 0.335, -0.1]} b={[0.18, 0.335, -0.1]} r={0.012} c={BLACK} />
      <Rod a={[-0.08, 0.2, 0.6]} b={[0.08, 0.2, 0.6]} r={0.01} c={STEEL} />
    </group>
  )
}

// =====================================================================
// Forward plate compactor (floor). Plate front toward +Z, handle toward -Z.
// =====================================================================

const PC_PLATE: P2[] = [[-0.24, 0.055], [-0.22, 0.0], [0.3, 0.0], [0.37, 0.07], [0.355, 0.08], [0.29, 0.022], [-0.2, 0.022], [-0.225, 0.06]]

export function PlateCompactor({ item }: M) {
  const c = item.color ?? '#f2b705'
  return (
    <group>
      <Prof pts={PC_PLATE} w={0.5} c="#4a4e56" bevel={0.004} />
      <Box c="#5c626c" s={[0.24, 0.1, 0.24]} rad={0.03} p={[0, 0.07, 0.05]} />
      {[-1, 1].flatMap((sx) =>
        [-0.12, 0.22].map((z) => <Cyl key={`${sx}${z}`} c={BLACK} rt={0.025} h={0.05} p={[sx * 0.17, 0.12, z]} seg={10} />),
      )}
      {/* isolated deck + belt guard */}
      <Box c={c} s={[0.46, 0.04, 0.5]} rad={0.015} p={[0, 0.165, 0.05]} />
      <Box c={c} s={[0.05, 0.2, 0.32]} rad={0.03} p={[-0.215, 0.28, 0.04]} />
      {/* engine: block, cylinder, tank, air cleaner, recoil, muffler */}
      <Box c="#6b7079" s={[0.24, 0.17, 0.24]} rad={0.03} p={[0.03, 0.275, 0.04]} />
      <Box c="#8d929b" s={[0.12, 0.13, 0.12]} rad={0.02} p={[0.11, 0.36, 0.12]} r={[0.35, 0, 0]} />
      <Box c="#c8202e" s={[0.27, 0.1, 0.19]} rad={0.045} p={[0.0, 0.45, 0.0]} />
      <Cyl c={BLACK} rt={0.025} h={0.025} p={[0.05, 0.51, -0.02]} seg={12} />
      <Box c={BLACK} s={[0.1, 0.15, 0.17]} rad={0.04} p={[0.17, 0.41, 0.03]} />
      <Cyl c="#2a2c31" rt={0.085} h={0.05} p={[0.02, 0.31, -0.11]} r={[Math.PI / 2, 0, 0]} seg={20} />
      <Box c={BLACK} s={[0.06, 0.016, 0.02]} rad={0.006} p={[0.02, 0.31, -0.15]} />
      <Box c="#9aa0a8" s={[0.11, 0.09, 0.1]} rad={0.02} p={[-0.08, 0.42, 0.17]} />
      <Box c={BLACK} s={[0.12, 0.1, 0.012]} rad={0.004} p={[-0.08, 0.42, 0.225]} />
      {/* lifting hoop over the engine */}
      <Pipe pts={[[-0.2, 0.19, -0.16], [-0.19, 0.56, -0.12], [0.19, 0.56, -0.12], [0.2, 0.19, -0.16]]} r={0.013} c={BLACK} />
      {/* handle */}
      {[1, -1].map((s) => (
        <group key={s}>
          <Box c={BLACK} s={[0.03, 0.08, 0.06]} rad={0.01} p={[s * 0.21, 0.2, -0.2]} />
          <Rod a={[s * 0.21, 0.2, -0.2]} b={[s * 0.23, 0.92, -0.62]} r={0.016} c={BLACK} />
        </group>
      ))}
      <Rod a={[-0.225, 0.6, -0.43]} b={[0.225, 0.6, -0.43]} r={0.013} c={BLACK} />
      <Rod a={[-0.23, 0.92, -0.62]} b={[0.23, 0.92, -0.62]} r={0.016} c={BLACK} />
      <XCyl x0={-0.16} x1={0.16} r0={0.022} y={0.92} z={-0.62} c={RUBBER} />
      <Box c="#c8202e" s={[0.02, 0.05, 0.02]} rad={0.006} p={[0.19, 0.95, -0.6]} />
    </group>
  )
}
