import { useMemo } from 'react'
import { Text } from '@react-three/drei'
import { Merged } from './Merged'
import { useStore } from '../store'
import { toon, flat } from '../models/toon'
import { Box, Cyl, Ring, PALETTE as P } from '../models/prims'
import { FONT_BOLD } from '../fonts'
import { COLUMN_SIZE, WALL_THICKNESS, columnsAlong } from '../layout'
import type { Layout, WallId } from '../types'
import {
  BRICK_TILE,
  METAL_TILE,
  brickTexture,
  concreteTexture,
  metalTexture,
  repeatFor,
  slatTexture,
} from './textures'

/** Crane runway height for a given building height. */
export const runwayY = (H: number) => H - 2.6

let texCache: ReturnType<typeof makeTextures> | null = null
function makeTextures() {
  return { brick: brickTexture(), metal: metalTexture('blue'), metalGrey: metalTexture('grey'), slat: slatTexture(), concrete: concreteTexture() }
}
function textures() {
  return (texCache ??= makeTextures())
}

/** How tall the brick band is on each wall (rest is corrugated metal). */
const BRICK_HEIGHT: Record<WallId, number | 'full'> = { N: 'full', E: 3.6, S: 3.6, W: 1.2 }

interface WallSpec {
  id: WallId
  length: number
  /** centre of the inner face */
  cx: number
  cz: number
  yaw: number
}

export function wallSpecs(L: Layout): WallSpec[] {
  const b = L.building
  const w = b.x1 - b.x0
  const d = b.z1 - b.z0
  return [
    { id: 'N', length: w, cx: (b.x0 + b.x1) / 2, cz: b.z0, yaw: 0 },
    { id: 'S', length: w, cx: (b.x0 + b.x1) / 2, cz: b.z1, yaw: Math.PI },
    { id: 'W', length: d, cx: b.x0, cz: (b.z0 + b.z1) / 2, yaw: Math.PI / 2 },
    { id: 'E', length: d, cx: b.x1, cz: (b.z0 + b.z1) / 2, yaw: -Math.PI / 2 },
  ]
}

function WallFace({ spec, height }: { spec: WallSpec; height: number }) {
  const t = textures()
  const bh = BRICK_HEIGHT[spec.id] === 'full' ? height : (BRICK_HEIGHT[spec.id] as number)
  const mh = height - bh
  const brick = useMemo(() => repeatFor(t.brick, spec.length, bh, BRICK_TILE), [t, spec.length, bh])
  const metal = useMemo(
    () => (mh > 0 ? repeatFor(spec.id === 'W' ? t.metalGrey : t.metal, spec.length, mh, METAL_TILE) : null),
    [t, spec.length, mh, spec.id],
  )
  return (
    <group position={[spec.cx, 0, spec.cz]} rotation={[0, spec.yaw, 0]}>
      {/* solid wall body behind the face (visible from the top-down editor) */}
      <mesh position={[0, height / 2, -WALL_THICKNESS / 2 - 0.01]} material={toon('#5d4a44')}>
        <boxGeometry args={[spec.length + WALL_THICKNESS * 2, height, WALL_THICKNESS]} />
      </mesh>
      <mesh position={[0, bh / 2, 0]} material={toon('#ffffff', false, brick)}>
        <planeGeometry args={[spec.length, bh]} />
      </mesh>
      {metal && (
        <mesh position={[0, bh + mh / 2, 0]} material={toon('#ffffff', false, metal)}>
          <planeGeometry args={[spec.length, mh]} />
        </mesh>
      )}
      {/* steel cap where brick meets metal */}
      {mh > 0 && <Box c={P.steelDark} s={[spec.length, 0.18, 0.14]} rad={0.04} p={[0, bh, 0.05]} />}
      {/* skirting */}
      <Box c="#4a3a35" s={[spec.length, 0.2, 0.08]} rad={0.03} p={[0, 0.1, 0.03]} />
    </group>
  )
}

function Columns({ L }: { L: Layout }) {
  const b = L.building
  const H = b.height
  const cols: [number, number][] = []
  const half = COLUMN_SIZE / 2
  for (const z of columnsAlong(L, 'W')) {
    cols.push([b.x0 + half, z])
    cols.push([b.x1 - half, z])
  }
  for (const x of columnsAlong(L, 'N').slice(1, -1)) {
    cols.push([x, b.z0 + half])
    cols.push([x, b.z1 - half])
  }
  return (
    <>
      {cols.map(([x, z]) => (
        <group key={`${x.toFixed(2)},${z.toFixed(2)}`} position={[x, 0, z]}>
          <Box c={P.steel} s={[COLUMN_SIZE, H, COLUMN_SIZE]} rad={0.05} p={[0, H / 2, 0]} />
          <Box c={P.steelDark} s={[0.6, 0.15, 0.6]} rad={0.04} p={[0, 0.075, 0]} />
          <Box c={P.yellow} s={[0.46, 1.0, 0.46]} rad={0.05} p={[0, 0.65, 0]} />
          {[0.3, 0.7, 1.1].map((y) => (
            <Box key={y} c={P.black} s={[0.47, 0.12, 0.47]} rad={0.02} p={[0, y - 0.1, 0]} />
          ))}
        </group>
      ))}
    </>
  )
}

