import type { PlacedBase } from '../types'
import { Box, Cyl, Ball, Ring } from './prims'
import { Rod, Lathe } from './kit'

type M = { item: PlacedBase }

/**
 * Tools at real size. Origin = where the tool rests (bench top / floor / hook),
 * length runs along Z. Hanging tools (landscape) are drawn upright.
 */

const BLK = '#25272d'
const STEEL = '#a9aeb6'
const CHR = '#d9dce1'
const YEL = '#f2b705' // yellow/black cordless line
const RED = '#c8202e' // red cordless line
const TEAL = '#108a96'
const ORG = '#e8742a'

// ---------------------------------------------------------------- cordless power tools

function Battery({ p }: { p: [number, number, number] }) {
  return (
    <group position={p}>
      <Box c={BLK} s={[0.08, 0.07, 0.12]} rad={0.015} p={[0, 0.035, 0]} />
      <Box c="#3a3d44" s={[0.081, 0.012, 0.121]} rad={0.005} p={[0, 0.055, 0]} />
    </group>
  )
}

export function Drill({ item }: M) {
  const c = item.color ?? YEL
  return (
    <group>
      <Battery p={[0, 0, -0.02]} />
      <Box c={c} s={[0.05, 0.13, 0.06]} rad={0.02} p={[0, 0.13, 0]} />
      <Box c={BLK} s={[0.052, 0.09, 0.03]} rad={0.012} p={[0, 0.13, -0.025]} />
      <Box c={c} s={[0.065, 0.075, 0.18]} rad={0.028} p={[0, 0.23, 0.04]} />
      <Cyl c={BLK} rt={0.026} h={0.05} p={[0, 0.23, 0.15]} r={[Math.PI / 2, 0, 0]} />
      <Cyl c={STEEL} rt={0.004} h={0.08} p={[0, 0.23, 0.21]} r={[Math.PI / 2, 0, 0]} />
    </group>
  )
}

export function ImpactDriver({ item }: M) {
  const c = item.color ?? RED
  return (
    <group>
      <Battery p={[0, 0, -0.02]} />
      <Box c={c} s={[0.05, 0.12, 0.055]} rad={0.02} p={[0, 0.13, 0]} />
      <Box c={c} s={[0.065, 0.07, 0.14]} rad={0.028} p={[0, 0.22, 0.03]} />
      <Cyl c={BLK} rt={0.02} h={0.04} p={[0, 0.22, 0.115]} r={[Math.PI / 2, 0, 0]} />
      <Cyl c={STEEL} rt={0.005} h={0.05} p={[0, 0.22, 0.155]} r={[Math.PI / 2, 0, 0]} />
    </group>
  )
}

export function CircularSaw({ item }: M) {
  const c = item.color ?? YEL
  return (
    <group>
      <Box c={STEEL} s={[0.2, 0.012, 0.3]} rad={0.005} p={[0, 0.006, 0]} />
      <Cyl c="#8d929b" rt={0.092} h={0.005} p={[-0.03, 0.08, 0]} r={[0, 0, Math.PI / 2]} seg={28} />
      <Ring c={c} rad={0.1} t={0.012} arc={Math.PI} p={[-0.03, 0.09, 0]} r={[0, Math.PI / 2, 0]} />
      <Cyl c={c} rt={0.055} h={0.12} p={[0.05, 0.1, 0.0]} r={[0, 0, Math.PI / 2]} />
      <Box c={BLK} s={[0.04, 0.12, 0.14]} rad={0.02} p={[0.03, 0.2, -0.06]} r={[0.6, 0, 0]} />
      <Box c={c} s={[0.04, 0.05, 0.07]} rad={0.015} p={[0.03, 0.19, 0.08]} />
      <Battery p={[0.05, 0.22, -0.16]} />
    </group>
  )
}

export function Router({ item }: M) {
  const c = item.color ?? TEAL
  return (
    <group>
      <Cyl c={BLK} rt={0.075} h={0.015} p={[0, 0.008, 0]} seg={24} />
      <Cyl c="#c8ccd2" rt={0.05} h={0.08} p={[0, 0.055, 0]} />
      <Cyl c={c} rt={0.048} h={0.16} p={[0, 0.17, 0]} />
      <Cyl c={BLK} rt={0.045} h={0.03} p={[0, 0.265, 0]} />
      {[1, -1].map((s) => (
        <Ball key={s} c={BLK} rad={0.025} p={[s * 0.085, 0.1, 0]} scale={[1, 1.4, 1]} />
      ))}
    </group>
  )
}

export function BeltSander({ item }: M) {
  const c = item.color ?? ORG
  return (
    <group>
      <Box c={BLK} s={[0.08, 0.03, 0.26]} rad={0.012} p={[0, 0.015, 0]} />
      {[0.12, -0.12].map((z) => (
        <Cyl key={z} c={BLK} rt={0.022} h={0.085} p={[0, 0.03, z]} r={[0, 0, Math.PI / 2]} />
      ))}
      <Box c={c} s={[0.09, 0.08, 0.22]} rad={0.03} p={[0, 0.075, -0.01]} />
      <Box c={c} s={[0.04, 0.06, 0.12]} rad={0.015} p={[0, 0.14, -0.05]} />
      <Ball c={BLK} rad={0.03} p={[0, 0.1, 0.12]} />
      <Cyl c="#55595f" rt={0.025} h={0.06} p={[0.07, 0.08, -0.08]} r={[0, 0, Math.PI / 2]} />
    </group>
  )
}

export function OrbitalSander({ item }: M) {
  const c = item.color ?? YEL
  return (
    <group>
      <Cyl c={BLK} rt={0.063} h={0.02} p={[0, 0.01, 0]} seg={24} />
      <Cyl c="#c9b98c" rt={0.064} h={0.004} p={[0, 0.002, 0]} seg={24} />
      <Cyl c={c} rt={0.055} rb={0.06} h={0.07} p={[0, 0.055, 0]} />
      <Ball c={BLK} rad={0.045} p={[0, 0.1, 0]} scale={[1, 0.8, 1]} />
      <Cyl c="#55595f" rt={0.02} h={0.06} p={[0, 0.05, -0.07]} r={[Math.PI / 2, 0, 0]} />
    </group>
  )
}

