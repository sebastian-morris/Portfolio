import type { PlacedBase } from '../types'
import { Box, Cyl, Ball, Ring, Cone } from './prims'
import { Beam, Prof, Rod, Tire, Tube, Decal, type P2, type V3 } from './kit'
import { Loft, curve, type LoftSpec } from './loft'

type M = { item: PlacedBase }

/** Points along a circular arc (centre cu,cv) from angle a0 to a1. */
function arc(cu: number, cv: number, r: number, a0: number, a1: number, n = 8): P2[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n
    return [cu + Math.cos(a) * r, cv + Math.sin(a) * r] as P2
  })
}

const GLASS = '#33465e'
const CHROME = '#e2e5ea'
const TRIM = '#24262c'

// =====================================================================
// 1971 Chevelle — mid frame-off restoration
// =====================================================================

/**
 * Body shell in epoxy primer on its rolling chassis: hood, right fender,
 * bumpers and front wheels off, nose on jack stands, engine bay empty.
 * 197" long, 112" wheelbase, ~1.93 m wide.
 */
export function MuscleCar({ item }: M) {
  const primer = item.color ?? '#8e9592'
  const oxide = '#9c4a3c'
  const F = 1.55
  const Rr = -1.29
  const hub = 0.34
  const W = 1.9
  // main tub: rear bumper line to cowl (front clip is built from parts)
  const tubPts: P2[] = [
    [0.78, 0.3],
    [0.78, 0.97],
    [0.3, 0.98],
    [-1.1, 0.99],
    [-2.3, 0.96],
    [-2.48, 0.88],
    [-2.52, 0.6],
    [-2.48, 0.31],
    ...arc(Rr, hub, 0.44, Math.PI + 0.16, -0.16, 10),
    [-0.6, 0.27],
    [0.78, 0.27],
  ]
  // roof / greenhouse (semi-fastback with sail panels)
  const cabin: P2[] = [
    [0.78, 0.96],
    [0.05, 1.33],
    [-0.62, 1.35],
    [-1.25, 1.12],
    [-1.55, 0.97],
  ]
  const glass: P2[] = [
    [0.62, 1.0],
    [0.06, 1.28],
    [-0.55, 1.3],
    [-1.05, 1.1],
    [-1.25, 1.0],
  ]
  // left front fender (still on), with arch
  const fender: P2[] = [
    [0.8, 0.3],
    [0.8, 0.95],
    [2.2, 0.93],
    [2.46, 0.86],
    [2.5, 0.42],
    ...arc(F, hub, 0.45, -0.1, Math.PI + 0.1, 10),
  ]
  return (
    <group>
      {/* rolling chassis: frame rails */}
      {[-0.52, 0.52].map((x) => (
        <Box key={x} c={TRIM} s={[0.1, 0.14, 4.4]} rad={0.02} p={[x, 0.3, 0.05]} />
      ))}
      <Prof pts={tubPts} w={W} c={primer} bevel={0.07} />
      {/* doors + quarters in red-oxide where rust repair was done */}
      <Box c={oxide} s={[W + 0.004, 0.34, 0.7]} rad={0.05} p={[0, 0.55, -1.95]} />
      <Box c={oxide} s={[W + 0.004, 0.18, 1.1]} rad={0.04} p={[0, 0.36, 0.1]} />
      <Prof pts={cabin} w={1.5} c={primer} bevel={0.08} />
      <Prof pts={glass} w={1.54} c={GLASS} bevel={0.02} />
      {/* windshield + back glass */}
      <Box c={GLASS} s={[1.32, 0.6, 0.02]} rad={0.01} p={[0, 1.15, 0.45]} r={[-1.02, 0, 0]} />
      <Box c={GLASS} s={[1.24, 0.45, 0.02]} rad={0.01} p={[0, 1.15, -1.05]} r={[1.2, 0, 0]} />
      {/* door seams */}
      {[1, -1].map((s) => (
        <group key={s}>
          <Box c="#6f7672" s={[0.01, 0.6, 0.015]} rad={0.004} p={[s * 0.955, 0.66, 0.66]} />
          <Box c="#6f7672" s={[0.01, 0.6, 0.015]} rad={0.004} p={[s * 0.955, 0.66, -0.62]} />
        </group>
      ))}
      {/* empty engine bay */}
      <Box c="#3a3e44" s={[1.3, 0.04, 1.5]} rad={0.02} p={[0, 0.32, 1.6]} />
      <Box c={primer} s={[1.5, 0.55, 0.06]} rad={0.02} p={[0, 0.68, 0.8]} />
      {/* brake booster + master cylinder on the firewall, steering box on the rail */}
      <Cyl c="#2a2d33" rt={0.13} h={0.12} p={[0.42, 0.72, 0.9]} r={[Math.PI / 2, 0, 0]} />
      <Cyl c="#8f949b" rt={0.04} h={0.18} p={[0.42, 0.72, 1.04]} r={[Math.PI / 2, 0, 0]} />
      <Box c="#2a2d33" s={[0.12, 0.12, 0.16]} rad={0.03} p={[0.52, 0.42, 1.9]} />
      {/* inner fender aprons */}
      {[1, -1].map((s) => (
        <Box key={s} c="#4b5156" s={[0.05, 0.3, 1.3]} rad={0.02} p={[s * 0.66, 0.62, 1.55]} />
      ))}
      {/* radiator core support: frame with headlamp buckets, no grille fitted */}
      <group position={[0, 0, 2.38]}>
        <Box c={TRIM} s={[1.6, 0.08, 0.08]} rad={0.02} p={[0, 0.82, 0]} />
        <Box c={TRIM} s={[1.6, 0.08, 0.08]} rad={0.02} p={[0, 0.36, 0]} />
        {[-0.78, -0.42, 0.42, 0.78].map((x) => (
          <Box key={x} c={TRIM} s={[0.07, 0.5, 0.08]} rad={0.02} p={[x, 0.59, 0]} />
        ))}
        {[-0.6, 0.6].map((x) => (
          <Ring key={x} c="#2a2d33" rad={0.09} t={0.025} p={[x, 0.62, 0.03]} />
        ))}
      </group>
      {/* left fender on, right inner apron showing */}
      <Prof pts={fender} w={0.26} c={primer} bevel={0.05} p={[0.82, 0, 0]} />
      <Box c="#555b60" s={[0.05, 0.42, 1.4]} rad={0.02} p={[-0.68, 0.66, 1.62]} />
      {/* front suspension: coil springs, control arms, brake rotors on bare hubs */}
      {[1, -1].map((s) => (
        <group key={s} position={[s * 0.66, 0, F]}>
          <Cyl c="#c4453c" rt={0.07} h={0.3} p={[-s * 0.12, 0.42, 0]} />
          <Box c={TRIM} s={[0.4, 0.05, 0.14]} rad={0.02} p={[-s * 0.05, 0.26, 0]} />
          <Cyl c="#9aa0a8" rt={0.15} h={0.03} p={[s * 0.12, hub, 0]} r={[0, 0, Math.PI / 2]} />
          <Cyl c="#3d4148" rt={0.06} h={0.08} p={[s * 0.15, hub, 0]} r={[0, 0, Math.PI / 2]} />
        </group>
      ))}
      {/* jack stands under the front rails */}
      {[1, -1].map((s) => (
        <group key={s} position={[s * 0.52, 0, 1.05]}>
          <Cone c="#c9332b" rad={0.17} h={0.2} seg={4} p={[0, 0.1, 0]} r={[0, Math.PI / 4, 0]} />
          <Box c="#c9332b" s={[0.05, 0.12, 0.05]} rad={0.01} p={[0, 0.17, 0]} />
          <Box c="#8f949b" s={[0.04, 0.1, 0.04]} rad={0.01} p={[0, 0.25, 0]} />
        </group>
      ))}
      {/* rear wheels still on */}
      <Tire p={[0.84, hub, Rr]} R={0.34} W={0.24} rim="five" side={1} />
      <Tire p={[-0.84, hub, Rr]} R={0.34} W={0.24} rim="five" side={-1} />
      {/* rear panel: empty taillight buckets, trunk gap, plate recess, bumper brackets */}
      {[1, -1].map((s) => (
        <group key={s}>
          <Box c="#2a2d33" s={[0.5, 0.12, 0.04]} rad={0.02} p={[s * 0.5, 0.7, -2.52]} />
          <Box c={TRIM} s={[0.08, 0.08, 0.2]} rad={0.015} p={[s * 0.55, 0.36, -2.45]} />
        </group>
      ))}
      <Box c="#6f7672" s={[1.5, 0.012, 0.015]} rad={0.004} p={[0, 0.9, -2.47]} />
      <Box c="#5d6461" s={[0.34, 0.18, 0.03]} rad={0.015} p={[0, 0.52, -2.53]} />
      {/* masking tape + chalk marks */}
      <Box c="#e8d9a8" s={[W + 0.006, 0.025, 0.5]} rad={0.005} p={[0, 0.82, -0.2]} />
    </group>
  )
}

