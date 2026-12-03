import * as THREE from 'three'

/**
 * Flat-colour procedural textures (no gradients): every brick/panel is a
 * solid fill picked from a small palette of shades. Drawn once on a canvas.
 */

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  draw(g)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 8
  return t
}

/** One tile = 2 m wide × 1.8 m tall (8 courses of 4 bricks). */
export const BRICK_TILE: [number, number] = [2, 1.8]
export function brickTexture() {
  const shades = ['#b5523b', '#a84a35', '#c25e45', '#9d4431', '#b95840', '#ad4f39']
  const r = rng(7)
  return canvasTex(512, 461, (g) => {
    g.fillStyle = '#d9c8b4'
    g.fillRect(0, 0, 512, 461)
    const rows = 8
    const rh = 461 / rows
    const bw = 128
    const m = 7
    for (let row = 0; row < rows; row++) {
      const off = row % 2 ? bw / 2 : 0
      for (let i = -1; i < 5; i++) {
        g.fillStyle = shades[Math.floor(r() * shades.length)]
        const x = i * bw + off + m / 2
        g.beginPath()
        g.roundRect(x, row * rh + m / 2, bw - m, rh - m, 7)
        g.fill()
      }
    }
  })
}

/** One tile = 1.2 m wide × 3 m tall of corrugated sheet. */
export const METAL_TILE: [number, number] = [1.2, 3]
export function metalTexture(base: 'blue' | 'grey' = 'blue') {
  const pal =
    base === 'blue' ? ['#6f8fae', '#7f9ebb', '#5f809f', '#7f9ebb'] : ['#9aa2ab', '#a9b1b9', '#8a929b', '#a9b1b9']
  return canvasTex(256, 640, (g) => {
    const n = 8
    const w = 256 / n
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 4; k++) {
        g.fillStyle = pal[k]
        g.fillRect(i * w + (k * w) / 4, 0, w / 4 + 1, 640)
      }
    }
    // panel seam + rivets
    g.fillStyle = base === 'blue' ? '#4d6a87' : '#767e87'
    g.fillRect(0, 0, 256, 6)
    for (let i = 0; i < n; i++) {
      g.beginPath()
      g.arc(i * w + w / 2, 18, 4, 0, Math.PI * 2)
      g.fill()
    }
  })
}

/** Horizontal slats of a roll-up door. One tile = 1 m × 1 m. */
export function slatTexture() {
  return canvasTex(128, 256, (g) => {
    const pal = ['#d7dde3', '#c4ccd4', '#b3bcc6']
    const n = 8
    const h = 256 / n
    for (let i = 0; i < n; i++) {
      g.fillStyle = pal[0]
      g.fillRect(0, i * h, 128, h)
      g.fillStyle = pal[1]
      g.fillRect(0, i * h + h * 0.55, 128, h * 0.3)
      g.fillStyle = pal[2]
      g.fillRect(0, i * h + h * 0.85, 128, h * 0.15)
    }
  })
}

/** Polished concrete with saw-cut joints every 4 m and a few flat stains. One tile = 8 m. */
export function concreteTexture() {
  const r = rng(42)
  return canvasTex(1024, 1024, (g) => {
    g.fillStyle = '#bdb8ae'
    g.fillRect(0, 0, 1024, 1024)
    const stains = ['#b8b3a9', '#c1bcb2', '#b6b1a6']
    for (let i = 0; i < 14; i++) {
      g.fillStyle = stains[i % stains.length]
      g.beginPath()
      g.ellipse(r() * 1024, r() * 1024, 16 + r() * 50, 10 + r() * 34, r() * Math.PI, 0, Math.PI * 2)
      g.fill()
    }
    g.fillStyle = '#a39d92'
    for (const p of [0, 512]) {
      g.fillRect(p, 0, 4, 1024)
      g.fillRect(0, p, 1024, 4)
    }
  })
}

export function repeatFor(t: THREE.Texture, w: number, h: number, tile: [number, number]) {
  const c = t.clone()
  c.repeat.set(w / tile[0], h / tile[1])
  c.needsUpdate = true
  return c
}
