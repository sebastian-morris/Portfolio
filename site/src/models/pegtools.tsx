// Hand tools for the woodworking pegboards, traced from reference photos at
// real size (claw hammer, rubber mallet, 20" panel saw, 7" speed square,
// 24" box level, Irwin-style one-handed bar clamp, bevel-edge chisels,
// screwdrivers, 25' tape). Each tool is drawn hanging in the wall plane
// (back on z = 0, centred on the origin) with its own pegboard hooks; the
// bench versions lay the same model face-up.
import type { ReactNode } from 'react'
import type { PlacedBase } from '../types'
import { Box, Cyl, Cone } from './prims'
import { Lathe } from './kit'
import { arc, Centred, Peg, rrect, Slab, smooth, teeth, XCyl, ZDisc, type P2 } from './trace'

type M = { item: PlacedBase }
type T = { pegs?: boolean; color?: string }

const STEEL = '#b9bec6'
const BRIGHT = '#d9dce1'
const BLACK = '#25272c'
const YELLOW = '#f2c230'
const WOOD = '#c99a5e'

/** Lay a hanging tool face-up on a bench (origin on the bench top). */
function Flat({ yaw = 0, children }: { yaw?: number; children: ReactNode }) {
  return (
    <group rotation={[0, yaw, 0]}>
      <group rotation={[-Math.PI / 2, 0, 0]}>{children}</group>
    </group>
  )
}

// ---------------------------------------------------------------- claw hammer

const HM_HEAD = smooth(
  [[-0.078, 0.292], [-0.078, 0.326], [-0.064, 0.331], [-0.035, 0.327], [-0.01, 0.334], [0.03, 0.334], [0.058, 0.322], [0.074, 0.302], [0.082, 0.272], [0.07, 0.282], [0.052, 0.301], [0.03, 0.309], [0.012, 0.299], [-0.012, 0.298], [-0.035, 0.304], [-0.064, 0.297]],
  3,
)
const HM_SHANK: P2[] = [[-0.011, 0.17], [0.011, 0.17], [0.012, 0.3], [-0.012, 0.3]]
const HM_GRIP = smooth([[-0.015, 0.0], [0.015, 0.0], [0.017, 0.03], [0.014, 0.1], [0.013, 0.18], [-0.013, 0.18], [-0.014, 0.1], [-0.017, 0.03]], 3)

function HammerModel({ pegs = true, color }: T) {
  const Z = 0.02
  return (
    <Centred c={[-0.003, 0.167]}>
      {pegs && [-1, 1].map((s) => <Peg key={s} x={s * 0.032} y={0.288} len={0.05} />)}
      <Slab o={HM_SHANK} t={0.024} c={STEEL} z={Z} b={0.004} />
      <Slab o={HM_HEAD} t={0.026} c={STEEL} z={Z} b={0.004} />
      <XCyl x0={-0.088} x1={-0.074} r0={0.016} y={0.311} z={Z} c={BRIGHT} seg={14} />
      <Slab o={HM_GRIP} t={0.032} c={color ?? '#e8742a'} z={Z} b={0.008} />
      <Box c={BLACK} s={[0.034, 0.02, 0.034]} rad={0.008} p={[0, 0.012, Z]} />
      <Box c={BLACK} s={[0.03, 0.015, 0.035]} rad={0.006} p={[0, 0.172, Z]} />
    </Centred>
  )
}
export const HammerHung = ({ item }: M) => <HammerModel color={item.color} />
export const HammerBench = ({ item }: M) => (
  <Flat yaw={0.6}>
    <HammerModel pegs={false} color={item.color} />
  </Flat>
)

// ---------------------------------------------------------------- rubber mallet

export function MalletHung({ item }: M) {
  const Z = 0.035
  return (
    <Centred c={[0, 0.167]}>
      {[-1, 1].map((s) => (
        <Peg key={s} x={s * 0.026} y={0.262} len={0.07} />
      ))}
      <Lathe c={item.color ?? WOOD} pts={[[0, 0], [0.014, 0], [0.016, 0.02], [0.013, 0.27], [0, 0.27]]} seg={12} p={[0, 0, Z]} />
      <XCyl x0={-0.06} x1={0.06} r0={0.033} y={0.3} z={Z} c="#26272b" seg={18} />
    </Centred>
  )
}

