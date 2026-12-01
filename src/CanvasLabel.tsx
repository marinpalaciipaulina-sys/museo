import { useMemo } from 'react'
import * as THREE from 'three'

type LabelVariant = 'frame' | 'door' | 'flower'

type CanvasLabelProps = {
  text: string
  position: [number, number, number]
  width: number
  height: number
  variant: LabelVariant
}

const textures = new Map<string, THREE.CanvasTexture>()

function labelTexture(text: string, variant: LabelVariant) {
  const key = `${variant}:${text}`
  const cached = textures.get(key)
  if (cached) return cached

  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 128
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas 2D is unavailable for museum labels')

  const dark = variant === 'door'
  const flower = variant === 'flower'
  context.fillStyle = dark ? '#342729' : flower ? '#f5d99d' : '#f4ead9'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.strokeStyle = dark ? '#c6a66c' : flower ? '#946f38' : '#b79a69'
  context.lineWidth = 8
  context.strokeRect(5, 5, canvas.width - 10, canvas.height - 10)
  context.fillStyle = dark ? '#f4dfb5' : flower ? '#253a2b' : '#3d3530'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  let fontSize = dark ? 45 : flower ? 67 : 47
  do {
    context.font = `${dark || flower ? 700 : 500} ${fontSize}px Georgia, serif`
    if (context.measureText(text).width <= 460 || fontSize <= 25) break
    fontSize -= 2
  } while (true)
  context.fillText(text, 256, 65)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  textures.set(key, texture)
  return texture
}

export default function CanvasLabel({ text, position, width, height, variant }: CanvasLabelProps) {
  const texture = useMemo(() => labelTexture(text, variant), [text, variant])
  return (
    <mesh position={position}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  )
}
