// Construction power tools + the Bay Groundworks tiller, at real size from
// reference photos / spec sheets:
//   circular saw    Skilsaw-style 7-1/4" worm drive (≈ 0.48 m long, 0.24 m wide)
//   cordless drill  20 V drill/driver with slide-on battery (≈ 0.22 m long, 0.24 m tall)
//   framing hammer  16" one-piece steel, straight rip claw, blue grip
//   drilling hammer 3 lb hand sledge, 10-1/2" hickory handle
//   concrete saw    14" gas cut-off saw (Stihl TS 420 proportions, ≈ 0.77 m long)
//   jackhammer      electric demolition breaker on a 1-1/8" hex chisel (≈ 1.05 m tall)
//   rototiller      Honda FRC800-style rear-tine tiller (≈ 1.7 m long, 0.6 m wide)
// Hung tools are wall items: drawn in the wall plane (x right, y up), back on z = 0,
// centred on the origin. Floor tools stand on y = 0.
import type { PlacedBase } from '../types'
import { Box, Cyl, Ball, Ring } from './prims'
import { Decal, Lathe, Prof, Rod, Tire, Tube, type V3 } from './kit'
import { arc, Centred, Hook, Peg, rrect, Slab, smooth, XCyl, ZDisc, type P2 } from './trace'

type M = { item: PlacedBase }

const BLACK = '#25272c'
const RUBBER = '#2f3137'
const STEEL = '#a9aeb6'
const BRIGHT = '#d4d8de'
const MAG = '#b8bcc2' // cast magnesium
const DEWALT = '#f2b705'
const HONDA_RED = '#c8202e'

/** Tube with ball joints so bends don't show gaps. */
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
// Worm-drive circular saw — sits upright on two hooks, blade side out
// =====================================================================

const CSW_GUARD: P2[] = [[0.185, 0.02], ...arc(0.3, 0.032, 0.112, 175, 0, 14), [0.42, 0.02]]
const CSW_HANDLE = smooth([[-0.035, 0.105], [-0.03, 0.2], [0.02, 0.255], [0.13, 0.262], [0.175, 0.225], [0.17, 0.15], [0.12, 0.14], [0.03, 0.11]])
const CSW_HOLE = smooth([[0.0, 0.15], [0.015, 0.205], [0.06, 0.225], [0.125, 0.222], [0.14, 0.19], [0.1, 0.172], [0.035, 0.16]])
const CSW_TRIGGER: P2[] = [[0.06, 0.172], [0.1, 0.17], [0.095, 0.15], [0.065, 0.152]]