// ---------------------------------------------------------------- panel saw

const HS_BLADE: P2[] = [[-0.02, 0.0], [0.028, 0.0], ...teeth([0.028, 0.0], [0.112, 0.5], 0.012, 0.0045, -1), [0.11, 0.53], [-0.02, 0.53]]
const HS_HANDLE = smooth([[-0.035, 0.49], [0.125, 0.488], [0.145, 0.53], [0.135, 0.62], [0.085, 0.668], [0.0, 0.665], [-0.045, 0.625], [-0.04, 0.55]], 3)
const HS_HOLE = smooth([[0.0, 0.535], [0.092, 0.538], [0.103, 0.6], [0.062, 0.627], [0.012, 0.615]], 3)
const HS_INSERT = smooth([[0.097, 0.545], [0.128, 0.545], [0.127, 0.606], [0.106, 0.6]], 2)

function HandSawModel({ pegs = true, color }: T) {
  const Z = 0.014
  return (
    <Centred c={[0.05, 0.334]}>
      {pegs && <Peg x={0.05} y={0.617} len={0.045} />}
      <Slab o={HS_BLADE} t={0.002} c={BRIGHT} z={Z} b={0} />
      <Slab o={HS_HANDLE} h={[HS_HOLE]} t={0.026} c={color ?? YELLOW} z={Z} b={0.006} />
      <Slab o={HS_INSERT} t={0.028} c={BLACK} z={Z} b={0.004} />
      {[[-0.015, 0.512], [0.04, 0.508], [0.1, 0.51]].map(([x, y]) => (
        <ZDisc key={x} x={x} y={y} z={Z + 0.014} r={0.006} t={0.003} c="#c9a347" seg={10} />
      ))}
    </Centred>
  )
}
export const HandSawHung = ({ item }: M) => <HandSawModel color={item.color} />
export const HandSawBench = ({ item }: M) => (
  <Flat yaw={-0.35}>
    <HandSawModel pegs={false} color={item.color} />
  </Flat>
)

// ---------------------------------------------------------------- speed square

const SQ_OUT: P2[] = [[0, 0], [0.18, 0], [0, 0.18]]
const SQ_HOLE: P2[] = [[0.03, 0.028], [0.115, 0.028], [0.03, 0.113]]
const SQ_PIVOT: P2[] = arc(0.014, 0.15, 0.0055, 0, 360, 10).slice(0, -1)

function SpeedSquareModel({ pegs = true, color }: T) {
  const c = color ?? '#c3c7cd'
  return (
    <Centred c={[0.084, 0.09]}>
      {pegs && <Peg x={0.014} y={0.15} len={0.04} />}
      <Slab o={SQ_OUT} h={[SQ_HOLE, SQ_PIVOT]} t={0.004} c={c} z={0.006} b={0} />
      <Box c={c} s={[0.012, 0.18, 0.024]} rad={0.003} p={[-0.006, 0.09, 0.012]} />
      {Array.from({ length: 9 }, (_, i) => {
        const t = 0.12 + i * 0.085
        return <Box key={i} c="#2a2c31" s={[0.016, 0.0015, 0.001]} rad={0} p={[0.18 * t - 0.006, 0.18 * (1 - t) - 0.006, 0.0085]} r={[0, 0, -Math.PI / 4]} />
      })}
    </Centred>
  )
}
export const SpeedSquareHung = ({ item }: M) => <SpeedSquareModel color={item.color} />
export const SpeedSquareBench = ({ item }: M) => (
  <Flat yaw={0.3}>
    <SpeedSquareModel pegs={false} color={item.color} />
  </Flat>
)

// ---------------------------------------------------------------- 24" box level

const LV_OUT = rrect(-0.305, -0.028, 0.305, 0.028, 0.004)
const LV_HOLES: P2[][] = [
  rrect(-0.2, -0.013, -0.11, 0.013, 0.012),
  rrect(0.11, -0.013, 0.2, 0.013, 0.012),
  rrect(-0.036, -0.01, 0.036, 0.01, 0.004),
  arc(-0.255, 0, 0.014, 0, 360, 12).slice(0, -1),
  arc(0.255, 0, 0.014, 0, 360, 12).slice(0, -1),
]

