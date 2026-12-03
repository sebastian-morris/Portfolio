import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useStore } from '../store'
import { findItem, roleOf } from '../layout'
import { registry, REACH } from './registry'

const ray = new THREE.Raycaster()
ray.far = REACH
const center = new THREE.Vector2(0, 0)
let lastCamera: THREE.Camera | null = null

function itemIdOf(o: THREE.Object3D | null): string | null {
  while (o) {
    if (o.userData.itemId) return o.userData.itemId as string
    o = o.parent
  }
  return null
}

/** First item under a screen point (NDC), within reach. Decor blocks what's behind it. */
export function pickAt(ndc: THREE.Vector2): string | null {
  if (!lastCamera) return null
  ray.setFromCamera(ndc, lastCamera)
  const hits = ray.intersectObjects([...registry.values()], true)
  for (const h of hits) {
    if (!h.object.visible) continue
    const id = itemIdOf(h.object)
    if (!id) continue
    const item = findItem(useStore.getState().layout, id)
    if (!item) continue
    return roleOf(item) === 'decor' ? null : id
  }
  return null
}

/** Click / tap on an item: open its panel, follow its link, or nothing (tools). */
export function activate(id: string) {
  const st = useStore.getState()
  const item = findItem(st.layout, id)
  if (!item) return
  const role = roleOf(item)
  if (role === 'exhibit' && item.content) {
    if (document.pointerLockElement) document.exitPointerLock()
    st.open(item.content)
  } else if (role === 'link' && item.url) {
    if (document.pointerLockElement) document.exitPointerLock()
    window.open(item.url, '_blank', 'noopener')
    st.setMode('paused')
  }
}

/** Crosshair targeting while walking: hover whatever is dead-centre and in reach. */
export function Targeting() {
  const camera = useThree((s) => s.camera)
  const frame = useRef(0)
  lastCamera = camera

  useFrame(() => {
    lastCamera = camera
    const st = useStore.getState()
    if (st.mode !== 'play') {
      if (st.hovered) st.setHovered(null)
      return
    }
    // every other frame is plenty
    if (frame.current++ % 2) return
    st.setHovered(pickAt(center))
  })

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      const st = useStore.getState()
      if (st.mode !== 'play' || e.button !== 0) return
      if (!document.pointerLockElement) return
      if (st.hovered) activate(st.hovered)
    }
    window.addEventListener('mousedown', onDown)
    return () => window.removeEventListener('mousedown', onDown)
  }, [])

  return null
}
