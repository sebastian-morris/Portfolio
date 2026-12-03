import { Text, useTexture } from '@react-three/drei'
import { Select } from '@react-three/postprocessing'
import { Suspense, useMemo } from 'react'
import * as THREE from 'three'
import type { PlacedBase } from '../types'
import { FONT_BOLD, FONT_STENCIL } from '../fonts'
import { useStore } from '../store'
import { COLUMN_SIZE, WALL_INSET, columnsAlong, isWallItem, worldXZ } from '../layout'
import { Box, Cyl, Cap, Cone, Ring, PALETTE as P } from './prims'
import { geo, useMat } from './toon'
import { useRebake } from '../scene/Merged'
import { silhouetteGeometry } from './silhouette'

type M = { item: PlacedBase }

// ---------------- floor decor ----------------

export function Crate({ item }: M) {
  const c = item.color ?? P.wood
  return (
    <group>
      <Box c={c} s={[1, 1, 1]} rad={0.05} p={[0, 0.5, 0]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box c={P.woodDark} s={[1.02, 0.12, 0.12]} rad={0.03} p={[0, 0.5 + s * 0.44, 0.46]} />
          <Box c={P.woodDark} s={[1.02, 0.12, 0.12]} rad={0.03} p={[0, 0.5 + s * 0.44, -0.46]} />
          <Box c={P.woodDark} s={[0.12, 0.12, 1.02]} rad={0.03} p={[0.46, 0.5 + s * 0.44, 0]} />
          <Box c={P.woodDark} s={[0.12, 0.12, 1.02]} rad={0.03} p={[-0.46, 0.5 + s * 0.44, 0]} />
        </group>
      ))}
      <Box c={P.woodDark} s={[0.1, 1.15, 0.1]} rad={0.03} p={[0, 0.5, 0.51]} r={[0, 0, 0.78]} />
    </group>
  )
}

export function Barrel({ item }: M) {
  const c = item.color ?? P.blue
  return (
    <group>
      <Cyl c={c} rt={0.3} h={0.9} p={[0, 0.45, 0]} seg={20} />
      {[0.15, 0.45, 0.75].map((y) => (
        <Cyl key={y} c={P.blueDark} rt={0.31} h={0.05} p={[0, y, 0]} seg={20} />
      ))}
      <Cyl c={P.greyDark} rt={0.04} h={0.03} p={[0.15, 0.91, 0]} />
    </group>
  )
}

export function Cone3({ item }: M) {
  const c = item.color ?? P.orange
  return (
    <group>
      <Box c={c} s={[0.42, 0.05, 0.42]} rad={0.02} p={[0, 0.025, 0]} />
      <Cone c={c} rad={0.16} h={0.6} p={[0, 0.33, 0]} />
      <Cyl c={P.white} rt={0.095} rb={0.12} h={0.1} p={[0, 0.34, 0]} />
    </group>
  )
}

export function Pallet({ item }: M) {
  const c = item.color ?? P.woodLight
  return (
    <group>
      {[-0.5, 0, 0.5].map((x) => (
        <Box key={x} c={P.wood} s={[0.12, 0.1, 1.0]} rad={0.02} p={[x, 0.05, 0]} />
      ))}
      {[-0.42, -0.21, 0, 0.21, 0.42].map((z) => (
        <Box key={z} c={c} s={[1.2, 0.03, 0.14]} rad={0.01} p={[0, 0.115, z]} />
      ))}
    </group>
  )
}

