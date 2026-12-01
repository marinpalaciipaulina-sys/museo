import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Clone, Environment, useGLTF, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import type { Moment } from './moments'
import CastleGarden from './CastleGarden'
import MuseumDoor from './MuseumDoor'
import { createPolarBearRig } from './PolarBearRig'
import CanvasLabel from './CanvasLabel'
import GardenSky from './GardenSky'

export type MovementState = { forward: boolean; backward: boolean; left: boolean; right: boolean }
export type PlayerState = { x: number; z: number; yaw: number }
type LiveRef<T> = { current: T }
type GraphicsQuality = 'low' | 'normal' | 'high'

function Marble() {
  const lightStone = '#e9e0ce'
  const brass = '#b99655'
  const [floorDiffuse, floorBump, wallDiffuse, wallBump] = useTexture([
    '/textures/floor_tiles_06_Diffuse.jpg',
    '/textures/floor_tiles_06_nor_gl.jpg',
    '/textures/castle_wall_varriation_Diffuse.jpg',
    '/textures/castle_wall_varriation_nor_gl.jpg',
  ])
  const [floorMap, floorNormal, wallMap, wallNormal] = useMemo(() => {
    const maps = [floorDiffuse, floorBump, wallDiffuse, wallBump].map((map) => map.clone())
    maps.forEach((map, index) => {
      map.wrapS = map.wrapT = THREE.RepeatWrapping
      map.repeat.set(index < 2 ? 3.2 : 5, index < 2 ? 7.2 : 1)
      if (index % 2 === 0) map.colorSpace = THREE.SRGBColorSpace
      map.needsUpdate = true
    })
    return maps
  }, [floorDiffuse, floorBump, wallDiffuse, wallBump])
  const arches = [-1.5, -5.5, -9.5, -13.5, -17.5, -21.5, -25.5]
  const vaults = useMemo(
    () =>
      arches.map((z) => {
        const points = Array.from({ length: 25 }, (_, i) => {
          const angle = Math.PI - (Math.PI * i) / 24
          return new THREE.Vector3(Math.cos(angle) * 4.62, 4.25 + Math.sin(angle) * 1.55, z)
        })
        const innerPoints = Array.from({ length: 25 }, (_, i) => {
          const angle = Math.PI - (Math.PI * i) / 24
          return new THREE.Vector3(Math.cos(angle) * 4.48, 4.25 + Math.sin(angle) * 1.5, z)
        })
        return [
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 48, 0.085, 10, false),
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(innerPoints), 48, 0.025, 8, false),
        ]
      }),
    [],
  )
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.12, -12.5]} receiveShadow>
        <planeGeometry args={[12, 37]} />
        <meshStandardMaterial
          map={floorMap}
          normalMap={floorNormal}
          color="#f4e9d6"
          roughness={0.43}
          metalness={0.05}
        />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.105, -12.5]} receiveShadow>
        <planeGeometry args={[2.28, 37]} />
        <meshStandardMaterial color="#6d3039" roughness={0.93} />
      </mesh>
      {[-1.2, 1.2].map((x) => (
        <mesh key={`runner-${x}`} rotation-x={-Math.PI / 2} position={[x, -0.097, -12.5]}>
          <planeGeometry args={[0.035, 37]} />
          <meshStandardMaterial color="#c9a461" metalness={0.48} roughness={0.36} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 5.05, 0, 0]}>
          <mesh position={[0, 3.25, -13]} receiveShadow>
            <boxGeometry args={[0.32, 6.5, 35]} />
            <meshStandardMaterial color="#513b3e" roughness={0.82} />
          </mesh>
          <mesh position={[side * -0.21, 0.81, -13]} receiveShadow>
            <boxGeometry args={[0.08, 1.62, 35]} />
            <meshStandardMaterial
              map={wallMap}
              normalMap={wallNormal}
              color="#e3d3ba"
              roughness={0.88}
            />
          </mesh>
          <mesh position={[side * -0.26, 1.65, -13]}>
            <boxGeometry args={[0.1, 0.09, 35]} />
            <meshStandardMaterial color="#b9a078" metalness={0.2} roughness={0.52} />
          </mesh>
          <mesh position={[side * -0.18, 1.04, -13]}>
            <boxGeometry args={[0.08, 0.09, 35]} />
            <meshStandardMaterial color={brass} metalness={0.72} roughness={0.25} />
          </mesh>
          <mesh position={[side * -0.18, 4.76, -13]}>
            <boxGeometry args={[0.08, 0.09, 35]} />
            <meshStandardMaterial color={brass} metalness={0.72} roughness={0.25} />
          </mesh>
          {arches.map((z) => (
            <group key={z} position={[0, 0, z]}>
              <mesh position={[0, 2.05, 0]}>
                <boxGeometry args={[0.62, 4.1, 0.72]} />
                <meshStandardMaterial color={lightStone} roughness={0.55} />
              </mesh>
              <mesh position={[0, 4.18, 0]}>
                <boxGeometry args={[0.46, 0.12, 0.48]} />
                <meshStandardMaterial color={lightStone} roughness={0.55} />
              </mesh>
              <mesh position={[0, 0.18, 0]}>
                <boxGeometry args={[0.48, 0.18, 0.52]} />
                <meshStandardMaterial color={lightStone} roughness={0.6} />
              </mesh>
              <mesh position={[0, 4.27, 0]}>
                <boxGeometry args={[0.5, 0.025, 0.53]} />
                <meshStandardMaterial color={brass} metalness={0.28} roughness={0.42} />
              </mesh>
              <mesh position={[side * -0.28, 4.3, 0]}>
                <boxGeometry args={[0.1, 0.075, 2.2]} />
                <meshStandardMaterial color={brass} metalness={0.75} roughness={0.28} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
      {vaults.map(([outer, inner], i) => (
        <group key={`vault-${i}`}>
          <mesh geometry={outer}>
            <meshStandardMaterial color={lightStone} roughness={0.52} />
          </mesh>
          <mesh geometry={inner}>
            <meshStandardMaterial color={brass} metalness={0.3} roughness={0.4} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 6.4, -13]}>
        <boxGeometry args={[10.1, 0.22, 35]} />
        <meshStandardMaterial color="#d8c5a8" roughness={0.58} />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => (
        <group key={`roof-${i}`} position={[0, 6.55, 2 - i * 4.5]}>
          <mesh>
            <boxGeometry args={[9.8, 0.055, 0.1]} />
            <meshStandardMaterial color="#827a6b" metalness={0.35} roughness={0.35} />
          </mesh>
          <mesh position={[0, -0.04, 0]}>
            <boxGeometry args={[9.5, 0.05, 4.1]} />
            <meshStandardMaterial color="#dce5df" roughness={0.28} metalness={0.05} />
          </mesh>
        </group>
      ))}
      {[-4.7, 0, 4.7].map((x) => (
        <mesh key={`rib-${x}`} position={[x, 6.65, -13]}>
          <boxGeometry args={[0.065, 0.22, 35]} />
          <meshStandardMaterial color="#887b66" metalness={0.42} roughness={0.3} />
        </mesh>
      ))}
    </group>
  )
}

function frameLayout(moment: Moment, moments: Moment[]) {
  const index = Math.max(
    0,
    moments.findIndex((item) => item.image === moment.image),
  )
  const side = index % 2 === 0 ? -1 : 1
  return { side, z: -3.5 - Math.floor(index / 2) * 4 }
}

function CastleArtifacts() {
  const lantern = useGLTF('/models/polyhaven/lantern_chandelier_01/lantern_chandelier_01_1k.gltf')
  const bust = useGLTF('/models/polyhaven/marble_bust_01/marble_bust_01_1k.gltf')
  const lanternPlacement = useMemo(() => {
    const bounds = new THREE.Box3().setFromObject(lantern.scene)
    const size = bounds.getSize(new THREE.Vector3())
    const scale = 1.46 / size.y
    return { scale, y: 5.82 - bounds.max.y * scale }
  }, [lantern.scene])
  const bustPlacement = useMemo(() => {
    const bounds = new THREE.Box3().setFromObject(bust.scene)
    const size = bounds.getSize(new THREE.Vector3())
    const scale = 1.12 / size.y
    return { scale, y: 1.47 - bounds.min.y * scale }
  }, [bust.scene])
  return (
    <group>
      {[-8, -18, -27].map((z) => (
        <group key={`lantern-${z}`} position={[0, lanternPlacement.y, z]}>
          <Clone object={lantern.scene} scale={lanternPlacement.scale} />
        </group>
      ))}
      {[-1, 1].map((side) => (
        <group key={`bust-${side}`} position={[side * 3.42, 0, -27.4]} rotation-y={side * -0.42}>
          <mesh position={[0, 0.67, 0]}>
            <cylinderGeometry args={[0.44, 0.49, 1.34, 12]} />
            <meshStandardMaterial color="#c4b296" roughness={0.68} />
          </mesh>
          <mesh position={[0, 1.38, 0]}>
            <boxGeometry args={[1.04, 0.13, 1.04]} />
            <meshStandardMaterial color="#ede0c9" roughness={0.53} />
          </mesh>
          <mesh position={[0, 0.2, 0.5]}>
            <boxGeometry args={[0.42, 0.19, 0.04]} />
            <meshStandardMaterial color="#b3945e" metalness={0.65} roughness={0.31} />
          </mesh>
          <group position={[0, bustPlacement.y, 0]}>
            <Clone object={bust.scene} scale={bustPlacement.scale} />
          </group>
        </group>
      ))}
    </group>
  )
}

function StainedGlassWindows() {
  return (
    <group>
      {[-1, 1].map((side) =>
        [-5, -13, -21, -27].map((z, i) => (
          <group
            key={`${side}-${z}`}
            position={[side * 4.82, 4.66, z]}
            rotation-y={(-side * Math.PI) / 2}
          >
            <mesh position={[0, 0, -0.02]}>
              <boxGeometry args={[0.83, 1.4, 0.11]} />
              <meshStandardMaterial color="#d8c8a7" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0, 0.05]}>
              <planeGeometry args={[0.64, 1.21]} />
              <meshStandardMaterial
                color={i === 1 ? '#496b68' : '#3e5f78'}
                emissive={i === 1 ? '#6aa199' : '#4c93a6'}
                emissiveIntensity={0.38}
                roughness={0.25}
              />
            </mesh>
            <mesh position={[0, 0, 0.08]}>
              <boxGeometry args={[0.038, 1.22, 0.04]} />
              <meshStandardMaterial color="#d3ae6b" metalness={0.5} roughness={0.4} />
            </mesh>
            {[-0.31, 0.31].map((y) => (
              <mesh key={y} position={[0, y, 0.08]}>
                <boxGeometry args={[0.64, 0.035, 0.04]} />
                <meshStandardMaterial color="#d3ae6b" metalness={0.5} roughness={0.4} />
              </mesh>
            ))}
            <mesh position={[0, 0.07, 0.1]} rotation-z={Math.PI / 4}>
              <boxGeometry args={[0.24, 0.24, 0.03]} />
              <meshStandardMaterial
                color="#e7bd70"
                emissive="#bf7934"
                emissiveIntensity={0.3}
                metalness={0.4}
              />
            </mesh>
            <mesh position={[0, 0.61, 0.04]}>
              <torusGeometry args={[0.35, 0.065, 8, 24, Math.PI]} />
              <meshStandardMaterial color="#ead8b8" roughness={0.72} />
            </mesh>
          </group>
        )),
      )}
    </group>
  )
}

