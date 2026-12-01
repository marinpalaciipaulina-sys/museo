import { Suspense, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Clone, useGLTF, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import CanvasLabel from './CanvasLabel'

type CastleGardenProps = {
  selected: number | null
  visited: ReadonlySet<number>
  onChoose: (index: number) => void
  onReady: () => void
  onReturn: () => void
}

const stone = '#d8c7a2'
const paleStone = '#f1e2c0'
const darkGold = '#a77b45'
// Seven flowers line each side of the path, starting just beyond the castle door.
const sunflowerPositions = Array.from({ length: 14 }, (_, i) => {
  const side = i < 7 ? -1 : 1
  const row = i % 7
  return {
    x: side * (4.55 - (row % 2) * 0.85),
    z: -1.5 - row * 2.72,
    scale: 0.92 + ((i * 7) % 5) * 0.04,
    yaw: (((i * 3) % 7) - 3) * 0.045,
  }
})

function CastleBackdrop({
  wallMap,
  wallNormal,
}: {
  wallMap: THREE.Texture
  wallNormal: THREE.Texture
}) {
  return (
    <group position={[0, 0, 8.9]} rotation-y={Math.PI}>
      <mesh position={[0, 3.1, 0]} receiveShadow>
        <boxGeometry args={[19, 6.2, 0.7]} />
        <meshStandardMaterial
          map={wallMap}
          normalMap={wallNormal}
          color="#efdfbf"
          roughness={0.88}
        />
      </mesh>
      <mesh position={[0, 5.93, 0.42]}>
        <boxGeometry args={[19.2, 0.18, 0.82]} />
        <meshStandardMaterial color={paleStone} roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.05, 0.42]}>
        <boxGeometry args={[19.2, 0.16, 0.8]} />
        <meshStandardMaterial color={darkGold} roughness={0.65} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} position={[-8.7 + i * 1.58, 6.39, 0]}>
          <boxGeometry args={[0.95, 0.78, 0.75]} />
          <meshStandardMaterial color={paleStone} roughness={0.86} />
        </mesh>
      ))}
      {[-9.3, 9.3].map((x) => (
        <group key={x} position={[x, 0, 0.1]}>
          <mesh position={[0, 4.1, 0]}>
            <cylinderGeometry args={[1.3, 1.45, 8.2, 12]} />
            <meshStandardMaterial color="#c8b58f" roughness={0.9} />
          </mesh>
          <mesh position={[0, 7.68, 0]}>
            <cylinderGeometry args={[1.5, 1.5, 0.42, 12]} />
            <meshStandardMaterial color={paleStone} roughness={0.85} />
          </mesh>
          <mesh position={[0, 8.6, 0]}>
            <coneGeometry args={[1.8, 2.2, 12]} />
            <meshStandardMaterial color="#35444d" roughness={0.8} />
          </mesh>
          <mesh position={[0, 4.5, 1.36]}>
            <boxGeometry args={[0.56, 1.2, 0.12]} />
            <meshStandardMaterial color="#2c3334" roughness={0.86} />
          </mesh>
          <mesh position={[0, 4.5, 1.44]}>
            <boxGeometry args={[0.07, 1.25, 0.1]} />
            <meshStandardMaterial color={darkGold} metalness={0.5} roughness={0.44} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 2.2, 0.53]}>
        <planeGeometry args={[3.3, 4.15]} />
        <meshStandardMaterial color="#20322d" roughness={0.9} />
      </mesh>
      <mesh position={[0, 4.26, 0.54]}>
        <circleGeometry args={[1.53, 32, 0, Math.PI]} />
        <meshStandardMaterial color="#20322d" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[-1.56, 2.2, 0.72]}>
        <boxGeometry args={[0.28, 4.4, 0.3]} />
        <meshStandardMaterial color={paleStone} roughness={0.7} />
      </mesh>
      <mesh position={[1.56, 2.2, 0.72]}>
        <boxGeometry args={[0.28, 4.4, 0.3]} />
        <meshStandardMaterial color={paleStone} roughness={0.7} />
      </mesh>
      <mesh position={[0, 4.47, 0.69]}>
        <torusGeometry args={[1.56, 0.18, 8, 40, Math.PI]} />
        <meshStandardMaterial color={paleStone} roughness={0.68} />
      </mesh>
      <mesh position={[0, 4.44, 0.71]}>
        <torusGeometry args={[1.27, 0.045, 6, 32, Math.PI]} />
        <meshStandardMaterial color={darkGold} metalness={0.55} roughness={0.4} />
      </mesh>
      <mesh position={[0, 4.85, 0.85]}>
        <boxGeometry args={[0.36, 0.36, 0.14]} />
        <meshStandardMaterial color={darkGold} metalness={0.55} roughness={0.4} />
      </mesh>
      {[-6.3, -3.8, 3.8, 6.3].map((x) => (
        <group key={x} position={[x, 3.15, 0.44]}>
          <mesh>
            <boxGeometry args={[1.05, 1.7, 0.12]} />
            <meshStandardMaterial color="#3b4c48" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0, 0.09]}>
            <boxGeometry args={[0.08, 1.7, 0.07]} />
            <meshStandardMaterial color={darkGold} roughness={0.5} metalness={0.45} />
          </mesh>
          <mesh position={[0, 0, 0.09]}>
            <boxGeometry args={[1.05, 0.08, 0.07]} />
            <meshStandardMaterial color={darkGold} roughness={0.5} metalness={0.45} />
          </mesh>
          <mesh position={[0, 0.96, 0.06]}>
            <boxGeometry args={[1.3, 0.12, 0.3]} />
            <meshStandardMaterial color={paleStone} roughness={0.82} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function CourtyardWalls({
  wallMap,
  wallNormal,
}: {
  wallMap: THREE.Texture
  wallNormal: THREE.Texture
}) {
  return (
    <group>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 11.2, 2.25, -10]} receiveShadow>
            <boxGeometry args={[0.8, 4.5, 35]} />
            <meshStandardMaterial
              map={wallMap}
              normalMap={wallNormal}
              color="#e7d5ba"
              roughness={0.9}
            />
          </mesh>
          <mesh position={[side * 11.2, 4.55, -10]}>
            <boxGeometry args={[1, 0.22, 35]} />
            <meshStandardMaterial color={paleStone} roughness={0.75} />
          </mesh>
          {Array.from({ length: 9 }, (_, i) => (
            <mesh key={i} position={[side * 11.2, 4.95, 5 - i * 3.8]}>
              <boxGeometry args={[0.96, 0.65, 1.85]} />
              <meshStandardMaterial color="#e8d7b9" roughness={0.82} />
            </mesh>
          ))}
          {[-2, -12, -22].map((z) => (
            <group key={z} position={[side * 10.76, 2.5, z]} rotation-y={(-side * Math.PI) / 2}>
              <mesh>
                <planeGeometry args={[1.05, 1.7]} />
                <meshStandardMaterial
                  color="#5a777e"
                  roughness={0.42}
                  emissive="#4d7d87"
                  emissiveIntensity={0.17}
                />
              </mesh>
              <mesh position={[0, 0, 0.035]}>
                <boxGeometry args={[0.07, 1.73, 0.06]} />
                <meshStandardMaterial color={darkGold} metalness={0.45} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0, 0.035]}>
                <boxGeometry args={[1.08, 0.07, 0.06]} />
                <meshStandardMaterial color={darkGold} metalness={0.45} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.92, 0]}>
                <torusGeometry args={[0.52, 0.1, 7, 20, Math.PI]} />
                <meshStandardMaterial color={stone} roughness={0.68} />
              </mesh>
            </group>
          ))}
          <mesh position={[side * 7.5, 2.1, -28]} receiveShadow>
            <boxGeometry args={[7.4, 4.2, 0.8]} />
            <meshStandardMaterial
              map={wallMap}
              normalMap={wallNormal}
              color="#e7d5ba"
              roughness={0.9}
            />
          </mesh>
          <group position={[side * 10.8, 0, -28]}>
            <mesh position={[0, 3.5, 0]} castShadow>
              <cylinderGeometry args={[1.45, 1.6, 7, 16]} />
              <meshStandardMaterial
                map={wallMap}
                normalMap={wallNormal}
                color="#e5d2af"
                roughness={0.88}
              />
            </mesh>
            <mesh position={[0, 7.25, 0]}>
              <coneGeometry args={[2, 2.1, 16]} />
              <meshStandardMaterial color="#35444d" roughness={0.8} />
            </mesh>
          </group>
        </group>
      ))}
      {/* The vista ends in the castle itself, so the arbor frames architecture rather than empty sky. */}
      <mesh position={[0, 2.55, -28]} receiveShadow>
        <boxGeometry args={[8.1, 5.1, 0.8]} />
        <meshStandardMaterial
          map={wallMap}
          normalMap={wallNormal}
          color="#e7d5ba"
          roughness={0.9}
        />
      </mesh>
      <mesh position={[0, 5.18, -28]}>
        <boxGeometry args={[8.2, 0.22, 0.95]} />
        <meshStandardMaterial color={paleStone} roughness={0.75} />
      </mesh>
      {[-3.1, -1.05, 1.05, 3.1].map((x) => (
        <mesh key={x} position={[x, 5.55, -28]}>
          <boxGeometry args={[1.08, 0.65, 0.92]} />
          <meshStandardMaterial color="#e8d7b9" roughness={0.82} />
        </mesh>
      ))}
      <group position={[0, 0, -27.52]}>
        <mesh position={[0, 2.12, 0]}>
          <planeGeometry args={[3.15, 2.5]} />
          <meshStandardMaterial color="#304b4b" roughness={0.58} metalness={0.08} />
        </mesh>
        <mesh position={[0, 3.36, 0]}>
          <circleGeometry args={[1.57, 32, 0, Math.PI]} />
          <meshStandardMaterial color="#304b4b" roughness={0.58} metalness={0.08} />
        </mesh>
        {[-1.69, 1.69].map((x) => (
          <mesh key={x} position={[x, 2.08, 0.14]}>
            <boxGeometry args={[0.28, 2.74, 0.32]} />
            <meshStandardMaterial color={paleStone} roughness={0.74} />
          </mesh>
        ))}
        <mesh position={[0, 0.69, 0.18]}>
          <boxGeometry args={[3.95, 0.18, 0.42]} />
          <meshStandardMaterial color={paleStone} roughness={0.74} />
        </mesh>
        <mesh position={[0, 3.35, 0.14]}>
          <torusGeometry args={[1.7, 0.17, 10, 40, Math.PI]} />
          <meshStandardMaterial color={paleStone} roughness={0.7} />
        </mesh>
        <mesh position={[0, 3.35, 0.27]}>
          <torusGeometry args={[1.45, 0.045, 8, 40, Math.PI]} />
          <meshStandardMaterial color={darkGold} metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 2.82, 0.14]}>
          <boxGeometry args={[0.07, 3.96, 0.08]} />
          <meshStandardMaterial color={darkGold} metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 2.24, 0.14]}>
          <boxGeometry args={[3.15, 0.07, 0.08]} />
          <meshStandardMaterial color={darkGold} metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 2.24, 0.23]} rotation-z={Math.PI / 4}>
          <boxGeometry args={[0.25, 0.25, 0.08]} />
          <meshStandardMaterial color={darkGold} metalness={0.5} roughness={0.4} />
        </mesh>
      </group>
    </group>
  )
}