export function Jigsaw({ item }: M) {
  const c = item.color ?? RED
  return (
    <group>
      <Box c={STEEL} s={[0.07, 0.01, 0.15]} rad={0.004} p={[0, 0.03, 0.02]} />
      <Box c={c} s={[0.06, 0.08, 0.2]} rad={0.025} p={[0, 0.08, 0]} />
      <Ring c={BLK} rad={0.05} t={0.014} arc={Math.PI} p={[0, 0.12, -0.02]} r={[0, Math.PI / 2, 0]} />
      <Battery p={[0, 0.1, -0.12]} />
      <Box c={STEEL} s={[0.004, 0.06, 0.012]} rad={0.001} p={[0, 0.0, 0.08]} />
    </group>
  )
}

export function MiterSaw({ item }: M) {
  const c = item.color ?? YEL
  return (
    <group>
      <Box c="#3a3d44" s={[0.55, 0.08, 0.45]} rad={0.03} p={[0, 0.04, 0]} />
      <Cyl c={STEEL} rt={0.16} h={0.02} p={[0, 0.085, 0.02]} seg={28} />
      <Box c={STEEL} s={[0.55, 0.09, 0.03]} rad={0.01} p={[0, 0.13, -0.08]} />
      <Box c="#3a3d44" s={[0.1, 0.3, 0.08]} rad={0.03} p={[0, 0.22, -0.2]} />
      <group position={[0, 0.36, -0.05]} rotation={[0.35, 0, 0]}>
        <Cyl c="#8d929b" rt={0.13} h={0.006} r={[0, 0, Math.PI / 2]} seg={28} p={[0, 0, 0.1]} />
        <Ring c={c} rad={0.14} t={0.018} arc={Math.PI} p={[0, 0, 0.1]} r={[0, Math.PI / 2, 0]} />
        <Cyl c={c} rt={0.06} h={0.14} p={[0.09, 0, 0.1]} r={[0, 0, Math.PI / 2]} />
        <Box c={BLK} s={[0.05, 0.08, 0.16]} rad={0.02} p={[0, 0.1, 0.22]} />
      </group>
    </group>
  )
}

export function AngleGrinder({ item }: M) {
  const c = item.color ?? RED
  return (
    <group>
      <Cyl c={c} rt={0.034} h={0.24} p={[0, 0.035, -0.04]} r={[Math.PI / 2, 0, 0]} />
      <Box c={BLK} s={[0.06, 0.055, 0.07]} rad={0.02} p={[0, 0.04, 0.1]} />
      <Cyl c="#55595f" rt={0.062} h={0.008} p={[0, 0.03, 0.16]} seg={24} r={[0, 0, Math.PI / 2]} />
      <Ring c={STEEL} rad={0.064} t={0.008} arc={Math.PI} p={[0, 0.035, 0.16]} r={[0, Math.PI / 2, 0]} />
      <Cyl c={BLK} rt={0.014} h={0.09} p={[0.07, 0.04, 0.1]} r={[0, 0, Math.PI / 2]} />
    </group>
  )
}

// ---------------------------------------------------------------- pneumatic

function AirFitting({ z }: { z: number }) {
  return <Cyl c="#c79a3a" rt={0.008} h={0.03} p={[0, 0.02, z]} r={[Math.PI / 2, 0, 0]} />
}

export function DieGrinder({ item }: M) {
  const c = item.color ?? '#6d737d'
  return (
    <group>
      <Cyl c={c} rt={0.02} h={0.17} p={[0, 0.02, 0]} r={[Math.PI / 2, 0, 0]} />
      <Cyl c={BLK} rt={0.021} h={0.07} p={[0, 0.02, -0.04]} r={[Math.PI / 2, 0, 0]} />
      <Cyl c={STEEL} rt={0.008} h={0.04} p={[0, 0.02, 0.1]} r={[Math.PI / 2, 0, 0]} />
      <Ball c="#9aa0a8" rad={0.01} p={[0, 0.02, 0.125]} />
      <AirFitting z={-0.1} />
    </group>
  )
}

export function AirChisel({ item }: M) {
  const c = item.color ?? '#6d737d'
  return (
    <group>
      <Cyl c={c} rt={0.024} h={0.16} p={[0, 0.03, 0.02]} r={[Math.PI / 2, 0, 0]} />
      <Box c={BLK} s={[0.035, 0.11, 0.045]} rad={0.015} p={[0, 0.03, -0.08]} r={[-1.2, 0, 0]} />
      <Cyl c={STEEL} rt={0.007} h={0.13} p={[0, 0.03, 0.165]} r={[Math.PI / 2, 0, 0]} />
      <Box c={STEEL} s={[0.018, 0.004, 0.02]} rad={0.001} p={[0, 0.03, 0.235]} />
    </group>
  )
}

export function ImpactGun({ item }: M) {
  const c = item.color ?? BLK
  return (
    <group>
      <Box c={c} s={[0.06, 0.15, 0.055]} rad={0.02} p={[0, 0.08, -0.04]} />
      <Box c={c} s={[0.08, 0.085, 0.17]} rad={0.035} p={[0, 0.18, 0.0]} />
      <Cyl c="#6d737d" rt={0.038} h={0.05} p={[0, 0.18, 0.1]} r={[Math.PI / 2, 0, 0]} />
      <Box c={STEEL} s={[0.014, 0.014, 0.03]} rad={0.003} p={[0, 0.18, 0.14]} />
      <Box c="#c8202e" s={[0.01, 0.03, 0.02]} rad={0.004} p={[0, 0.12, 0.0]} />
      <AirFitting z={-0.07} />
    </group>
  )
}

export function AirRatchet({ item }: M) {
  const c = item.color ?? '#6d737d'
  return (
    <group>
      <Cyl c={BLK} rt={0.02} h={0.13} p={[0, 0.02, -0.05]} r={[Math.PI / 2, 0, 0]} />
      <Cyl c={c} rt={0.017} h={0.1} p={[0, 0.02, 0.06]} r={[Math.PI / 2, 0, 0]} />
      <Cyl c={CHR} rt={0.024} h={0.025} p={[0, 0.02, 0.12]} />
      <AirFitting z={-0.12} />
    </group>
  )
}

export function AirHose({ item }: M) {
  const c = item.color ?? '#d33a2c'
  return (
    <group>
      {[0, 1, 2].map((i) => (
        <Ring key={i} c={c} rad={0.16 - i * 0.02} t={0.012} p={[0, 0.012 + i * 0.024, 0]} r={[Math.PI / 2, 0, 0]} />
      ))}
    </group>
  )
}

// ---------------------------------------------------------------- hand tools