function GalleryDetails() {
  const gold = '#c6a76f'
  return (
    <group>
      <Suspense fallback={null}>
        <CastleArtifacts />
      </Suspense>
      <StainedGlassWindows />
      {[-8, -24].map((z) => (
        <pointLight
          key={z}
          position={[0, 4.9, z]}
          color="#ffd5a0"
          intensity={6}
          distance={15}
          decay={2}
        />
      ))}
      <Suspense fallback={null}>
        <GalleryPlants />
      </Suspense>
      {[-1, 1].map((side) =>
        [-5, -13, -21, -28].map((z) => (
          <group key={`lamp-${side}-${z}`} position={[side * 4.79, 3.6, z]}>
            <mesh>
              <boxGeometry args={[0.16, 0.9, 0.22]} />
              <meshStandardMaterial color={gold} metalness={0.76} roughness={0.24} />
            </mesh>
            <mesh position={[side * -0.18, -0.25, 0]}>
              <sphereGeometry args={[0.19, 12, 10]} />
              <meshStandardMaterial color="#ffedc5" emissive="#ffe1ac" emissiveIntensity={1.4} />
            </mesh>
          </group>
        )),
      )}
      <Suspense fallback={null}>
        <Visitors />
      </Suspense>
    </group>
  )
}

function Visitors() {
  const man = useGLTF('/models/visitor-man.glb')
  const woman = useGLTF('/models/visitor-woman.glb')
  const models = useMemo(
    () =>
      [man.scene, woman.scene].map((scene) => {
        const box = new THREE.Box3().setFromObject(scene)
        const scale = 1.75 / box.getSize(new THREE.Vector3()).y
        return { scene, scale, lift: -box.min.y * scale }
      }),
    [man.scene, woman.scene],
  )
  return (
    <group>
      {[-1, 1].map((side) => {
        const model = models[side === 1 ? 1 : 0]
        return (
          <group
            key={side}
            position={[side * 3.8, model.lift, -8]}
            rotation-y={(-side * Math.PI) / 2}
          >
            <Clone object={model.scene} scale={model.scale} />
          </group>
        )
      })}
    </group>
  )
}