export function CircularSaw({ item }: M) {
  const c = item.color ?? MAG
  return (
    <Centred c={[0.19, 0.12]}>
      {/* two hooks the shoe rests on */}
      <Hook x={0.02} y={-0.012} len={0.2} />
      <Hook x={0.36} y={-0.012} len={0.2} />
      {/* shoe (base plate) */}
      <Box c={STEEL} s={[0.5, 0.012, 0.17]} rad={0.004} p={[0.19, 0.006, 0.11]} />
      {/* blade below the shoe, upper guard above it, retracting lower guard */}
      <ZDisc x={0.3} y={0.032} z={0.165} r={0.092} t={0.002} c={BRIGHT} seg={32} />
      <Ring c="#7d828c" rad={0.088} t={0.003} p={[0.3, 0.032, 0.166]} />
      <Slab o={CSW_GUARD} t={0.045} c={c} z={0.16} b={0.008} />
      <Ring c={c} rad={0.098} t={0.006} arc={(150 * Math.PI) / 180} p={[0.3, 0.032, 0.185]} r={[0, 0, Math.PI * 1.08]} />
      <ZDisc x={0.3} y={0.032} z={0.19} r={0.022} t={0.012} c={BLACK} seg={6} />
      {/* worm-drive motor in line behind the blade, black end cap */}
      <XCyl x0={0.04} x1={0.27} r0={0.058} y={0.115} z={0.07} c={c} seg={20} />
      {[0.05, 0.075, 0.1].map((x) => (
        <XCyl key={x} x0={x} x1={x + 0.012} r0={0.06} y={0.115} z={0.07} c="#8f949c" seg={20} />
      ))}
      <XCyl x0={-0.02} x1={0.04} r0={0.05} r1={0.058} y={0.115} z={0.07} c={BLACK} seg={20} />
      <Box c={c} s={[0.12, 0.1, 0.1]} rad={0.025} p={[0.25, 0.09, 0.11]} />
      {/* rear D-handle + trigger, front grip on the gearbox */}
      <Slab o={CSW_HANDLE} h={[CSW_HOLE]} t={0.035} c={BLACK} z={0.1} b={0.01} />
      <Slab o={CSW_TRIGGER} t={0.02} c="#c8202e" z={0.1} b={0.004} />
      <Box c={BLACK} s={[0.05, 0.08, 0.04]} rad={0.015} p={[0.29, 0.19, 0.1]} r={[0, 0, -0.45]} />
      {/* depth lever + label */}
      <Box c={BLACK} s={[0.03, 0.012, 0.012]} rad={0.004} p={[0.4, 0.05, 0.19]} />
      <Decal text="SKILSAW" h={0.028} color="#c8202e" stroke="#ffffff" p={[0.19, 0.115, 0.129]} maxW={0.11} />
      {/* cord */}
      <Pipe pts={[[-0.03, 0.12, 0.1], [-0.07, 0.1, 0.09], [-0.09, 0.04, 0.08], [-0.06, -0.0, 0.07]]} r={0.007} c={BLACK} />
    </Centred>
  )
}

// =====================================================================
// Cordless drill/driver — hangs on a hook through the trigger gap
// =====================================================================

const DR_BODY = smooth([[-0.06, 0.19], [-0.05, 0.25], [0.02, 0.268], [0.11, 0.262], [0.135, 0.235], [0.13, 0.195], [0.05, 0.185]])
const DR_GRIP: P2[] = [[-0.035, 0.09], [0.025, 0.09], [0.042, 0.195], [-0.025, 0.2]]
const DR_FOOT = rrect(-0.05, 0.072, 0.075, 0.098, 0.01)
const DR_BATT = rrect(-0.055, 0.0, 0.08, 0.076, 0.012)
const DR_TRIGGER: P2[] = [[0.035, 0.172], [0.055, 0.168], [0.05, 0.14], [0.032, 0.142]]

export function PowerDrill({ item }: M) {
  const c = item.color ?? DEWALT
  const Z = 0.05
  return (
    <Centred c={[0.07, 0.134]}>
      <Hook x={0.07} y={0.165} len={0.1} />
      <Slab o={DR_BATT} t={0.075} c={BLACK} z={Z} b={0.01} />
      <Box c={c} s={[0.13, 0.012, 0.077]} rad={0.004} p={[0.012, 0.068, Z]} />
      <Slab o={DR_FOOT} t={0.07} c={c} z={Z} b={0.01} />
      <Slab o={DR_GRIP} t={0.045} c={RUBBER} z={Z} b={0.012} />
      <Slab o={DR_TRIGGER} t={0.022} c={BLACK} z={Z} b={0.004} />
      <Slab o={DR_BODY} t={0.062} c={c} z={Z} b={0.015} />
      <Box c={BLACK} s={[0.07, 0.02, 0.064]} rad={0.008} p={[-0.015, 0.25, Z]} />
      {/* clutch collar, keyless chuck, driver bit */}
      <XCyl x0={0.125} x1={0.155} r0={0.03} y={0.226} z={Z} c={BLACK} seg={18} />
      <XCyl x0={0.155} x1={0.2} r0={0.024} r1={0.017} y={0.226} z={Z} c="#3a3d44" seg={16} />
      <XCyl x0={0.2} x1={0.245} r0={0.004} y={0.226} z={Z} c={BRIGHT} seg={6} />
      <Decal text="20V" h={0.016} color="#ffffff" p={[0.012, 0.035, Z + 0.039]} />
    </Centred>
  )
}