function Fountain() {
  return (
    <group position={[-5.1, 0, -8.7]}>
      <mesh position={[0, 0.32, 0]}>
        <cylinderGeometry args={[1.84, 1.65, 0.64, 24]} />
        <meshStandardMaterial color={paleStone} roughness={0.74} />
      </mesh>
      <mesh position={[0, 0.65, 0]}>
        <torusGeometry args={[1.62, 0.16, 9, 32]} />
        <meshStandardMaterial color={stone} roughness={0.58} />
      </mesh>
      <mesh position={[0, 0.65, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[1.61, 32]} />
        <meshStandardMaterial color="#83b4b2" roughness={0.22} metalness={0.18} />
      </mesh>
      <mesh position={[0, 1.16, 0]}>
        <cylinderGeometry args={[0.24, 0.38, 1.15, 12]} />
        <meshStandardMaterial color={paleStone} roughness={0.65} />
      </mesh>
      <mesh position={[0, 1.8, 0]}>
        <sphereGeometry args={[0.36, 16, 12]} />
        <meshStandardMaterial color={paleStone} roughness={0.55} />
      </mesh>
      <mesh position={[0, 2.15, 0]}>
        <coneGeometry args={[0.23, 0.58, 12]} />
        <meshStandardMaterial color={paleStone} roughness={0.7} />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.8, 1.12, Math.sin(a) * 0.8]}
            rotation={[0, 0, -Math.cos(a) * 0.42]}
          >
            <torusGeometry args={[0.43, 0.025, 5, 16, Math.PI]} />
            <meshStandardMaterial color="#b9ded3" roughness={0.2} />
          </mesh>
        )
      })}
    </group>
  )
}