function GalleryPlants() {
  const plant = useGLTF('/models/potted_plant_02/potted_plant_02_1k.gltf')
  const { scale, lift } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(plant.scene)
    const height = box.getSize(new THREE.Vector3()).y
    const scale = 1.6 / height
    return { scale, lift: -box.min.y * scale }
  }, [plant.scene])
  return (
    <group>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 4.3, lift, side < 0 ? -3.5 : -11.5]}>
          <Clone object={plant.scene} scale={scale} />
        </group>
      ))}
    </group>
  )
}

function PhotoFrames({
  moments,
  onSelect,
  quality,
}: {
  moments: Moment[]
  onSelect: (moment: Moment) => void
  quality: GraphicsQuality
}) {
  return (
    <group>
      {moments.map((moment) => {
        const { side, z } = frameLayout(moment, moments)
        return (
          <group
            key={moment.image}
            position={[side * 4.73, 2.65, z]}
            rotation-y={(-side * Math.PI) / 2}
            onClick={(e) => {
              e.stopPropagation()
              onSelect(moment)
            }}
            onPointerOver={() => {
              document.body.style.cursor = 'pointer'
            }}
            onPointerOut={() => {
              document.body.style.cursor = ''
            }}
          >
            <mesh position={[0, 0, -0.06]}>
              <boxGeometry args={[1.8, 1.98, 0.12]} />
              <meshStandardMaterial color="#9d7843" metalness={0.63} roughness={0.24} />
            </mesh>
            <mesh position={[0, 0, 0.02]}>
              <boxGeometry args={[1.56, 1.73, 0.06]} />
              <meshStandardMaterial color="#f2ead9" roughness={0.7} />
            </mesh>
            <Suspense fallback={null}>
              <Photo image={moment.image} />
            </Suspense>
            {quality === 'high' && (
              <Suspense fallback={null}>
                <Photo image={moment.image} high />
              </Suspense>
            )}
            <mesh position={[0, 1.23, 0.2]} rotation-x={-0.6}>
              <cylinderGeometry args={[0.025, 0.07, 0.27, 8]} />
              <meshStandardMaterial color="#ad8b50" metalness={0.8} roughness={0.2} />
            </mesh>
            <CanvasLabel
              text={moment.title}
              position={[0, -1.13, 0.14]}
              width={1.56}
              height={0.3}
              variant="frame"
            />
          </group>
        )
      })}
    </group>
  )
}