/** Small-block V8 on a rotating engine stand. */
export function EngineStand({ item }: M) {
  const block = item.color ?? '#e2672c'
  return (
    <group>
      {/* stand: T base with casters + upright + mounting head */}
      <Box c="#c9332b" s={[0.08, 0.08, 1.0]} rad={0.015} p={[0, 0.1, 0]} />
      <Box c="#c9332b" s={[0.8, 0.08, 0.08]} rad={0.015} p={[0, 0.1, -0.45]} />
      {[
        [0, 0.48],
        [0.38, -0.45],
        [-0.38, -0.45],
      ].map(([x, z]) => (
        <Cyl key={`${x}${z}`} c={TRIM} rt={0.05} h={0.04} p={[x, 0.05, z]} r={[0, 0, Math.PI / 2]} />
      ))}
      <Box c="#c9332b" s={[0.08, 0.75, 0.08]} rad={0.015} p={[0, 0.5, -0.45]} />
      <Cyl c="#c9332b" rt={0.07} h={0.25} p={[0, 0.85, -0.33]} r={[Math.PI / 2, 0, 0]} />
      {/* engine (crank axis along Z) */}
      <group position={[0, 0.85, 0.12]}>
        <Box c={block} s={[0.42, 0.36, 0.62]} rad={0.05} />
        {[1, -1].map((s) => (
          <group key={s}>
            <Box c={block} s={[0.18, 0.26, 0.6]} rad={0.04} p={[s * 0.24, 0.2, 0]} r={[0, 0, s * -0.55]} />
            <Box c={CHROME} s={[0.12, 0.08, 0.56]} rad={0.03} p={[s * 0.31, 0.34, 0]} r={[0, 0, s * -0.55]} />
            {[0, 1, 2, 3].map((i) => (
              <Cyl key={i} c="#9aa0a8" rt={0.025} h={0.14} p={[s * 0.36, 0.08, -0.22 + i * 0.145]} r={[0, 0, Math.PI / 2]} />
            ))}
          </group>
        ))}
        <Box c="#8f949b" s={[0.28, 0.1, 0.5]} rad={0.03} p={[0, 0.27, 0]} />
        <Cyl c={CHROME} rt={0.16} h={0.06} p={[0, 0.36, 0]} />
        <Box c={TRIM} s={[0.3, 0.14, 0.5]} rad={0.04} p={[0, -0.25, 0]} />
        <Cyl c={TRIM} rt={0.12} h={0.05} p={[0, -0.05, 0.34]} r={[Math.PI / 2, 0, 0]} />
        <Cyl c="#7d828c" rt={0.07} h={0.06} p={[0.12, 0.08, 0.35]} r={[Math.PI / 2, 0, 0]} />
      </group>
    </group>
  )
}

/** Fold-up engine hoist ("cherry picker"). */
export function EngineHoist({ item }: M) {
  const c = item.color ?? '#c9332b'
  return (
    <group>
      {[1, -1].map((s) => (
        <group key={s}>
          <Box c={c} s={[0.08, 0.08, 1.45]} rad={0.015} p={[s * 0.42, 0.1, 0.25]} r={[0, s * -0.12, 0]} />
          <Cyl c={TRIM} rt={0.05} h={0.04} p={[s * 0.5, 0.05, 0.92]} r={[0, 0, Math.PI / 2]} />
        </group>
      ))}
      <Box c={c} s={[0.9, 0.08, 0.1]} rad={0.015} p={[0, 0.1, -0.45]} />
      <Box c={c} s={[0.1, 1.35, 0.1]} rad={0.015} p={[0, 0.78, -0.42]} />
      <Box c={c} s={[0.09, 0.09, 1.5]} rad={0.015} p={[0, 1.55, 0.1]} r={[0.32, 0, 0]} />
      <Cyl c="#d9dce1" rt={0.045} h={0.55} p={[0, 1.08, -0.2]} r={[0.6, 0, 0]} />
      <Box c={TRIM} s={[0.06, 0.06, 0.08]} rad={0.01} p={[0, 1.3, 0.75]} />
      <Cyl c="#8f949b" rt={0.01} h={0.35} p={[0, 1.1, 0.8]} />
      <Ring c="#8f949b" rad={0.05} t={0.012} p={[0, 0.9, 0.8]} />
    </group>
  )
}