export function BallPeen({ item }: M) {
  const c = item.color ?? '#b8864f'
  return (
    <group rotation={[0, -0.5, 0]}>
      <Box c={c} s={[0.026, 0.024, 0.3]} rad={0.011} p={[0, 0.013, -0.02]} />
      <Cyl c={STEEL} rt={0.017} h={0.1} p={[0, 0.017, 0.14]} r={[0, 0, Math.PI / 2]} />
      <Ball c={STEEL} rad={0.019} p={[-0.055, 0.017, 0.14]} />
    </group>
  )
}

export function DeadBlow({ item }: M) {
  const c = item.color ?? ORG
  return (
    <group rotation={[0, 0.3, 0]}>
      <Box c={c} s={[0.03, 0.03, 0.28]} rad={0.013} p={[0, 0.016, -0.03]} />
      <Cyl c={c} rt={0.035} h={0.14} p={[0, 0.036, 0.14]} r={[0, 0, Math.PI / 2]} />
    </group>
  )
}

export function Mallet({ item }: M) {
  const c = item.color ?? '#d9a66a'
  return (
    <group rotation={[0, -0.4, 0]}>
      <Box c={c} s={[0.03, 0.028, 0.3]} rad={0.012} p={[0, 0.016, -0.03]} />
      <Box c="#b98a52" s={[0.13, 0.07, 0.08]} rad={0.015} p={[0, 0.036, 0.14]} />
    </group>
  )
}

export function Screwdriver({ item }: M) {
  const c = item.color ?? RED
  return (
    <group rotation={[0, 0.9, 0]}>
      <Cyl c={c} rt={0.016} h={0.1} p={[0, 0.016, -0.05]} r={[Math.PI / 2, 0, 0]} seg={8} />
      <Cyl c={BLK} rt={0.017} h={0.02} p={[0, 0.016, -0.005]} r={[Math.PI / 2, 0, 0]} seg={8} />
      <Cyl c={STEEL} rt={0.004} h={0.13} p={[0, 0.016, 0.07]} r={[Math.PI / 2, 0, 0]} />
    </group>
  )
}

export function ScrewdriverSet({ item }: M) {
  const cols = [item.color ?? RED, YEL, '#3d6fb6', RED, YEL, '#3d6fb6']
  return (
    <group>
      <Box c="#3a3d44" s={[0.3, 0.03, 0.08]} rad={0.01} p={[0, 0.015, 0]} />
      {cols.map((c, i) => (
        <group key={i} position={[-0.12 + i * 0.048, 0.03, 0]}>
          <Cyl c={c} rt={0.015} h={0.09} p={[0, 0.045, 0]} seg={8} />
        </group>
      ))}
    </group>
  )
}

export function Pliers({ item }: M) {
  const c = item.color ?? RED
  return (
    <group rotation={[0, -0.7, 0]}>
      {[1, -1].map((s) => (
        <group key={s}>
          <Box c={c} s={[0.016, 0.014, 0.12]} rad={0.006} p={[s * 0.018, 0.008, -0.05]} r={[0, s * 0.12, 0]} />
          <Box c={STEEL} s={[0.012, 0.012, 0.07]} rad={0.004} p={[s * 0.006, 0.008, 0.05]} r={[0, s * -0.05, 0]} />
        </group>
      ))}
      <Cyl c={STEEL} rt={0.01} h={0.016} p={[0, 0.008, 0.012]} />
    </group>
  )
}

export function ViseGrip({ item }: M) {
  return (
    <group rotation={[0, 0.4, 0]}>
      <Box c={STEEL} s={[0.025, 0.016, 0.16]} rad={0.007} p={[0, 0.01, -0.04]} />
      <Box c={item.color ?? STEEL} s={[0.02, 0.014, 0.14]} rad={0.006} p={[0.03, 0.01, -0.03]} r={[0, 0.2, 0]} />
      <Cyl c="#c79a3a" rt={0.008} h={0.04} p={[0, 0.01, -0.13]} r={[Math.PI / 2, 0, 0]} />
      <Box c={STEEL} s={[0.04, 0.018, 0.05]} rad={0.008} p={[0.012, 0.01, 0.07]} />
    </group>
  )
}

export function TinSnips({ item }: M) {
  const c = item.color ?? '#3a9a3a'
  return (
    <group rotation={[0, 0.5, 0]}>
      {[1, -1].map((s) => (
        <group key={s}>
          <Box c={c} s={[0.02, 0.016, 0.13]} rad={0.008} p={[s * 0.022, 0.01, -0.06]} r={[0, s * 0.15, 0]} />
          <Box c={STEEL} s={[0.014, 0.008, 0.08]} rad={0.003} p={[s * 0.006, 0.01, 0.06]} />
        </group>
      ))}
      <Cyl c={STEEL} rt={0.012} h={0.02} p={[0, 0.01, 0.015]} />
    </group>
  )
}

export function Wrench({ item }: M) {
  const c = item.color ?? CHR
  return (
    <group rotation={[0, 0.4, 0]}>
      <Box c={c} s={[0.022, 0.008, 0.2]} rad={0.003} p={[0, 0.005, 0]} />
      <Ring c={c} rad={0.019} t={0.007} arc={Math.PI * 1.45} p={[0, 0.005, 0.115]} r={[Math.PI / 2, 0, Math.PI * 0.78]} />
      <Ring c={c} rad={0.016} t={0.007} p={[0, 0.005, -0.11]} r={[Math.PI / 2, 0, 0]} />
    </group>
  )
}

/** Combination wrench set in a roll / rail. */
export function WrenchSet({ item }: M) {
  return (
    <group>
      <Box c={item.color ?? RED} s={[0.42, 0.012, 0.06]} rad={0.004} p={[0, 0.006, -0.08]} />
      {Array.from({ length: 9 }, (_, i) => (
        <group key={i} position={[-0.18 + i * 0.045, 0.012, 0.02 - i * 0.006]}>
          <Box c={CHR} s={[0.014 + i * 0.001, 0.006, 0.13 + i * 0.012]} rad={0.002} />
          <Ring c={CHR} rad={0.01 + i * 0.001} t={0.004} p={[0, 0, -(0.065 + i * 0.006)]} r={[Math.PI / 2, 0, 0]} />
        </group>
      ))}
    </group>
  )
}

