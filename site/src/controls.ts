import { useEffect } from 'react'
import { addLook, input } from './input'
import { isTouch, useStore } from './store'

/** Lock the mouse to the 3D view (desktop) and start walking. */
export function enterPlay() {
  const st = useStore.getState()
  st.setDirectory(false)
  if (isTouch) {
    st.setMode('play')
    return
  }
  const canvas = document.querySelector('canvas')
  if (!canvas) return
  const p = canvas.requestPointerLock() as unknown as Promise<void> | undefined
  // If the browser refuses (e.g. re-lock too soon after Esc) stay paused.
  p?.catch?.(() => st.setMode('paused'))
}

const GAME_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'])

/** Global keyboard / mouse-look / pointer-lock wiring. Mount once. */
export function useGlobalInput() {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const st = useStore.getState()
      const typing = (e.target as HTMLElement)?.closest?.('input, textarea, select')
      if (typing) return
      if (st.mode === 'play') {
        input.keys.add(e.code)
        if (e.code === 'Space' && !e.repeat) input.jump = true
        if (GAME_KEYS.has(e.code)) e.preventDefault()
        if (e.code === 'KeyM' || e.code === 'Tab') {
          e.preventDefault()
          document.exitPointerLock()
          st.setDirectory(true)
          st.setMode('paused')
        }
      }
      if (e.code === 'Escape' && st.mode === 'panel') {
        st.closePanel()
        st.setMode('paused')
      }
    }
    const onKeyUp = (e: KeyboardEvent) => input.keys.delete(e.code)
    const onBlur = () => input.keys.clear()
    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement && useStore.getState().mode === 'play') addLook(e.movementX, e.movementY)
    }
    const onLockChange = () => {
      const st = useStore.getState()
      if (document.pointerLockElement) {
        if (st.mode !== 'edit') st.setMode('play')
      } else {
        input.keys.clear()
        if (st.mode === 'play') st.setMode('paused')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('pointerlockchange', onLockChange)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('pointerlockchange', onLockChange)
    }
  }, [])
}