function Photo({ image, high = false }: { image: number; high?: boolean }) {
  const texture = useTexture(`/fotos/${high ? 'alta' : 'thumbs'}/${image}.webp`)
  return (
    <mesh position={[0, 0, high ? 0.095 : 0.09]}>
      <planeGeometry args={[1.28, 1.44]} />
      <meshBasicMaterial map={texture} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  )
}

function Bear({
  movement,
  player,
  locked,
  celebrating,
  garden,
  onInteract,
  onPortalCross,
}: {
  movement: LiveRef<MovementState>
  player: LiveRef<PlayerState>
  locked: boolean
  celebrating: boolean
  garden: boolean
  onInteract: () => void
  onPortalCross: () => void
}) {
  const gltf = useGLTF('/models/polar-bear-mint.glb')
  const rig = useMemo(() => createPolarBearRig(gltf.scene, 1.3), [gltf.scene])
  const camera = useThree((state) => state.camera)
  const invalidate = useThree((state) => state.invalidate)
  const group = useRef<THREE.Group>(null)
  const walkPhase = useRef(0)
  const walkBlend = useRef(0)
  const greetUntil = useRef(0)
  const pendingDispose = useRef<number | null>(null)
  useEffect(() => {
    if (pendingDispose.current !== null) window.clearTimeout(pendingDispose.current)
    pendingDispose.current = null
    return () => {
      // StrictMode simulates an unmount in development and reuses this memoized rig.
      // Defer disposal so that the immediately following mount can cancel it.
      pendingDispose.current = window.setTimeout(() => rig.dispose(), 0)
    }
  }, [rig])
  useFrame((_, delta) => {
    if (!group.current) return
    // Keep movement tied to elapsed time even when a slow device drops frames.
    const dt = Math.min(delta, 0.08)
    const input = movement.current
    let dx = locked ? 0 : Number(input.right) - Number(input.left)
    let dz = locked ? 0 : Number(input.backward) - Number(input.forward)
    const walking = dx !== 0 || dz !== 0
    if (walking) {
      greetUntil.current = 0
      const length = Math.hypot(dx, dz)
      dx /= length
      dz /= length
      const step = 4.2 * dt
      const state = player.current
      const blocked = (x: number, z: number) => garden && Math.hypot(x + 8.4, z + 19.2) < 2.25
      const x = THREE.MathUtils.clamp(state.x + dx * step, garden ? -7.5 : -3.6, garden ? 7.7 : 3.6)
      if (!blocked(x, state.z)) state.x = x
      const centered = Math.abs(state.x) < 1.8
      const minZ = garden ? (centered ? -22.6 : -20.5) : centered ? -30.3 : -28
      const z = THREE.MathUtils.clamp(state.z + dz * step, minZ, garden ? 1.5 : 3.8)
      if (!blocked(state.x, z)) state.z = z
      state.yaw = Math.atan2(dx, dz)
      if (garden && centered && state.z < -21.8) onPortalCross()
    }
    walkBlend.current = THREE.MathUtils.damp(walkBlend.current, walking ? 1 : 0, 9, dt)
    if (walking) walkPhase.current += dt * 8.5
    rig.poseWalk(walkPhase.current, celebrating ? 0 : walkBlend.current)
    if (celebrating) {
      const time = performance.now() * 0.001
      rig.head.rotation.x = 0.055 + Math.sin(time * 1.45) * 0.075
      rig.head.rotation.y = Math.sin(time * 0.85) * 0.085
      rig.head.rotation.z = Math.sin(time * 1.05) * 0.025
      rig.model.position.y = rig.baseLift
      rig.model.rotation.x = 0
      rig.model.rotation.z = 0
    } else {
      rig.head.rotation.x = THREE.MathUtils.damp(rig.head.rotation.x, 0, 9, dt)
      rig.head.rotation.y = THREE.MathUtils.damp(rig.head.rotation.y, 0, 9, dt)
      rig.head.rotation.z = THREE.MathUtils.damp(rig.head.rotation.z, 0, 9, dt)
      rig.model.position.y =
        rig.baseLift + Math.sin(walkPhase.current * 2) * 0.025 * walkBlend.current
      rig.model.rotation.x = THREE.MathUtils.damp(rig.model.rotation.x, 0, 9, dt)
      rig.model.rotation.z = THREE.MathUtils.damp(rig.model.rotation.z, 0, 9, dt)
    }
    group.current.position.set(player.current.x, 0, player.current.z)
    const facing = celebrating
      ? Math.atan2(camera.position.x - player.current.x, camera.position.z - player.current.z)
      : !walking && performance.now() < greetUntil.current
        ? Math.atan2(camera.position.x - player.current.x, camera.position.z - player.current.z)
        : player.current.yaw
    const angle = Math.atan2(
      Math.sin(facing - group.current.rotation.y),
      Math.cos(facing - group.current.rotation.y),
    )
    group.current.rotation.y += angle * Math.min(1, dt * 9)
    if (
      celebrating ||
      Math.abs(angle) > 0.012 ||
      walkBlend.current > 0.02 ||
      Math.abs(rig.head.rotation.x) > 0.003 ||
      Math.abs(rig.head.rotation.y) > 0.003
    )
      invalidate()
  })
  return (
    <group
      ref={group}
      position={[player.current.x, 0, player.current.z]}
      rotation-y={player.current.yaw}
      onClick={(event) => {
        event.stopPropagation()
        greetUntil.current = performance.now() + 5200
        onInteract()
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        document.body.style.cursor = ''
      }}
    >
      <primitive object={rig.model} />
    </group>
  )
}

