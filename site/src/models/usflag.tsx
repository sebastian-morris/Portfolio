// Huge US flag hung vertically on a wall. Drawn to the official proportions
// (Executive Order 10834: hoist 1, fly 1.9, union 7/13 × 0.76, 50 stars in
// 9 staggered rows). Hung vertically per the Flag Code: stripes run up and
// down and the union is uppermost, on the observer's left.
import { useMemo } from 'react'
import * as THREE from 'three'
import type { PlacedBase, WallItem } from '../types'
import { WALL_INSET } from '../layout'
import { useMat } from './toon'
import { Box, Ball } from './prims'
import { XCyl } from './trace'

type M = { item: PlacedBase }

export const US_FLAG_W = 3.6 // hoist (across, when hung vertically)
export const US_FLAG_H = US_FLAG_W * 1.9 // fly (top to bottom)

const RED = '#b22234'
const BLUE = '#3c3b6e'

let tex: THREE.CanvasTexture | null = null
function flagTexture() {
  if (tex) return tex
  const W = 1024 // hoist
  const H = Math.round(W * 1.9) // fly
  const cv = document.createElement('canvas')
  cv.width = W
  cv.height = H
  const g = cv.getContext('2d')!
  // vertical display = the horizontal flag transposed: stripes become columns,
  // the union stays in the top-left corner
  const stripe = W / 13
  for (let i = 0; i < 13; i++) {
    g.fillStyle = i % 2 ? '#ffffff' : RED
    g.fillRect(Math.floor(i * stripe), 0, Math.ceil(stripe) + 1, H)
  }
  const uw = stripe * 7 // union across the hoist (7 stripes)
  const uh = W * 0.76 // union down the fly
  g.fillStyle = BLUE
  g.fillRect(0, 0, uw, uh)
  const K = W * 0.0616 // star diameter
  const star = (cx: number, cy: number) => {
    g.beginPath()
    for (let k = 0; k < 10; k++) {
      const r = k % 2 ? K * 0.191 : K / 2
      const a = -Math.PI / 2 + (k * Math.PI) / 5
      g.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a))
    }
    g.closePath()
    g.fill()
  }
  g.fillStyle = '#ffffff'
  for (let i = 0; i < 9; i++) for (let j = 0; j < 11; j++) if ((i + j) % 2 === 0) star(W * 0.054 * (i + 1), W * 0.063 * (j + 1))
  tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

/** Cloth hanging from its top edge: vertical folds that deepen toward the bottom. */
function clothGeometry() {
  const g = new THREE.PlaneGeometry(US_FLAG_W, US_FLAG_H, 48, 40)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    const drop = (US_FLAG_H / 2 - y) / US_FLAG_H // 0 at the pole, 1 at the bottom
    const fold = Math.sin((x / US_FLAG_W) * Math.PI * 7 + 0.6) * (0.004 + 0.09 * drop) + Math.sin((x / US_FLAG_W) * Math.PI * 2.3) * 0.03 * drop
    p.setZ(i, 0.09 + fold)
  }
  g.computeVertexNormals()
  return g
}
let cloth: THREE.PlaneGeometry | null = null

export function USFlag({ item }: M) {
  const m = useMat()
  const map = useMemo(flagTexture, [])
  const geom = (cloth ??= clothGeometry())
  // the wall face is `inset` behind this item's plane: brackets reach back to it
  const inset = (item as WallItem).inset ?? WALL_INSET
  const top = US_FLAG_H / 2 + 0.05
  const half = US_FLAG_W / 2 + 0.18
  return (
    <group>
      <mesh geometry={geom} material={m('#ffffff', map)} />
      {/* pole across the top on two outrigger brackets back to the wall (clears the crane runway), ball finials */}
      <XCyl x0={-half} x1={half} r0={0.03} y={top} z={0.1} c="#d9b35a" seg={14} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Ball c="#e2bf5f" rad={0.07} p={[s * (half + 0.06), top, 0.1]} seg={14} />
          <Box c="#2a2c31" s={[0.05, 0.05, inset + 0.12]} rad={0.01} p={[s * (US_FLAG_W / 2 + 0.06), top, (0.12 - inset) / 2]} />
          <Box c="#2a2c31" s={[0.14, 0.18, 0.012]} rad={0.004} p={[s * (US_FLAG_W / 2 + 0.06), top, -inset + 0.006]} />
        </group>
      ))}
      {/* header band with grommets where the cloth meets the pole */}
      <Box c="#efeae0" s={[US_FLAG_W, 0.09, 0.03]} rad={0.006} p={[0, US_FLAG_H / 2 - 0.045, 0.09]} />
    </group>
  )
}