export function Ratchet({ item }: M) {
  const c = item.color ?? CHR
  return (
    <group rotation={[0, -0.3, 0]}>
      <Box c={c} s={[0.024, 0.014, 0.18]} rad={0.006} p={[0, 0.008, -0.03]} />
      <Cyl c={c} rt={0.022} h={0.022} p={[0, 0.012, 0.07]} />
      <Cyl c={STEEL} rt={0.008} h={0.02} p={[0, 0.03, 0.07]} />
    </group>
  )
}

export function TorqueWrench({ item }: M) {
  const c = item.color ?? CHR
  return (
    <group rotation={[0, 0.25, 0]}>
      <Cyl c={c} rt={0.014} h={0.34} p={[0, 0.016, 0.03]} r={[Math.PI / 2, 0, 0]} />
      <Cyl c={BLK} rt={0.017} h={0.12} p={[0, 0.016, -0.2]} r={[Math.PI / 2, 0, 0]} />
      <Box c="#e6e1d2" s={[0.012, 0.01, 0.05]} rad={0.003} p={[0, 0.03, -0.11]} />
      <Cyl c={c} rt={0.022} h={0.022} p={[0, 0.016, 0.21]} />
    </group>
  )
}

export function BreakerBar({ item }: M) {
  const c = item.color ?? CHR
  return (
    <group rotation={[0, -0.2, 0]}>
      <Cyl c={c} rt={0.012} h={0.55} p={[0, 0.014, 0]} r={[Math.PI / 2, 0, 0]} />
      <Cyl c={BLK} rt={0.016} h={0.13} p={[0, 0.014, -0.22]} r={[Math.PI / 2, 0, 0]} />
      <Box c={c} s={[0.03, 0.025, 0.04]} rad={0.008} p={[0, 0.014, 0.28]} />
    </group>
  )
}

export function SocketCase({ item }: M) {
  const c = item.color ?? RED
  return (
    <group>
      <Box c={c} s={[0.4, 0.07, 0.28]} rad={0.02} p={[0, 0.035, 0]} />
      <Box c={BLK} s={[0.38, 0.012, 0.26]} rad={0.005} p={[0, 0.072, 0]} />
      {Array.from({ length: 10 }, (_, i) => (
        <Cyl key={i} c={CHR} rt={0.008 + i * 0.0015} h={0.03} p={[-0.16 + i * 0.035, 0.085, 0.07]} />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <Cyl key={i} c={CHR} rt={0.01 + i * 0.002} h={0.045} p={[-0.15 + i * 0.043, 0.085, -0.04]} />
      ))}
      <Box c={CHR} s={[0.03, 0.012, 0.16]} rad={0.004} p={[0.14, 0.09, -0.04]} r={[0, 1.2, 0]} />
    </group>
  )
}

export function PryBar({ item }: M) {
  const c = item.color ?? '#3d6fb6'
  return (
    <group rotation={[0, 0.9, 0]}>
      <Box c={c} s={[0.03, 0.02, 0.14]} rad={0.009} p={[0, 0.012, -0.19]} />
      <Cyl c={STEEL} rt={0.008} h={0.36} p={[0, 0.012, 0.06]} r={[Math.PI / 2, 0, 0]} />
    </group>
  )
}

export function Chisel({ item }: M) {
  const c = item.color ?? '#d9a66a'
  return (
    <group rotation={[0, 0.6, 0]}>
      <Cyl c={c} rt={0.014} h={0.11} p={[0, 0.015, -0.06]} r={[Math.PI / 2, 0, 0]} seg={8} />
      <Box c={STEEL} s={[0.022, 0.006, 0.14]} rad={0.002} p={[0, 0.01, 0.06]} />
    </group>
  )
}

export function Caliper({ item }: M) {
  const c = item.color ?? STEEL
  return (
    <group rotation={[0, -0.25, 0]}>
      <Box c={c} s={[0.018, 0.004, 0.24]} rad={0.002} p={[0, 0.003, 0]} />
      <Box c={c} s={[0.05, 0.004, 0.012]} rad={0.002} p={[0.03, 0.003, -0.115]} />
      <Box c={YEL} s={[0.045, 0.014, 0.06]} rad={0.006} p={[0.012, 0.01, -0.02]} />
      <Box c="#bfe3c9" s={[0.03, 0.003, 0.024]} rad={0.002} p={[0.012, 0.018, -0.02]} />
    </group>
  )
}

export function HandPlane({ item }: M) {
  const c = item.color ?? '#2f4f8f'
  return (
    <group rotation={[0, 0.4, 0]}>
      <Box c={STEEL} s={[0.06, 0.02, 0.24]} rad={0.006} p={[0, 0.01, 0]} />
      <Box c={c} s={[0.055, 0.04, 0.2]} rad={0.01} p={[0, 0.035, 0]} />
      <Box c="#b98a52" s={[0.025, 0.07, 0.05]} rad={0.012} p={[0, 0.07, -0.07]} r={[-0.3, 0, 0]} />
      <Ball c="#b98a52" rad={0.022} p={[0, 0.07, 0.09]} />
    </group>
  )
}

export function FileTool({ item }: M) {
  const c = item.color ?? '#7a5236'
  return (
    <group rotation={[0, -0.8, 0]}>
      <Box c={STEEL} s={[0.02, 0.006, 0.2]} rad={0.002} p={[0, 0.005, 0.06]} />
      <Cyl c={c} rt={0.012} h={0.1} p={[0, 0.012, -0.09]} r={[Math.PI / 2, 0, 0]} seg={8} />
    </group>
  )
}

export function WireBrush({ item }: M) {
  const c = item.color ?? '#b98a52'
  return (
    <group rotation={[0, 0.3, 0]}>
      <Box c={c} s={[0.03, 0.018, 0.25]} rad={0.008} p={[0, 0.03, 0]} />
      <Box c="#8d929b" s={[0.028, 0.02, 0.11]} rad={0.004} p={[0, 0.012, 0.06]} />
    </group>
  )
}

export function ChippingHammer({ item }: M) {
  return (
    <group rotation={[0, -0.6, 0]}>
      <Cyl c={STEEL} rt={0.008} h={0.26} p={[0, 0.02, 0]} r={[Math.PI / 2, 0, 0]} />
      {Array.from({ length: 6 }, (_, i) => (
        <Ring key={i} c={item.color ?? STEEL} rad={0.014} t={0.004} p={[0, 0.02, -0.12 + i * 0.012]} />
      ))}
      <Box c={STEEL} s={[0.17, 0.016, 0.016]} rad={0.004} p={[0, 0.02, 0.13]} />
    </group>
  )
}

