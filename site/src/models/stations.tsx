import type { PlacedBase } from '../types'
import { Box, Cyl, PALETTE as P } from './prims'

type M = { item: PlacedBase }

/**
 * Stations stand with their back (-Z) against a wall and their working face
 * toward +Z. Work surfaces sit at y = 0.92 so tools drop on at that height.
 */
export const BENCH_TOP = 0.92

function Legs({ w, d, h, c, inset = 0.08 }: { w: number; d: number; h: number; c: string; inset?: number }) {
  return (
    <>
      {[
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([sx, sz]) => (
        <Box key={`${sx}${sz}`} c={c} s={[0.09, h, 0.09]} rad={0.025} p={[sx * (w / 2 - inset), h / 2, sz * (d / 2 - inset)]} />
      ))}
    </>
  )
}

function Monitor({ p, ry = 0, w = 0.62 }: { p: [number, number, number]; ry?: number; w?: number }) {
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <Box c={P.black} s={[0.24, 0.02, 0.18]} rad={0.008} p={[0, 0.01, 0]} />
      <Box c={P.black} s={[0.05, 0.28, 0.04]} rad={0.015} p={[0, 0.15, -0.03]} />
      <Box c={P.black} s={[w, w * 0.6, 0.04]} rad={0.02} p={[0, 0.42, 0]} />
      <Box c={P.screen} s={[w - 0.05, w * 0.6 - 0.05, 0.01]} rad={0.004} p={[0, 0.42, 0.022]} />
      {/* code lines */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Box
          key={i}
          c={i % 3 === 0 ? P.pink : i % 2 ? P.screenGlow : '#b6f07a'}
          s={[0.12 + ((i * 37) % 5) * 0.05, 0.018, 0.004]}
          rad={0.002}
          p={[-w / 2 + 0.1 + (((i * 37) % 5) * 0.05) / 2 + (i % 2) * 0.05, 0.42 + w * 0.22 - i * 0.045, 0.029]}
        />
      ))}
    </group>
  )
}

/** L-shaped desk with two monitors, built to tuck into a corner (back = -Z, right = +X). */
export function ComputerDesk({ item }: M) {
  const top = item.color ?? P.woodLight
  const h = 0.76
  return (
    <group>
      {/* run along the back wall */}
      <Box c={top} s={[2.6, 0.06, 0.8]} rad={0.025} p={[-0.3, h, 0]} />
      {/* return along the side wall */}
      <Box c={top} s={[0.8, 0.06, 1.9]} rad={0.025} p={[0.6, h, 1.35]} />
      <Box c={P.greyDark} s={[0.06, h, 0.7]} rad={0.02} p={[-1.55, h / 2, 0]} />
      <Box c={P.greyDark} s={[0.7, h, 0.06]} rad={0.02} p={[0.6, h / 2, 2.25]} />
      <Box c={P.greyDark} s={[0.8, 0.5, 0.7]} rad={0.04} p={[0.6, 0.25, 0.1]} />
      {[0.12, 0.27, 0.42].map((y) => (
        <Box key={y} c={P.chrome} s={[0.2, 0.03, 0.02]} rad={0.01} p={[0.6, y, 0.46]} />
      ))}
      <Monitor p={[-0.75, h + 0.03, -0.1]} ry={0.18} />
      <Monitor p={[0.0, h + 0.03, -0.05]} ry={-0.32} />
      {/* laptop on the return */}
      <group position={[0.6, h + 0.03, 1.5]} rotation={[0, -Math.PI / 2, 0]}>
        <Box c={P.greyLight} s={[0.38, 0.02, 0.26]} rad={0.01} />
        <Box c={P.greyLight} s={[0.38, 0.25, 0.02]} rad={0.01} p={[0, 0.13, -0.13]} r={[-0.25, 0, 0]} />
        <Box c={P.screen} s={[0.34, 0.21, 0.005]} rad={0.003} p={[0, 0.13, -0.118]} r={[-0.25, 0, 0]} />
      </group>
      <Box c={P.black} s={[0.48, 0.025, 0.16]} rad={0.01} p={[-0.4, h + 0.045, 0.22]} />
      <Box c={P.black} s={[0.07, 0.03, 0.11]} rad={0.03} p={[0.0, h + 0.045, 0.24]} />
      {/* tower */}
      <Box c={P.black} s={[0.24, 0.5, 0.48]} rad={0.03} p={[-1.25, 0.25, 0.05]} />
      <Box c={P.screenGlow} s={[0.02, 0.36, 0.01]} rad={0.004} p={[-1.25, 0.28, 0.3]} />
      {/* mug */}
      <Cyl c={P.red} rt={0.045} h={0.1} p={[-1.2, h + 0.08, 0.15]} />
      {/* chair */}
      <group position={[-0.3, 0, 0.9]} rotation={[0, Math.PI + 0.3, 0]}>
        <Cyl c={P.black} rt={0.03} h={0.42} p={[0, 0.25, 0]} />
        {[0, 1.26, 2.51, 3.77, 5.03].map((a) => (
          <Box key={a} c={P.black} s={[0.05, 0.04, 0.32]} rad={0.015} p={[Math.sin(a) * 0.15, 0.05, Math.cos(a) * 0.15]} r={[0, a, 0]} />
        ))}
        <Box c={P.blue} s={[0.5, 0.1, 0.48]} rad={0.05} p={[0, 0.5, 0]} />
        <Box c={P.blue} s={[0.48, 0.6, 0.1]} rad={0.05} p={[0, 0.85, 0.22]} />
      </group>
    </group>
  )
}