// =====================================================================
// Hammers — hang head-up on two pegs
// =====================================================================

const FH_HEAD = smooth(
  [[-0.088, 0.372], [-0.088, 0.41], [-0.06, 0.415], [-0.02, 0.418], [0.03, 0.416], [0.07, 0.408], [0.118, 0.395], [0.12, 0.383], [0.07, 0.389], [0.03, 0.383], [-0.02, 0.378], [-0.06, 0.374]],
  3,
)
const FH_SHANK: P2[] = [[-0.011, 0.2], [0.011, 0.2], [0.013, 0.385], [-0.013, 0.385]]
const FH_GRIP = smooth([[-0.017, 0.0], [0.017, 0.0], [0.019, 0.03], [0.015, 0.12], [0.015, 0.21], [-0.015, 0.21], [-0.015, 0.12], [-0.019, 0.03]], 3)

export function FramingHammer({ item }: M) {
  const Z = 0.022
  return (
    <Centred c={[0.015, 0.21]}>
      {[-1, 1].map((s) => (
        <Peg key={s} x={s * 0.035} y={0.366} len={0.055} />
      ))}
      <Slab o={FH_SHANK} t={0.024} c={STEEL} z={Z} b={0.004} />
      <Slab o={FH_HEAD} t={0.028} c={STEEL} z={Z} b={0.004} />
      {/* milled face */}
      <XCyl x0={-0.1} x1={-0.085} r0={0.017} y={0.394} z={Z} c={BRIGHT} seg={14} />
      <Slab o={FH_GRIP} t={0.034} c={item.color ?? '#2f62b0'} z={Z} b={0.009} />
      <Box c={BLACK} s={[0.036, 0.016, 0.036]} rad={0.008} p={[0, 0.01, Z]} />
    </Centred>
  )
}

export function DrillingHammer({ item }: M) {
  const Z = 0.03
  return (
    <Centred c={[0, 0.155]}>
      {[-1, 1].map((s) => (
        <Peg key={s} x={s * 0.03} y={0.252} len={0.07} />
      ))}
      <Lathe c={item.color ?? '#c99a5e'} pts={[[0, 0], [0.016, 0], [0.018, 0.02], [0.015, 0.2], [0.017, 0.27], [0, 0.27]]} seg={12} p={[0, 0, Z]} />
      <Box c="#2b2d31" s={[0.15, 0.046, 0.046]} rad={0.008} p={[0, 0.285, Z]} />
      <XCyl x0={0.074} x1={0.081} r0={0.021} y={0.285} z={Z} c={BRIGHT} seg={8} />
      <XCyl x0={-0.074} x1={-0.081} r0={0.021} y={0.285} z={Z} c={BRIGHT} seg={8} />
    </Centred>
  )
}

// =====================================================================
// 14" gas cut-off (concrete) saw — floor. Blade toward +X, rear handle at -X.
// Blade plane on the +Z side of the body.
// =====================================================================

const CO_REAR = smooth([[0.0, 0.12], [0.01, 0.25], [0.06, 0.31], [0.17, 0.3], [0.2, 0.22], [0.19, 0.08], [0.1, 0.04], [0.03, 0.05]])
const CO_REAR_HOLE = smooth([[0.04, 0.13], [0.05, 0.24], [0.1, 0.27], [0.15, 0.25], [0.155, 0.17], [0.11, 0.1], [0.06, 0.1]])
const CO_BODY = smooth([[0.16, 0.03], [0.43, 0.03], [0.47, 0.08], [0.46, 0.24], [0.4, 0.29], [0.24, 0.3], [0.17, 0.25]], 4)
const CO_COVER = smooth([[0.2, 0.25], [0.22, 0.32], [0.3, 0.345], [0.4, 0.33], [0.44, 0.27], [0.36, 0.24]])
const CO_ARM: P2[] = [[0.36, 0.13], [0.66, 0.17], [0.68, 0.2], [0.66, 0.23], [0.38, 0.24]]
const CO_GUARD: P2[] = [...arc(0.68, 0.19, 0.198, -25, 200, 20), ...arc(0.68, 0.19, 0.12, 200, -25, 12)]
const CO_TRIGGER: P2[] = [[0.07, 0.115], [0.12, 0.12], [0.115, 0.095], [0.075, 0.093]]