function LevelModel({ pegs = true, color }: T) {
  const Z = 0.016
  const vial = '#b5e86a'
  return (
    <group>
      {pegs && [-1, 1].map((s) => <Peg key={s} x={s * 0.2} y={-0.034} len={0.045} />)}
      <Slab o={LV_OUT} h={LV_HOLES} t={0.028} c={color ?? YELLOW} z={Z} b={0.002} />
      {[-1, 1].map((s) => (
        <Box key={s} c={BLACK} s={[0.02, 0.06, 0.031]} rad={0.006} p={[s * 0.297, 0, Z]} />
      ))}
      <XCyl x0={-0.03} x1={0.03} r0={0.0075} y={0} z={Z} c={vial} seg={10} />
      {[-1, 1].map((s) => (
        <Cyl key={s} c={vial} rt={0.0075} h={0.026} p={[s * 0.255, 0, Z]} seg={10} />
      ))}
    </group>
  )
}
export const LevelHung = ({ item }: M) => <LevelModel color={item.color} />
export const LevelBench = ({ item }: M) => (
  <Flat yaw={Math.PI / 2 + 0.15}>
    <LevelModel pegs={false} color={item.color} />
  </Flat>
)

// ---------------------------------------------------------------- one-handed bar clamp

const CL_JAW = smooth([[-0.012, 0.415], [0.03, 0.418], [0.088, 0.42], [0.094, 0.445], [0.06, 0.462], [0.0, 0.47], [-0.016, 0.46]], 3)
const CL_BODY = smooth([[-0.02, 0.0], [-0.02, 0.15], [0.03, 0.152], [0.09, 0.15], [0.095, 0.128], [0.035, 0.115], [0.03, 0.06], [0.045, -0.04], [0.03, -0.065], [0.0, -0.06], [-0.018, -0.02]], 3)
const CL_TRIG = smooth([[0.04, 0.1], [0.09, 0.09], [0.1, 0.03], [0.085, -0.03], [0.07, -0.02], [0.075, 0.03], [0.045, 0.075]], 3)

function ClampModel({ pegs = true, color }: T) {
  const c = color ?? '#2350b0'
  const Z = 0.024
  return (
    <Centred c={[0.04, 0.2025]}>
      {pegs && <Peg x={0.062} y={0.395} len={0.06} />}
      <Box c={BLACK} s={[0.016, 0.44, 0.007]} rad={0.002} p={[0, 0.245, Z]} />
      <Slab o={CL_JAW} t={0.04} c={c} z={Z} b={0.008} />
      <Slab o={rrect(0.035, 0.402, 0.095, 0.42, 0.004)} t={0.042} c={BLACK} z={Z} b={0.003} />
      <Slab o={CL_BODY} t={0.045} c={c} z={Z} b={0.01} />
      <Slab o={rrect(0.035, 0.15, 0.095, 0.168, 0.004)} t={0.047} c={BLACK} z={Z} b={0.003} />
      <Slab o={CL_TRIG} t={0.035} c={BLACK} z={Z} b={0.006} />
      <Box c={YELLOW} s={[0.026, 0.05, 0.002]} rad={0.001} p={[0.005, 0.085, Z + 0.0235]} />
      <Box c={BLACK} s={[0.014, 0.03, 0.03]} rad={0.004} p={[-0.026, 0.13, Z]} />
    </Centred>
  )
}
export const ClampHung = ({ item }: M) => <ClampModel color={item.color} />
export const ClampBench = ({ item }: M) => (
  <Flat yaw={0.5}>
    <ClampModel pegs={false} color={item.color} />
  </Flat>
)

// ---------------------------------------------------------------- chisel rack