/** Electronics bench: ESD mat, shelf, oscilloscope. */
export function ElectronicsBench({ item }: M) {
  const mat = item.color ?? P.teal
  return (
    <group>
      <Box c={P.greyLight} s={[2.0, 0.06, 0.8]} rad={0.025} p={[0, BENCH_TOP - 0.03, 0]} />
      <Box c={mat} s={[1.5, 0.01, 0.55]} rad={0.004} p={[0, BENCH_TOP + 0.005, 0.05]} />
      <Legs w={1.9} d={0.7} h={BENCH_TOP - 0.06} c={P.greyDark} />
      {/* riser shelf */}
      <Box c={P.greyLight} s={[2.0, 0.04, 0.3]} rad={0.015} p={[0, BENCH_TOP + 0.38, -0.25]} />
      {[-0.95, 0.95].map((x) => (
        <Box key={x} c={P.greyDark} s={[0.04, 0.4, 0.3]} rad={0.015} p={[x, BENCH_TOP + 0.19, -0.25]} />
      ))}
      {/* oscilloscope on shelf */}
      <group position={[-0.45, BENCH_TOP + 0.4, -0.25]}>
        <Box c={P.greyDark} s={[0.42, 0.24, 0.22]} rad={0.03} p={[0, 0.12, 0]} />
        <Box c={P.screen} s={[0.22, 0.15, 0.01]} rad={0.004} p={[-0.07, 0.13, 0.11]} />
        {[0, 1, 2, 3].map((i) => (
          <Box key={i} c="#b6f07a" s={[0.05, 0.012, 0.004]} rad={0.002} p={[-0.145 + i * 0.05, 0.13 + (i % 2 ? 0.03 : -0.03), 0.117]} r={[0, 0, i % 2 ? -0.9 : 0.9]} />
        ))}
        {[0, 1, 2].map((i) => (
          <Cyl key={i} c={P.yellow} rt={0.018} h={0.02} p={[0.11 + (i % 2) * 0.05, 0.08 + i * 0.05, 0.115]} r={[Math.PI / 2, 0, 0]} />
        ))}
      </group>
      {/* parts bins */}
      {[0.2, 0.45, 0.7].map((x, i) => (
        <Box key={x} c={[P.red, P.blue, P.yellow][i]} s={[0.2, 0.12, 0.22]} rad={0.03} p={[x, BENCH_TOP + 0.46, -0.25]} />
      ))}
      {/* green circuit board */}
      <Box c="#2f8f4e" s={[0.3, 0.015, 0.2]} rad={0.004} p={[0.25, BENCH_TOP + 0.02, 0.1]} />
      {[0, 1, 2, 3].map((i) => (
        <Box key={i} c={P.black} s={[0.04, 0.02, 0.03]} rad={0.005} p={[0.15 + i * 0.06, BENCH_TOP + 0.035, 0.1 + (i % 2) * 0.05]} />
      ))}
    </group>
  )
}
