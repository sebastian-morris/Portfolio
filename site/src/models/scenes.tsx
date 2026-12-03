// Exhibit scenes rebuilt for round 3: the JS Forensics scan setup, the
// Pelican-case pile beside it, the A7iii repair table and the carbon wing layup.
import type { PlacedBase } from '../types'
import { Box, Cyl, Ball, Ring, Cone, PALETTE as P } from './prims'
import { Beam, Prof, Rod, Tube, Decal, type P2, type V3 } from './kit'
import { Drone, Lens } from './tools'

type M = { item: PlacedBase }

/** Stand-in item for reusing a tool model inside a scene. */
const sub = (kind: string, extra: Partial<PlacedBase> = {}): PlacedBase => ({ id: '', kind, anchor: 'NW', offset: [0, 0], ...extra })

const ALU = '#c3c8cf'
const DARK = '#2a2c31'
const BLK = '#1a1c20'

// =====================================================================
// JS Forensics — terrestrial laser scanner on a survey tripod
// =====================================================================

/** Survey tripod (wood-yellow upper legs, aluminium extensions) carrying a FARO-style laser scanner, with scan spheres and evidence markers. */
export function ForensicScanner({ item }: M) {
  const accent = item.color ?? '#2b6cb0'
  const headY = 1.28
  const feet = [0, 1, 2].map((k) => {
    const a = (k / 3) * Math.PI * 2 + 0.3
    return { a, foot: [Math.sin(a) * 0.52, 0.02, Math.cos(a) * 0.52] as V3, top: [Math.sin(a) * 0.07, headY - 0.03, Math.cos(a) * 0.07] as V3 }
  })
  const lerp = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
  return (
    <group>
      {/* tripod */}
      {feet.map(({ a, foot, top }) => {
        const mid = lerp(top, foot, 0.55)
        const clamp = lerp(top, foot, 0.57)
        return (
          <group key={a}>
            <Beam a={top} b={mid} w={0.05} h={0.035} c="#d9b35a" rad={0.01} />
            <Beam a={lerp(top, foot, 0.5)} b={foot} w={0.032} h={0.022} c={ALU} rad={0.008} />
            <Box c={BLK} s={[0.06, 0.05, 0.05]} rad={0.012} p={clamp} />
            <Cone c={BLK} rad={0.018} h={0.05} p={[foot[0], 0.025, foot[2]]} r={[Math.PI, 0, 0]} />
          </group>
        )
      })}
      <Cyl c={ALU} rt={0.09} h={0.04} p={[0, headY, 0]} seg={20} />
      {/* tribrach + levelling screws */}
      <Cyl c={DARK} rt={0.065} h={0.035} p={[0, headY + 0.04, 0]} seg={18} />
      {[0, 1, 2].map((k) => (
        <Cyl key={k} c={DARK} rt={0.012} h={0.03} p={[Math.sin(k * 2.09) * 0.06, headY + 0.04, Math.cos(k * 2.09) * 0.06]} />
      ))}
      {/* scanner: base, two housings, spinning mirror between them, touchscreen */}
      <group position={[0, headY + 0.06, 0]}>
        <Cyl c="#3b3f46" rt={0.07} h={0.03} p={[0, 0.015, 0]} seg={20} />
        <Box c="#3b3f46" s={[0.2, 0.05, 0.16]} rad={0.02} p={[0, 0.055, 0]} />
        {[1, -1].map((s) => (
          <group key={s}>
            <Box c="#3b3f46" s={[0.055, 0.17, 0.16]} rad={0.02} p={[s * 0.072, 0.165, 0]} />
            <Box c={accent} s={[0.057, 0.025, 0.162]} rad={0.008} p={[s * 0.072, 0.11, 0]} />
          </group>
        ))}
        <Cyl c={DARK} rt={0.048} h={0.09} p={[0, 0.17, 0]} r={[0, 0, Math.PI / 2]} seg={18} />
        <Box c="#a9c1d6" s={[0.07, 0.07, 0.005]} rad={0.004} p={[0, 0.17, 0.01]} r={[Math.PI / 4, 0, 0]} />
        <Box c="#2f6fa8" s={[0.004, 0.09, 0.11]} rad={0.004} p={[-0.101, 0.17, 0]} />
        <Box c="#4ea3e0" s={[0.002, 0.07, 0.09]} rad={0.002} p={[-0.104, 0.17, 0]} />
      </group>

      {/* checkerboard scan spheres on magnetic stands */}
      {[
        [0.95, 0.55],
        [-0.9, 0.75],
        [0.2, -1.0],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Cyl c={DARK} rt={0.05} h={0.03} p={[0, 0.015, 0]} />
          <Cyl c={ALU} rt={0.008} h={0.22} p={[0, 0.14, 0]} />
          <Ball c="#f4f2ec" rad={0.07} p={[0, 0.3, 0]} />
          <Ring c={BLK} rad={0.071} t={0.008} p={[0, 0.3, 0]} r={[Math.PI / 2, 0, 0]} />
          <Ring c={BLK} rad={0.071} t={0.008} p={[0, 0.3, 0]} />
        </group>
      ))}
      {/* numbered evidence markers */}
      {[
        [0.75, -0.35],
        [-0.65, -0.55],
        [-0.3, 0.95],
        [0.55, 1.05],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, i * 0.9 - 0.6, 0]}>
          <Box c={P.yellow} s={[0.12, 0.13, 0.01]} rad={0.006} p={[0, 0.06, 0.035]} r={[-0.5, 0, 0]} />
          <Box c={P.yellow} s={[0.12, 0.13, 0.01]} rad={0.006} p={[0, 0.06, -0.035]} r={[0.5, 0, 0]} />
          <Decal text={String(i + 1)} h={0.07} color={BLK} p={[0, 0.065, 0.043]} r={[-0.5, 0, 0]} />
        </group>
      ))}
      {/* the evidence: a buckled bumper cover with a scale bar beside it */}
      <group position={[-0.95, 0, -0.35]} rotation={[0, 0.5, 0]}>
        <Box c="#b8bcc4" s={[0.7, 0.16, 0.08]} rad={0.05} p={[-0.3, 0.08, 0]} r={[0, 0.3, 0.05]} />
        <Box c="#b8bcc4" s={[0.6, 0.16, 0.08]} rad={0.05} p={[0.32, 0.08, 0.06]} r={[0, -0.35, -0.04]} />
        <Box c={P.white} s={[0.3, 0.004, 0.03]} rad={0.002} p={[0.1, 0.002, 0.3]} />
        {[0, 1, 2].map((k) => (
          <Box key={k} c={BLK} s={[0.05, 0.005, 0.03]} rad={0.001} p={[0.0 + k * 0.1, 0.003, 0.3]} />
        ))}
      </group>
    </group>
  )
}