export function MagSquare({ item }: M) {
  const c = item.color ?? RED
  return (
    <group rotation={[0, 0.7, 0]}>
      <Box c={c} s={[0.12, 0.022, 0.12]} rad={0.006} p={[0, 0.011, 0]} />
      <Box c={BLK} s={[0.06, 0.024, 0.06]} rad={0.004} p={[-0.02, 0.012, -0.02]} />
    </group>
  )
}

export function WeldClamp({ item }: M) {
  const c = item.color ?? STEEL
  return (
    <group rotation={[0, -0.4, 0]}>
      <Ring c={c} rad={0.05} t={0.009} arc={Math.PI * 1.3} p={[0, 0.01, 0.06]} r={[Math.PI / 2, 0, 0.5]} />
      <Box c={c} s={[0.02, 0.016, 0.16]} rad={0.006} p={[0, 0.01, -0.06]} />
      <Cyl c="#c79a3a" rt={0.008} h={0.04} p={[0, 0.01, -0.15]} r={[Math.PI / 2, 0, 0]} />
    </group>
  )
}

export function Gloves({ item }: M) {
  const c = item.color ?? '#c8a374'
  return (
    <group rotation={[0, 0.5, 0]}>
      {[0, 0.06].map((x, i) => (
        <group key={i} position={[x, 0.012 * (i + 1), x * 0.5]}>
          <Box c={c} s={[0.1, 0.022, 0.14]} rad={0.01} p={[0, 0, 0]} />
          <Box c={c} s={[0.1, 0.02, 0.12]} rad={0.01} p={[0, 0, -0.12]} />
          {[-0.03, -0.01, 0.01, 0.03].map((f) => (
            <Box key={f} c={c} s={[0.018, 0.018, 0.07]} rad={0.008} p={[f, 0, 0.1]} />
          ))}
        </group>
      ))}
    </group>
  )
}

export function SafetyGlasses({ item }: M) {
  const c = item.color ?? '#f0c419'
  return (
    <group rotation={[0, -0.3, 0]}>
      <Box c="#cfe6f5" s={[0.15, 0.045, 0.01]} rad={0.012} p={[0, 0.025, 0]} />
      <Box c={c} s={[0.155, 0.01, 0.012]} rad={0.004} p={[0, 0.05, 0]} />
      {[1, -1].map((s) => (
        <Box key={s} c={c} s={[0.008, 0.01, 0.13]} rad={0.003} p={[s * 0.075, 0.04, -0.065]} />
      ))}
    </group>
  )
}

// ---------------------------------------------------------------- welding

export function WeldHelmet({ item }: M) {
  const c = item.color ?? '#2a2d33'
  return (
    <group rotation={[-0.35, 0, 0]} position={[0, 0.1, 0]}>
      <Ball c={c} rad={0.13} scale={[0.95, 1.15, 0.95]} />
      <Box c="#1a1c20" s={[0.11, 0.06, 0.02]} rad={0.008} p={[0, 0.02, 0.122]} />
      <Box c="#3b6b4b" s={[0.09, 0.045, 0.02]} rad={0.006} p={[0, 0.02, 0.128]} />
      <Ring c={STEEL} rad={0.12} t={0.01} arc={Math.PI} p={[0, 0.04, -0.02]} r={[0, Math.PI / 2, 0]} />
    </group>
  )
}

function Cylinder({ p, h, r, c, cap = '#8d929b' }: { p: [number, number, number]; h: number; r: number; c: string; cap?: string }) {
  return (
    <group position={p}>
      <Cyl c={c} rt={r} h={h - r} p={[0, (h - r) / 2, 0]} seg={18} />
      <Ball c={c} rad={r} p={[0, h - r, 0]} scale={[1, 0.6, 1]} seg={18} />
      <Cyl c={cap} rt={r * 0.35} h={0.08} p={[0, h - r * 0.5 + 0.04, 0]} />
      <Cyl c={CHR} rt={0.02} h={0.06} p={[0.04, h - r * 0.4 + 0.06, 0]} r={[0, 0, Math.PI / 2]} />
    </group>
  )
}

/** MIG welder on its cart with a shielding gas bottle. */
export function MigWelder({ item }: M) {
  const c = item.color ?? '#1f5fb0'
  return (
    <group>
      <Box c={BLK} s={[0.42, 0.05, 0.8]} rad={0.015} p={[0, 0.14, 0]} />
      {[0.32, -0.32].map((z) =>
        [1, -1].map((s) => <Cyl key={`${z}${s}`} c={BLK} rt={z > 0 ? 0.06 : 0.12} h={0.05} p={[s * 0.23, z > 0 ? 0.06 : 0.12, z]} r={[0, 0, Math.PI / 2]} />),
      )}
      <Box c={c} s={[0.34, 0.42, 0.56]} rad={0.03} p={[0, 0.38, 0.1]} />
      <Box c="#e9e6dc" s={[0.005, 0.16, 0.22]} rad={0.004} p={[0.172, 0.45, 0.2]} />
      <Cyl c={BLK} rt={0.03} h={0.03} p={[0.175, 0.4, 0.3]} r={[0, 0, Math.PI / 2]} />
      <Box c={BLK} s={[0.36, 0.03, 0.04]} rad={0.01} p={[0, 0.62, -0.18]} />
      <Cylinder p={[0, 0.16, -0.3]} h={1.05} r={0.1} c="#5c7a4a" />
      {/* gun lead coiled on the side */}
      <Ring c={BLK} rad={0.12} t={0.012} p={[-0.18, 0.42, 0.1]} r={[0, Math.PI / 2, 0]} />
      <Box c={BLK} s={[0.04, 0.04, 0.2]} rad={0.015} p={[-0.2, 0.58, 0.18]} r={[0.6, 0, 0]} />
    </group>
  )
}