/** Hood + fender on a padded panel stand, waiting for paint. */
export function PanelStand({ item }: M) {
  const c = item.color ?? '#8e9592'
  return (
    <group>
      {[1, -1].map((s) => (
        <group key={s}>
          <Rod a={[s * 0.6, 0, 0.35]} b={[s * 0.6, 1.3, 0]} r={0.02} c={TRIM} />
          <Rod a={[s * 0.6, 0, -0.35]} b={[s * 0.6, 1.3, 0]} r={0.02} c={TRIM} />
        </group>
      ))}
      <Rod a={[-0.7, 1.3, 0]} b={[0.7, 1.3, 0]} r={0.025} c={TRIM} />
      <Rod a={[-0.7, 0.55, 0.16]} b={[0.7, 0.55, 0.16]} r={0.025} c={TRIM} />
      {/* hood leaning on the bar, cowl-induction bulge */}
      <group position={[0, 0.95, 0.1]} rotation={[-0.32, 0, 0]}>
        <Box c={c} s={[1.55, 1.3, 0.05]} rad={0.03} />
        <Box c={c} s={[0.55, 0.9, 0.06]} rad={0.04} p={[0, -0.1, 0.03]} />
      </group>
    </group>
  )
}

// =====================================================================
// Jeep Wrangler TJ — red, doors off, sport bar, 31" tires
// =====================================================================

export function Jeep({ item }: M) {
  const body = item.color ?? '#b5241f'
  const F = 1.18
  const R = -1.19
  const hub = 0.39
  // tub with door openings; front clip handled separately
  const tub: P2[] = [
    [0.38, 0.62],
    [0.38, 1.12],
    [-0.05, 1.12],
    [-0.12, 0.98],
    [-0.62, 0.98],
    [-0.68, 1.12],
    [-1.9, 1.12],
    [-1.92, 0.62],
  ]
  const hood: P2[] = [
    [0.36, 0.82],
    [0.36, 1.18],
    [1.62, 1.16],
    [1.66, 0.82],
  ]
  return (
    <group>
      {/* frame + skid */}
      {[-0.5, 0.5].map((x) => (
        <Box key={x} c={TRIM} s={[0.09, 0.14, 3.6]} rad={0.02} p={[x, 0.58, -0.05]} />
      ))}
      <Prof pts={tub} w={1.66} c={body} bevel={0.05} />
      <Prof pts={hood} w={1.32} c={body} bevel={0.05} />
      {/* black flares */}
      {[1, -1].map((s) =>
        [F, R].map((z) => (
          <group key={`${s}${z}`} position={[s * 0.79, hub, z]}>
            <Ring c={TRIM} rad={0.47} t={0.06} arc={Math.PI} r={[0, (s * Math.PI) / 2, 0]} scale={[1, 1, 2.4]} />
          </group>
        )),
      )}
      {/* front fenders (flat TJ style) */}
      {[1, -1].map((s) => (
        <Box key={s} c={body} s={[0.24, 0.05, 1.15]} rad={0.02} p={[s * 0.74, 1.04, F + 0.05]} />
      ))}
      {/* grille: 7 slots + round lamps */}
      <Box c={body} s={[1.3, 0.5, 0.08]} rad={0.04} p={[0, 0.98, 1.67]} />
      {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
        <Box key={i} c={TRIM} s={[0.055, 0.28, 0.02]} rad={0.01} p={[i * 0.085, 0.99, 1.715]} />
      ))}
      {[1, -1].map((s) => (
        <group key={s}>
          <Cyl c={CHROME} rt={0.095} h={0.04} p={[s * 0.47, 1.02, 1.71]} r={[Math.PI / 2, 0, 0]} />
          <Cyl c="#fdf3c4" rt={0.075} h={0.05} p={[s * 0.47, 1.02, 1.72]} r={[Math.PI / 2, 0, 0]} />
        </group>
      ))}
      {/* windshield frame folded up */}
      <Box c={body} s={[1.4, 0.07, 0.07]} rad={0.02} p={[0, 1.15, 0.36]} />
      {[1, -1].map((s) => (
        <Box key={s} c={body} s={[0.06, 0.52, 0.06]} rad={0.02} p={[s * 0.68, 1.4, 0.3]} r={[-0.15, 0, 0]} />
      ))}
      <Box c={body} s={[1.4, 0.06, 0.06]} rad={0.02} p={[0, 1.66, 0.26]} />
      <Box c={GLASS} s={[1.3, 0.44, 0.02]} rad={0.01} p={[0, 1.41, 0.3]} r={[-0.15, 0, 0]} />
      {/* sport bar */}
      <Tube pts={[[0.66, 1.12, -0.95], [0.66, 1.72, -0.95], [-0.66, 1.72, -0.95], [-0.66, 1.12, -0.95]]} r={0.04} c={TRIM} />
      <Rod a={[0.66, 1.68, -0.95]} b={[0.66, 1.12, -1.75]} r={0.035} c={TRIM} />
      <Rod a={[-0.66, 1.68, -0.95]} b={[-0.66, 1.12, -1.75]} r={0.035} c={TRIM} />
      {/* seats */}
      {[1, -1].map((s) => (
        <group key={s} position={[s * 0.36, 0, -0.45]}>
          <Box c={TRIM} s={[0.44, 0.12, 0.46]} rad={0.05} p={[0, 0.98, 0]} />
          <Box c={TRIM} s={[0.44, 0.58, 0.12]} rad={0.05} p={[0, 1.27, -0.22]} r={[-0.12, 0, 0]} />
        </group>
      ))}
      <Cyl c={TRIM} rt={0.17} h={0.04} p={[0.36, 1.32, -0.02]} r={[1.1, 0, 0]} />
      {/* bumpers, steps, tail lamps */}
      <Box c={TRIM} s={[1.75, 0.16, 0.14]} rad={0.03} p={[0, 0.72, 1.85]} />
      <Box c={TRIM} s={[1.6, 0.16, 0.14]} rad={0.03} p={[0, 0.66, -1.98]} />
      {[1, -1].map((s) => (
        <group key={s}>
          <Box c={TRIM} s={[0.14, 0.06, 1.1]} rad={0.02} p={[s * 0.86, 0.56, -0.4]} />
          <Box c="#e0382f" s={[0.09, 0.2, 0.02]} rad={0.01} p={[s * 0.72, 0.92, -1.93]} />
        </group>
      ))}
      {/* spare on the tailgate */}
      <group position={[0, 1.05, -2.08]} rotation={[0, Math.PI / 2, 0]}>
        <Tire p={[0, 0, 0]} R={0.38} W={0.24} rim="alloy" rimC="#9aa0a8" side={1} />
      </group>
      <Tire p={[0.79, hub, F]} R={0.39} W={0.27} rim="alloy" rimC="#9aa0a8" side={1} />
      <Tire p={[-0.79, hub, F]} R={0.39} W={0.27} rim="alloy" rimC="#9aa0a8" side={-1} />
      <Tire p={[0.79, hub, R]} R={0.39} W={0.27} rim="alloy" rimC="#9aa0a8" side={1} />
      <Tire p={[-0.79, hub, R]} R={0.39} W={0.27} rim="alloy" rimC="#9aa0a8" side={-1} />
    </group>
  )
}

