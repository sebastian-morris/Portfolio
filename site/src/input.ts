/**
 * Mutable input state shared between DOM listeners and the render loop.
 * Kept outside React so per-frame reads cost nothing.
 */
export const input = {
  keys: new Set<string>(),
  /** Virtual joystick, -1..1. y = forward. */
  joy: { x: 0, y: 0 },
  yaw: 0,
  pitch: 0,
  jump: false,
}

export const LOOK_SENSITIVITY = 0.0022
export const TOUCH_LOOK_SENSITIVITY = 0.005
export const MAX_PITCH = Math.PI / 2 - 0.05

export function addLook(dx: number, dy: number, sens = LOOK_SENSITIVITY) {
  input.yaw -= dx * sens
  input.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, input.pitch - dy * sens))
}

const FORWARD = ['ArrowUp', 'KeyW']
const BACK = ['ArrowDown', 'KeyS']
const LEFT = ['ArrowLeft', 'KeyA']
const RIGHT = ['ArrowRight', 'KeyD']

/** Movement intent in camera space: x = strafe right, y = forward. */
export function moveIntent(): { x: number; y: number; sprint: boolean } {
  const k = input.keys
  const has = (codes: string[]) => codes.some((c) => k.has(c))
  let x = (has(RIGHT) ? 1 : 0) - (has(LEFT) ? 1 : 0) + input.joy.x
  let y = (has(FORWARD) ? 1 : 0) - (has(BACK) ? 1 : 0) + input.joy.y
  const len = Math.hypot(x, y)
  if (len > 1) {
    x /= len
    y /= len
  }
  return { x, y, sprint: k.has('ShiftLeft') || k.has('ShiftRight') }
}

if (import.meta.env.DEV) (window as unknown as { __input: typeof input }).__input = input