// ---------------- Pelican-case pile with the field laptop and drone ----------------

function HardCase({ s, c = DARK, p, ry = 0 }: { s: V3; c?: string; p: V3; ry?: number }) {
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <Box c={c} s={s} rad={0.03} p={[0, s[1] / 2, 0]} />
      {/* lid seam, latches, handle, corner feet */}
      <Box c="#3a3d44" s={[s[0] + 0.006, 0.02, s[2] + 0.006]} rad={0.008} p={[0, s[1] * 0.64, 0]} />
      {[1, -1].map((k) => (
        <Box key={k} c={P.yellow} s={[0.05, 0.05, 0.02]} rad={0.006} p={[k * s[0] * 0.3, s[1] * 0.64, s[2] / 2 + 0.008]} />
      ))}
      <Box c={BLK} s={[0.14, 0.03, 0.035]} rad={0.014} p={[0, s[1] * 0.64, s[2] / 2 + 0.03]} />
      {[1, -1].map((k) => (
        <Box key={`r${k}`} c="#3a3d44" s={[0.012, s[1] * 0.5, s[2] * 0.7]} rad={0.004} p={[k * (s[0] / 2 + 0.004), s[1] * 0.3, 0]} />
      ))}
    </group>
  )
}

function Laptop({ p, ry = 0, open = 1.9 }: { p: V3; ry?: number; open?: number }) {
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <Box c="#3a3d44" s={[0.34, 0.018, 0.24]} rad={0.008} p={[0, 0.009, 0]} />
      <Box c="#24262b" s={[0.3, 0.003, 0.11]} rad={0.002} p={[0, 0.019, -0.03]} />
      <Box c="#2e3036" s={[0.1, 0.003, 0.06]} rad={0.002} p={[0, 0.019, 0.07]} />
      {/* screen on its hinge at the back edge */}
      <group position={[0, 0.018, -0.118]} rotation={[-(Math.PI - open), 0, 0]}>
        <Box c="#3a3d44" s={[0.34, 0.23, 0.01]} rad={0.008} p={[0, 0.115, 0]} />
        <Box c="#16263a" s={[0.31, 0.19, 0.002]} rad={0.002} p={[0, 0.118, 0.006]} />
        {/* a point cloud on screen */}
        {[
          [-0.08, 0.09, '#4ea3e0'],
          [0.0, 0.13, '#f3b92f'],
          [0.07, 0.1, '#e05a4e'],
          [-0.03, 0.16, '#6fd18a'],
          [0.09, 0.16, '#4ea3e0'],
        ].map(([x, y, c], i) => (
          <Box key={i} c={c as string} s={[0.06, 0.025, 0.002]} rad={0.004} p={[x as number, y as number, 0.0075]} />
        ))}
      </group>
    </group>
  )
}