function GardenStructure() {
  const [grassDiffuse, grassBump, pathDiffuse, pathBump, wallDiffuse, wallBump] = useTexture([
    '/textures/leafy_grass_Diffuse.jpg',
    '/textures/leafy_grass_nor_gl.jpg',
    '/textures/cobblestone_floor_001_Diffuse.jpg',
    '/textures/cobblestone_floor_001_nor_gl.jpg',
    '/textures/castle_wall_varriation_Diffuse.jpg',
    '/textures/castle_wall_varriation_nor_gl.jpg',
  ])
  const [grassMap, grassNormal, pathMap, pathNormal, wallMap, wallNormal] = useMemo(() => {
    const maps = [grassDiffuse, grassBump, pathDiffuse, pathBump, wallDiffuse, wallBump].map(
      (map) => map.clone(),
    )
    maps.forEach((map, i) => {
      map.wrapS = map.wrapT = THREE.RepeatWrapping
      const repeats = i < 2 ? [12, 12] : i < 4 ? [1.5, 10] : [5, 2]
      map.repeat.set(repeats[0], repeats[1])
      if (i % 2 === 0) map.colorSpace = THREE.SRGBColorSpace
      map.needsUpdate = true
    })
    return maps
  }, [grassDiffuse, grassBump, pathDiffuse, pathBump, wallDiffuse, wallBump])
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.25, -9]} receiveShadow>
        <planeGeometry args={[45, 43]} />
        <meshStandardMaterial
          map={grassMap}
          normalMap={grassNormal}
          color="#a8bb84"
          roughness={1}
        />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0.05, -0.21, -7.9]} receiveShadow>
        <planeGeometry args={[3.8, 30]} />
        <meshStandardMaterial
          map={pathMap}
          normalMap={pathNormal}
          color="#e6d7b9"
          roughness={0.88}
        />
      </mesh>
      {[-2.12, 2.22].map((x) => (
        <mesh key={x} position={[x, 0.04, -8.2]}>
          <boxGeometry args={[0.18, 0.36, 29.5]} />
          <meshStandardMaterial color={paleStone} roughness={0.8} />
        </mesh>
      ))}
      {[-7.45, 7.45].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.52, -9.2]}>
            <boxGeometry args={[0.62, 1.08, 26]} />
            <meshStandardMaterial
              map={wallMap}
              normalMap={wallNormal}
              color="#e8d7bb"
              roughness={0.9}
            />
          </mesh>
          <mesh position={[x, 1.08, -9.2]}>
            <boxGeometry args={[0.68, 0.16, 26]} />
            <meshStandardMaterial color={stone} roughness={0.75} />
          </mesh>
        </group>
      ))}
      <group position={[-3.3, 0, -10.5]}>
        <Fountain />
      </group>
      <FlowerbedBase grassMap={grassMap} grassNormal={grassNormal} />
      <CastleBackdrop wallMap={wallMap} wallNormal={wallNormal} />
      <CourtyardWalls wallMap={wallMap} wallNormal={wallNormal} />
    </group>
  )
}

