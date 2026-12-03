import type { ThreeElements } from '@react-three/fiber'
import { geo, useMat } from './toon'

type V3 = [number, number, number]
type MeshProps = Omit<ThreeElements['mesh'], 'args'>

interface Base extends MeshProps {
  c: string
  p?: V3
  r?: V3
}

/** Rounded box. s = [w, h, d], rad = corner radius. */
export function Box({ c, s, rad = 0.04, p, r, ...rest }: Base & { s: V3; rad?: number }) {
  const m = useMat()
  return <mesh geometry={geo.rbox(s[0], s[1], s[2], rad)} material={m(c)} position={p} rotation={r} {...rest} />
}

/** Cylinder (Y-up). rt = top radius, rb = bottom radius. */
export function Cyl({
  c,
  rt,
  rb,
  h,
  seg = 20,
  p,
  r,
  ...rest
}: Base & { rt: number; rb?: number; h: number; seg?: number }) {
  const m = useMat()
  return <mesh geometry={geo.cyl(rt, rb ?? rt, h, seg)} material={m(c)} position={p} rotation={r} {...rest} />
}

export function Ball({ c, rad, seg = 18, p, r, ...rest }: Base & { rad: number; seg?: number }) {
  const m = useMat()
  return <mesh geometry={geo.sphere(rad, seg)} material={m(c)} position={p} rotation={r} {...rest} />
}

export function Ring({ c, rad, t, arc = Math.PI * 2, p, r, ...rest }: Base & { rad: number; t: number; arc?: number }) {
  const m = useMat()
  return <mesh geometry={geo.torus(rad, t, arc)} material={m(c)} position={p} rotation={r} {...rest} />
}

/** Capsule along Y. len = length of the straight section. */
export function Cap({ c, rad, len, p, r, ...rest }: Base & { rad: number; len: number }) {
  const m = useMat()
  return <mesh geometry={geo.capsule(rad, len)} material={m(c)} position={p} rotation={r} {...rest} />
}

export function Cone({ c, rad, h, seg = 16, p, r, ...rest }: Base & { rad: number; h: number; seg?: number }) {
  const m = useMat()
  return <mesh geometry={geo.cone(rad, h, seg)} material={m(c)} position={p} rotation={r} {...rest} />
}

/** Cartoon wheel lying in the YZ plane (axle along X). */
export function Wheel({ p, rad = 0.34, w = 0.24, tire = '#2b2b33', hub = '#c9ccd4' }: { p: V3; rad?: number; w?: number; tire?: string; hub?: string }) {
  return (
    <group position={p} rotation={[0, 0, Math.PI / 2]}>
      <Cyl c={tire} rt={rad} h={w} seg={22} />
      <Cyl c={hub} rt={rad * 0.55} h={w + 0.02} seg={16} />
      <Cyl c={tire} rt={rad * 0.18} h={w + 0.04} seg={10} />
    </group>
  )
}

export const PALETTE = {
  steel: '#3e5c7a',
  steelDark: '#2e455c',
  steelLight: '#5b7c9c',
  yellow: '#f3b92f',
  yellowDark: '#d99a17',
  red: '#d6453d',
  redDark: '#b33730',
  orange: '#ee7f2d',
  wood: '#c98b4e',
  woodDark: '#a86d37',
  woodLight: '#dea56a',
  rubber: '#2b2b33',
  chrome: '#c9ccd4',
  white: '#f4f1ea',
  cream: '#efe4cc',
  teal: '#2fa39a',
  tealDark: '#227d76',
  blue: '#3a7bd5',
  blueDark: '#2c5fa8',
  green: '#5aa83d',
  greenDark: '#44852d',
  purple: '#7d5bc9',
  pink: '#e46aa0',
  black: '#24242c',
  grey: '#8b8f98',
  greyDark: '#61656e',
  greyLight: '#b8bcc4',
  concrete: '#b9b4aa',
  screen: '#1f2a38',
  screenGlow: '#7fd3ff',
}