function CameraMove({
  room,
  garden,
  started,
  celebrating,
  player,
}: {
  room: number
  garden: boolean
  started: boolean
  celebrating: boolean
  player: LiveRef<PlayerState>
}) {
  const camera = useThree((state) => state.camera)
  const targetPosition = useRef(new THREE.Vector3())
  const lookAt = useRef(new THREE.Vector3())
  const focus = useRef(new THREE.Vector3(0, 2.4, -7))
  const previousRoom = useRef<number | null>(null)
  const wasCelebrating = useRef(false)
  useFrame((_, delta) => {
    if (celebrating) {
      targetPosition.current.set(player.current.x + 0.55, 3.1, player.current.z + 6.25)
      lookAt.current.set(player.current.x, 1.1, player.current.z - 1.3)
    } else if (garden) {
      targetPosition.current.set(player.current.x + 0.8, 3.25, player.current.z + 5.9)
      lookAt.current.set(player.current.x + 1.2, 1, player.current.z - 3.1)
    } else if (started) {
      targetPosition.current.set(player.current.x + 1.15, 2.6, player.current.z + 5)
      lookAt.current.set(player.current.x, 1.1, player.current.z - 1.3)
    } else {
      previousRoom.current = null
      targetPosition.current.set(0, 2.8, 10.8)
      lookAt.current.set(0, 2.4, -7)
    }
    if (started && (previousRoom.current !== room || (celebrating && !wasCelebrating.current))) {
      camera.position.copy(targetPosition.current)
      focus.current.copy(lookAt.current)
      previousRoom.current = room
    } else {
      const ease = 1 - Math.exp(-4 * delta)
      camera.position.lerp(targetPosition.current, ease)
      focus.current.lerp(lookAt.current, ease)
    }
    wasCelebrating.current = celebrating
    camera.lookAt(focus.current)
  })
  return null
}

