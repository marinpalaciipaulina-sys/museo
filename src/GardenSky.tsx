import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

function createSkyTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas 2D is unavailable')

  const atmosphere = context.createLinearGradient(0, 0, 0, canvas.height)
  atmosphere.addColorStop(0, '#5e86ad')
  atmosphere.addColorStop(0.33, '#88b0ce')
  atmosphere.addColorStop(0.55, '#bdd0d5')
  atmosphere.addColorStop(0.7, '#efd2b7')
  atmosphere.addColorStop(1, '#f6dfc4')
  context.fillStyle = atmosphere
  context.fillRect(0, 0, canvas.width, canvas.height)

  const glow = context.createRadialGradient(270, 285, 10, 270, 285, 210)
  glow.addColorStop(0, 'rgba(255,245,209,0.86)')
  glow.addColorStop(0.28, 'rgba(255,224,171,0.43)')
  glow.addColorStop(1, 'rgba(255,222,174,0)')
  context.fillStyle = glow
  context.fillRect(0, 70, 560, 430)

  for (let i = 0; i < 20; i += 1) {
    const x = (i * 173 + 65) % 1024
    const y = 140 + ((i * 47) % 150)
    const width = 75 + (i % 5) * 27
    const height = 12 + (i % 3) * 7
    const cloud = context.createRadialGradient(x, y, 3, x, y, width)
    cloud.addColorStop(0, 'rgba(255,249,232,0.55)')
    cloud.addColorStop(0.65, 'rgba(255,246,229,0.24)')
    cloud.addColorStop(1, 'rgba(255,246,229,0)')
    context.fillStyle = cloud
    context.save()
    context.translate(x, y)
    context.scale(1, height / width)
    context.translate(-x, -y)
    context.fillRect(x - width, y - width, width * 2, width * 2)
    context.restore()
  }

  context.save()
  context.filter = 'blur(9px)'
  for (let i = 0; i < 9; i += 1) {
    context.fillStyle = i % 2 ? 'rgba(255,249,241,0.25)' : 'rgba(255,251,243,0.36)'
    context.beginPath()
    context.ellipse(
      (i * 211 + 80) % 1024,
      170 + (i % 4) * 24,
      100 + (i % 3) * 35,
      13,
      -0.08,
      0,
      Math.PI * 2,
    )
    context.fill()
  }
  context.restore()

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

export default function GardenSky() {
  const texture = useMemo(createSkyTexture, [])
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <mesh frustumCulled={false}>
      <sphereGeometry args={[190, 32, 16]} />
      <meshBasicMaterial
        map={texture}
        side={THREE.BackSide}
        depthWrite={false}
        fog={false}
        toneMapped={false}
      />
    </mesh>
  )
}