function GardenTrees() {
  const tree = useGLTF('/models/italian-cypress.glb')
  const placement = useMemo(() => {
    const bounds = new THREE.Box3().setFromObject(tree.scene)
    const height = bounds.getSize(new THREE.Vector3()).y
    const scale = 4.7 / height
    return { scale, lift: -bounds.min.y * scale }
  }, [tree.scene])
  return (
    <group>
      {Array.from({ length: 6 }, (_, i) => {
        const x = i % 2 === 0 ? -9.4 : 9.4
        const z = 1 - Math.floor(i / 2) * 8.2
        return (
          <group key={i} position={[x, placement.lift, z]} rotation-y={i * 1.08}>
            <Clone object={tree.scene} scale={placement.scale} />
          </group>
        )
      })}
    </group>
  )
}

function GardenShrubs() {
  const shrub = useGLTF('/models/polyhaven/shrub_02/shrub_02_1k.gltf')
  const placement = useMemo(() => {
    const bounds = new THREE.Box3().setFromObject(shrub.scene)
    const size = bounds.getSize(new THREE.Vector3())
    const scale = 2.3 / Math.max(size.x, size.z)
    return { scale, lift: -bounds.min.y * scale }
  }, [shrub.scene])
  return (
    <group>
      {Array.from({ length: 8 }, (_, i) => {
        const side = i % 2 === 0 ? -1 : 1
        const row = Math.floor(i / 2)
        const sizeScale = 0.92 + (row % 3) * 0.08
        return (
          <group
            key={i}
            position={[side * 6.25, placement.lift * sizeScale, -1.4 - row * 5.25]}
            rotation-y={i * 1.35}
          >
            <Clone object={shrub.scene} scale={placement.scale * sizeScale} />
          </group>
        )
      })}
    </group>
  )
}