// =====================================================================
// Mazda MX-5 Miata NB — titanium grey, top down
// =====================================================================

// Side profile traced from a 2001 NB photo (wheelbase 2.265 m, 3.95 m long,
// 1.68 m wide, 195/50R15 tires). u = forward from mid-wheelbase, v = up.
const MX_F = 1.133
const MX_R = -1.133
const MX_HUB = 0.29
const MIATA_BODY: LoftSpec = {
  from: -1.97,
  to: 1.82,
  top: curve([
    [-1.97, 0.7],
    [-1.94, 0.8],
    [-1.85, 0.85],
    [-1.2, 0.87],
    [-0.86, 0.85],
    [0.45, 0.81],
    [0.93, 0.755],
    [1.38, 0.69],
    [1.61, 0.635],
    [1.75, 0.55],
    [1.82, 0.44],
  ]),
  bot: curve([
    [-1.97, 0.36],
    [-1.9, 0.25],
    [-1.6, 0.21],
    [1.45, 0.19],
    [1.72, 0.24],
    [1.82, 0.32],
  ]),
  half: curve([
    [-1.97, 0.66],
    [-1.85, 0.79],
    [-1.3, 0.84],
    [0, 0.83],
    [1.15, 0.84],
    [1.55, 0.78],
    [1.75, 0.66],
    [1.82, 0.54],
  ]),
  n: 2.8,
  tuck: 0.2,
  tuckBot: 0.1,
  arches: [
    { u: MX_F, hub: MX_HUB, r: 0.35 },
    { u: MX_R, hub: MX_HUB, r: 0.35 },
  ],
  steps: 90,
  seg: 36,
}
// dark cockpit tub showing through the open top
const MIATA_TUB: LoftSpec = {
  from: -0.95,
  to: 0.4,
  top: curve([
    [-0.95, 0.87],
    [0.4, 0.83],
  ]),
  bot: () => 0.55,
  half: curve([
    [-0.95, 0.55],
    [-0.8, 0.64],
    [0.3, 0.64],
    [0.4, 0.55],
  ]),
  n: 4,
  tuck: 0,
  steps: 16,
}
// soft top folded under its boot behind the seats
const MIATA_BOOT: LoftSpec = {
  from: -1.2,
  to: -0.9,
  top: curve([
    [-1.2, 0.89],
    [-1.08, 0.97],
    [-0.9, 0.95],
  ]),
  bot: () => 0.78,
  half: () => 0.62,
  n: 3,
  steps: 10,
}

/** Mazda MX-5 Miata NB, titanium grey, top down. Nose faces +Z. */
export function Roadster({ item }: M) {
  const body = item.color ?? '#7f858c'
  const seat = '#24262b'
  return (
    <group>
      <Loft spec={MIATA_BODY} c={body} />
      <Loft spec={MIATA_TUB} c="#1b1c20" />
      <Loft spec={MIATA_BOOT} c="#17181c" />
      {/* seats, headrests, wheel */}
      {[1, -1].map((s) => (
        <group key={s} position={[s * 0.32, 0, -0.5]}>
          <Box c={seat} s={[0.46, 0.1, 0.46]} rad={0.05} p={[0, 0.62, 0.12]} />
          <Box c={seat} s={[0.44, 0.5, 0.12]} rad={0.06} p={[0, 0.86, -0.15]} r={[-0.22, 0, 0]} />
          <Box c={seat} s={[0.24, 0.14, 0.1]} rad={0.05} p={[0, 1.16, -0.21]} r={[-0.22, 0, 0]} />
        </group>
      ))}
      <Box c="#1d1f24" s={[1.2, 0.14, 0.26]} rad={0.07} p={[0, 0.84, 0.28]} />
      <Ring c="#16171b" rad={0.17} t={0.022} p={[0.32, 0.93, 0.08]} r={[0.5, 0, 0]} />
      {/* windshield: black frame + raked glass */}
      {[1, -1].map((s) => (
        <Rod key={s} a={[s * 0.66, 0.83, 0.43]} b={[s * 0.6, 1.17, 0.05]} r={0.025} c={TRIM} />
      ))}
      <Rod a={[-0.6, 1.17, 0.05]} b={[0.6, 1.17, 0.05]} r={0.028} c={TRIM} />
      <Box c={GLASS} s={[1.2, 0.48, 0.015]} rad={0.01} p={[0, 1.0, 0.24]} r={[-0.84, 0, 0]} />
      {/* door shut lines, handles, mirrors, side markers */}
      {[1, -1].map((s) => (
        <group key={s}>
          <Box c="#5c6168" s={[0.006, 0.42, 0.008]} rad={0.002} p={[s * 0.843, 0.52, 0.43]} />
          <Box c="#5c6168" s={[0.006, 0.42, 0.008]} rad={0.002} p={[s * 0.843, 0.52, -0.78]} />
          <Box c="#5c6168" s={[0.012, 0.025, 0.1]} rad={0.008} p={[s * 0.845, 0.7, -0.6]} />
          <Rod a={[s * 0.8, 0.86, 0.33]} b={[s * 0.92, 0.9, 0.3]} r={0.015} c={TRIM} />
          <Box c={TRIM} s={[0.1, 0.08, 0.06]} rad={0.03} p={[s * 0.95, 0.92, 0.3]} />
          <Box c="#f0a531" s={[0.01, 0.035, 0.07]} rad={0.008} p={[s * 0.8, 0.48, 1.5]} />
          {/* NB fixed headlamps sitting in the front fenders */}
          <group position={[s * 0.56, 0.585, 1.56]} rotation={[0.25, s * 0.2, 0]}>
            <Ball c="#d8dfe4" rad={0.14} scale={[1.05, 0.34, 1.0]} />
            <Ball c="#f4f7f8" rad={0.11} scale={[1.0, 0.32, 0.9]} p={[0, 0.012, 0.02]} />
          </group>
          {/* oval tail lamps */}
          <Ball c="#b0322d" rad={0.12} scale={[1.25, 0.5, 0.35]} p={[s * 0.53, 0.66, -1.93]} />
          <Ball c="#e88a2c" rad={0.05} scale={[1, 0.8, 0.4]} p={[s * 0.62, 0.66, -1.955]} />
        </group>
      ))}
      {/* oval mouth + plate recesses + exhaust */}
      <Ball c="#16171b" rad={0.3} scale={[1.15, 0.24, 0.2]} p={[0, 0.33, 1.77]} />
      <Box c="#2c2f35" s={[0.46, 0.12, 0.02]} rad={0.02} p={[0, 0.5, -1.96]} />
      <Cyl c="#c9ccd4" rt={0.035} h={0.1} p={[0.42, 0.24, -1.95]} r={[Math.PI / 2, 0, 0]} />
      <Tire p={[0.71, MX_HUB, MX_F]} R={0.29} W={0.195} rim="five" side={1} />
      <Tire p={[-0.71, MX_HUB, MX_F]} R={0.29} W={0.195} rim="five" side={-1} />
      <Tire p={[0.71, MX_HUB, MX_R]} R={0.29} W={0.195} rim="five" side={1} />
      <Tire p={[-0.71, MX_HUB, MX_R]} R={0.29} W={0.195} rim="five" side={-1} />
    </group>
  )
}

