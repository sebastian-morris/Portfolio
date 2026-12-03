import type { PlacedBase } from '../types'
import { Box, Cyl, Ring, Cap, Wheel, PALETTE as P } from './prims'

type M = { item: PlacedBase }

function Table({ w = 1.2, d = 0.8, h = 0.8, top = P.wood, legs = P.woodDark }: { w?: number; d?: number; h?: number; top?: string; legs?: string }) {
  return (
    <group>
      <Box c={top} s={[w, 0.07, d]} rad={0.03} p={[0, h - 0.035, 0]} />
      {[
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([sx, sz]) => (
        <Box key={`${sx}${sz}`} c={legs} s={[0.07, h - 0.07, 0.07]} rad={0.02} p={[(sx * (w - 0.14)) / 2, (h - 0.07) / 2, (sz * (d - 0.14)) / 2]} />
      ))}
    </group>
  )
}

function Deck({ c, p, r, grip = '#2b2b33' }: { c: string; p: [number, number, number]; r?: [number, number, number]; grip?: string }) {
  return (
    <group position={p} rotation={r}>
      <Cap c={c} rad={0.11} len={0.58} scale={[1, 1, 0.12]} />
      <Cap c={grip} rad={0.105} len={0.56} p={[0, 0, 0.012]} scale={[1, 1, 0.04]} />
    </group>
  )
}

/** Display rack of skateboard decks from the small business. */
export function SkateRack({ item }: M) {
  const frame = item.color ?? P.woodDark
  const decks = ['#e46aa0', '#3a7bd5', '#f3b92f', '#5aa83d', '#ee7f2d']
  return (
    <group>
      <Box c={frame} s={[2.0, 0.08, 0.5]} rad={0.03} p={[0, 0.04, 0]} />
      <Box c={frame} s={[2.0, 1.4, 0.08]} rad={0.03} p={[0, 0.78, -0.2]} />
      <Box c={P.wood} s={[2.0, 0.06, 0.3]} rad={0.02} p={[0, 0.12, 0.0]} />
      {decks.map((c, i) => (
        <Deck key={c} c={c} p={[-0.8 + i * 0.4, 0.62, -0.08]} r={[-0.12, Math.PI, 0]} />
      ))}
      {/* one complete board on the floor */}
      <group position={[0.4, 0.1, 0.75]} rotation={[-Math.PI / 2, 0, Math.PI / 2 - 0.3]}>
        <Deck c={decks[0]} p={[0, 0, 0]} />
        {[-0.28, 0.28].map((y) => (
          <group key={y}>
            <Box c={P.chrome} s={[0.17, 0.04, 0.04]} rad={0.015} p={[0, y, -0.04]} />
            {[-0.09, 0.09].map((x) => (
              <Cyl key={x} c={P.cream} rt={0.032} h={0.035} p={[x, y, -0.065]} r={[0, 0, Math.PI / 2]} />
            ))}
          </group>
        ))}
      </group>
    </group>
  )
}

/** Tire test stand with a data laptop. */
export function TireRig({ item }: M) {
  const frame = item.color ?? P.blue
  return (
    <group>
      <Box c={P.greyDark} s={[2.2, 0.1, 1.4]} rad={0.04} p={[0, 0.05, 0]} />
      {/* rolling drum */}
      <Cyl c={P.greyLight} rt={0.32} h={0.5} p={[0, 0.42, 0]} r={[0, 0, Math.PI / 2]} />
      {/* frame */}
      {[-0.55, 0.55].map((x) => (
        <Box key={x} c={frame} s={[0.12, 1.5, 0.12]} rad={0.03} p={[x, 0.8, -0.35]} />
      ))}
      <Box c={frame} s={[1.22, 0.12, 0.12]} rad={0.03} p={[0, 1.55, -0.35]} />
      <Box c={frame} s={[0.12, 0.12, 0.5]} rad={0.03} p={[0, 1.55, -0.1]} />
      <Cyl c={P.chrome} rt={0.04} h={0.5} p={[0, 1.3, 0.1]} />
      {/* tire */}
      <group position={[0, 1.07, 0.1]}>
        <Wheel p={[0, 0, 0]} rad={0.32} w={0.26} hub={P.yellow} />
      </group>
      {/* laptop table */}
      <group position={[0.85, 0, 0.45]} rotation={[0, -0.5, 0]}>
        <Table w={0.7} d={0.5} h={0.8} top={P.greyLight} legs={P.greyDark} />
        <Box c={P.greyDark} s={[0.36, 0.02, 0.25]} rad={0.01} p={[0, 0.81, 0.04]} />
        <Box c={P.greyDark} s={[0.36, 0.24, 0.02]} rad={0.01} p={[0, 0.93, -0.09]} r={[-0.2, 0, 0]} />
        <Box c="#ffffff" s={[0.32, 0.2, 0.005]} rad={0.002} p={[0, 0.93, -0.077]} r={[-0.2, 0, 0]} />
        {/* plotted curve */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Box key={i} c={P.red} s={[0.05, 0.012, 0.004]} rad={0.002} p={[-0.13 + i * 0.05, 0.86 + Math.sin(i * 0.7) * 0.05, -0.072]} r={[-0.2, 0, Math.cos(i * 0.7) * 0.6]} />
        ))}
      </group>
    </group>
  )
}

/** Laser scanner on a tripod with evidence markers — accident reconstruction. */
/** English wheel with a shaped panel — sheet-metal fabrication. */
export function EnglishWheel({ item }: M) {
  const frame = item.color ?? P.red
  return (
    <group>
      <Box c={P.greyDark} s={[0.9, 0.12, 0.7]} rad={0.04} p={[0, 0.06, 0]} />
      <Box c={frame} s={[0.25, 1.5, 0.3]} rad={0.07} p={[0, 0.85, -0.2]} />
      <Box c={frame} s={[0.25, 0.28, 1.0]} rad={0.08} p={[0, 1.55, 0.2]} />
      <Box c={frame} s={[0.25, 0.28, 0.8]} rad={0.08} p={[0, 0.55, 0.1]} />
      <Cyl c={P.chrome} rt={0.13} h={0.08} p={[0, 1.33, 0.62]} r={[0, 0, Math.PI / 2]} />
      <Cyl c={P.chrome} rt={0.06} h={0.06} p={[0, 0.82, 0.55]} r={[0, 0, Math.PI / 2]} />
      <Cyl c={P.greyDark} rt={0.035} h={0.3} p={[0, 0.7, 0.55]} />
      {/* fender panel on a stand */}
      <group position={[1.05, 0, 0.2]}>
        <Cyl c={P.greyDark} rt={0.03} h={0.9} p={[0, 0.45, 0]} />
        <Cyl c={P.greyDark} rt={0.25} h={0.04} p={[0, 0.02, 0]} />
        <Ring c={P.greyLight} rad={0.45} t={0.08} arc={Math.PI * 0.8} p={[0, 0.9, 0]} r={[0, Math.PI / 2, Math.PI * 0.1]} scale={[1, 1, 0.5]} />
      </group>
    </group>
  )
}