function GardenArbor({ onReturn }: { onReturn: () => void }) {
  return (
    <group
      position={[0, 0, -21.5]}
      onClick={(event) => {
        event.stopPropagation()
        onReturn()
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        document.body.style.cursor = ''
      }}
    >
      {[-2.65, 2.65].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 2.25, 0]} castShadow>
            <cylinderGeometry args={[0.26, 0.34, 4.5, 12]} />
            <meshStandardMaterial color={paleStone} roughness={0.74} />
          </mesh>
          <mesh position={[0, 4.45, 0]}>
            <cylinderGeometry args={[0.43, 0.43, 0.2, 12]} />
            <meshStandardMaterial color={stone} roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.23, 0]}>
            <boxGeometry args={[0.85, 0.46, 0.82]} />
            <meshStandardMaterial color={stone} roughness={0.8} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 4.5, 0.02]}>
        <torusGeometry args={[2.55, 0.18, 10, 40, Math.PI]} />
        <meshStandardMaterial color={paleStone} roughness={0.7} />
      </mesh>
      <mesh position={[0, 4.5, 0.15]}>
        <torusGeometry args={[2.22, 0.045, 8, 40, Math.PI]} />
        <meshStandardMaterial color={darkGold} metalness={0.45} roughness={0.44} />
      </mesh>
      <mesh position={[0, 6.97, 0]}>
        <sphereGeometry args={[0.25, 12, 8]} />
        <meshStandardMaterial color={darkGold} metalness={0.48} roughness={0.4} />
      </mesh>
      <CanvasLabel
        text="VOLVER AL MUSEO"
        position={[0, 5.2, 0.2]}
        width={2.1}
        height={0.32}
        variant="door"
      />
    </group>
  )
}