// =====================================================================
// Berkeley Formula SAE — B25
// =====================================================================

/**
 * Navy carbon bodywork with gold + white trim, gold main hoop, three-element
 * rear wing with tall endplates, two-element front wing, Hoosier slicks on
 * 10" centre-lock wheels. ~2.9 m long, 1.55 m wheelbase.
 */
export function FormulaCar({ item }: M) {
  const navy = item.color ?? '#1b2a5c'
  const gold = '#c9a227'
  const carbon = '#1d2027'
  const F = 0.78
  const R = -0.77
  const hub = 0.205
  const tw = 0.62
  const nose: P2[] = [
    [1.38, 0.14],
    [1.35, 0.24],
    [0.95, 0.36],
    [0.45, 0.5],
    [0.2, 0.58],
    [-0.05, 0.6],
    [-0.1, 0.12],
    [0.4, 0.08],
    [1.2, 0.1],
  ]
  return (
    <group>
      <Prof pts={nose} w={0.46} c={navy} bevel={0.08} />
      {/* gold chin + white edge piping */}
      <Box c={gold} s={[0.24, 0.1, 0.12]} rad={0.05} p={[0, 0.17, 1.34]} />
      {[1, -1].map((s) => (
        <Box key={s} c="#eeeae0" s={[0.02, 0.02, 1.05]} rad={0.01} p={[s * 0.15, 0.43, 0.73]} r={[0.27, s * 0.1, 0]} />
      ))}
      {/* cockpit rim */}
      <Box c={carbon} s={[0.4, 0.05, 0.6]} rad={0.04} p={[0, 0.58, -0.2]} />
      <Box c="#0e1013" s={[0.34, 0.1, 0.5]} rad={0.04} p={[0, 0.55, -0.2]} />
      <Cyl c={carbon} rt={0.1} h={0.03} p={[0, 0.6, 0.05]} r={[1.1, 0, 0]} />
      {/* sidepods with radiator faces */}
      {[1, -1].map((s) => (
        <group key={s} position={[s * 0.36, 0, -0.25]}>
          <Box c={navy} s={[0.24, 0.36, 0.8]} rad={0.08} p={[0, 0.3, 0]} />
          <Box c="#b9bec6" s={[0.2, 0.3, 0.04]} rad={0.01} p={[0, 0.3, 0.41]} />
          <Box c={gold} s={[0.245, 0.03, 0.81]} rad={0.012} p={[0, 0.47, 0]} />
        </group>
      ))}
      {/* exposed rear frame + engine */}
      <Box c="#3b3f47" s={[0.42, 0.34, 0.6]} rad={0.06} p={[0, 0.32, -0.88]} />
      <Cyl c="#8f949b" rt={0.045} h={0.3} p={[0.15, 0.28, -1.15]} r={[Math.PI / 2, 0, 0]} />
      <Tube pts={[[0.24, 0.12, -0.55], [0.24, 0.5, -0.6], [0.2, 0.42, -1.3], [0.2, 0.12, -1.3]]} r={0.012} c="#6b7078" />
      <Tube pts={[[-0.24, 0.12, -0.55], [-0.24, 0.5, -0.6], [-0.2, 0.42, -1.3], [-0.2, 0.12, -1.3]]} r={0.012} c="#6b7078" />
      {/* main roll hoop (gold) + bracing */}
      <Tube pts={[[0.24, 0.42, -0.52], [0.2, 1.02, -0.52], [0.1, 1.12, -0.52], [-0.1, 1.12, -0.52], [-0.2, 1.02, -0.52], [-0.24, 0.42, -0.52]]} r={0.018} c={gold} />
      <Rod a={[0.14, 1.08, -0.52]} b={[0.18, 0.5, -1.1]} r={0.012} c={gold} />
      <Rod a={[-0.14, 1.08, -0.52]} b={[-0.18, 0.5, -1.1]} r={0.012} c={gold} />
      <Box c={carbon} s={[0.3, 0.42, 0.06]} rad={0.04} p={[0, 0.82, -0.47]} />
      {/* front wing: main plane + flap + endplates */}
      <group position={[0, 0, 1.42]}>
        <Box c={carbon} s={[1.36, 0.02, 0.36]} rad={0.008} p={[0, 0.07, 0]} />
        <Box c={navy} s={[0.5, 0.02, 0.2]} rad={0.008} p={[0.43, 0.12, -0.06]} r={[0.35, 0, 0]} />
        <Box c={navy} s={[0.5, 0.02, 0.2]} rad={0.008} p={[-0.43, 0.12, -0.06]} r={[0.35, 0, 0]} />
        <Box c="#d9dce1" s={[1.36, 0.025, 0.03]} rad={0.01} p={[0, 0.07, 0.18]} />
        {[1, -1].map((s) => (
          <Box key={s} c={carbon} s={[0.015, 0.2, 0.46]} rad={0.005} p={[s * 0.69, 0.13, -0.03]} />
        ))}
      </group>
      {/* rear wing: three elements between tall endplates */}
      <group position={[0, 0, -1.3]}>
        {[
          [0.82, 0.32, 0.12],
          [0.98, 0.2, 0.5],
          [1.1, 0.16, 0.85],
        ].map(([y, d, a], i) => (
          <Box key={i} c={i === 0 ? navy : carbon} s={[1.1, 0.025, d]} rad={0.01} p={[0, y, -0.05 - i * 0.1]} r={[a, 0, 0]} />
        ))}
        {[1, -1].map((s) => (
          <group key={s}>
            <Box c={carbon} s={[0.015, 0.62, 0.5]} rad={0.006} p={[s * 0.56, 0.94, -0.12]} />
            <Box c={navy} s={[0.017, 0.25, 0.48]} rad={0.006} p={[s * 0.56, 0.75, -0.12]} />
          </group>
        ))}
        <Rod a={[0.12, 0.35, 0.2]} b={[0.18, 0.82, -0.02]} r={0.012} c="#6b7078" />
        <Rod a={[-0.12, 0.35, 0.2]} b={[-0.18, 0.82, -0.02]} r={0.012} c="#6b7078" />
      </group>
      {/* suspension: pushrod + wishbones to each upright */}
      {[F, R].flatMap((z) =>
        [1, -1].map((s) => (
          <group key={`${z}${s}`}>
            <Rod a={[s * 0.18, 0.15, z + 0.1]} b={[s * (tw - 0.08), 0.14, z]} r={0.008} c="#c8ccd2" />
            <Rod a={[s * 0.18, 0.15, z - 0.1]} b={[s * (tw - 0.08), 0.14, z]} r={0.008} c="#c8ccd2" />
            <Rod a={[s * 0.2, 0.3, z + 0.08]} b={[s * (tw - 0.08), 0.27, z]} r={0.008} c="#c8ccd2" />
            <Rod a={[s * 0.2, 0.3, z - 0.08]} b={[s * (tw - 0.08), 0.27, z]} r={0.008} c="#c8ccd2" />
          </group>
        )),
      )}
      {/* livery: Cal script + number roundel */}
      {[1, -1].map((s) => (
        <group key={s}>
          <Decal text="Cal" h={0.12} color={gold} italic p={[s * 0.233, 0.36, 0.45]} r={[0, (s * Math.PI) / 2, 0]} />
          <Decal text="B25" h={0.07} color="#eeeae0" p={[s * 0.485, 0.32, -0.25]} r={[0, (s * Math.PI) / 2, 0]} />
        </group>
      ))}
      <Cyl c="#eeeae0" rt={0.075} h={0.01} p={[0, 0.458, 0.62]} r={[0.33, 0, 0]} />
      <Decal text="3" h={0.11} color={navy} p={[0, 0.466, 0.62]} r={[-Math.PI / 2 + 0.33, 0, 0]} />
      {/* Hoosier slicks */}
      {[F, R].flatMap((z) =>
        [1, -1].map((s) => (
          <Tire key={`${z}${s}`} p={[s * tw, hub, z]} R={0.205} W={0.19} rimR={0.127} rim="race" rimC="#c5c9cf" letters="HOOSIER" side={s as 1 | -1} />
        )),
      )}
    </group>
  )
}