export function ConcreteSaw({ item }: M) {
  const c = item.color ?? '#f26b1d'
  const body = '#e7e5df'
  return (
    <group position={[-0.43, 0, -0.05]}>
      {/* feet */}
      {[0.2, 0.42].map((x) => (
        <Box key={x} c={BLACK} s={[0.05, 0.03, 0.16]} rad={0.01} p={[x, 0.015, 0]} />
      ))}
      <Slab o={CO_REAR} h={[CO_REAR_HOLE]} t={0.05} c={c} z={0} b={0.012} />
      <Slab o={CO_TRIGGER} t={0.03} c={BLACK} z={0} b={0.004} />
      <Slab o={CO_BODY} t={0.22} c={body} z={0} b={0.03} />
      <Slab o={CO_COVER} t={0.2} c={c} z={0} b={0.03} />
      <Cyl c={BLACK} rt={0.02} h={0.02} p={[0.32, 0.35, 0]} />
      {/* starter cover on the left, fuel cap */}
      <ZDisc x={0.3} y={0.15} z={-0.11} r={0.075} t={0.025} c="#3a3d44" seg={24} />
      <Box c={BLACK} s={[0.05, 0.02, 0.025]} rad={0.008} p={[0.3, 0.15, -0.13]} />
      <Cyl c={BLACK} rt={0.022} h={0.02} p={[0.2, 0.06, 0.1]} r={[Math.PI / 2, 0, 0]} />
      {/* tubular front handle over the top, across the body */}
      <Pipe pts={[[0.3, 0.08, -0.13], [0.3, 0.33, -0.13], [0.36, 0.41, -0.06], [0.42, 0.41, 0.05], [0.47, 0.3, 0.12]]} r={0.014} c={BLACK} />
      {/* cutting arm, guard and 14" diamond blade on the right */}
      <Slab o={CO_ARM} t={0.05} c={body} z={0.13} b={0.01} />
      <Slab o={CO_GUARD} t={0.06} c="#8d929b" z={0.16} b={0.008} />
      <ZDisc x={0.68} y={0.19} z={0.165} r={0.178} t={0.003} c={BRIGHT} seg={40} />
      <Ring c="#5c626c" rad={0.17} t={0.008} p={[0.68, 0.19, 0.165]} />
      <ZDisc x={0.68} y={0.19} z={0.172} r={0.04} t={0.01} c="#5c626c" seg={16} />
      <ZDisc x={0.68} y={0.19} z={0.18} r={0.012} t={0.012} c={BLACK} seg={6} />
      {/* guard handle */}
      <Box c={BLACK} s={[0.04, 0.02, 0.025]} rad={0.008} p={[0.56, 0.37, 0.19]} />
    </group>
  )
}

// =====================================================================
// Electric demolition hammer on its chisel — floor, leaning toward +Z
// (set the item's rotation so +Z faces the wall it leans on).
// =====================================================================