/** TIG welder with foot pedal and argon bottle. */
export function TigWelder({ item }: M) {
  const c = item.color ?? '#d33a2c'
  return (
    <group>
      <Box c={BLK} s={[0.46, 0.05, 0.72]} rad={0.015} p={[0, 0.14, 0]} />
      {[0.28, -0.28].map((z) =>
        [1, -1].map((s) => <Cyl key={`${z}${s}`} c={BLK} rt={0.07} h={0.05} p={[s * 0.25, 0.07, z]} r={[0, 0, Math.PI / 2]} />),
      )}
      <Box c={c} s={[0.3, 0.36, 0.52]} rad={0.04} p={[0, 0.35, 0.08]} />
      <Box c={BLK} s={[0.3, 0.06, 0.04]} rad={0.015} p={[0, 0.56, 0.08]} />
      <Box c="#cfe0ea" s={[0.005, 0.1, 0.14]} rad={0.004} p={[0.152, 0.42, 0.2]} />
      {[0.05, 0.12].map((z) => (
        <Cyl key={z} c={BLK} rt={0.02} h={0.02} p={[0.155, 0.3, z]} r={[0, 0, Math.PI / 2]} />
      ))}
      <Cylinder p={[0, 0.16, -0.25]} h={1.25} r={0.11} c="#4d6c8c" />
      <Box c={BLK} s={[0.18, 0.06, 0.28]} rad={0.02} p={[0.05, 0.03, 0.5]} r={[-0.15, 0, 0]} />
      <Ring c={BLK} rad={0.1} t={0.01} p={[-0.17, 0.35, 0.1]} r={[0, Math.PI / 2, 0]} />
    </group>
  )
}

/** Plasma cutter on a small cart. */
export function PlasmaCutter({ item }: M) {
  const c = item.color ?? '#e8a21c'
  return (
    <group>
      <Box c={BLK} s={[0.38, 0.04, 0.55]} rad={0.015} p={[0, 0.6, 0]} />
      <Box c={BLK} s={[0.38, 0.04, 0.55]} rad={0.015} p={[0, 0.15, 0]} />
      {[1, -1].flatMap((s) => [0.24, -0.24].map((z) => <Box key={`${s}${z}`} c={BLK} s={[0.03, 0.6, 0.03]} rad={0.01} p={[s * 0.17, 0.38, z]} />))}
      {[0.24, -0.24].flatMap((z) => [1, -1].map((s) => <Cyl key={`${z}${s}`} c={BLK} rt={0.05} h={0.04} p={[s * 0.17, 0.05, z]} r={[0, 0, Math.PI / 2]} />))}
      <Box c={c} s={[0.26, 0.3, 0.46]} rad={0.035} p={[0, 0.77, 0]} />
      <Box c={BLK} s={[0.27, 0.05, 0.47]} rad={0.015} p={[0, 0.94, 0]} />
      <Box c="#1c1e22" s={[0.005, 0.1, 0.16]} rad={0.004} p={[0.132, 0.8, 0.1]} />
      <Ring c={BLK} rad={0.1} t={0.01} p={[0, 0.36, 0.05]} r={[Math.PI / 2, 0, 0]} />
      <Box c={BLK} s={[0.035, 0.035, 0.18]} rad={0.012} p={[0, 0.98, 0.1]} r={[0.4, 0, 0]} />
    </group>
  )
}

/** Oxy-acetylene torch set: two bottles, regulators, twin hose, torch. */
export function OxyCart({ item }: M) {
  const c = item.color ?? '#c8202e'
  return (
    <group>
      <Box c={c} s={[0.55, 0.04, 0.35]} rad={0.015} p={[0, 0.06, 0]} />
      <Box c={c} s={[0.05, 1.2, 0.05]} rad={0.015} p={[0, 0.65, -0.16]} />
      <Box c={c} s={[0.5, 0.04, 0.05]} rad={0.015} p={[0, 1.0, -0.16]} />
      {[1, -1].map((s) => (
        <Cyl key={s} c={BLK} rt={0.11} h={0.06} p={[s * 0.3, 0.11, -0.12]} r={[0, 0, Math.PI / 2]} />
      ))}
      {/* oxygen (green) + acetylene (maroon) */}
      <Cylinder p={[-0.14, 0.08, 0.02]} h={1.25} r={0.11} c="#3e8a4a" />
      <Cylinder p={[0.15, 0.08, 0.02]} h={1.0} r={0.13} c="#7a2a2a" />
      {[
        [-0.14, 1.36],
        [0.15, 1.12],
      ].map(([x, y]) => (
        <group key={x} position={[x, y, 0.05]}>
          <Cyl c={CHR} rt={0.035} h={0.03} p={[0.05, 0, 0.02]} r={[Math.PI / 2, 0, 0]} />
          <Cyl c={CHR} rt={0.035} h={0.03} p={[-0.05, 0, 0.02]} r={[Math.PI / 2, 0, 0]} />
        </group>
      ))}
      <Ring c="#2d6b34" rad={0.16} t={0.01} p={[0.0, 0.75, 0.16]} r={[0, 0, 0]} />
      <Ring c="#a52a2a" rad={0.15} t={0.01} p={[0.0, 0.75, 0.17]} r={[0, 0, 0.3]} />
      <Box c={CHR} s={[0.03, 0.03, 0.3]} rad={0.012} p={[0.24, 0.95, 0.12]} r={[0.9, 0, 0]} />
    </group>
  )
}

// ---------------------------------------------------------------- electronics

export function SolderingIron({ item }: M) {
  const c = item.color ?? '#2a5fb0'
  return (
    <group>
      <Box c={c} s={[0.16, 0.1, 0.16]} rad={0.02} p={[0, 0.05, 0]} />
      <Box c="#1c2a38" s={[0.07, 0.035, 0.005]} rad={0.004} p={[0, 0.06, 0.081]} />
      <Cyl c={STEEL} rt={0.025} rb={0.035} h={0.04} p={[0.13, 0.02, 0]} />
      <Ring c={STEEL} rad={0.022} t={0.004} p={[0.13, 0.09, 0]} r={[Math.PI / 2, 0, 0]} />
      <Cyl c={BLK} rt={0.011} h={0.14} p={[0.13, 0.12, 0.03]} r={[-0.4, 0, 0]} />
      <Cyl c={STEEL} rt={0.003} h={0.06} p={[0.13, 0.04, -0.01]} r={[-0.4, 0, 0]} />
    </group>
  )
}

export function Multimeter({ item }: M) {
  const c = item.color ?? YEL
  return (
    <group rotation={[-0.15, 0, 0]}>
      <Box c={c} s={[0.09, 0.045, 0.18]} rad={0.015} p={[0, 0.025, 0]} />
      <Box c="#b7d7b0" s={[0.06, 0.006, 0.04]} rad={0.004} p={[0, 0.048, 0.05]} />
      <Cyl c={BLK} rt={0.022} h={0.01} p={[0, 0.05, -0.01]} />
      <Rod a={[-0.03, 0.03, -0.09]} b={[-0.06, 0.005, -0.2]} r={0.003} c="#c8202e" />
      <Rod a={[0.0, 0.03, -0.09]} b={[0.04, 0.005, -0.21]} r={0.003} c={BLK} />
    </group>
  )
}

