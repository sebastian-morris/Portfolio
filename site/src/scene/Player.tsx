import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CapsuleCollider, RigidBody, useRapier, type RapierRigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import { input, moveIntent } from '../input'
import { useStore } from '../store'
import { DEG } from '../layout'
import { playerPose } from './registry'

const WALK = 5.2
const SPRINT = 8.5
const JUMP = 6.8
const RADIUS = 0.35
const HALF = 0.55 // capsule half-height (total ≈ 1.8 m)
const EYE = 0.62 // eye above body centre

const euler = new THREE.Euler(0, 0, 0, 'YXZ')

export function Player() {
  const body = useRef<RapierRigidBody>(null)
  const { world, rapier } = useRapier()
  const grounded = useRef(false)
  const vel = useRef(new THREE.Vector2())

  // Spawn: initial position/orientation from the layout.
  useEffect(() => {
    const { spawn } = useStore.getState().layout
    input.yaw = spawn.yaw * DEG
    input.pitch = 0
  }, [])

  useFrame((state, dt) => {
    const rb = body.current
    if (!rb) return
    dt = Math.min(dt, 1 / 20)
    const st = useStore.getState()

    if (st.teleport) {
      rb.setTranslation({ x: st.teleport.x, y: HALF + RADIUS + 0.05, z: st.teleport.z }, true)
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true)
      input.yaw = st.teleport.yaw
      input.pitch = 0
      st.clearTeleport()
    }

    const p = rb.translation()
    // fell out somehow → back to spawn
    if (p.y < -5) {
      const s = st.layout.spawn
      st.requestTeleport({ x: s.x, z: s.z, yaw: s.yaw * DEG })
    }

    const active = st.mode === 'play'
    const { x: ix, y: iy, sprint } = active ? moveIntent() : { x: 0, y: 0, sprint: false }
    const speed = sprint ? SPRINT : WALK
    const sin = Math.sin(input.yaw)
    const cos = Math.cos(input.yaw)
    // forward = (-sin, -cos), right = (cos, -sin)
    const tx = (-sin * iy + cos * ix) * speed
    const tz = (-cos * iy - sin * ix) * speed
    const accel = grounded.current ? 14 : 4
    const k = 1 - Math.exp(-accel * dt)
    vel.current.x += (tx - vel.current.x) * k
    vel.current.y += (tz - vel.current.y) * k

    // ground check: short ray from the bottom of the capsule
    const ray = new rapier.Ray({ x: p.x, y: p.y - HALF - RADIUS + 0.05, z: p.z }, { x: 0, y: -1, z: 0 })
    const hit = world.castRay(ray, 0.15, true, undefined, undefined, undefined, rb)
    grounded.current = !!hit

    let vy = rb.linvel().y
    if (input.jump) {
      if (grounded.current && active) vy = JUMP
      input.jump = false
    }
    rb.setLinvel({ x: vel.current.x, y: vy, z: vel.current.y }, true)

    if (st.mode !== 'edit') {
      const cam = state.camera
      cam.position.set(p.x, p.y + EYE, p.z)
      euler.set(input.pitch, input.yaw, 0)
      cam.quaternion.setFromEuler(euler)
    }
    playerPose.x = p.x
    playerPose.y = p.y
    playerPose.z = p.z
    playerPose.yaw = input.yaw
  })

  const spawn = useStore.getState().layout.spawn
  return (
    <RigidBody
      ref={body}
      colliders={false}
      position={[spawn.x, HALF + RADIUS + 0.05, spawn.z]}
      enabledRotations={[false, false, false]}
      linearDamping={0}
      friction={0}
      ccd
      canSleep={false}
    >
      <CapsuleCollider args={[HALF, RADIUS]} friction={0} />
    </RigidBody>
  )
}