export function PalletRack({ item }: M) {
  const beam = item.color ?? P.orange
  const boxes = [P.woodLight, P.cream, '#c9a46b', P.woodLight]
  return (
    <group>
      {[-1.4, 1.4].map((x) =>
        [-0.45, 0.45].map((z) => <Box key={`${x}${z}`} c={P.blueDark} s={[0.08, 3.2, 0.08]} rad={0.02} p={[x, 1.6, z]} />),
      )}
      {[0.15, 1.2, 2.25].map((y, i) => (
        <group key={y}>
          <Box c={beam} s={[2.9, 0.1, 0.06]} rad={0.02} p={[0, y, 0.45]} />
          <Box c={beam} s={[2.9, 0.1, 0.06]} rad={0.02} p={[0, y, -0.45]} />
          <Box c={P.greyLight} s={[2.8, 0.03, 0.9]} rad={0.01} p={[0, y + 0.06, 0]} />
          {[-0.9, 0, 0.9].map((x, j) => (
            <Box key={x} c={boxes[(i + j) % boxes.length]} s={[0.7, 0.5 + ((i + j) % 2) * 0.2, 0.7]} rad={0.04} p={[x, y + 0.33 + ((i + j) % 2) * 0.1, 0]} />
          ))}
        </group>
      ))}
    </group>
  )
}

export function Extinguisher({ item }: M) {
  const c = item.color ?? P.red
  return (
    <group>
      <Cap c={c} rad={0.1} len={0.4} p={[0, 0.32, 0]} />
      <Box c={P.black} s={[0.06, 0.08, 0.16]} rad={0.02} p={[0, 0.62, 0.02]} />
      <Cyl c={P.black} rt={0.015} h={0.3} p={[0.1, 0.45, 0.05]} r={[0, 0, 0.2]} />
    </group>
  )
}

export function Bollard({ item }: M) {
  const c = item.color ?? P.yellow
  return (
    <group>
      <Cyl c={c} rt={0.12} h={1.0} p={[0, 0.5, 0]} />
      <Cyl c={P.black} rt={0.125} h={0.1} p={[0, 0.65, 0]} />
      <Cyl c={P.black} rt={0.125} h={0.1} p={[0, 0.85, 0]} />
      <Cyl c={c} rt={0.06} rb={0.12} h={0.08} p={[0, 1.04, 0]} />
    </group>
  )
}

// ---------------- wall items (face +Z, centred on origin) ----------------

function ImagePlane({ src, w, h, z }: { src: string; w: number; h: number; z: number }) {
  const tex = useTexture(src)
  useRebake()
  tex.colorSpace = THREE.SRGBColorSpace
  // cover-fit the image inside w × h
  const img = tex.image as { width: number; height: number } | undefined
  if (img) {
    const ia = img.width / img.height
    const pa = w / h
    tex.repeat.set(ia > pa ? pa / ia : 1, ia > pa ? 1 : ia / pa)
    tex.offset.set((1 - tex.repeat.x) / 2, (1 - tex.repeat.y) / 2)
  }
  return (
    <mesh position={[0, 0, z]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  )
}

/** Die-cut logo sticker sized to the image's aspect, white border. */
function LogoSticker({ src }: { src: string }) {
  const tex = useTexture(src)
  useRebake()
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  const img = tex.image as HTMLImageElement
  const aspect = img.width / img.height
  const dieCut = src.includes('/sticker/')
  // die-cut stickers: size by area so wide and tall logos look equally big
  const dims = useMemo(() => {
    if (!dieCut) {
      let h = aspect > 3 ? 0.2 : aspect > 1.6 ? 0.3 : 0.42
      let w = h * aspect
      if (w > 1.1) {
        w = 1.1
        h = w / aspect
      }
      return { w, h }
    }
    const A = 0.21
    let w = Math.sqrt(A * aspect)
    let h = Math.sqrt(A / aspect)
    if (w > 0.95) {
      w = 0.95
      h = w / aspect
    }
    return { w, h }
  }, [aspect, dieCut])
  const shape = useMemo(() => (dieCut ? silhouetteGeometry(img, dims.w, dims.h) : null), [dieCut, img, dims])
  const m = useMat()
  if (shape)
    return (
      <mesh geometry={shape} position={[0, 0, 0.004]}>
        <meshBasicMaterial map={tex} alphaTest={0.5} toneMapped={false} />
      </mesh>
    )
  const { w, h } = dims
  const b = 0.045
  return (
    <group>
      <mesh geometry={geo.rbox(w + b * 2, h + b * 2, 0.012, Math.min(0.06, (h + b * 2) / 2 - 0.002))} material={m('#fbfaf6')} />
      <mesh position={[0, 0, 0.008]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} transparent alphaTest={0.05} toneMapped={false} />
      </mesh>
    </group>
  )
}

/** Software sticker: the program's logo (image), or a coloured label as a fallback. */
export function Sticker({ item }: M) {
  const c = item.color ?? P.blue
  const round = (item.label ?? '').length <= 3
  const m = useMat()
  if (item.image)
    return (
      <Suspense fallback={<Box c="#fbfaf6" s={[0.4, 0.4, 0.012]} rad={0.05} />}>
        <LogoSticker src={item.image} />
      </Suspense>
    )
  return (
    <group>
      {round ? (
        <>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={m(P.white)}>
            <cylinderGeometry args={[0.24, 0.24, 0.02, 28]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.006]} material={m(c)}>
            <cylinderGeometry args={[0.2, 0.2, 0.02, 28]} />
          </mesh>
        </>
      ) : (
        <>
          <Box c={P.white} s={[0.78, 0.4, 0.02]} rad={0.009} />
          <Box c={c} s={[0.7, 0.32, 0.02]} rad={0.009} p={[0, 0, 0.006]} />
        </>
      )}
      <Select exclude>
        <Text
          font={FONT_BOLD}
          fontSize={round ? 0.2 : (item.label ?? '').length > 9 ? 0.085 : 0.12}
          maxWidth={0.64}
          textAlign="center"
          color={P.white}
          anchorX="center"
          anchorY="middle"
          position={[0, 0, 0.02]}
        >
          {item.label ?? item.title ?? '?'}
        </Text>
      </Select>
    </group>
  )
}

