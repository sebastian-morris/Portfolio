// Turns a transparent PNG (a die-cut sticker) into a flat mesh whose outline
// follows the image's opaque shape, so the sticker, its hover outline and its
// shadow-free edge all read as a real cut sticker rather than a rectangle.
import * as THREE from 'three'

const GRID = 160 // tracing resolution along the long side
const N8: [number, number][] = [
  [-1, 0],
  [-1, -1],
  [0, -1],
  [1, -1],
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
]

function dirIndex(dx: number, dy: number) {
  return N8.findIndex(([x, y]) => x === dx && y === dy)
}

/** Moore-neighbour trace of the blob containing `start` (its raster-first pixel). */
function trace(mask: Uint8Array, W: number, H: number, start: number): [number, number][] {
  const at = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && mask[y * W + x] === 1
  const sx = start % W
  const sy = (start / W) | 0
  const out: [number, number][] = [[sx, sy]]
  let cx = sx
  let cy = sy
  let back = 0 // we entered from the west (raster-first pixel)
  for (let guard = 0; guard < W * H * 4; guard++) {
    let found = false
    for (let k = 1; k <= 8; k++) {
      const d = (back + k) % 8
      const nx = cx + N8[d][0]
      const ny = cy + N8[d][1]
      if (at(nx, ny)) {
        const pd = (d + 7) % 8 // last empty neighbour we checked
        const px = cx + N8[pd][0]
        const py = cy + N8[pd][1]
        cx = nx
        cy = ny
        back = dirIndex(px - cx, py - cy)
        found = true
        break
      }
    }
    if (!found) break // single pixel
    if (cx === sx && cy === sy) break
    out.push([cx, cy])
  }
  return out
}

/** Ramer–Douglas–Peucker on a closed ring. */
function simplify(pts: [number, number][], eps: number): [number, number][] {
  if (pts.length < 8) return pts
  const rdp = (a: number, b: number, keep: Uint8Array) => {
    const [ax, ay] = pts[a]
    const [bx, by] = pts[b]
    const len = Math.hypot(bx - ax, by - ay) || 1
    let best = -1
    let bi = -1
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs((bx - ax) * (ay - pts[i][1]) - (ax - pts[i][0]) * (by - ay)) / len
      if (d > best) {
        best = d
        bi = i
      }
    }
    if (best > eps) {
      keep[bi] = 1
      rdp(a, bi, keep)
      rdp(bi, b, keep)
    }
  }
  const keep = new Uint8Array(pts.length)
  const mid = pts.length >> 1
  keep[0] = keep[mid] = keep[pts.length - 1] = 1
  rdp(0, mid, keep)
  rdp(mid, pts.length - 1, keep)
  return pts.filter((_, i) => keep[i])
}

/**
 * Flat geometry (XY plane, facing +Z, centred) of size w × h whose outline is
 * the image's opaque region. UVs map the image across the full w × h.
 */
export function silhouetteGeometry(image: CanvasImageSource & { width: number; height: number }, w: number, h: number) {
  const aspect = image.width / image.height
  const W = Math.max(8, Math.round(aspect >= 1 ? GRID : GRID * aspect))
  const H = Math.max(8, Math.round(aspect >= 1 ? GRID / aspect : GRID))
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return new THREE.PlaneGeometry(w, h)
  ctx.drawImage(image, 0, 0, W, H)
  const data = ctx.getImageData(0, 0, W, H).data
  const mask = new Uint8Array(W * H)
  for (let i = 0; i < W * H; i++) mask[i] = data[i * 4 + 3] > 24 ? 1 : 0

  // label 8-connected blobs; keep the meaningful ones
  const label = new Int32Array(W * H).fill(-1)
  const blobs: { first: number; size: number }[] = []
  const stack: number[] = []
  for (let i = 0; i < W * H; i++) {
    if (!mask[i] || label[i] >= 0) continue
    const id = blobs.length
    let size = 0
    label[i] = id
    stack.push(i)
    while (stack.length) {
      const p = stack.pop()!
      size++
      const x = p % W
      const y = (p / W) | 0
      for (const [dx, dy] of N8) {
        const nx = x + dx
        const ny = y + dy
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue
        const q = ny * W + nx
        if (mask[q] && label[q] < 0) {
          label[q] = id
          stack.push(q)
        }
      }
    }
    blobs.push({ first: i, size })
  }
  const biggest = Math.max(0, ...blobs.map((b) => b.size))
  const shapes: THREE.Shape[] = []
  for (const b of blobs) {
    if (b.size < biggest * 0.02) continue
    const ring = simplify(trace(mask, W, H, b.first), 0.55)
    if (ring.length < 3) continue
    // pixel centres → local metres; push half a pixel outward so the texture's own alpha makes the edge
    const pts = ring.map(([x, y]) => new THREE.Vector2(((x + 0.5) / W - 0.5) * w, (0.5 - (y + 0.5) / H) * h))
    const c = pts.reduce((a, p) => a.add(p), new THREE.Vector2()).multiplyScalar(1 / pts.length)
    const grow = (0.6 * w) / W
    for (const p of pts) {
      const d = p.clone().sub(c)
      const l = d.length()
      if (l > 1e-6) p.add(d.multiplyScalar(grow / l))
    }
    shapes.push(new THREE.Shape(pts))
  }
  if (!shapes.length) return new THREE.PlaneGeometry(w, h)
  const g = new THREE.ShapeGeometry(shapes)
  const pos = g.attributes.position
  const uv = g.attributes.uv
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5)
  uv.needsUpdate = true
  return g
}