// =====================================================================
// Super Rides — 1930 Ford Model A 5-window coupe hot rod
// =====================================================================

// Model A coupe shells, traced from the shop's car (side photo, 103.5" wheelbase)
const ROD_BODY: LoftSpec = {
  from: -0.95,
  to: 0.42,
  top: curve([
    [-0.95, 0.62],
    [-0.93, 0.8],
    [-0.88, 0.88],
    [-0.8, 0.9],
    [0.42, 0.9],
  ]),
  bot: curve([
    [-0.95, 0.5],
    [-0.92, 0.34],
    [-0.84, 0.26],
    [-0.7, 0.24],
    [0.42, 0.24],
  ]),
  half: curve([
    [-0.95, 0.56],
    [-0.9, 0.7],
    [-0.8, 0.75],
    [0.42, 0.74],
  ]),
  n: 5,
  tuck: 0.03,
  tuckBot: 0.04,
  steps: 40,
}
const ROD_TOP: LoftSpec = {
  from: -0.93,
  to: 0.16,
  top: curve([
    [-0.93, 1.18],
    [-0.9, 1.33],
    [-0.84, 1.41],
    [-0.72, 1.44],
    [0.08, 1.44],
    [0.14, 1.42],
    [0.16, 1.38],
  ]),
  bot: () => 0.86,
  half: curve([
    [-0.93, 0.5],
    [-0.88, 0.62],
    [-0.75, 0.67],
    [0.16, 0.67],
  ]),
  n: 4.5,
  tuck: 0.06,
  steps: 36,
}

/**
 * Highboy (fenderless) lime-metallic 1930 Model A 5-window coupe, proportioned
 * from the shop's car: short cab sitting just ahead of the big rear tires, no
 * hood, chrome-dressed V8 with stack injection, headers into side pipes with
 * perforated heat shields, Model A grille shell, low headlights and a dropped
 * chrome I-beam axle. Wheelbase 2.63 m (103.5"). Nose faces +Z.
 */