function RollingDoors({ L }: { L: Layout }) {
  const b = L.building
  const t = textures()
  const depth = b.z1 - b.z0
  const W = 5.4
  const H = 6.2
  const slat = useMemo(() => repeatFor(t.slat, W, H, [1, 1]), [t])
  const doors = (L.doors ?? [0.25, 0.75]).map((t) => b.z0 + depth * t)
  return (
    <>
      {doors.map((z, i) => (
        <group key={i} position={[b.x0, 0, z]} rotation={[0, Math.PI / 2, 0]}>
          <mesh position={[0, H / 2, 0.05]} material={toon('#ffffff', false, slat)}>
            <planeGeometry args={[W, H]} />
          </mesh>
          <Box c={P.black} s={[W, 0.12, 0.12]} rad={0.04} p={[0, 0.06, 0.08]} />
          {/* frame */}
          <Box c={P.steelDark} s={[0.3, H + 0.3, 0.24]} rad={0.05} p={[-W / 2 - 0.15, (H + 0.3) / 2, 0.1]} />
          <Box c={P.steelDark} s={[0.3, H + 0.3, 0.24]} rad={0.05} p={[W / 2 + 0.15, (H + 0.3) / 2, 0.1]} />
          {/* roll housing */}
          <Box c={P.steelLight} s={[W + 0.6, 0.8, 0.7]} rad={0.25} p={[0, H + 0.55, 0.3]} />
          {/* handle + lock */}
          <Box c={P.black} s={[0.5, 0.06, 0.06]} rad={0.02} p={[0, 1.0, 0.1]} />
          {/* hazard bollards */}
          {[-W / 2 - 0.6, W / 2 + 0.6].map((x) => (
            <group key={x} position={[x, 0, 0.7]}>
              <Cyl c={P.yellow} rt={0.14} h={1.1} p={[0, 0.55, 0]} />
              <Cyl c={P.black} rt={0.145} h={0.12} p={[0, 0.7, 0]} />
              <Cyl c={P.black} rt={0.145} h={0.12} p={[0, 0.92, 0]} />
            </group>
          ))}
        </group>
      ))}
    </>
  )
}

function Ceiling({ L }: { L: Layout }) {
  const b = L.building
  const w = b.x1 - b.x0
  const d = b.z1 - b.z0
  const H = b.height
  const cell = 4
  const xs = Array.from({ length: Math.floor(w / cell) + 1 }, (_, i) => b.x0 + i * cell)
  const zs = Array.from({ length: Math.floor(d / cell) + 1 }, (_, i) => b.z0 + i * cell)
  return (
    <group>
      {/* translucent panels: unlit, so they read as glowing daylight */}
      <mesh position={[(b.x0 + b.x1) / 2, H + 0.02, (b.z0 + b.z1) / 2]} rotation={[Math.PI / 2, 0, 0]} material={flat('#f2f7fc')}>
        <planeGeometry args={[w + 1, d + 1]} />
      </mesh>
      {/* alternate panel shades */}
      {xs.slice(0, -1).flatMap((x, i) =>
        zs.slice(0, -1).map((z, j) =>
          (i + j) % 2 ? null : (
            <mesh key={`${i},${j}`} position={[x + cell / 2, H + 0.01, z + cell / 2]} rotation={[Math.PI / 2, 0, 0]} material={flat('#e3edf7')}>
              <planeGeometry args={[cell, cell]} />
            </mesh>
          ),
        ),
      )}
      {xs.map((x) => (
        <Box key={`x${x}`} c={P.steelDark} s={[0.25, 0.45, d]} rad={0.05} p={[x, H - 0.2, (b.z0 + b.z1) / 2]} />
      ))}
      {zs.map((z) => (
        <Box key={`z${z}`} c={P.steel} s={[w, 0.3, 0.2]} rad={0.05} p={[(b.x0 + b.x1) / 2, H - 0.15, z]} />
      ))}
    </group>
  )
}

function Runways({ L }: { L: Layout }) {
  const b = L.building
  const RUNWAY_Y = runwayY(b.height)
  const d = b.z1 - b.z0
  return (
    <>
      {[b.x0 + 0.55, b.x1 - 0.55].map((x) => (
        <group key={x}>
          <Box c={P.steelDark} s={[0.45, 0.6, d]} rad={0.06} p={[x, RUNWAY_Y - 0.3, (b.z0 + b.z1) / 2]} />
          <Box c={P.greyLight} s={[0.12, 0.12, d]} rad={0.03} p={[x, RUNWAY_Y + 0.06, (b.z0 + b.z1) / 2]} />
        </group>
      ))}
    </>
  )
}