export function ChiselRack({ item }: M) {
  const widths = [0.006, 0.012, 0.019, 0.025]
  return (
    <Centred c={[0, 0.165]}>
      <Box c="#a86d37" s={[0.22, 0.03, 0.055]} rad={0.006} p={[0, 0.2, 0.0275]} />
      {widths.map((w, i) => {
        const x = -0.075 + i * 0.05
        return (
          <group key={i} position={[x, 0, 0.03]}>
            <Lathe c={item.color ?? '#e0a030'} pts={[[0, 0], [0.012, 0], [0.015, 0.02], [0.014, 0.09], [0.011, 0.105], [0, 0.105]]} seg={12} p={[0, 0.2, 0]} />
            <Cyl c={STEEL} rt={0.012} h={0.008} p={[0, 0.308, 0]} seg={12} />
            <Cyl c={STEEL} rt={0.0095} h={0.016} p={[0, 0.192, 0]} seg={10} />
            <Cyl c={STEEL} rt={0.005} h={0.02} p={[0, 0.176, 0]} seg={8} />
            <Slab o={[[-w / 2, 0.035], [w / 2, 0.035], [w / 2, 0.168], [-w / 2, 0.168]]} t={0.005} c={STEEL} b={0.0008} />
            <Slab o={[[-w / 2, 0.02], [w / 2, 0.02], [w / 2, 0.036], [-w / 2, 0.036]]} t={0.004} c={BRIGHT} b={0} />
          </group>
        )
      })}
    </Centred>
  )
}

// ---------------------------------------------------------------- screwdriver rack

export function ScrewdriverRack({ item }: M) {
  const shafts = [0.1, 0.13, 0.15, 0.1, 0.075, 0.12]
  const c = item.color ?? '#c8202e'
  return (
    <Centred c={[0, 0.18]}>
      <Box c="#3a3d44" s={[0.26, 0.025, 0.05]} rad={0.006} p={[0, 0.2, 0.025]} />
      {shafts.map((L, i) => {
        const x = -0.1 + i * 0.04
        return (
          <group key={i} position={[x, 0, 0.03]}>
            <Lathe c={c} pts={[[0, 0], [0.007, 0], [0.013, 0.01], [0.015, 0.03], [0.015, 0.09], [0.012, 0.1], [0, 0.1]]} seg={12} p={[0, 0.205, 0]} />
            <Cyl c={BLACK} rt={0.0155} h={0.03} p={[0, 0.24, 0]} seg={12} />
            <Cyl c={STEEL} rt={0.0035} h={L} p={[0, 0.205 - L / 2, 0]} seg={8} />
            {i % 2 ? (
              <Cone c={STEEL} rad={0.0035} h={0.012} p={[0, 0.199 - L, 0]} r={[Math.PI, 0, 0]} seg={4} />
            ) : (
              <Box c={STEEL} s={[0.009, 0.012, 0.002]} rad={0.0008} p={[0, 0.199 - L, 0]} />
            )}
          </group>
        )
      })}
    </Centred>
  )
}

// ---------------------------------------------------------------- 25' tape measure

const TM_BODY = smooth([[-0.04, -0.04], [0.035, -0.04], [0.042, -0.03], [0.042, 0.035], [0.03, 0.042], [-0.03, 0.042], [-0.042, 0.03], [-0.042, -0.032]], 2)

function TapeModel({ color }: T) {
  const Z = 0.025
  return (
    <Centred c={[0.011, 0.0045]}>
      <Slab o={TM_BODY} t={0.048} c={color ?? YELLOW} z={Z} b={0.01} />
      <Box c={BLACK} s={[0.014, 0.07, 0.05]} rad={0.006} p={[-0.039, 0, Z]} />
      <Box c={BLACK} s={[0.025, 0.012, 0.022]} rad={0.004} p={[0.004, 0.044, Z]} />
      <ZDisc x={0} y={0.002} z={0.05} r={0.019} t={0.004} c={BRIGHT} seg={18} />
      <Box c={color ?? YELLOW} s={[0.022, 0.004, 0.026]} rad={0.001} p={[0.051, -0.036, Z]} />
      <Box c={BRIGHT} s={[0.004, 0.012, 0.028]} rad={0.001} p={[0.063, -0.033, Z]} />
    </Centred>
  )
}
export const TapeHung = ({ item }: M) => <TapeModel color={item.color} />
export const TapeBench = ({ item }: M) => (
  <Flat>
    <TapeModel color={item.color} />
  </Flat>
)