export function HotRod({ item }: M) {
  const green = item.color ?? '#4cbf2a'
  const greenDark = '#2f8a1c'
  const F = 1.32 // front axle
  const R = -1.36 // rear axle
  const BW = 1.5 // body width
  const METAL = '#aab1ba' // polished alloy reads better than white chrome in toon shading
  const doorGlass: P2[] = [
    [0.06, 0.95],
    [0.05, 1.31],
    [-0.5, 1.31],
    [-0.5, 0.95],
  ]
  const quarterGlass: P2[] = [
    [-0.6, 0.95],
    [-0.6, 1.31],
    [-0.76, 1.31],
    [-0.84, 1.24],
    [-0.86, 0.95],
  ]
  const header = (s: number, i: number): V3[] => {
    const u = 0.5 + i * 0.13
    return [
      [s * 0.27, 0.68, u],
      [s * 0.42, 0.62, u],
      [s * 0.6, 0.5, u - 0.02],
      [s * 0.74, 0.4, 0.52],
    ]
  }
  return (
    <group>
      {/* ---- chassis: green rails, front horns, rear kick-up */}
      {[1, -1].map((s) => (
        <group key={s}>
          <Box c={greenDark} s={[0.07, 0.12, 1.2]} rad={0.02} p={[s * 0.38, 0.38, 0.85]} />
          <Beam a={[s * 0.4, 0.38, -0.6]} b={[s * 0.42, 0.62, -1.15]} w={0.07} h={0.11} c={greenDark} />
          <Beam a={[s * 0.42, 0.62, -1.15]} b={[s * 0.42, 0.62, -1.68]} w={0.07} h={0.11} c={greenDark} />
          {/* hairpin radius rods */}
          <Rod a={[s * 0.5, 0.33, F]} b={[s * 0.36, 0.36, 0.62]} r={0.018} c={CHROME} />
          <Rod a={[s * 0.5, 0.3, F]} b={[s * 0.36, 0.36, 0.62]} r={0.018} c={CHROME} />
          {/* shocks */}
          <Rod a={[s * 0.48, 0.33, F - 0.06]} b={[s * 0.38, 0.5, F - 0.12]} r={0.03} c={CHROME} />
          {/* rear ladder bars + coilovers */}
          <Rod a={[s * 0.6, 0.42, R]} b={[s * 0.4, 0.34, -0.55]} r={0.02} c={CHROME} />
          <Rod a={[s * 0.55, 0.44, R + 0.05]} b={[s * 0.42, 0.66, R + 0.18]} r={0.032} c="#d6d2c4" />
        </group>
      ))}
      <Box c={CHROME} s={[0.9, 0.05, 0.05]} rad={0.02} p={[0, 0.34, F + 0.12]} />
      {/* dropped I-beam axle + transverse leaf */}
      <Beam a={[-0.62, 0.34, F]} b={[-0.32, 0.27, F]} w={0.06} h={0.07} c={CHROME} />
      <Beam a={[-0.32, 0.27, F]} b={[0.32, 0.27, F]} w={0.06} h={0.07} c={CHROME} />
      <Beam a={[0.32, 0.27, F]} b={[0.62, 0.34, F]} w={0.06} h={0.07} c={CHROME} />
      <Box c="#3a3d44" s={[0.95, 0.05, 0.07]} rad={0.02} p={[0, 0.46, F]} />
      {/* rear axle + pumpkin */}
      <Cyl c="#3a3d44" rt={0.045} h={1.36} p={[0, 0.42, R]} r={[0, 0, Math.PI / 2]} seg={12} />
      <Ball c="#4a4e56" rad={0.15} p={[0.08, 0.42, R]} />
      {/* fuel tank + taillights on the rear crossmember */}
      <Cyl c={CHROME} rt={0.16} h={0.8} p={[0, 0.66, -1.5]} r={[0, 0, Math.PI / 2]} seg={18} />
      {[1, -1].map((s) => (
        <group key={s} position={[s * 0.44, 0.72, -1.7]}>
          <Cyl c={CHROME} rt={0.055} h={0.06} r={[Math.PI / 2, 0, 0]} />
          <Cyl c="#d7322c" rt={0.045} h={0.07} r={[Math.PI / 2, 0, 0]} />
        </group>
      ))}

      {/* ---- body */}
      <Loft spec={ROD_BODY} c={green} />
      <Loft spec={ROD_TOP} c={green} />
      <Box c="#1d2a1a" s={[0.94, 0.03, 0.62]} rad={0.012} p={[0, 1.44, -0.36]} />
      {/* sun visor over the windshield */}
      <Box c={green} s={[1.26, 0.03, 0.14]} rad={0.012} p={[0, 1.4, 0.2]} r={[-0.18, 0, 0]} />
      <Prof pts={doorGlass} w={1.38} c={GLASS} bevel={0.012} />
      <Prof pts={quarterGlass} w={1.38} c={GLASS} bevel={0.012} />
      <Box c={GLASS} s={[1.12, 0.35, 0.02]} rad={0.01} p={[0, 1.13, 0.145]} r={[-0.04, 0, 0]} />
      <Box c={CHROME} s={[1.18, 0.025, 0.03]} rad={0.01} p={[0, 0.95, 0.15]} />
      <Box c={GLASS} s={[0.7, 0.16, 0.02]} rad={0.01} p={[0, 1.2, -0.925]} />
      {[1, -1].map((s) => (
        <group key={s}>
          {/* belt molding + door shut lines + handle */}
          <Box c={greenDark} s={[0.012, 0.022, 1.32]} rad={0.006} p={[s * (BW / 2 + 0.002), 0.86, -0.24]} />
          <Box c={greenDark} s={[0.01, 0.55, 0.012]} rad={0.004} p={[s * (BW / 2 + 0.002), 0.6, 0.06]} />
          <Box c={greenDark} s={[0.01, 0.55, 0.012]} rad={0.004} p={[s * (BW / 2 + 0.002), 0.6, -0.56]} />
          <Box c={CHROME} s={[0.03, 0.025, 0.1]} rad={0.01} p={[s * (BW / 2 + 0.012), 0.8, -0.46]} />
          <Decal text="SUPER RIDES" h={0.12} color="#f4f1ea" stroke="#0f2a10" p={[s * (BW / 2 + 0.006), 0.66, -0.25]} r={[0, (s * Math.PI) / 2, 0]} maxW={0.52} />
          <Box c="#163d14" s={[0.005, 0.05, 0.36]} rad={0.003} p={[s * (BW / 2 + 0.006), 0.55, -0.25]} />
          {/* round mirror on the A-pillar */}
          <Cyl c={CHROME} rt={0.012} h={0.12} p={[s * 0.68, 1.02, 0.12]} r={[0, 0, (s * Math.PI) / 2]} />
          <Cyl c={CHROME} rt={0.04} h={0.02} p={[s * 0.75, 1.02, 0.12]} r={[Math.PI / 2, 0, 0]} />
        </group>
      ))}

      {/* ---- exposed V8: block, finned valve covers, six chrome stacks */}
      <group position={[0, 0, 0.74]}>
        <Box c="#5d636c" s={[0.42, 0.34, 0.62]} rad={0.05} p={[0, 0.56, 0]} />
        <Box c="#4a4f57" s={[0.3, 0.12, 0.66]} rad={0.04} p={[0, 0.36, 0]} />
        {[1, -1].map((s) => (
          <group key={s} position={[s * 0.19, 0.8, 0]} rotation={[0, 0, s * -0.6]}>
            <Box c={METAL} s={[0.14, 0.1, 0.62]} rad={0.035} />
            {[-0.2, -0.1, 0, 0.1, 0.2].map((z) => (
              <Box key={z} c={METAL} s={[0.15, 0.02, 0.015]} rad={0.004} p={[0, 0.055, z]} />
            ))}
          </group>
        ))}
        <Box c={METAL} s={[0.26, 0.1, 0.56]} rad={0.035} p={[0, 0.86, 0]} />
        {[-0.18, 0, 0.18].flatMap((z) =>
          [-0.065, 0.065].map((x) => <Cyl key={`${x}${z}`} c={METAL} rt={0.048} rb={0.032} h={0.2} p={[x, 1.0, z]} seg={14} />),
        )}
        {/* front: timing cover, pulleys, fan */}
        <Box c={METAL} s={[0.3, 0.3, 0.05]} rad={0.04} p={[0, 0.6, 0.34]} />
        <Cyl c={METAL} rt={0.08} h={0.04} p={[0, 0.5, 0.38]} r={[Math.PI / 2, 0, 0]} />
        <Cyl c={METAL} rt={0.06} h={0.04} p={[0.12, 0.7, 0.38]} r={[Math.PI / 2, 0, 0]} />
        <Cyl c="#2b2d33" rt={0.17} h={0.02} p={[0, 0.62, 0.43]} r={[Math.PI / 2, 0, 0]} seg={6} />
      </group>
      {/* radiator */}
      <Box c="#2b2d33" s={[0.46, 0.5, 0.08]} rad={0.02} p={[0, 0.68, 1.15]} />
      {/* headers into side pipes with perforated heat shields */}
      {[1, -1].map((s) => (
        <group key={s}>
          {[0, 1, 2, 3].map((i) => (
            <Tube key={i} pts={header(s, i)} r={0.022} c={METAL} />
          ))}
          <Cyl c={METAL} rt={0.05} rb={0.065} h={0.22} p={[s * 0.76, 0.38, 0.45]} r={[Math.PI / 2, 0, 0]} seg={14} />
          <Cyl c={METAL} rt={0.065} h={1.0} p={[s * 0.79, 0.36, -0.15]} r={[Math.PI / 2, 0, 0]} seg={16} />
          <Cyl c="#8d949d" rt={0.072} h={0.74} p={[s * 0.79, 0.36, -0.1]} r={[Math.PI / 2, 0, 0]} seg={16} />
          {[-0.36, -0.24, -0.12, 0, 0.12, 0.24].map((z) => (
            <Ball key={z} c="#5d636b" rad={0.012} p={[s * 0.862, 0.36, z - 0.1]} />
          ))}
          <Cyl c={METAL} rt={0.075} rb={0.06} h={0.1} p={[s * 0.79, 0.36, -0.7]} r={[Math.PI / 2, 0, 0]} seg={16} />
        </group>
      ))}

      {/* ---- Model A grille shell, painted with a chrome insert */}
      <group position={[0, 0, 1.2]}>
        <Box c={green} s={[0.56, 0.66, 0.12]} rad={0.13} p={[0, 0.72, 0]} />
        <Box c={CHROME} s={[0.44, 0.54, 0.12]} rad={0.09} p={[0, 0.71, 0.012]} />
        {[-0.15, -0.09, -0.03, 0.03, 0.09, 0.15].map((x) => (
          <Box key={x} c="#2b2d33" s={[0.022, 0.46, 0.02]} rad={0.006} p={[x, 0.7, 0.07]} />
        ))}
        <Cyl c={CHROME} rt={0.03} h={0.07} p={[0, 1.07, -0.02]} />
      </group>
      {/* low headlights on the frame horns */}
      {[1, -1].map((s) => (
        <group key={s} position={[s * 0.4, 0.6, 1.3]}>
          <Ball c={CHROME} rad={0.09} scale={[1, 1, 0.85]} />
          <Cyl c="#fdf3c4" rt={0.074} h={0.02} p={[0, 0, 0.072]} r={[Math.PI / 2, 0, 0]} />
          <Cyl c={CHROME} rt={0.014} h={0.2} p={[0, -0.14, -0.02]} />
        </group>
      ))}

      {/* big & little whitewalls on polished five-spokes */}
      <Tire p={[0.66, 0.34, F]} R={0.34} W={0.17} rim="five" white side={1} />
      <Tire p={[-0.66, 0.34, F]} R={0.34} W={0.17} rim="five" white side={-1} />
      <Tire p={[0.8, 0.42, R]} R={0.42} W={0.33} rim="five" white side={1} />
      <Tire p={[-0.8, 0.42, R]} R={0.42} W={0.33} rim="five" white side={-1} />
    </group>
  )
}