export function Jackhammer({ item }: M) {
  const c = item.color ?? DEWALT
  return (
    <group rotation={[0.16, 0, 0]}>
      {/* 1-1/8" hex chisel, point on the floor */}
      <Cyl c="#5c626c" rt={0.016} rb={0.006} h={0.06} p={[0, 0.03, 0]} seg={6} />
      <Cyl c="#5c626c" rt={0.016} h={0.36} p={[0, 0.24, 0]} seg={6} />
      <Cyl c={BLACK} rt={0.04} rb={0.034} h={0.06} p={[0, 0.44, 0]} seg={16} />
      {/* barrel, gear case, motor housing */}
      <Cyl c="#3a3d44" rt={0.055} rb={0.048} h={0.14} p={[0, 0.54, 0]} seg={18} />
      <Box c={c} s={[0.16, 0.2, 0.15]} rad={0.035} p={[0, 0.7, 0]} />
      <Box c={BLACK} s={[0.17, 0.05, 0.16]} rad={0.02} p={[0, 0.6, 0]} />
      <Box c={c} s={[0.13, 0.22, 0.24]} rad={0.04} p={[0, 0.86, -0.02]} />
      {[0.8, 0.84, 0.88, 0.92].map((y) => (
        <Box key={y} c={BLACK} s={[0.132, 0.012, 0.1]} rad={0.004} p={[0, y, -0.06]} />
      ))}
      <Box c={BLACK} s={[0.15, 0.06, 0.18]} rad={0.02} p={[0, 0.99, -0.01]} />
      <Decal text="DEMOLITION" h={0.022} color="#25272c" p={[0.081, 0.72, 0]} r={[0, Math.PI / 2, 0]} maxW={0.13} />
      {/* T-handle with rubber grips + trigger */}
      <Rod a={[-0.3, 1.02, 0]} b={[0.3, 1.02, 0]} r={0.017} c={BLACK} />
      {[-1, 1].map((s) => (
        <XCyl key={s} x0={s * 0.17} x1={s * 0.3} r0={0.023} y={1.02} z={0} c={RUBBER} seg={12} />
      ))}
      <Box c={c} s={[0.035, 0.05, 0.02]} rad={0.008} p={[0.2, 1.0, 0.025]} />
      {/* cord */}
      <Pipe pts={[[0, 0.95, -0.14], [0, 0.85, -0.22], [0.05, 0.4, -0.26], [0.15, 0.02, -0.3], [0.45, 0.01, -0.25]]} r={0.008} c={BLACK} />
    </group>
  )
}

// =====================================================================
// Honda-style rear-tine tiller — floor. Wheels/engine toward +Z, tines and
// handlebars toward -Z.
// =====================================================================

/** Tine hood side profile: [u = +Z, v = up]. */
const TL_HOOD: P2[] = [[-0.22, 0.4], [-0.3, 0.45], [-0.45, 0.47], [-0.6, 0.43], [-0.7, 0.33], [-0.74, 0.18], [-0.73, 0.14], [-0.69, 0.16], [-0.66, 0.3], [-0.58, 0.39], [-0.45, 0.42], [-0.3, 0.4], [-0.24, 0.36]]
/** Chain case running from the wheels back to the tine shaft. */
const TL_CASE: P2[] = [[0.34, 0.12], [0.4, 0.2], [0.36, 0.3], [0.1, 0.42], [-0.2, 0.4], [-0.45, 0.28], [-0.5, 0.18], [-0.45, 0.12], [-0.2, 0.17], [0.15, 0.13]]

