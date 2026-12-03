import type * as THREE from 'three'

/** Every placed item's root object, for crosshair / tap raycasting. */
export const registry = new Map<string, THREE.Object3D>()

/** Live player pose, written every frame by Player (kept out of React). */
export const playerPose = { x: 0, y: 0, z: 0, yaw: 0 }

/** Max distance (m) at which items can be hovered / clicked. */
export const REACH = 5.5