/** Gently waving cloth flag hung flat on the wall, logo in the middle. */
const FLAG_W = 2.6
const FLAG_H = 1.6
let flagGeo: THREE.PlaneGeometry | null = null
function flagGeometry() {
  if (!flagGeo) {
    flagGeo = new THREE.PlaneGeometry(FLAG_W, FLAG_H, 24, 1)
    const pos = flagGeo.attributes.position
    for (let i = 0; i < pos.count; i++) pos.setZ(i, 0.025 * Math.sin(pos.getX(i) * 3.1))
    flagGeo.computeVertexNormals()
  }
  return flagGeo
}

function FlagLogo({ src }: { src: string }) {
  const tex = useTexture(src)
  useRebake()
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  const img = tex.image as { width: number; height: number }
  const aspect = img.width / img.height
  let h = FLAG_H * 0.62
  let w = h * aspect
  if (w > FLAG_W * 0.72) {
    w = FLAG_W * 0.72
    h = w / aspect
  }
  return (
    <mesh position={[0, 0, 0.05]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} transparent alphaTest={0.05} toneMapped={false} />
    </mesh>
  )
}

/** School flag: field colour = color, trim stripe colour = label (hex), logo = image. */
export function Flag({ item }: M) {
  const field = item.color ?? '#003262'
  const trim = item.label?.startsWith('#') ? item.label : null
  const m = useMat()
  return (
    <group>
      <mesh geometry={flagGeometry()} material={m(field)} />
      {trim && (
        <>
          <Box c={trim} s={[FLAG_W, 0.1, 0.01]} rad={0.004} p={[0, FLAG_H / 2 - 0.12, 0.035]} />
          <Box c={trim} s={[FLAG_W, 0.1, 0.01]} rad={0.004} p={[0, -FLAG_H / 2 + 0.12, 0.035]} />
        </>
      )}
      {item.image && (
        <Suspense fallback={null}>
          <FlagLogo src={item.image} />
        </Suspense>
      )}
      {/* grommets + hooks */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (FLAG_W / 2 - 0.06), FLAG_H / 2 - 0.06, 0.03]}>
          <Ring c="#c9ccd4" rad={0.025} t={0.008} />
          <Box c={P.greyDark} s={[0.03, 0.08, 0.05]} rad={0.01} p={[0, 0.03, -0.02]} />
        </group>
      ))}
    </group>
  )
}