export function Rototiller({ item }: M) {
  const c = item.color ?? HONDA_RED
  const grey = '#6b7079'
  return (
    <group>
      {/* drive wheels */}
      {[1, -1].map((s) => (
        <Tire key={s} p={[s * 0.25, 0.2, 0.3]} R={0.2} W={0.1} rim="steel" rimC="#e7e5df" side={s as 1 | -1} />
      ))}
      <XCyl x0={-0.22} x1={0.22} r0={0.018} y={0.2} z={0.3} c={BLACK} />
      {/* transmission / chain case */}
      <Prof pts={TL_CASE} w={0.16} c={c} bevel={0.02} />
      {/* tines under the hood: shaft + bolo tines */}
      <XCyl x0={-0.29} x1={0.29} r0={0.022} y={0.17} z={-0.5} c={grey} />
      {[-0.24, -0.15, 0.15, 0.24].map((x) =>
        [0, 1, 2, 3].map((k) => (
          <Box key={`${x}${k}`} c="#3a3d44" s={[0.012, 0.15, 0.04]} rad={0.004} p={[x, 0.17, -0.5]} r={[(k * Math.PI) / 2 + 0.3, 0, 0]} />
        )),
      )}
      <Prof pts={TL_HOOD} w={0.6} c={c} bevel={0.015} />
      <Decal text="HONDA" h={0.06} color="#ffffff" p={[0.302, 0.36, -0.47]} r={[0, Math.PI / 2, 0]} />
      <Decal text="HONDA" h={0.06} color="#ffffff" p={[-0.302, 0.36, -0.47]} r={[0, -Math.PI / 2, 0]} />
      {/* depth bar behind the tines */}
      <Box c={BLACK} s={[0.04, 0.42, 0.03]} rad={0.008} p={[0, 0.25, -0.77]} r={[-0.25, 0, 0]} />
      {/* engine: block, cylinder, fuel tank, air cleaner, recoil, muffler */}
      <Box c={grey} s={[0.3, 0.2, 0.28]} rad={0.03} p={[0, 0.52, 0.12]} />
      <Box c="#8d929b" s={[0.16, 0.14, 0.14]} rad={0.02} p={[0.1, 0.54, 0.28]} r={[-0.4, 0, 0]} />
      <Box c={c} s={[0.3, 0.12, 0.2]} rad={0.045} p={[-0.02, 0.69, 0.08]} />
      <Cyl c={BLACK} rt={0.028} h={0.03} p={[-0.06, 0.765, 0.05]} seg={12} />
      <Decal text="HONDA" h={0.04} color="#ffffff" p={[-0.02, 0.69, 0.181]} />
      <Box c={BLACK} s={[0.11, 0.17, 0.16]} rad={0.045} p={[-0.2, 0.6, 0.22]} />
      <ZDisc x={0} y={0.52} z={-0.03} r={0.1} t={0.04} c="#2a2c31" seg={22} />
      <Box c={BLACK} s={[0.07, 0.018, 0.02]} rad={0.006} p={[0, 0.52, -0.06]} />
      <Box c="#9aa0a8" s={[0.1, 0.1, 0.12]} rad={0.02} p={[0.17, 0.5, 0.32]} />
      <Box c={BLACK} s={[0.012, 0.1, 0.13]} rad={0.004} p={[0.225, 0.5, 0.32]} />
      {/* belt cover on the left */}
      <Box c={c} s={[0.06, 0.22, 0.3]} rad={0.04} p={[-0.2, 0.36, 0.08]} />
      {/* handlebars */}
      {[1, -1].map((s) => (
        <group key={s}>
          <Rod a={[s * 0.12, 0.42, -0.2]} b={[s * 0.2, 0.62, -0.62]} r={0.016} c={BLACK} />
          <Ball c={BLACK} rad={0.016} p={[s * 0.2, 0.62, -0.62]} seg={8} />
          <Rod a={[s * 0.2, 0.62, -0.62]} b={[s * 0.26, 0.95, -1.12]} r={0.016} c={BLACK} />
          <Rod a={[s * 0.259, 0.935, -1.1]} b={[s * 0.27, 0.97, -1.18]} r={0.022} c={RUBBER} />
        </group>
      ))}
      <Rod a={[-0.2, 0.6, -0.6]} b={[0.2, 0.6, -0.6]} r={0.013} c={BLACK} />
      <Rod a={[-0.23, 0.8, -0.86]} b={[0.23, 0.8, -0.86]} r={0.012} c={BLACK} />
      {/* clutch bail + throttle lever */}
      <Pipe pts={[[-0.24, 0.92, -1.06], [-0.24, 0.98, -1.03], [0.24, 0.98, -1.03], [0.24, 0.92, -1.06]]} r={0.007} c="#8d929b" />
      <Box c={c} s={[0.02, 0.05, 0.02]} rad={0.006} p={[0.2, 0.96, -1.06]} />
    </group>
  )
}