/** Stack of hard cases dropped beside a scene, laptop open on top, drone on the next case. */
export function CasePile({ item }: M) {
  const c = item.color ?? DARK
  return (
    <group>
      <HardCase s={[0.72, 0.3, 0.5]} c={c} p={[0, 0, 0]} />
      <HardCase s={[0.52, 0.22, 0.38]} c={c} p={[0.04, 0.3, -0.02]} ry={0.12} />
      <Laptop p={[0.02, 0.52, 0.0]} ry={0.25} />
      <HardCase s={[0.5, 0.26, 0.4]} c="#e0782c" p={[0.72, 0, 0.12]} ry={-0.2} />
      <group position={[0.72, 0.26, 0.12]} rotation={[0, 0.6, 0]}>
        <Drone item={sub('drone')} />
      </group>
      <HardCase s={[0.34, 0.15, 0.26]} c={c} p={[-0.62, 0, 0.18]} ry={0.35} />
      {/* controller on the small case */}
      <group position={[-0.62, 0.15, 0.18]} rotation={[0, 0.2, 0]}>
        <Box c="#3a3d44" s={[0.15, 0.03, 0.08]} rad={0.012} p={[0, 0.015, 0]} />
        <Box c="#16263a" s={[0.12, 0.08, 0.006]} rad={0.004} p={[0, 0.07, -0.035]} r={[-0.3, 0, 0]} />
      </group>
    </group>
  )
}

// =====================================================================
// Sony A7iii shutter replacement — repair bench with the camera spread out
// =====================================================================

