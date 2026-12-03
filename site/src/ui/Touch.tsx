import { useRef, useState } from 'react'
import * as THREE from 'three'
import { addLook, input, TOUCH_LOOK_SENSITIVITY } from '../input'
import { useStore } from '../store'
import { activate, pickAt } from '../scene/Targeting'
import { findItem, roleOf } from '../layout'

const JOY_R = 56

/**
 * Mobile controls: left thumb joystick, drag anywhere else to look,
 * tap something that glows to open it, button to jump.
 */
export function TouchControls() {
  const hovered = useStore((s) => s.hovered)
  const openable = useStore((s) => {
    const it = s.hovered ? findItem(s.layout, s.hovered) : undefined
    return !!it && (roleOf(it) === 'exhibit' || roleOf(it) === 'link')
  })
  const [knob, setKnob] = useState<{ x: number; y: number } | null>(null)
  const joyId = useRef<number | null>(null)
  const joyOrigin = useRef({ x: 0, y: 0 })
  const looks = useRef(new Map<number, { x: number; y: number; sx: number; sy: number; t: number }>())

  const onJoyStart = (e: React.PointerEvent) => {
    e.stopPropagation()
    joyId.current = e.pointerId
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
    joyOrigin.current = { x: r.left + r.width / 2, y: r.top + r.height / 2 }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    onJoyMove(e)
  }
  const onJoyMove = (e: React.PointerEvent) => {
    if (e.pointerId !== joyId.current) return
    let dx = e.clientX - joyOrigin.current.x
    let dy = e.clientY - joyOrigin.current.y
    const len = Math.hypot(dx, dy)
    if (len > JOY_R) {
      dx = (dx / len) * JOY_R
      dy = (dy / len) * JOY_R
    }
    setKnob({ x: dx, y: dy })
    input.joy.x = dx / JOY_R
    input.joy.y = -dy / JOY_R
  }
  const onJoyEnd = (e: React.PointerEvent) => {
    if (e.pointerId !== joyId.current) return
    joyId.current = null
    setKnob(null)
    input.joy.x = 0
    input.joy.y = 0
  }

  const onLookStart = (e: React.PointerEvent) => {
    looks.current.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now() })
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onLookMove = (e: React.PointerEvent) => {
    const l = looks.current.get(e.pointerId)
    if (!l) return
    addLook(e.clientX - l.x, e.clientY - l.y, TOUCH_LOOK_SENSITIVITY)
    l.x = e.clientX
    l.y = e.clientY
  }
  const onLookEnd = (e: React.PointerEvent) => {
    const l = looks.current.get(e.pointerId)
    looks.current.delete(e.pointerId)
    if (!l) return
    // a short, still touch is a tap: open whatever is under the finger
    const moved = Math.hypot(e.clientX - l.sx, e.clientY - l.sy)
    if (moved < 10 && performance.now() - l.t < 300) {
      const ndc = new THREE.Vector2((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1)
      const id = pickAt(ndc)
      if (id) activate(id)
    }
  }

  return (
    <div className="touch">
      <div className="touch-look" onPointerDown={onLookStart} onPointerMove={onLookMove} onPointerUp={onLookEnd} onPointerCancel={onLookEnd} />
      <div className="joy" onPointerDown={onJoyStart} onPointerMove={onJoyMove} onPointerUp={onJoyEnd} onPointerCancel={onJoyEnd}>
        <div className="joy-knob" style={knob ? { transform: `translate(${knob.x}px, ${knob.y}px)` } : undefined} />
      </div>
      <button
        className="touch-btn jump"
        onPointerDown={(e) => {
          e.stopPropagation()
          input.jump = true
        }}
        aria-label="Jump"
      >
        ⤒
      </button>
      {hovered && openable && (
        <button className="touch-btn use" onClick={() => activate(hovered)} aria-label="Open">
          Open
        </button>
      )}
      <button
        className="touch-btn menu"
        onClick={() => {
          useStore.getState().setDirectory(true)
          useStore.getState().setMode('paused')
        }}
        aria-label="Map and list"
      >
        ☰
      </button>
    </div>
  )
}