function BridgeCrane({ L, t }: { L: Layout; t: number }) {
  const b = L.building
  const RUNWAY_Y = runwayY(b.height)
  const z = b.z0 + (b.z1 - b.z0) * t
  const span = b.x1 - b.x0 - 1.1
  const cx = (b.x0 + b.x1) / 2
  const trolleyX = cx + span * 0.18 * (t < 0.5 ? -1 : 1)
  const hookY = RUNWAY_Y - 2.6
  const girderY = RUNWAY_Y + 0.75
  return (
    <group position={[0, 0, z]}>
      {[-0.75, 0.75].map((dz) => (
        <group key={dz}>
          <Box c={P.yellow} s={[span, 0.95, 0.45]} rad={0.08} p={[cx, girderY, dz]} />
          <Box c={P.yellowDark} s={[span, 0.1, 0.47]} rad={0.03} p={[cx, girderY - 0.48, dz]} />
          <Box c={P.greyLight} s={[span, 0.08, 0.12]} rad={0.02} p={[cx, girderY + 0.52, dz]} />
        </group>
      ))}
      {/* end trucks */}
      {[b.x0 + 0.55, b.x1 - 0.55].map((x) => (
        <group key={x}>
          <Box c={P.yellowDark} s={[0.7, 0.6, 2.8]} rad={0.12} p={[x, RUNWAY_Y + 0.35, 0]} />
          {[-1, 1].map((s) => (
            <Box key={s} c={P.black} s={[0.72, 0.6, 0.3]} rad={0.05} p={[x, RUNWAY_Y + 0.35, s * 1.25]} />
          ))}
        </group>
      ))}
      {/* trolley + hoist */}
      <group position={[trolleyX, girderY + 0.85, 0]}>
        <Box c={P.yellow} s={[1.8, 0.7, 2.1]} rad={0.15} />
        <Cyl c={P.greyDark} rt={0.32} h={1.3} r={[0, 0, Math.PI / 2]} p={[0, -0.05, 0]} />
        <Box c={P.red} s={[0.5, 0.4, 0.5]} rad={0.08} p={[0.75, 0.15, 0.5]} />
      </group>
      {/* cable */}
      <Cyl c={P.black} rt={0.03} h={girderY + 0.5 - hookY} p={[trolleyX - 0.12, (girderY + 0.5 + hookY) / 2, 0]} />
      <Cyl c={P.black} rt={0.03} h={girderY + 0.5 - hookY} p={[trolleyX + 0.12, (girderY + 0.5 + hookY) / 2, 0]} />
      {/* hook block */}
      <group position={[trolleyX, hookY, 0]}>
        <Box c={P.yellow} s={[0.5, 0.6, 0.3]} rad={0.1} />
        {[-0.1, 0.1].map((y) => (
          <Box key={y} c={P.black} s={[0.52, 0.08, 0.32]} rad={0.02} p={[0, y, 0]} />
        ))}
        <Ring c={P.greyDark} rad={0.2} t={0.06} arc={Math.PI * 1.5} p={[0.05, -0.55, 0]} r={[0, 0, Math.PI * 0.75]} />
      </group>
      {[-1, 1].map((s) => (
        <Text
          key={s}
          font={FONT_BOLD}
          fontSize={0.42}
          color={P.black}
          position={[cx, girderY, s * 0.98]}
          rotation={[0, s > 0 ? 0 : Math.PI, 0]}
          anchorX="center"
          anchorY="middle"
        >
          10 TON
        </Text>
      ))}
    </group>
  )
}

function FloorAndLines({ L }: { L: Layout }) {
  const b = L.building
  const d = L.dividers
  const t = textures()
  const w = b.x1 - b.x0
  const dep = b.z1 - b.z0
  const concrete = useMemo(() => repeatFor(t.concrete, w, dep, [8, 8]), [t, w, dep])
  const lineMat = toon(P.yellow)
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(b.x0 + b.x1) / 2, 0, (b.z0 + b.z1) / 2]} material={toon('#ffffff', false, concrete)}>
        <planeGeometry args={[w, dep]} />
      </mesh>
      <mesh position={[d.x, 0.006, (b.z0 + b.z1) / 2]} material={lineMat}>
        <boxGeometry args={[0.2, 0.01, dep]} />
      </mesh>
      <mesh position={[(b.x0 + d.x) / 2, 0.006, d.z]} material={lineMat}>
        <boxGeometry args={[d.x - b.x0, 0.01, 0.2]} />
      </mesh>
    </group>
  )
}

/** The building shell. `hideOverhead` drops cranes/ceiling for editor wall views. */
export function Warehouse({ hideOverhead = false }: { hideOverhead?: boolean }) {
  const L = useStore((s) => s.layout)
  const specs = wallSpecs(L)
  const key = JSON.stringify([L.building, L.dividers, L.cranes, L.doors, hideOverhead])
  return (
    <Merged bakeKey={key}>
      <FloorAndLines L={L} />
      {specs.map((s) => (
        <WallFace key={s.id} spec={s} height={L.building.height} />
      ))}
      <Columns L={L} />
      <RollingDoors L={L} />
      {!hideOverhead && (
        <>
          <Ceiling L={L} />
          <Runways L={L} />
          {L.cranes.map((t, i) => (
            <BridgeCrane key={i} L={L} t={t} />
          ))}
        </>
      )}
    </Merged>
  )
}