// ---------------------------------------------------------------- composites

export function ResinJug({ item }: M) {
  const c = item.color ?? '#e9e4d6'
  return (
    <group>
      <Lathe c={c} pts={[[0, 0], [0.11, 0], [0.12, 0.02], [0.12, 0.24], [0.08, 0.3], [0.035, 0.31], [0.035, 0.34], [0, 0.34]]} seg={16} />
      <Box c="#1f5fb0" s={[0.18, 0.1, 0.005]} rad={0.003} p={[0, 0.14, 0.12]} />
      <Box c={c} s={[0.03, 0.08, 0.09]} rad={0.012} p={[0.09, 0.26, 0]} />
    </group>
  )
}

export function Bucket({ item }: M) {
  const c = item.color ?? ORG
  return (
    <group>
      <Lathe c={c} pts={[[0, 0.01], [0.13, 0], [0.15, 0.36], [0.152, 0.38], [0.14, 0.38], [0.125, 0.05], [0, 0.05]]} seg={20} />
      {[0.14, 0.24, 0.33].map((y) => (
        <Cyl key={y} c={c} rt={0.15 + (y - 0.14) * 0.05} h={0.012} p={[0, y, 0]} seg={20} />
      ))}
      <Ring c="#8d929b" rad={0.15} t={0.004} arc={Math.PI} p={[0, 0.38, 0]} r={[0, 0.4, 0]} />
    </group>
  )
}

export function MixingCups({ item }: M) {
  return (
    <group>
      {[
        [0, 0],
        [0.07, 0.03],
        [-0.05, 0.06],
      ].map(([x, z], i) => (
        <Cyl key={i} c={item.color ?? '#f4f1ea'} rt={0.04} rb={0.032} h={0.1} p={[x, 0.05, z]} seg={12} />
      ))}
      <Box c="#b98a52" s={[0.012, 0.15, 0.004]} rad={0.002} p={[0, 0.1, 0]} r={[0, 0, 0.3]} />
    </group>
  )
}

export function Shears({ item }: M) {
  const c = item.color ?? ORG
  return (
    <group rotation={[0, 0.6, 0]}>
      {[1, -1].map((s) => (
        <group key={s}>
          <Ring c={c} rad={0.025} t={0.007} p={[s * 0.022, 0.008, -0.09]} r={[Math.PI / 2, 0, 0]} />
          <Box c={STEEL} s={[0.014, 0.005, 0.15]} rad={0.002} p={[s * 0.006, 0.008, 0.03]} r={[0, s * -0.06, 0]} />
        </group>
      ))}
    </group>
  )
}

export function Roller({ item }: M) {
  const c = item.color ?? '#9aa0a8'
  return (
    <group rotation={[0, -0.4, 0]}>
      <Cyl c={c} rt={0.016} h={0.1} p={[0, 0.016, 0.1]} r={[0, 0, Math.PI / 2]} />
      {Array.from({ length: 5 }, (_, i) => (
        <Cyl key={i} c={STEEL} rt={0.018} h={0.005} p={[-0.04 + i * 0.02, 0.016, 0.1]} r={[0, 0, Math.PI / 2]} />
      ))}
      <Rod a={[0, 0.02, 0.09]} b={[0, 0.03, -0.06]} r={0.004} c={STEEL} />
      <Cyl c="#c8202e" rt={0.013} h={0.1} p={[0, 0.03, -0.11]} r={[Math.PI / 2, 0, 0]} />
    </group>
  )
}

export function CarbonRoll({ item }: M) {
  return (
    <group rotation={[0, 0.2, 0]}>
      <Cyl c={item.color ?? '#2a2c31'} rt={0.07} h={0.6} p={[0, 0.07, 0]} r={[0, 0, Math.PI / 2]} seg={18} />
      <Cyl c="#c9b98c" rt={0.03} h={0.62} p={[0, 0.07, 0]} r={[0, 0, Math.PI / 2]} />
      <Box c="#2a2c31" s={[0.58, 0.004, 0.3]} rad={0.001} p={[0, 0.003, 0.2]} />
    </group>
  )
}

// Landscape / construction tools live in construction.tsx; pegboard hand tools in pegtools.tsx.

// ---------------------------------------------------------------- photo / video

export function CineCamera({ item }: M) {
  // FX6-style box body with top handle + side LCD
  const c = item.color ?? '#2a2c31'
  return (
    <group>
      <Box c={c} s={[0.11, 0.12, 0.16]} rad={0.012} p={[0, 0.06, 0]} />
      <Box c="#3a3d44" s={[0.1, 0.025, 0.12]} rad={0.008} p={[0, 0.135, -0.01]} />
      <Box c={c} s={[0.03, 0.03, 0.18]} rad={0.012} p={[0, 0.175, 0.0]} />
      <Box c={c} s={[0.025, 0.04, 0.02]} rad={0.008} p={[0, 0.15, 0.07]} />
      <Box c={c} s={[0.025, 0.04, 0.02]} rad={0.008} p={[0, 0.15, -0.07]} />
      <Box c="#1a1c20" s={[0.08, 0.06, 0.01]} rad={0.006} p={[0.055, 0.2, 0.06]} r={[0, -0.5, 0]} />
      <Cyl c="#1a1c20" rt={0.04} h={0.13} p={[0, 0.06, 0.145]} r={[Math.PI / 2, 0, 0]} seg={18} />
      <Cyl c="#c8202e" rt={0.041} h={0.004} p={[0, 0.06, 0.18]} r={[Math.PI / 2, 0, 0]} seg={18} />
      <Cyl c="#22303f" rt={0.034} h={0.004} p={[0, 0.06, 0.212]} r={[Math.PI / 2, 0, 0]} />
      <Box c={BLK} s={[0.04, 0.09, 0.05]} rad={0.015} p={[0.075, 0.05, 0.05]} />
    </group>
  )
}