// =====================================================================
// Bay Groundworks — compact track/skid-steer loader
// =====================================================================

export function SkidSteer({ item }: M) {
  const body = item.color ?? '#f2f0ea'
  const dark = '#24262c'
  const accent = '#e0632a'
  return (
    <group>
      {/* chassis + engine cover */}
      <Box c={body} s={[1.36, 0.6, 2.0]} rad={0.08} p={[0, 0.72, -0.25]} />
      <Box c={body} s={[1.3, 0.35, 0.65]} rad={0.08} p={[0, 1.15, -0.95]} />
      <Box c={dark} s={[1.0, 0.03, 0.4]} rad={0.01} p={[0, 1.335, -0.95]} />
      <Box c={dark} s={[1.37, 0.12, 2.0]} rad={0.03} p={[0, 0.44, -0.25]} />
      {/* ROPS cab */}
      <group position={[0, 1.02, 0.05]}>
        <Box c={dark} s={[0.95, 0.06, 1.15]} rad={0.03} p={[0, 0.98, 0]} />
        {[1, -1].flatMap((s) =>
          [0.55, -0.55].map((z) => <Box key={`${s}${z}`} c={dark} s={[0.07, 1.0, 0.07]} rad={0.02} p={[s * 0.45, 0.48, z]} />),
        )}
        {/* side screens */}
        {[1, -1].map((s) => (
          <group key={s}>
            {[0.15, 0.4, 0.65].map((y) => (
              <Box key={y} c={dark} s={[0.02, 0.025, 1.05]} rad={0.006} p={[s * 0.47, y, 0]} />
            ))}
          </group>
        ))}
        <Box c={GLASS} s={[0.85, 0.85, 0.02]} rad={0.01} p={[0, 0.5, 0.56]} />
        <Box c="#3a3d44" s={[0.55, 0.5, 0.5]} rad={0.08} p={[0, 0.25, -0.25]} />
      </group>
      {/* lift arms: rear tower pivot, along the cab sides, down to the bucket */}
      {[1, -1].map((s) => (
        <group key={s}>
          <Beam a={[s * 0.74, 0.9, -1.15]} b={[s * 0.74, 1.62, -0.85]} w={0.12} h={0.16} c={body} />
          <Beam a={[s * 0.74, 1.62, -0.85]} b={[s * 0.74, 1.5, 0.5]} w={0.12} h={0.2} c={body} />
          <Beam a={[s * 0.74, 1.5, 0.5]} b={[s * 0.8, 0.42, 1.0]} w={0.12} h={0.18} c={body} />
          <Rod a={[s * 0.66, 0.75, -0.3]} b={[s * 0.68, 1.42, 0.3]} r={0.045} c="#3a3d44" />
          <Decal text="S650" h={0.12} color={dark} p={[s * 0.69, 0.82, -0.6]} r={[0, (s * Math.PI) / 2, 0]} />
          <Box c={accent} s={[0.005, 0.06, 1.4]} rad={0.003} p={[s * 0.685, 0.98, -0.3]} />
        </group>
      ))}
      <Beam a={[-0.8, 0.6, 0.98]} b={[0.8, 0.6, 0.98]} w={0.12} h={0.12} c={body} />
      <group position={[0, 0.28, 1.15]}>
        <Box c="#3a3d44" s={[1.75, 0.08, 0.7]} rad={0.02} p={[0, -0.18, 0.05]} />
        <Box c="#3a3d44" s={[1.75, 0.6, 0.08]} rad={0.02} p={[0, 0.1, -0.3]} />
        {[1, -1].map((s) => (
          <Box key={s} c="#3a3d44" s={[0.06, 0.6, 0.7]} rad={0.02} p={[s * 0.87, 0.08, 0.02]} />
        ))}
        <Box c="#9aa0a8" s={[1.75, 0.04, 0.06]} rad={0.01} p={[0, -0.21, 0.4]} />
      </group>
      {/* four tires */}
      {[0.38, -0.85].flatMap((z) =>
        [1, -1].map((s) => (
          <Tire key={`${z}${s}`} p={[s * 0.82, 0.4, z]} R={0.4} W={0.3} rim="steel" rimC="#e8e6df" side={s as 1 | -1} />
        )),
      )}
    </group>
  )
}