/** Small repair bench: anti-static mat, the A7iii opened up with its parts laid out in order, screw map, precision drivers, magnifier lamp and a phone filming from above. */
export function CameraRepairTable({ item }: M) {
  const top = item.color ?? '#c99a5e'
  const H = 0.78
  const Y = H + 0.004 // mat surface
  return (
    <group>
      {/* table */}
      <Box c={top} s={[1.5, 0.05, 0.8]} rad={0.015} p={[0, H - 0.025, 0]} />
      {[
        [1, 1],
        [-1, 1],
        [1, -1],
        [-1, -1],
      ].map(([sx, sz]) => (
        <Box key={`${sx}${sz}`} c="#3a3d44" s={[0.05, H - 0.05, 0.05]} rad={0.012} p={[sx * 0.68, (H - 0.05) / 2, sz * 0.34]} />
      ))}
      <Box c="#3a3d44" s={[1.36, 0.03, 0.04]} rad={0.01} p={[0, 0.2, -0.34]} />
      {/* anti-static mat */}
      <Box c="#3f6f8e" s={[1.36, 0.004, 0.68]} rad={0.002} p={[-0.02, H + 0.002, 0.02]} />

      {/* parts are shown ~1.6x so they read from the aisle */}
      <group position={[0, Y, 0]} scale={1.6}>
        {/* 1. body chassis on its back, mount up */}
        <group position={[-0.42, 0, -0.08]}>
          <Box c={DARK} s={[0.13, 0.035, 0.08]} rad={0.01} p={[0, 0.0175, 0]} />
          <Box c={DARK} s={[0.035, 0.06, 0.08]} rad={0.01} p={[0.05, 0.03, 0]} />
          <Cyl c="#c9ccd4" rt={0.032} h={0.008} p={[-0.01, 0.038, 0]} seg={20} />
          <Cyl c={BLK} rt={0.026} h={0.01} p={[-0.01, 0.039, 0]} seg={20} />
        </group>
        {/* 2. top plate with dials */}
        <group position={[-0.25, 0, -0.12]}>
          <Box c={DARK} s={[0.11, 0.018, 0.045]} rad={0.008} p={[0, 0.009, 0]} />
          <Cyl c="#3a3d44" rt={0.012} h={0.01} p={[0.03, 0.022, 0]} />
          <Cyl c="#3a3d44" rt={0.011} h={0.01} p={[-0.025, 0.022, 0]} />
        </group>
        {/* 3. rear screen */}
        <group position={[-0.1, 0, -0.1]} rotation={[0, 0.1, 0]}>
          <Box c={DARK} s={[0.09, 0.008, 0.065]} rad={0.004} p={[0, 0.004, 0]} />
          <Box c="#2a4a6b" s={[0.075, 0.002, 0.05]} rad={0.002} p={[0, 0.009, 0]} />
        </group>
        {/* 4. main board */}
        <group position={[0.05, 0, -0.1]}>
          <Box c="#2f7d4a" s={[0.1, 0.003, 0.065]} rad={0.002} p={[0, 0.0015, 0]} />
          {[
            [-0.025, -0.01, 0.022],
            [0.02, 0.012, 0.016],
            [0.03, -0.018, 0.01],
          ].map(([x, z, w], i) => (
            <Box key={i} c={BLK} s={[w, 0.004, w]} rad={0.001} p={[x, 0.005, z]} />
          ))}
        </group>
        {/* 5. sensor block */}
        <group position={[0.2, 0, -0.1]}>
          <Box c="#5b5f66" s={[0.065, 0.014, 0.055]} rad={0.004} p={[0, 0.007, 0]} />
          <Box c="#6a5aa8" s={[0.036, 0.002, 0.024]} rad={0.001} p={[0, 0.015, 0]} />
        </group>
        {/* 6. the new shutter unit (blades closed) beside the failed one */}
        {[
          [0.33, -0.1, 0, '#d4d7dc'],
          [0.33, 0.05, 0.35, '#a9adb4'],
        ].map(([x, z, r, c], i) => (
          <group key={i} position={[x as number, 0, z as number]} rotation={[0, r as number, 0]}>
            <Box c={c as string} s={[0.055, 0.008, 0.05]} rad={0.003} p={[0, 0.004, 0]} />
            <Box c={BLK} s={[0.038, 0.003, 0.026]} rad={0.001} p={[0, 0.009, 0]} />
            {i === 1 && <Box c="#c8202e" s={[0.05, 0.002, 0.004]} rad={0.001} p={[0, 0.011, 0]} r={[0, 0.6, 0]} />}
          </group>
        ))}
        <Decal text="NEW" h={0.018} color="#1a1c20" p={[0.33, 0.001, -0.06]} r={[-Math.PI / 2, 0, 0]} />
        <Decal text="OLD" h={0.018} color="#1a1c20" p={[0.33, 0.001, 0.1]} r={[-Math.PI / 2, 0, 0]} />
        {/* lens off to the side, cap off */}
        <group position={[-0.4, 0, 0.1]} rotation={[0, 0, Math.PI / 2]}>
          <group position={[0, -0.04, 0]}>
            <Lens item={sub('lens')} />
          </group>
        </group>
        <Cyl c={BLK} rt={0.04} h={0.012} p={[-0.3, 0.006, 0.17]} />
        {/* screw map: numbered cells with screws in order of removal */}
        <group position={[-0.17, 0, 0.12]}>
          <Box c="#f3f1ea" s={[0.24, 0.004, 0.14]} rad={0.002} p={[0, 0.002, 0]} />
          {Array.from({ length: 12 }, (_, k) => {
            const cx = -0.09 + (k % 6) * 0.036
            const cz = -0.035 + Math.floor(k / 6) * 0.07
            return (
              <group key={k} position={[cx, 0.005, cz]}>
                <Box c="#c8cbd1" s={[0.03, 0.001, 0.06]} rad={0.001} />
                {Array.from({ length: 1 + (k % 3) }, (_, j) => (
                  <Cyl key={j} c={BLK} rt={0.0035} h={0.004} p={[(j - 1) * 0.008, 0.002, 0.012]} seg={6} />
                ))}
              </group>
            )
          })}
        </group>
        {/* precision driver set, tweezers, spudger */}
        <group position={[0.12, 0, 0.13]}>
          <Box c="#2e3036" s={[0.16, 0.02, 0.09]} rad={0.008} p={[0, 0.01, 0]} />
          {['#c8202e', '#2b6cb0', '#f3b92f', '#2f7d4a', '#6a5aa8', '#e0782c'].map((c, i) => (
            <Cyl key={c} c={c} rt={0.006} h={0.07} p={[-0.06 + i * 0.024, 0.024, 0]} r={[Math.PI / 2, 0, 0]} seg={8} />
          ))}
        </group>
        <Box c={ALU} s={[0.11, 0.004, 0.008]} rad={0.002} p={[0.3, 0.003, 0.15]} r={[0, 0.4, 0]} />
        <Box c="#2b6cb0" s={[0.12, 0.006, 0.012]} rad={0.003} p={[0.31, 0.004, 0.19]} r={[0, -0.2, 0]} />
      </group>

      {/* magnifier lamp clamped at the back */}
      <group position={[0.6, H, -0.32]}>
        <Box c={DARK} s={[0.06, 0.05, 0.06]} rad={0.01} p={[0, 0.025, 0]} />
        <Rod a={[0, 0.05, 0]} b={[-0.05, 0.42, 0.05]} r={0.012} c={DARK} />
        <Rod a={[-0.05, 0.42, 0.05]} b={[-0.25, 0.34, 0.2]} r={0.012} c={DARK} />
        <group position={[-0.28, 0.32, 0.22]} rotation={[-1.2, 0, 0.2]}>
          <Ring c="#e8e6df" rad={0.075} t={0.018} />
          <Cyl c="#cfe6f5" rt={0.065} h={0.006} r={[Math.PI / 2, 0, 0]} />
        </group>
      </group>
      {/* phone on a little overhead stand, recording the teardown */}
      <group position={[-0.62, H, -0.3]}>
        <Cyl c={DARK} rt={0.05} h={0.012} p={[0, 0.006, 0]} />
        <Rod a={[0, 0.01, 0]} b={[0, 0.46, 0]} r={0.008} c={DARK} />
        <Rod a={[0, 0.46, 0]} b={[0.16, 0.46, 0.18]} r={0.008} c={DARK} />
        <group position={[0.18, 0.44, 0.2]} rotation={[-Math.PI / 2, 0, 0.6]}>
          <Box c={BLK} s={[0.075, 0.15, 0.008]} rad={0.008} />
          <Box c="#3a3d44" s={[0.02, 0.02, 0.004]} rad={0.004} p={[0.02, 0.055, -0.005]} />
        </group>
      </group>
    </group>
  )
}