export function Camera({ item }: M) {
  // compact full-frame mirrorless (A7 / FX3 class)
  const c = item.color ?? '#2a2c31'
  return (
    <group>
      <Box c={c} s={[0.13, 0.08, 0.05]} rad={0.012} p={[0, 0.04, 0]} />
      <Box c={c} s={[0.035, 0.088, 0.065]} rad={0.012} p={[0.05, 0.044, 0.006]} />
      <Box c={c} s={[0.05, 0.03, 0.045]} rad={0.01} p={[-0.01, 0.09, -0.002]} />
      <Box c="#1a1c20" s={[0.075, 0.05, 0.005]} rad={0.004} p={[-0.012, 0.04, -0.026]} />
      <Cyl c="#1a1c20" rt={0.033} h={0.09} p={[-0.012, 0.04, 0.07]} r={[Math.PI / 2, 0, 0]} seg={18} />
      <Cyl c="#3a3d44" rt={0.034} h={0.012} p={[-0.012, 0.04, 0.05]} r={[Math.PI / 2, 0, 0]} seg={18} />
      <Cyl c="#22303f" rt={0.027} h={0.004} p={[-0.012, 0.04, 0.116]} r={[Math.PI / 2, 0, 0]} />
      <Cyl c="#c8202e" rt={0.005} h={0.006} p={[0.045, 0.092, 0.0]} />
    </group>
  )
}

export function Lens({ item }: M) {
  const c = item.color ?? '#1f2125'
  return (
    <group>
      <Cyl c={c} rt={0.038} h={0.13} p={[0, 0.065, 0]} seg={18} />
      <Cyl c="#3a3d44" rt={0.04} h={0.035} p={[0, 0.07, 0]} seg={18} />
      <Cyl c="#d9dce1" rt={0.039} h={0.004} p={[0, 0.115, 0]} seg={18} />
      <Cyl c="#22303f" rt={0.03} h={0.004} p={[0, 0.131, 0]} />
    </group>
  )
}

export function Gimbal({ item }: M) {
  const c = item.color ?? '#2a2c31'
  return (
    <group>
      <Box c={c} s={[0.06, 0.03, 0.12]} rad={0.01} p={[0, 0.015, 0]} />
      <Cyl c={c} rt={0.018} h={0.2} p={[0, 0.13, 0]} />
      <Box c={c} s={[0.02, 0.12, 0.02]} rad={0.006} p={[0.05, 0.28, 0]} />
      <Box c={c} s={[0.12, 0.02, 0.02]} rad={0.006} p={[0, 0.34, 0]} />
      <Box c="#3a3d44" s={[0.08, 0.02, 0.1]} rad={0.006} p={[0, 0.36, 0.02]} />
    </group>
  )
}

export function Drone({ item }: M) {
  const c = item.color ?? '#7d828c'
  return (
    <group>
      <Box c={c} s={[0.09, 0.06, 0.2]} rad={0.025} p={[0, 0.05, 0]} />
      {[
        [1, 1],
        [-1, 1],
        [1, -1],
        [-1, -1],
      ].map(([sx, sz]) => (
        <group key={`${sx}${sz}`}>
          <Box c={c} s={[0.13, 0.018, 0.02]} rad={0.006} p={[sx * 0.09, 0.06, sz * 0.06]} r={[0, sx * sz * 0.5, 0]} />
          <Cyl c="#3a3d44" rt={0.015} h={0.025} p={[sx * 0.15, 0.065, sz * 0.1]} />
          <Box c="#3a3d44" s={[0.12, 0.004, 0.015]} rad={0.002} p={[sx * 0.15, 0.08, sz * 0.1]} r={[0, sx * 0.7, 0]} />
          <Box c={BLK} s={[0.01, 0.04, 0.01]} rad={0.003} p={[sx * 0.15, 0.02, sz * 0.1]} />
        </group>
      ))}
      <Ball c="#1a1c20" rad={0.022} p={[0, 0.02, 0.1]} />
    </group>
  )
}

export function VideoLight({ item }: M) {
  const c = item.color ?? '#2a2c31'
  return (
    <group>
      <Box c={c} s={[0.32, 0.04, 0.2]} rad={0.012} p={[0, 0.02, 0]} />
      <Box c="#f8f4e4" s={[0.29, 0.005, 0.17]} rad={0.004} p={[0, 0.042, 0]} />
    </group>
  )
}

export function PelicanCase({ item }: M) {
  const c = item.color ?? '#2a2c31'
  const s = item.label === 'large' ? [0.62, 0.25, 0.45] : item.label === 'small' ? [0.3, 0.12, 0.24] : [0.46, 0.18, 0.36]
  return (
    <group>
      <Box c={c} s={s as [number, number, number]} rad={0.03} p={[0, s[1] / 2, 0]} />
      <Box c="#3a3d44" s={[s[0] + 0.004, 0.02, s[2] + 0.004]} rad={0.008} p={[0, s[1] * 0.62, 0]} />
      {[1, -1].map((k) => (
        <Box key={k} c={YEL} s={[0.04, 0.04, 0.02]} rad={0.006} p={[k * s[0] * 0.28, s[1] * 0.62, s[2] / 2 + 0.005]} />
      ))}
      <Box c={BLK} s={[0.12, 0.025, 0.03]} rad={0.012} p={[0, s[1] * 0.62, s[2] / 2 + 0.02]} />
    </group>
  )
}

export function Backpack({ item }: M) {
  const c = item.color ?? '#2f3a4a'
  return (
    <group>
      <Box c={c} s={[0.32, 0.48, 0.2]} rad={0.07} p={[0, 0.24, 0]} />
      <Box c={c} s={[0.26, 0.2, 0.06]} rad={0.04} p={[0, 0.16, 0.12]} />
      <Box c="#1a1c20" s={[0.03, 0.4, 0.03]} rad={0.012} p={[0.09, 0.26, -0.11]} />
      <Box c="#1a1c20" s={[0.03, 0.4, 0.03]} rad={0.012} p={[-0.09, 0.26, -0.11]} />
      <Box c="#1a1c20" s={[0.14, 0.03, 0.04]} rad={0.012} p={[0, 0.5, 0]} />
    </group>
  )
}

export function Tripod({ item }: M) {
  // folded tripod lying on its side
  const c = item.color ?? '#2a2c31'
  return (
    <group rotation={[0, 0, Math.PI / 2]} position={[0, 0.05, 0]}>
      <group rotation={[Math.PI / 2, 0, 0]}>
        {[0, 1, 2].map((i) => {
          const a = (i / 3) * Math.PI * 2
          return <Cyl key={i} c={c} rt={0.013} h={0.7} p={[Math.cos(a) * 0.025, 0.05, Math.sin(a) * 0.025]} />
        })}
        <Cyl c="#3a3d44" rt={0.04} h={0.08} p={[0, 0.42, 0]} />
      </group>
    </group>
  )
}