function FrameBudget({
  active,
  movement,
  sceneKey,
}: {
  active: boolean
  movement: LiveRef<MovementState>
  sceneKey: number
}) {
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => {
    invalidate()
    if (!active) return
    let frame = 0
    let last = 0
    const sceneEnteredAt = performance.now()
    const tick = (time: number) => {
      const { forward, backward, left, right } = movement.current
      const moving = forward || backward || left || right
      const interval = moving || time - sceneEnteredAt < 1200 ? 16 : 33
      if (time - last >= interval) {
        invalidate()
        last = time
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [active, invalidate, movement, sceneKey])
  return null
}

function AdaptiveQuality({
  active,
  movement,
  quality,
  onChange,
}: {
  active: boolean
  movement: LiveRef<MovementState>
  quality: GraphicsQuality
  onChange: (quality: GraphicsQuality) => void
}) {
  const sample = useRef({ time: 0, frames: 0, fastSamples: 0 })
  const lastChange = useRef(0)

  useFrame((_, delta) => {
    const { forward, backward, left, right } = movement.current
    if (!active || !(forward || backward || left || right)) {
      sample.current.time = 0
      sample.current.frames = 0
      return
    }
    sample.current.time += Math.min(delta, 0.25)
    sample.current.frames += 1
    if (sample.current.time < 2) return

    const fps = sample.current.frames / sample.current.time
    sample.current.fastSamples =
      fps >= (quality === 'low' ? 48 : 57) ? sample.current.fastSamples + 1 : 0
    let next = quality
    if (quality === 'high' && fps < 38) next = 'normal'
    else if (quality === 'normal' && fps < 27) next = 'low'
    else if (quality === 'low' && sample.current.fastSamples >= 2) next = 'normal'
    else if (quality === 'normal' && sample.current.fastSamples >= 2) next = 'high'

    const now = performance.now()
    if (next !== quality && now - lastChange.current > 5000) {
      onChange(next)
      lastChange.current = now
      sample.current.fastSamples = 0
    }
    sample.current.time = 0
    sample.current.frames = 0
  })
  return null
}

function World({
  room,
  started,
  garden,
  moments,
  selectedReason,
  visitedReasons,
  locked,
  celebrating,
  movement,
  player,
  onExit,
  onGardenExit,
  onOpenMoment,
  onReason,
  onBearInteract,
  onGardenReady,
}: {
  room: number
  started: boolean
  garden: boolean
  moments: Moment[]
  selectedReason: number | null
  visitedReasons: ReadonlySet<number>
  locked: boolean
  celebrating: boolean
  movement: LiveRef<MovementState>
  player: LiveRef<PlayerState>
  onExit: () => void
  onGardenExit: () => void
  onOpenMoment: (moment: Moment) => void
  onReason: (i: number) => void
  onBearInteract: () => void
  onGardenReady: () => void
}) {
  const [quality, setQuality] = useState<GraphicsQuality>('normal')
  const dpr = quality === 'high' ? 1.3 : quality === 'low' ? 0.75 : 1
  const shadowSize = quality === 'high' ? 1024 : 512

  return (
    <Canvas
      frameloop="demand"
      dpr={dpr}
      shadows={{ type: THREE.PCFSoftShadowMap }}
      camera={{ position: [0, 2.8, 10.8], fov: 50 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <FrameBudget active={started && !locked} movement={movement} sceneKey={room} />
      <AdaptiveQuality
        active={started && !locked}
        movement={movement}
        quality={quality}
        onChange={setQuality}
      />
      <CameraMove
        room={room}
        garden={garden}
        started={started}
        celebrating={celebrating}
        player={player}
      />
      <Suspense fallback={null}>
        <Environment
          files={garden ? '/sunny_rose_garden_1k.hdr' : '/museum_of_ethnography_1k.hdr'}
          environmentIntensity={garden ? 0.66 : 0.6}
        />
      </Suspense>
      {garden ? <GardenSky /> : <color attach="background" args={['#332b2e']} />}
      <fog
        attach="fog"
        args={[garden ? '#d5c9b6' : '#332b2e', garden ? 44 : 25, garden ? 95 : 52]}
      />
      <ambientLight intensity={garden ? 0.3 : 0.56} />
      <hemisphereLight args={[garden ? '#d8e9ff' : '#fff1d4', '#76684f', garden ? 0.58 : 0.82]} />
      <directionalLight
        key={shadowSize}
        position={[-6, 11, 5]}
        intensity={garden ? 2.48 : 2.2}
        color={garden ? '#ffe0b2' : '#fff0d5'}
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.00035}
      />
      {garden ? (
        <CastleGarden
          selected={selectedReason}
          visited={visitedReasons}
          onChoose={onReason}
          onReady={onGardenReady}
          onReturn={onGardenExit}
        />
      ) : (
        <>
          <Marble />
          <GalleryDetails />
          <PhotoFrames moments={moments} onSelect={onOpenMoment} quality={quality} />
          {started && (
            <Suspense fallback={null}>
              <MuseumDoor destination="JARDÍN DEL CASTILLO" final onOpen={onExit} player={player} />
            </Suspense>
          )}
        </>
      )}
      {started && (
        <Suspense fallback={null}>
          <Bear
            movement={movement}
            player={player}
            locked={locked}
            celebrating={celebrating}
            garden={garden}
            onInteract={onBearInteract}
            onPortalCross={garden ? onGardenExit : onExit}
          />
        </Suspense>
      )}
    </Canvas>
  )
}

export default World