// =====================================================================
// Composites — rear-wing element plug mid-layup
// =====================================================================

/** NACA 4-digit section, leading edge toward +u, chord c, centred on the chord midpoint. */
function airfoil(c: number, t: number, m: number, p: number, n = 16): P2[] {
  const up: P2[] = []
  const lo: P2[] = []
  for (let i = 0; i <= n; i++) {
    const x = (1 - Math.cos((i / n) * Math.PI)) / 2
    const yt = 5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1015 * x ** 4)
    const yc = x < p ? (m / (p * p)) * (2 * p * x - x * x) : (m / (1 - p) ** 2) * (1 - 2 * p + 2 * p * x - x * x)
    up.push([c / 2 - x * c, (yc + yt) * c])
    lo.push([c / 2 - x * c, (yc - yt) * c])
  }
  return [...up, ...lo.reverse().slice(1, -1)]
}

/** Layup table: a wing-element plug on foam cradles, carbon laid over most of the span, endplate and plies cut, vacuum pump standing by. */
export function WingMold({ item }: M) {
  const plug = item.color ?? '#e0894a'
  const carbon = '#24262b'
  const T = 0.92
  const chord = 0.62
  const prof = airfoil(chord, 0.13, 0.06, 0.4)
  const skin = airfoil(chord * 1.02, 0.14, 0.06, 0.4)
  const minV = Math.min(...prof.map((q) => q[1]))
  const lift = T + 0.11 - minV // plug rests on the cradles
  const endplate: P2[] = [
    [0.36, 0.0],
    [0.38, 0.3],
    [0.3, 0.5],
    [-0.2, 0.56],
    [-0.38, 0.46],
    [-0.4, 0.0],
  ]
  return (
    <group>
      {/* table */}
      <Box c="#d9d6cc" s={[2.4, 0.05, 1.1]} rad={0.012} p={[0, T - 0.025, 0]} />
      {[
        [1, 1],
        [-1, 1],
        [1, -1],
        [-1, -1],
      ].map(([sx, sz]) => (
        <Box key={`${sx}${sz}`} c="#3a3d44" s={[0.06, T - 0.05, 0.06]} rad={0.012} p={[sx * 1.12, (T - 0.05) / 2, sz * 0.48]} />
      ))}
      <Box c="#3a3d44" s={[2.2, 0.04, 0.9]} rad={0.01} p={[0, 0.25, 0]} />
      {/* blue foam cradles */}
      {[-0.75, 0.75].map((x) => (
        <Box key={x} c="#4f86c6" s={[0.12, 0.11, 0.5]} rad={0.01} p={[x, T + 0.055, -0.05]} />
      ))}
      {/* the plug (spanwise along X), carbon skin over the left 1.2 m */}
      <group position={[0, lift, -0.05]}>
        <Prof pts={prof} w={1.9} c={plug} bevel={0.004} />
        <Prof pts={skin} w={1.2} c={carbon} bevel={0.004} p={[-0.36, 0, 0]} />
        {/* ply edge + flow mesh band where the layup stops */}
        <Prof pts={skin} w={0.02} c="#3a3e46" bevel={0.002} p={[0.25, 0.001, 0]} />
      </group>
      {/* vacuum bag sealant tape outline on the table + bag roll */}
      <Box c={P.yellow} s={[1.6, 0.006, 0.02]} rad={0.002} p={[-0.25, T + 0.003, 0.36]} />
      <Cyl c="#e9e6dc" rt={0.05} h={0.9} p={[-0.6, T + 0.05, 0.42]} r={[0, 0, Math.PI / 2]} seg={14} />
      {/* finished carbon endplate + cut plies */}
      <group position={[0.75, T + 0.004, 0.33]} rotation={[0, 0.3, 0]}>
        <group rotation={[0, 0, -Math.PI / 2]}>
          <Prof pts={endplate} w={0.008} c={carbon} bevel={0.002} />
        </group>
      </group>
      <Box c={carbon} s={[0.45, 0.003, 0.3]} rad={0.001} p={[0.25, T + 0.002, 0.32]} r={[0, -0.15, 0]} />
      <Box c="#3a3e46" s={[0.4, 0.003, 0.28]} rad={0.001} p={[0.28, T + 0.005, 0.3]} r={[0, 0.1, 0]} />
      {/* vacuum pump + hose to the bag */}
      <group position={[1.0, T, -0.35]}>
        <Box c="#2b6cb0" s={[0.26, 0.18, 0.18]} rad={0.03} p={[0, 0.09, 0]} />
        <Cyl c="#f4f2ec" rt={0.04} h={0.015} p={[0.05, 0.19, 0.06]} />
        <Cyl c={BLK} rt={0.05} h={0.1} p={[-0.07, 0.12, 0]} r={[0, 0, Math.PI / 2]} />
      </group>
      <Tube
        pts={[
          [0.9, T + 0.15, -0.35],
          [0.7, T + 0.1, -0.4],
          [0.2, T + 0.2, -0.4],
          [-0.1, lift + 0.05, -0.3],
        ]}
        r={0.012}
        c="#e8e6df"
      />
    </group>
  )
}
