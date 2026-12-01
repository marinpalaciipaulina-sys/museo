import { useEffect, useMemo, useRef, useState } from 'react'
import { useTexture } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import CanvasLabel from './CanvasLabel'

type MuseumDoorProps = {
  destination: string
  final: boolean
  onOpen: () => void
  player: { current: { x: number; z: number } }
}

function useDoorGeometry() {
  return useMemo(() => {
    const outline = new THREE.Shape()
    outline.moveTo(-1.82, 0)
    outline.lineTo(1.82, 0)
    outline.lineTo(1.82, 3.2)
    outline.quadraticCurveTo(1.82, 4.48, 0, 4.48)
    outline.quadraticCurveTo(-1.82, 4.48, -1.82, 3.2)
    outline.closePath()
    return new THREE.ExtrudeGeometry(outline, {
      depth: 0.18,
      bevelEnabled: true,
      bevelSegments: 1,
      bevelSize: 0.04,
      bevelThickness: 0.04,
      curveSegments: 14,
    })
  }, [])
}

export default function MuseumDoor({ destination, final, onOpen, player }: MuseumDoorProps) {
  const invalidate = useThree((state) => state.invalidate)
  const hinge = useRef<THREE.Group>(null)
  const opening = useRef(false)
  const completed = useRef(false)
  const progress = useRef(0)
  const [hovered, setHovered] = useState(false)
  const [diffuse, bump] = useTexture([
    '/textures/rough_pine_door_Diffuse.jpg',
    '/textures/rough_pine_door_nor_gl.jpg',
  ])
  const [woodMap, woodNormal] = useMemo(
    () =>
      [diffuse, bump].map((texture, index) => {
        const copy = texture.clone()
        copy.wrapS = copy.wrapT = THREE.RepeatWrapping
        copy.repeat.set(0.6, 0.8)
        if (index === 0) copy.colorSpace = THREE.SRGBColorSpace
        copy.needsUpdate = true
        return copy
      }),
    [diffuse, bump],
  )
  const door = useDoorGeometry()
  const arch = useMemo(() => {
    const points = Array.from({ length: 33 }, (_, i) => {
      const angle = Math.PI - (Math.PI * i) / 32
      return new THREE.Vector3(Math.cos(angle) * 2.28, 3.65 + Math.sin(angle) * 1.35, -18.46)
    })
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 36, 0.17, 7, false)
  }, [])

  useEffect(() => {
    opening.current = false
    completed.current = false
    progress.current = 0
    if (hinge.current) hinge.current.rotation.y = 0
    setHovered(false)
  }, [destination, final])

  useEffect(
    () => () => {
      document.body.style.cursor = ''
    },
    [],
  )

  useFrame((_, delta) => {
    if (Math.abs(player.current.x) < 1.8 && player.current.z < -27.3) handleOpen()
    if (!opening.current || !hinge.current) return
    progress.current = Math.min(1, progress.current + delta / 0.65)
    const eased = 1 - Math.pow(1 - progress.current, 3)
    hinge.current.rotation.y = eased * 1.66
    if (progress.current >= 1 && !completed.current) {
      completed.current = true
      opening.current = false
      onOpen()
    } else if (opening.current) {
      invalidate()
    }
  })

  const handleOpen = () => {
    if (opening.current || completed.current) return
    opening.current = true
    progress.current = 0
    setHovered(false)
    document.body.style.cursor = ''
    invalidate()
  }

  return (
    <group position={[0, 0, -11.6]}>
      <mesh position={[-3.73, 3.2, -18.9]}>
        <boxGeometry args={[2.55, 6.4, 0.55]} />
        <meshStandardMaterial color="#513b3e" roughness={0.82} />
      </mesh>
      <mesh position={[3.73, 3.2, -18.9]}>
        <boxGeometry args={[2.55, 6.4, 0.55]} />
        <meshStandardMaterial color="#513b3e" roughness={0.82} />
      </mesh>
      <mesh position={[0, 5.7, -18.9]}>
        <boxGeometry args={[5.25, 1.38, 0.55]} />
        <meshStandardMaterial color="#513b3e" roughness={0.82} />
      </mesh>
      <mesh position={[0, 2.35, -19.13]}>
        <planeGeometry args={[4.5, 4.9]} />
        <meshBasicMaterial color={final ? '#a9c49a' : '#392b2b'} />
      </mesh>
      {[-2.28, 2.28].map((x) => (
        <group key={x} position={[x, 0, -18.42]}>
          <mesh position={[0, 1.95, 0]} castShadow>
            <cylinderGeometry args={[0.28, 0.33, 3.9, 18]} />
            <meshStandardMaterial color="#e7d9bc" roughness={0.62} />
          </mesh>
          <mesh position={[0, 3.93, 0]}>
            <cylinderGeometry args={[0.41, 0.42, 0.2, 18]} />
            <meshStandardMaterial color="#c6a66c" metalness={0.48} roughness={0.37} />
          </mesh>
        </group>
      ))}
      <mesh geometry={arch}>
        <meshStandardMaterial color="#d9b77c" metalness={0.5} roughness={0.36} />
      </mesh>

      <group
        ref={hinge}
        position={[-1.82, 0, -18.82]}
        onClick={(event) => {
          event.stopPropagation()
          handleOpen()
        }}
        onPointerOver={() => {
          if (!opening.current && !completed.current) {
            document.body.style.cursor = 'pointer'
            setHovered(true)
          }
        }}
        onPointerOut={() => {
          document.body.style.cursor = ''
          setHovered(false)
        }}
      >
        <group position={[1.82, 0, 0]}>
          <mesh geometry={door} position={[0, 0.02, 0]} castShadow>
            <meshStandardMaterial
              map={woodMap}
              normalMap={woodNormal}
              color="#dbb98e"
              roughness={0.81}
              emissive={hovered ? '#a36b3a' : '#000000'}
              emissiveIntensity={hovered ? 0.32 : 0}
            />
          </mesh>
          {[-1.48, -0.74, 0, 0.74, 1.48].map((x) => (
            <mesh key={x} position={[x, 1.6, 0.27]}>
              <boxGeometry args={[0.025, 3.12, 0.06]} />
              <meshStandardMaterial color="#4a2f26" roughness={0.9} />
            </mesh>
          ))}
          {[1.15, 2.75].map((y) => (
            <group key={y}>
              <mesh position={[0, y, 0.34]}>
                <boxGeometry args={[3.55, 0.13, 0.09]} />
                <meshStandardMaterial color="#342c29" metalness={0.68} roughness={0.38} />
              </mesh>
              {[-1.4, 0, 1.4].map((x) => (
                <mesh key={x} position={[x, y, 0.41]}>
                  <sphereGeometry args={[0.042, 8, 6]} />
                  <meshStandardMaterial color="#c9ad76" metalness={0.74} roughness={0.3} />
                </mesh>
              ))}
            </group>
          ))}
          <mesh position={[0.56, 2.02, 0.43]}>
            <torusGeometry args={[0.2, 0.045, 8, 24]} />
            <meshStandardMaterial
              color="#d3aa69"
              metalness={0.8}
              roughness={0.24}
              emissive={hovered ? '#ffb952' : '#000000'}
              emissiveIntensity={hovered ? 0.55 : 0}
            />
          </mesh>
          <mesh position={[0, 2.25, 0.46]}>
            <planeGeometry args={[3.65, 4.55]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </group>
      </group>
      <CanvasLabel
        text={destination}
        position={[0, 5.18, -18.28]}
        width={2.65}
        height={0.38}
        variant="door"
      />
      <pointLight
        position={[0, 3.2, -17.8]}
        color={final ? '#ffe4ad' : '#ffdbab'}
        intensity={2.6}
        distance={7}
      />
    </group>
  )
}