/** Framed poster with a title and optional image. */
export function Poster({ item }: M) {
  const paper = item.color ?? P.cream
  const W = 1.4
  const H = 1.9
  return (
    <group>
      <Box c={P.black} s={[W + 0.1, H + 0.1, 0.05]} rad={0.02} />
      <Box c={paper} s={[W, H, 0.02]} rad={0.005} p={[0, 0, 0.02]} />
      {item.image ? (
        <Suspense fallback={<Box c={P.greyLight} s={[W - 0.16, W - 0.16, 0.01]} rad={0.004} p={[0, 0.22, 0.035]} />}>
          <ImagePlane src={item.image} w={W - 0.16} h={W - 0.16} z={0.036} />
        </Suspense>
      ) : (
        <Box c={P.greyLight} s={[W - 0.16, W - 0.3, 0.01]} rad={0.004} p={[0, 0.22, 0.035]} />
      )}
      <Select exclude><Text
        font={FONT_BOLD}
        fontSize={0.13}
        maxWidth={W - 0.2}
        textAlign="center"
        color={P.black}
        anchorX="center"
        anchorY="middle"
        position={[0, -H / 2 + 0.25, 0.04]}
      >
        {item.label ?? item.title ?? ''}
      </Text></Select>
    </group>
  )
}

/** Tall hanging fabric banner with a rod. */
export function Banner({ item }: M) {
  const c = item.color ?? P.blueDark
  const W = 1.5
  const H = 3.6
  return (
    <group>
      <Cyl c={P.greyDark} rt={0.035} h={W + 0.3} r={[0, 0, Math.PI / 2]} p={[0, H / 2 + 0.05, 0.04]} />
      <Box c={c} s={[W, H, 0.02]} rad={0.005} p={[0, 0, 0.02]} />
      <Box c={P.white} s={[W - 0.2, 0.04, 0.005]} rad={0.002} p={[0, H / 2 - 0.25, 0.035]} />
      <Box c={P.white} s={[W - 0.2, 0.04, 0.005]} rad={0.002} p={[0, -H / 2 + 0.35, 0.035]} />
      {/* swallow-tail bottom */}
      <Cone c={c} rad={0.3} h={0.4} seg={3} p={[-0.45, -H / 2 - 0.1, 0.02]} r={[0, 0, Math.PI]} scale={[1, 1, 0.05]} />
      <Cone c={c} rad={0.3} h={0.4} seg={3} p={[0.45, -H / 2 - 0.1, 0.02]} r={[0, 0, Math.PI]} scale={[1, 1, 0.05]} />
      <Select exclude><Text
        font={FONT_BOLD}
        fontSize={0.3}
        maxWidth={W - 0.2}
        lineHeight={1.1}
        textAlign="center"
        color={P.white}
        anchorX="center"
        anchorY="middle"
        position={[0, 0.2, 0.04]}
      >
        {item.label ?? item.title ?? ''}
      </Text></Select>
    </group>
  )
}

/**
 * Big section title stencil-painted on the wall. Where a wall column stands in
 * front of the lettering, a clipped copy is painted on the column's face so the
 * word reads straight across it.
 */
export function WallTitle({ item }: M) {
  const c = item.color ?? P.yellow
  const L = useStore((s) => s.layout)
  const text = item.label ?? item.title ?? ''
  const fontSize = 1.5 * 0.9
  const overlays: number[] = []
  if (isWallItem(item) && Math.abs(item.rot ?? 0) < 0.5) {
    const [wx, wz] = worldXZ(item, L)
    const along = item.wall === 'N' || item.wall === 'S' ? wx : wz
    const sign = item.wall === 'N' || item.wall === 'E' ? 1 : -1
    const half = text.length * fontSize * 0.42 + 0.5
    for (const a of columnsAlong(L, item.wall)) {
      const lx = sign * (a - along)
      if (Math.abs(lx) < half) overlays.push(lx)
    }
  }
  const paint = (z: number, clip?: [number, number, number, number], key?: string | number) => (
    <Text
      key={key}
      font={FONT_STENCIL}
      fontSize={fontSize}
      letterSpacing={0.04}
      color={c}
      fillOpacity={0.94}
      anchorX="center"
      anchorY="middle"
      position={[0, 0, z]}
      clipRect={clip}
    >
      {text}
    </Text>
  )
  const depth = COLUMN_SIZE - WALL_INSET + 0.004
  return (
    <Select exclude>
      <group>
        {paint(0.01)}
        {overlays.map((lx, i) => paint(depth, [lx - COLUMN_SIZE / 2, -5, lx + COLUMN_SIZE / 2, 5], i))}
      </group>
    </Select>
  )
}