function SunflowerBed({
  selected,
  visited,
  onChoose,
}: Pick<CastleGardenProps, 'selected' | 'visited' | 'onChoose'>) {
  const flower = useGLTF('/models/sunflower-realistic.glb')
  const placement = useMemo(() => {
    const bounds = new THREE.Box3().setFromObject(flower.scene)
    const size = bounds.getSize(new THREE.Vector3())
    const scale = 2.6 / size.y
    return { scale, lift: -bounds.min.y * scale }
  }, [flower.scene])
  const flowers = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (!flowers.current) return
    flowers.current.children.forEach((child, i) => {
      child.rotation.z = Math.sin(clock.elapsedTime * 0.65 + i * 0.4) * 0.035
    })
  })
  return (
    <group ref={flowers}>
      {sunflowerPositions.map(({ x, z, scale, yaw }, i) => (
        <group
          key={i}
          position={[x, 0.04, z]}
          rotation-y={yaw}
          onClick={(event) => {
            event.stopPropagation()
            onChoose(i)
          }}
          onPointerOver={() => {
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            document.body.style.cursor = ''
          }}
        >
          <group position={[0, placement.lift * scale * (selected === i ? 1.08 : 1), 0]}>
            <Clone
              object={flower.scene}
              scale={placement.scale * scale * (selected === i ? 1.08 : 1)}
            />
          </group>
          {visited.has(i) && (
            <CanvasLabel
              text={String(i + 1).padStart(2, '0')}
              position={[0, 2.85 * scale, 0.15]}
              width={0.48}
              height={0.2}
              variant="flower"
            />
          )}
        </group>
      ))}
    </group>
  )
}

function FlowerbedBase({
  grassMap,
  grassNormal,
}: {
  grassMap: THREE.Texture
  grassNormal: THREE.Texture
}) {
  return (
    <group>
      {[-4.8, 4.8].map((center) => (
        <group key={center}>
          <mesh rotation-x={-Math.PI / 2} position={[center, -0.14, -9.65]}>
            <planeGeometry args={[4.95, 20.4]} />
            <meshStandardMaterial
              map={grassMap}
              normalMap={grassNormal}
              color="#89a474"
              roughness={1}
            />
          </mesh>
          {[center - 2.5, center + 2.5].map((x) => (
            <mesh key={x} position={[x, 0.1, -9.65]}>
              <boxGeometry args={[0.18, 0.32, 20.4]} />
              <meshStandardMaterial color={stone} roughness={0.8} />
            </mesh>
          ))}
          {[0.55, -19.85].map((z) => (
            <mesh key={z} position={[center, 0.1, z]}>
              <boxGeometry args={[5.1, 0.32, 0.18]} />
              <meshStandardMaterial color={stone} roughness={0.8} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

function GardenReady({ onReady }: { onReady: () => void }) {
  useEffect(onReady, [onReady])
  return null
}

export default function CastleGarden({
  selected,
  visited,
  onChoose,
  onReady,
  onReturn,
}: CastleGardenProps) {
  return (
    <group>
      <Suspense fallback={null}>
        <GardenStructure />
        <GardenTrees />
        <GardenShrubs />
        <GardenArbor onReturn={onReturn} />
        <SunflowerBed selected={selected} visited={visited} onChoose={onChoose} />
        <GardenReady onReady={onReady} />
      </Suspense>
    </group>
  )
}