/** Pegboard panel with a few hanging silhouettes. */
export function Pegboard({ item }: M) {
  const c = item.color ?? '#d9b98c'
  const holes = []
  for (let x = -1.05; x <= 1.06; x += 0.15) for (let y = -0.45; y <= 0.46; y += 0.15) holes.push([x, y])
  return (
    <group>
      <Box c={c} s={[2.3, 1.1, 0.04]} rad={0.015} />
      {holes.map(([x, y]) => (
        <Box key={`${x}${y}`} c="#a8875c" s={[0.025, 0.025, 0.005]} rad={0.004} p={[x, y, 0.021]} />
      ))}
    </group>
  )
}

/** Small safety / shop sign. */
export function Sign({ item }: M) {
  const c = item.color ?? P.yellow
  // one-line signs (area names) letter bigger; two-line safety signs stay small
  const lines = (item.label ?? '').split('\n')
  const longest = Math.max(1, ...lines.map((l) => l.length))
  const fontSize = lines.length > 1 ? 0.115 : Math.min(0.2, 1.12 / (longest * 0.62))
  return (
    <group>
      <Box c={P.black} s={[1.3, 0.55, 0.03]} rad={0.04} />
      <Box c={c} s={[1.22, 0.47, 0.03]} rad={0.035} p={[0, 0, 0.008]} />
      <Select exclude><Text font={FONT_BOLD} fontSize={fontSize} maxWidth={1.16} textAlign="center" color={P.black} anchorX="center" anchorY="middle" position={[0, 0, 0.03]}>
        {item.label ?? ''}
      </Text></Select>
    </group>
  )
}

/**
 * Hanging zone sign that names a workspace from above. Hung on two cables from
 * the roof, lettered on both faces so it reads from either side of the aisle.
 */
export function ZoneSign({ item }: M) {
  const H = useStore((s) => s.layout.building.height)
  const y = item.y ?? 3.8
  const c = item.color ?? P.yellow
  const label = (item.label ?? 'WORKSHOP').toUpperCase()
  const w = Math.max(2.0, label.length * 0.29 + 0.9)
  const h = 0.78
  const cable = Math.max(0.2, H - 0.25 - y - h / 2)
  // seen from above the sign is a hairline, so the editor gets a grab pad
  const editing = useStore((s) => s.mode === 'edit')
  return (
    <group>
      {editing && (
        <mesh position={[0, h / 2 + 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[w, 0.6]} />
          <meshBasicMaterial color={c} transparent opacity={0.55} depthWrite={false} />
        </mesh>
      )}
      {[-1, 1].map((sx) => (
        <group key={sx}>
          <Cyl c={P.greyDark} rt={0.008} h={cable} p={[sx * (w / 2 - 0.3), h / 2 + cable / 2, 0]} seg={6} />
          <Cyl c={P.greyDark} rt={0.035} h={0.05} p={[sx * (w / 2 - 0.3), h / 2 + 0.02, 0]} seg={10} />
        </group>
      ))}
      <Box c={P.black} s={[w, h, 0.07]} rad={0.05} />
      <Box c={c} s={[w - 0.1, h - 0.1, 0.08]} rad={0.04} />
      {[0, Math.PI].map((ry) => (
        <group key={ry} rotation={[0, ry, 0]}>
          <Select exclude>
            <Text font={FONT_STENCIL} fontSize={0.4} color={P.black} anchorX="center" anchorY="middle" position={[0, -0.01, 0.045]} letterSpacing={0.04}>
              {label}
            </Text>
          </Select>
        </group>
      ))}
    </group>
  )
}
